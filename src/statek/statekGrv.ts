/**
 * ⛵ STATEK GRACZA W JEDNYM OBIEKCIE — ten sam JSON, który kiedyś zbuduje Stocznia w Teterhii i podpisze Skarbiec GRV (docs/STATEK-GRV.md).
 *
 * ⚠️ PRAWDĄ SĄ TYLKO `moduly` I `historia`. `statystyki` i `wycena_grv` zawsze liczy `przelicz`, także po wczytaniu, więc dopisana ręcznie
 * wycena wraca do prawdziwej, zanim ktokolwiek ją zobaczy.
 * ⚠️ WYCENA TO NIE PIENIĄDZE. Mówi, ile statek jest wart; żadne saldo od niej się nie rusza.
 *
 * Moduł jest czysty: bez three.js, bez DOM-u i bez reszty gry. Czyta go gra, test, a później Teterhia i most.
 */
import katalog from '../dane/moduly-statku.json' with { type: 'json' };

export type Material = 'drewno' | 'plotno' | 'zelazo' | 'krysztal';
export const MATERIALY = Object.keys(katalog.materialy) as Material[];
export type Zapas = Record<Material, number>;
export const pustyZapas = (): Zapas => ({ drewno: 0, plotno: 0, zelazo: 0, krysztal: 0 });
export const nazwaMaterialu = (m: Material): string => katalog.materialy[m].nazwa.pl;

export type Miejsce = 'kadlub' | 'zagle' | 'armaty' | 'galion';
export const MIEJSCA: Miejsce[] = ['kadlub', 'zagle', 'armaty', 'galion'];
export interface Statystyki { /** Punkty kadłuba w pojedynku armatnim, ponad bazę karty. */ kadlub: number; /** O tyle rośnie prędkość na morzu. */ predkosc: number; /** O tyle mocniej bije kula w kadłub. */ dziala: number; /** 0–0,3: o tyle maleje krąg, w którym widzą Cię inni. */ cisza: number; /** Dodatkowe uderzenia, które statek zniesie w przeprawie. */ wytrzymalosc: number; /** 0–0,3: o tyle szybciej skręca w przeprawie. */ zwrotnosc: number }
export interface Modul { id: string; miejsce: Miejsce; poziom: number; nazwa: { pl: string; en: string }; koszt: Partial<Zapas>; dublony: number; daje: Partial<Statystyki> }
export const MODULY = katalog.moduly as unknown as Modul[];
const PO_ID = new Map(MODULY.map((m) => [m.id, m]));
export const modul = (id: string): Modul | null => PO_ID.get(id) ?? null;

