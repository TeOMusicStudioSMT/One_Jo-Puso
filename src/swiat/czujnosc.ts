/**
 * 👁️ Czujność statku: spokój → „widzi Cię” (pasek rośnie) → pościg → odpuszcza. Czysta logika, jedna dla każdego typu statku.
 *
 * ⚠️ WEJŚCIE W KRĄG TO JESZCZE NIE STARCIE. Pasek rośnie przez chwilę, więc kto musnął skraj, zdąży odbić. Dopiero pełny pasek zaczyna pościg,
 * a starcie otwiera się dopiero burta w burtę.
 */
export type StanCzujnosci = 'spokoj' | 'widzi' | 'sciga' | 'odpuszcza';
export interface Czujnosc { stan: StanCzujnosci; /** 0–1: ile brakuje do pościgu. */ miara: number; czas: number }
export const nowaCzujnosc = (): Czujnosc => ({ stan: 'spokoj', miara: 0, czas: 0 });
/** Ile sekund w kręgu wystarcza, żeby statek był pewny. Na samym skraju dłużej, przy burcie prawie od razu. */
export const PEWNOSC = 1.8;
/** Poza tyloma promieniami kręgu ścigający traci Cię z oczu. */
export const ZGUBIONY = 1.45;
/** Po tylu sekundach pościgu załoga daje spokój, a potem tyle odpoczywa. */
export const CIERPLIWOSC = 16;
export const ODPOCZYNEK = 9;
/** Kto płynie powoli, robi mniej fal. Krąg na wodzie naprawdę wtedy maleje. */
export const CICHO_PONIZEJ = 1.6;
export const promienDla = (promien: number, predkosc: number): number => Math.abs(predkosc) < CICHO_PONIZEJ ? promien * 0.72 : promien;

export type Zdarzenie = 'zauwazyl' | 'zgubil' | null;
export function krokCzujnosci(c: Czujnosc, dystans: number, promien: number, dt: number, moze: boolean, cierpliwosc = CIERPLIWOSC): Zdarzenie {
  c.czas += dt;
  const przejdz = (s: StanCzujnosci) => { c.stan = s; c.czas = 0; };
  if (!moze) { const scigal = c.stan === 'sciga'; c.miara = Math.max(0, c.miara - dt); if (c.stan !== 'spokoj') przejdz('spokoj'); return scigal ? 'zgubil' : null; }
  const w = dystans <= promien;
  if (c.stan === 'odpuszcza') { c.miara = Math.max(0, c.miara - dt); if (c.czas > ODPOCZYNEK) przejdz('spokoj'); return null; }
  if (c.stan === 'sciga') { if (dystans > promien * ZGUBIONY || c.czas > cierpliwosc) { przejdz('odpuszcza'); return 'zgubil'; } return null; }
  if (w) { c.miara = Math.min(1, c.miara + (dt / PEWNOSC) * (0.6 + 1.6 * (1 - dystans / promien))); if (c.stan === 'spokoj') przejdz('widzi'); if (c.miara >= 1) { przejdz('sciga'); return 'zauwazyl'; } }
  else { c.miara = Math.max(0, c.miara - dt / 1.4); if (c.stan === 'widzi' && c.miara === 0) przejdz('spokoj'); }
  return null;
}
