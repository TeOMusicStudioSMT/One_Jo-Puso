/**
 * 📦 Wzór dziennej paczki kart — format, w którym stado pisze, a kod sprawdza.
 *
 * Projekt Rady 7 z 2026-11-27 („Przebudzenie Latarni"): JEDNA karta ma CZTERY wersje, po jednej na
 * rzadkość. Nie są to cztery różne karty — to ta sama karta w czterech odbiciach, każde mocniejsze
 * i każde z własnym efektem. Dlatego paczka opisuje `wersje`, a nie gotowe karty.
 *
 * ⚠️ TO JEST FORMAT PISANIA, NIE FORMAT GRY. `doKarty()` sprasowuje wylosowaną wersję do zwykłej
 * `Karta`, którą zna reszta gry — talia, stół i plansza nie muszą wiedzieć, że istnieją paczki.
 *
 * ⚠️ EFEKT MUSI BYĆ Z LISTY. Model językowy napisze „natychmiast wygrywasz" z czystym sumieniem,
 * więc `EFEKTY` to zamknięty rejestr: kod zna kod efektu, a nie zdanie o nim. Efekt spoza listy
 * = odmowa z wypisaną listą. Efekt z listy, którego gra jeszcze nie wykonuje, ma `dziala: false`
 * i mówi o tym wprost — karta wchodzi, ale nikt nie udaje, że już działa.
 */
import { RZADKOSCI, RODZAJE, type Karta, type Rodzaj, type Rzadkosc, type PrzyStole } from './model.ts';

/** Jak Rada nazywa i widzi każdą rzadkość + jak często wypada. Suma szans = 100. */
export const ODBICIA: Record<Rzadkosc, { nazwa: string; wyglad: string; szansa: number; doSily: number }> = {
  zwykla: { nazwa: 'Materiał', wyglad: 'zwykła ramka', szansa: 60, doSily: 0 },
  szlachetna: { nazwa: 'Aether', wyglad: 'złota ramka, lekki połysk', szansa: 25, doSily: 1 },
  neonowa: { nazwa: 'HArCNe', wyglad: 'pulsująca poświata', szansa: 12, doSily: 2 },
  suwerenna: { nazwa: '0.00G', wyglad: 'złoto-indygo holografia', szansa: 3, doSily: 2 },
};

/** Gdzie efekt działa. Jedna karta może zmieniać stół ALBO świat wokół niego — nigdy po cichu obu. */
export type GdzieDziala = 'stol' | 'wyspa' | 'morze';

export interface Efekt {
  opis: string;
  gdzie: GdzieDziala;
  /** Czy gra NAPRAWDĘ to wykonuje. `false` = karta wchodzi do talii, ale efekt jeszcze śpi. */
  dziala: boolean;
  /**
   * 🏴 Czy efekt działa TAKŻE w ręce obcej załogi.
   *
   * ⚠️ Prawie żaden nie działa — i to nie jest niedbalstwo, tylko kształt gry. Premie
   * (kości, Targ, mgła, tarcze) wykonuje `main.ts` DLA GRACZA: bot nie ma sakiewki, nie
   * schodzi na wyspę i nie ma Składnicy, z której by dobierał. Obustronne są wyłącznie te
   * efekty, które rozstrzygają się w samym `starcie` — i tylko takie wolno dać obcym kartom,
   * bo karta z efektem, którego nikt nie wykona, to napis na kartonie.
   */
  obustronny?: true;
}

/** Efekty, które wolno położyć w ręce obcej załogi — bo `starcie` wykonuje je dla obu stron. */
export const obustronny = (kod: string): boolean => !!EFEKTY[kod]?.obustronny;

/**
 * Zamknięty rejestr efektów. Dopisujesz efekt? Dopisujesz go TUTAJ i w kodzie, który go wykonuje —
 * w tej kolejności. Sam napis w pliku paczki nic nie zrobi i zostanie odrzucony.
 */
