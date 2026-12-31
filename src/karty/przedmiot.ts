/**
 * 🔏 Karta jako przedmiot GRV — jeden samoopisujący się obiekt JSON, który zrozumie inna gra Katedry.
 *
 * Kształt jest TEN SAM co w TeoQuest (relikty): `id` z przestrzenią nazw, `wersja`, `rodzaj`, `nazwa` i `opis` po polsku
 * i angielsku, `zrodlo`. Dochodzi `karta` (co ma w One Jo-Puso) i `cecha` (efekt opisany słowami, nie samym kodem).
 * Build zapisuje z tego `dist/grv/przedmioty.json`; Most bierze treść stamtąd i pieczętuje (services/PieczecPrzedmiotu.js).
 *
 * ⚠️ TO KATALOG, NIE PLECAK. Gra nie zgłasza Mostowi, kto kartę ma: tutaj kartę można przegrać przy stole albo oddać na
 * Targu, a księga własności GRV nie zna jeszcze wpisu „stracone”. Zgłoszona karta zostałaby w niej na zawsze.
 *
 * ⚠️ Pieczęć obejmuje całą treść. Zmiana kształtu albo sensu pól = podbicie `WERSJA_PRZEDMIOTU`.
 */
import { RZADKOSCI, type Karta } from './model.ts';
import { EFEKTY, ODBICIA, doKarty, type Pakiet } from './pakiet.ts';

export const GRA = 'one-jo-puso';
export const WERSJA_PRZEDMIOTU = 1;
export interface Dwujezyczne { pl: string; en: string }
export interface PrzedmiotGrv {
  id: string; wersja: number; rodzaj: 'karta'; nazwa: Dwujezyczne; opis: Dwujezyczne;
  karta: { rodzaj: string; rzadkosc: string; sila: number | null; zywiol: string | null; naMorzu?: object; budynek?: object; bryla?: object; obraz?: string };
  cecha?: { kod: string; gdzie: string; opis: Dwujezyczne };
  zrodlo: string;
}
export interface Slownik { karty: Record<string, string[]>; efekty: Record<string, string> }

/** `iskra_flash_boba#neonowa` → `one-jo-puso:iskra-flash-boba--neonowa` (Most przyjmuje litery, cyfry i myślniki). */
export const idPrzedmiotu = (idKarty: string): string => `${GRA}:${idKarty.replace(/_/g, '-').replace('#', '--')}`;

/** Rzuca, gdy brakuje angielskiego słowa: katalog z dziurą ma zatrzymać build, a nie wyjść w świat. */
export function doPrzedmiotu(k: Karta, en: Slownik, opisPl: string = k.opis): PrzedmiotGrv {
  const [podstawa] = k.id.split('#'), slowa = en.karty[podstawa]; if (!slowa?.[0] || !slowa[1]) throw new Error(`Karta „${podstawa}” nie ma nazwy i opisu po angielsku (src/dane/przedmioty-en.json).`);
  const odbicie = k.id.includes('#') && k.rzadkosc !== 'zwykla' ? ` · ${ODBICIA[k.rzadkosc].nazwa}` : '';
  const p: PrzedmiotGrv = {
    id: idPrzedmiotu(k.id), wersja: WERSJA_PRZEDMIOTU, rodzaj: 'karta', nazwa: { pl: k.nazwa, en: `${slowa[0]}${odbicie}` }, opis: { pl: opisPl, en: slowa[1] },
    karta: { rodzaj: k.rodzaj, rzadkosc: k.rzadkosc, sila: k.przyStole?.sila ?? null, zywiol: k.przyStole?.zywiol ?? null }, zrodlo: GRA,
  };
  for (const pole of ['naMorzu', 'budynek', 'bryla'] as const) { const v = k[pole]; if (v && Object.keys(v).length) p.karta[pole] = v; }
  if (k.obraz) p.karta.obraz = k.obraz;
  if (k.efekt) { const e = EFEKTY[k.efekt], po = en.efekty[k.efekt]; if (!e || !po) throw new Error(`Efekt „${k.efekt}” nie ma opisu po angielsku (src/dane/przedmioty-en.json).`); p.cecha = { kod: k.efekt, gdzie: e.gdzie, opis: { pl: e.opis, en: po } }; }
  return p;
}

/** Cały katalog gry: karty z plików i każde odbicie kart z paczek. */
export function katalogPrzedmiotow(karty: Karta[], paczki: Pakiet[], en: Slownik): { gra: string; wersja: number; przedmioty: PrzedmiotGrv[] } {
  // karta z paczki może nieść swój angielski sama; słownik `przedmioty-en.json` ma pierwszeństwo
  en = { ...en, karty: { ...Object.fromEntries(paczki.flatMap((p) => p.cards.filter((k) => k.en).map((k) => [k.id, [k.en!.name, k.en!.opis]]))), ...en.karty } };
  const przedmioty = karty.map((k) => doPrzedmiotu(k, en));
  for (const p of paczki) for (const k of p.cards) for (const r of RZADKOSCI) { const w = doKarty(k, r, p.dzien); if (w) przedmioty.push(doPrzedmiotu(w, en, k.opis ?? w.opis)); }
  const byly = new Set<string>(); for (const p of przedmioty) { if (byly.has(p.id)) throw new Error(`Dwa przedmioty mają to samo id: ${p.id}.`); byly.add(p.id); }
  return { gra: GRA, wersja: WERSJA_PRZEDMIOTU, przedmioty };
}
