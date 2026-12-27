/**
 * 💥 Pojedynek armatni: dwa statki, skała między nimi, wiatr i fala. Turami, kąt i siła, jak w starych dobrych grach o zamkach. Czysta logika.
 *
 * ⚠️ JEDEN LOT DLA WSZYSTKICH. Ten sam `lot()` liczy strzał gracza, strzał rywala i podgląd toru, więc podgląd nigdy nie kłamie, a bot nie ma skrótu.
 * 🌊 FALA TO CHWILA. Kadłub się kołysze i zabiera ze sobą lufę: `przechyl` z chwili wystrzału dolicza się do kąta.
 * Nikt nie tonie. Kto traci kadłub, wywiesza białą flagę.
 */
import { losowanie } from '../../swiat/losowanie.ts';

export type Kto = 'gracz' | 'rywal';
export type Kula = 'kula' | 'lancuch';
export const G = 10, LUFA = 1.7, POKLAD_Y = 1.15, DLUGOSC = 8, MASZT_Y = 7.6, RUND = 12;
export const KAT = [12, 78] as const, SILA = [25, 100] as const;
export const predkosc = (sila: number): number => 9 + sila * 0.21;
/** Ile zabiera trafienie. Łańcuch rwie maszty i żagle, a po kadłubie się ślizga. */
export const SZKODA: Record<Kula, { kadlub: number; maszt: number }> = { kula: { kadlub: 27, maszt: 1 }, lancuch: { kadlub: 9, maszt: 2 } };
/** Trafienie tuż nad wodą boli bardziej, a spadający maszt też robi dziurę. */
export const PRZY_WODZIE = 9, UPADEK_MASZTU = 12;
export interface Okret { nazwa: string; x: number; kadlub: number; maks: number; maszt: number; /** O tyle mocniej bije kula tego okrętu (armaty statku gracza). */ dziala?: number }
export interface Morze { wiatr: number; skala: { x: number; h: number; s: number }; /** Największy przechył w stopniach. */ fala: number }
export interface Cel { kat: number; sila: number; kula: Kula; przechyl: number }
export type Trafienie = { co: 'woda' | 'skala' | 'daleko'; x: number; y: number } | { co: 'kadlub' | 'maszt'; kogo: Kto; x: number; y: number; szkoda: number; zlamany: boolean };
export const skalaY = (m: Morze, x: number): number => m.skala.h * Math.exp(-(((x - m.skala.x) / m.skala.s) ** 2)) - 0.6;
export const strona = (k: Kto): 1 | -1 => (k === 'gracz' ? 1 : -1);

/** Tor kuli co 1/60 s aż do pierwszego zderzenia. Strzelający nie trafi sam w siebie. */
export function lot(m: Morze, okrety: Record<Kto, Okret>, kto: Kto, c: Cel): { tor: [number, number][]; w: Trafienie } {
  const d = strona(kto), inny: Kto = kto === 'gracz' ? 'rywal' : 'gracz', r = okrety[inny], a = ((c.kat + c.przechyl) * Math.PI) / 180, v = predkosc(c.sila), dt = 1 / 60; let x = okrety[kto].x + d * 2.6, y = LUFA, vx = Math.cos(a) * v * d, vy = Math.sin(a) * v; const tor: [number, number][] = [[x, y]];
  for (let i = 0; i < 900; i++) {
    vx += m.wiatr * dt; vy -= G * dt; x += vx * dt; y += vy * dt; tor.push([x, y]);
    if (y < skalaY(m, x) && y > 0) return { tor, w: { co: 'skala', x, y } };
    const dx = Math.abs(x - r.x); if (dx < DLUGOSC / 2 && y <= POKLAD_Y && y > -0.1) return { tor, w: { co: 'kadlub', kogo: inny, x, y, szkoda: SZKODA[c.kula].kadlub + (c.kula === 'kula' ? (okrety[kto].dziala ?? 0) + (y < 0.45 ? PRZY_WODZIE : 0) : 0), zlamany: false } };
    // maszt z żaglem: szeroki na płótno, dopóki stoi
    if (r.maszt > 0 && dx < 1.05 && y > POKLAD_Y && y < MASZT_Y) { const zlamany = r.maszt - SZKODA[c.kula].maszt <= 0; return { tor, w: { co: 'maszt', kogo: inny, x, y, szkoda: zlamany ? UPADEK_MASZTU : 4, zlamany } }; }
    if (y <= 0) return { tor, w: { co: 'woda', x, y: 0 } }; if (Math.abs(x) > 90) return { tor, w: { co: 'daleko', x, y } };
  }
  return { tor, w: { co: 'daleko', x, y } };
}