/** Za co statek dostaje wpis i ile to waży w wycenie. Każde następne takie samo zdarzenie waży mniej. */
export const DOROBEK = { bitwy: 6, abordaze: 6, okrety: 9, wraki: 3, widma: 28, przeprawy: 14 } as const;
export type Dorobek = keyof typeof DOROBEK;
export const ZA_MORZE = 40, WPISOW = 60, ZMECZENIE = 0.88;
export interface WpisHistorii { nr: number; kiedy: string; co: Dorobek | 'wodowanie' | 'modul' | 'morze' | 'kapitan' | 'uszkodzenie' | 'naprawa'; morze: string; opis: string }
export interface Historia { dorobek: Record<Dorobek, number>; /** Karty mórz, po których płynął. */ morza: string[]; /** Ostatnie wpisy; liczby w `dorobek` pamiętają wszystkie. */ wpisy: WpisHistorii[] }
export interface StatekGrv {
  wersja: 1; rodzaj: 'grv-statek'; id: string; nazwa: string;
  /** Nick Katedry, w której statek zbudowano. `null` = zbudowany w grze, jeszcze bez pieczęci. */
  tworca_katedra: string | null;
  moduly: Record<Miejsce, string>; statystyki: Statystyki; historia: Historia; wycena_grv: number;
  /** Dziury w kadłubie. Statek tonie, gdy jest ich tyle, ile ma prób (`probyStatku`). Brak pola w starszym statku = 0. */
  uszkodzenia: number;
}
export const ID_STATKU = /^statek-[0-9a-f]{12}$/, NAZWA = /^[\p{L}\p{N}][\p{L}\p{N} .,'’„”-]{1,31}$/u;

export function statystyki(m: StatekGrv['moduly']): Statystyki {
  const s: Statystyki = { kadlub: 0, predkosc: 0, dziala: 0, cisza: 0, wytrzymalosc: 0, zwrotnosc: 0 };
  for (const x of MIEJSCA) for (const [k, v] of Object.entries(modul(m[x])?.daje ?? {})) s[k as keyof Statystyki] = Math.round((s[k as keyof Statystyki] + (v as number)) * 100) / 100; return s;
}
/** Suma `n` zdarzeń, z których każde następne waży 0,88 poprzedniego. Setna ta sama bitwa nie dokłada już prawie nic. */
export const zaIle = (n: number, waga: number): number => (waga * (1 - ZMECZENIE ** Math.max(0, n))) / (1 - ZMECZENIE);
export function wycena(m: StatekGrv['moduly'], h: Historia): number {
  let w = 10; for (const x of MIEJSCA) for (const y of MODULY) if (y.miejsce === x && y.poziom <= (modul(m[x])?.poziom ?? 0)) w += y.dublony + Object.entries(y.koszt).reduce((s, [k, n]) => s + katalog.materialy[k as Material].wartosc * (n as number), 0);
  for (const [k, waga] of Object.entries(DOROBEK)) w += zaIle(h.dorobek[k as Dorobek], waga); return Math.round(w + ZA_MORZE * Math.max(0, h.morza.length - 1));
}
/** 🛟 Trzy próby ma każdy statek. Legendarne przedmioty na pokładzie dokładają po jednej, najwyżej trzy. */
export const PROBY = 3, PROBY_Z_LEGEND = 3;
export const probyStatku = (legend: number): number => PROBY + Math.max(0, Math.min(PROBY_Z_LEGEND, Math.floor(legend) || 0));
export const przelicz = (s: StatekGrv): StatekGrv => ({ ...s, statystyki: statystyki(s.moduly), wycena_grv: wycena(s.moduly, s.historia) });

export function nowyStatek(o: { id: string; nazwa: string; morze: string; kiedy: string; tworca?: string | null }): StatekGrv {
  return przelicz({ wersja: 1, rodzaj: 'grv-statek', id: o.id, nazwa: o.nazwa, tworca_katedra: o.tworca ?? null, moduly: { kadlub: 'kadlub-z-desek', zagle: 'zagiel-lniany', armaty: 'stara-lufa', galion: 'bez-galionu' }, statystyki: statystyki({ kadlub: '', zagle: '', armaty: '', galion: '' }),
    historia: { dorobek: { bitwy: 0, abordaze: 0, okrety: 0, wraki: 0, widma: 0, przeprawy: 0 }, morza: [o.morze], wpisy: [{ nr: 1, kiedy: o.kiedy, co: 'wodowanie', morze: o.morze, opis: 'Statek schodzi na wodę.' }] }, wycena_grv: 0, uszkodzenia: 0 });
}
export function dopisz(s: StatekGrv, w: { co: WpisHistorii['co']; morze: string; kiedy: string; opis: string }): StatekGrv {
  const h = s.historia, nr = (h.wpisy.at(-1)?.nr ?? 0) + 1, dorobek = { ...h.dorobek }; if (w.co in DOROBEK) dorobek[w.co as Dorobek] += 1;
  return przelicz({ ...s, historia: { dorobek, morza: h.morza.includes(w.morze) ? h.morza : [...h.morza, w.morze], wpisy: [...h.wpisy, { nr, kiedy: w.kiedy, co: w.co, morze: w.morze, opis: w.opis.slice(0, 140) }].slice(-WPISOW) } });
}
/** Następny moduł w tym miejscu albo `null`, gdy lepszego nie ma. */
export function nastepny(s: StatekGrv, m: Miejsce): Modul | null { const p = modul(s.moduly[m])?.poziom ?? 0; return MODULY.find((x) => x.miejsce === m && x.poziom === p + 1) ?? null; }
export function wymien(s: StatekGrv, id: string, morze: string, kiedy: string): StatekGrv { const m = modul(id); return m ? dopisz({ ...s, moduly: { ...s.moduly, [m.miejsce]: m.id } }, { co: 'modul', morze, kiedy, opis: `Nowy moduł: ${m.nazwa.pl}.` }) : s; }

/** Powody, dla których ten obiekt nie jest naszym statkiem. Pusta lista = można nim płynąć. Z niej skorzysta portal z Teterhii. */
export function bledyStatku(x: unknown): string[] {
  const s = x as Partial<StatekGrv>, b: string[] = []; if (!s || typeof s !== 'object') return ['to nie jest statek']; if (s.wersja !== 1 || s.rodzaj !== 'grv-statek') b.push('wersja 1, rodzaj grv-statek'); if (!ID_STATKU.test(String(s.id))) b.push('id: statek- i 12 znaków hex'); if (!NAZWA.test(String(s.nazwa))) b.push('nazwa: 2–32 znaki, litery i cyfry');
  if (s.tworca_katedra !== null && !/^[a-z0-9-]{2,32}$/.test(String(s.tworca_katedra))) b.push('tworca_katedra: nick Katedry albo null'); for (const m of MIEJSCA) if (modul(String(s.moduly?.[m]))?.miejsce !== m) b.push(`moduly.${m}: nieznany moduł`);
  if (s.uszkodzenia !== undefined && !(Number.isInteger(s.uszkodzenia) && s.uszkodzenia >= 0 && s.uszkodzenia < PROBY + PROBY_Z_LEGEND)) b.push('uszkodzenia: 0–5');
  const h = s.historia, l = (v: unknown) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < 1e5; if (!h || !Array.isArray(h.morza) || !h.morza.length || h.morza.length > 40 || h.morza.some((q) => !/^[a-z0-9-]{3,40}$/.test(String(q))) || new Set(h.morza).size !== h.morza.length) b.push('historia.morza: lista różnych mórz'); if (!h || Object.keys(DOROBEK).some((k) => !l(h.dorobek?.[k as Dorobek]))) b.push('historia.dorobek: liczby całkowite');
  if (!h || !Array.isArray(h.wpisy) || h.wpisy.length > WPISOW || h.wpisy.some((w) => !w || !l(w.nr) || typeof w.opis !== 'string' || w.opis.length > 140 || Number.isNaN(Date.parse(w.kiedy)))) b.push('historia.wpisy: do 60 wpisów z datą i opisem'); return b;
}
/** 💥 Jedna dziura więcej. `tonie` = to była ostatnia próba. */
export function uszkodz(s: StatekGrv, proby: number, w: { morze: string; kiedy: string; opis: string }): { statek: StatekGrv; tonie: boolean } { const n = s.uszkodzenia + 1; return { statek: dopisz({ ...s, uszkodzenia: n }, { co: 'uszkodzenie', ...w }), tonie: n >= proby }; }
export const napraw = (s: StatekGrv, morze: string, kiedy: string): StatekGrv => (s.uszkodzenia ? dopisz({ ...s, uszkodzenia: s.uszkodzenia - 1 }, { co: 'naprawa', morze, kiedy, opis: 'Kadłub załatany.' }) : s);
/** Statek z zapisu albo z zewnątrz: przeliczony od nowa. `null`, gdy się nie zgadza. */
export function wczytajStatek(x: unknown): StatekGrv | null { if (bledyStatku(x).length) return null; const s = x as StatekGrv; return przelicz({ wersja: 1, rodzaj: 'grv-statek', id: s.id, nazwa: s.nazwa, tworca_katedra: s.tworca_katedra, moduly: { kadlub: s.moduly.kadlub, zagle: s.moduly.zagle, armaty: s.moduly.armaty, galion: s.moduly.galion }, statystyki: s.statystyki, uszkodzenia: s.uszkodzenia ?? 0, historia: { dorobek: Object.fromEntries(Object.keys(DOROBEK).map((k) => [k, s.historia.dorobek[k as Dorobek]])) as Record<Dorobek, number>, morza: [...s.historia.morza], wpisy: s.historia.wpisy.map((w) => ({ nr: w.nr, kiedy: w.kiedy, co: w.co, morze: w.morze, opis: w.opis })) }, wycena_grv: 0 }); }
