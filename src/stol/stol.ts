/**
 * 🃏 Stół karciany — zasady, które da się wygrać I przegrać.
 *
 * ⚠️ JEDNE ZASADY DLA OBU STRON. Bot nie jest innym trybem gry: siada do TEGO SAMEGO stołu i jest
 * rozstrzygany tą samą funkcją, co człowiek. Gdyby miał własną ścieżkę, gra rozjechałaby się na dwie
 * i nikt nigdy nie wiedziałby, czy przegrał z przeciwnikiem, czy z wyjątkiem w kodzie.
 *
 * ⚠️ TU NIE MA LOSOWANIA SIŁY. Wynik rundy wychodzi z kart: `przyStole.sila` plus przewaga żywiołu.
 * Los decyduje tylko o tym, czym bot gra, gdy wszystko ma równe — i mówi o tym wprost.
 *
 * 🤫 CISZA NIE WYGRYWA I NIE PRZEGRYWA. Żywioł Owocu nie bije — sprawia, że runda przestaje istnieć.
 * To ta sama zasada, co Aksamitne Wspomnienie na morzu: starcie się nie kończy zwycięstwem,
 * tylko przestaje być starciem. Nie zdejmuj tego bez decyzji Suwerena.
 */
import { RZADKOSCI, type Karta } from '../karty/model.ts';

export type Zywiol = 'woda' | 'ogien' | 'powietrze' | 'ziemia' | 'cisza';

/** Co nad czym ma przewagę. Koło czterech żywiołów; cisza stoi poza kołem. */
export const PRZEWAGA: Record<Zywiol, Zywiol | null> = {
  woda: 'ogien',
  ogien: 'powietrze',
  powietrze: 'ziemia',
  ziemia: 'woda',
  cisza: null,
};

export const PREMIA_PRZEWAGI = 2;
/** Ile kart każda strona kładzie na stół w jednym starciu. */
export const RUND = 3;

/**
 * 🂠 Ile kart bierze się DO RĘKI. Reszta grywalnych kart leży na STOSIE (Składnica) i czeka,
 * aż któraś karta każe dobrać.
 *
 * ⚠️ BEZ TEGO DOBIERANIE NIE ZNACZY NIC. Gracz siadał do stołu z całą swoją kolekcją naraz —
 * „dobierasz 1 kartę" było wtedy napisem bez treści. Ręka większa niż liczba rund o jedną:
 * wybór jest w KAŻDEJ rundzie, a dobrana karta ten wybór poszerza.
 *
 * Do ręki idzie POKŁAD, a potem plecak — to, co masz pod ręką. Kolejność ustawia gracz w panelu talii.
 */
export const RECE = RUND + 1;

/**
 * 🤫 Efekty, przez które runda PRZESTAJE ISTNIEĆ — niezależnie od żywiołu karty.
 * Rejestr efektów mieszka w `pakiet.ts`, ale WYKONUJE się tutaj: to jedno miejsce, w którym
 * „Złota Pauza" przestaje być napisem. Taką ciszę `strip_special_effect` potrafi zdjąć —
 * w odróżnieniu od ciszy z ŻYWIOŁU karty, której nie zdejmuje nic.
 */
export const ANULUJA_RUNDE = new Set(['cancel_round', 'cancel_round_light_1', 'clear_anal_shiza']);

export type Strona = 'gracz' | 'przeciwnik';
export type WynikRundy = Strona | 'cisza';

export interface Zagranie {
  karta: Karta;
  /** Siła po doliczeniu przewagi — dokładnie ta, którą sędzia porównał. */
  sila: number;
  przewaga: boolean;
}

export interface Runda {
  nr: number;
  gracz: Zagranie;
  przeciwnik: Zagranie;
  wynik: WynikRundy;
  powod: string;
}

/**
 * Czy tą kartą da się w ogóle zagrać przy stole.
 *
 * ⚠️ SIŁA 0 TO NIE „NIC". Zmierzone na ekranie: Aksamitne Wspomnienie — karta, przez którą runda
 * przestaje istnieć — ma siłę 0 w KAŻDYM odbiciu i stary warunek (`sila > 0`) wyrzucał ją z ręki.
 * Serce tej gry było nie do zagrania. Karta z siłą 0 wchodzi do ręki, jeśli jest ciszą albo nosi
 * efekt: wtedy nie bije, ale ROBI coś. Pusta zera dalej nie ma po co siadać do stołu.
 */
