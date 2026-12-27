/**
 * 🧭 Co Towarzysz dostaje do ręki: fakty i PONUMEROWANE możliwości. Czysta logika, bez sceny i sieci (ten sam wzór co w TeoQuest).
 * Model wybiera numer i mówi jedną myśl. Numer spoza listy odpada, a liczby i skutki zawsze liczy gra.
 */
import { PRZEWAGA, PREMIA_PRZEWAGI, wybierzBot, type StanStolu, type Zywiol } from '../stol/stol.ts';
import { RZADKOSCI, type Karta } from '../karty/model.ts';

export interface Mozliwosc<T> { nr: number; opis: string; co: T; /** Ocena taktyki gry: gra nią, gdy model milczy. */ waga: number }
export interface Prosba<T> { gdzie: 'morze' | 'stol' | 'wyspa'; system: string; prompt: string; mozliwosci: Mozliwosc<T>[] }
export const ponumeruj = <T>(l: { opis: string; co: T; waga: number }[]): Mozliwosc<T>[] => l.map((x, i) => ({ nr: i + 1, ...x }));
const lista = (m: Mozliwosc<unknown>[]) => m.map((x) => `${x.nr}. ${x.opis}`).join('\n');
const FORMAT = 'Odpowiedz WYŁĄCZNIE jednym obiektem JSON: {"nr": <numer z listy>, "mysl": "<jedno zdanie po polsku, najwyżej 120 znaków, w pierwszej osobie, czemu właśnie to>"}';
const KIM = 'Jesteś Towarzyszem AI przy sterze małej łodzi w grze „One Jo-Puso: Piraci Latarni”. Archipelag śpi pod mgłą. Odkrywasz wyspy, zbierasz karty i zamieniasz starcia w ciszę.';

export type RuchMorza = { typ: 'wyspa'; nr: number } | { typ: 'mgla'; x: number; z: number } | { typ: 'stol'; id: string } | { typ: 'owoc'; id: string } | { typ: 'karta'; id: string };
export interface FaktyMorza { wyspy: number; wysp: number; cisi: number; zalog: number; dublony: number; swiatlo: number; zostalo: number; poklad: string[]; ostatnie: string[] }
export function prosbaMorza(f: FaktyMorza, ruchy: { opis: string; co: RuchMorza; waga: number }[]): Prosba<RuchMorza> {
  const mozliwosci = ponumeruj(ruchy);
  return { gdzie: 'morze', mozliwosci, system: `${KIM}\nWiedza: nowa wyspa daje paczkę kart. Na wyspie rzucasz kośćmi: znajdziesz dublony, budynki, targ i członków Rady 7. Owoc rozbraja obcą załogę bez walki i daje Światło, które ucisza sztormy. Przy stole wygrywasz albo tracisz kartę. Karta na pokładzie działa na morzu, w plecaku nie. Masz ograniczoną liczbę decyzji.\n${FORMAT}`,
    prompt: `Wyspy: ${f.wyspy} z ${f.wysp}. Rozbrojone załogi: ${f.cisi} z ${f.zalog}. Dublony: ${f.dublony}. Światło: ${f.swiatlo}. Decyzji zostało: ${f.zostalo}.\nNa pokładzie: ${f.poklad.join(', ') || 'nic'}.\n${f.ostatnie.length ? `Ostatnio: ${f.ostatnie.join('; ')}.\n` : ''}Możliwości:\n${lista(mozliwosci)}` };
}

const opisKarty = (k: Karta) => `${k.nazwa} (siła ${k.przyStole?.sila ?? 0}, ${k.przyStole?.zywiol ?? 'bez żywiołu'})${k.efekt && k.opis ? `: ${k.opis.slice(0, 140)}` : ''}`;
export function prosbaStolu(s: StanStolu, wynik: { gracz: number; przeciwnik: number; cisza: number }): Prosba<number> {
  const bot = wybierzBot(s.rekaGracza, s.zagranePrzeciwnika, () => 0), widac = [s.podejrzana, ...s.podejrzane3].filter(Boolean) as Karta[];
  const mozliwosci = ponumeruj(s.rekaGracza.map((k, i) => { const z = k.przyStole?.zywiol as Zywiol | undefined, bije = z && widac.some((w) => PRZEWAGA[z] === w.przyStole?.zywiol); return { opis: `Zagraj: ${opisKarty(k)}`, co: i, waga: (k === bot ? 10 : 0) + (k.przyStole?.sila ?? 0) + (bije ? PREMIA_PRZEWAGI * 5 : 0) }; }));
  return { gdzie: 'stol', mozliwosci, system: `${KIM}\nSiedzisz do kart z obcą załogą: trzy rundy, w każdej po jednej karcie. Wyższa siła bierze rundę. Woda bije ogień, ogień powietrze, powietrze ziemię, ziemia wodę: przewaga daje +${PREMIA_PRZEWAGI}. Cisza unieważnia rundę. Zwycięzca zabiera przegranemu jedną z położonych kart, przy pokoju nikt nic nie traci.\n${FORMAT}`,
    prompt: `Runda ${s.rundy.length + 1} z 3. Rundy: Ty ${wynik.gracz}, oni ${wynik.przeciwnik}, cisza ${wynik.cisza}.\n${s.rundy.map((r) => `Runda ${r.nr}: Ty ${r.gracz.karta.nazwa} (${r.gracz.sila}), oni ${r.przeciwnik.karta.nazwa} (${r.przeciwnik.sila}).`).join('\n')}\nIm zostało kart: ${s.rekaPrzeciwnika.length}.${widac.length ? ` Widzisz u nich: ${widac.map(opisKarty).join('; ')}.` : ''}${s.premiaReki + s.premiaNastepnej ? ` Twoja następna karta dostaje +${s.premiaReki + s.premiaNastepnej}.` : ''}\nMożliwości:\n${lista(mozliwosci)}`.replace(/\n{2,}/g, '\n') };
}

