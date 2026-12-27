/**
 * 🧭 Trzy typy wysp i ich nazwy. Czysta logika z ziarna: ta sama wyspa jest zawsze tym samym miejscem.
 *
 * ⚠️ TYP NIE RUSZA POŁOŻENIA WYSP. Losuje się osobno, po ułożeniu archipelagu, więc stare zapisy leżą dokładnie tam, gdzie leżały.
 * Pierścień z kośćmi zostaje na każdej wyspie (tam mieszka Rada 7). Typ mówi, co czeka na brzegu DODATKOWO.
 */
import { losowanie, potasuj } from './losowanie.ts';

export type TypWyspy = 'handlowa' | 'loch' | 'zabudowa';
export const TYPY: Record<TypWyspy, { nazwa: string; opis: string; kolor: string }> = {
  handlowa: { nazwa: 'Wyspa handlowa', opis: 'Naprawa, kupno i sprzedaż kart. Tu też wykupisz się z listu gończego.', kolor: '#ffb067' },
  loch: { nazwa: 'Wyspa z lochem', opis: 'Cztery komnaty pod ziemią. Strażnika pokonasz kartą, a im głębiej, tym lepszy łup.', kolor: '#b99bff' },
  zabudowa: { nazwa: 'Wyspa do zabudowy', opis: 'Pusty brzeg, na którym możesz zatknąć flagę i mieć własną bazę.', kolor: '#8fd98a' },
};
const NAZWY: Record<TypWyspy, readonly string[]> = {
  handlowa: ['Port Trzech Beczek', 'Zatoka Kupców', 'Przystań Suchej Liny', 'Targowisko Mew', 'Port Mosiężny', 'Cypel Solnych Wag', 'Zatoka Pełnych Żagli', 'Przystań Pod Dzwonem', 'Port Ostatniego Grosza'],
  loch: ['Czarny Ząb', 'Skała Szeptów', 'Gardziel', 'Wyspa Zamkniętych Drzwi', 'Pusty Tron', 'Kamienna Studnia', 'Wyspa Bez Echa', 'Schody w Dół', 'Skała Dwóch Cieni'],
  zabudowa: ['Cicha Łacha', 'Wyspa Niczyja', 'Zielony Brzeg', 'Polana na Fali', 'Dobry Początek', 'Wyspa Czterech Palm'],
};
/** Przydział dla `ile` wysp: z 24 po dziewięć handlowych i lochów oraz sześć do zabudowy. */
export function przydzielTypy(ile: number, ziarno: number, nazwy: Record<TypWyspy, readonly string[]> = NAZWY): { typ: TypWyspy; nazwa: string }[] {
  const los = losowanie(ziarno * 7919 + 101), wzor: TypWyspy[] = ['handlowa', 'loch', 'zabudowa', 'handlowa', 'loch', 'handlowa', 'loch', 'zabudowa'];
  const typy = potasuj(Array.from({ length: ile }, (_, i) => wzor[i % wzor.length]), los), pule = Object.fromEntries(Object.entries(nazwy).map(([t, n]) => [t, potasuj(n, los)])) as Record<TypWyspy, string[]>, licz: Record<TypWyspy, number> = { handlowa: 0, loch: 0, zabudowa: 0 };
  return typy.map((typ) => { const n = licz[typ]++, p = pule[typ]; return { typ, nazwa: n < p.length ? p[n] : `${p[n % p.length]} ${Math.floor(n / p.length) + 1}` }; });
}

// ── 🏪 Handel ──
import type { Rzadkosc } from '../karty/model.ts';
export const CENA_KUPNA: Record<Rzadkosc, number> = { zwykla: 12, szlachetna: 24, neonowa: 42, suwerenna: 75 };
/** Sprzedaż daje zawsze mniej niż kupno, żeby targ nie był maszynką do dublonów. */
export const CENA_SPRZEDAZY: Record<Rzadkosc, number> = { zwykla: 4, szlachetna: 9, neonowa: 17, suwerenna: 32 };
export const CENA_NAPRAWY = 6;
/** Trzy karty na ladzie tej wyspy. Kto je już ma, tego nie kuszą. */
export function lada<T extends { id: string }>(pula: readonly T[], ziarno: number, mam: (id: string) => boolean, ile = 3): T[] { return potasuj(pula, losowanie(ziarno ^ 0x5a17)).filter((k) => !mam(k.id)).slice(0, ile); }

// ── 🚩 Baza ──
export const CENA_FLAGI = 25;
/** W tym kręgu wokół własnej bazy Marynarka nie szuka. */
export const PROMIEN_BAZY = 14;

// ── 🪵 Wraki ──
export interface Wrak { id: string; x: number; z: number; co: 'skarb' | 'zasadzka'; dublony: number }
/** Wraki z ziarna. Zawartość też jest z ziarna: odświeżenie strony nie zamieni zasadzki w skarb. */
export function ulozWraki(ile: number, bok: number, ziarno: number, zajete: { x: number; z: number; promien: number }[]): Wrak[] {
  const los = losowanie(ziarno * 31 + 5), kr = bok / 2 - 12, w: Wrak[] = [];
  for (let proba = 0; proba < 900 && w.length < ile; proba++) {
    const x = (los() * 2 - 1) * kr, z = (los() * 2 - 1) * kr; if (Math.hypot(x, z) < 16 || zajete.some((o) => Math.hypot(o.x - x, o.z - z) < o.promien + 6) || w.some((o) => Math.hypot(o.x - x, o.z - z) < 26)) continue;
    w.push({ id: `wrak-${w.length + 1}`, x, z, co: los() < 0.6 ? 'skarb' : 'zasadzka', dublony: 12 + Math.floor(los() * 19) });
  }
  return w;
}
