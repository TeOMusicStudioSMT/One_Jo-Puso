/**
 * 🛟 Rozbicie i kapitanowie do wyłowienia. Czysta logika.
 *
 * Statek ma trzy próby (plus legendarne przedmioty). Po ostatniej idzie na dno razem z modułami, kartą kadłuba i ładownią, a gracz zaczyna
 * nową łodzią. Zostają: baza i jej budynki, znane morza, talia, sakiewka oraz to, co z ładowni ochronił skarbiec.
 * Kapitan dryfuje na morzu, na którym zatonął. Kto go wyłowi, odzyska najlepszy moduł, kartę kadłuba i część materiałów.
 */
import { dopisz, MATERIALY, MIEJSCA, modul, nowyStatek, przelicz, pustyZapas, wczytajStatek, type Modul, type StatekGrv, type Zapas } from '../statek/statekGrv.ts';
import { OCHRONA } from './baza.ts';
import { losowanie } from '../swiat/losowanie.ts';
import type { NowyStatek, PrzygodaZapisu } from './przygoda.ts';

export interface Rozbitek { id: string; statek: StatekGrv; morze: number; x: number; z: number; kiedy: string; /** Karta kadłuba, która poszła na dno. Gra sprawdza ją widełkami, zanim odda. */ karta: unknown | null }
export const NAJWYZEJ_ROZBITKOW = 6;

/** Gdzie prąd zaniesie kapitana: wolna woda 18–40 od miejsca katastrofy, daleko od brzegów. Zawsze to samo miejsce dla tego samego statku. */
export function gdzieDryfuje(bok: number, ziarno: number, od: { x: number; z: number }, wyspy: readonly { x: number; z: number; promien: number }[]): { x: number; z: number } {
  const l = losowanie(ziarno), r = bok / 2 - 8; for (let i = 0; i < 200; i++) { const a = l() * 6.283, d = 18 + l() * 22, x = od.x + Math.cos(a) * d, z = od.z + Math.sin(a) * d; if (Math.abs(x) < r && Math.abs(z) < r && wyspy.every((w) => Math.hypot(w.x - x, w.z - z) > w.promien + 5)) return { x, z }; } return { x: Math.max(-r, Math.min(r, od.x)), z: Math.max(-r, Math.min(r, od.z)) };
}
export function rozbij(p: PrzygodaZapisu, o: { x: number; z: number; kiedy: string; karta: unknown | null; nowy: NowyStatek; morzeId: string }): PrzygodaZapisu {
  const r: Rozbitek = { id: `kapitan-${p.statek.id.slice(7)}`, statek: p.statek, morze: p.morze, x: o.x, z: o.z, kiedy: o.kiedy, karta: o.karta }, materialy = pustyZapas(), chroni = p.baza ? OCHRONA[p.budynki.skarbiec] : 0; for (const m of MATERIALY) materialy[m] = Math.floor(p.materialy[m] * chroni);
  return { ...p, materialy, rozbitkowie: [...p.rozbitkowie.filter((x) => x.id !== r.id), r].slice(-NAJWYZEJ_ROZBITKOW), statek: nowyStatek({ ...o.nowy, morze: o.morzeId }) };
}
/** Co kapitan oddaje: najlepszy moduł, jeśli jest lepszy od obecnego, a za resztę połowę materiałów. */
export function dary(r: Rozbitek, teraz: StatekGrv): { modul: Modul | null; materialy: Zapas } {
  const stare = MIEJSCA.map((m) => modul(r.statek.moduly[m])!).sort((a, b) => b.poziom - a.poziom), najl = stare.find((m) => m.poziom > (modul(teraz.moduly[m.miejsce])?.poziom ?? 0)) ?? null, materialy = pustyZapas();
  for (const m of stare) if (m !== najl) for (const k of MATERIALY) materialy[k] += Math.floor((m.koszt[k] ?? 0) / 2); return { modul: najl, materialy };
}
export function wylow(p: PrzygodaZapisu, id: string, morzeId: string, kiedy: string): { przygoda: PrzygodaZapisu; dary: ReturnType<typeof dary>; karta: unknown | null } | null {
  const r = p.rozbitkowie.find((x) => x.id === id); if (!r) return null; const d = dary(r, p.statek), materialy = { ...p.materialy }; for (const k of MATERIALY) materialy[k] += d.materialy[k];
  const s = d.modul ? przelicz({ ...p.statek, moduly: { ...p.statek.moduly, [d.modul.miejsce]: d.modul.id } }) : p.statek; return { przygoda: { ...p, materialy, rozbitkowie: p.rozbitkowie.filter((x) => x !== r), statek: dopisz(s, { co: 'kapitan', morze: morzeId, kiedy, opis: `Wyłowiony kapitan statku ${r.statek.nazwa}.` }) }, dary: d, karta: r.karta };
}
/** Rozbitkowie z zapisu: tylko ci, których statek się zgadza i których miejsce leży na karcie. */
export function oczyscRozbitkow(x: unknown, morz: number, bok: number): Rozbitek[] {
  return (Array.isArray(x) ? x : []).flatMap((r) => { const s = wczytajStatek(r?.statek), ok = s && Number.isInteger(r.morze) && r.morze >= 1 && r.morze <= morz && [r.x, r.z].every((v) => typeof v === 'number' && Math.abs(v) < bok / 2) && !Number.isNaN(Date.parse(r.kiedy)); return ok ? [{ id: `kapitan-${s.id.slice(7)}`, statek: s, morze: r.morze, x: r.x, z: r.z, kiedy: r.kiedy, karta: r.karta && typeof r.karta === 'object' ? r.karta : null }] : []; }).slice(-NAJWYZEJ_ROZBITKOW);
}
