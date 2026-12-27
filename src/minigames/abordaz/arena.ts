/**
 * 🏟️ Arena Wyzwań: jeden pokład do przeszukania dziennie, układany przez Stado. Tu mieszka sprawdzarka, z której czyta i gra, i most.
 *
 * Model wybiera z listy kształt pokładu i pisze nazwę z zapowiedzią. ZAŁOGĘ ROZSTAWIA KOD, a liczbę strzałów ustala bot, który rozgrywa arenę
 * kilkadziesiąt razy. Dlatego za łatwa i niemożliwa arena nie ma jak powstać, nawet gdy model się pomyli.
 */
import { losowanie } from '../../swiat/losowanie.ts';
import { bledyZalogi, POL_ZALOGI, rozstaw, utworzKryjowke, wolnePola, wybierzPole, type Poklad, type Zalogant } from './abordaz.ts';

export interface Dwa { pl: string; en: string }
export interface Arena { wersja: 1; id: string; dzien: string; autor: string; nazwa: Dwa; opis: Dwa; poklad: Poklad; zaloga: Zalogant[]; strzaly: number; nagroda: { dublony: number } }
/** Kształty, z których wybiera Stado. Opis trafia do modelu, siatka do gry. */
export const KSZTALTY: Record<string, { opis: string; poklad: Poklad }> = {
  szalupa: { opis: 'mała szalupa, ciasno i blisko', poklad: ['#....#', '......', '..M...', '......', '#....#'] },
  galeon: { opis: 'szeroki galeon z dwoma masztami', poklad: ['##....##', '#......#', '...M....', '........', '....M...', '#......#', '##....##'] },
  wrzeciono: { opis: 'wąski, szybki okręt o ostrym dziobie', poklad: ['####..####', '##......##', '....M.....', '.....M....', '##......##', '####..####'] },
  dwieladownie: { opis: 'dwie ładownie połączone wąskim przejściem', poklad: ['...##...', '...##...', '........', '...M....', '...##...', '...##...'] },
  pierscien: { opis: 'pokład dookoła wielkiej dziury po pożarze', poklad: ['........', '........', '..####..', '..####..', '........', '........'] },
  schody: { opis: 'pokłady ułożone jak schody, każdy niżej', poklad: ['.....####', '......###', '..M....##', '##....M..', '###......', '####.....'] },
};
export const ID_ARENY = /^arena-[a-z0-9-]{4,40}$/;
export const SZANSE = [0.35, 0.85] as const;
const tekst = (v: unknown, a: number, b: number): v is string => typeof v === 'string' && v.trim().length >= a && v.length <= b && !/[<>{}]/.test(v);

/** Powody odrzucenia areny. Pusta lista = arena wchodzi do gry. */
export function sprawdzArene(x: unknown): string[] {
  const a = x as Partial<Arena>, b: string[] = []; if (!a || typeof a !== 'object') return ['to nie jest arena']; if (a.wersja !== 1) b.push('wersja: 1'); if (!ID_ARENY.test(String(a.id))) b.push('id: arena- i małe litery, cyfry, myślniki'); if (!/^\d{4}-\d{2}-\d{2}$/.test(String(a.dzien))) b.push('dzien: RRRR-MM-DD'); if (!tekst(a.autor, 2, 40)) b.push('autor: 2–40 znaków');
  for (const j of ['pl', 'en'] as const) { if (!tekst(a.nazwa?.[j], 3, 42)) b.push(`nazwa.${j}: 3–42 znaki`); if (!tekst(a.opis?.[j], 10, 170)) b.push(`opis.${j}: 10–170 znaków`); }
  const p = a.poklad; if (!Array.isArray(p) || p.length < 5 || p.length > 9 || p.some((r) => typeof r !== 'string' || r.length < 6 || r.length > 10 || r.length !== p[0].length || /[^.#M]/.test(r))) return [...b, 'poklad: 5–9 równych wierszy po 6–10 znaków z „.”, „#” i „M”'];
  const pol = wolnePola(p).length; if (pol < 22) b.push('poklad: co najmniej 22 wolne pola'); const z = Array.isArray(a.zaloga) ? bledyZalogi(p, a.zaloga) : ['zaloga: lista czterech osób']; b.push(...z);
  if (!Number.isInteger(a.strzaly) || a.strzaly! < POL_ZALOGI + 2 || a.strzaly! >= pol) b.push(`strzaly: od ${POL_ZALOGI + 2} do ${pol - 1}`); const d = a.nagroda?.dublony; if (!Number.isInteger(d) || d! < 5 || d! > 40) b.push('nagroda.dublony: 5–40');
  return b;
}
/** Ile strzałów potrzebuje uważny bot, partia po partii. Od najszybszej. */
export function przebiegi(poklad: Poklad, zaloga: Zalogant[], ziarno: number, ile = 60): number[] {
  const los = losowanie(ziarno ^ 0xa7e1); return Array.from({ length: ile }, () => { const k = utworzKryjowke(poklad, zaloga); while (!k.koniec()) { const [w, c] = wybierzPole(k.widok, los, 0.9, 26); k.strzel(w, c); } return k.strzalow(); }).sort((a, b) => a - b);
}
/** Odsetek partii, w których bot mieści się w limicie strzałów. */
export function szansa(a: Pick<Arena, 'poklad' | 'zaloga' | 'strzaly'>, ziarno = 5, ile = 60): number { return przebiegi([...a.poklad], a.zaloga, ziarno, ile).filter((n) => n <= a.strzaly).length / ile; }
export interface Pomysl { id: string; dzien: string; autor: string; nazwa: Dwa; opis: Dwa; ksztalt: string; /** 1 spokojna, 2 zwykła, 3 trudna. */ trudnosc: number; ziarno: number }
/** Z pomysłu Stada robi gotową arenę: rozstawia załogę i dobiera strzały tak, żeby bot wygrywał w zadanym odsetku partii. */
export function zlozArene(p: Pomysl): Arena {
  const k = KSZTALTY[p.ksztalt]; if (!k) throw new Error(`ksztalt: jeden z ${Object.keys(KSZTALTY).join(', ')}`); const t = [1, 2, 3].includes(p.trudnosc) ? p.trudnosc : 2, zaloga = rozstaw(k.poklad, losowanie(p.ziarno)), l = przebiegi(k.poklad, zaloga, p.ziarno); let strzaly = Math.max(POL_ZALOGI + 2, l[Math.min(l.length - 1, Math.floor(l.length * [0.8, 0.64, 0.48][t - 1]))]);
  // drugi pomiar innym ziarnem, tym samym co w `szansa`: na małym pokładzie wiele przebiegów ma ten sam wynik i jeden strzał potrafi dać pewną wygraną
  const s = przebiegi(k.poklad, zaloga, 5, 60), ile = (n: number) => s.filter((x) => x <= n).length / 60; while (strzaly > POL_ZALOGI + 2 && ile(strzaly) > SZANSE[1]) strzaly--;
  return { wersja: 1, id: p.id, dzien: p.dzien, autor: p.autor, nazwa: p.nazwa, opis: p.opis, poklad: k.poklad, zaloga, strzaly, nagroda: { dublony: [12, 18, 26][t - 1] } };
}