export function doStolu(k: Karta): boolean {
  const sila = k.przyStole?.sila;
  if (typeof sila !== 'number') return false;
  return sila > 0 || k.przyStole?.zywiol === 'cisza' || !!k.efekt;
}

const zywiol = (k: Karta): Zywiol | null => (k.przyStole?.zywiol as Zywiol | undefined) ?? null;

/**
 * Rozstrzyga JEDNO starcie dwóch kart. Czysta funkcja: te same karty zawsze dają ten sam wynik,
 * więc da się ją sprawdzić testem, a gracz może przeliczyć ją na palcach.
 *
 * `premiaA` / `premiaB` to siła doklejona PRZED starciem (Bigos Jadziuni, Promień Sojuszu) — stan
 * spotkania trzyma stół, a ta funkcja dalej niczego nie pamięta.
 *
 * ⚠️ CISZY NIE DA SIĘ ZDJĄĆ. `strip_special_effect` zabiera efekt, ale nie żywioł: Złota Pauza
 * działa przez to, CZYM karta jest, a nie przez to, co robi.
 *
 * ⚠️ ODDAJE TEŻ `efekty` — kody, które PO ZDJĘCIU zostały w mocy. To nie jest ozdoba: stół pyta
 * o nie, zanim wykona cokolwiek poza samym starciem. Zmierzone na ekranie: zdjęty efekt dalej
 * wynosił premię na wyspę, więc karta obiecująca „zdejmuję efekt" kłamała o połowie swojej roboty.
 */
export function starcie(a: Karta, b: Karta, premiaA = 0, premiaB = 0): { wynik: WynikRundy; gracz: Zagranie; przeciwnik: Zagranie; powod: string; efekty: { gracz: string | null; przeciwnik: string | null } } {
  const za = zywiol(a);
  const zb = zywiol(b);
  // efekty, które działają NA TO starcie — zdjęty efekt nie zdejmuje już nic po drugiej stronie
  const efektA = a.efekt ?? null;
  const efektB = b.efekt ?? null;
  const zdejmijEfektA = efektB === 'strip_special_effect';
  const zdejmijEfektB = efektA === 'strip_special_effect';
  const mojA = zdejmijEfektA ? null : efektA;
  const mojB = zdejmijEfektB ? null : efektB;
  const zdejmijZywiolA = mojB === 'strip_element_bonus';
  const zdejmijZywiolB = mojA === 'strip_element_bonus';
  // 🌉 Most Wiesia: karta liczy się jako żywioł, który bije to, co leży naprzeciwko
  const dowolnyA = mojA === 'any_element' && !!zb && zb !== 'cisza';
  const dowolnyB = mojB === 'any_element' && !!za && za !== 'cisza';
  const przewagaA = !zdejmijZywiolA && (dowolnyA || (!!za && PRZEWAGA[za] === zb));
  const przewagaB = !zdejmijZywiolB && (dowolnyB || (!!zb && PRZEWAGA[zb] === za));
  const sa = (a.przyStole?.sila ?? 0) + premiaA + (przewagaA ? PREMIA_PRZEWAGI : 0);
  const sb = (b.przyStole?.sila ?? 0) + premiaB + (przewagaB ? PREMIA_PRZEWAGI : 0);
  const gracz: Zagranie = { karta: a, sila: sa, przewaga: przewagaA };
  const przeciwnik: Zagranie = { karta: b, sila: sb, przewaga: przewagaB };

  /**
   * 🌊 Odejmowanie Oddi odziera z iluzji TAKŻE poza starciem: efekt, który przy nim nie zadziałał,
   * nie ma prawa wynieść premii na wyspę. Dwa Odejmowania naprzeciwko siebie się NIE znoszą —
   * każde robi swoje, bo karta, która przestaje być sobą wobec własnego odbicia, jest zepsuta.
   */
  const przezOddi = (moj: string | null, jego: string | null) =>
    jego === 'pure_power_and_draw' && moj !== 'pure_power_and_draw' ? null : moj;
  const efekty = { gracz: przezOddi(mojA, mojB), przeciwnik: przezOddi(mojB, mojA) };

  // 🤫 Cisza po którejkolwiek stronie = runda przestaje istnieć. Nie liczymy sił, bo nie ma czego liczyć.
  if (za === 'cisza' || zb === 'cisza') {
    return { wynik: 'cisza', gracz, przeciwnik, efekty, powod: 'cisza — to starcie przestało istnieć' };
  }
  // 🌊 Odejmowanie Oddi · 0.00G: odziera z iluzji. Zostaje SAMA SIŁA BAZOWA — żadnych żywiołów,
  // żadnych premii z ręki, żadnych efektów po obu stronach. Ciszy z żywiołu to nie dotyka: ta
  // została rozstrzygnięta wyżej, bo cisza nie jest iluzją, tylko tym, CZYM karta jest.
  if (mojA === 'pure_power_and_draw' || mojB === 'pure_power_and_draw') {
    const goleA = a.przyStole?.sila ?? 0;
    const goleB = b.przyStole?.sila ?? 0;
    const goly = { gracz: { karta: a, sila: goleA, przewaga: false }, przeciwnik: { karta: b, sila: goleB, przewaga: false } };
    if (goleA === goleB) return { wynik: 'cisza', ...goly, efekty, powod: `sama siła, równo (${goleA})` };
    return { wynik: goleA > goleB ? 'gracz' : 'przeciwnik', ...goly, efekty, powod: `sama siła: ${goleA} do ${goleB} — bez żywiołów i efektów` };
  }
  // ⏸️ Złota Pauza z EFEKTU: karta nie musi być ciszą, żeby ciszę zrobić. Tę da się zdjąć.
  if ((mojA && ANULUJA_RUNDE.has(mojA)) || (mojB && ANULUJA_RUNDE.has(mojB))) {
    return { wynik: 'cisza', gracz, przeciwnik, efekty, powod: 'Złota Pauza — runda przestała istnieć' };
  }
  if (sa === sb) return { wynik: 'cisza', gracz, przeciwnik, efekty, powod: `równo (${sa}) — nikt nie bierze` };
  const wynik: Strona = sa > sb ? 'gracz' : 'przeciwnik';
  const premia = (wynik === 'gracz' ? przewagaA : przewagaB) ? ` (przewaga żywiołu +${PREMIA_PRZEWAGI})` : '';
  return { wynik, gracz, przeciwnik, efekty, powod: `${sa} do ${sb}${premia}` };
}

