/** 🌀 Przeprawa: droga zawsze istnieje, przeszkody bolą, a skrzynie da się zebrać. */
import assert from 'node:assert/strict';
import { DLUGOSC, POL, sterBota, ulozCiesnine, wyplyn } from './przeprawa.ts';
const DT = 1 / 60, plyn = (c, ster, st = { wytrzymalosc: 0, zwrotnosc: 0 }) => { const r = wyplyn(c, st), z = []; let n = 0; while (!r.koniec && ++n < 60 * 150) z.push(...r.krok(DT, ster(r))); return { r, z }; };
let puste = 0, skrzyn = 0, krysztalow = 0, najdluzej = 0; const ran = [0, 0, 0];
for (const t of [1, 2, 3]) for (let s = 1; s <= 40; s++) {
  const c = ulozCiesnine(s, t); assert.deepEqual(JSON.parse(JSON.stringify(c)), JSON.parse(JSON.stringify(ulozCiesnine(s, t))), 'to samo ziarno daje tę samą cieśninę'); assert.ok(c.rafy.length > 25 && c.wiry.length >= 1, `${t}/${s}: ${c.rafy.length} raf, ${c.wiry.length} wirów`); for (let d = 0; d < DLUGOSC; d += 5) assert.ok(Math.abs(c.sciezka(d)) < POL - 1.5);
  const { r } = plyn(c, sterBota); assert.equal(r.koniec, 'port', `trudność ${t}, ziarno ${s}: korytarz musi być drożny`); ran[t - 1] += r.maks - r.kadlub; najdluzej = Math.max(najdluzej, r.czas); skrzyn += r.zebrane.size; krysztalow += c.skrzynie.filter((q) => q.co === 'krysztal').length;
  if (plyn(c, () => ({ bok: 0, gaz: 0 })).r.koniec === 'port') puste++;
}
console.log('rany bota na trudność', ran, 'bez steru dopływa', puste, 'z 120, najdłużej', najdluzej.toFixed(0), 's, skrzyń bota', (skrzyn / 120).toFixed(1), 'kryształów', krysztalow);
assert.ok(puste < 30, 'bez steru się nie dopływa'); assert.ok(najdluzej < 60); assert.ok(ran[2] / 40 < 1);
// rafa zabiera jeden punkt, potem chwila osłony; mocniejszy kadłub znosi więcej, a szybszy żagiel skraca drogę
const c = ulozCiesnine(3, 1), k = c.rafy[0], a = wyplyn(c, { wytrzymalosc: 0, zwrotnosc: 0 }); a.d = k.d - k.r - 0.5; a.x = k.x; assert.ok(a.krok(DT, { bok: 0, gaz: 0 }).some((z) => z.typ === 'rafa')); assert.equal(a.kadlub, 2); a.d = k.d; a.x = k.x; a.krok(DT, { bok: 0, gaz: 0 }); assert.equal(a.kadlub, 2, 'osłona po uderzeniu');
assert.equal(wyplyn(c, { wytrzymalosc: 3, zwrotnosc: 0 }).maks, 6); assert.ok(plyn(c, (r) => ({ ...sterBota(r), gaz: 1 })).r.czas < plyn(c, (r) => ({ ...sterBota(r), gaz: -1 })).r.czas);
const s = c.skrzynie[0], q = wyplyn(c, { wytrzymalosc: 0, zwrotnosc: 0 }); q.d = s.d - 0.5; q.x = s.x; q.krok(DT, { bok: 0, gaz: 0 }); assert.equal(q.lup[s.co], s.ile); q.krok(DT, { bok: 0, gaz: 0 }); assert.equal(q.lup[s.co], s.ile, 'skrzynia raz');
console.log('przeprawa: wszystkie sprawdzenia przeszły');
