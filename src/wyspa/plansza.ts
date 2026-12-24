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
 *
 * 🌪️ SZTORM NIE WYKONUJE SIĘ SAM. Staje nad polem i czeka na decyzję: przyjmij albo ucisz Światłem.
 * Póki czeka, nie ma rzutu i nie ma końca wizyty — gra nie wypycha na morze człowieka, który stoi
 * w burzy. To JEDYNE pole z wyborem bez przycisku „weź": obie drogi coś kosztują.
 */
import type { Karta, Rzadkosc } from '../karty/model.ts';

export const RODZAJE_POL = ['start', 'cisza', 'wrak', 'port', 'targ', 'spotkanie', 'sztorm'] as const;
export type RodzajPola = (typeof RODZAJE_POL)[number];

export const POL_W_PIERSCIENIU = 16;
export const RZUTY_NA_WIZYTE = 3;
export const KOSCI = 2;
export const SCIAN = 6;

/** Ile czego w pierścieniu. `start` i `spotkanie` dokładamy osobno. */
const SKLAD: { rodzaj: RodzajPola; ile: number }[] = [
  { rodzaj: 'cisza', ile: 3 },
  { rodzaj: 'wrak', ile: 3 },
  { rodzaj: 'port', ile: 3 },
  { rodzaj: 'targ', ile: 3 },
  // 🌪️ Dwa sztormy na pierścień. Wyspa bez żadnego ryzyka jest tylko automatem do dublonów.
  { rodzaj: 'sztorm', ile: 2 },
];

/** Widełki sztormu — ile kosztuje i o ile cofa. Z ziarna wyspy, więc za każdym razem tyle samo. */
export const SZTORM = { koszt: [5, 20], cofnij: [2, 4] } as const;

/**
 * ⚓ Widełki OPŁATY ZA CUMOWANIE — ile wyspa bierze za to, że wolno przybić do jej brzegu.
 *
 * ⚠️ BEZ TEGO „darmowe zacumowanie" NIE ZNACZY NIC. Przybicie było darmowe, więc karta, która
 * zwalnia z opłaty, nie miała z czego zwalniać. Opłata idzie z ziarna wyspy: ta sama wyspa bierze
 * zawsze tyle samo, a gracz może policzyć, czy warto tam wracać.
 */
export const CUMOWANIE = [8, 24] as const;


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
  /** 🌪️ Sztorm: ile dublonów zabiera i o ile pól cofa pionek. */
  koszt?: number;
  cofnij?: number;
  /** ⚪ Uciszone Światłem — do końca TEJ wizyty. Wyspa tego nie pamięta: sztorm wraca. */
  uciszony?: boolean;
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
  /**
   * 🌪️ Sztorm CZEKA NA DECYZJĘ. Pole nie zabiera samo — gracz przyjmuje sztorm albo ucisza go
   * Światłem. Pole, które samo zabiera, nie jest polem, tylko podatkiem.
   */
  sztorm?: { koszt: number; cofnij: number } | null;
}

/** Co sztorm NAPRAWDĘ zrobił, gdy gracz go przyjął. Wykonuje to gra — plansza tylko liczy. */
export interface SkutekSztormu {
  /** Dublony do odjęcia (liczba ujemna albo 0, gdy karta zasłoniła). */
  dublony: number;
  /** O ile pól cofnięto pionek (0 = ani o jedno). */
  cofniecie: number;
  /** Czy sztorm łamie jedną kartę na pokładzie. */
  uszkodzenie: boolean;
  /** Premia do siły następnej karty przy stole (Kociołek Jadziuni zamienia karę w siłę). */
  silaNastepnej: number;
  /** Co zadziałało — dokładnie to, co gracz ma prawo przeczytać. */
  powody: string[];
}

/** Co gracz przyniósł do wizyty ze stołu. Każda z tych rzeczy zużywa się RAZ. */
export interface PremieWizyty {
  rzutKostka?: number;
  podwojnyTarg?: number;
  /** Ile razy można uciszyć sztorm bez Światła. */
  uciszenieSztormu?: number;
  /** Ile razy sztorm nie cofnie pionka. */
  bezCofania?: number;
  /** Ile razy sztorm nie zabierze dublonów i nie złamie karty. */
  ignorujUjemne?: number;
  /** Ile razy kara ze sztormu zamieni się w premię do siły. */
  ujemneNaPremie?: number;
  /** ⚓ Ile razy można przeskoczyć na wybrany Port bez rzutu (Most Wiesia · HArCNe). */
  skokDoPortu?: number;
  /** 🧭 Ile razy można zawrócić ruch po pierścieniu (Kompas Własnego Kursu · HArCNe). */
  wyborKierunku?: number;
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
  /** ⚓ Przeskok Mostem Wiesia: pionek stanął na polu BEZ rzutu, więc `kosci` jest puste. */
  przeskok?: boolean;
}

