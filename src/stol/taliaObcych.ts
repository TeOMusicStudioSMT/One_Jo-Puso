/**
 * 🏴 Ręka obcej załogi — ta sama za każdym razem dla tej samej załogi.
 *
 * ⚠️ BEZ LOSU PRZY STOLE. Załoga „zw-3" ma zawsze tę samą rękę, bo jej ziarno to jej id: gracz,
 * który raz z nią zagrał i przegrał, wie, z czym ma do czynienia, gdy wróci. Losowana ręka
 * zamieniłaby stół w automat do monet.
 */
import type { Karta } from '../karty/model.ts';
import { RUND, doStolu } from './stol.ts';
import { obustronny } from '../karty/pakiet.ts';

/** FNV-1a — z napisu robi liczbę. Ten sam napis, to samo ziarno, ta sama ręka. */
function ziarnoZId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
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
 * Ile kart trzyma w ręce TA załoga: 3–5, z jej ziarna.
 *
 * ⚠️ BEZ TEGO „RÓWNOWAŻY ZASOBY" NIE MA CO ROBIĆ. Gdy obie strony siadają zawsze z tyloma samymi
 * kartami, Fala Pływu · 0.00G nigdy nie ma czego wyrównać — karta byłaby martwa z definicji.
 * Jedna załoga siada z pełniejszą ręką, inna ze skromniejszą, i zawsze tak samo: to jej ręka.
 */
export function ileKartObcych(id: string): number {
  return 3 + (ziarnoZId(id) % 3);
}

/** Wybiera `ile` różnych kart z puli — zawsze tak samo dla tego samego `id` załogi. */
export function rekaObcych(pula: Karta[], id: string, ile = RUND): Karta[] {
  const grywalne = pula.filter(doStolu);
  if (!grywalne.length) return [];
  const los = losowanie(ziarnoZId(id));
  const zostalo = [...grywalne];
  const reka: Karta[] = [];
  while (reka.length < Math.min(ile, grywalne.length)) {
    reka.push(zostalo.splice(Math.floor(los() * zostalo.length), 1)[0]);
  }
  return reka;
}

/**
 * 🏴 Karty obcych, które noszą efekt NIEOBUSTRONNY — czyli taki, którego w ręce bota nikt nie wykona.
 *
 * ⚠️ To jest ta sama zasada, co `dziala: false` przy paczce dnia: nie udajemy. Premie (kości, Targ,
 * mgła, tarcze, dobieranie) wykonuje `main.ts` DLA GRACZA — bot nie ma sakiewki, wyspy ani Składnicy.
 * Taka karta nie wylatuje z gry, bo u GRACZA (zdobyta jako stawka albo na Targu) jej efekt działa —
 * ale gra mówi o tym w konsoli, zamiast wystawiać obcej załodze napis na kartonie.
 */
export function jednostronneEfekty(pula: Karta[]): string[] {
  return pula.filter((k) => k.efekt && !obustronny(k.efekt)).map((k) => `${k.nazwa} (${k.efekt})`);
}
