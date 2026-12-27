/**
 * 🪝 Abordaż na ekranie: pokład z desek, kroki pod pokładem i czterech ludzi do znalezienia. Zasady liczy `abordaz.ts`.
 *
 * Trzy tryby jednym oknem: `szukaj` (masz limit strzałów), `pojedynek` (obie strony chowają załogę) i `dwoje` (dwie osoby przy jednym ekranie,
 * między turami zasłona, żeby nikt nie podejrzał). Rywal dostaje tylko widok strzelającego, tak jak człowiek.
 */
import { ikona, type Ikona } from '../../ui/ikony.ts';
import { bledyZalogi, klucz, POKLAD, rozstaw, utworzKryjowke, wolne, wybierzPole, ZALOGA, zKlucza, type IdZaloganta, type Kryjowka, type Pole, type Poklad, type Zalogant } from './abordaz.ts';

export type WynikAbordazu = 'gracz' | 'rywal';
export interface Szukanie { tryb: 'szukaj'; tytul: string; opis: string; poklad: Poklad; zaloga: Zalogant[]; strzaly: number }
export interface Bitwa { tryb: 'pojedynek'; tytul: string; opis: string; poklad?: Poklad; /** 0–1: jak uważnie rywal słucha kroków. */ uwaga: number }
export interface WeDwoje { tryb: 'dwoje'; tytul: string; opis: string; poklad?: Poklad }
export type OpisAbordazu = (Szukanie | Bitwa | WeDwoje) & { koniec: (w: WynikAbordazu, strzalow: number) => void; poNapis?: string };
const spij = (ms: number) => new Promise((r) => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden ? Math.min(ms, 60) : ms));

