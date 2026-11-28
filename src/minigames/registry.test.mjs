import assert from 'node:assert/strict';
import { utworzRejestr, NA_MORZU } from './registry.ts';
import { etykietaRzadkosci, tytulKarty, znakZywiolu, znakRodzaju, opisEfektu, NAZWY_RZADKOSCI } from '../ui/kartaOpis.ts';
import { RZADKOSCI } from '../karty/model.ts';

// ───────────────────────────── 🔌 GNIAZDO MINI-GIER

const gra = (id, nadpisz = {}) => ({
  id, nazwa: id, znak: '🎲', opis: '',
  dostepna: () => true,
  otworz: () => `otwarte: ${id}`,
  ...nadpisz,
});

const przyWyspie = (nr = 0) => ({ ...NA_MORZU, wyspa: nr, odkryta: true, ziarno: 123 });

// rejestr pusty niczego nie udaje
const pusty = utworzRejestr();
assert.deepEqual(pusty.wszystkie(), []);
assert.deepEqual(pusty.dla(NA_MORZU), []);
assert.deepEqual(pusty.otworz('czegos-nie-ma', NA_MORZU), { odmowa: 'Nie ma mini-gry „czegos-nie-ma” w gnieździe.' });

// ⚠️ DWA RAZY TEN SAM `id` = ODMOWA. Cicha podmiana to najdroższy błąd: wszystko działa, tylko nie to, co miało.
const r = utworzRejestr();
r.zarejestruj(gra('stol-karciany'));
assert.throws(() => r.zarejestruj(gra('stol-karciany')), /już jest w gnieździe/);
assert.equal(r.wszystkie().length, 1);

// kształt mini-gry sprawdzany przy wejściu, nie przy pierwszym kliknięciu gracza
assert.throws(() => r.zarejestruj(gra('Stol')), /małymi literami/);
assert.throws(() => r.zarejestruj(gra('xy')), /3–32/);
assert.throws(() => r.zarejestruj({ id: 'bez-funkcji' }), /dostepna\(\) i otworz\(\)/);

// 🏝️ trzecia mini-gra wchodzi BEZ dotykania dwóch pierwszych — po to jest gniazdo
r.zarejestruj(gra('plansza-wyspy', { dostepna: (m) => m.wyspa !== null && m.odkryta && !m.zajete }));
r.zarejestruj(gra('polow-ryb', { znak: '🎣', dostepna: (m) => m.wyspa !== null && m.odkryta }));
assert.deepEqual(r.dla(przyWyspie()).map((g) => g.id), ['stol-karciany', 'plansza-wyspy', 'polow-ryb'], 'kolejność rejestracji');
assert.deepEqual(r.dla({ ...przyWyspie(), zajete: true }).map((g) => g.id), ['stol-karciany', 'polow-ryb'], 'okno otwarte zamyka planszę');
assert.deepEqual(r.dla(NA_MORZU).map((g) => g.id), ['stol-karciany'], 'na morzu nie ma wyspy');

// ⚠️ Mini-gra niedostępna TU nie otworzy się mimo wszystko — gniazdo pyta, zanim odpali
assert.deepEqual(r.otworz('plansza-wyspy', NA_MORZU), { odmowa: 'plansza-wyspy: nie tutaj i nie teraz.' });
assert.deepEqual(r.otworz('plansza-wyspy', przyWyspie(4)), { ok: 'otwarte: plansza-wyspy' });

// ⚠️ Mini-gra dostaje MIEJSCE, a nie dostęp do świata: to, co dostała, ma być tym, co podaliśmy
let widziane = null;
const szpieg = utworzRejestr();
szpieg.zarejestruj(gra('szpieg', { otworz: (m) => { widziane = m; return 'ok'; } }));
szpieg.otworz('szpieg', przyWyspie(7));
assert.deepEqual(widziane, { wyspa: 7, odkryta: true, ziarno: 123, zaloga: null, zajete: false });

// ⚠️ Padnięte `dostepna()` NIE WYWRACA HUD-u — ta mini-gra po prostu nie wchodzi na listę.
// Pytamy o nią przy każdej klatce; jeden wyjątek nie ma prawa zgasić ekranu.
const kaleka = utworzRejestr();
kaleka.zarejestruj(gra('zdrowa'));
kaleka.zarejestruj(gra('chora', { dostepna: () => { throw new Error('zepsuta'); } }));
const byloWarn = console.warn;
console.warn = () => {};
assert.deepEqual(kaleka.dla(NA_MORZU).map((g) => g.id), ['zdrowa']);
assert.deepEqual(kaleka.otworz('chora', NA_MORZU), { odmowa: 'chora: nie tutaj i nie teraz.' });
console.warn = byloWarn;

// ⚠️ Rejestr NIE TRZYMA STANU GRY. Gdyby trzymał, dołożenie mini-gry unieważniałoby zapisy.
assert.deepEqual(Object.keys(utworzRejestr()).sort(), ['dla', 'ma', 'otworz', 'wszystkie', 'zarejestruj']);
assert.deepEqual(NA_MORZU, { wyspa: null, odkryta: false, ziarno: null, zaloga: null, zajete: false });

// ───────────────────────────── 🃏 CO NA KARCIE NAPISANE

// cztery rzadkości mówią i po naszemu, i po Radzie — jedno źródło nazw Rady: `pakiet.ts`
assert.deepEqual(RZADKOSCI.map(etykietaRzadkosci), ['Zwykła · Materiał', 'Szlachetna · Aether', 'Neonowa · HArCNe', 'Suwerenna · 0.00G']);
assert.deepEqual(Object.keys(NAZWY_RZADKOSCI).sort(), [...RZADKOSCI].sort(), 'każda rzadkość gry ma swoją nazwę w UI');

const k = (nadpisz = {}) => ({
  id: 'proba', rodzaj: 'ekwipunek', nazwa: 'Luneta Mglistego Poranka', opis: 'Widać nią dalej.',
  rzadkosc: 'neonowa', pakiet: 'start', przyStole: { sila: 4, zywiol: 'woda' }, ...nadpisz,
});

assert.equal(znakZywiolu(k()), '💧');
assert.equal(znakZywiolu(k({ przyStole: { sila: 0, zywiol: 'cisza' } })), '🤫');
assert.equal(znakZywiolu(k({ przyStole: undefined })), '·', 'karta bez stołu nie udaje żywiołu');
assert.equal(znakRodzaju(k({ rodzaj: 'statek' })), '⛵');

const dymek = tytulKarty(k({ efekt: 'dice_bonus_1' }));
assert.ok(dymek.startsWith('Luneta Mglistego Poranka\nNeonowa · HArCNe · ekwipunek'));
assert.ok(dymek.includes('przy stole: siła 4, żywioł woda'));
assert.ok(dymek.includes('✨'), 'efekt opisany słowami z rejestru');
assert.ok(tytulKarty(k({ przyStole: undefined })).includes('nie gra przy stole'));

// ⚠️ Efekt SPOZA rejestru mówi o tym wprost — pusty pasek wyglądałby jak karta bez efektu
assert.ok(tytulKarty(k({ efekt: 'wymyslony_kod' })).includes('kod spoza rejestru'));
assert.equal(opisEfektu(k()), null, 'karta bez efektu nie dostaje pustego paska');
assert.ok(opisEfektu(k({ efekt: 'dice_bonus_1' })).startsWith('✨ '));

console.log('minigry + karta: wszystkie sprawdzenia przeszły');
