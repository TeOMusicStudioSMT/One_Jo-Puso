/**
 * 🎒 Talia gracza — co nosi na pokładzie i co to zmienia na morzu.
 *
 * ⚠️ STATEK NIE MA SWOICH LICZB POZA BAZOWYMI. Prędkość i zasięg to BAZA + suma kart na pokładzie.
 * Dzięki temu nie ma dwóch miejsc, w których mieszka „ile widzę" — jest jedno, i to karty je zmieniają.
 *
 * Miejsce na pokładzie jest ograniczone (mały statek = jedna karta załogi). Karty zdobyte, ale
 * niezaładowane, leżą w plecaku i nic nie robią — to jest wybór gracza, nie kara.
 */
import type { Karta, NaMorzu } from './model.ts';

export interface StanTalii {
  /** Wszystko, co gracz zdobył. */
  plecak: Karta[];
  /** Co jest na pokładzie i działa. */
  pokład: Karta[];
  miejscZalogi: number;
}

export interface Talia {
  stan: StanTalii;
  dodaj(k: Karta): void;
  zaladuj(id: string): boolean;
  zdejmij(id: string): boolean;
  /** Karta odchodzi z talii na dobre (przegrana stawka przy stole). Zwraca tę, która odeszła. */
  usun(id: string): Karta | null;
  /** Suma wszystkich `naMorzu` z pokładu. */
  bonusy(): Required<NaMorzu>;
  zaloga(): Karta[];
}

const ZERO: Required<NaMorzu> = { promienOdkrycia: 0, predkosc: 0, miejsceZalogi: 0, zasiegOwocu: 0 };

export function utworzTalie(start: Karta[], miejscZalogiBazowo = 1): Talia {
  const stan: StanTalii = { plecak: [...start], pokład: [], miejscZalogi: miejscZalogiBazowo };

  const bonusy = (): Required<NaMorzu> => {
    const b = { ...ZERO };
    for (const k of stan.pokład) {
      const m = k.naMorzu ?? {};
      b.promienOdkrycia += m.promienOdkrycia ?? 0;
      b.predkosc += m.predkosc ?? 0;
      b.miejsceZalogi += m.miejsceZalogi ?? 0;
      b.zasiegOwocu += m.zasiegOwocu ?? 0;
    }
    return b;
  };

  const zaloga = () => stan.pokład.filter((k) => k.rodzaj === 'postac');

  return {
    stan,
    bonusy,
    zaloga,
    dodaj(k) {
      if (stan.plecak.some((x) => x.id === k.id) || stan.pokład.some((x) => x.id === k.id)) return;
      stan.plecak.push(k);
    },
    zaladuj(id) {
      const i = stan.plecak.findIndex((x) => x.id === id);
      if (i < 0) return false;
      const k = stan.plecak[i];
      // ⚓ Miejsce dla ZAŁOGI jest ograniczone; rzeczy (ekwipunek, mapy, skarby) nie zajmują koi.
      if (k.rodzaj === 'postac' && zaloga().length >= stan.miejscZalogi + bonusy().miejsceZalogi) return false;
      stan.plecak.splice(i, 1);
      // ⚠️ JEDEN KADŁUB NARAZ. Zmierzone na ekranie: z dwiema kartami statku gra płynęła pierwszą
      // z brzegu (małą łodzią), licząc bonusy obu — nowy statek wyglądał na zepsutą kartę.
      // Stary kadłub wraca do plecaka, zamiast znikać: to wymiana, nie utrata.
      if (k.rodzaj === 'statek') {
        for (let j = stan.pokład.length - 1; j >= 0; j--) {
          if (stan.pokład[j].rodzaj !== 'statek') continue;
          stan.plecak.push(stan.pokład[j]);
          stan.pokład.splice(j, 1);
        }
      }
      stan.pokład.push(k);
      return true;
    },
    zdejmij(id) {
      const i = stan.pokład.findIndex((x) => x.id === id);
      if (i < 0) return false;
      stan.plecak.push(stan.pokład[i]);
      stan.pokład.splice(i, 1);
      return true;
    },
    usun(id) {
      // ⚠️ Przegrana przy stole zabiera kartę NAPRAWDĘ — z pokładu i z plecaka. Stawka, która wraca
      // po cichu do plecaka, nie jest stawką i nikt nigdy niczym nie ryzykuje.
      for (const gdzie of [stan.pokład, stan.plecak]) {
        const i = gdzie.findIndex((x) => x.id === id);
        if (i >= 0) return gdzie.splice(i, 1)[0];
      }
      return null;
    },
  };
}