export const EFEKTY: Record<string, Efekt> = {
  // 🤫 cisza — serce tej gry; to jedyne efekty, które dziś naprawdę chodzą przy stole
  cancel_round: { opis: 'Złota Pauza: runda przestaje istnieć, nikt nie wygrywa i nie przegrywa.', gdzie: 'stol', dziala: true, obustronny: true },
  cancel_round_light_1: { opis: 'Złota Pauza + obie załogi dostają po 1 punkcie Światła zamiast strat.', gdzie: 'stol', dziala: true },
  clear_anal_shiza: { opis: 'Złota Pauza + przerywa serię ataków i kończy burzę na tym polu.', gdzie: 'stol', dziala: true },
  peaceful_trade_and_map_piece: { opis: 'Rozbraja całe spotkanie, otwiera handel i odkrywa fragment mapy Jo-Puso.', gdzie: 'stol', dziala: true },
  // 🃏 stół
  peek_enemy_card: { opis: 'Podejrzyj 1 zakrytą kartę przeciwnika przed zagraniem.', gdzie: 'stol', dziala: true },
  see_3_and_swap: { opis: 'Widzisz 3 kolejne karty przeciwnika i wymieniasz jedną swoją.', gdzie: 'stol', dziala: true },
  any_element: { opis: 'W tej rundzie karta liczy się jako dowolny żywioł.', gdzie: 'stol', dziala: true, obustronny: true },
  strip_element_bonus: { opis: 'Zdejmuje przewagę żywiołu z karty przeciwnika w tej rundzie.', gdzie: 'stol', dziala: true, obustronny: true },
  strip_special_effect: { opis: 'Zdejmuje efekt specjalny karty przeciwnika, zostawia samą siłę.', gdzie: 'stol', dziala: true, obustronny: true },
  refresh_discarded_1: { opis: 'Wraca 1 zużytą kartę z odrzuconych na rękę.', gdzie: 'stol', dziala: true },
  hand_plus_1: { opis: 'Cała ręka dostaje +1 do siły do końca spotkania.', gdzie: 'stol', dziala: true },
  draw_resource_on_win: { opis: 'Po wygranej rundzie dobierasz 1 zasób ze Składnicy.', gdzie: 'stol', dziala: true },
  equalize_hand: { opis: 'Równoważy zasoby: masz mniej kart niż przeciwnik — dobierasz do równego poziomu.', gdzie: 'stol', dziala: true },
  pure_power_and_draw: { opis: 'Odziera z iluzji: obie karty porównują samą Siłę bazową (bez żywiołów i efektów), Ty dobierasz 1 kartę.', gdzie: 'stol', dziala: true },
  dublony_20_on_silence: { opis: 'Runda kończy się Ciszą — dostajesz +20 dublonów.', gdzie: 'stol', dziala: true },
  next_card_plus_1: { opis: 'Kolejna Twoja karta w tym spotkaniu dostaje +1 do Siły.', gdzie: 'stol', dziala: true },
  extra_card_on_peace: { opis: 'Pokojowe spotkanie z inną załogą daje dodatkową kartę z puli.', gdzie: 'stol', dziala: true },
  // 🏝️ wyspa
  dice_bonus_1: { opis: '+1 do rzutu kością na planszy wyspy w następnej turze.', gdzie: 'wyspa', dziala: true },
  extra_move: { opis: 'Dodatkowy ruch na planszy wyspy.', gdzie: 'wyspa', dziala: true },
  repair_and_extra_move: { opis: 'Naprawia 1 uszkodzony slot na statku i daje dodatkowy ruch.', gdzie: 'wyspa', dziala: true },
  free_mooring: { opis: 'Bezpieczne zacumowanie w dowolnym Porcie bez opłaty.', gdzie: 'wyspa', dziala: true },
  jump_to_port: { opis: 'Przeskok na dowolne odkryte pole „Port" na planszy wyspy.', gdzie: 'wyspa', dziala: true },
  negative_to_bonus_2: { opis: 'Zamienia negatywne zdarzenie na wyspie w premię +2 do siły.', gdzie: 'wyspa', dziala: true },
  no_backtrack_1_turn: { opis: 'Po wygranej rundzie nie cofasz się na planszy wyspy przez 1 turę.', gdzie: 'wyspa', dziala: true },
  ignore_negative_fields: { opis: 'Ignoruje ujemne modyfikatory pól „Wrak" i „Sztorm".', gdzie: 'wyspa', dziala: true },
  double_market_gain: { opis: 'Podwaja zysk z pola „Targ" na planszy wyspy.', gdzie: 'wyspa', dziala: true },
  choose_board_direction: { opis: 'Wybierasz kierunek ruchu po pierścieniu — zgodnie albo przeciwnie do wskazówek zegara.', gdzie: 'wyspa', dziala: true },
  dice_bonus_1_and_fog_2: { opis: '+1 do rzutu kością i odkrycie 2 kafelków mgły.', gdzie: 'wyspa', dziala: true },
  // 🌊 morze
  reveal_fog_2_on_win: { opis: 'Po wygranej odsłania 2 sąsiednie kafelki mgły.', gdzie: 'morze', dziala: true },
  reveal_fog_1: { opis: 'Odsłania 1 sąsiedni kafelek mgły na morzu.', gdzie: 'morze', dziala: true },
  reveal_island_secret: { opis: 'Odsłania ukryty skarb albo członka załogi na najbliższej nieodkrytej wyspie.', gdzie: 'morze', dziala: true },
  quantum_tunnel: { opis: 'Kwantowy Tunel: podróż między dwiema odkrytymi wyspami bez zużycia tury.', gdzie: 'morze', dziala: true },
};