export function utworzAbordaz(los: () => number) {
  const e = document.createElement('section'); e.id = 'abordaz'; e.className = 'okno'; e.hidden = true; e.setAttribute('role', 'dialog'); document.body.appendChild(e); let partia = 0;
  const el = (t: string, k = '', x = '') => { const n = document.createElement(t); n.className = k; n.textContent = x; return n; }, guzik = (x: string, f: () => void, k = 'glowny') => { const b = el('button', k, x) as HTMLButtonElement; b.type = 'button'; b.onclick = f; return b; };
  const naglowek = (t: string, o: string) => { const h = el('header'); h.append(ikona('hak'), el('h2', '', t), el('p', 'za-co', o)); return h; };
  function zamknij() { partia++; e.hidden = true; e.replaceChildren(); document.body.classList.remove('na-pokladzie'); }

  /** Jedna plansza. `k` to kryjówka z punktu widzenia strzelającego; `swoi` pokazuje własną załogę. */
  function plansza(p: Poklad, o: { k?: Kryjowka; swoi?: readonly Zalogant[]; zostali?: readonly Zalogant[]; naKlik?: (w: number, k: number) => void; ostatni?: number; naPole?: (w: number, k: number, b: HTMLElement) => void }): HTMLElement {
    const g = el('div', 'poklad'); g.style.setProperty('--kol', String(p[0].length)); g.style.setProperty('--wier', String(p.length)); const v = o.k?.widok;
    p.forEach((r, w) => [...r].forEach((z, k) => {
      const b = document.createElement(z === '.' && o.naKlik ? 'button' : 'span'); b.className = `deska ${z === '#' ? 'burta' : z === 'M' ? 'maszt' : ''}`; const n = klucz(w, k); b.style.gridArea = `${w + 1} / ${k + 1}`;
      if (z === '.') { const kroki = v?.pudla.get(n), traf = v?.trafienia.has(n); if (kroki !== undefined) { b.classList.add('pudlo'); b.dataset.kroki = String(kroki); b.textContent = kroki ? String(kroki) : ''; } if (traf) { b.classList.add('traf'); if (!v!.znalezieni.some((x) => x.pola.some(([a, c]) => klucz(a, c) === n))) b.append(ikona('gwiazda')); } if (n === o.ostatni) b.classList.add('ostatnie'); if (b instanceof HTMLButtonElement) { b.type = 'button'; b.disabled = kroki !== undefined || !!traf; b.setAttribute('aria-label', `Rząd ${w + 1}, pole ${k + 1}${kroki !== undefined ? `, kroki ${kroki}` : traf ? ', trafione' : ''}`); b.onclick = () => o.naKlik!(w, k); } o.naPole?.(w, k, b); }
      g.appendChild(b);
    }));
    const osoby = [...(o.swoi ?? []).map((z) => ({ z, k: 'swoj' })), ...(o.swoi ? [] : (v?.znalezieni ?? []).map((z) => ({ z, k: 'znaleziony' }))), ...(o.zostali ?? []).map((z) => ({ z, k: 'ukryty' }))];
    for (const { z, k } of osoby) { const s = [...z.pola].sort((a, b) => a[0] - b[0] || a[1] - b[1]), [a, b] = [s[0], s[s.length - 1]], t = el('div', `osoba ${k}${b[0] > a[0] ? ' pion' : ''}`); t.style.gridArea = `${a[0] + 1} / ${a[1] + 1} / ${b[0] + 2} / ${b[1] + 2}`; t.append(ikona(z.id as Ikona)); if (o.swoi && v?.znalezieni.some((x) => x.id === z.id)) t.classList.add('zlapany'); g.appendChild(t); }
    return g;
  }
  const lista = (k: Kryjowka | null) => { const l = el('div', 'spis'); for (const z of ZALOGA) { const s = el('span', k?.widok.znalezieni.some((x) => x.id === z.id) ? 'jest' : ''); s.title = z.opis; s.append(ikona(z.id as Ikona), el('span', '', z.nazwa)); const p = el('i'); for (let i = 0; i < z.pol; i++) p.appendChild(el('b')); s.appendChild(p); l.appendChild(s); } return l; };
  const opisStrzalu = (s: ReturnType<Kryjowka['strzel']>, ja: boolean) => s.co === 'pudlo' ? (ja ? (s.kroki ? `Pusto, ale słyszysz kroki: ${s.kroki} ${s.kroki === 1 ? 'pole' : s.kroki < 5 ? 'pola' : 'pól'} załogi tuż obok.` : 'Pusto i cicho. Nikogo dookoła.') : 'Rywal trafia w puste deski.') : s.co === 'trafiony' ? (ja ? 'Ktoś tu jest! Szukaj dalej w tej linii.' : 'Rywal kogoś ma. Szuka dalej.') : s.co === 'znaleziony' ? `${ZALOGA.find((z) => z.id === s.kto.id)!.nazwa}: ${ja ? 'znaleziony' : 'złapany przez rywala'}!` : '';

  /** Zawsze da się odejść. Na morzu to przegrana, przy ćwiczeniach nic nie kosztuje. */
  const odpusc = (o: OpisAbordazu, strzalow: () => number) => guzik('Odpuszczam', () => { zamknij(); o.koniec('rywal', strzalow()); }, 'odpusc');
  function koncz(o: OpisAbordazu, w: WynikAbordazu, tytul: string, opis: string, tresc: HTMLElement[], strzalow: number) { const s = el('div', `wynik-abordazu ${w}`); s.append(el('h3', '', tytul), el('p', '', opis)); e.replaceChildren(naglowek(o.tytul, o.opis), s, ...tresc, guzik(o.poNapis ?? 'Wracam na morze', () => { zamknij(); o.koniec(w, strzalow); })); (e.querySelector('.glowny') as HTMLElement).focus({ preventScroll: true }); }

  function szukaj(o: OpisAbordazu & Szukanie) {
    const k = utworzKryjowke(o.poklad, o.zaloga); let wiesc = 'Wybierz deskę, pod którą zajrzysz.', ostatni = -1;
    const rysuj = () => {
      const zost = o.strzaly - k.strzalow(); if (k.koniec()) return koncz(o, 'gracz', 'Cała załoga znaleziona', `Zajrzałeś w ${k.strzalow()} miejsc z ${o.strzaly}.`, [plansza(o.poklad, { k })], k.strzalow());
      if (zost <= 0) return koncz(o, 'rywal', 'Załoga się wymknęła', 'Tak naprawdę stali tutaj.', [plansza(o.poklad, { k, zostali: k.odkryj().filter((z) => !k.widok.znalezieni.some((x) => x.id === z.id)) })], k.strzalow());
      const li = el('p', 'licznik', `Zostało prób: ${zost}`); if (zost <= 3) li.classList.add('malo'); const w = el('p', 'wiesc', wiesc); w.setAttribute('role', 'status'); e.replaceChildren(naglowek(o.tytul, o.opis), lista(k), plansza(o.poklad, { k, ostatni, naKlik: (a, b) => { const s = k.strzel(a, b); if (s.co === 'zle' || s.co === 'bylo') return; ostatni = klucz(a, b); wiesc = opisStrzalu(s, true); rysuj(); } }), w, li, odpusc(o, k.strzalow));
    }; rysuj();
  }

  /** Rozstawianie: wybierasz człowieka, obracasz i stawiasz. Zapełnione pole mówi samo, że się nie da. */
  function rozstawianie(o: OpisAbordazu, p: Poklad, tytul: string, opis: string): Promise<Zalogant[]> {
    return new Promise((gotowe) => {
      let z: Zalogant[] = [], teraz: IdZaloganta | null = 'bosman', pion = false; const zajete = (bez?: string) => new Set(z.filter((x) => x.id !== bez).flatMap((x) => x.pola.map(([a, b]) => klucz(a, b)))), pola = (w: number, k: number, id: IdZaloganta) => Array.from({ length: ZALOGA.find((x) => x.id === id)!.pol }, (_, i) => [w + (pion ? i : 0), k + (pion ? 0 : i)] as Pole), da = (q: Pole[], id: string) => { const s = zajete(id); return q.every(([a, b]) => wolne(p, a, b) && !s.has(klucz(a, b))); };
      const obroc = (ev: KeyboardEvent) => { if (ev.key.toLowerCase() === 'r') { pion = !pion; rysuj(); } }; addEventListener('keydown', obroc); const wyjdz = odpusc(o, () => 0), stare = wyjdz.onclick!; wyjdz.onclick = (ev) => { removeEventListener('keydown', obroc); stare.call(wyjdz, ev as PointerEvent); };
      const rysuj = () => {
        const s = el('div', 'spis wybor-osoby'); for (const x of ZALOGA) { const b = document.createElement('button'); b.type = 'button'; b.className = `${teraz === x.id ? 'teraz' : ''}${z.some((q) => q.id === x.id) ? ' jest' : ''}`; b.append(ikona(x.id as Ikona), el('span', '', x.nazwa)); const i = el('i'); for (let n = 0; n < x.pol; n++) i.appendChild(el('b')); b.appendChild(i); b.onclick = () => { teraz = x.id; rysuj(); }; s.appendChild(b); }
        const pl = plansza(p, { swoi: z, naKlik: (w, k) => { const kto = z.find((x) => x.pola.some(([a, b]) => a === w && b === k)); if (kto && kto.id !== teraz) { teraz = kto.id; rysuj(); return; } if (!teraz) return; const q = pola(w, k, teraz); if (!da(q, teraz)) { pl.animate([{ translate: '-5px' }, { translate: '5px' }, { translate: '0' }], 160); return; } z = [...z.filter((x) => x.id !== teraz), { id: teraz, pola: q }]; teraz = ZALOGA.find((x) => !z.some((y) => y.id === x.id))?.id ?? null; rysuj(); }, naPole: (w, k, b) => { b.addEventListener('pointerenter', () => { pl.querySelectorAll('.cien').forEach((x) => x.classList.remove('cien', 'nie')); if (!teraz) return; const q = pola(w, k, teraz), ok = da(q, teraz); for (const [a, c] of q) { const d = pl.querySelector<HTMLElement>(`[style*="grid-area: ${a + 1} / ${c + 1}"].deska`); d?.classList.add('cien'); if (!ok) d?.classList.add('nie'); } }); } });
        const ob = guzik(pion ? 'Obróć: teraz w dół (R)' : 'Obróć: teraz w bok (R)', () => { pion = !pion; rysuj(); }, 'wybor'), sam = guzik('Rozstaw za mnie', () => { z = rozstaw(p, los); teraz = null; rysuj(); }, 'wybor'), start = guzik('Gotowe, zaczynamy', () => { removeEventListener('keydown', obroc); gotowe(z); }); start.disabled = bledyZalogi(p, z).length > 0; const r = el('div', 'wybory'); r.append(ob, sam, start); e.replaceChildren(naglowek(tytul, opis), s, pl, r, wyjdz);
      }; rysuj();
    });
  }
  const zaslona = (t: string, o: string) => new Promise<void>((r) => { e.replaceChildren(naglowek(t, o), guzik('Mam ekran, odsłoń', () => r())); (e.querySelector('.glowny') as HTMLElement).focus({ preventScroll: true }); });

  async function bitwa(o: OpisAbordazu & (Bitwa | WeDwoje)) {
    const ja = partia, zyje = () => ja === partia, p = o.poklad ?? POKLAD, dwoje = o.tryb === 'dwoje', imie = dwoje ? ['Pierwsza osoba', 'Druga osoba'] : ['Ty', 'Rywal'];
    const a = await rozstawianie(o, p, dwoje ? 'Pierwsza osoba ukrywa załogę' : 'Ukryj swoją załogę', dwoje ? 'Druga osoba niech teraz nie patrzy.' : 'Rywal też słyszy kroki. Rozstaw ludzi tak, żeby go zmylić.'); if (!zyje()) return; let b: Zalogant[];
    if (dwoje) { await zaslona('Zmiana przy ekranie', 'Oddaj ekran drugiej osobie.'); if (!zyje()) return; b = await rozstawianie(o, p, 'Druga osoba ukrywa załogę', 'Pierwsza osoba niech teraz nie patrzy.'); } else b = rozstaw(p, los); if (!zyje()) return;
    // kryjowki[i] to załoga gracza i, do której strzela ten drugi
    const kryjowki = [utworzKryjowke(p, a), utworzKryjowke(p, b)]; let kto = 0, wiesc = dwoje ? '' : 'Zaczynasz. Trafienie daje jeszcze jeden strzał.', ostatni = [-1, -1], blok = false; if (dwoje) { await zaslona('Zmiana przy ekranie', 'Zaczyna pierwsza osoba.'); if (!zyje()) return; }
    const koniec = () => { const w: WynikAbordazu = kryjowki[1].koniec() ? 'gracz' : 'rywal', t = dwoje ? `Wygrywa ${w === 'gracz' ? 'pierwsza' : 'druga'} osoba` : w === 'gracz' ? 'Pokład rywala jest Twój' : 'Znaleźli Twoją załogę'; const pary = el('div', 'dwa-poklady'); for (const i of [1, 0]) { const c = el('div'); c.append(el('h4', '', dwoje ? `Pokład: ${imie[i].toLowerCase()}` : i ? 'Pokład rywala' : 'Twój pokład'), plansza(p, { k: kryjowki[i], zostali: kryjowki[i].odkryj().filter((z) => !kryjowki[i].widok.znalezieni.some((x) => x.id === z.id)) })); pary.appendChild(c); } koncz(o, w, t, `Strzały: ${imie[0].toLowerCase()} ${kryjowki[1].strzalow()}, ${imie[1].toLowerCase()} ${kryjowki[0].strzalow()}.`, [pary], kryjowki[1].strzalow()); };
    const rysuj = () => {
      const cel = 1 - kto, pary = el('div', 'dwa-poklady'), mojCel = dwoje ? cel : 1, moj = dwoje ? kto : 0, lewy = el('div'), prawy = el('div', 'maly'); lewy.append(el('h4', '', dwoje ? `Strzela ${imie[kto].toLowerCase()}` : 'Pokład rywala'), plansza(p, { k: kryjowki[mojCel], ostatni: ostatni[mojCel], naKlik: !blok && (dwoje || kto === 0) ? (w, k) => void strzal(w, k) : undefined })); prawy.append(el('h4', '', dwoje ? 'Twoja załoga' : 'Twój pokład'), plansza(p, { k: kryjowki[moj], swoi: moj ? b : a, ostatni: ostatni[moj] })); pary.append(lewy, prawy); const wi = el('p', 'wiesc', wiesc); wi.setAttribute('role', 'status'); e.replaceChildren(naglowek(o.tytul, o.opis), lista(kryjowki[mojCel]), pary, wi, odpusc(o, () => kryjowki[1].strzalow()));
    };
    async function strzal(w: number, k: number) {
      if (blok) return; const cel = 1 - kto, s = kryjowki[cel].strzel(w, k); if (s.co === 'zle' || s.co === 'bylo') return; ostatni[cel] = klucz(w, k); wiesc = opisStrzalu(s, dwoje || kto === 0); if (kryjowki[cel].koniec()) { blok = true; rysuj(); await spij(700); if (zyje()) koniec(); return; }
      if (s.co !== 'pudlo') { rysuj(); if (!dwoje && kto === 1) await ruchRywala(); return; } blok = true; rysuj(); await spij(dwoje ? 1500 : 950); if (!zyje()) return; kto = cel; if (dwoje) { await zaslona('Zmiana przy ekranie', `Teraz strzela ${imie[kto].toLowerCase()}.`); if (!zyje()) return; wiesc = ''; } blok = false; rysuj(); if (!dwoje && kto === 1) await ruchRywala();
    }
    async function ruchRywala() { await spij(700); if (!zyje() || kto !== 1) return; const [w, k] = wybierzPole(kryjowki[0].widok, los, (o as Bitwa).uwaga); await strzal(w, k); }
    rysuj();
  }
  return { otwarty: () => !e.hidden, zamknij, otworz(o: OpisAbordazu) { zamknij(); e.hidden = false; document.body.classList.add('na-pokladzie'); if (o.tryb === 'szukaj') szukaj(o); else void bitwa(o); } };
}
export { zKlucza };
