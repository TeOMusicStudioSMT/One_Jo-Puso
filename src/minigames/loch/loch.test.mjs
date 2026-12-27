/** 🗝️ Loch: strażnicy z ziarna, żywioły jak przy stole, łup wynosi tylko ten, kto wyjdzie. */
import assert from 'node:assert/strict';
import { KOMNAT, ulozLoch, utworzLoch, zmierz } from './loch.ts';
const k = (id, sila, zywiol) => ({ id, rodzaj: 'skarb', nazwa: id, opis: '', rzadkosc: 'zwykla', pakiet: 'start', przyStole: { sila, zywiol } });
assert.deepEqual(ulozLoch(5), ulozLoch(5)); assert.equal(ulozLoch(5).length, KOMNAT);
for (let z = 1; z < 60; z++) { const s = ulozLoch(z).map((x) => x.straznik.sila); assert.ok(s[3] > s[0] && s.every((x) => x >= 2 && x <= 8)); }
const straz = { nazwa: 'x', zywiol: 'ogien', sila: 4 };
assert.deepEqual(zmierz(k('a', 2, 'woda'), straz), { moja: 4, jego: 4, cisza: false, przewaga: true, przejdzie: true }); assert.equal(zmierz(k('a', 5, 'powietrze'), straz).przejdzie, false, 'ogień bije powietrze'); assert.equal(zmierz(k('a', 0, 'cisza'), straz).przejdzie, true);
const mocne = Array.from({ length: 5 }, (_, i) => k(`m${i}`, 8, undefined)), kom = ulozLoch(9);
let l = utworzLoch(9, mocne); for (let i = 0; i < KOMNAT; i++) assert.ok(l.zagraj(`m${i}`)); assert.equal(l.stan(), 'zdobyty'); assert.equal(l.lup(), kom.reduce((s, x) => s + x.dublony, 0)); assert.equal(l.skrzynie(), 15); assert.equal(l.zagraj('m4'), null);
// opróżniona skrzynia zostaje pusta: loch nie jest maszynką do dublonów
l = utworzLoch(9, mocne, 3); assert.equal(l.zagraj('m0').dublony, 0); l.zagraj('m1'); assert.equal(l.zagraj('m2').dublony, kom[2].dublony); assert.equal(l.wyjdz(), kom[2].dublony); assert.equal(l.skrzynie(), 7);
// cisza przepuszcza, ale nie otwiera skrzyni
l = utworzLoch(9, [k('c', 0, 'cisza'), ...mocne]); assert.deepEqual([l.zagraj('c').dublony, l.skrzynie()], [0, 0]); l.zagraj('m0'); assert.equal(l.skrzynie(), 2);
// porażka zabiera łup tej wyprawy i niczego nie dopisuje
l = utworzLoch(9, [mocne[0], k('s', 1, undefined)]); l.zagraj('m0'); assert.equal(l.zagraj('s').proba.przejdzie, false); assert.deepEqual([l.stan(), l.lup(), l.skrzynie()], ['przegrana', 0, 0]);
assert.equal(utworzLoch(9, mocne).zagraj('nie-ma'), null);
console.log('loch: wszystkie sprawdzenia przeszły');
