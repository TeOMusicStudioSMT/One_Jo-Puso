/**
 * ⭐ List gończy: 0–7 gwiazdek i Marynarka, która według nich szuka. Czysta logika.
 *
 * Gra liczy ROZGŁOS (0–14), a gwiazdka to każde rozpoczęte dwa punkty. Dzięki temu jedna wygrana od razu daje gwiazdkę,
 * a mandat albo spokojna chwila poza wzrokiem Marynarki zdejmuje ją po kawałku, a nie skokiem.
 *
 * ⚠️ ŻADEN OKRĘT NIE JEST SZYBSZY NIŻ PODSTAWOWA ŁÓDŹ (4 j./s). Od Marynarki zawsze da się odpłynąć: gwiazdki zabierają czas i miejsce, nie szansę.
 */
export const MAKS_GWIAZDEK = 7;
export const MAKS_ROZGLOSU = MAKS_GWIAZDEK * 2;
export const gwiazdki = (rozglos: number): number => Math.min(MAKS_GWIAZDEK, Math.ceil(Math.max(0, rozglos) / 2));
export const ogranicz = (r: number): number => Math.max(0, Math.min(MAKS_ROZGLOSU, Math.round(r) || 0));

/** Co zmienia rozgłos. Owoc na piratach go nie rusza: cisza nie trafia na listy gończe. */
export const ZA_CO = { wygranaZPiratami: 2, wygranaZMarynarka: 3, ucieczkaPrzedMarynarka: 1, wrak: 1, mandat: -2, aresztowanie: -4, owocNaMarynarke: -3, chwilaCiszy: -1 } as const;
/** Co ile sekund poza wzrokiem Marynarki schodzi jeden punkt rozgłosu. Przy własnej bazie dwa razy szybciej. */
export const CHWILA_CISZY = 50;
export const CHWILA_PRZY_BAZIE = 25;

export type Klasa = 'kuter' | 'bryg' | 'fregata' | 'liniowy';
export const KLASY: Record<Klasa, { nazwa: string; krotko: string; dlugosc: number; kart: number; sila: number }> = {
  kuter: { nazwa: 'Kuter patrolowy', krotko: 'kuter', dlugosc: 2.2, kart: 3, sila: 0 },
  bryg: { nazwa: 'Bryg Marynarki', krotko: 'bryg', dlugosc: 2.9, kart: 4, sila: 0 },
  fregata: { nazwa: 'Fregata Marynarki', krotko: 'fregata', dlugosc: 3.6, kart: 5, sila: 1 },
  liniowy: { nazwa: 'Okręt liniowy', krotko: 'okręt liniowy', dlugosc: 4.4, kart: 5, sila: 2 },
};
export interface Poscig { okretow: number; predkosc: number; promien: number; /** Co ile sekund dowództwo podaje nowe miejsce poszukiwań. */ rozkazCo: number; /** Jak daleko od prawdy bywa to miejsce. */ blad: number; /** Co ile sekund może nadpłynąć następny okręt. */ posilkiCo: number; klasy: Klasa[] }
/** Indeks = liczba gwiazdek. Zero to zwykły patrol, który nikogo nie szuka. */
export const POSCIG: readonly Poscig[] = [
  { okretow: 1, predkosc: 1.0, promien: 6, rozkazCo: 30, blad: 60, posilkiCo: 40, klasy: ['kuter'] },
  { okretow: 1, predkosc: 1.7, promien: 7, rozkazCo: 20, blad: 26, posilkiCo: 30, klasy: ['kuter'] },
  { okretow: 2, predkosc: 2.0, promien: 8, rozkazCo: 17, blad: 22, posilkiCo: 26, klasy: ['kuter', 'bryg'] },
  { okretow: 2, predkosc: 2.4, promien: 9, rozkazCo: 14, blad: 18, posilkiCo: 22, klasy: ['bryg'] },
  { okretow: 3, predkosc: 2.7, promien: 10, rozkazCo: 11, blad: 15, posilkiCo: 18, klasy: ['bryg', 'fregata'] },
  { okretow: 3, predkosc: 3.0, promien: 11, rozkazCo: 9, blad: 12, posilkiCo: 15, klasy: ['fregata'] },
  { okretow: 4, predkosc: 3.3, promien: 12, rozkazCo: 7, blad: 10, posilkiCo: 12, klasy: ['fregata', 'liniowy'] },
  { okretow: 5, predkosc: 3.6, promien: 13, rozkazCo: 5, blad: 8, posilkiCo: 9, klasy: ['liniowy', 'fregata'] },
];
export const poscig = (g: number): Poscig => POSCIG[Math.max(0, Math.min(MAKS_GWIAZDEK, g))];

/** Kwota na liście. Rośnie szybciej niż gwiazdki, żeby siódma była powodem do dumy. */
export const nagroda = (rozglos: number): number => { const r = ogranicz(rozglos); return r ? 50 * r * r + 100 * r : 0; };
/** Mandat zdejmuje jedną gwiazdkę. Na wyspie handlowej kosztuje mniej, bo nikt nie celuje do Ciebie z burty. */
export const mandat = (g: number, wPorcie = false): number => g <= 0 ? 0 : (wPorcie ? 6 : 9) * g;
export const lupMarynarki = (g: number): number => 8 + 5 * g;
