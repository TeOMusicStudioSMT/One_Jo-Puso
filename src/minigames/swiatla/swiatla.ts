/**
 * 🏮 Światła Portu: planszówka z karczmy. Czyste zasady, bez DOM-u i bez świata gry.
 *
 * Dwie osoby stawiają na zmianę latarnie 1–4 na zatoce 5×5. Latarnia świeci w czterech kierunkach i słabnie o 1 na każdym polu,
 * skała zatrzymuje światło. Pole należy do tego, kto świeci na nim mocniej; boja liczy się za dwa. Bez losowania: wszystko widać.
 */
export const BOK = 5, POL = BOK * BOK, REKA = [1, 1, 2, 2, 3, 4] as const;
export type Kto = 0 | 1;
export interface Partia { skaly: boolean[]; boje: boolean[]; latarnie: ({ kto: Kto; n: number } | null)[]; reka: [number[], number[]]; tura: Kto; zaczal: Kto; ziarno: number }
export interface Ruch { pole: number; n: number }
export const losowy = (z: number) => () => { z = (z + 0x6d2b79f5) >>> 0; let t = Math.imul(z ^ (z >>> 15), 1 | z); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Zatoka z ziarna: trzy skały i dwie boje, nigdy na środku, bo tam zaczyna się każda kłótnia. */
export function nowaPartia(ziarno: number, zaczyna: Kto = 0): Partia {
  const los = losowy(ziarno), wolne = Array.from({ length: POL }, (_, i) => i).filter((i) => i !== (POL - 1) / 2), wez = () => wolne.splice(Math.floor(los() * wolne.length), 1)[0], skaly = Array<boolean>(POL).fill(false), boje = Array<boolean>(POL).fill(false); for (let i = 0; i < 3; i++) skaly[wez()] = true; for (let i = 0; i < 2; i++) boje[wez()] = true;
  return { skaly, boje, latarnie: Array(POL).fill(null), reka: [[...REKA], [...REKA]], tura: zaczyna, zaczal: zaczyna, ziarno };
}
/** Pola, do których dochodzi światło, z siłą na każdym. */
export function promienie(skaly: boolean[], pole: number, n: number): [number, number][] {
  const w: [number, number][] = [[pole, n]], x = pole % BOK, y = Math.floor(pole / BOK); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 1; k < n; k++) { const a = x + dx * k, b = y + dy * k; if (a < 0 || b < 0 || a >= BOK || b >= BOK || skaly[b * BOK + a]) break; w.push([b * BOK + a, n - k]); } return w;
}
/** Światło na polach: plus = gracz (0), minus = rywal (1). */
export function swiatlo(p: Pick<Partia, 'skaly' | 'latarnie'>): [number[], number[]] { const s: [number[], number[]] = [Array(POL).fill(0), Array(POL).fill(0)]; p.latarnie.forEach((l, i) => { if (l) for (const [q, m] of promienie(p.skaly, i, l.n)) s[l.kto][q] += m; }); return s; }
export const czyje = (s: [number[], number[]], i: number): Kto | null => (s[0][i] > s[1][i] ? 0 : s[1][i] > s[0][i] ? 1 : null);
export function punkty(p: Pick<Partia, 'skaly' | 'boje' | 'latarnie'>): [number, number] { const s = swiatlo(p), w: [number, number] = [0, 0]; for (let i = 0; i < POL; i++) { const k = p.skaly[i] ? null : czyje(s, i); if (k !== null) w[k] += p.boje[i] ? 2 : 1; } return w; }
export const koniec = (p: Partia) => !p.reka[0].length && !p.reka[1].length;
export const moznaPostawic = (p: Partia, r: Ruch) => Number.isInteger(r.pole) && r.pole >= 0 && r.pole < POL && !p.skaly[r.pole] && !p.latarnie[r.pole] && p.reka[p.tura].includes(r.n);
export function postaw(p: Partia, r: Ruch): Partia { if (!moznaPostawic(p, r)) throw new Error('Tej latarni nie da się tu postawić.'); const reka = [[...p.reka[0]], [...p.reka[1]]] as Partia['reka']; reka[p.tura].splice(reka[p.tura].indexOf(r.n), 1); const latarnie = [...p.latarnie]; latarnie[r.pole] = { kto: p.tura, n: r.n }; return { ...p, latarnie, reka, tura: (1 - p.tura) as Kto }; }