/**
 * Co stół WYNOSI poza stół. Karta zagrana przy stole potrafi zmienić mgłę, kości albo sakiewkę —
 * ale nie stąd. Stół tylko liczy, a `main.ts` wykonuje, gdy spotkanie się kończy.
 */
export interface Premie {
  dublony: number;
  /** +1 do rzutu kością na najbliższej planszy wyspy, ile razy. */
  rzutKostka: number;
  /** Ile kafelków mgły odkryć wokół statku. */
  mgla: number;
  /** Ile razy odsłonić najbliższą nieodkrytą wyspę. */
  sekretWyspy: number;
  /** Dodatkowe rzuty na najbliższej wizycie na wyspie. */
  dodatkowyRuch: number;
  /** Czy najbliższy Targ ma dać podwójny zysk (bierzesz towar i zostawiasz sobie kartę). */
  podwojnyTarg: number;
  /**
   * ⚪ ŚWIATŁO — to, co zostaje po rundzie, która przestała istnieć. Nie bije i nie kupuje:
   * ucisza sztorm na wyspie. Jedyna waluta w tej grze, której nie zdobywa się wygrywaniem.
   */
  swiatlo: number;
  /** Ile razy można uciszyć sztorm BEZ Światła (Aksamitne Wspomnienie · HArCNe). */
  uciszenieSztormu: number;
  /** Przez ile tur na planszy sztorm nie cofa pionka (Kotwica Obecności · Aether). */
  bezCofania: number;
  /** Ile razy sztorm nie zabiera dublonów i nie łamie kart (Kotwica Obecności · HArCNe). */
  ignorujUjemne: number;
  /** Ile razy kara ze sztormu zamienia się w premię do siły (Kociołek Jadziuni · HArCNe). */
  ujemneNaPremie: number;
  /** Ile połamanych kart naprawić od razu (Iskra Flash Boba · 0.00G). */
  naprawa: number;
  /** Ile dodatkowych kart z puli dnia za POKOJOWE spotkanie (Promień Sojuszu · 0.00G). */
  dodatkowaKarta: number;
  /**
   * 🕊️ Rozbrojenie CAŁEGO spotkania (Aksamitne Wspomnienie · 0.00G). Załoga przestaje być obca
   * załogą: gaśnie na morzu tak samo, jak po Owocu.
   */
  rozbrojenie: number;
  /** 🗺️ Ile fragmentów mapy Jo-Puso dołożyć. */
  fragmentMapy: number;
  /** ⚓ Ile razy zacumować bez opłaty. */
  darmoweCumowanie: number;
  /** ⚓ Ile razy przeskoczyć na wybrany Port na pierścieniu. */
  skokDoPortu: number;
  /** 🧭 Ile razy zawrócić ruch po pierścieniu. */
  wyborKierunku: number;
  /** 🌀 Ile razy przejść Kwantowym Tunelem między dwiema odkrytymi wyspami. */
  tunel: number;
}

