/** 🏗️ Własna wyspa: cztery budynki po trzy poziomy. Czysta logika; okno jest w `bazaUi.ts`, a bryły w `swiat/budowle.ts`. */
import { MATERIALY, nazwaMaterialu, type Zapas } from '../statek/statekGrv.ts';

export type Budynek = 'przystan' | 'warsztat' | 'wieza' | 'skarbiec';
export const BUDYNKI: Budynek[] = ['przystan', 'warsztat', 'wieza', 'skarbiec'];
export const MAKS_POZIOM = 3;
export type Budynki = Record<Budynek, number>;
export const pusteBudynki = (): Budynki => ({ przystan: 0, warsztat: 0, wieza: 0, skarbiec: 0 });
export interface Koszt { materialy: Partial<Zapas>; dublony: number }
const KOSZT: Koszt[] = [{ materialy: { drewno: 4 }, dublony: 10 }, { materialy: { drewno: 7, zelazo: 2 }, dublony: 20 }, { materialy: { drewno: 10, zelazo: 4, krysztal: 1 }, dublony: 40 }];

/** Promień wody, na którą Marynarka nie wpływa. Poziom 0 to sama flaga, tak jak dotąd. */
export const SCHRONIENIE = [14, 18, 23, 29];
/** Co ile sekund stygnie gwiazdka przy bazie, jako ułamek zwykłego czasu. */
export const STYGNIE = [1, 0.85, 0.7, 0.55];
/** Jaki kawał mgły zdejmuje wieża wokół bazy. */
export const WZROK_WIEZY = [0, 20, 34, 50];
/** Jaką część straty po przegranej zatrzymuje skarbiec. */
export const OCHRONA = [0, 0.3, 0.55, 0.8];
export const OPISY: Record<Budynek, { nazwa: string; poziomy: [string, string, string] }> = {
  przystan: { nazwa: 'Przystań', poziomy: ['Marynarka trzyma się dalej od Twojej wody, a gwiazdki stygną szybciej.', 'Jeszcze szerszy krąg spokoju wokół bazy.', 'Pół zatoki jest Twoje. Tu nikt Cię nie szuka.'] },
  warsztat: { nazwa: 'Warsztat', poziomy: ['Pierwszy poziom modułów statku.', 'Drugi poziom modułów statku.', 'Najlepsze moduły, jakie zna archipelag.'] },
  wieza: { nazwa: 'Wieża', poziomy: ['Rozwiewa mgłę wokół bazy.', 'Widać z niej pół karty morza.', 'Wieża pokazuje na karcie wszystkie wraki i Widmo.'] },
  skarbiec: { nazwa: 'Skarbiec', poziomy: ['Po przegranej tracisz o 30% mniej dublonów.', 'Po przegranej tracisz o 55% mniej dublonów.', 'Po przegranej tracisz o 80% mniej dublonów.'] },
};
export const kosztBudynku = (poziom: number): Koszt | null => KOSZT[poziom] ?? null;
/** Czego brakuje, słowami. `null` = stać Cię. */
export function czegoBrak(k: Koszt, zapas: Zapas, dublony: number): string | null {
  const b = MATERIALY.filter((m) => (k.materialy[m] ?? 0) > zapas[m]).map((m) => `${nazwaMaterialu(m).toLowerCase()} ${(k.materialy[m] ?? 0) - zapas[m]}`); if (k.dublony > dublony) b.push(`dublony ${k.dublony - dublony}`); return b.length ? `Brakuje: ${b.join(', ')}.` : null;
}
export function zaplac(k: Koszt, zapas: Zapas): Zapas { const z = { ...zapas }; for (const m of MATERIALY) z[m] -= k.materialy[m] ?? 0; return z; }
