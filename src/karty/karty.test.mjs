import assert from 'node:assert/strict';
import { sprawdzKarte, przyjmijKarty } from './model.ts';
import { utworzTalie } from './talia.ts';
import pakiet from '../dane/karty-start.json' with { type: 'json' };
import obce from '../dane/karty-obce.json' with { type: 'json' };
import rada7 from '../dane/karty-rada7.json' with { type: 'json' };
import { ktoNaWyspie, ileWyspPotrzeba } from '../wyspa/spotkania.ts';

const { karty, odrzucone } = przyjmijKarty(pakiet.karty);
assert.equal(odrzucone.length, 0, 'pakiet startowy musi przejść widełki: ' + JSON.stringify(odrzucone));
assert.equal(karty.length, 4);

// model piszący bzdury dostaje odmowę z powodem
const zly = { id: 'za-szybki', rodzaj: 'ekwipunek', nazwa: 'Za Szybki', opis: '', rzadkosc: 'zwykla', pakiet: '2026-11-27', naMorzu: { predkosc: 99 } };
const powody = sprawdzKarte(zly);
assert.ok(powody.some((p) => p.includes('predkosc')), 'widełki prędkości muszą zatrzymać +99: ' + powody.join('; '));

// karta, która nic nie robi, nie wchodzi do talii
assert.ok(sprawdzKarte({ id: 'ozdoba-bez-mocy', rodzaj: 'skarb', nazwa: 'Ozdoba', opis: '', rzadkosc: 'zwykla', pakiet: 'start' }).some((p) => p.includes('nic nie robi')));

// dubel nie wchodzi drugi raz
assert.equal(przyjmijKarty([pakiet.karty[0], pakiet.karty[0]]).karty.length, 1);

// talia: luneta daje +1 promienia, kapitan zajmuje jedyną koję
const t = utworzTalie(karty, 1);
assert.equal(t.bonusy().promienOdkrycia, 0, 'nic nie działa, póki nie jest na pokładzie');
assert.ok(t.zaladuj('luneta-mglistego-poranka'));
assert.equal(t.bonusy().promienOdkrycia, 1);
assert.ok(t.zaladuj('arkadiusz'), 'jedna koja jest wolna');
assert.equal(t.zaloga().length, 1);
assert.equal(t.bonusy().predkosc, 1, 'Kapitan dokłada prędkość');
// druga postać nie wejdzie — koja zajęta
const druga = { ...karty[3], id: 'bella-proba', nazwa: 'Bella' };
t.dodaj(druga);
assert.equal(t.zaladuj('bella-proba'), false, 'na małej łodzi jest JEDNA koja');
assert.ok(t.zdejmij('arkadiusz'));
assert.ok(t.zaladuj('bella-proba'), 'po zejściu Kapitana koja jest wolna');

// kadłub: pakiet pisze model, więc ścieżka w nazwie pliku musi odpaść tutaj
const statek = pakiet.karty.find((k) => k.rodzaj === 'statek');
assert.ok(statek.bryla, 'start ma kadłub');
assert.equal(sprawdzKarte({ ...statek, bryla: { plik: '../../.env' } }).length, 1);
assert.ok(sprawdzKarte({ ...statek, bryla: { plik: 'assety/statek.glb' } })[0].includes('bryla.plik'));
assert.ok(sprawdzKarte({ ...statek, bryla: { dlugosc: 99 } })[0].includes('bryla.dlugosc'));
assert.ok(sprawdzKarte({ ...statek, bryla: { plik: 'statek-latarni.glb', dlugosc: 3, latarnia: true } }).length === 0, 'prawdziwy kadłub przechodzi');
// kadłub na karcie, która nie jest statkiem, to błąd — luneta nie stawia kadłuba na wodzie
assert.ok(sprawdzKarte({ ...pakiet.karty[1], bryla: { dlugosc: 3 } })[0].includes('tylko karta rodzaju statek'));

// jeden kadłub naraz: nowy statek wchodzi, stary wraca do plecaka
const t2 = utworzTalie(karty, 1);
assert.ok(t2.zaladuj('lodz-pierwszego-poranka'));
t2.dodaj({ id: 'statek-latarni', rodzaj: 'statek', nazwa: 'Statek Latarni', opis: '', rzadkosc: 'legendarna', pakiet: 'start', naMorzu: { predkosc: 2, miejsceZalogi: 2 } });
assert.ok(t2.zaladuj('statek-latarni'));
assert.deepEqual(t2.stan.pokład.filter((k) => k.rodzaj === 'statek').map((k) => k.id), ['statek-latarni'], 'na wodzie stoi JEDEN kadłub');
assert.ok(t2.stan.plecak.some((k) => k.id === 'lodz-pierwszego-poranka'), 'stara łódź wraca do plecaka, nie znika');
assert.equal(t2.bonusy().predkosc, 2, 'liczy się tylko kadłub, którym płyniemy');

// obraz karty: względna ścieżka w plikach gry, nic z sieci i nic w górę drzewa
assert.equal(sprawdzKarte({ ...pakiet.karty[3], obraz: 'karty/arkadiusz.png' }).length, 0);
for (const zly of ['../../.env.png', '/etc/karty/x.png', 'http://cudze/piksele.png', 'karty/x.exe']) {
  assert.ok(sprawdzKarte({ ...pakiet.karty[3], obraz: zly }).some((p) => p.startsWith('obraz:')), `przeszlo: ${zly}`);
}

// oba pakiety w grze przechodzą widełki w całości — żadna karta nie wypada po cichu
for (const [nazwa, pak] of [['obce', obce], ['rada7', rada7]]) {
  const w = przyjmijKarty(pak.karty, pak.pakiet);
  assert.equal(w.odrzucone.length, 0, `${nazwa}: ${JSON.stringify(w.odrzucone)}`);
  assert.equal(w.karty.length, pak.karty.length);
}

// 🏝️ kto na której wyspie: zawsze tak samo, i cała Rada mieści się w archipelagu 24 wysp
const rada = przyjmijKarty(rada7.karty, rada7.pakiet).karty;
assert.equal(ktoNaWyspie(2, rada).id, rada[0].id);
assert.equal(ktoNaWyspie(5, rada).id, rada[1].id);
assert.equal(ktoNaWyspie(3, rada), null);
assert.equal(ktoNaWyspie(0, rada), null);
assert.equal(ktoNaWyspie(2, rada).id, ktoNaWyspie(2, rada).id);
assert.ok(ileWyspPotrzeba(rada) <= 24, `Rada 7 nie mieści się na 24 wyspach: ${ileWyspPotrzeba(rada)}`);
const znalezieni = new Set();
for (let i = 0; i < 24; i++) { const k = ktoNaWyspie(i, rada); if (k) znalezieni.add(k.id); }
assert.equal(znalezieni.size, rada.length, 'każdy z Rady ma swoją wyspę');

console.log('karty: wszystkie sprawdzenia przeszły');
