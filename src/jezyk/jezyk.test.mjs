import assert from 'node:assert/strict'; import fs from 'node:fs'; import { utworzTlumacza } from './slownik.ts'; import { zbierz } from './zbierz.mjs';
const j = (f) => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8')), en = j('./en.json'), pomin = new Set(j('./pomin.json')), t = utworzTlumacza(en), PL = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ„]/;
const brak = [...zbierz()].filter(([k]) => !(k in en) && !pomin.has(k)); assert.deepEqual(brak, [], `Napisy bez angielskiego. Dopisz je do src/jezyk/en.json (albo do pomin.json, gdy gracz ich nie widzi):\n${brak.map(([k, g]) => `${g}  ${k}`).join('\n')}`);
for (const [pl, e] of Object.entries(en)) { assert.equal(pl.split('{}').length, e.split('{}').length, `inna liczba miejsc: ${pl}`); assert.ok(!PL.test(e), `polska litera w angielskim: ${e}`); if (!pl.includes('{}')) assert.equal(t(pl), e); }
for (const [a, b] of [
  ['Prędkość', 'Speed'], ['3 z 24', '3 of 24'], ['Kup: drewno 4 (6 dublonów)', 'Buy: timber 4 (6 doubloons)'], ['Drewno 12', 'Timber 12'],
  ['Kapitan statku Zorza Katedry wrócił. Wyłowiła go Katedra ola.', 'The captain of Zorza Katedry is back. Rescued by the Cathedral ola.'],
  ['Kawałek Mapy Skarbu: 2 z 3. Szukaj w kręgu na karcie: Morze Pierwszej Mgły.', 'A piece of a Treasure Map: 2 of 3. Search the circle on the chart: Sea of First Mist.'],
  ['Na północnym zachodzie ktoś macha latarnią. To kapitan statku Perła z Katedry ola.', 'To the north-west, someone is waving a lantern. It is the captain of Perła of the Cathedral ola.'],
  ['Port kupił połów za 14 dublonów. Nowe w Atlasie Ryb: Pręgowiec, Węgorz Mgły.', 'The port bought the catch for 14 doubloons. New in the Fish Atlas: Bandfin, Mist Eel.'],
  ['Kadłub 40 z 85, maszt złamany', 'Hull 40 of 85, mast broken'], ['Dziura w kadłubie. Zostały 2 próby.', 'A hole in the hull. 2 lives left.'], ['Runda 1: Łódź Pierwszego Poranka 1 do 4 Lina z Mgły. 1 do 4 (przewaga żywiołu +2)', 'Round 1: Boat of the First Morning 1 to 4 Rope of Mist. 1 to 4 (elemental edge +2)'], ['Kapitan Arkadiusz\nPewny siebie. Prowadzi obecnością, nie rozkazem.', 'Captain Arkadiusz\nSure of himself. He leads by presence, not by orders.'],
  ['Kapitan uratował się na tratwie i dryfuje gdzieś na tym morzu. Sakiewka i talia zostają z Tobą. Ładownia przepadła.', 'The captain escaped on a raft and is drifting somewhere on this sea. Your purse and deck stay with you. The hold is lost.'],
  [' Do ładowni: drewno 3, żelazo 1.', ' Into the hold: timber 3, iron 1.'], ['Jakieś imię', 'Jakieś imię'], ['12:30', '12:30'],
]) assert.equal(t(a), b);
{ const od = performance.now(); for (let i = 0; i < 2000; i++) t(`Kapitan statku Numer ${i} jest na pokładzie.`); const ms = (performance.now() - od) / 2000; assert.ok(ms < 2, `za wolno: ${ms} ms na zdanie`); }
console.log(`język: ${Object.keys(en).length} angielskich tekstów, wszystkie sprawdzenia przeszły`);
