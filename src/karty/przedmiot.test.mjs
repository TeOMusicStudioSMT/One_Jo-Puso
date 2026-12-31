/** 🔏 Karty jako przedmioty GRV: jeden kształt dla wszystkich gier, obie mowy, żadnej dziury. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { przyjmijKarty } from './model.ts';
import { doPrzedmiotu, idPrzedmiotu, katalogPrzedmiotow } from './przedmiot.ts';
import { EFEKTY } from './pakiet.ts';

const dane = (n) => JSON.parse(readFileSync(new URL(`../dane/${n}.json`, import.meta.url), 'utf8')), en = dane('przedmioty-en');
const karty = ['karty-start', 'karty-rada7', 'karty-statki', 'karty-budynki', 'karty-obce', 'karty-relikty'].flatMap((n) => przyjmijKarty(dane(n).karty, dane(n).pakiet).karty);
const paczki = [dane('pakiet-01-przebudzenie-latarni'), dane('pakiet-02-flota-latarni')], k = katalogPrzedmiotow(karty, paczki, en);

// każda karta z plików i każde odbicie z paczki, bez powtórek
assert.equal(k.przedmioty.length, karty.length + paczki.flatMap((p) => p.cards).reduce((s, c) => s + Object.keys(c.versions).length, 0));
assert.equal(new Set(k.przedmioty.map((p) => p.id)).size, k.przedmioty.length);
for (const p of k.przedmioty) {
  assert.match(p.id, /^one-jo-puso:[a-z0-9][a-z0-9-]{1,63}$/, `${p.id}: id w kształcie, który przyjmuje Most`);
  assert.ok(p.id.startsWith(`${p.zrodlo}:`) && p.wersja === 1 && p.rodzaj === 'karta', p.id);
  for (const t of [p.nazwa, p.opis, ...(p.cecha ? [p.cecha.opis] : [])]) { assert.ok(t.pl?.trim() && t.en?.trim(), `${p.id}: obie mowy`); assert.doesNotMatch(t.en.replace(/Arkadiusz|Jadziunia|Wiesio/g, ''), /[ąćęłńóśźż]/i, `${p.id}: polskie litery w angielskim`); }
  assert.deepEqual(JSON.parse(JSON.stringify(p)), p, `${p.id}: JSON oddaje go wiernie`);
}
// słownik zna każdy efekt z rejestru, także te, których żadna karta jeszcze nie nosi
assert.deepEqual(Object.keys(en.efekty).sort(), Object.keys(EFEKTY).sort());
// opis przedmiotu nie powtarza efektu, bo efekt ma własne pole
const f = k.przedmioty.find((p) => p.id === idPrzedmiotu('kotwica_obecnosci#suwerenna'));
assert.equal(f.nazwa.en, 'Anchor of Presence · 0.00G'); assert.equal(f.cecha.kod, 'free_mooring'); assert.ok(!f.opis.pl.includes(f.cecha.opis.pl));
// karta bez angielskiego zatrzymuje katalog, zamiast wyjść z dziurą
assert.throws(() => doPrzedmiotu({ ...karty[0], id: 'nowa-karta' }, en), /po angielsku/);
assert.equal(k.przedmioty.find((p) => p.id === idPrzedmiotu('port_pauzy#zwykla')).nazwa.en, paczki[1].cards.find((c) => c.id === 'port_pauzy').en.name, 'karta z paczki niesie swój angielski');
console.log('przedmioty: wszystkie sprawdzenia przeszły');
