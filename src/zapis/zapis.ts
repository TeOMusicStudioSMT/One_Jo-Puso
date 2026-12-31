/**
 * 💾 Zapis gry — żeby odświeżenie strony nie było końcem świata.
 *
 * ⚠️ ZAPIS NIE JEST STANEM GRY, TYLKO JEGO ODBICIEM. Gra dalej trzyma prawdę w swoich modułach;
 * tutaj jest jedna płaska struktura, którą da się zserializować, sprawdzić i odrzucić. Gdyby
 * moduły zaczęły czytać z zapisu, zapis stałby się drugim źródłem prawdy — a dwa źródła prawdy
 * to zawsze jedno kłamstwo.
 *
 * ⚠️ ZAPIS Z INNEGO ŚWIATA SIĘ NIE WCZYTUJE. Wyspy i obce załogi leżą tam, gdzie każe ziarno;
 * zapis z innym ziarnem albo innym bokiem siatki postawiłby statek na środku wyspy, która
 * dziś jest gdzie indziej. Lepiej powiedzieć „to zapis z innego świata" niż wczytać bzdurę.
 *
 * ⚠️ NIE ZAPISUJEMY OTWARTYCH OKIEN. Stół, plansza wyspy i paczka giną z odświeżeniem — a załoga,
 * z którą zaczęło się grać, zostaje ograna. Z jedną załogą gra się raz i odświeżenie strony
 * tego nie cofa, bo inaczej byłby to sposób na powtarzanie rozdania do skutku.
 */
import { oczyscAtlas, type WpisAtlasu } from '../minigames/polow/polow.ts';
import type { Karta } from '../karty/model.ts';
import type { PrzygodaZapisu } from '../przygoda/przygoda.ts';

export const KLUCZ = 'one-jo-puso:zapis';
/** Podbijasz, gdy kształt zapisu przestaje pasować. Stary zapis wtedy NIE wchodzi i mówi dlaczego. */
export const WERSJA = 1;

/** Czym musi być ten sam świat, żeby zapis miał sens. */
export interface SwiatZapisu {
  bok: number;
  ziarnoWysp: number;
  ziarnoObcych: number;
}

export interface Zapis {
  wersja: number;
  zapisano: string;
  swiat: SwiatZapisu;
  statek: { x: number; z: number };
  dublony: number;
  swiatlo: number;
  paczki: number;
  czas: number;
  mapa: number;
  tunele: number;
  talia: { poklad: Karta[]; plecak: Karta[]; uszkodzone: string[] };
  /** Mgła jako bity, w base64. 1 = kafelek odkryty. */
  mgla: string;
  odkrytychWysp: number;
  rozbrojonychBylo: number;
  rozbrojone: string[];
  ograne: string[];
  postawione: [number, string[]][];
  zabrane: string[];
  stosDubli: [string, number][];
  zeStolu: Record<string, number>;
  naStol: Record<string, number>;
  /** ⛵ Żywe Morze (Etap 1). Pole OPCJONALNE: zapisy sprzed 2026-12-27 go nie mają i dalej wchodzą — z czystym kontem i nietkniętymi wrakami. */
  morze?: MorzeZapisu;
  /** 🧭 Etap 3: statek, materiały, baza i odłożone karty mórz. OPCJONALNE; czyta je `przygoda/przygoda.ts`. */
  przygoda?: PrzygodaZapisu;
}