// ── 🧠 RYWALE: ci sami ludzie, ta sama plansza, inna głowa ──
export type Rywal = 'mewa' | 'bosman' | 'latarniczka';
/** Ocena w liczbach całkowitych: pole ×8 i odrobina za zapas światła, żeby nie bronić pola, które i tak stoi. */
function roznica(p: Partia, d: Int8Array): number { let w = 0; for (let i = 0; i < POL; i++) { if (p.skaly[i]) continue; const x = d[i], waga = p.boje[i] ? 2 : 1; w += waga * (Math.sign(x) * 8 + Math.max(-2, Math.min(2, x))); } return w; }
export function mysl(p: Partia, kto: Rywal, los: () => number = Math.random): Ruch {
  const ja = p.tura, on = (1 - ja) as Kto, s = swiatlo(p), d = new Int8Array(POL); for (let i = 0; i < POL; i++) d[i] = s[ja][i] - s[on][i];
  const zajete = p.latarnie.map((l, i) => !!l || p.skaly[i]), promien = new Map<number, [number, number][]>(), pr = (q: number, n: number) => { const k = q * 5 + n; let w = promien.get(k); if (!w) promien.set(k, (w = promienie(p.skaly, q, n))); return w; }, swiec = (q: number, n: number, z: number) => { for (const [i, m] of pr(q, n)) d[i] += m * z; };
  const ruchy = (reka: number[]) => { const w: Ruch[] = [], rozne = [...new Set(reka)]; for (let q = 0; q < POL; q++) if (!zajete[q]) for (const n of rozne) w.push({ pole: q, n }); return w; };
  /** Najlepsza odpowiedź drugiej strony (z jej punktu widzenia odejmuje). */
  const odpowiedz = (reka: number[], znak: number) => { let naj = -Infinity; for (const r of ruchy(reka)) { swiec(r.pole, r.n, znak); naj = Math.max(naj, znak * roznica(p, d)); swiec(r.pole, r.n, -znak); } return naj === -Infinity ? znak * roznica(p, d) : naj; };
  const oceny = ruchy(p.reka[ja]).map((r) => { swiec(r.pole, r.n, 1); zajete[r.pole] = true; const w = kto === 'mewa' ? roznica(p, d) - r.n * 3 : -odpowiedz(p.reka[on], -1) - (kto === 'latarniczka' ? 0 : r.n); swiec(r.pole, r.n, -1); zajete[r.pole] = false; return { r, w: w + los() * (kto === 'mewa' ? 26 : kto === 'bosman' ? 12 : 0.5) }; }).sort((a, b) => b.w - a.w);
  if (kto !== 'latarniczka' || p.reka[ja].length < 2) return oceny[0].r;
  // Latarniczka liczy trzeci ruch dla najlepszych pomysłów: moje, jego najlepsze, znowu moje
  let naj = oceny[0], ile = -Infinity; for (const o of oceny.slice(0, 10)) {
    swiec(o.r.pole, o.r.n, 1); zajete[o.r.pole] = true; const moja = [...p.reka[ja]]; moja.splice(moja.indexOf(o.r.n), 1); let zle = Infinity; const jego = ruchy(p.reka[on]).map((r) => { swiec(r.pole, r.n, -1); const w = roznica(p, d); swiec(r.pole, r.n, 1); return { r, w }; }).sort((a, b) => a.w - b.w).slice(0, 8);
    for (const j of jego) { swiec(j.r.pole, j.r.n, -1); zajete[j.r.pole] = true; zle = Math.min(zle, odpowiedz(moja, 1)); zajete[j.r.pole] = false; swiec(j.r.pole, j.r.n, 1); } if (!jego.length) zle = roznica(p, d); swiec(o.r.pole, o.r.n, -1); zajete[o.r.pole] = false; if (zle > ile) { ile = zle; naj = o; } }
  return naj.r;
}
