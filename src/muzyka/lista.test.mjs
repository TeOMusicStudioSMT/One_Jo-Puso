// 📻 Lista Radia: co wchodzi, co odpada i co gra najpierw.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { czytajListe, kolejka } from './lista.ts';
const plik = JSON.parse(fs.readFileSync(new URL('../../public/muzyka/lista.json', import.meta.url), 'utf8')), l = czytajListe(plik);
assert.equal(l.length, plik.utwory.length); for (const u of l) assert.ok(fs.existsSync(new URL(`../../public/muzyka/${u.plik}`, import.meta.url)), u.plik);
for (const n of ['rejs', 'stol', 'wyspa']) assert.ok(l.some((u) => u.nastroj === n), `nastrój ${n} ma co grać`);
assert.deepEqual(czytajListe({ utwory: [{ plik: '../x.mp3', tytul: 'a', nastroj: 'rejs' }, { plik: 'https://x.y/a.mp3', tytul: 'a', nastroj: 'rejs' }, { plik: 'a.mp3', tytul: ' ', nastroj: 'rejs' }, { plik: 'a.mp3', tytul: 'a', nastroj: 'techno' }, null] }), []);
assert.deepEqual(czytajListe(null), []);
const d = czytajListe({ utwory: [{ plik: 'a.mp3', tytul: 'A', nastroj: 'rejs' }, { plik: 'b.mp3', tytul: 'B', nastroj: 'rejs', data: '2026-12-24' }, { plik: 'c.mp3', tytul: 'C', nastroj: 'rejs', data: '2026-12-25' }] });
assert.deepEqual(kolejka(d, 'rejs', new Set()).map((u) => u.plik), ['c.mp3', 'b.mp3', 'a.mp3']);
assert.equal(kolejka(d, 'rejs', new Set(['c.mp3']))[0].plik, 'b.mp3');
console.log('✅ radio: lista czysta, nowości grają pierwsze');
