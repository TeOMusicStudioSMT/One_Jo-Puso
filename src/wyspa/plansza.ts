/**
 * 🎲 Plansza wyspy — pierścień pól, kości i to, co pole robi.
 *
 * ⚠️ PIERŚCIEŃ, NIE KWADRAT. Wyspa jest okrągła, więc pola idą dookoła niej. Pionek wraca na start
 * i tyle — nie ma „mety", bo wyspy się nie kończy; kończy się WIZYTA.
 *
 * ⚠️ TA SAMA WYSPA = TA SAMA PLANSZA. Pola układa ziarno wyspy, nie los przy wejściu. Gracz, który
 * wie, gdzie na Zatoce Siedmiu Nut jest port, wie, po co tam wraca. Losowanie planszy przy każdym
 * zacumowaniu zrobiłoby z archipelagu automat.
 *
 * ⚠️ PLANSZA NICZEGO NIE ZMIENIA SAMA. `rzuc` oddaje SKUTEK do wykonania — kto ma dublony i karty,
 * ten je wydaje (main.ts). Dzięki temu te same zasady da się sprawdzić testem bez gry wokół.
 *
 * Wizyta to `RZUTY_NA_WIZYTE` rzutów. Potem wraca się na morze. Budynki ZOSTAJĄ na wyspie —
 * to jest cały powód, żeby tu jeszcze kiedyś przypłynąć.
 */
import type { Karta, Rzadkosc } from '../karty/model.ts';

export const RODZAJE_POL = ['start', 'cisza', 'wrak', 'port', 'targ', 'spotkanie'] as const;
export type RodzajPola = (typeof RODZAJE_POL)[number];

export const POL_W_PIERSCIENIU = 16;
export const RZUTY_NA_WIZYTE = 3;
export const KOSCI = 2;
export const SCIAN = 6;

/** Ile czego w pierścieniu. `start` i `spotkanie` dokładamy osobno. */
const SKLAD: { rodzaj: RodzajPola; ile: number }[] = [
  { rodzaj: 'cisza', ile: 4 },
  { rodzaj: 'wrak', ile: 4 },
  { rodzaj: 'port', ile: 3 },
  { rodzaj: 'targ', ile: 3 },
];

/**
 * Ile kosztuje postawienie budynku. Cena idzie z RZADKOŚCI, nie z pliku karty: dzięki temu pakiet
 * dnia nie może wystawić latarni za jednego dublona, a Suweren zmienia ceny w jednym miejscu.
 */
export const CENY_BUDYNKOW: Record<Rzadkosc, number> = { zwykla: 40, szlachetna: 80, neonowa: 120, suwerenna: 200 };
export const cenaBudynku = (k: Karta): number => CENY_BUDYNKOW[k.rzadkosc] ?? CENY_BUDYNKOW.zwykla;

export interface Pole {
  nr: number;
  rodzaj: RodzajPola;
  /** Ile dublonów daje wrak TEGO pola — z ziarna, więc za każdym razem tyle samo. */
  dublony?: number;
}

export interface Skutek {
  rodzaj: RodzajPola;
  opis: string;
  /** Dublony do dopisania (wrak) albo do zabrania (zakup w porcie — liczba ujemna). */
  dublony?: number;
  /** Karta do przyjęcia (spotkanie). */
  karta?: Karta | null;
  /** Budynki do kupienia w porcie — wybór należy do gracza, plansza tylko mówi, co stoi w ofercie. */
  oferta?: { karta: Karta; cena: number }[];
  /** Przy targu: gracz oddaje kartę z plecaka i bierze tę. */
  wymiana?: { za: Karta } | null;
  /** Fala Pływu podwaja zysk z Targu: towar bierzesz, a swojej karty NIE oddajesz. */
  bezOddania?: boolean;
}

export interface Rzut {
  kosci: number[];
  suma: number;
  z: number;
  na: number;
  pole: Pole;
  skutek: Skutek;
  /** Ile doliczła karta ze stołu — żeby gracz widział, skąd wzięła się różnica. */
  dodatek?: number;
}

export interface StanPlanszy {
  pola: Pole[];
  pionek: number;
  rzuty: Rzut[];
  /** Ile rzutów zostało w tej wizycie. */
  zostalo: number;
  koniec: boolean;
}

export interface Plansza {
  stan(): StanPlanszy;
  /** Rzut kośćmi. Zwraca rzut albo powód odmowy. */
  rzuc(): { rzut: Rzut } | { odmowa: string };
}