export interface Pojedynek {
  okrety: Record<Kto, Okret>; morze(): Morze; tura(): Kto; runda(): number; koniec(): null | Kto | 'cisza';
  strzel(c: Cel): ReturnType<typeof lot> | null; /** Podpływa (+) albo odpływa (−). Bez masztu statek stoi. */ manewr(o: 1 | -1): boolean; mozeManewr(k: Kto): boolean; poddaj(): void;
}
/** `zwrot` to długość manewru: karty z prędkością robią go dłuższym. */
export function utworzPojedynek(o: { ziarno: number; gracz: { nazwa: string; kadlub: number; zwrot?: number; dziala?: number }; rywal: { nazwa: string; kadlub: number } }): Pojedynek {
  const los = losowanie(o.ziarno), odl = 25 + los() * 7, skala = { x: (los() - 0.5) * 10, h: 5 + los() * 9, s: 4 + los() * 3 }, fala = 1.5 + los() * 3.5; let wiatr = 0, tura: Kto = 'gracz', nr = 1, koniec: null | Kto | 'cisza' = null; const wiej = () => { wiatr = Math.round((los() * 2 - 1) * 3 * 10) / 10; }; wiej();
  const okrety: Record<Kto, Okret> = { gracz: { nazwa: o.gracz.nazwa, x: -odl, kadlub: o.gracz.kadlub, maks: o.gracz.kadlub, maszt: 2, dziala: o.gracz.dziala }, rywal: { nazwa: o.rywal.nazwa, x: odl, kadlub: o.rywal.kadlub, maks: o.rywal.kadlub, maszt: 2 } };
  const morze = (): Morze => ({ wiatr, skala, fala }), dalej = () => {
    for (const k of ['gracz', 'rywal'] as const) if (okrety[k].kadlub <= 0) { koniec = k === 'gracz' ? 'rywal' : 'gracz'; return; } if (tura === 'gracz') { tura = 'rywal'; return; } tura = 'gracz'; nr++; wiej();
    if (nr > RUND) { nr = RUND; const a = okrety.gracz.kadlub / okrety.gracz.maks, b = okrety.rywal.kadlub / okrety.rywal.maks; koniec = Math.abs(a - b) < 0.08 ? 'cisza' : a > b ? 'gracz' : 'rywal'; }
  };
  const mozeManewr = (k: Kto) => okrety[k].maszt > 0;
  return {
    okrety, morze, tura: () => tura, runda: () => nr, koniec: () => koniec, mozeManewr, poddaj() { koniec ??= 'rywal'; },
    strzel(c) { if (koniec) return null; const l = lot(morze(), okrety, tura, { ...c, kat: Math.max(KAT[0], Math.min(KAT[1], c.kat)), sila: Math.max(SILA[0], Math.min(SILA[1], c.sila)) }), w = l.w; if (w.co === 'kadlub' || w.co === 'maszt') { const r = okrety[w.kogo]; r.kadlub = Math.max(0, r.kadlub - w.szkoda); if (w.co === 'maszt') r.maszt = Math.max(0, r.maszt - SZKODA[c.kula].maszt); } dalej(); return l; },
    manewr(k) { if (koniec || !mozeManewr(tura)) return false; const s = okrety[tura], d = strona(tura), ile = tura === 'gracz' ? 5 + (o.gracz.zwrot ?? 0) : 5; s.x += d * k * ile; const m = Math.max(17, Math.min(37, Math.abs(s.x))); s.x = -d * m; dalej(); return true; },
  };
}

/** 🎯 Bot szuka trafienia tym samym `lot()`, a potem ręka mu drży. Z każdym strzałem mniej, bo widzi, gdzie spadła poprzednia kula. */
export interface Strzelec { cel(p: Pojedynek, los: () => number): Cel | 'manewr'; }
export function utworzStrzelca(trudnosc: number): Strzelec {
  const t = Math.max(1, Math.min(4, trudnosc)); let blad = [3.2, 2.8, 2.3, 1.9][t - 1], bylX: number | null = null;
  return { cel(p, los) {
    const kto = p.tura(), inny: Kto = kto === 'gracz' ? 'rywal' : 'gracz', m = p.morze(), ich = p.okrety[inny]; if (bylX !== null && Math.abs(bylX - ich.x) > 1) blad = Math.min(2.4, blad * 1.7); bylX = ich.x; const kula: Kula = ich.maszt > 0 && los() < 0.22 ? 'lancuch' : 'kula', chce = kula === 'lancuch' ? 'maszt' : 'kadlub'; let naj: { kat: number; sila: number; w: number } | null = null;
    for (let kat = 18; kat <= 74; kat += 2) for (let sila = 28; sila <= 100; sila += 2) { const { w } = lot(m, p.okrety, kto, { kat, sila, kula, przechyl: 0 }), odl = Math.abs(w.x - ich.x), o = w.co === chce ? 100 - odl * 3 : w.co === 'kadlub' || w.co === 'maszt' ? 60 - odl : w.co === 'woda' ? 30 - odl : -odl; if (!naj || o > naj.w) naj = { kat, sila, w: o }; }
    if (naj!.w < 20 && p.mozeManewr(kto)) return 'manewr'; const g = () => (los() + los() + los() - 1.5) / 1.5; const c = { kat: naj!.kat + g() * 9 * blad, sila: naj!.sila + g() * 15 * blad, kula, przechyl: g() * m.fala * 0.5 }; blad = Math.max([1.7, 1.35, 1.0, 0.7][t - 1], blad * 0.78); return c;
  } };
}
