import assert from 'node:assert/strict'; import { czyje, koniec, losowy, moznaPostawic, mysl, nowaPartia, POL, postaw, promienie, punkty, REKA, swiatlo } from './swiatla.ts';
import { oczyscMorze } from '../../zapis/zapis.ts';
for (let z = 1; z <= 200; z++) { const p = nowaPartia(z); assert.deepEqual(p, nowaPartia(z)); assert.equal(p.skaly.filter(Boolean).length, 3); assert.equal(p.boje.filter(Boolean).length, 2); assert.ok(!p.skaly.some((s, i) => s && p.boje[i]), 'boja na skale'); assert.ok(!p.skaly[12] && !p.boje[12]); }
// Światło słabnie o jeden, nie wychodzi za brzeg i zatrzymuje się na skale
const pusto = Array(POL).fill(false); assert.deepEqual(new Map(promienie(pusto, 12, 3)), new Map([[12, 3], [13, 2], [14, 1], [11, 2], [10, 1], [17, 2], [22, 1], [7, 2], [2, 1]])); assert.equal(promienie(pusto, 0, 4).length, 7); assert.equal(promienie(pusto, 4, 1).length, 1);
{ const s = [...pusto]; s[13] = true; assert.ok(!promienie(s, 12, 4).some(([q]) => q === 13 || q === 14)); }
// Równe światło nie daje pola nikomu, boja liczy się za dwa
{ const latarnie = Array(POL).fill(null); latarnie[10] = { kto: 0, n: 3 }; latarnie[14] = { kto: 1, n: 3 }; const boje = [...pusto]; boje[10] = true; const p = { skaly: pusto, boje, latarnie }, s = swiatlo(p); assert.equal(czyje(s, 12), null); assert.equal(czyje(s, 11), 0); const w = punkty(p); assert.equal(w[0], w[1] + 1); }
{ const p = nowaPartia(3), wolne = p.skaly.indexOf(false), q = postaw(p, { pole: wolne, n: 4 }); assert.equal(q.tura, 1); assert.equal(p.reka[0].length, REKA.length, 'stara partia zostaje nietknięta'); assert.ok(!moznaPostawic({ ...q, tura: 0 }, { pole: 24, n: 4 })); assert.throws(() => postaw(q, { pole: wolne, n: 1 })); assert.throws(() => postaw(p, { pole: p.skaly.indexOf(true), n: 1 })); }
// Partia zawsze się kończy, każdy ruch jest legalny, a rywale są coraz mocniejsi
const los = losowy(9), gra = (a, b, z) => { let p = nowaPartia(z), n = 0; while (!koniec(p)) { p = postaw(p, mysl(p, p.tura ? b : a, los)); n++; } assert.equal(n, 12); const [x, y] = punkty(p); return Math.sign(x - y); };
const pojedynek = (a, b) => { let w = 0; for (let z = 1; z <= 60; z++) w += gra(a, b, z * 31) - gra(b, a, z * 31); return w; }; assert.ok(pojedynek('bosman', 'mewa') > 25, 'bosman ma być mocniejszy od mewy'); assert.ok(pojedynek('latarniczka', 'bosman') > 25, 'latarniczka ma być mocniejsza od bosmana');
// Zapis: pole jest opcjonalne, a śmieci nie wchodzą
assert.equal('swiatla' in oczyscMorze({}, 24), false); assert.deepEqual(oczyscMorze({ swiatla: [2, '3', -5] }, 24).swiatla, [2, 3, 0]); assert.deepEqual(oczyscMorze({ swiatla: [1] }, 24).swiatla, [1, 0, 0]); assert.equal('swiatla' in oczyscMorze({ swiatla: 'x' }, 24), false);
console.log('światła portu: wszystkie sprawdzenia przeszły');