export interface Wersja {
  /** Siła przy stole. 0 = karta, która NIE BIJE (tak działa cisza) — dlatego widełki zaczynają się od zera. */
  power: number;
  /** Kod z `EFEKTY` albo null, gdy ta wersja daje samą siłę. */
  effect?: string | null;
}

export interface KartaPakietu {
  id: string;
  name: string;
  /** Żywioł przy stole — ten sam zestaw, co w `przyStole.zywiol`. */
  element: PrzyStole['zywiol'];
  /** Rodzaj karty w grze; bez tego pola stado opisuje ekwipunek. */
  rodzaj?: Rodzaj;
  opis?: string;
  obraz?: string | null;
  oncePerScene?: boolean;
  /** Nazwa i opis po angielsku. Bez nich karta gra, ale poza Polską nikt jej nie przeczyta. */
  en?: { name: string; opis: string };
  versions: Partial<Record<Rzadkosc, Wersja>>;
}

export interface Pakiet {
  packId: string;
  /** Data dnia (RRRR-MM-DD) — ta sama, którą karta nosi potem w polu `pakiet`. */
  dzien: string;
  opis?: string;
  cards: KartaPakietu[];
}

export const WIDELKI_PAKIETU = {
  power: [0, 8],
  kart: [1, 24],
} as const;

/** Sprawdza paczkę i oddaje POWODY odrzucenia. Pusta lista = paczka może wejść do gry. */
export function sprawdzPakiet(p: unknown): string[] {
  const powody: string[] = [];
  const pak = p as Partial<Pakiet>;
  if (!pak || typeof pak !== 'object') return ['to nie jest paczka'];
  if (typeof pak.packId !== 'string' || !/^[a-z0-9][a-z0-9_-]{2,63}$/.test(pak.packId)) powody.push('packId: małe litery, cyfry, myślniki i podkreślenia, 3–64 znaki');
  if (typeof pak.dzien !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(pak.dzien)) powody.push('dzien: data RRRR-MM-DD');
  if (!Array.isArray(pak.cards) || pak.cards.length < WIDELKI_PAKIETU.kart[0] || pak.cards.length > WIDELKI_PAKIETU.kart[1]) {
    powody.push(`cards: od ${WIDELKI_PAKIETU.kart[0]} do ${WIDELKI_PAKIETU.kart[1]} kart`);
    return powody;
  }

  const widziane = new Set<string>();
  for (const k of pak.cards) {
    const nazwa = typeof k?.id === 'string' ? k.id : '(bez id)';
    if (typeof k?.id !== 'string' || !/^[a-z0-9][a-z0-9_-]{2,63}$/.test(k.id)) powody.push(`${nazwa}: id małymi literami`);
    else if (widziane.has(k.id)) powody.push(`${nazwa}: ta karta jest w paczce dwa razy`);
    else widziane.add(k.id);
    if (typeof k?.name !== 'string' || k.name.trim().length < 2) powody.push(`${nazwa}: name`);
    if (k?.en !== undefined && !['name', 'opis'].every((q) => typeof (k.en as Record<string, unknown> | null)?.[q] === 'string' && String((k.en as Record<string, unknown>)[q]).trim().length > 1)) powody.push(`${nazwa}: en potrzebuje name i opis`);
    if (k?.rodzaj !== undefined && !RODZAJE.includes(k.rodzaj)) powody.push(`${nazwa}: rodzaj z listy ${RODZAJE.join(', ')}`);
    if (!['woda', 'ogien', 'powietrze', 'ziemia', 'cisza'].includes(String(k?.element))) powody.push(`${nazwa}: element to woda, ogien, powietrze, ziemia albo cisza`);

    const w = k?.versions;
    if (!w || typeof w !== 'object') { powody.push(`${nazwa}: versions`); continue; }
    // ⚠️ KAŻDA rzadkość ma swoją wersję. Brak jednej znaczy, że z paczki wypada odbicie, którego
    // gracz nigdy nie zobaczy, a szanse dalej je obiecują.
    for (const r of RZADKOSCI) {
      const wer = w[r];
      if (!wer || typeof wer !== 'object') { powody.push(`${nazwa}.${r}: brak wersji`); continue; }
      if (typeof wer.power !== 'number' || !Number.isFinite(wer.power) || wer.power < WIDELKI_PAKIETU.power[0] || wer.power > WIDELKI_PAKIETU.power[1]) {
        powody.push(`${nazwa}.${r}.power: ${WIDELKI_PAKIETU.power[0]} do ${WIDELKI_PAKIETU.power[1]}`);
      }
      if (wer.effect !== undefined && wer.effect !== null && !EFEKTY[wer.effect]) {
        powody.push(`${nazwa}.${r}.effect: „${wer.effect}" nie istnieje; znane: ${Object.keys(EFEKTY).join(', ')}`);
      }
    }
    // mocniejsze odbicie nie może być SŁABSZE — inaczej suwerenna karta byłaby karą za szczęście
    let poprzednia = -Infinity;
    for (const r of RZADKOSCI) {
      const moc = w[r]?.power;
      if (typeof moc !== 'number') continue;
      if (moc < poprzednia) powody.push(`${nazwa}: ${r} jest słabsza od poprzedniego odbicia (${moc} < ${poprzednia})`);
      poprzednia = moc;
    }
  }
  return powody;
}

