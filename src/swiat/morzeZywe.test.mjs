/** ⛵ Żywe Morze: czujność, list gończy, typy wysp, wraki i stary zapis. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gwiazdki, ogranicz, POSCIG, MAKS_GWIAZDEK, MAKS_ROZGLOSU, ZA_CO, nagroda, mandat } from './listGonczy.ts';
import { krokCzujnosci, nowaCzujnosc, promienDla, ZGUBIONY, CIERPLIWOSC } from './czujnosc.ts';
import { przydzielTypy, ulozWraki, lada, CENA_KUPNA, CENA_SPRZEDAZY } from './archipelag.ts';
import { oczyscMorze } from '../zapis/zapis.ts';
import { przyjmijKarty } from '../karty/model.ts';
import { EFEKTY } from '../karty/pakiet.ts';

// ⭐ siedem gwiazdek, pierwsza wygrana od razu daje pierwszą
assert.deepEqual([0, 1, 2, 3, 13, 14, 99].map(gwiazdki), [0, 1, 1, 2, 7, 7, 7]); assert.equal(ogranicz(99), MAKS_ROZGLOSU); assert.equal(ogranicz(-3), 0); assert.equal(ogranicz(NaN), 0);
assert.equal(gwiazdki(ZA_CO.wygranaZPiratami), 1); assert.equal(POSCIG.length, MAKS_GWIAZDEK + 1);
for (let g = 1; g <= MAKS_GWIAZDEK; g++) {
  const a = POSCIG[g - 1], b = POSCIG[g]; assert.ok(b.okretow >= a.okretow && b.predkosc > a.predkosc && b.promien > a.promien && b.rozkazCo < a.rozkazCo && b.blad < a.blad && b.posilkiCo < a.posilkiCo, `gwiazdka ${g} szuka szybciej niż ${g - 1}`);
  assert.ok(b.predkosc < 4, 'podstawowa łódź zawsze może odpłynąć'); assert.ok(nagroda(g * 2) > nagroda(g * 2 - 1)); assert.ok(mandat(g, true) < mandat(g));
}
// 👁️ muśnięcie skraju nie zaczyna pościgu, a pobyt w kręgu tak
let c = nowaCzujnosc(); for (let i = 0; i < 30; i++) assert.equal(krokCzujnosci(c, 7.9, 8, 1 / 60, true), null); assert.equal(c.stan, 'widzi'); for (let i = 0; i < 200; i++) krokCzujnosci(c, 12, 8, 1 / 60, true); assert.equal(c.stan, 'spokoj');
const zd = []; c = nowaCzujnosc(); for (let i = 0; i < 300; i++) { const z = krokCzujnosci(c, 4, 8, 1 / 60, true); if (z) zd.push(z); } assert.deepEqual(zd, ['zauwazyl']); assert.equal(c.stan, 'sciga');
assert.equal(krokCzujnosci(c, 8 * ZGUBIONY + 0.1, 8, 1 / 60, true), 'zgubil'); assert.equal(krokCzujnosci(c, 1, 8, 1 / 60, true), null, 'chwilę po zgubieniu nie zaczepia');
c = nowaCzujnosc(); let t = 0; for (let i = 0; i < 3000; i++) { t += 1 / 60; if (krokCzujnosci(c, 5, 8, 1 / 60, true) === 'zgubil') break; } assert.ok(t > CIERPLIWOSC && t < CIERPLIWOSC + 3, 'cierpliwość się kończy');
c = nowaCzujnosc(); for (let i = 0; i < 300; i++) assert.equal(krokCzujnosci(c, 1, 8, 1 / 60, false), null); assert.ok(promienDla(10, 0.5) < promienDla(10, 3), 'powoli = ciszej');
// 🧭 trzy typy, te same przy każdym starcie, bez powtórzonych nazw
const typy = przydzielTypy(24, 7), ile = (x) => typy.filter((y) => y.typ === x).length; assert.deepEqual(typy, przydzielTypy(24, 7)); assert.deepEqual([ile('handlowa'), ile('loch'), ile('zabudowa')], [9, 9, 6]); assert.equal(new Set(typy.map((x) => x.nazwa)).size, 24);
// 🪵 wraki poza lądem, z obu rodzajów, zawsze te same
const w = ulozWraki(5, 160, 7, [{ x: 30, z: 30, promien: 4 }]); assert.equal(w.length, 5); assert.deepEqual(w, ulozWraki(5, 160, 7, [{ x: 30, z: 30, promien: 4 }])); assert.ok(w.every((x) => Math.hypot(x.x - 30, x.z - 30) >= 10 && Math.hypot(x.x, x.z) >= 16)); assert.equal(new Set(w.map((x) => x.co)).size, 2, 'jest i skarb, i zasadzka');
// 🏪 sprzedaż nigdy nie zarabia na kupnie
for (const r of Object.keys(CENA_KUPNA)) assert.ok(CENA_SPRZEDAZY[r] < CENA_KUPNA[r]); assert.ok(!lada([{ id: 'a' }, { id: 'b' }], 3, (x) => x === 'a').some((x) => x.id === 'a'));
// 💾 zapis sprzed Żywego Morza wchodzi z czystym kontem, a przepisany ręcznie wraca w granice
assert.deepEqual(oczyscMorze({ ryby: [['srebrzyk', 2, 15], ['smok', 1, 5]] }, 24).ryby, [['srebrzyk', 2, 15]]);
assert.deepEqual(oczyscMorze(undefined, 24), { rozglos: 0, widma: 0, wraki: [], lochy: [], baza: null, areny: [] });
assert.deepEqual(oczyscMorze({ rozglos: 999, widma: -2, wraki: ['wrak-2', '../x', 5], lochy: [[3, 99], [77, 1], 'x'], baza: 24, areny: [['arena-pierwsza', 99], ['x', 1]] }, 24), { rozglos: 14, widma: 0, wraki: ['wrak-2'], lochy: [[3, 31]], baza: null, areny: [['arena-pierwsza', 9]] });
// 👻 relikwie przechodzą widełki i noszą działające efekty
const p = JSON.parse(readFileSync(new URL('../dane/karty-relikty.json', import.meta.url), 'utf8')), r = przyjmijKarty(p.karty, p.pakiet); assert.deepEqual(r.odrzucone, []); assert.equal(r.karty.length, 3); assert.ok(r.karty.every((k) => EFEKTY[k.efekt]?.dziala));
console.log('żywe morze: wszystkie sprawdzenia przeszły');
