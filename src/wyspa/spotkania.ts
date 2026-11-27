/**
 * 🏝️ Kto czeka na wyspie — pierwszy kawałek planszy, zanim staną na niej kości.
 *
 * ⚠️ RADA 7 NIE JEST DANA. Każdy z nich mieszka na KONKRETNEJ wyspie i trzeba tam dopłynąć.
 * Przypisanie jest deterministyczne (ten sam numer wyspy = ta sama osoba), więc gracz, który
 * wie, gdzie kogo zostawił, wie, dokąd wrócić. Losowanie przy każdym wejściu zamieniłoby
 * archipelag w automat.
 *
 * To jest pole „spotkanie" z planszy wyspy, zrobione jako pierwsze — nie atrapa planszy.
 * Kości, port, targ i wrak dochodzą wokół niego; ta funkcja zostaje.
 */
import type { Karta } from '../karty/model.ts';

/** Co która wyspa: co trzecia gości kogoś z Rady, reszta jest pusta — i nic nie udaje. */
export const CO_KTORA = 3;
export const PIERWSZA = 2;

export function ktoNaWyspie(nr: number, pula: Karta[]): Karta | null {
  if (nr < PIERWSZA || (nr - PIERWSZA) % CO_KTORA !== 0) return null;
  const i = (nr - PIERWSZA) / CO_KTORA;
  return pula[i] ?? null;
}

/** Ile wysp trzeba odwiedzić, żeby zebrać całą pulę — do podpowiedzi i do testu. */
export function ileWyspPotrzeba(pula: Karta[]): number {
  return pula.length ? PIERWSZA + (pula.length - 1) * CO_KTORA + 1 : 0;
}
