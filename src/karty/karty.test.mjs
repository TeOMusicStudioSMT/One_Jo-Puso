import assert from 'node:assert/strict';
import { sprawdzKarte, przyjmijKarty } from './model.ts';
import { utworzTalie } from './talia.ts';
import pakiet from '../dane/karty-start.json' with { type: 'json' };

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

console.log('karty: wszystkie sprawdzenia przeszły');
