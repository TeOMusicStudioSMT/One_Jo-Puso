/**
 * 🌀 Przeprawa między kartami mórz: cieśnina z rafami, wirami, prądami i sztormem. Czysta logika z ziarna; obraz rysuje `scena.ts`.
 *
 * Statek płynie sam naprzód, gracz trzyma ster i tempo. ⚠️ DROGA ZAWSZE ISTNIEJE: rafy i wiry układają się wokół wolnego korytarza,
 * którym w teście przepływa bot. Trudność zwęża korytarz, ale go nie zamyka.
 */
import { losowanie } from '../../swiat/losowanie.ts';
import type { Material } from '../../statek/statekGrv.ts';

export const DLUGOSC = 430, POL = 12, PREDKOSC = 10.5, KADLUB_R = 0.85, NIETYKALNY = 1.6;
export type Lup = Material | 'dublony';
export interface Rafa { d: number; x: number; r: number }
export interface Wir { d: number; x: number; r: number }
export interface Prad { od: number; do: number; x: number; w: number; /** Dodatnia prędkość niesie naprzód, ujemna hamuje. */ sila: number }
export interface Burza { od: number; do: number; /** W którą stronę spycha wiatr. */ strona: -1 | 1; sila: number }
export interface Skrzynia { d: number; x: number; co: Lup; ile: number }
export interface Ciesnina { ziarno: number; trudnosc: number; rafy: Rafa[]; wiry: Wir[]; prady: Prad[]; burze: Burza[]; skrzynie: Skrzynia[]; /** Środek wolnego korytarza na tej odległości. */ sciezka(d: number): number }

/** `trudnosc` 1–3: numer przeprawy. Rośnie z nią gęstość raf i siła wiatru. */
export function ulozCiesnine(ziarno: number, trudnosc: number): Ciesnina {
  const los = losowanie(ziarno * 613 + trudnosc * 97), f = [los() * 6.28, los() * 6.28, los() * 6.28], t = Math.max(1, Math.min(3, trudnosc));
  const sciezka = (d: number) => (Math.sin(d * 0.021 + f[0]) * 4.2 + Math.sin(d * 0.047 + f[1]) * 2.2 + Math.sin(d * 0.009 + f[2]) * 1.6) * Math.min(1, d / 40) * 0.95, wolne = [3.5, 3.2, 2.9][t - 1];
  const rafy: Rafa[] = [], wiry: Wir[] = [], burze: Burza[] = [], prady: Prad[] = [], skrzynie: Skrzynia[] = [];
  /** Odstęp od korytarza liczony na całej długości przeszkody, a nie tylko w jej środku. */
  const zDala = (d: number, x: number, r: number) => { for (let q = -r - 2; q <= r + 2; q += 1) if (Math.abs(x - sciezka(d + q)) < r + wolne) return false; return true; };
  for (let d = 34; d < DLUGOSC - 24; d += [8.5, 7.2, 6.1][t - 1] + los() * 4) for (let i = 0, n = 1 + Math.floor(los() * 2.4); i < n; i++) for (let p = 0; p < 8; p++) { const r = 0.8 + los() * 1.5, x = (los() * 2 - 1) * (POL - 0.5), q = d + (los() - 0.5) * 4; if (!zDala(q, x, r) || rafy.some((k) => Math.hypot(k.d - q, k.x - x) < k.r + r + 0.4)) continue; rafy.push({ d: q, x, r }); break; }
  for (let i = 0, n = 2 + t; i < n; i++) for (let p = 0; p < 30; p++) { const d = 80 + ((i + los()) / n) * (DLUGOSC - 130), x = (los() < 0.5 ? -1 : 1) * (5.5 + los() * 4), s = sciezka(d); if (Math.abs(x - s) < 6.2 || rafy.some((k) => Math.hypot(k.d - d, k.x - x) < k.r + 3.4) || wiry.some((k) => Math.abs(k.d - d) < 30)) continue; wiry.push({ d, x, r: 6.4 }); break; }
  for (let i = 0; i < 5; i++) { const od = 50 + i * 76 + los() * 24, dobry = i % 3 !== 2; prady.push({ od, do: od + 26 + los() * 12, x: sciezka(od + 16) + (dobry ? 0 : (los() < 0.5 ? -1 : 1) * 4.6), w: 2, sila: dobry ? 5.5 : -4 }); }
  for (let i = 0; i < t; i++) { const od = 130 + i * 110 + los() * 26; burze.push({ od, do: od + 58, strona: los() < 0.5 ? -1 : 1, sila: 3.4 + t * 0.9 }); }
  const PULA: [Lup, number][] = [['drewno', 2], ['drewno', 2], ['plotno', 2], ['plotno', 1], ['zelazo', 1], ['zelazo', 1], ['dublony', 6], ['dublony', 9]];
  for (let d = 44; d < DLUGOSC - 30; d += 21 + los() * 9) for (let p = 0; p < 12; p++) { const s = sciezka(d), x = Math.max(-POL + 1.5, Math.min(POL - 1.5, s + (los() * 2 - 1) * (p < 6 ? 4.6 : 2.4))); if (rafy.some((k) => Math.hypot(k.d - d, k.x - x) < k.r + 1.7) || wiry.some((k) => Math.hypot(k.d - d, k.x - x) < 3)) continue; const [co, ile] = PULA[Math.floor(los() * PULA.length)]; skrzynie.push({ d, x, co, ile: co === 'dublony' ? ile + t * 2 : ile }); break; }
  // kryształy leżą tam, gdzie trzeba zaryzykować: tuż przy wirze. Ostatni wir zawsze jakiś ma
  for (const w of wiry.slice(-t)) skrzynie.push({ d: w.d, x: w.x - Math.sign(w.x - sciezka(w.d)) * 3.1, co: 'krysztal', ile: 1 });
  return { ziarno, trudnosc: t, rafy, wiry, prady, burze, skrzynie: skrzynie.filter((s) => !rafy.some((k) => Math.hypot(k.d - s.d, k.x - s.x) < k.r + 1.1)).sort((a, b) => a.d - b.d), sciezka };
}

