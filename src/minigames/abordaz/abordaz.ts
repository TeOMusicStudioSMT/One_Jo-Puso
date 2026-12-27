/**
 * 🪝 Abordaż: rywal chowa na pokładzie czterech załogantów, a Ty odgadujesz pola. Czysta logika, jedna dla gracza, bota i aren Stada.
 *
 * 👣 PUDŁO TEŻ MÓWI. Puste pole zdradza, ile pól załogi styka się z nim z ośmiu stron („kroki”). Bez tego byłoby to zgadywanie, a tak jest dedukcja:
 * zero kroków wyklucza całe sąsiedztwo, a dwa kroki mówią, dokąd iść dalej.
 *
 * ⚠️ BOT WIDZI TYLKO `Widok`, czyli to samo co człowiek po drugiej stronie: strzelone pola, kroki i znalezionych. Rozstawienia nie dostaje nigdy.
 */
export type Pole = readonly [wiersz: number, kolumna: number];
/** `.` pokład, `#` burta, `M` maszt. */
export type Poklad = readonly string[];
export interface Zalogant { id: IdZaloganta; pola: Pole[] }
export type IdZaloganta = 'bosman' | 'kucharz' | 'oko' | 'kapitan';
export const ZALOGA: readonly { id: IdZaloganta; pol: number; nazwa: string; opis: string }[] = [
  { id: 'bosman', pol: 3, nazwa: 'Bosman z liną', opis: 'Lina ciągnie się przez trzy pola.' },
  { id: 'kucharz', pol: 2, nazwa: 'Kucharz z kotłem', opis: 'Kocioł stoi tuż obok, razem dwa pola.' },
  { id: 'oko', pol: 2, nazwa: 'Oko z lunetą', opis: 'Luneta wystaje na sąsiednie pole.' },
  { id: 'kapitan', pol: 1, nazwa: 'Kapitan', opis: 'Stoi sam, na jednym polu.' },
];
export const POL_ZALOGI = ZALOGA.reduce((s, z) => s + z.pol, 0);
export const POKLAD: Poklad = ['#......#', '........', '..M..M..', '........', '........', '#......#'];
export const wolne = (p: Poklad, w: number, k: number): boolean => p[w]?.[k] === '.';
export const klucz = (w: number, k: number): number => w * 16 + k;
export const zKlucza = (n: number): Pole => [Math.floor(n / 16), n % 16];
export const wolnePola = (p: Poklad): Pole[] => p.flatMap((r, w) => [...r].flatMap((z, k) => (z === '.' ? [[w, k] as Pole] : [])));

/** Wszystkie miejsca, w których zmieści się ktoś na `ile` pól w linii. */
export function miejsca(p: Poklad, ile: number): Pole[][] {
  const l: Pole[][] = []; for (const [w, k] of wolnePola(p)) for (const [dw, dk] of ile === 1 ? [[0, 1]] : [[0, 1], [1, 0]]) { const m = Array.from({ length: ile }, (_, i) => [w + dw * i, k + dk * i] as Pole); if (m.every(([a, b]) => wolne(p, a, b))) l.push(m); } return l;
}
/** Dlaczego takie rozstawienie jest złe. Pusta lista = można grać. */
export function bledyZalogi(p: Poklad, zaloga: readonly Zalogant[]): string[] {
  const b: string[] = [], zajete = new Set<number>(); if (zaloga.length !== ZALOGA.length || new Set(zaloga.map((z) => z.id)).size !== ZALOGA.length) return ['załoga: dokładnie bosman, kucharz, oko i kapitan'];
  for (const z of zaloga) {
    const wzor = ZALOGA.find((x) => x.id === z.id); if (!wzor) { b.push(`nieznany załogant „${z.id}”`); continue; } if (!Array.isArray(z.pola) || z.pola.length !== wzor.pol) { b.push(`${z.id}: zajmuje ${wzor.pol} pola`); continue; }
    if (!z.pola.every((q) => Array.isArray(q) && wolne(p, q[0], q[1]))) b.push(`${z.id}: stoi na burcie, maszcie albo za burtą`); const s = [...z.pola].sort((x, y) => x[0] - y[0] || x[1] - y[1]), pion = s.every((q, i) => q[1] === s[0][1] && q[0] === s[0][0] + i), poziom = s.every((q, i) => q[0] === s[0][0] && q[1] === s[0][1] + i); if (!pion && !poziom) b.push(`${z.id}: pola muszą iść jedną linią`);
    for (const [w, k] of z.pola) { const n = klucz(w, k); if (zajete.has(n)) b.push(`${z.id}: to pole już ktoś zajmuje`); zajete.add(n); }
  }
  return b;
}
export function rozstaw(p: Poklad, los: () => number): Zalogant[] {
  for (let proba = 0; proba < 200; proba++) { const zajete = new Set<number>(), w: Zalogant[] = []; for (const z of ZALOGA) { const m = miejsca(p, z.pol).filter((x) => x.every(([a, b]) => !zajete.has(klucz(a, b)))); if (!m.length) break; const pola = m[Math.floor(los() * m.length)]; pola.forEach(([a, b]) => zajete.add(klucz(a, b))); w.push({ id: z.id, pola }); } if (w.length === ZALOGA.length) return w; }
  throw new Error('Na tym pokładzie nie zmieści się cała załoga.');
}

