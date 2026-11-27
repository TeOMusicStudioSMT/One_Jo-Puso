import assert from 'node:assert/strict';
import { przyjmijKarty } from '../karty/model.ts';
import { ulozPierscien, utworzPlansze, cenaBudynku, POL_W_PIERSCIENIU, RZUTY_NA_WIZYTE, KOSCI, SCIAN } from './plansza.ts';
import budynki from '../dane/karty-budynki.json' with { type: 'json' };
import obce from '../dane/karty-obce.json' with { type: 'json' };

const kartyBudynkow = przyjmijKarty(budynki.karty, budynki.pakiet);
assert.equal(kartyBudynkow.odrzucone.length, 0, JSON.stringify(kartyBudynkow.odrzucone));
const kartyObcych = przyjmijKarty(obce.karty, obce.pakiet).karty;

const ktos = { id: 'bella', rodzaj: 'postac', nazwa: 'Bella', opis: '', rzadkosc: 'rzadka', pakiet: 'start', naMorzu: { promienOdkrycia: 1 }, przyStole: { sila: 3, zywiol: 'powietrze' } };

const zasoby = (nadpisz = {}) => ({
  spotkanie: ktos,
  budynki: kartyBudynkow.karty.map((k) => ({ karta: k, cena: cenaBudynku(k) })),
  targ: kartyObcych,
  postawione: new Set(),
  zabrane: new Set(),
  ...nadpisz,
});

// pierścień: zawsze tyle samo pól, zawsze start na zerze
const p1 = ulozPierscien(7, true);
assert.equal(p1.length, POL_W_PIERSCIENIU);
assert.equal(p1[0].rodzaj, 'start');
assert.equal(p1.filter((p) => p.rodzaj === 'spotkanie').length, 1);

// ta sama wyspa = ta sama plansza; inna wyspa = inna
assert.deepEqual(ulozPierscien(7, true).map((p) => p.rodzaj), p1.map((p) => p.rodzaj));
assert.notDeepEqual(ulozPierscien(99, true).map((p) => p.rodzaj), p1.map((p) => p.rodzaj));

// wyspa, na której nikt nie czeka, NIE dostaje pola spotkania — nie obiecujemy kogoś, kogo nie ma
assert.equal(ulozPierscien(7, false).filter((p) => p.rodzaj === 'spotkanie').length, 0);

// każdy wrak ma swoją kwotę z ziarna, w rozsądnych granicach
for (const w of p1.filter((p) => p.rodzaj === 'wrak')) {
  assert.ok(w.dublony >= 10 && w.dublony <= 30, `wrak poza widełkami: ${w.dublony}`);
}

// kości: dwie, sześciościenne, pionek idzie dookoła i wraca na start
const stol = utworzPlansze(p1, zasoby(), () => 0.999);
const r = stol.rzuc();
assert.ok('rzut' in r);
assert.equal(r.rzut.kosci.length, KOSCI);
assert.ok(r.rzut.kosci.every((k) => k >= 1 && k <= SCIAN));
assert.equal(r.rzut.suma, KOSCI * SCIAN, 'przy los()≈1 obie kości pokazują szóstki');
assert.equal(r.rzut.na, (0 + KOSCI * SCIAN) % POL_W_PIERSCIENIU);

// wizyta ma koniec — bez tego gracz kręciłby się po wyspie bez końca
const pl = utworzPlansze(p1, zasoby(), () => 0.5);
for (let i = 0; i < RZUTY_NA_WIZYTE; i++) assert.ok('rzut' in pl.rzuc(), `rzut ${i + 1}`);
assert.equal(pl.stan().koniec, true);
assert.equal(pl.stan().zostalo, 0);
assert.ok('odmowa' in pl.rzuc());

// pionek wraca na start po pełnym okrążeniu, a nie wypada z pierścienia
const okrazenie = utworzPlansze(p1, zasoby(), () => 0.5);
for (let i = 0; i < RZUTY_NA_WIZYTE; i++) {
  const w = okrazenie.rzuc();
  if ('rzut' in w) assert.ok(w.rzut.na >= 0 && w.rzut.na < POL_W_PIERSCIENIU, `pionek poza pierścieniem: ${w.rzut.na}`);
}

