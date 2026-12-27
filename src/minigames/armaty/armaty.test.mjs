/** 💥 Pojedynek armatni: tor, wiatr, fala, maszty i rywal, z którym da się wygrać. */
import assert from 'node:assert/strict';
import { losowanie } from '../../swiat/losowanie.ts';
import { lot, RUND, skalaY, SZKODA, utworzPojedynek, utworzStrzelca } from './armaty.ts';
const morze = { wiatr: 0, skala: { x: 0, h: 8, s: 5 }, fala: 3 }, ok = () => ({ gracz: { nazwa: 'a', x: -28, kadlub: 100, maks: 100, maszt: 2 }, rywal: { nazwa: 'b', x: 28, kadlub: 100, maks: 100, maszt: 2 } }), c = (kat, sila, kula = 'kula', przechyl = 0) => ({ kat, sila, kula, przechyl });
const daleko = (m, x) => lot(m, ok(), 'gracz', x).tor.at(-1)[0];
assert.ok(daleko(morze, c(45, 60)) > daleko(morze, c(45, 40))); assert.ok(daleko({ ...morze, wiatr: 2 }, c(60, 40)) > daleko({ ...morze, wiatr: -2 }, c(60, 40)), 'wiatr niesie kulę'); assert.notEqual(daleko(morze, c(45, 40)), daleko(morze, c(45, 40, 'kula', 4)), 'fala rusza lufą');
assert.equal(lot(morze, ok(), 'gracz', c(12, 60)).w.co, 'skala', 'płaski strzał rozbija się o skałę'); assert.ok(skalaY(morze, 0) > 6);
// strzał lustrzany leci lustrzanie: nikt nie ma przewagi strony
const a = lot(morze, ok(), 'gracz', c(50, 55)).tor.at(-1), b = lot(morze, ok(), 'rywal', c(50, 55)).tor.at(-1); assert.ok(Math.abs(a[0] + b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6);
const znajdz = (co, kula) => { for (let kat = 20; kat < 76; kat++) for (let s = 30; s <= 100; s++) { const l = lot(morze, ok(), 'gracz', c(kat, s, kula)); if (l.w.co === co) return { c: c(kat, s, kula), w: l.w }; } return null; };
assert.ok(znajdz('kadlub', 'kula').w.szkoda >= SZKODA.kula.kadlub); assert.equal(znajdz('maszt', 'lancuch').w.zlamany, true); assert.equal(znajdz('maszt', 'kula').w.zlamany, false);
let p = utworzPojedynek({ ziarno: 3, gracz: { nazwa: 'a', kadlub: 100 }, rywal: { nazwa: 'b', kadlub: 100 } }); assert.equal(p.tura(), 'gracz'); const x0 = p.okrety.gracz.x; assert.ok(p.manewr(1)); assert.ok(p.okrety.gracz.x > x0); assert.equal(p.tura(), 'rywal'); p.okrety.rywal.maszt = 0; assert.equal(p.manewr(1), false, 'bez masztu nikt nie płynie');
p.poddaj(); assert.equal(p.koniec(), 'rywal'); assert.equal(p.strzel(c(45, 50)), null);
// dwóch rywali na setki partii: pojedynek zawsze się kończy, lepszy wygrywa częściej, ale nie zawsze
const wyn = (g, r) => { let w = 0; for (let z = 1; z <= 60; z++) { const los = losowanie(z * 77), q = utworzPojedynek({ ziarno: z, gracz: { nazwa: 'a', kadlub: 100 }, rywal: { nazwa: 'b', kadlub: 100 } }), s = { gracz: utworzStrzelca(g), rywal: utworzStrzelca(r) }; let n = 0; while (!q.koniec()) { assert.ok(++n <= RUND * 2 + 1); const x = s[q.tura()].cel(q, los); if (x === 'manewr') q.manewr(1); else q.strzel(x); } if (q.koniec() === 'gracz') w++; } return w; };
const slaby = wyn(1, 4), mocny = wyn(4, 1); assert.ok(slaby > 0 && mocny < 60 && mocny > slaby + 20, `${slaby} ${mocny}`);
// 🔩 armaty statku gracza dokładają szkody jego kuli, nie rywala i nie łańcuchowi
{ const m = { wiatr: 0, skala: { x: 0, h: -50, s: 1 }, fala: 0 }, ok = (dziala) => ({ gracz: { nazwa: 'a', x: -28, kadlub: 100, maks: 100, maszt: 2, dziala }, rywal: { nazwa: 'b', x: 28, kadlub: 100, maks: 100, maszt: 0 } }), szkoda = (kto, kula, d) => { for (let sila = 25; sila <= 100; sila += 0.5) { const w = lot(m, ok(d), kto, { kat: 45, sila, kula, przechyl: 0 }).w; if (w.co === 'kadlub') return w.szkoda; } return null; };
  assert.equal(szkoda('gracz', 'kula', 10) - szkoda('gracz', 'kula', 0), 10); assert.equal(szkoda('gracz', 'lancuch', 10), szkoda('gracz', 'lancuch', 0)); }
console.log('armaty: wszystkie sprawdzenia przeszły');