export interface Ster { /** −1 lewo, 1 prawo. */ bok: number; /** −1 zwolnij, 1 pełny żagiel. */ gaz: number }
export type ZdarzeniePrzeprawy = { typ: 'rafa' | 'wir' | 'brzeg'; x: number; d: number } | { typ: 'skrzynia'; s: Skrzynia } | { typ: 'burza'; b: Burza } | { typ: 'koniec'; doplynal: boolean };
export interface Rejs { c: Ciesnina; d: number; x: number; vx: number; v: number; kadlub: number; maks: number; oslona: number; czas: number; wBurzy: Burza | null; wPradzie: Prad | null; wWirze: Wir | null; lup: Partial<Record<Lup, number>>; zebrane: Set<Skrzynia>; koniec: null | 'port' | 'wrak'; krok(dt: number, s: Ster): ZdarzeniePrzeprawy[] }

export function wyplyn(c: Ciesnina, statek: { wytrzymalosc: number; zwrotnosc: number }): Rejs {
  const maks = 3 + statek.wytrzymalosc, zwrot = 1 + statek.zwrotnosc; let odWiru = 0;
  const r: Rejs = {
    c, d: 0, x: 0, vx: 0, v: PREDKOSC * 0.6, kadlub: maks, maks, oslona: 0, czas: 0, wBurzy: null, wPradzie: null, wWirze: null, lup: {}, zebrane: new Set(), koniec: null,
    krok(dt, s) {
      const z: ZdarzeniePrzeprawy[] = []; if (r.koniec) return z; r.czas += dt; r.oslona = Math.max(0, r.oslona - dt); const bok = Math.max(-1, Math.min(1, s.bok)), gaz = Math.max(-1, Math.min(1, s.gaz));
      r.wPradzie = c.prady.find((p) => r.d > p.od && r.d < p.do && Math.abs(r.x - p.x) < p.w) ?? null; const cel = PREDKOSC + gaz * 3.2 + (r.wPradzie?.sila ?? 0); r.v += (cel - r.v) * Math.min(1, dt * 1.7);
      let ax = bok * 26 * zwrot; const b = c.burze.find((q) => r.d > q.od && r.d < q.do) ?? null; if (b && b !== r.wBurzy) z.push({ typ: 'burza', b }); r.wBurzy = b; if (b) ax += b.strona * b.sila * (0.65 + 0.5 * Math.sin(r.czas * 1.7) + 0.25 * Math.sin(r.czas * 4.3));
      r.wWirze = null; for (const w of c.wiry) { const dx = w.x - r.x, dd = w.d - r.d, o = Math.hypot(dx, dd); if (o > w.r) continue; r.wWirze = w; const m = 1 - o / w.r; ax += (dx / (o || 1)) * m * 21; if (o < 1.5) { odWiru += dt; r.v *= 1 - dt * 1.5; if (odWiru > 0.25 && !r.oslona) { odWiru = 0; uderz('wir', r.x, r.d); r.vx = -Math.sign(dx || 1) * 7; } } }
      r.vx += ax * dt; r.vx *= Math.exp(-dt * 2.9); r.x += r.vx * dt; r.d += r.v * dt;
      if (Math.abs(r.x) > POL) { r.x = Math.sign(r.x) * POL; r.vx = -Math.sign(r.x) * 4.5; if (!r.oslona) uderz('brzeg', r.x, r.d); }
      for (const k of c.rafy) { const dx = r.x - k.x, dd = r.d - k.d, o = Math.hypot(dx, dd), m = k.r + KADLUB_R; if (o >= m) continue; const s2 = Math.sign(dx) || 1; r.x += s2 * (m - o) * 0.6; r.vx = s2 * 6; if (!r.oslona) { r.v *= 0.45; uderz('rafa', k.x, k.d); } }
      for (const q of c.skrzynie) if (!r.zebrane.has(q) && Math.hypot(q.x - r.x, q.d - r.d) < 1.7) { r.zebrane.add(q); r.lup[q.co] = (r.lup[q.co] ?? 0) + q.ile; z.push({ typ: 'skrzynia', s: q }); }
      if (!r.koniec && r.d >= DLUGOSC) { r.koniec = 'port'; z.push({ typ: 'koniec', doplynal: true }); } return z;
      function uderz(typ: 'rafa' | 'wir' | 'brzeg', x: number, d: number) { r.kadlub -= 1; r.oslona = NIETYKALNY; z.push({ typ, x, d }); if (r.kadlub <= 0) { r.koniec = 'wrak'; z.push({ typ: 'koniec', doplynal: false }); } }
    },
  };
  return r;
}
/** Bot do testów i do pomiaru trudności: patrzy kawałek przed dziób i trzyma się korytarza. */
export const sterBota = (r: Rejs, patrzy = 7, los?: () => number): Ster => { const cel = r.c.sciezka(r.d + patrzy) + (los ? (los() - 0.5) * 2 : 0), e = cel - r.x - r.vx * 0.28; return { bok: Math.max(-1, Math.min(1, e * 1.1)), gaz: 0 }; };
