/**
 * 🗺️ Karty mórz. Każda to osobny archipelag z własnego ziarna, a między nimi leży przeprawa.
 * ⚠️ Pierwsze morze ma dokładnie te ziarna, co przed Etapem 3, więc stare zapisy leżą tam, gdzie leżały.
 */
import type { TypWyspy } from '../swiat/archipelag.ts';

export interface Paleta { horyzont: [number, number, number]; niebo: [number, number, number]; zenit: [number, number, number]; glebia: [number, number, number]; grzbiet: [number, number, number]; dal: number; mgla: [number, number, number] }
export interface KartaMorza { nr: number; id: string; nazwa: string; opis: string; ziarnoWysp: number; ziarnoObcych: number; /** Tyle dokłada do trudności załóg. */ trudniej: number; /** Mnożnik łupu. */ lup: number; paleta: Paleta | null; piraci?: string[]; wyspy?: Record<TypWyspy, string[]> }
export const MORZA: KartaMorza[] = [
  { nr: 1, id: 'morze-pierwszej-mgly', nazwa: 'Morze Pierwszej Mgły', opis: 'Tu zaczyna każdy, kto wypływa z jedną latarnią.', ziarnoWysp: 7, ziarnoObcych: 11, trudniej: 0, lup: 1, paleta: null },
  { nr: 2, id: 'morze-szklanych-pradow', nazwa: 'Morze Szklanych Prądów', opis: 'Woda jest tu jaśniejsza niż niebo, a załogi znają się na armatach.', ziarnoWysp: 19, ziarnoObcych: 23, trudniej: 1, lup: 1.5,
    paleta: { horyzont: [0.66, 0.60, 0.40], niebo: [0.13, 0.33, 0.38], zenit: [0.03, 0.11, 0.21], glebia: [0.008, 0.10, 0.12], grzbiet: [0.04, 0.33, 0.29], dal: 0x2f5c62, mgla: [0.72, 1.28, 1.18] },
    piraci: ['Załoga Pękniętej Szyby', 'Siostry Przypływu', 'Szklarze z Mielizny', 'Załoga Trzech Soczewek', 'Wędrowni Latarnicy', 'Ludzie Słonego Lustra'],
    wyspy: { handlowa: ['Port Szklarzy', 'Zatoka Zielonych Butelek', 'Targ Pod Pryzmatem', 'Przystań Jasnej Wody', 'Port Dwóch Luster', 'Cypel Soczewek', 'Zatoka Dmuchaczy', 'Przystań Okrągłych Okien', 'Port Bursztynowy'], loch: ['Szklana Gardziel', 'Skała Odbić', 'Pęknięty Dzban', 'Wyspa Ślepych Okien', 'Studnia Luster', 'Zielona Czaszka', 'Wyspa Cienkiego Lodu', 'Głuche Szkło', 'Skała Ostatniego Błysku'], zabudowa: ['Jasna Łacha', 'Wyspa Suchych Piasków', 'Brzeg Muszli', 'Polana Światła', 'Cicha Soczewka', 'Wyspa Pięciu Czapli'] } },
  { nr: 3, id: 'morze-siedmiu-dzwonow', nazwa: 'Morze Siedmiu Dzwonów', opis: 'Zachód trwa tu cały dzień. Kto usłyszy dzwon, zawraca albo zostaje.', ziarnoWysp: 31, ziarnoObcych: 37, trudniej: 2, lup: 2,
    paleta: { horyzont: [0.80, 0.27, 0.17], niebo: [0.30, 0.10, 0.22], zenit: [0.07, 0.03, 0.12], glebia: [0.045, 0.022, 0.085], grzbiet: [0.17, 0.07, 0.19], dal: 0x4a2340, mgla: [1.42, 0.78, 0.92] },
    piraci: ['Załoga Pierwszego Dzwonu', 'Bracia Ciężkiej Liny', 'Załoga Czerwonej Fali', 'Dzwonnicy bez Wieży', 'Dzieci Długiego Zachodu', 'Ludzie Ostatniego Echa'],
    wyspy: { handlowa: ['Port Dzwonników', 'Zatoka Miedzianych Dachów', 'Targ o Zmierzchu', 'Przystań Trzech Uderzeń', 'Port Rdzy', 'Cypel Kowali', 'Zatoka Ciężkich Kotwic', 'Przystań Pod Sercem Dzwonu', 'Port Ostatniej Wachty'], loch: ['Pęknięty Dzwon', 'Skała Siódmego Echa', 'Krypta Sternika', 'Wyspa Zgaszonych Świec', 'Czerwona Gardziel', 'Dzwonnica pod Wodą', 'Skała Milczenia', 'Wyspa Rdzawych Bram', 'Schody Dzwonnika'], zabudowa: ['Czerwona Łacha', 'Wyspa Ciepłych Kamieni', 'Brzeg Zmierzchu', 'Polana Dzwoneczków', 'Spokojna Wachta', 'Wyspa Trzech Ognisk'] } },
];
export const morzeNr = (nr: number): KartaMorza => MORZA.find((m) => m.nr === nr) ?? MORZA[0];

/** 🌀 Gdzie stoją Wrota: blisko krańca karty, na wolnej wodzie, zawsze w tym samym miejscu tego morza. */
export function miejsceWrot(bok: number, ziarno: number, wyspy: readonly { x: number; z: number; promien: number }[], wraki: readonly { x: number; z: number }[] = []): { x: number; z: number } {
  const r = bok / 2 - 9; for (let i = 0; i < 72; i++) { const a = ziarno * 1.7 + i * 0.6, x = Math.max(-r, Math.min(r, Math.cos(a) * r * 1.15)), z = Math.max(-r, Math.min(r, Math.sin(a) * r * 1.15)); if (wyspy.every((w) => Math.hypot(w.x - x, w.z - z) > w.promien + 7) && wraki.every((w) => Math.hypot(w.x - x, w.z - z) > 9)) return { x, z }; } return { x: 0, z: -r };
}
