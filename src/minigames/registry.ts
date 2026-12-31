/**
 * 🔌 Gniazdo wtykowe mini-gier — żeby każda odkryta wyspa mogła odpalić SWOJĄ grę.
 *
 * Dziś wpięte są: stół karciany, brzeg i plansza wyspy, połów ryb oraz planszówka portowa
 * Światła Portu. Następna ma dojść BEZ dotykania `main.ts` poza rejestracją i wypłatą nagrody.
 *
 * ⚠️ REJESTR NIE WIE NIC O ŚWIECIE. Nie importuje three.js, nie dotyka DOM-u, nie zna statku.
 * Dostaje `MiejsceGry` (gdzie jesteśmy) i oddaje zdanie dla HUD-u. Dzięki temu całe gniazdo da się
 * sprawdzić testem w node — a mini-gra, która chce czegoś więcej, dokłada to do `MiejsceGry`,
 * zamiast sięgać do `main.ts` na skróty.
 *
 * ⚠️ REJESTR NIE TRZYMA STANU, KTÓRY IDZIE DO ZAPISU. Dołożenie mini-gry nie ma prawa unieważnić
 * czyjegoś zapisu — to pierwsza zasada tej gry (`rules.md`).
 *
 * ⚠️ DWA RAZY TEN SAM `id` = ODMOWA, nie ciche nadpisanie. Mini-gra, która po cichu podmienia inną,
 * to najdroższy rodzaj błędu: wszystko działa, tylko nie to, co miało.
 */

/** Gdzie gracz jest w chwili pytania. Rozszerzaj TUTAJ, nie w mini-grach. */
export interface MiejsceGry {
  /** Numer wyspy, przy której stoimy (indeks w liście wysp), albo `null` na otwartym morzu. */
  wyspa: number | null;
  /** Czy ta wyspa jest już odkryta. Na morzu: `false`. */
  odkryta: boolean;
  /** Ziarno wyspy — mini-gra ma być z niego deterministyczna, żeby wyspa była sobą przy każdym przybiciu. */
  ziarno: number | null;
  /** Id obcej załogi w zasięgu stołu albo `null`. */
  zaloga: string | null;
  /** Czy akurat stoi otwarte inne okno — mini-gra nie ma się otwierać nad mini-grą. */
  zajete: boolean;
}

export interface MiniGra {
  /** Małe litery i myślniki: `stol-karciany`, `polow-ryb`. */
  id: string;
  nazwa: string;
  /** Jeden znak do HUD-u. */
  znak: string;
  /** Jedno–dwa zdania: co to jest i po co tam wchodzić. */
  opis: string;
  /**
   * Czy da się ją TERAZ otworzyć w tym miejscu.
   *
   * ⚠️ CZYSTA FUNKCJA. Pytamy o nią przy każdym rysowaniu HUD-u, więc nie wolno jej niczego
   * otwierać, zapisywać ani losować — inaczej HUD zaczyna zmieniać grę przez samo patrzenie.
   */
  dostepna(m: MiejsceGry): boolean;
  /** Otwiera grę. Oddaje zdanie dla HUD-u — także wtedy, gdy odmawia. */
  otworz(m: MiejsceGry): string;
}

export interface Rejestr {
  zarejestruj(g: MiniGra): void;
  ma(id: string): boolean;
  wszystkie(): MiniGra[];
  /** Mini-gry dostępne w tym miejscu — w kolejności rejestracji. */
  dla(m: MiejsceGry): MiniGra[];
  otworz(id: string, m: MiejsceGry): { ok: string } | { odmowa: string };
}

const WZOR_ID = /^[a-z][a-z0-9-]{2,31}$/;

/** Miejsce „nigdzie": otwarte morze bez nikogo w zasięgu. Punkt wyjścia do budowania `MiejsceGry`. */
export const NA_MORZU: MiejsceGry = { wyspa: null, odkryta: false, ziarno: null, zaloga: null, zajete: false };

export function utworzRejestr(): Rejestr {
  const gry = new Map<string, MiniGra>();

  return {
    zarejestruj(g) {
      if (!g || !WZOR_ID.test(String(g.id ?? ''))) throw new Error(`Mini-gra: id małymi literami i myślnikami, 3–32 znaki (dostałem „${g?.id}”).`);
      if (typeof g.dostepna !== 'function' || typeof g.otworz !== 'function') throw new Error(`Mini-gra „${g.id}”: potrzebuje dostepna() i otworz().`);
      if (gry.has(g.id)) throw new Error(`Mini-gra „${g.id}” już jest w gnieździe — dwie o tym samym id to nie jest wybór, tylko pomyłka.`);
      gry.set(g.id, { ...g, nazwa: g.nazwa || g.id, znak: g.znak || '🎲', opis: g.opis ?? '' });
    },
    ma: (id) => gry.has(id),
    wszystkie: () => [...gry.values()],
    dla(m) {
      // ⚠️ Padnięte `dostepna()` nie ma prawa wywrócić HUD-u: ta mini-gra po prostu nie wchodzi
      // na listę. Gra stoi dalej, a błąd idzie do konsoli, zamiast gasić ekran.
      return [...gry.values()].filter((g) => {
        try { return g.dostepna(m) === true; } catch (e) { console.warn(`🔌 mini-gra „${g.id}” nie umiała odpowiedzieć, czy jest dostępna:`, e); return false; }
      });
    },
    otworz(id, m) {
      const g = gry.get(id);
      if (!g) return { odmowa: `Nie ma mini-gry „${id}” w gnieździe.` };
      if (!this.dla(m).some((x) => x.id === id)) return { odmowa: `${g.nazwa}: nie tutaj i nie teraz.` };
      return { ok: g.otworz(m) };
    },
  };
}