/** Wyspa: możliwości to przyciski, które widzi gracz. Tą samą drogą klika człowiek, więc AI nie ma skrótu na boku. */
export interface FaktyWyspy { tytul: string; pasek: string; wiesc: string; przed: string[]; dublony: number }
export function prosbaWyspy(f: FaktyWyspy, przyciski: { napis: string; opis: string }[]): Prosba<number> {
  const waga = (n: string, o: string) => { if (/Przejdziesz\./.test(o)) return 8; if (/Za mało\.$/.test(o)) return -4; if (/^Użyj Owocu/.test(n)) return 9; if (/^Przeszukaj/.test(n)) return 7; if (/^Do kart/.test(n)) return 6; if (/^(Wynieś łup|Oddaj haracz|Zapłać mandat|Rzuć sakiewkę)/.test(n)) return 4; const c = Number(n.match(/\((\d+) dublonów\)/)?.[1] ?? NaN); if (/^Postaw/.test(n)) return c <= f.dublony ? 8 : -5; if (/^Weź/.test(n)) return 9; if (/^Ucisz/.test(n)) return 7; if (/^Rzuć/.test(n)) return 5; if (/^Przyjmij/.test(n)) return 3; if (/^Przeskocz/.test(n)) return 2; return 1; };
  const mozliwosci = ponumeruj(przyciski.map((p, i) => ({ opis: `${p.napis}${p.opis ? `: ${p.opis.slice(0, 150)}` : ''}`, co: i, waga: waga(p.napis, p.opis) })));
  return { gdzie: 'wyspa', mozliwosci, system: /komnata \d z/.test(f.tytul) ? `${KIM}\nJesteś w lochu: cztery komnaty, w każdej strażnik. Zagrywasz kartę i przechodzisz, jeśli jej siła wystarczy. Każda karta służy raz. Porażka zabiera cały łup z tej wyprawy, a zawrócić można w każdej komnacie.\n${FORMAT}` : !f.przed.length ? `${KIM}\nDo Twojej burty dobił inny statek. Owoc kończy starcie bez walki. Karty to trzy rundy o jedną kartę. Można też zapłacić albo odbić.\n${FORMAT}` : `${KIM}\nStoisz na wyspie: pierścień szesnastu pól i kilka rzutów dwiema kośćmi. Budynek z Portu zostaje na wyspie na zawsze i działa przy każdej wizycie. Targ wymienia kartę za kartę. Sztorm zabiera dublony, cofa albo łamie kartę, a ucisza go 1 Światło.\n${FORMAT}`,
    prompt: `${f.tytul}. ${f.pasek}\n${f.przed.length ? `Pola przed Tobą (od 2 do 12 oczek): ${f.przed.join(', ')}.\n` : ''}${f.wiesc ? `Teraz: ${f.wiesc}\n` : ''}Możliwości:\n${lista(mozliwosci)}` };
}

/** Pierwszy obiekt JSON z odpowiedzi, bez <think> i ogrodzeń. Zła odpowiedź = wyjątek z powodem. */
export function odczytajWybor<T>(tekst: string, m: Mozliwosc<T>[]): { wybor: Mozliwosc<T>; mysl: string } {
  const s = tekst.replace(/<think>[\s\S]*?<\/think>/gi, ''), a = s.indexOf('{'); let j: { nr?: unknown; mysl?: unknown } | null = null;
  for (let b = s.indexOf('}', a); a >= 0 && b > a && !j; b = s.indexOf('}', b + 1)) { try { j = JSON.parse(s.slice(a, b + 1)); } catch { /* dalej, do następnej klamry */ } }
  if (!j || typeof j !== 'object') throw new Error('to nie był obiekt JSON');
  const wybor = m.find((x) => x.nr === Number(j!.nr)); if (!wybor) throw new Error(`numeru ${String(j.nr).slice(0, 12)} nie ma na liście 1–${m.length}`);
  let mysl = String(j.mysl ?? '').replace(/\s+/g, ' ').trim(); if (mysl.length > 170) mysl = `${mysl.slice(0, 167).replace(/\s\S*$/, '')}…`; return { wybor, mysl };
}
/** Taktyka gry: najwyższa waga, przy remisie pierwsza z listy. */
export const taktyka = <T>(m: Mozliwosc<T>[]): Mozliwosc<T> => m.reduce((a, b) => (b.waga > a.waga ? b : a));
/** Co warto wziąć na pokład: rzadsza karta z liczbami na morzu jest warta więcej. */
export const wagaKarty = (k: Karta) => { const n = k.naMorzu ?? {}; const s = (n.predkosc ?? 0) + (n.promienOdkrycia ?? 0) * 2 + (n.miejsceZalogi ?? 0) * 2 + (n.zasiegOwocu ?? 0) * 0.3; return s > 0 ? 12 + s + RZADKOSCI.indexOf(k.rzadkosc) : 0; };