export interface StanPlanszy {
  pola: Pole[];
  pionek: number;
  rzuty: Rzut[];
  /** Ile rzutów zostało w tej wizycie. */
  zostalo: number;
  koniec: boolean;
  /** 🌪️ Sztorm, który czeka na decyzję. Póki czeka, nie ma następnego rzutu. */
  sztorm: Pole | null;
  /** Ile darmowych uciszeń ze stołu jeszcze zostało. */
  uciszenia: number;
  /** ⚓ Ile przeskoków na Port zostało. */
  skoki: number;
  /** 🧭 Ile zawrotów zostało. */
  zwroty: number;
  /**
   * 🧭 W którą stronę idzie pionek po pierścieniu: 1 = zgodnie z numerami pól, −1 = przeciwnie.
   * Pierścień nie ma mety, więc kierunek jest prawdziwym wyborem, nie ozdobą.
   */
  kierunek: 1 | -1;
}

export interface Plansza {
  stan(): StanPlanszy;
  /** Rzut kośćmi. Zwraca rzut albo powód odmowy. */
  rzuc(): { rzut: Rzut } | { odmowa: string };
  /** 🌪️ Przyjmij sztorm: policz, co zabiera, i cofnij pionek. Wykonanie należy do gry. */
  przyjmijSztorm(): { sztorm: SkutekSztormu } | { odmowa: string };
  /**
   * ⚪ Ucisz sztorm. Najpierw idzie darmowe uciszenie z karty, potem Światło gracza —
   * `mamSwiatlo` mówi tylko, CZY je ma; sakiewki plansza nie trzyma.
   */
  uciszSztorm(mamSwiatlo: boolean): { zaKarte: boolean } | { odmowa: string };
  /**
   * Tarcze na sztorm, które PRZETRWAŁY tę wizytę. Premia do kości zużywa się na wizycie, bo dotyczy
   * wizyty — tarcza dotyczy SZTORMU, więc wyspa bez sztormu nie ma prawa jej zabrać. Zmierzone na
   * ekranie: Kotwica Obecności znikała na spokojnej wyspie i karta nie robiła nic.
   */
  tarcze(): Required<Omit<PremieWizyty, 'rzutKostka' | 'podwojnyTarg' | 'skokDoPortu' | 'wyborKierunku'>>;
  /**
   * ⚓ Most Wiesia · HArCNe: pionek staje na WYBRANYM Porcie bez rzutu.
   *
   * ⚠️ PRZESKOK NIE ZUŻYWA RZUTU. Gdyby zużywał, byłby zwykłym rzutem z wybranym celem — a karta
   * obiecuje przeskok, nie celowanie kośćmi.
   */
  skocz(nr: number): { rzut: Rzut } | { odmowa: string };
  /** 🧭 Kompas Własnego Kursu · HArCNe: zawraca ruch po pierścieniu. Sztorm też zacznie cofać w drugą stronę. */
  zawroc(): { kierunek: 1 | -1 } | { odmowa: string };
  /** Numery pól Portu na tym pierścieniu — gracz widzi cały pierścień, więc nie ma tu nic ukrytego. */
  porty(): number[];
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
    if (rodzaj === 'sztorm') {
      p.koszt = SZTORM.koszt[0] + Math.floor(los() * (SZTORM.koszt[1] - SZTORM.koszt[0] + 1));
      p.cofnij = SZTORM.cofnij[0] + Math.floor(los() * (SZTORM.cofnij[1] - SZTORM.cofnij[0] + 1));
    }
    pola.push(p);
  }
  return pola;
}

/**
 * ⚓ Ile ta wyspa bierze za zacumowanie. Z ziarna wyspy, ale z INNEGO wymieszania niż pierścień:
 * dopisanie pola do pierścienia nie ma prawa zmienić ceny cumowania na każdej wyspie w grze.
 */