/**
 * Wszystkie paczki z `src/dane/pakiet-*.json` jako jedna pula. Plik, który nie przeszedł widełek, odpada z powodem,
 * a karta o zajętym id zostaje przy pierwszej paczce: duble i przetop liczą się po id, więc dwie takie same mieszałyby się w plecaku.
 */
export function zlozPakiety(pliki: Record<string, unknown>): { pakiet: Pakiet | null; odrzucone: { plik: string; powody: string[] }[] } {
  const odrzucone: { plik: string; powody: string[] }[] = [], cards: KartaPakietu[] = [], id = new Set<string>(); let pierwszy: Pakiet | null = null;
  for (const plik of Object.keys(pliki).sort()) {
    const powody = sprawdzPakiet(pliki[plik]); if (powody.length) { odrzucone.push({ plik, powody }); continue; }
    const p = pliki[plik] as Pakiet, zajete = p.cards.filter((k) => id.has(k.id)); pierwszy ??= p; for (const k of p.cards) if (!id.has(k.id)) { id.add(k.id); cards.push(k); }
    if (zajete.length) odrzucone.push({ plik, powody: zajete.map((k) => `${k.id}: karta o tym id jest już w innej paczce`) });
  }
  return { pakiet: pierwszy ? { ...(pierwszy as Pakiet), cards } : null, odrzucone };
}

/** Efekty, które są w paczce, ale gra ich jeszcze nie wykonuje — do powiedzenia wprost, nie do ukrycia. */
export function spioceEfekty(p: Pakiet): string[] {
  const spi = new Set<string>();
  for (const k of p.cards) {
    for (const r of RZADKOSCI) {
      const e = k.versions[r]?.effect;
      if (e && EFEKTY[e] && !EFEKTY[e].dziala) spi.add(e);
    }
  }
  return [...spi];
}

/**
 * Sprasowuje wersję do zwykłej `Karta` — tego, czym gra naprawdę gra.
 * Id niesie odbicie (`iskra_flash_boba#neonowa`), bo dwie wersje tej samej karty to DWIE karty
 * w plecaku: inaczej zdobycie lepszego odbicia po cichu podmieniałoby to, co gracz już ma.
 */
export function doKarty(k: KartaPakietu, r: Rzadkosc, dzien: string): Karta | null {
  const w = k.versions[r];
  if (!w) return null;
  const e = w.effect ? EFEKTY[w.effect] : null;
  const ogon = e ? ` ${e.opis}` : '';
  return {
    id: `${k.id}#${r}`,
    rodzaj: k.rodzaj ?? 'ekwipunek',
    nazwa: `${k.name}${r === 'zwykla' ? '' : ` · ${ODBICIA[r].nazwa}`}`,
    opis: `${k.opis ?? ''}${ogon}`.trim(),
    rzadkosc: r,
    obraz: k.obraz ?? null,
    pakiet: dzien,
    efekt: w.effect ?? null,
    przyStole: { sila: w.power, zywiol: k.element },
  };
}

