import assert from 'node:assert/strict';
import { przyjmijKarty } from '../karty/model.ts';
import { ulozPierscien, utworzPlansze, cenaBudynku, oplataZaCumowanie, POL_W_PIERSCIENIU, RZUTY_NA_WIZYTE, KOSCI, SCIAN, SZTORM, CUMOWANIE } from './plansza.ts';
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


// 🌪️ SZTORM: dwa na pierścień, każdy z liczbami z ziarna
const sztormy = p1.filter((p) => p.rodzaj === 'sztorm');
assert.equal(sztormy.length, 2);
for (const s of sztormy) {
  assert.ok(s.koszt >= SZTORM.koszt[0] && s.koszt <= SZTORM.koszt[1], `koszt poza widełkami: ${s.koszt}`);
  assert.ok(s.cofnij >= SZTORM.cofnij[0] && s.cofnij <= SZTORM.cofnij[1], `cofnięcie poza widełkami: ${s.cofnij}`);
}

/** Pierścień, w którym pole nr 2 to sztorm — przy los()=0 pionek staje dokładnie na nim. */
const zeSztormem = (zeStolu = {}, rzutow = 3) => {
  const pola = Array.from({ length: POL_W_PIERSCIENIU }, (_, nr) => ({ nr, rodzaj: 'cisza' }));
  pola[0] = { nr: 0, rodzaj: 'start' };
  pola[2] = { nr: 2, rodzaj: 'sztorm', koszt: 12, cofnij: 3 };
  return utworzPlansze(pola, zasoby(), () => 0, rzutow, zeStolu);
};

// ⚠️ Sztorm NIE WYKONUJE SIĘ SAM: czeka na decyzję i blokuje następny rzut
const burza = zeSztormem();
const rs = burza.rzuc().rzut;
assert.equal(rs.pole.rodzaj, 'sztorm');
assert.deepEqual(rs.skutek.sztorm, { koszt: 12, cofnij: 3 });
assert.equal(burza.stan().sztorm.nr, 2);
assert.ok('odmowa' in burza.rzuc(), 'w burzy nie rzuca się kośćmi');

// przyjęty sztorm: zabiera dublony, łamie kartę i cofa pionek DOOKOŁA pierścienia
const w = burza.przyjmijSztorm();
assert.deepEqual(w.sztorm.dublony, -12);
assert.equal(w.sztorm.cofniecie, 3);
assert.equal(w.sztorm.uszkodzenie, true);
assert.equal(w.sztorm.silaNastepnej, 0);
assert.equal(burza.stan().pionek, POL_W_PIERSCIENIU - 1, 'cofnięcie o 3 z pola 2 wychodzi na 15, nie na -1');
assert.equal(burza.stan().sztorm, null);
assert.ok('rzut' in burza.rzuc(), 'po decyzji kości znowu idą');
assert.ok('odmowa' in burza.przyjmijSztorm(), 'nie ma drugiego sztormu do przyjęcia');

// wizyta NIE KOŃCZY SIĘ, póki sztorm czeka — inaczej gra wypchnęłaby gracza na morze w burzy
const jedenRzut = zeSztormem({}, 1);
jedenRzut.rzuc();
assert.equal(jedenRzut.stan().zostalo, 0);
assert.equal(jedenRzut.stan().koniec, false, 'sztorm trzyma wizytę otwartą');
jedenRzut.przyjmijSztorm();
assert.equal(jedenRzut.stan().koniec, true);

// ⚓ Kotwica Obecności · Aether: dublony idą, ale pionek STOI
const bezCofania = zeSztormem({ bezCofania: 1 });
bezCofania.rzuc();
const bc = bezCofania.przyjmijSztorm().sztorm;
assert.equal(bc.cofniecie, 0);
assert.equal(bc.dublony, -12, 'kotwica trzyma pionek, nie sakiewkę');
assert.ok(bc.powody.some((p) => p.includes('stoisz')));

// ⚓ Kotwica Obecności · HArCNe: żadnych ujemnych liczb i żadnej połamanej karty
const tarcza = zeSztormem({ ignorujUjemne: 1 });
tarcza.rzuc();
const tz = tarcza.przyjmijSztorm().sztorm;
assert.equal(tz.dublony, 0);
assert.equal(tz.uszkodzenie, false);
assert.equal(tz.cofniecie, 3, 'tarcza zasłania liczby, nie wiatr');

