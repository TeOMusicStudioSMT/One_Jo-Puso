/**
 * 🃏 Model kart One Jo-Puso — siedem rodzajów, dwie twarze, jedne widełki.
 *
 * ⚠️ KOD NIE ZNA ŻADNEJ KARTY Z NAZWY. Zna rodzaje i pola. Dzięki temu stado może codziennie dosypywać
 * pakiety, a Suweren poprawiać liczby w plikach — bez dotykania logiki gry.
 *
 * ⚠️ KAŻDA KARTA PRZECHODZI PRZEZ `sprawdzKarte` ZANIM WEJDZIE DO GRY. Pakiety pisze model językowy,
 * a model potrafi napisać „+99 prędkości" z czystym sumieniem. Widełki są TUTAJ, nie w prompcie —
 * prompt się zgubi, kod zostanie.
 */

export const RODZAJE = ['postac', 'ekwipunek', 'statek', 'budynek', 'skarb', 'mapa', 'owoc'] as const;
export type Rodzaj = (typeof RODZAJE)[number];

/**
 * Cztery rzadkości — słownictwo Rady 7 (2026-11-27, projekt „Przebudzenie Latarni"):
 * zwykla (Materiał) · szlachetna (Aether) · neonowa (HArCNe) · suwerenna (0.00G).
 * Kolejność w tej tablicy JEST porządkiem wartości — czyta ją stawka przy stole i cena budynku.
 */
export const RZADKOSCI = ['zwykla', 'szlachetna', 'neonowa', 'suwerenna'] as const;
export type Rzadkosc = (typeof RZADKOSCI)[number];

/** Co karta robi podczas żeglugi. Każde pole jest DODATKIEM do wartości bazowej statku. */
export interface NaMorzu {
  promienOdkrycia?: number;
  predkosc?: number;
  miejsceZalogi?: number;
  zasiegOwocu?: number;
}

/** Co karta robi przy stole. `sila` bije, `zywiol` decyduje o przewadze. */
export interface PrzyStole {
  sila?: number;
  zywiol?: 'woda' | 'ogien' | 'powietrze' | 'ziemia' | 'cisza';
}

/**
 * Kadłub, który karta `statek` stawia na wodzie. `plik` wskazuje bryłę z `public/assety/`
 * — NAZWA PLIKU, nigdy ścieżka: pakiety pisze model, a model potrafi napisać `../../`.
 */
export interface BrylaStatku {
  plik?: string | null;
  /** Długość kadłuba w jednostkach świata. Mała łódź ~1,8; Statek Latarni 3. */
  dlugosc?: number;
  latarnia?: boolean;
}

/**
 * Co daje budynek postawiony na wyspie. Kod zna TE POLA, nie nazwy budynków — stado może dosypywać
 * nowe, a Suweren poprawia liczby w pliku. Budynek zostaje na wyspie: to jest powód, żeby wracać.
 */
export interface BudynekWyspy {
  /** Odkrywa mgłę wokół wyspy przy każdym przybyciu — w kafelkach. */
  odkryjWokol?: number;
  /** Ile przerzutów kości na wizytę. */
  przerzut?: number;
  /** Ile dublonów czeka tu na każdą wizytę. */
  dublonyNaWizyte?: number;
}

export interface Karta {
  id: string;
  rodzaj: Rodzaj;
  nazwa: string;
  opis: string;
  rzadkosc: Rzadkosc;
  obraz?: string | null;
  naMorzu?: NaMorzu;
  przyStole?: PrzyStole;
  /** Tylko dla `rodzaj: 'statek'` — czym gracz płynie, gdy ta karta jest na pokładzie. */
  bryla?: BrylaStatku;
  /** Tylko dla `rodzaj: 'budynek'` — co ten budynek robi na wyspie, na której stoi. */
  budynek?: BudynekWyspy;
  /** Dzień pakietu stada (RRRR-MM-DD) albo 'start' dla talii początkowej. */
  pakiet: string;
  /**
   * Kod efektu z rejestru `pakiet.ts` — to po nim gra poznaje, co karta robi.
   * Tutaj sprawdzamy tylko KSZTAŁT kodu; czy taki efekt istnieje, pilnuje `sprawdzPakiet`,
   * bo rejestr mieszka przy paczkach, a nie przy modelu karty.
   */
  efekt?: string | null;
}