/** Losuje odbicie zgodnie z szansami Rady (60 / 25 / 12 / 3). */
export function wylosujOdbicie(los: () => number = Math.random): Rzadkosc {
  const suma = RZADKOSCI.reduce((a, r) => a + ODBICIA[r].szansa, 0);
  let x = los() * suma;
  for (const r of RZADKOSCI) {
    x -= ODBICIA[r].szansa;
    if (x < 0) return r;
  }
  return 'zwykla';
}

export const KART_W_PACZCE = 3;

/**
 * ⚗️ ALCHEMIA PRZETOPU (Rada 7, 2026-11-27). Trzy duble tej samej karty w tej samej rzadkości
 * przetapiają się w JEDNĄ sztukę tej karty o odbicie wyżej. Dubel nie jest śmieciem — jest rudą.
 *
 * Suwerennego odbicia nie ma w co przetopić (wyżej już nic nie ma), więc idzie w złoto od razu.
 * Złoto jest też wyjściem dla każdego, kto woli mieć teraz niż mieć lepiej.
 */
export const DO_PRZETOPU = 3;
export const ODBICIE_WYZEJ: Partial<Record<Rzadkosc, Rzadkosc>> = {
  zwykla: 'szlachetna',
  szlachetna: 'neonowa',
  neonowa: 'suwerenna',
};
/** Ile dublonów daje dubel oddany od razu w złoto (liczby Rady). */
export const DUBEL_NA_DUBLONY: Record<Rzadkosc, number> = { zwykla: 15, szlachetna: 35, neonowa: 80, suwerenna: 150 };

/** Czy ten dubel ma dokąd iść w górę, czy jedyną drogą jest złoto. */
export const daSiePrzetopic = (r: Rzadkosc): boolean => !!ODBICIE_WYZEJ[r];

/**
 * Liczy, ile sztuk wychodzi ze stosu dubli i co zostaje. Czysta arytmetyka — bez niej nikt nie
 * sprawdzi, czy 7 dubli to naprawdę 2 sztuki wyżej i 1 w zapasie.
 */
export function przetop(stos: number, r: Rzadkosc): { sztuk: number; reszta: number; na: Rzadkosc | null } {
  const na = ODBICIE_WYZEJ[r] ?? null;
  if (!na || stos < DO_PRZETOPU) return { sztuk: 0, reszta: Math.max(0, stos), na };
  return { sztuk: Math.floor(stos / DO_PRZETOPU), reszta: stos % DO_PRZETOPU, na };
}

/** Rozkłada id z odbiciem (`luneta_belli#neonowa`) na kartę paczki i rzadkość. */
export function zIdOdbicia(p: Pakiet, id: string): { karta: KartaPakietu; rzadkosc: Rzadkosc } | null {
  const [baza, odbicie] = id.split('#');
  const karta = p.cards.find((k) => k.id === baza);
  if (!karta || !RZADKOSCI.includes(odbicie as Rzadkosc)) return null;
  return { karta, rzadkosc: odbicie as Rzadkosc };
}

export interface Paczka {
  karty: Karta[];
  /** Karty, które gracz już ma w tym samym odbiciu — zamienione na dublony. */
  duble: { karta: Karta; dublony: number }[];
  dublony: number;
}

/**
 * Otwiera paczkę: `KART_W_PACZCE` losowań (karta + odbicie). `mam` to id kart, które gracz już ma
 * (z odbiciem!). Dubel nie znika po cichu — wraca jako dublony i paczka o tym mówi.
 */
export function otworzPaczke(p: Pakiet, mam: Set<string>, los: () => number = Math.random, ile = KART_W_PACZCE): Paczka {
  const paczka: Paczka = { karty: [], duble: [], dublony: 0 };
  const juz = new Set(mam);
  for (let i = 0; i < Math.max(1, ile); i++) {
    const k = p.cards[Math.floor(los() * p.cards.length)];
    if (!k) continue;
    const r = wylosujOdbicie(los);
    const karta = doKarty(k, r, p.dzien);
    if (!karta) continue;
    if (juz.has(karta.id)) {
      const dublony = DUBEL_NA_DUBLONY[r];
      paczka.duble.push({ karta, dublony });
      paczka.dublony += dublony;
      continue;
    }
    juz.add(karta.id);
    paczka.karty.push(karta);
  }
  return paczka;
}
