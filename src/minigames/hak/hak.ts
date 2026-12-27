/**
 * 🪝 WYŁAWIANIE (Suweren 2026-12-27: „mini-gra wyławiania: hak, kotwica, nurkowanie”). Przekrój wody: na górze łódź, na dnie wrak i pięć skrzyń.
 * Trzymasz linę, a hak idzie w dół. Puszczasz, a wraca z tym, co złapał. Prąd znosi linę, a meduza strąca zdobycz.
 * Czysta logika: ziarno układa dno, `krok` liczy czas. Wynik to część skrzyń na pokładzie, 0–1.
 */
import { losowanie } from '../../swiat/losowanie.ts';

export const SZER = 20, DNO = 11, SKRZYN = 5, CZAS = 50, ZLAPIE = 0.75, MEDUZA_R = 0.62;
export interface Skrzynia { x: number; stan: 'dno' | 'hak' | 'poklad' }
export interface Meduza { x0: number; y: number; zasieg: number; tempo: number; faza: number }
export interface Polow { lodz: number; v: number; /** Długość wypuszczonej liny. */ lina: number; /** O ile prąd zniósł hak od łodzi. */ znos: number; czas: number; skrzynie: Skrzynia[]; meduzy: Meduza[]; prad: number; niesie: number | null; koniec: boolean; ogluszony: number }
export type ZdarzenieHaka = 'zlapal' | 'poklad' | 'meduza' | 'koniec';
export interface SterHaka { bok: number; dol: boolean }

export function rzucHak(ziarno: number): Polow {
  const l = losowanie(ziarno), skrzynie: Skrzynia[] = Array.from({ length: SKRZYN }, (_, i) => ({ x: -SZER / 2 + 2.2 + (i + 0.15 + l() * 0.7) * ((SZER - 4.4) / SKRZYN), stan: 'dno' }));
  return { lodz: 0, v: 0, lina: 0, znos: 0, czas: CZAS, skrzynie, prad: (l() < 0.5 ? -1 : 1) * (0.5 + l() * 0.7), niesie: null, koniec: false, ogluszony: 0, meduzy: Array.from({ length: 4 }, (_, i) => ({ x0: -6 + l() * 12, y: 2.6 + i * 1.9 + l() * 0.6, zasieg: 2 + l() * 3.5, tempo: 0.5 + l() * 0.5, faza: l() * 6.28 })) };
}
export const gdzieMeduza = (m: Meduza, czas: number): { x: number; y: number } => ({ x: m.x0 + Math.sin((CZAS - czas) * m.tempo + m.faza) * m.zasieg, y: m.y + Math.sin((CZAS - czas) * 1.7 + m.faza) * 0.25 });
export const hakX = (p: Polow): number => p.lodz + p.znos;
export const wynikPolowu = (p: Polow): number => p.skrzynie.filter((s) => s.stan === 'poklad').length / p.skrzynie.length;

export function krokHaka(p: Polow, dt: number, s: SterHaka): ZdarzenieHaka[] {
  if (p.koniec) return []; const co: ZdarzenieHaka[] = []; p.czas = Math.max(0, p.czas - dt); p.ogluszony = Math.max(0, p.ogluszony - dt);
  p.v += (Math.max(-1, Math.min(1, s.bok)) * 6 - p.v) * Math.min(1, dt * 4); p.lodz = Math.max(-SZER / 2 + 1, Math.min(SZER / 2 - 1, p.lodz + p.v * dt));
  const dol = s.dol && p.niesie === null && !p.ogluszony; p.lina = Math.max(0, Math.min(DNO, p.lina + (dol ? 5.6 : p.niesie !== null ? -3.6 : -7.5) * dt)); p.znos += (p.prad * (p.lina / DNO) * 1.6 - p.v * 0.12 * (p.lina / DNO) - p.znos) * Math.min(1, dt * 2.2);
  const x = hakX(p); if (p.lina > 0.8 && !p.ogluszony && p.meduzy.some((m) => { const g = gdzieMeduza(m, p.czas); return Math.hypot(g.x - x, g.y - p.lina) < MEDUZA_R; })) { p.ogluszony = 1.1; if (p.niesie !== null) { const k = p.skrzynie[p.niesie]; k.stan = 'dno'; k.x = Math.max(-SZER / 2 + 1.2, Math.min(SZER / 2 - 1.2, x)); p.niesie = null; } co.push('meduza'); }
  if (p.niesie === null && !p.ogluszony && p.lina > DNO - 0.5) { const i = p.skrzynie.findIndex((k) => k.stan === 'dno' && Math.abs(k.x - x) < ZLAPIE); if (i >= 0) { p.skrzynie[i].stan = 'hak'; p.niesie = i; co.push('zlapal'); } }
  if (p.niesie !== null && p.lina <= 0.05) { p.skrzynie[p.niesie].stan = 'poklad'; p.niesie = null; co.push('poklad'); }
  if (!p.czas || p.skrzynie.every((k) => k.stan === 'poklad')) { p.koniec = true; co.push('koniec'); } return co;
}
/** Ster do testów: celuje w najbliższą skrzynię z poprawką na prąd i czeka, aż meduza odpłynie. */
export function sterHaka(p: Polow): SterHaka {
  if (p.niesie !== null) return { bok: 0, dol: false }; const l = p.skrzynie.filter((k) => k.stan === 'dno').sort((a, b) => Math.abs(a.x - p.lodz) - Math.abs(b.x - p.lodz)); if (!l.length) return { bok: 0, dol: false }; const cel = l[0].x - p.prad * 1.6, d = Math.max(-SZER / 2 + 1, Math.min(SZER / 2 - 1, cel)) - p.lodz; return { bok: Math.max(-1, Math.min(1, d * 1.4)), dol: Math.abs(d) < 0.5 };
}