export interface StanStolu {
  rundy: Runda[];
  rekaGracza: Karta[];
  rekaPrzeciwnika: Karta[];
  /** Karty już położone — bot pamięta tylko to, co zobaczył, nie zagląda w rękę gracza. */
  zagraneGracza: Karta[];
  zagranePrzeciwnika: Karta[];
  koniec: boolean;
  zwyciezca: WynikRundy | null;
  /** +1 do każdej kolejnej karty gracza (Bigos 0.00G) i do najbliższej (Promień Sojuszu). */
  premiaReki: number;
  premiaNastepnej: number;
  /** Karta przeciwnika podejrzana Lunetą Belli — widać ją, zanim się zagra. */
  podejrzana: Karta | null;
  /** 🂠 Składnica: grywalne karty, które nie weszły do ręki. Stąd się dobiera. */
  stos: Karta[];
  /** Co w tej rundzie dobrano — albo dlaczego nic. Karta, która milczy, wygląda na zepsutą. */
  dobrane: string[];
  /**
   * 🚫 Co przeciwnik ZDJĄŁ graczowi w tej rundzie. Osobny kanał od `dobrane`, bo to jest strata,
   * nie zysk — a strata przemilczana wygląda jak zepsuta karta.
   */
  zdjete: string[];
  /** Do trzech kart przeciwnika odsłoniętych Lunetą · 0.00G. */
  podejrzane3: Karta[];
  /** Ile razy można jeszcze wymienić kartę z ręki na wierzch Składnicy. */
  doWymiany: number;
}

export interface Stol {
  stan(): StanStolu;
  /** Kładzie kartę gracza, bot odpowiada swoją. Zwraca rundę albo powód odmowy. */
  zagraj(id: string): { runda: Runda } | { odmowa: string };
  /**
   * 🔄 Wymienia kartę z ręki na wierzch Składnicy (Luneta Belli · 0.00G).
   * Wymieniona idzie na SPÓD stosu — nie wraca do ręki tym samym ruchem.
   */
  wymien(id: string): { oddana: Karta; wzieta: Karta } | { odmowa: string };
  /** Karta, którą zwycięzca zabiera ze stołu przegranego (null = nikt nic nie bierze). */
  stawka(): { od: Strona; karta: Karta } | null;
  punkty(): { gracz: number; przeciwnik: number; cisza: number };
  /** Co ten stół wyniósł poza stół — do wykonania przez grę. */
  premie(): Premie;
}

/**
 * Ile warta jest KARTA Z EFEKTEM w ręce obcej załogi — liczone z tego, co bot WIDZIAŁ, nigdy z tego,
 * czego widzieć nie może.
 *
 * ⚠️ Bez tego karta z efektem leżałaby w ręce bota do końca stołu, bo ocena patrzyła tylko na siłę:
 * Hak Bosmana (siła 3) nigdy nie wyszedłby przed Latarenką (siła 4) i „obce załogi mają efekty"
 * byłoby napisem.
 *
 * ⚠️ `cancel_round` jest wart TYLE SAMO co nic — i tak zostaje. Złota Pauza opłaca się wtedy, gdy
 * się przegrywa, a tego bot z samych zagranych kart gracza nie wyczyta. Zgadywanie udawałoby wiedzę.
 */