export interface MorzeZapisu {
  /** Rozgłos 0–14; z niego wychodzą gwiazdki. */
  rozglos: number;
  /** Ile widm oddało już relikwie. */
  widma: number;
  wraki: string[];
  /** Skrzynie opróżnione w lochach: numer wyspy → bity komnat. */
  lochy: [number, number][];
  /** Wyspa, na której stoi flaga gracza. */
  baza: number | null;
  /** 🏟️ Areny Wyzwań: id → ile prób (1–3) albo 9, gdy zdobyta. */
  areny: [string, number][];
  /** 📖 Atlas Ryb: gatunek, ile razy, największa w cm. Starsze zapisy tego pola nie mają. */
  ryby?: WpisAtlasu[];
  /** 🏮 Światła Portu: wygrane z Mewą, Bosmanem i Latarniczką. Starsze zapisy tego pola nie mają. */
  swiatla?: number[];
}
/** Sprawdza pole `morze`. Zapis da się otworzyć i przepisać, więc liczby spoza zakresu wracają w granice, a nie do gry. */
export function oczyscMorze(m: unknown, wysp: number): MorzeZapisu {
  const x = (m && typeof m === 'object' ? m : {}) as Partial<MorzeZapisu>, l = (v: unknown, a: number, b: number) => Math.max(a, Math.min(b, Math.floor(Number(v)) || 0)), nr = (v: unknown) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < wysp;
  return { rozglos: l(x.rozglos, 0, 14), widma: l(x.widma, 0, 3), wraki: Array.isArray(x.wraki) ? x.wraki.filter((w) => /^wrak-\d{1,2}$/.test(String(w))) : [], lochy: Array.isArray(x.lochy) ? x.lochy.filter((p) => Array.isArray(p) && nr(p[0])).map(([a, b]) => [a, l(b, 0, 31)] as [number, number]) : [], baza: nr(x.baza) ? (x.baza as number) : null, areny: Array.isArray(x.areny) ? x.areny.filter((p) => Array.isArray(p) && /^arena-[a-z0-9-]{4,40}$/.test(String(p[0]))).slice(-40).map(([a, b]) => [a, l(b, 0, 9)] as [string, number]) : [], ...(Array.isArray(x.ryby) ? { ryby: oczyscAtlas(x.ryby) } : {}), ...(Array.isArray(x.swiatla) ? { swiatla: [0, 1, 2].map((i) => l(x.swiatla![i], 0, 999)) } : {}) };
}

