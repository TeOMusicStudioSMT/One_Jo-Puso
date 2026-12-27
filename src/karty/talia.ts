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
  /**
   * 🌪️ Karty POŁAMANE PRZEZ SZTORM. Leżą dalej na pokładzie, ale ich `naMorzu` się nie liczy —
   * dziura w żaglu nie znika, bo płótno zostało na miejscu. Naprawa przywraca liczby.
   */
  uszkodzone: Set<string>;
}

export interface Talia {
  stan: StanTalii;
  dodaj(k: Karta): void;
  zaladuj(id: string): boolean;
  zdejmij(id: string): boolean;
  /** Karta odchodzi z talii na dobre (przegrana stawka przy stole). Zwraca tę, która odeszła. */
  usun(id: string): Karta | null;
  /** Suma wszystkich `naMorzu` z pokładu. Karty uszkodzone NIE liczą się. */
  bonusy(): Required<NaMorzu>;
  zaloga(): Karta[];
  /**
   * 🌪️ Sztorm łamie JEDNĄ kartę na pokładzie — tę najbardziej wystawioną, czyli dającą najwięcej
   * na morzu. Zwraca połamaną kartę albo null, gdy na pokładzie nie ma czego zepsuć.
   */
  uszkodz(id?: string): Karta | null;
  /** Naprawia kartę (bez `id` — pierwszą połamaną). Zwraca naprawioną albo null. */
  napraw(id?: string): Karta | null;
  uszkodzona(id: string): boolean;
  /**
   * 💾 Wkłada talię z zapisu — CAŁĄ, zamiast dokładać do startowej. Dokładanie zostawiłoby
   * w plecaku łódź i lunetę z nowej gry obok tych, które gracz dawno przehandlował.
   */
  wczytaj(z: { poklad: Karta[]; plecak: Karta[]; uszkodzone: string[] }): void;
}

const ZERO: Required<NaMorzu> = { promienOdkrycia: 0, predkosc: 0, miejsceZalogi: 0, zasiegOwocu: 0 };

export function utworzTalie(start: Karta[], miejscZalogiBazowo = 1): Talia {
  const stan: StanTalii = { plecak: [...start], pokład: [], miejscZalogi: miejscZalogiBazowo, uszkodzone: new Set() };

  /** Ile ta karta daje na morzu w ogóle — po tym sztorm poznaje, co jest najbardziej wystawione. */
  const waga = (k: Karta): number => {
    const m = k.naMorzu ?? {};
    return Math.abs(m.promienOdkrycia ?? 0) + Math.abs(m.predkosc ?? 0) + Math.abs(m.miejsceZalogi ?? 0) + Math.abs(m.zasiegOwocu ?? 0);
  };

  const bonusy = (): Required<NaMorzu> => {
    const b = { ...ZERO };
    for (const k of stan.pokład) {
      // ⚠️ Karta uszkodzona leży na pokładzie, ale nie liczy się ani jedną liczbą. Inaczej sztorm
      // byłby tylko napisem: gracz nie czułby go na prędkości i na tym, ile widzi.
      if (stan.uszkodzone.has(k.id)) continue;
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
        if (i >= 0) { stan.uszkodzone.delete(id); return gdzie.splice(i, 1)[0]; }
      }
      return null;
    },
    uszkodzona: (id) => stan.uszkodzone.has(id),
    wczytaj(z) {
      stan.pokład = [...z.poklad];
      stan.plecak = [...z.plecak];
      // ⚠️ Pamiętamy TYLKO połamane karty, które naprawdę są w talii. Nazwa karty, której nie
      // ma, zostałaby w zbiorze na zawsze i psuła liczby, gdyby ta karta kiedyś wróciła.
      const sa = new Set([...stan.pokład, ...stan.plecak].map((k) => k.id));
      stan.uszkodzone = new Set(z.uszkodzone.filter((id) => sa.has(id)));
    },
    uszkodz(id) {
      // 🗝️ W lochu łamie się ta karta, którą zagrałeś, a nie ta, którą wybrałby sztorm
      if (id) { const k = [...stan.pokład, ...stan.plecak].find((x) => x.id === id); if (!k || stan.uszkodzone.has(id)) return null; stan.uszkodzone.add(id); return k; }
      // 🌪️ Sztorm nie wybiera po cichu: bierze kartę, która daje NAJWIĘCEJ na morzu. Dzięki temu
      // da się przewidzieć, co się stanie, i da się to sprawdzić testem.
      const sprawne = stan.pokład.filter((k) => !stan.uszkodzone.has(k.id) && waga(k) > 0);
      if (!sprawne.length) return null;
      const ofiara = sprawne.reduce((a, b) => (waga(b) > waga(a) ? b : a));
      stan.uszkodzone.add(ofiara.id);
      return ofiara;
    },
    napraw(id) {
      // ⚠️ Uszkodzenie zostaje przy KARCIE, nie przy koi: zdjęcie jej do plecaka nic nie naprawia.
      const cel = id ?? [...stan.pokład, ...stan.plecak].find((k) => stan.uszkodzone.has(k.id))?.id;
      if (!cel || !stan.uszkodzone.has(cel)) return null;
      stan.uszkodzone.delete(cel);
      return [...stan.pokład, ...stan.plecak].find((k) => k.id === cel) ?? null;
    },
  };
}