/** To, co wie strzelający: pudła z krokami, trafienia i ci, których już znalazł. */
export interface Widok { poklad: Poklad; pudla: Map<number, number>; trafienia: Set<number>; znalezieni: Zalogant[] }
export type Strzal = { co: 'zle' | 'bylo' } | { co: 'pudlo'; kroki: number } | { co: 'trafiony' } | { co: 'znaleziony'; kto: Zalogant };
export interface Kryjowka { widok: Widok; strzel(w: number, k: number): Strzal; koniec(): boolean; strzalow(): number; /** Dopiero po walce: gdzie stali. */ odkryj(): readonly Zalogant[] }
export function utworzKryjowke(poklad: Poklad, zaloga: readonly Zalogant[]): Kryjowka {
  const b = bledyZalogi(poklad, zaloga); if (b.length) throw new Error(b.join('; ')); const kto = new Map<number, Zalogant>(); for (const z of zaloga) for (const [w, k] of z.pola) kto.set(klucz(w, k), z);
  const widok: Widok = { poklad, pudla: new Map(), trafienia: new Set(), znalezieni: [] };
  return {
    widok, koniec: () => widok.znalezieni.length === zaloga.length, strzalow: () => widok.pudla.size + widok.trafienia.size, odkryj: () => zaloga,
    strzel(w, k) {
      if (!wolne(poklad, w, k)) return { co: 'zle' }; const n = klucz(w, k); if (widok.pudla.has(n) || widok.trafienia.has(n)) return { co: 'bylo' }; const z = kto.get(n);
      if (!z) { let kroki = 0; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) if (kto.has(klucz(w + a, k + c)) && k + c >= 0 && w + a >= 0) kroki++; widok.pudla.set(n, kroki); return { co: 'pudlo', kroki }; }
      widok.trafienia.add(n); if (z.pola.every(([a, c]) => widok.trafienia.has(klucz(a, c)))) { widok.znalezieni.push(z); return { co: 'znaleziony', kto: z }; } return { co: 'trafiony' };
    },
  };
}

/**
 * 🧠 Bot układa w głowie rozstawienia zgodne z tym, co widać, i strzela tam, gdzie załoga stoi najczęściej.
 * `uwaga` 0–1: jak często bierze pod uwagę kroki. Łatwy rywal słucha jednym uchem.
 */
export function wybierzPole(v: Widok, los: () => number, uwaga = 1, prob = 70): Pole {
  const slucha = los() < uwaga, wolneTeraz = wolnePola(v.poklad).filter(([w, k]) => !v.pudla.has(klucz(w, k)) && !v.trafienia.has(klucz(w, k))), znalezione = new Set(v.znalezieni.flatMap((z) => z.pola.map(([w, k]) => klucz(w, k)))), otwarte = [...v.trafienia].filter((n) => !znalezione.has(n)), ilu = ZALOGA.filter((z) => !v.znalezieni.some((x) => x.id === z.id));
  const kand = ilu.map((z) => miejsca(v.poklad, z.pol).map((m) => m.map(([w, k]) => klucz(w, k))).filter((m) => m.every((n) => !v.pudla.has(n) && !znalezione.has(n)) && m.some((n) => !v.trafienia.has(n)))); const waga = new Map<number, number>();
  const pudla = [...v.pudla]; let dobrych = 0;
  for (let i = 0; i < prob * 14 && dobrych < prob; i++) {
    const zaj = new Set(znalezione); let ok = true; for (const j of ilu.map((_, x) => x).sort(() => los() - 0.5)) { const l = kand[j]; let m: number[] | null = null; for (let q = 0; q < 8; q++) { const x = l[Math.floor(los() * l.length)]; if (x?.every((n) => !zaj.has(n))) { m = x; break; } } if (!m) { ok = false; break; } m.forEach((n) => zaj.add(n)); }
    if (!ok || !otwarte.every((n) => zaj.has(n))) continue; let bledu = 0; if (slucha) for (const [n, k] of pudla) { let s = 0; for (const d of [-17, -16, -15, -1, 1, 15, 16, 17]) if (zaj.has(n + d)) s++; bledu += Math.abs(s - k); if (bledu > 3) break; }
    if (bledu > 3) continue; const w = [1, 0.12, 0.02, 0.004][bledu]; if (!bledu) dobrych++; for (const n of zaj) if (!v.trafienia.has(n)) waga.set(n, (waga.get(n) ?? 0) + w);
  }
  if (!waga.size) { const obok = wolneTeraz.filter(([w, k]) => otwarte.some((n) => { const [a, b] = zKlucza(n); return Math.abs(a - w) + Math.abs(b - k) === 1; })), l = obok.length ? obok : wolneTeraz; return l[Math.floor(los() * l.length)]; }
  let naj = -1, w = 0; for (const [n, x] of waga) { const y = x + los() * 1e-6; if (y > w) { w = y; naj = n; } } return zKlucza(naj);
}