/** Minimum, jakiego potrzebujemy od `localStorage` — żeby dało się to sprawdzić testem bez przeglądarki. */
export interface Magazyn {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export function doBase64(b: Uint8Array): string {
  // ⚠️ Po kawałku: `String.fromCharCode(...b)` przy większej planszy wysypuje stos argumentów.
  let s = '';
  for (let i = 0; i < b.length; i += 4096) s += String.fromCharCode(...b.subarray(i, i + 4096));
  return btoa(s);
}

export function zBase64(s: string): Uint8Array {
  const b = atob(s);
  const out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
}

/**
 * 🔁 KARTY PRZEMIANOWANE. Zapis niesie CAŁE karty, więc po zmianie nazwy w grze stary plik
 * trzymałby stare id i starą nazwę — Mistrz Adamus wróciłby na pokład po przemianowaniu go na
 * Mistrza Pauzy. Zamiast odmawiać wczytania, podmieniamy je przy wejściu: `WERSJA` zostaje 1,
 * bo kształt zapisu się nie zmienił — zmieniły się imiona.
 *
 * ⚠️ WPIS ZOSTAJE TU NA ZAWSZE. Skasowany za rok = czyjś stary zapis przestaje wchodzić,
 * i to po cichu: karta po prostu nie przejdzie widełek i zniknie z plecaka.
 */
export const PRZEMIANOWANE: { stare: string; nowe: string; staraNazwa: string; nowaNazwa: string }[] = [
  { stare: 'adamus', nowe: 'mistrz-pauzy', staraNazwa: 'Mistrz Adamus', nowaNazwa: 'Mistrz Pauzy' },
  { stare: 'kompas_shaumbry', nowe: 'kompas_wlasnego_kursu', staraNazwa: 'Kompas Shaumbry', nowaNazwa: 'Kompas Własnego Kursu' },
];

/** Nowe id dla starego — razem z odbiciem z paczki (`kompas_shaumbry#neonowa`). */
export function noweId(id: string): string {
  const [baza, odbicie] = String(id).split('#');
  const m = PRZEMIANOWANE.find((x) => x.stare === baza);
  if (!m) return id;
  return odbicie ? `${m.nowe}#${odbicie}` : m.nowe;
}

/** Karta ze starego zapisu dostaje nowe id, nową nazwę i nową ścieżkę obrazu. */
export function przemianujKarte(k: Karta): Karta {
  const [baza] = String(k.id).split('#');
  const m = PRZEMIANOWANE.find((x) => x.stare === baza);
  if (!m) return k;
  return {
    ...k,
    id: noweId(k.id),
    // ⚠️ `replace`, nie podmiana całości: odbicie z paczki nosi ogon („· HArCNe"), który zostaje.
    nazwa: String(k.nazwa).replace(m.staraNazwa, m.nowaNazwa),
    obraz: k.obraz ? k.obraz.replace(`${m.stare}.png`, `${m.nowe}.png`) : k.obraz,
  };
}

/** Przepuszcza cały zapis przez przemianowania. Niczego poza nazwami kart nie rusza. */
export function przemianuj(z: Zapis): Zapis {
  return {
    ...z,
    talia: {
      poklad: (z.talia.poklad ?? []).map(przemianujKarte),
      plecak: (z.talia.plecak ?? []).map(przemianujKarte),
      uszkodzone: (z.talia.uszkodzone ?? []).map(noweId),
    },
    zabrane: (z.zabrane ?? []).map(noweId),
    stosDubli: (z.stosDubli ?? []).map(([id, ile]) => [noweId(id), ile] as [string, number]),
  };
}

/** Ten sam świat? Porównujemy WPROST, bo „prawie ten sam" nie istnieje. */
export function tenSamSwiat(a: SwiatZapisu, b: SwiatZapisu): boolean {
  return a.bok === b.bok && a.ziarnoWysp === b.ziarnoWysp && a.ziarnoObcych === b.ziarnoObcych;
}

export function zapisz(z: Zapis, magazyn: Magazyn): { ok: true; bajtow: number } | { odmowa: string } {
  try {
    const tekst = JSON.stringify(z);
    magazyn.setItem(KLUCZ, tekst);
    return { ok: true, bajtow: tekst.length };
  } catch (e) {
    // ⚠️ Nieudany zapis MÓWI. Gra, która cicho przestała zapisywać, jest gorsza niż gra bez zapisu:
    // gracz dowiaduje się dopiero przy odświeżeniu, że stracił godzinę.
    return { odmowa: e instanceof Error ? e.message : 'nie udało się zapisać' };
  }
}

export function skasuj(magazyn: Magazyn): void {
  try { magazyn.removeItem(KLUCZ); } catch { /* pusty magazyn to też stan, nie błąd */ }
}

/**
 * Wczytuje zapis albo mówi, dlaczego nie. Nigdy nie oddaje połowy zapisu: pół stanu gry jest
 * gorsze niż żaden, bo wygląda na działające.
 */
export function wczytaj(magazyn: Magazyn, swiat: SwiatZapisu): { zapis: Zapis } | { odmowa: string } {
  let tekst: string | null = null;
  try { tekst = magazyn.getItem(KLUCZ); } catch (e) {
    return { odmowa: e instanceof Error ? e.message : 'magazyn niedostępny' };
  }
  if (!tekst) return { odmowa: 'nie ma czego wczytywać — to pierwsze wypłynięcie' };
  let z: Zapis;
  try { z = JSON.parse(tekst) as Zapis; } catch {
    return { odmowa: 'zapis jest uszkodzony i nie da się go przeczytać' };
  }
  if (!z || typeof z !== 'object') return { odmowa: 'zapis jest uszkodzony i nie da się go przeczytać' };
  if (z.wersja !== WERSJA) return { odmowa: `zapis z innej wersji gry (${z.wersja} ≠ ${WERSJA})` };
  if (!z.swiat || !tenSamSwiat(z.swiat, swiat)) return { odmowa: 'zapis z innego świata — wyspy leżałyby gdzie indziej' };
  if (!z.talia || !Array.isArray(z.talia.poklad) || !Array.isArray(z.talia.plecak)) return { odmowa: 'zapis bez talii' };
  if (typeof z.mgla !== 'string') return { odmowa: 'zapis bez mgły' };
  // 🔁 Przemianowane karty podmieniamy TU, żeby reszta gry nigdy nie zobaczyła starych imion.
  return { zapis: przemianuj(z) };
}