/**
 * Widełki — granica między kartą a psuciem gry.
 * Zmiana którejkolwiek z tych liczb zmienia równowagę CAŁEJ gry, nie jednej karty.
 */
export const WIDELKI = {
  promienOdkrycia: [0, 3],
  predkosc: [-2, 4],
  miejsceZalogi: [0, 3],
  zasiegOwocu: [0, 10],
  // ⚠️ Skala siły Rady 7 (2026-11-27): 0–7, gdzie 0 = karta, która NIE BIJE (tak działa cisza).
  // Dawne 1–5 odrzucałoby połowę pierwszej paczki — w tym Aksamitne Wspomnienie.
  sila: [0, 8],
  dlugoscKadluba: [1, 8],
  odkryjWokol: [0, 20],
  przerzut: [0, 3],
  dublonyNaWizyte: [0, 50],
  dlugoscNazwy: [2, 48],
  dlugoscOpisu: [0, 240],
} as const;

const wZakresie = (v: unknown, [min, max]: readonly [number, number]) =>
  typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;

/**
 * Sprawdza kartę i oddaje POWODY odrzucenia (pusta lista = karta wchodzi do gry).
 * Mówimy, co jest nie tak, zamiast po cichu poprawiać — inaczej nikt się nie dowie,
 * że model znowu napisał „+99".
 */
export function sprawdzKarte(k: unknown): string[] {
  const powody: string[] = [];
  const karta = k as Partial<Karta>;
  if (!karta || typeof karta !== 'object') return ['to nie jest karta'];

  // `#odbicie` na końcu to ta sama karta w innej rzadkości z paczki (patrz `pakiet.ts`). Wprost,
  // bo dowolny `#` w id znaczyłby, że stado może wymyślić dowolny drugi człon.
  const WZOR_ID = new RegExp(`^[a-z0-9][a-z0-9_-]{2,63}(#(?:${RZADKOSCI.join('|')}))?$`);
  if (typeof karta.id !== 'string' || !WZOR_ID.test(karta.id)) powody.push('id: małe litery, cyfry, myślniki i podkreślenia, 3–64 znaków (opcjonalnie #odbicie)');
  if (!RODZAJE.includes(karta.rodzaj as Rodzaj)) powody.push(`rodzaj: jeden z ${RODZAJE.join(', ')}`);
  if (typeof karta.nazwa !== 'string' || karta.nazwa.trim().length < WIDELKI.dlugoscNazwy[0] || karta.nazwa.length > WIDELKI.dlugoscNazwy[1]) powody.push(`nazwa: ${WIDELKI.dlugoscNazwy[0]}–${WIDELKI.dlugoscNazwy[1]} znaków`);
  if (typeof karta.opis !== 'string' || karta.opis.length > WIDELKI.dlugoscOpisu[1]) powody.push(`opis: do ${WIDELKI.dlugoscOpisu[1]} znaków`);
  if (!RZADKOSCI.includes(karta.rzadkosc as Rzadkosc)) powody.push(`rzadkosc: ${RZADKOSCI.join(', ')}`);
  if (typeof karta.pakiet !== 'string' || !/^(start|\d{4}-\d{2}-\d{2})$/.test(karta.pakiet)) powody.push('pakiet: „start" albo data RRRR-MM-DD');

  if (karta.efekt !== undefined && karta.efekt !== null && !/^[a-z][a-z0-9_]{2,47}$/.test(String(karta.efekt))) powody.push('efekt: kod efektu małymi literami i podkreśleniami');

  const m = karta.naMorzu ?? {};
  for (const pole of ['promienOdkrycia', 'predkosc', 'miejsceZalogi', 'zasiegOwocu'] as const) {
    if (m[pole] === undefined) continue;
    if (!wZakresie(m[pole], WIDELKI[pole])) powody.push(`naMorzu.${pole}: ${WIDELKI[pole][0]} do ${WIDELKI[pole][1]}`);
  }
  const s = karta.przyStole ?? {};
  if (s.sila !== undefined && !wZakresie(s.sila, WIDELKI.sila)) powody.push(`przyStole.sila: ${WIDELKI.sila[0]} do ${WIDELKI.sila[1]}`);
  if (s.zywiol !== undefined && !['woda', 'ogien', 'powietrze', 'ziemia', 'cisza'].includes(s.zywiol)) powody.push('przyStole.zywiol: woda, ogien, powietrze, ziemia, cisza');

  // 🖼️ Obraz karty: ścieżka WZGLĘDNA w plikach gry, nigdy adres z sieci i nigdy wyjście w górę.
  // Pakiety dnia pisze model — `../../.env` i `http://cudze/piksele.png` też są napisami.
  if (karta.obraz !== undefined && karta.obraz !== null) {
    const o = String(karta.obraz);
    if (o.includes('..') || o.startsWith('/') || !/^[a-z0-9][a-z0-9/_-]{0,95}\.(png|jpg|webp)$/.test(o)) powody.push('obraz: względna ścieżka do pliku .png/.jpg/.webp w grze (bez „..", bez adresu sieciowego)');
  }

  const b = karta.bryla;
  if (b !== undefined) {
    if (typeof b !== 'object' || b === null) powody.push('bryla: obiekt albo nic');
    else {
      // ⚠️ NAZWA PLIKU, nie ścieżka. Pakiet dnia pisze model językowy, a `assety/../../.env` też jest
      // napisem. Kropka, ukośnik i wielka litera odpadają tutaj, zanim ktokolwiek to wczyta.
      if (b.plik !== undefined && b.plik !== null && !/^[a-z0-9][a-z0-9-]{0,63}\.glb$/.test(String(b.plik))) powody.push('bryla.plik: sama nazwa pliku .glb (małe litery, bez ukośników)');
      if (b.dlugosc !== undefined && !wZakresie(b.dlugosc, WIDELKI.dlugoscKadluba)) powody.push(`bryla.dlugosc: ${WIDELKI.dlugoscKadluba[0]} do ${WIDELKI.dlugoscKadluba[1]}`);
      if (b.latarnia !== undefined && typeof b.latarnia !== 'boolean') powody.push('bryla.latarnia: prawda albo fałsz');
    }
  }
  if (b !== undefined && karta.rodzaj !== 'statek') powody.push('bryla: tylko karta rodzaju statek stawia kadłub na wodzie');

  const bd = karta.budynek;
  if (bd !== undefined) {
    if (typeof bd !== 'object' || bd === null) powody.push('budynek: obiekt albo nic');
    else {
      for (const pole of ['odkryjWokol', 'przerzut', 'dublonyNaWizyte'] as const) {
        if (bd[pole] === undefined) continue;
        if (!wZakresie(bd[pole], WIDELKI[pole])) powody.push(`budynek.${pole}: ${WIDELKI[pole][0]} do ${WIDELKI[pole][1]}`);
      }
      if (!Object.values(bd).some((v) => typeof v === 'number' && v > 0)) powody.push('budynek nic nie daje: dodaj odkryjWokol, przerzut albo dublonyNaWizyte');
    }
    if (karta.rodzaj !== 'budynek') powody.push('budynek: tylko karta rodzaju budynek stoi na wyspie');
  }

  // karta, która nie robi NIC po żadnej stronie, jest ozdobą — a ozdób do talii nie wkładamy
  if (!Object.keys(m).length && !Object.keys(s).length) powody.push('karta nic nie robi: daj jej naMorzu albo przyStole');
  return powody;
}