function wartoscEfektu(k: Karta, widzianeGracza: Karta[]): number {
  switch (k.efekt) {
    // zdejmowanie efektu ma sens tylko wtedy, gdy gracz POKAZAŁ, że gra efektami
    case 'strip_special_effect': return widzianeGracza.some((x) => x.efekt) ? PREMIA_PRZEWAGI : 0;
    // ta karta i tak bije to, co leży naprzeciwko — ocena po samym żywiole dawała jej zero
    case 'any_element': return PREMIA_PRZEWAGI;
    // odebrana przewaga jest warta mniej niż własna, bo nie dokłada siły, tylko odejmuje cudzą
    case 'strip_element_bonus': return 1;
    default: return 0;
  }
}

/**
 * Bot gra JAWNĄ strategią, nie losem: najmocniejsza karta, a gdy ma przewagę żywiołu nad czymś,
 * co gracz już pokazał — ta z przewagą. Do tego doliczą się efekty, które naprawdę coś dają przeciw
 * TEMU graczowi. Remis rozstrzyga `los`, żeby dwa takie same stoły nie wyglądały identycznie.
 * Strategia jest tu, nie w UI: tak samo oceni ją test, jak gracz przy stole.
 */
export function wybierzBot(reka: Karta[], widzianeGracza: Karta[], los: () => number = Math.random): Karta | null {
  const grywalne = reka.filter(doStolu);
  if (!grywalne.length) return null;
  const zywiolyGracza = widzianeGracza.map(zywiol).filter(Boolean) as Zywiol[];
  const ocena = (k: Karta) => {
    const z = zywiol(k);
    const bije = z && zywiolyGracza.filter((g) => PRZEWAGA[z] === g).length;
    return (k.przyStole?.sila ?? 0) + (bije ? PREMIA_PRZEWAGI : 0) + wartoscEfektu(k, widzianeGracza);
  };
  const najlepsza = Math.max(...grywalne.map(ocena));
  const rowne = grywalne.filter((k) => ocena(k) === najlepsza);
  return rowne[Math.min(rowne.length - 1, Math.floor(los() * rowne.length))];
}

/**
 * `zWyspy` to premia, którą gracz przyniósł Z WYSPY do stołu — dziś jedna: kara ze sztormu
 * zamieniona w siłę (`negative_to_bonus_2`). Droga działa w dwie strony: stół wynosi premie na
 * wyspę, wyspa odnosi je do stołu.
 */
