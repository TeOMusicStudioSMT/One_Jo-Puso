/**
 * 🧭 To, co płynie z graczem przez wszystkie morza: statek, materiały, baza i przebyte przeprawy. Oraz to, co zostaje na karcie, którą opuszcza.
 *
 * Pole `przygoda` w zapisie jest OPCJONALNE. Zapis sprzed Etapu 3 wchodzi na pierwsze morze, z pustą ładownią i nowym statkiem.
 */
import { doBase64, oczyscMorze, type MorzeZapisu, type SwiatZapisu, type Zapis } from '../zapis/zapis.ts';
import { MATERIALY, nowyStatek, pustyZapas, wczytajStatek, type StatekGrv, type Zapas } from '../statek/statekGrv.ts';
import { BUDYNKI, MAKS_POZIOM, pusteBudynki, type Budynki } from './baza.ts';
import { MORZA, morzeNr } from './kartyMorz.ts';
import { oczyscRozbitkow, type Rozbitek } from './rozbitek.ts';

/** Część zapisu, która należy do jednej karty morza. */
export type OdlozoneMorze = Pick<Zapis, 'swiat' | 'statek' | 'mapa' | 'mgla' | 'odkrytychWysp' | 'rozbrojonychBylo' | 'rozbrojone' | 'ograne' | 'postawione'> & Pick<MorzeZapisu, 'wraki' | 'lochy'>;
export interface PrzygodaZapisu { morze: number; /** Najdalsza karta, na którą droga jest już znana. */ znane: number; odlozone: [number, OdlozoneMorze][]; materialy: Zapas; budynki: Budynki; baza: { morze: number; wyspa: number } | null; statek: StatekGrv; /** 🛟 Kapitanowie, którzy czekają na ratunek. */ rozbitkowie: Rozbitek[]; /** Łódź zbudowana w grze, odstawiona na czas rejsu statkiem ze Skarbca. */ wDoku: StatekGrv | null }
export interface NowyStatek { id: string; nazwa: string; kiedy: string }

export const swiatMorza = (nr: number, bok: number): SwiatZapisu => { const m = morzeNr(nr); return { bok, ziarnoWysp: m.ziarnoWysp, ziarnoObcych: m.ziarnoObcych }; };
const l = (v: unknown, a: number, b: number) => Math.max(a, Math.min(b, Math.floor(Number(v)) || 0));

/** Na którym morzu leży ten zapis. Czytane ZANIM powstanie świat, bo od tego zależą ziarna. Cokolwiek dziwnego = pierwsze morze. */
export function ktoreMorze(tekst: string | null): number { try { const n = JSON.parse(tekst ?? '')?.przygoda?.morze; return MORZA.some((m) => m.nr === n) ? n : 1; } catch { return 1; } }

export function oczyscPrzygode(x: unknown, morze: number, bazaTutaj: number | null, wysp: number, nowy: NowyStatek, bok = 160): PrzygodaZapisu {
  const p = (x && typeof x === 'object' ? x : {}) as Partial<PrzygodaZapisu>, materialy = pustyZapas(), budynki = pusteBudynki(); for (const m of MATERIALY) materialy[m] = l(p.materialy?.[m], 0, 9999); for (const b of BUDYNKI) budynki[b] = l(p.budynki?.[b], 0, MAKS_POZIOM);
  const b = p.baza, baza = b && MORZA.some((m) => m.nr === b.morze) && Number.isInteger(b.wyspa) && b.wyspa >= 0 && b.wyspa < wysp ? { morze: b.morze, wyspa: b.wyspa } : bazaTutaj !== null ? { morze, wyspa: bazaTutaj } : null;
  return { morze, znane: Math.max(morze, l(p.znane, 1, MORZA.length)), odlozone: Array.isArray(p.odlozone) ? p.odlozone.filter((o) => Array.isArray(o) && MORZA.some((m) => m.nr === o[0]) && typeof o[1]?.mgla === 'string') : [], materialy, budynki: baza ? budynki : pusteBudynki(), baza, statek: wczytajStatek(p.statek) ?? nowyStatek({ ...nowy, morze: morzeNr(morze).id }), rozbitkowie: oczyscRozbitkow(p.rozbitkowie, MORZA.length, bok), wDoku: wczytajStatek(p.wDoku) };
}

/** 🌀 Zapis po drugiej stronie Wrót: to morze zostaje odłożone, a karta, na którą wpływasz, wraca taka, jaką ją zostawiłeś. */
export function przejdz(z: Zapis, cel: number, bok: number): Zapis {
  const p = z.przygoda!; if (!MORZA.some((m) => m.nr === cel) || cel === p.morze) return z; const m = z.morze ?? oczyscMorze(null, 0);
  const stad: OdlozoneMorze = { swiat: z.swiat, statek: z.statek, mapa: z.mapa, mgla: z.mgla, odkrytychWysp: z.odkrytychWysp, rozbrojonychBylo: z.rozbrojonychBylo, rozbrojone: z.rozbrojone, ograne: z.ograne, postawione: z.postawione, wraki: m.wraki, lochy: m.lochy };
  const swiat = swiatMorza(cel, bok), byl = p.odlozone.find(([n]) => n === cel)?.[1], tam = byl && JSON.stringify(byl.swiat) === JSON.stringify(swiat) ? byl : null;
  const { wraki, lochy, ...reszta }: OdlozoneMorze = tam ?? { swiat, statek: { x: 0, z: 0 }, mapa: 0, mgla: doBase64(new Uint8Array(Math.ceil((bok * bok) / 8))), odkrytychWysp: 0, rozbrojonychBylo: 0, rozbrojone: [], ograne: [], postawione: [], wraki: [], lochy: [] };
  return { ...z, ...reszta, morze: { ...m, wraki, lochy, baza: p.baza?.morze === cel ? p.baza.wyspa : null }, przygoda: { ...p, morze: cel, znane: Math.max(p.znane, cel), odlozone: [...p.odlozone.filter(([n]) => n !== cel && n !== p.morze), [p.morze, stad]] } };
}