// skutki pól: trafiamy w każdy rodzaj i sprawdzamy, co oddaje
const jedno = (rodzaj, zas = zasoby()) => {
  // Pierścień pełnej długości, bo pionek liczy MODULO liczbę pól: na planszy z dwoma polami
  // suma 2 wraca na start i test sprawdzałby co innego, niż myśli.
  const pola = Array.from({ length: POL_W_PIERSCIENIU }, (_, nr) => ({ nr, rodzaj: 'cisza' }));
  pola[0] = { nr: 0, rodzaj: 'start' };
  pola[2] = { nr: 2, rodzaj, dublony: 25 };
  // przy los()=0 każda kość pokazuje 1, więc suma 2 → pionek staje na polu nr 2
  return utworzPlansze(pola, zas, () => 0).rzuc().rzut.skutek;
};
assert.equal(jedno('wrak').dublony, 25);
assert.equal(jedno('spotkanie').karta.id, 'bella');
assert.equal(jedno('cisza').dublony, undefined);
assert.ok(jedno('cisza').opis.includes('też jest ruch'));
assert.equal(jedno('port').oferta.length, kartyBudynkow.karty.length);
assert.ok(jedno('targ').wymiana.za);

// kogo już zabrano, tego na brzegu nie ma — i plansza mówi to wprost
const pusty = jedno('spotkanie', zasoby({ zabrane: new Set(['bella']) }));
assert.equal(pusty.karta, null);
assert.ok(pusty.opis.includes('popłynął'));

// budynek, który już stoi, nie jest na sprzedaż drugi raz
const stoi = jedno('port', zasoby({ postawione: new Set(kartyBudynkow.karty.map((k) => k.id)) }));
assert.equal(stoi.oferta.length, 0);
assert.ok(stoi.opis.includes('już stoi'));

// targ, z którego wszystko zeszło, nie udaje towaru
assert.equal(jedno('targ', zasoby({ zabrane: new Set(kartyObcych.map((k) => k.id)) })).wymiana, null);

// cena idzie z rzadkości, nie z pliku karty
assert.equal(cenaBudynku({ rzadkosc: 'zwykla' }), 40);
assert.equal(cenaBudynku({ rzadkosc: 'szlachetna' }), 80);
assert.equal(cenaBudynku({ rzadkosc: 'suwerenna' }), 200);

// budynek bez żadnego działania nie wchodzi do gry
const { sprawdzKarte } = await import('../karty/model.ts');
assert.ok(sprawdzKarte({ id: 'pusty-szalas', rodzaj: 'budynek', nazwa: 'Pusty Szałas', opis: '', rzadkosc: 'zwykla', pakiet: 'start', budynek: {} }).some((p) => p.includes('nic nie daje')));
assert.ok(sprawdzKarte({ ...kartyBudynkow.karty[0], budynek: { odkryjWokol: 99 } }).some((p) => p.includes('odkryjWokol')));
assert.ok(sprawdzKarte({ ...kartyBudynkow.karty[0], rodzaj: 'skarb' }).some((p) => p.includes('tylko karta rodzaju budynek')));

// 🎲 premia ze stołu dolicza się do SUMY i zużywa RAZ — karta działa raz, nie na zawsze
const zPremia = utworzPlansze(p1, zasoby(), () => 0, 3, { rzutKostka: 1 });
const r1 = zPremia.rzuc().rzut;
assert.equal(r1.suma, 3, 'dwie jedynki + 1 z karty');
assert.equal(r1.dodatek, 1);
assert.equal(zPremia.rzuc().rzut.suma, 2, 'drugi rzut już bez premii');

// 🌊 podwójny Targ: towar bierzesz, karty nie oddajesz — też raz
const polaTargu = Array.from({ length: POL_W_PIERSCIENIU }, (_, nr) => ({ nr, rodzaj: 'targ' }));
polaTargu[0] = { nr: 0, rodzaj: 'start' };
const zTargiem = utworzPlansze(polaTargu, zasoby(), () => 0, 3, { podwojnyTarg: 1 });
const t1 = zTargiem.rzuc().rzut.skutek;
assert.equal(t1.bezOddania, true);
assert.ok(t1.opis.includes('nic nie oddajesz'));
assert.ok(!zTargiem.rzuc().rzut.skutek.bezOddania, 'drugi Targ już normalny');

console.log('plansza: wszystkie sprawdzenia przeszły');