/** FNV-1a — z napisu robi liczbę. */
function ziarnoZNapisu(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function losowanie(ziarno: number) {
  let a = ziarno >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Układa pierścień pól z ziarna wyspy. `zeSpotkaniem` = czy na tej wyspie ktoś czeka;
 * wyspa bez nikogo NIE dostaje pola spotkania, zamiast obiecywać kogoś, kogo nie ma.
 */
export function ulozPierscien(ziarno: number | string, zeSpotkaniem: boolean): Pole[] {
  const los = losowanie(typeof ziarno === 'string' ? ziarnoZNapisu(ziarno) : ziarno);
  const rodzaje: RodzajPola[] = [];
  for (const s of SKLAD) for (let i = 0; i < s.ile; i++) rodzaje.push(s.rodzaj);
  if (zeSpotkaniem) rodzaje.push('spotkanie');
  // dopełniamy ciszą, żeby pierścień zawsze miał tyle samo pól — inaczej kości liczyłyby inaczej
  while (rodzaje.length < POL_W_PIERSCIENIU - 1) rodzaje.push('cisza');
  rodzaje.length = POL_W_PIERSCIENIU - 1;

  // tasowanie Fishera–Yatesa tym samym ziarnem
  for (let i = rodzaje.length - 1; i > 0; i--) {
    const j = Math.floor(los() * (i + 1));
    [rodzaje[i], rodzaje[j]] = [rodzaje[j], rodzaje[i]];
  }

  const pola: Pole[] = [{ nr: 0, rodzaj: 'start' }];
  for (const [i, rodzaj] of rodzaje.entries()) {
    const p: Pole = { nr: i + 1, rodzaj };
    if (rodzaj === 'wrak') p.dublony = 10 + Math.floor(los() * 21);   // 10–30
    pola.push(p);
  }
  return pola;
}

export interface ZasobyWyspy {
  /** Kto czeka na tej wyspie (pole `spotkanie`); null = nikt. */
  spotkanie: Karta | null;
  /** Co stoi w ofercie portu — i po ile. Puste = port nic dziś nie ma i tak to mówi. */
  budynki: { karta: Karta; cena: number }[];
  /** Czym handluje targ. */
  targ: Karta[];
  /** Co już tu stoi — budynek postawiony w poprzedniej wizycie nie jest na sprzedaż drugi raz. */
  postawione: Set<string>;
  /** Kogo już stąd zabrano. */
  zabrane: Set<string>;
}

export function utworzPlansze(
  pola: Pole[],
  zasoby: ZasobyWyspy,
  los: () => number = Math.random,
  /** Ile rzutów ma ta wizyta — Warsztat Kotwiczny na wyspie dokłada swoje. */
  rzuty: number = RZUTY_NA_WIZYTE,
  /** Co gracz przyniósł ze stołu: premie do kości i podwójny Targ. Każda zużywa się raz. */
  zeStolu: { rzutKostka?: number; podwojnyTarg?: number } = {},
): Plansza {
  const stan: StanPlanszy = { pola, pionek: 0, rzuty: [], zostalo: Math.max(1, rzuty), koniec: false };
  let premiaRzutu = Math.max(0, zeStolu.rzutKostka ?? 0);
  let podwojnyTarg = Math.max(0, zeStolu.podwojnyTarg ?? 0);

  function skutekPola(pole: Pole): Skutek {
    switch (pole.rodzaj) {
      case 'wrak':
        return { rodzaj: 'wrak', opis: `Wrak: ${pole.dublony} dublonów.`, dublony: pole.dublony ?? 0 };
      case 'spotkanie': {
        const kto = zasoby.spotkanie && !zasoby.zabrane.has(zasoby.spotkanie.id) ? zasoby.spotkanie : null;
        return kto
          ? { rodzaj: 'spotkanie', opis: `${kto.nazwa} czeka na brzegu.`, karta: kto }
          : { rodzaj: 'spotkanie', opis: 'Ktoś tu był, ale już popłynął z Tobą.', karta: null };
      }
      case 'port': {
        // ⚠️ Budynek, który już tu stoi, nie jest na sprzedaż drugi raz — po to zostaje na wyspie.
        const oferta = zasoby.budynki.filter((b) => !zasoby.postawione.has(b.karta.id));
        return oferta.length
          ? { rodzaj: 'port', opis: 'Port: można tu coś postawić.', oferta }
          : { rodzaj: 'port', opis: 'Port: wszystko, co tu można było postawić, już stoi.', oferta: [] };
      }
      case 'targ': {
        const wolne = zasoby.targ.filter((k) => !zasoby.zabrane.has(k.id));
        if (!wolne.length) return { rodzaj: 'targ', opis: 'Targ pusty — rozeszło się przed Tobą.', wymiana: null };
        // ⚠️ JEDNO losowanie na jeden towar. Dwa wywołania `los()` pokazywałyby w opisie co innego,
        // niż gracz dostaje do ręki — najgorszy rodzaj błędu, bo wygląda na oszustwo.
        const towar = wolne[Math.floor(los() * wolne.length)];
        if (podwojnyTarg > 0) {
          podwojnyTarg -= 1;
          return { rodzaj: 'targ', opis: `Targ: ${towar.nazwa} — podwójny zysk, nic nie oddajesz.`, wymiana: { za: towar }, bezOddania: true };
        }
        return { rodzaj: 'targ', opis: `Targ: ${towar.nazwa} za kartę z plecaka.`, wymiana: { za: towar } };
      }
      case 'start':
        return { rodzaj: 'start', opis: 'Pomost. Stąd się wychodzi i tu się wraca.' };
      default:
        return { rodzaj: 'cisza', opis: 'Cisza. Nic się nie dzieje — i to też jest ruch.' };
    }
  }

  return {
    stan: () => stan,
    rzuc() {
      if (stan.koniec) return { odmowa: 'Wizyta skończona — czas na morze.' };
      const kosci = Array.from({ length: KOSCI }, () => 1 + Math.floor(los() * SCIAN));
      // 🎲 Premia ze stołu dolicza się do SUMY, nie do oczek: kości mają pokazywać prawdę.
      const dodatek = premiaRzutu > 0 ? 1 : 0;
      if (dodatek) premiaRzutu -= 1;
      const suma = kosci.reduce((a, b) => a + b, 0) + dodatek;
      const z = stan.pionek;
      const na = (z + suma) % pola.length;
      stan.pionek = na;
      const pole = pola[na];
      const rzut: Rzut = { kosci, suma, z, na, pole, skutek: skutekPola(pole), dodatek };
      stan.rzuty.push(rzut);
      stan.zostalo -= 1;
      if (stan.zostalo <= 0) stan.koniec = true;
      return { rzut };
    },
  };
}