export function utworzStol(rekaGracza: Karta[], rekaPrzeciwnika: Karta[], los: () => number = Math.random, zWyspy: { silaNastepnej?: number } = {}): Stol {
  // 🂠 Do ręki wchodzi RECE pierwszych grywalnych kart (pokład, potem plecak), reszta na Składnicę.
  const grywalne = rekaGracza.filter(doStolu);
  const stan: StanStolu = {
    rundy: [],
    rekaGracza: grywalne.slice(0, RECE),
    rekaPrzeciwnika: rekaPrzeciwnika.filter(doStolu),
    zagraneGracza: [],
    zagranePrzeciwnika: [],
    koniec: false,
    zwyciezca: null,
    premiaReki: 0,
    premiaNastepnej: Math.max(0, zWyspy.silaNastepnej ?? 0),
    podejrzana: null,
    stos: grywalne.slice(RECE),
    dobrane: [],
    zdjete: [],
    podejrzane3: [],
    doWymiany: 0,
  };

  const premie: Premie = {
    dublony: 0, rzutKostka: 0, mgla: 0, sekretWyspy: 0, dodatkowyRuch: 0, podwojnyTarg: 0,
    swiatlo: 0, uciszenieSztormu: 0, bezCofania: 0, ignorujUjemne: 0, ujemneNaPremie: 0, naprawa: 0,
    dodatkowaKarta: 0, rozbrojenie: 0, fragmentMapy: 0, darmoweCumowanie: 0, skokDoPortu: 0,
    wyborKierunku: 0, tunel: 0,
  };
  /** Ile kart czeka na POKOJOWY koniec stołu — liczymy przy zamknięciu, bo wtedy znamy wynik. */
  let czekaNaPokoj = 0;
  /**
   * 🕊️ Czy spotkanie zostało ROZBROJONE. Wtedy stół kończy się w tej chwili i kończy się POKOJEM —
   * nawet jeśli prowadziłeś. To jest cena: rozbrojenie nie jest wygraną, więc nie ma stawki.
   */
  let rozbrojone = false;

  /**
   * Dobiera ze Składnicy. Mówi wprost, ile wzięła i kiedy nie miała skąd — karta, która milczy,
   * wygląda na zepsutą, a pusty stos to normalny stan gry, nie błąd.
   */
  function dobierz(ile: number, powod: string): number {
    let wziete = 0;
    while (wziete < ile && stan.stos.length) {
      stan.rekaGracza.push(stan.stos.shift() as Karta);
      wziete += 1;
    }
    stan.dobrane.push(wziete
      ? `${powod}: +${wziete} ze Składnicy (${stan.stos.length} zostało)`
      : `${powod}: Składnica pusta — nie ma czego dobrać`);
    return wziete;
  }

  /**
   * Co karta gracza zmienia POZA samym porównaniem sił. Czytamy kod efektu, nigdy nazwę karty —
   * dzięki temu jutrzejsza paczka stada działa bez dotykania tego pliku.
   *
   * ⚠️ DOSTAJE KOD PO ZDJĘCIU, nie `karta.efekt`. Inaczej karta zdjęta przy starciu i tak wynosiła
   * premię na wyspę — a wtedy „zdejmuję efekt" było prawdą tylko w połowie, i to w tej połowie,
   * której gracz nie widzi.
   */
  function poZagraniu(efekt: string | null, wynik: WynikRundy) {
    switch (efekt) {
      case 'hand_plus_1': stan.premiaReki += 1; break;
      case 'next_card_plus_1': stan.premiaNastepnej += 1; break;
      case 'peek_enemy_card': stan.podejrzana = stan.rekaPrzeciwnika[0] ?? null; break;
      case 'dice_bonus_1': premie.rzutKostka += 1; break;
      case 'extra_move': premie.dodatkowyRuch += 1; break;
      case 'double_market_gain': premie.podwojnyTarg += 1; break;
      case 'reveal_fog_1': premie.mgla = Math.max(premie.mgla, 1); break;
      case 'reveal_island_secret': premie.sekretWyspy += 1; break;
      case 'dice_bonus_1_and_fog_2': premie.rzutKostka += 1; premie.mgla = Math.max(premie.mgla, 2); break;
      // te dwa płacą TYLKO za swój wynik — inaczej karta dawałaby nagrodę za cudzą rundę
      case 'dublony_20_on_silence': if (wynik === 'cisza') premie.dublony += 20; break;
      // 🌊 „Dobierasz 1 zasób ze Składnicy" — odkąd Składnica istnieje, karta dobiera NAPRAWDĘ.
      // Pusty stos płaci złotem, zamiast nie dać nic.
      case 'draw_resource_on_win':
        if (wynik === 'gracz' && !dobierz(1, 'ze Składnicy za wygraną')) premie.dublony += 25;
        break;
      case 'reveal_fog_2_on_win': if (wynik === 'gracz') premie.mgla = Math.max(premie.mgla, 2); break;
      // 🌪️⚪ FALA 2 — Sztorm i Światło.
      // ⚠️ Światło rodzi się tylko z CISZY. Punkt za rundę, którą się wygrało, byłby nagrodą za
      // przemoc — a Światło jest dokładnie tym, co zostaje, kiedy starcie przestaje być starciem.
      // Obce załogi też dostają swój punkt (tak mówi Rada), ale nie mają go jeszcze gdzie liczyć.
      case 'cancel_round_light_1': if (wynik === 'cisza') premie.swiatlo += 1; break;
      case 'clear_anal_shiza': if (wynik === 'cisza') premie.uciszenieSztormu += 1; break;
      case 'no_backtrack_1_turn': if (wynik === 'gracz') premie.bezCofania += 1; break;
      // 🂠 FALA 3 — talia i dobieranie.
      case 'refresh_discarded_1': {
        // ⚠️ Karta nie wskrzesza SAMA SIEBIE: bierzemy ostatnią INNĄ zagraną. Inaczej Kociołek
        // wracałby na rękę w kółko i jedna karta rozgrywałaby cały stół.
        const i = stan.zagraneGracza.length - 2;
        if (i >= 0) {
          const wraca = stan.zagraneGracza.splice(i, 1)[0];
          stan.rekaGracza.push(wraca);
          stan.dobrane.push(`z odrzuconych wraca: ${wraca.nazwa}`);
        } else stan.dobrane.push('nic jeszcze nie leży w odrzuconych — nie ma co wracać');
        break;
      }
      case 'equalize_hand': {
        // ⚠️ To karta DOGANIAJĄCEGO. Gdy masz tyle samo kart, nie robi nic — i mówi to wprost,
        // zamiast udawać, że coś dała.
        const brak = stan.rekaPrzeciwnika.length - stan.rekaGracza.length;
        if (brak > 0) dobierz(brak, 'równowaga');
        else stan.dobrane.push('masz tyle samo kart co przeciwnik — nie ma czego równoważyć');
        break;
      }
      case 'pure_power_and_draw': dobierz(1, 'czysta siła'); break;
      case 'see_3_and_swap':
        stan.podejrzane3 = stan.rekaPrzeciwnika.slice(0, 3);
        stan.doWymiany += 1;
        break;
      case 'extra_card_on_peace': czekaNaPokoj += 1; break;
      case 'ignore_negative_fields': premie.ignorujUjemne += 1; break;
      case 'negative_to_bonus_2': premie.ujemneNaPremie += 1; break;
      case 'repair_and_extra_move': premie.naprawa += 1; premie.dodatkowyRuch += 1; break;
      // 🗺️⚓🧭🌀 FALA 4 — mapa, cumowanie, pierścień i tunel.
      case 'free_mooring': premie.darmoweCumowanie += 1; break;
      case 'jump_to_port': premie.skokDoPortu += 1; break;
      case 'choose_board_direction': premie.wyborKierunku += 1; break;
      case 'quantum_tunnel': premie.tunel += 1; break;
      // 🕊️ Aksamitne Wspomnienie · 0.00G robi trzy rzeczy naraz i WSZYSTKIE są prawdziwe:
      // spotkanie przestaje być spotkaniem, otwiera się handel (Targ bez oddawania karty)
      // i dochodzi fragment mapy Jo-Puso. Płaci za to pokój: stawki ze stołu nie bierze nikt.
      case 'peaceful_trade_and_map_piece':
        if (wynik === 'cisza') {
          rozbrojone = true;
          premie.rozbrojenie += 1;
          premie.fragmentMapy += 1;
          premie.podwojnyTarg += 1;
        }
        break;
      default: break;
    }
  }

  const punkty = () => {
    let gracz = 0, przeciwnik = 0, cisza = 0;
    for (const r of stan.rundy) {
      if (r.wynik === 'gracz') gracz += 1;
      else if (r.wynik === 'przeciwnik') przeciwnik += 1;
      else cisza += 1;
    }
    return { gracz, przeciwnik, cisza };
  };

  function domknij() {
    // Stół kończy się po RUND rundach ALBO gdy którejkolwiek stronie skończyły się karty do gry.
    // Ręce są już przefiltrowane przez `doStolu`, więc pusta ręka znaczy dokładnie „nie ma czym grać".
    const brakKart = !stan.rekaGracza.length || !stan.rekaPrzeciwnika.length;
    if (!rozbrojone && stan.rundy.length < RUND && !brakKart) return;
    stan.koniec = true;
    const p = punkty();
    // 🕊️ Rozbrojone spotkanie kończy się POKOJEM, choćbyś prowadził 2:0. Inaczej karta byłaby
    // skrótem do wygranej, a ona jest wyjściem z walki — i dlatego nikt nie bierze stawki.
    stan.zwyciezca = rozbrojone ? 'cisza' : p.gracz === p.przeciwnik ? 'cisza' : p.gracz > p.przeciwnik ? 'gracz' : 'przeciwnik';
    // ✨ Promień Sojuszu płaci za POKÓJ, więc liczy się dopiero tu, gdy wiadomo, czym stół się skończył.
    if (stan.zwyciezca === 'cisza') premie.dodatkowaKarta += czekaNaPokoj;
  }

  return {
    stan: () => stan,
    punkty,
    premie: () => ({ ...premie }),
    zagraj(id) {
      if (stan.koniec) return { odmowa: 'Stół zamknięty.' };
      const i = stan.rekaGracza.findIndex((k) => k.id === id);
      if (i < 0) return { odmowa: 'Nie masz takiej karty w ręce.' };
      const moja = stan.rekaGracza[i];
      const jego = wybierzBot(stan.rekaPrzeciwnika, stan.zagraneGracza, los);
      // ⚠️ Przeciwnik bez kart do gry nie przegrywa po cichu — stół po prostu się nie odbywa.
      if (!jego) return { odmowa: 'Przeciwnik nie ma czym grać — nie ma stołu.' };
      stan.rekaGracza.splice(i, 1);
      stan.rekaPrzeciwnika.splice(stan.rekaPrzeciwnika.indexOf(jego), 1);
      stan.zagraneGracza.push(moja);
      stan.zagranePrzeciwnika.push(jego);
      // premia z poprzednich rund doklejana PRZED starciem; „następna karta" zużywa się tu i teraz
      const premiaTejKarty = stan.premiaReki + stan.premiaNastepnej;
      stan.premiaNastepnej = 0;
      // ⚠️ To, co pokazała Luneta, gaśnie w chwili zagrania — podgląd dotyczy JEDNEJ decyzji.
      stan.podejrzana = null;
      stan.podejrzane3 = [];
      stan.dobrane = [];
      stan.zdjete = [];
      const s = starcie(moja, jego, premiaTejKarty);
      // 🚫 Zdjęty efekt mówi o sobie. Gracz ma prawo wiedzieć, że karta nic nie wyniosła — i czyja
      // to sprawka. (Efektów przeciwnika gra nadal nie wykonuje: bot nie zbiera premii na wyspę.)
      if (moja.efekt && s.efekty.gracz !== moja.efekt) {
        stan.zdjete.push(`${jego.nazwa}: efekt Twojej karty zdjęty — ${moja.nazwa} nie wynosi nic poza stół.`);
      }
      const runda: Runda = { nr: stan.rundy.length + 1, gracz: s.gracz, przeciwnik: s.przeciwnik, wynik: s.wynik, powod: s.powod };
      stan.rundy.push(runda);
      poZagraniu(s.efekty.gracz, runda.wynik);
      domknij();
      return { runda };
    },
    wymien(id) {
      if (stan.koniec) return { odmowa: 'Stół zamknięty.' };
      if (stan.doWymiany <= 0) return { odmowa: 'Nie masz czym wymieniać.' };
      if (!stan.stos.length) return { odmowa: 'Składnica pusta — nie ma na co wymieniać.' };
      const i = stan.rekaGracza.findIndex((k) => k.id === id);
      if (i < 0) return { odmowa: 'Nie masz takiej karty w ręce.' };
      const oddana = stan.rekaGracza.splice(i, 1)[0];
      const wzieta = stan.stos.shift() as Karta;
      // ⚠️ Oddana idzie na SPÓD. Na wierzch znaczyłoby, że można ją wziąć z powrotem tym samym ruchem.
      stan.stos.push(oddana);
      stan.rekaGracza.push(wzieta);
      stan.doWymiany -= 1;
      stan.dobrane.push(`wymiana: ${oddana.nazwa} → ${wzieta.nazwa}`);
      return { oddana, wzieta };
    },
    stawka() {
      if (!stan.koniec || !stan.zwyciezca || stan.zwyciezca === 'cisza') return null;
      // 🎴 Zwycięzca bierze JEDNĄ kartę z tego, co przegrany POŁOŻYŁ na stół. Reszta ręki zostaje
      // u właściciela: gramy o stawkę, a nie o cudzy plecak.
      const od: Strona = stan.zwyciezca === 'gracz' ? 'przeciwnik' : 'gracz';
      const lezace = od === 'przeciwnik' ? stan.zagranePrzeciwnika : stan.zagraneGracza;
      if (!lezace.length) return null;
      // ⚠️ Porządek wartości bierzemy z RZADKOSCI, nie z własnej listy: dojście nowej rzadkości
      // w jednym miejscu ma zmieniać WSZYSTKO, co ją porównuje.
      const karta = [...lezace].sort((a, b) =>
        (RZADKOSCI.indexOf(b.rzadkosc) - RZADKOSCI.indexOf(a.rzadkosc)) || ((b.przyStole?.sila ?? 0) - (a.przyStole?.sila ?? 0)))[0];
      return { od, karta };
    },
  };
}
