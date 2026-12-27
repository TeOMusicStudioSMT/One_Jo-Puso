/**
 * 🗝️ Loch: cztery komnaty, w każdej strażnik z żywiołem i siłą. Zagrywasz kartę i albo przechodzisz, albo tracisz łup z tej wyprawy.
 *
 * ⚠️ WIDZISZ STRAŻNIKA, ZANIM ZAGRASZ. Decyzja jest w tym, kiedy zawrócić: karta służy raz na wyprawę, a najlepsza przyda się na dole.
 * Zasady żywiołów są TE SAME co przy stole (`PRZEWAGA`), bo drugi zestaw zasad to drugi zestaw pomyłek.
 * 🤫 Cisza nie bije: strażnik zasypia i przepuszcza, ale jego skrzynia zostaje zamknięta.
 */
import { PRZEWAGA, PREMIA_PRZEWAGI, type Zywiol } from '../../stol/stol.ts';
import { losowanie } from '../../swiat/losowanie.ts';
import type { Karta } from '../../karty/model.ts';

export const KOMNAT = 4;
export interface Straznik { nazwa: string; zywiol: Zywiol; sila: number }
export interface Komnata { nr: number; straznik: Straznik; dublony: number }
const KTO: Record<string, string[]> = { woda: ['Topielec z Dzwonnicy', 'Stara Fala'], ogien: ['Żar w Pancerzu', 'Kowal Bez Twarzy'], powietrze: ['Świst z Korytarza', 'Ptak z Popiołu'], ziemia: ['Kamienny Klucznik', 'Zardzewiały Olbrzym'] };
const SILY = [2, 3, 5, 7], LUPY = [6, 10, 16, 26];

export function ulozLoch(ziarno: number): Komnata[] {
  const los = losowanie(ziarno ^ 0x10c4), z = Object.keys(KTO) as Zywiol[];
  return Array.from({ length: KOMNAT }, (_, i) => { const zywiol = z[Math.floor(los() * z.length)]; return { nr: i + 1, straznik: { nazwa: KTO[zywiol][Math.floor(los() * 2)], zywiol, sila: SILY[i] + Math.floor(los() * 2) }, dublony: LUPY[i] + Math.floor(los() * 5) }; });
}

export interface Proba { moja: number; jego: number; cisza: boolean; przejdzie: boolean; przewaga: boolean }
/** Ile naprawdę bije ta karta w tej komnacie. Ta sama liczba idzie na przycisk i do rozstrzygnięcia. */
export function zmierz(k: Karta, s: Straznik): Proba {
  const z = k.przyStole?.zywiol, cisza = z === 'cisza', przewaga = !!z && PRZEWAGA[z] === s.zywiol, moja = (k.przyStole?.sila ?? 0) + (przewaga ? PREMIA_PRZEWAGI : 0), jego = s.sila + (z && PRZEWAGA[s.zywiol] === z ? PREMIA_PRZEWAGI : 0);
  return { moja, jego, cisza, przewaga, przejdzie: cisza || moja >= jego };
}

export type StanLochu = 'gra' | 'wyszedl' | 'przegrana' | 'zdobyty';
export interface Loch {
  komnaty: Komnata[]; stan(): StanLochu; teraz(): Komnata | null; lup(): number; reka(): Karta[];
  /** Skrzynie opróżnione do tej pory, po bicie na komnatę. Przegrana niczego nie wynosi, więc i nic tu nie dopisuje. */
  skrzynie(): number; pusta(nr: number): boolean;
  zagraj(id: string): { proba: Proba; dublony: number; pusta: boolean } | null; wyjdz(): number;
}
/** `skrzynie` z wcześniejszych wypraw: strażnik wraca na miejsce, zawartość skrzyni nie. */
export function utworzLoch(ziarno: number, karty: Karta[], skrzynie = 0): Loch {
  const komnaty = ulozLoch(ziarno), reka = [...karty]; let i = 0, lup = 0, stan: StanLochu = 'gra', teraz = skrzynie;
  return {
    komnaty, stan: () => stan, teraz: () => (stan === 'gra' ? komnaty[i] : null), lup: () => lup, reka: () => [...reka], skrzynie: () => (stan === 'przegrana' ? skrzynie : teraz), pusta: (nr) => !!(skrzynie & (1 << (nr - 1))),
    zagraj(id) {
      const n = reka.findIndex((k) => k.id === id); if (stan !== 'gra' || n < 0) return null;
      const [k] = reka.splice(n, 1), proba = zmierz(k, komnaty[i].straznik); if (!proba.przejdzie) { stan = 'przegrana'; lup = 0; return { proba, dublony: 0, pusta: false }; }
      const pusta = !!(skrzynie & (1 << i)), dublony = proba.cisza || pusta ? 0 : komnaty[i].dublony; lup += dublony; if (!proba.cisza) teraz |= 1 << i;
      i += 1; if (i >= KOMNAT) stan = 'zdobyty'; return { proba, dublony, pusta };
    },
    wyjdz() { if (stan === 'gra') stan = 'wyszedl'; return lup; },
  };
}
