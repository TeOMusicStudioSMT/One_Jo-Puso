// 🤖 Towarzysz: numer z listy, odporność na gadatliwy model, taktyka jako zapas i stół z prawdziwych kart.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { odczytajWybor, ponumeruj, prosbaMorza, prosbaStolu, prosbaWyspy, taktyka, wagaKarty } from './wybor.ts';
import { skrotRuchu } from './towarzysz.ts';
import { przyjmijKarty } from '../karty/model.ts';
import { doStolu, utworzStol } from '../stol/stol.ts';
const m = ponumeruj([{ opis: 'A', co: 'a', waga: 1 }, { opis: 'B', co: 'b', waga: 5 }, { opis: 'C', co: 'c', waga: 5 }]);
assert.equal(odczytajWybor('<think>{"nr":1}</think> Jasne! ```json\n{"nr": 2, "mysl": "bo {tak}"}\n```', m).wybor.co, 'b');
assert.throws(() => odczytajWybor('{"nr": 9}', m), /nie ma na liście/); assert.throws(() => odczytajWybor('płynę na północ', m), /obiekt JSON/); assert.equal(taktyka(m).co, 'b');
assert.ok(odczytajWybor(`{"nr":1,"mysl":"${'słowo '.repeat(60)}"}`, m).mysl.length <= 170);
const dane = (f) => { const d = JSON.parse(fs.readFileSync(new URL(`../dane/${f}.json`, import.meta.url), 'utf8')); return przyjmijKarty(d.karty, d.pakiet).karty; }, moje = [...dane('karty-start'), ...dane('karty-rada7')].filter(doStolu), ich = dane('karty-obce').filter(doStolu).slice(0, 4), s = utworzStol(moje, ich, () => 0);
for (let i = 0; i < 3 && !s.stan().koniec; i++) { const p = prosbaStolu(s.stan(), s.punkty()); assert.equal(p.mozliwosci.length, s.stan().rekaGracza.length); assert.match(p.prompt, /Runda \d z 3/); assert.ok(!p.prompt.includes('undefined')); const r = s.zagraj(s.stan().rekaGracza[taktyka(p.mozliwosci).co].id); assert.ok('runda' in r); }
const f = { tytul: 'Wyspa 3', pasek: '50 dublonów', wiesc: '', przed: ['Port', 'Sztorm'], dublony: 50 };
assert.equal(taktyka(prosbaWyspy(f, [{ napis: 'Postaw: Latarnia (40 dublonów)', opis: '' }, { napis: 'Rzuć kośćmi', opis: '' }]).mozliwosci).co, 0); assert.equal(taktyka(prosbaWyspy(f, [{ napis: 'Postaw: Port (80 dublonów)', opis: '' }, { napis: 'Rzuć kośćmi', opis: '' }]).mozliwosci).co, 1);
assert.match(prosbaMorza({ wyspy: 1, wysp: 24, cisi: 0, zalog: 6, dublony: 0, swiatlo: 0, zostalo: 40, poklad: [], ostatnie: [] }, [{ opis: 'Płyń', co: { typ: 'mgla', x: 1, z: 1 }, waga: 1 }]).prompt, /1\. Płyń/); assert.ok(dane('karty-start').some((k) => wagaKarty(k) > 0));
assert.equal(skrotRuchu('Przybij do wyspy 5 (12 m na wschód): kości, Port'), 'Przybij do wyspy 5'); assert.equal(skrotRuchu('Zagraj: Luneta (siła 2, woda): widzisz (3) karty'), 'Zagraj: Luneta'); assert.equal(skrotRuchu('Podpłyń do obcej załogi (11 m na wschód) i usiądź do kart o jedną kartę'), 'Podpłyń do obcej załogi i usiądź do kart o jedną kartę');
console.log('✅ towarzysz: wybór z listy, taktyka i prośby z prawdziwych kart');
