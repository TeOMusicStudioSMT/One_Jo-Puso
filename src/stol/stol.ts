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

/** Karta bez `przyStole` nie ma czym grać przy stole — i tak to mówi, zamiast wchodzić z siłą 0. */
export function doStolu(k: Karta): boolean {
  return typeof k.przyStole?.sila === 'number' && k.przyStole.sila > 0;
}

const zywiol = (k: Karta): Zywiol | null => (k.przyStole?.zywiol as Zywiol | undefined) ?? null;

/**
 * Rozstrzyga JEDNO starcie dwóch kart. Czysta funkcja: te same karty zawsze dają ten sam wynik,
 * więc da się ją sprawdzić testem, a gracz może przeliczyć ją na palcach.
 */
export function starcie(a: Karta, b: Karta): { wynik: WynikRundy; gracz: Zagranie; przeciwnik: Zagranie; powod: string } {
  const za = zywiol(a);
  const zb = zywiol(b);
  const przewagaA = !!za && PRZEWAGA[za] === zb;
  const przewagaB = !!zb && PRZEWAGA[zb] === za;
  const sa = (a.przyStole?.sila ?? 0) + (przewagaA ? PREMIA_PRZEWAGI : 0);
  const sb = (b.przyStole?.sila ?? 0) + (przewagaB ? PREMIA_PRZEWAGI : 0);
  const gracz: Zagranie = { karta: a, sila: sa, przewaga: przewagaA };
  const przeciwnik: Zagranie = { karta: b, sila: sb, przewaga: przewagaB };

  // 🤫 Cisza po którejkolwiek stronie = runda przestaje istnieć. Nie liczymy sił, bo nie ma czego liczyć.
  if (za === 'cisza' || zb === 'cisza') {
    return { wynik: 'cisza', gracz, przeciwnik, powod: 'cisza — to starcie przestało istnieć' };
  }
  if (sa === sb) return { wynik: 'cisza', gracz, przeciwnik, powod: `równo (${sa}) — nikt nie bierze` };
  const wynik: Strona = sa > sb ? 'gracz' : 'przeciwnik';
  const premia = (wynik === 'gracz' ? przewagaA : przewagaB) ? ` (przewaga żywiołu +${PREMIA_PRZEWAGI})` : '';
  return { wynik, gracz, przeciwnik, powod: `${sa} do ${sb}${premia}` };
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
}

export interface Stol {
  stan(): StanStolu;
  /** Kładzie kartę gracza, bot odpowiada swoją. Zwraca rundę albo powód odmowy. */
  zagraj(id: string): { runda: Runda } | { odmowa: string };
  /** Karta, którą zwycięzca zabiera ze stołu przegranego (null = nikt nic nie bierze). */
  stawka(): { od: Strona; karta: Karta } | null;
  punkty(): { gracz: number; przeciwnik: number; cisza: number };
}

/**
 * Bot gra JAWNĄ strategią, nie losem: najmocniejsza karta, a gdy ma przewagę żywiołu nad czymś,
 * co gracz już pokazał — ta z przewagą. Remis rozstrzyga `los`, żeby dwa takie same stoły nie
 * wyglądały identycznie. Strategia jest tu, nie w UI: tak samo oceni ją test, jak gracz przy stole.
 */
export function wybierzBot(reka: Karta[], widzianeGracza: Karta[], los: () => number = Math.random): Karta | null {
  const grywalne = reka.filter(doStolu);
  if (!grywalne.length) return null;
  const zywiolyGracza = widzianeGracza.map(zywiol).filter(Boolean) as Zywiol[];
  const ocena = (k: Karta) => {
    const z = zywiol(k);
    const bije = z && zywiolyGracza.filter((g) => PRZEWAGA[z] === g).length;
    return (k.przyStole?.sila ?? 0) + (bije ? PREMIA_PRZEWAGI : 0);
  };
  const najlepsza = Math.max(...grywalne.map(ocena));
  const rowne = grywalne.filter((k) => ocena(k) === najlepsza);
  return rowne[Math.min(rowne.length - 1, Math.floor(los() * rowne.length))];
}

export function utworzStol(rekaGracza: Karta[], rekaPrzeciwnika: Karta[], los: () => number = Math.random): Stol {
  const stan: StanStolu = {
    rundy: [],
    rekaGracza: rekaGracza.filter(doStolu),
    rekaPrzeciwnika: rekaPrzeciwnika.filter(doStolu),
    zagraneGracza: [],
    zagranePrzeciwnika: [],
    koniec: false,
    zwyciezca: null,
  };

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
    if (stan.rundy.length < RUND && !brakKart) return;
    stan.koniec = true;
    const p = punkty();
    stan.zwyciezca = p.gracz === p.przeciwnik ? 'cisza' : p.gracz > p.przeciwnik ? 'gracz' : 'przeciwnik';
  }

  return {
    stan: () => stan,
    punkty,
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
      const s = starcie(moja, jego);
      const runda: Runda = { nr: stan.rundy.length + 1, gracz: s.gracz, przeciwnik: s.przeciwnik, wynik: s.wynik, powod: s.powod };
      stan.rundy.push(runda);
      domknij();
      return { runda };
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