/**
 * Przyjmuje surową listę (np. pakiet stada) i dzieli ją na przyjęte i odrzucone z powodem.
 *
 * `domyslnyPakiet` to data z nagłówka pliku: karta, która nie pisze własnej, należy do TEGO pakietu.
 * Dzięki temu plik podaje datę raz, a karta i tak nosi ją ze sobą, gdy przejdzie do cudzej talii.
 */
export function przyjmijKarty(surowe: unknown[], domyslnyPakiet?: string): { karty: Karta[]; odrzucone: { id: string; powody: string[] }[] } {
    const karty: Karta[] = [];
    const odrzucone: { id: string; powody: string[] }[] = [];
    const widziane = new Set<string>();
    for (const surowa of surowe) {
      const s = domyslnyPakiet && surowa && typeof surowa === 'object' && (surowa as Karta).pakiet === undefined
        ? { ...(surowa as Karta), pakiet: domyslnyPakiet }
        : surowa;
      const powody = sprawdzKarte(s);
      const k = s as Karta;
      const id = typeof k?.id === 'string' ? k.id : '(bez id)';
      if (powody.length) { odrzucone.push({ id, powody }); continue; }
      if (widziane.has(k.id)) { odrzucone.push({ id, powody: ['taka karta już jest w talii'] }); continue; }
      widziane.add(k.id);
      karty.push(k);
    }
    return { karty, odrzucone };
}
