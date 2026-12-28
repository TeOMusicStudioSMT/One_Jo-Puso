/**
 * 🧭 Sternik: zamienia decyzje Towarzysza w ruchy, które mógłby zrobić gracz. Statek płynie tym samym autopilotem co po kliknięciu w morze,
 * a na wyspie i przy stole Towarzysz klika te same przyciski. Człowiek przejmuje ster jednym klawiszem albo kliknięciem w morze.
 *
 * ⚠️ Towarzysz wie tylko to, co widać: wysp pod mgłą nie zna, a obcą załogę zauważa z bliska albo na odkrytym morzu.
 */
import { jezyk, poPolsku, tytulPoPolsku } from '../jezyk/jezyk.ts';
import type { Karta } from '../karty/model.ts';
import type { Stol } from '../stol/stol.ts';
import { Towarzysz, type Decyzja } from './towarzysz.ts';
import { prosbaMorza, prosbaStolu, prosbaWyspy, wagaKarty, type FaktyMorza, type Prosba, type RuchMorza } from './wybor.ts';

export interface Lodz { x: number; z: number }
export interface MostGry {
  poz(): Lodz; predkosc(): number; kraniec: number; plynie(): boolean; plyn(x: number, z: number): void; stoj(): void;
  wyspy(): { nr: number; x: number; z: number; promien: number; odkryta: boolean; nazwa: string; typ: string }[]; zalogi(): { id: string; x: number; z: number; doKart: boolean; obca: boolean }[]; odkryte(x: number, z: number): boolean;
  owoc(): { za: number; zasieg: number }; uzyjOwocu(): void; siadz(): string; stol(): Stol | null; fakty(): Omit<FaktyMorza, 'zostalo' | 'ostatnie'>;
  plecak(): Karta[]; naPoklad(id: string): boolean; wolnaKoja(): boolean;
}
export type Powod = 'koniec' | 'limit' | 'stop';
const spij = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), STRONY = ['wschód', 'południowy wschód', 'południe', 'południowy zachód', 'zachód', 'północny zachód', 'północ', 'północny wschód'];
const strona = (dx: number, dz: number) => STRONY[Math.round(((Math.atan2(dz, dx) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8];

export class Sternik {
  dziala = false; mysli = false; readonly bylem = new Map<number, number>(); private proponowane = new Set<string>(); private ostatnie: string[] = []; naZmiane?: (d?: Decyzja) => void; naKoniec?: (p: Powod) => void;
  private g: MostGry; readonly t: Towarzysz; private limit: number; private oddech: number; private bieg = 0;
  constructor(g: MostGry, t: Towarzysz, limit = Infinity, oddech = 1) { this.g = g; this.t = t; this.limit = limit; this.oddech = oddech; }
  ruszaj() { if (this.dziala) return; this.dziala = true; this.naZmiane?.(); void this.petla(++this.bieg); }
  stoj(p: Powod = 'stop') { if (!this.dziala) return; this.dziala = false; this.mysli = false; this.t.przerwij(); this.g.stoj(); this.naZmiane?.(); this.naKoniec?.(p); }
  private zyje = (b: number) => this.dziala && b === this.bieg;

  private async zapytaj<T>(p: Prosba<T>): Promise<T | null> {
    if (jezyk() !== 'pl') p = { ...p, system: p.system.replace('jedno zdanie po polsku', 'jedno zdanie po angielsku') };   // myśl widzi gracz
    if (this.t.dziennik.length >= this.limit) { this.stoj('limit'); return null; }
    this.mysli = true; this.naZmiane?.(); const w = await this.t.zdecyduj(p); this.mysli = false; if (!w) return null; this.ostatnie.push(w.d.ruch); if (this.ostatnie.length > 4) this.ostatnie.shift(); this.naZmiane?.(w.d);
    await spij((w.d.mysl ? 1300 : 500) * this.oddech); return w.co;
  }
  private async petla(b: number) {
    while (this.zyje(b)) {
      const okno = (id: string) => { const e = document.getElementById(id); return e && !e.hidden ? e : null; };
      const paczka = okno('paczka'); if (paczka) { await spij(2300 * this.oddech); if (this.zyje(b)) paczka.querySelector<HTMLButtonElement>('.glowny')?.click(); await spij(250); continue; }
      const st = this.g.stol(); if (st && okno('stol')) { await this.przyStole(st, b); continue; }
      // ⚔️ Starcie i loch to prawdziwe decyzje, więc pyta o nie model. Na brzegu klika rozsądne rzeczy po kolei (`data-ai`), żeby nie zjadać limitu decyzji
      const wybor = okno('starcie') ?? okno('loch'); if (wybor) { await this.naWyspie(wybor, b); continue; }
      const br = okno('brzeg'); if (br) { await spij(900 * this.oddech); if (!this.zyje(b)) return; (br.querySelector<HTMLButtonElement>('[data-ai]:not(:disabled)') ?? br.querySelector<HTMLButtonElement>('.glowny'))?.click(); await spij(500 * this.oddech); continue; }
      const mp = okno('mapa'); if (mp) { mp.querySelector<HTMLButtonElement>('.glowny')?.click(); await spij(200); continue; }
      const pl = okno('plansza'); if (pl) { await this.naWyspie(pl, b); continue; }
      if (this.g.plynie()) { await spij(250); continue; }
      await this.naMorzu(b); await spij(120);
    }
  }

  // ── 🌊 Morze ──
  private ruchy() {
    const p = this.g.poz(), v = this.g.predkosc(), l: { opis: string; co: RuchMorza; waga: number }[] = [], d = (q: Lodz) => Math.hypot(q.x - p.x, q.z - p.z), m = (q: Lodz) => `${Math.round(d(q))} m na ${strona(q.x - p.x, q.z - p.z)}`;
    for (const k of this.g.plecak().filter((k) => wagaKarty(k) > 0 && !this.proponowane.has(k.id) && (k.rodzaj !== 'postac' || this.g.wolnaKoja())).sort((a, c) => wagaKarty(c) - wagaKarty(a)).slice(0, 3)) l.push({ co: { typ: 'karta', id: k.id }, waga: 40 + wagaKarty(k), opis: `Weź na pokład: ${k.nazwa}${k.opis ? ` (${k.opis.slice(0, 110)})` : ''}` });
    for (const w of this.g.wyspy().filter((w) => w.odkryta && !this.bylem.has(w.nr)).sort((a, c) => d(a) - d(c)).slice(0, 4)) l.push({ co: { typ: 'wyspa', nr: w.nr }, waga: 34 - d(w) * 0.3, opis: `Przybij do: ${w.nazwa}, ${w.typ} (${m(w)}). Na każdej wyspie są też kości, Port, Targ i spotkania` });
    const o = this.g.owoc(); for (const z of this.g.zalogi().filter((z) => z.obca && (d(z) < 20 || this.g.odkryte(z.x, z.z))).sort((a, c) => d(a) - d(c)).slice(0, 2)) { const zdazy = o.za <= Math.max(0, d(z) - o.zasieg) / v + 4; if (zdazy) l.push({ co: { typ: 'owoc', id: z.id }, waga: 36 - d(z) * 0.3, opis: `Podpłyń do obcej załogi (${m(z)}) i użyj Owocu: rozbrojenie bez walki, 1 Światło i paczka kart` }); if (z.doKart) l.push({ co: { typ: 'stol', id: z.id }, waga: 26 - d(z) * 0.3, opis: `Podpłyń do obcej załogi (${m(z)}) i usiądź do kart o jedną kartę` }); }
    const mgla: typeof l = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, cx = Math.cos(a), cz = Math.sin(a); for (let r = 3; r < 90; r += 2) { const x = p.x + cx * r, z = p.z + cz * r; if (Math.abs(x) > this.g.kraniec || Math.abs(z) > this.g.kraniec) break; if (this.g.odkryte(x, z)) continue; const k = this.g.kraniec - 1, c = { x: Math.max(-k, Math.min(k, x + cx * 16)), z: Math.max(-k, Math.min(k, z + cz * 16)) }; const wolne = (k - Math.max(Math.abs(c.x), Math.abs(c.z))) / k; mgla.push({ co: { typ: 'mgla', ...c }, waga: 10 - r * 0.12 + wolne * 6, opis: `Płyń we mgłę na ${STRONY[i]} (mgła zaczyna się za ${Math.round(r)} m)` }); break; } }
    l.push(...mgla.sort((a, c) => c.waga - a.waga).slice(0, 6)); return l.slice(0, 12);
  }
  private async naMorzu(b: number) {
    const ruchy = this.ruchy(); if (!ruchy.length) { this.stoj('koniec'); return; }
    const zostalo = Number.isFinite(this.limit) ? this.limit - this.t.dziennik.length : 999, r = await this.zapytaj(prosbaMorza({ ...this.g.fakty(), zostalo, ostatnie: this.ostatnie }, ruchy)); if (!r || !this.zyje(b)) return;
    if (r.typ === 'karta') { this.proponowane.add(r.id); this.g.naPoklad(r.id); return; }
    if (r.typ === 'mgla') { await this.doplyn(() => r, 2, b); return; }
    if (r.typ === 'wyspa') { const w = this.g.wyspy().find((x) => x.nr === r.nr)!; await this.doplyn(() => w, w.promien + 1.6, b); if (!this.zajete()) { const q = this.g.poz(); if (Math.hypot(q.x - w.x, q.z - w.z) < w.promien + 3) await spij(400); } if (!this.zajete()) this.bylem.set(w.nr, (this.bylem.get(w.nr) ?? 0) + 1); else this.bylem.set(w.nr, 1); return; }
    const cel = () => this.g.zalogi().find((z) => z.id === r.id)!, zasieg = r.typ === 'stol' ? 9 : Math.min(12, this.g.owoc().zasieg - 2); await this.doplyn(cel, zasieg, b); if (!this.zyje(b) || this.zajete()) return; const q = this.g.poz(), c = cel(); if (Math.hypot(q.x - c.x, q.z - c.z) > zasieg + 3) return;
    if (r.typ === 'stol') { this.g.siadz(); await spij(900); } else { for (let i = 0; i < 40 && this.g.owoc().za > 0 && this.zyje(b); i++) await spij(250); this.g.stoj(); this.g.uzyjOwocu(); await spij(900); }
  }
  private zajete = () => ['paczka', 'stol', 'plansza', 'starcie', 'brzeg', 'loch'].some((id) => { const e = document.getElementById(id); return !!e && !e.hidden; });
  /** Płynie do celu, omijając odkryte wyspy. Kończy, gdy dopłynie, otworzy się okno albo minie rozsądny czas. */
  private async doplyn(cel: () => Lodz, blisko: number, b: number) {
    const t0 = performance.now(), start = this.g.poz(), droga = Math.hypot(cel().x - start.x, cel().z - start.z), limit = (droga / Math.max(1, this.g.predkosc()) * 2 + 8) * 1000; let stoi = 0, bylo = { ...start };
    while (this.zyje(b) && !this.zajete() && performance.now() - t0 < limit) {
      const p = this.g.poz(), c = cel(); if (Math.hypot(c.x - p.x, c.z - p.z) <= blisko) return; const k = this.omin(p, c); this.g.plyn(k.x, k.z); await spij(300);
      const q = this.g.poz(); stoi = Math.hypot(q.x - bylo.x, q.z - bylo.z) < 0.15 ? stoi + 1 : 0; bylo = { x: q.x, z: q.z }; if (stoi > 9) { this.ostatnie.push('drogę zagrodził ląd albo cudza burta'); return; }
    }
    if (this.zyje(b) && !this.zajete()) this.g.stoj();
  }
  private omin(p: Lodz, c: Lodz): Lodz {
    const dx = c.x - p.x, dz = c.z - p.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L; let n: { t: number; x: number; z: number } | null = null;
    for (const w of this.g.wyspy()) { if (!w.odkryta) continue; const t = (w.x - p.x) * ux + (w.z - p.z) * uz, bok = (w.x - p.x) * -uz + (w.z - p.z) * ux, r = w.promien + 2.6; if (t <= 0 || t >= L - 0.5 || Math.abs(bok) >= r || Math.hypot(c.x - w.x, c.z - w.z) < r) continue; if (n && n.t < t) continue; const s = bok >= 0 ? -1 : 1, o = r + 2.4; n = { t, x: w.x + -uz * s * o, z: w.z + ux * s * o }; }
    return n ?? c;
  }

  // ── 🎴 Stół ──
  private async przyStole(st: Stol, b: number) {
    const s = st.stan(), e = document.getElementById('stol')!; if (s.koniec) { const g = e.querySelector<HTMLButtonElement>('.final .glowny'); if (g) { await spij(1900 * this.oddech); if (this.zyje(b)) g.click(); } await spij(250); return; }
    if (!s.rekaGracza.length) { this.stoj('koniec'); return; }
    const i = await this.zapytaj(prosbaStolu(s, st.punkty())); if (i === null || !this.zyje(b)) return; const ile = s.rundy.length, karty = e.querySelectorAll<HTMLElement>('.dol .reka .jp-karta'); karty[i]?.click();
    for (let k = 0; k < 60 && this.zyje(b); k++) { await spij(200); if (st.stan().rundy.length > ile && (e.querySelector('.final') || e.querySelectorAll('.dol .reka .jp-karta').length === st.stan().rekaGracza.length)) break; } await spij(500 * this.oddech);
  }

  // ── 🏝️ Wyspa ──
  private async naWyspie(e: HTMLElement, b: number) {
    const guziki = [...e.querySelectorAll<HTMLButtonElement>('.wybor, .glowny')].filter((g) => !g.disabled), tekst = (q: string) => poPolsku(e.querySelector(q)).trim(); if (!guziki.length) { await spij(200); return; }
    if (guziki.length === 1) { await spij(900 * this.oddech); if (this.zyje(b)) guziki[0].click(); await spij(700 * this.oddech); return; }
    const pola = [...e.querySelectorAll<HTMLElement>('.pierscien .pole')], tu = pola.findIndex((x) => x.classList.contains('pionek')), wstecz = /wstecz/.test(tekst('.pasek')), przed = tu < 0 ? [] : Array.from({ length: 11 }, (_, i) => { const n = pola.length, x = pola[(((tu + (wstecz ? -1 : 1) * (i + 2)) % n) + n) % n]; return `${i + 2}: ${tytulPoPolsku(x)}`; }), pasek = [...e.querySelectorAll('.pasek span')].filter((x) => !x.classList.contains('ik')).map((x) => poPolsku(x)).join(', ');
    const dublony = Number(pasek.match(/(\d+) dublonów/)?.[1] ?? 0), i = await this.zapytaj(prosbaWyspy({ tytul: tekst('h2'), pasek, wiesc: [tekst('.rzut'), tekst('.wiadomosc')].filter(Boolean).join(' '), przed, dublony }, guziki.map((g) => ({ napis: poPolsku(g.querySelector('b') ?? g).trim(), opis: tytulPoPolsku(g) })))); if (i === null || !this.zyje(b)) return; const g = guziki[i];
    // kupno, na które nie stać, zostawia ten sam przycisk: drugi raz nikt go nie proponuje
    const przedKlikiem = e.textContent; if (g.isConnected) g.click(); await spij(700 * this.oddech); if (e.textContent === przedKlikiem) guziki.find((x) => /^Rzuć/.test(poPolsku(x)) && x.isConnected)?.click();
  }
}