// 🍲 Kociołek Jadziuni · HArCNe: całe zdarzenie zamienia się w premię do siły
const kociolek = zeSztormem({ ujemneNaPremie: 1 });
kociolek.rzuc();
const kc = kociolek.przyjmijSztorm().sztorm;
assert.deepEqual([kc.dublony, kc.cofniecie, kc.uszkodzenie, kc.silaNastepnej], [0, 0, false, 2]);

// tarcza zużywa się RAZ: drugi sztorm uderza już w gołe ręce
const razJeden = zeSztormem({ ignorujUjemne: 1 });
razJeden.rzuc();
razJeden.przyjmijSztorm();
razJeden.stan().pionek = 0;
razJeden.rzuc();
assert.equal(razJeden.przyjmijSztorm().sztorm.dublony, -12, 'druga burza nie ma już czym zasłonić');

// 🛡️ Tarcza, której sztorm nie wypróbował, WRACA z wyspy — czeka na sztorm, nie na wizytę.
// Zmierzone na ekranie: Kotwica Obecności ginęła na spokojnej wyspie i karta nie robiła nic.
const spokojna = utworzPlansze(p1, zasoby(), () => 0.5, 1, { ignorujUjemne: 1, bezCofania: 1, uciszenieSztormu: 1, ujemneNaPremie: 1 });
spokojna.rzuc();
assert.deepEqual(spokojna.tarcze(), { ignorujUjemne: 1, bezCofania: 1, uciszenieSztormu: 1, ujemneNaPremie: 1 });
const zuzyta = zeSztormem({ ignorujUjemne: 1 });
zuzyta.rzuc();
zuzyta.przyjmijSztorm();
assert.equal(zuzyta.tarcze().ignorujUjemne, 0, 'tarcza użyta przez sztorm już nie wraca');

// ⚪ ŚWIATŁO ucisza sztorm — i nic innego tego nie potrafi
const bezSwiatla = zeSztormem();
bezSwiatla.rzuc();
const odmowa = bezSwiatla.uciszSztorm(false);
assert.ok('odmowa' in odmowa && odmowa.odmowa.includes('Światło'));
assert.ok(bezSwiatla.stan().sztorm, 'odmowa nie rozwiązuje burzy po cichu');
assert.deepEqual(bezSwiatla.uciszSztorm(true), { zaKarte: false }, 'punkt Światła ucisza');
assert.equal(bezSwiatla.stan().sztorm, null);

// pole uciszone MILCZY do końca wizyty — ale wyspa tego nie pamięta (pierścień układa się od nowa)
bezSwiatla.stan().pionek = 0;
const znowu = bezSwiatla.rzuc().rzut;
assert.equal(znowu.pole.rodzaj, 'sztorm');
assert.equal(znowu.skutek.sztorm, null);
assert.ok(znowu.skutek.opis.includes('cicho'));
assert.equal(bezSwiatla.stan().sztorm, null, 'uciszone pole nie zatrzymuje już nikogo');

// 🤫 Aksamitne Wspomnienie płaci za uciszenie ZA GRACZA — Światła nie ubywa
const zKarty = zeSztormem({ uciszenieSztormu: 1 });
zKarty.rzuc();
assert.deepEqual(zKarty.uciszSztorm(false), { zaKarte: true });
assert.equal(zKarty.stan().uciszenia, 0, 'uciszenie z karty zużywa się raz');


// ⚓🧭 FALA 4 — CUMOWANIE, PRZESKOK I KIERUNEK

// ⚓ opłata za cumowanie: z ziarna, więc ta sama wyspa bierze zawsze tyle samo
for (const z of [7, 99, 123456, 'zatoka-siedmiu-nut']) {
  const o = oplataZaCumowanie(z);
  assert.ok(o >= CUMOWANIE[0] && o <= CUMOWANIE[1], `opłata poza widełkami: ${o}`);
  assert.equal(oplataZaCumowanie(z), o, 'ta sama wyspa, ta sama opłata');
}
assert.ok(new Set([7, 99, 123456, 42, 8].map(oplataZaCumowanie)).size > 1, 'nie każda wyspa bierze tyle samo');

/** Pierścień z Portem na polu 3 i sztormem na 2 — przy los()=0 pionek staje na 2. */
const zPortem = (zeStolu = {}) => {
  const pola = Array.from({ length: POL_W_PIERSCIENIU }, (_, nr) => ({ nr, rodzaj: 'cisza' }));
  pola[0] = { nr: 0, rodzaj: 'start' };
  pola[2] = { nr: 2, rodzaj: 'sztorm', koszt: 12, cofnij: 3 };
  pola[3] = { nr: 3, rodzaj: 'port' };
  pola[11] = { nr: 11, rodzaj: 'port' };
  return utworzPlansze(pola, zasoby(), () => 0, 3, zeStolu);
};

