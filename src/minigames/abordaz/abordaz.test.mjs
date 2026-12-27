/** 🪝 Abordaż i areny: rozstawienie, kroki, uczciwy bot i sprawdzarka, z której korzysta most. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { losowanie } from '../../swiat/losowanie.ts';
import { bledyZalogi, klucz, POKLAD, POL_ZALOGI, rozstaw, utworzKryjowke, wolnePola, wybierzPole } from './abordaz.ts';
import { KSZTALTY, sprawdzArene, SZANSE, szansa, zlozArene } from './arena.ts';

const zal = [{ id: 'bosman', pola: [[0, 1], [0, 2], [0, 3]] }, { id: 'kucharz', pola: [[3, 0], [4, 0]] }, { id: 'oko', pola: [[4, 4], [4, 5]] }, { id: 'kapitan', pola: [[2, 7]] }];
assert.deepEqual(bledyZalogi(POKLAD, zal), []); assert.match(bledyZalogi(POKLAD, [...zal.slice(0, 3), { id: 'kapitan', pola: [[0, 0]] }]).join(), /burcie/); assert.match(bledyZalogi(POKLAD, [...zal.slice(0, 3), { id: 'kapitan', pola: [[0, 1]] }]).join(), /zajmuje/); assert.match(bledyZalogi(POKLAD, [{ id: 'bosman', pola: [[0, 1], [0, 2], [1, 2]] }, ...zal.slice(1)]).join(), /linią/); assert.match(bledyZalogi(POKLAD, zal.slice(1)).join(), /dokładnie/);
for (let z = 0; z < 80; z++) for (const p of [POKLAD, ...Object.values(KSZTALTY).map((k) => k.poklad)]) assert.deepEqual(bledyZalogi(p, rozstaw(p, losowanie(z))), []);
// 👣 kroki liczą osiem sąsiednich pól, a brzeg siatki nie łączy się z następnym rzędem
const k = utworzKryjowke(POKLAD, zal); assert.deepEqual(k.strzel(1, 2), { co: 'pudlo', kroki: 3 }); assert.deepEqual(k.strzel(1, 0), { co: 'pudlo', kroki: 1 }); assert.deepEqual(k.strzel(3, 6), { co: 'pudlo', kroki: 2 }); assert.deepEqual(k.strzel(1, 2), { co: 'bylo' }); assert.deepEqual(k.strzel(0, 0), { co: 'zle' }); assert.deepEqual(k.strzel(9, 9), { co: 'zle' });
assert.equal(k.strzel(0, 1).co, 'trafiony'); assert.equal(k.strzel(0, 3).co, 'trafiony'); const zn = k.strzel(0, 2); assert.equal(zn.co, 'znaleziony'); assert.equal(zn.kto.id, 'bosman'); assert.equal(k.koniec(), false); assert.equal(k.strzalow(), 6);
// 🧠 bot nie dostaje rozstawienia: widok nie zawiera nieznalezionych, a strzela tylko w wolne, nietknięte pola
assert.ok(!JSON.stringify({ ...k.widok, pudla: [...k.widok.pudla], trafienia: [...k.widok.trafienia] }).includes('kapitan'));
const ile = { 0: 0, 1: 0 }; for (const u of [0, 1]) for (let z = 1; z <= 25; z++) { const los = losowanie(z), q = utworzKryjowke(POKLAD, rozstaw(POKLAD, los)); let n = 0; while (!q.koniec()) { const [w, c] = wybierzPole(q.widok, los, u); assert.ok(!['zle', 'bylo'].includes(q.strzel(w, c).co)); assert.ok(++n <= wolnePola(POKLAD).length); } ile[u] += n; }
assert.ok(ile[1] < ile[0] * 0.8, 'kto słucha kroków, znajduje szybciej'); assert.ok(ile[1] / 25 > POL_ZALOGI + 2);
// 🏟️ każdy kształt i trudność daje arenę, którą da się wygrać i da się przegrać
const pomysl = (o) => ({ id: 'arena-proba', dzien: '2027-01-04', autor: 'Pionek', nazwa: { pl: 'Próba', en: 'A Trial' }, opis: { pl: 'Jedno zdanie o arenie.', en: 'One line about it.' }, ksztalt: 'galeon', trudnosc: 2, ziarno: 7, ...o });
for (const ks of Object.keys(KSZTALTY)) { const a = zlozArene(pomysl({ ksztalt: ks })); assert.deepEqual(sprawdzArene(a), [], ks); assert.deepEqual(a, zlozArene(pomysl({ ksztalt: ks }))); const s = szansa(a); assert.ok(s >= SZANSE[0] && s <= SZANSE[1], `${ks}: ${s}`); }
assert.throws(() => zlozArene(pomysl({ ksztalt: 'sterowiec' })), /ksztalt/); const dobra = zlozArene(pomysl({})), zla = (o) => sprawdzArene({ ...dobra, ...o }).join();
assert.match(zla({ id: '../x' }), /id/); assert.match(zla({ nazwa: { pl: '<b>x</b>', en: 'ok ok' } }), /nazwa.pl/); assert.match(zla({ poklad: ['...', '..'] }), /poklad/); assert.match(zla({ strzaly: 99 }), /strzaly/); assert.match(zla({ nagroda: { dublony: 5000 } }), /nagroda/); assert.match(zla({ zaloga: dobra.zaloga.slice(1) }), /załoga/); assert.deepEqual(sprawdzArene(null), ['to nie jest arena']);
assert.deepEqual(sprawdzArene(JSON.parse(readFileSync(new URL('../../dane/arena-pierwsza.json', import.meta.url), 'utf8'))), []); assert.equal(klucz(1, 0) - klucz(0, 15), 1);
console.log('abordaż i areny: wszystkie sprawdzenia przeszły');