export function oplataZaCumowanie(ziarno: number | string): number {
  const z = typeof ziarno === 'string' ? ziarnoZNapisu(ziarno) : ziarno;
  const los = losowanie((z ^ 0x9e3779b9) >>> 0);
  return CUMOWANIE[0] + Math.floor(los() * (CUMOWANIE[1] - CUMOWANIE[0] + 1));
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
  /** Co gracz przyniósł ze stołu: premie do kości, podwójny Targ i tarcze na sztorm. Każda raz. */
  zeStolu: PremieWizyty = {},
): Plansza {
  const stan: StanPlanszy = {
    pola, pionek: 0, rzuty: [], zostalo: Math.max(1, rzuty), koniec: false,
    sztorm: null, uciszenia: Math.max(0, zeStolu.uciszenieSztormu ?? 0),
    skoki: Math.max(0, zeStolu.skokDoPortu ?? 0),
    zwroty: Math.max(0, zeStolu.wyborKierunku ?? 0),
    kierunek: 1,
  };
  let premiaRzutu = Math.max(0, zeStolu.rzutKostka ?? 0);
  let podwojnyTarg = Math.max(0, zeStolu.podwojnyTarg ?? 0);
  let bezCofania = Math.max(0, zeStolu.bezCofania ?? 0);
  let ignorujUjemne = Math.max(0, zeStolu.ignorujUjemne ?? 0);
  let ujemneNaPremie = Math.max(0, zeStolu.ujemneNaPremie ?? 0);

  /** Wizyta kończy się, gdy nie ma już rzutów ANI sztormu czekającego na decyzję. */
  function domknij() {
    stan.koniec = stan.zostalo <= 0 && !stan.sztorm;
  }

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
      case 'sztorm': {
        // ⚪ Pole uciszone Światłem przestaje być sztormem na resztę wizyty — i mówi to wprost.
        if (pole.uciszony) return { rodzaj: 'sztorm', opis: 'Tu już cicho. Sztorm uciszony — nic się nie dzieje.', sztorm: null };
        const koszt = pole.koszt ?? SZTORM.koszt[0];
        const cofnij = pole.cofnij ?? SZTORM.cofnij[0];
        return {
          rodzaj: 'sztorm',
          opis: `Sztorm: −${koszt} dublonów, cofa o ${cofnij} pola i łamie kartę na pokładzie.`,
          sztorm: { koszt, cofnij },
        };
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
      // ⚠️ Sztorm najpierw. Rzut ponad głową gracza, który stoi w burzy, zamiatałby sztorm pod dywan.
      if (stan.sztorm) return { odmowa: 'Najpierw sztorm: przyjmij go albo ucisz.' };
      const kosci = Array.from({ length: KOSCI }, () => 1 + Math.floor(los() * SCIAN));
      // 🎲 Premia ze stołu dolicza się do SUMY, nie do oczek: kości mają pokazywać prawdę.
      const dodatek = premiaRzutu > 0 ? 1 : 0;
      if (dodatek) premiaRzutu -= 1;
      const suma = kosci.reduce((a, b) => a + b, 0) + dodatek;
      const z = stan.pionek;
      // 🧭 Kierunek wchodzi TU, nie w kości: oczka mają pokazywać prawdę, a pierścień jest okrągły.
      const na = ((z + suma * stan.kierunek) % pola.length + pola.length) % pola.length;
      stan.pionek = na;
      const pole = pola[na];
      const rzut: Rzut = { kosci, suma, z, na, pole, skutek: skutekPola(pole), dodatek };
      stan.rzuty.push(rzut);
      stan.zostalo -= 1;
      // 🌪️ Sztorm nie wykonuje się sam: staje nad polem i czeka, póki gracz nie zdecyduje.
      if (rzut.skutek.sztorm) stan.sztorm = pole;
      domknij();
      return { rzut };
    },
    przyjmijSztorm() {
      const pole = stan.sztorm;
      if (!pole) return { odmowa: 'Żaden sztorm nie czeka.' };
      const koszt = pole.koszt ?? SZTORM.koszt[0];
      const cofnij = pole.cofnij ?? SZTORM.cofnij[0];
      const s: SkutekSztormu = { dublony: -koszt, cofniecie: cofnij, uszkodzenie: true, silaNastepnej: 0, powody: [] };

      // ⚠️ Kociołek idzie PRZED Kotwicą: zamiana kary w premię jest dla gracza lepsza niż samo
      // zasłonięcie, a przy obu kartach naraz gracz ma prawo dostać to, co lepsze.
      if (ujemneNaPremie > 0) {
        ujemneNaPremie -= 1;
        s.dublony = 0;
        s.uszkodzenie = false;
        s.cofniecie = 0;
        s.silaNastepnej = 2;
        s.powody.push('Kociołek Jadziuni: całe zdarzenie zamienia się w premię.');
      } else if (ignorujUjemne > 0) {
        ignorujUjemne -= 1;
        s.dublony = 0;
        s.uszkodzenie = false;
        s.powody.push('Kotwica Obecności: sztorm nie zabiera dublonów i nie łamie kart.');
      }

      if (s.cofniecie > 0 && bezCofania > 0) {
        bezCofania -= 1;
        s.cofniecie = 0;
        s.powody.push('Kotwica Obecności: stoisz, gdzie stałeś — sztorm Cię nie cofa.');
      }
      if (s.cofniecie > 0) {
        // 🌪️ Cofnięcie to SAMO cofnięcie: pole, na które sztorm Cię zdmuchnął, nic nie daje.
        // Sztorm nie wręcza prezentów za to, że Cię przewrócił.
        // 🧭 Sztorm cofa PRZECIW Twojemu kursowi. Kto zawrócił, tego zdmuchuje w drugą stronę —
        // inaczej zawrócenie byłoby sposobem na to, żeby sztorm podwoził w stronę portu.
        stan.pionek = ((stan.pionek - s.cofniecie * stan.kierunek) % pola.length + pola.length) % pola.length;
      }
      if (!s.powody.length) s.powody.push('Sztorm przeszedł przez pokład.');
      stan.sztorm = null;
      domknij();
      return { sztorm: s };
    },
    // ⚠️ Przeskok i zawrót NIE WRACAJĄ na następną wyspę. Tarcza czeka na sztorm, którego na tej
    // wyspie mogło nie być — a Port jest na KAŻDYM pierścieniu, więc niewykorzystany przeskok to
    // decyzja gracza, nie pech.
    tarcze: () => ({ uciszenieSztormu: stan.uciszenia, bezCofania, ignorujUjemne, ujemneNaPremie }),
    porty: () => pola.filter((p) => p.rodzaj === 'port').map((p) => p.nr),
    skocz(nr) {
      if (stan.koniec) return { odmowa: 'Wizyta skończona — czas na morze.' };
      if (stan.sztorm) return { odmowa: 'Najpierw sztorm: przyjmij go albo ucisz.' };
      if (stan.skoki <= 0) return { odmowa: 'Nie masz czym przeskakiwać.' };
      const pole = pola[nr];
      if (!pole) return { odmowa: 'Takiego pola nie ma na tym pierścieniu.' };
      if (pole.rodzaj !== 'port') return { odmowa: 'Most Wiesia prowadzi tylko do Portu.' };
      if (nr === stan.pionek) return { odmowa: 'Już tu stoisz — most nie prowadzi w to samo miejsce.' };
      stan.skoki -= 1;
      const z = stan.pionek;
      stan.pionek = nr;
      const rzut: Rzut = { kosci: [], suma: 0, z, na: nr, pole, skutek: skutekPola(pole), przeskok: true };
      stan.rzuty.push(rzut);
      // ⚠️ `zostalo` zostaje nietknięte — przeskok nie jest rzutem.
      domknij();
      return { rzut };
    },
    zawroc() {
      if (stan.koniec) return { odmowa: 'Wizyta skończona — czas na morze.' };
      if (stan.sztorm) return { odmowa: 'Najpierw sztorm: przyjmij go albo ucisz.' };
      if (stan.zwroty <= 0) return { odmowa: 'Nie masz czym zawracać.' };
      stan.zwroty -= 1;
      stan.kierunek = stan.kierunek === 1 ? -1 : 1;
      return { kierunek: stan.kierunek };
    },
    uciszSztorm(mamSwiatlo) {
      const pole = stan.sztorm;
      if (!pole) return { odmowa: 'Żaden sztorm nie czeka.' };
      const zaKarte = stan.uciszenia > 0;
      if (!zaKarte && !mamSwiatlo) return { odmowa: 'Sztorm ucisza tylko Światło — a nie masz ani punktu.' };
      if (zaKarte) stan.uciszenia -= 1;
      // ⚪ Pole milczy do końca TEJ wizyty. Wyspa tego nie pamięta: następnym razem sztorm wraca.
      pole.uciszony = true;
      stan.sztorm = null;
      domknij();
      return { zaKarte };
    },
  };
}