// ⚓ Most Wiesia · HArCNe: przeskok na WYBRANY Port i — co najważniejsze — BEZ zużycia rzutu
const most = zPortem({ skokDoPortu: 1 });
assert.deepEqual(most.porty(), [3, 11]);
assert.equal(most.stan().skoki, 1);
assert.ok('odmowa' in most.skocz(5), 'most prowadzi tylko do Portu');
assert.ok(most.skocz(5).odmowa.includes('Portu'));
const skok = most.skocz(11);
assert.equal(skok.rzut.na, 11);
assert.equal(skok.rzut.przeskok, true);
assert.deepEqual(skok.rzut.kosci, [], 'przeskok nie miał kości i nie udaje, że miał');
assert.equal(most.stan().pionek, 11);
assert.equal(most.stan().zostalo, 3, 'przeskok NIE zużywa rzutu');
assert.equal(most.stan().skoki, 0);
assert.ok('odmowa' in most.skocz(3), 'jedna karta, jeden przeskok');
// bez karty nie ma przeskoku
assert.ok('odmowa' in zPortem().skocz(3));
// ...i nie ma przeskoku ponad głową człowieka, który stoi w burzy
const wBurzy = zPortem({ skokDoPortu: 1 });
wBurzy.rzuc();
assert.equal(wBurzy.stan().sztorm.nr, 2);
assert.ok('odmowa' in wBurzy.skocz(3) && wBurzy.skocz(3).odmowa.includes('sztorm'));

// 🧭 Kompas Własnego Kursu · HArCNe: zawrócenie zmienia KIERUNEK ruchu po pierścieniu
const kompas = zPortem({ wyborKierunku: 1 });
assert.equal(kompas.stan().kierunek, 1);
assert.deepEqual(kompas.zawroc(), { kierunek: -1 });
assert.equal(kompas.stan().zwroty, 0);
assert.ok('odmowa' in kompas.zawroc(), 'jedna karta, jeden zwrot');
// przy los()=0 rzut to 1+1 = 2 pola: w przód na 2, wstecz na 14 (pierścień jest okrągły)
const wstecz = kompas.rzuc().rzut;
assert.equal(wstecz.na, POL_W_PIERSCIENIU - 2, 'wstecz idzie DOOKOŁA, nie w minus');
assert.ok('odmowa' in zPortem().zawroc(), 'bez karty nie ma zawracania');

// 🧭 sztorm cofa PRZECIW kursowi — kto zawrócił, tego zdmuchuje w drugą stronę
const sztormWstecz = (() => {
  const pola = Array.from({ length: POL_W_PIERSCIENIU }, (_, nr) => ({ nr, rodzaj: 'cisza' }));
  pola[0] = { nr: 0, rodzaj: 'start' };
  pola[POL_W_PIERSCIENIU - 2] = { nr: POL_W_PIERSCIENIU - 2, rodzaj: 'sztorm', koszt: 12, cofnij: 3 };
  return utworzPlansze(pola, zasoby(), () => 0, 3, { wyborKierunku: 1 });
})();
sztormWstecz.zawroc();
sztormWstecz.rzuc();
assert.equal(sztormWstecz.stan().pionek, POL_W_PIERSCIENIU - 2);
sztormWstecz.przyjmijSztorm();
// z pola 14, kursem wstecz, sztorm cofa o 3 W PRZÓD: 14 + 3 = 17 → pole 1, czyli tam, skąd przyszedł
assert.equal(sztormWstecz.stan().pionek, 1, 'cofnięty w stronę, z której przyszedł');

// ⚠️ przeskok i zawrót NIE WRACAJĄ z wyspy — tarcza czeka na sztorm, a Port jest na każdym pierścieniu
const wracajace = zPortem({ skokDoPortu: 1, wyborKierunku: 1, bezCofania: 1 }).tarcze();
assert.equal(wracajace.bezCofania, 1);
assert.ok(!('skokDoPortu' in wracajace), 'przeskok nie wraca na następną wyspę');
assert.ok(!('wyborKierunku' in wracajace));

console.log('plansza: wszystkie sprawdzenia przeszły');
