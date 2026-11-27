import assert from 'node:assert/strict';
import { starcie, utworzStol, wybierzBot, doStolu, PREMIA_PRZEWAGI } from './stol.ts';

const k = (id, sila, zywiol, rzadkosc = 'zwykla') => ({
  id, rodzaj: 'ekwipunek', nazwa: id, opis: '', rzadkosc, pakiet: 'start',
  przyStole: sila === null ? undefined : { sila, zywiol },
  naMorzu: sila === null ? { predkosc: 1 } : undefined,
});

// siła rozstrzyga, gdy żywioły nic nie zmieniają
assert.equal(starcie(k('a', 4, 'woda'), k('b', 2, 'woda')).wynik, 'gracz');
assert.equal(starcie(k('a', 2, 'woda'), k('b', 4, 'woda')).wynik, 'przeciwnik');

// przewaga żywiołu odwraca wynik: woda bije ogień
const p = starcie(k('a', 2, 'woda'), k('b', 3, 'ogien'));
assert.equal(p.wynik, 'gracz');
assert.equal(p.gracz.sila, 2 + PREMIA_PRZEWAGI);
assert.ok(p.powod.includes('przewaga'));

// 🤫 cisza nie wygrywa i nie przegrywa — runda przestaje istnieć
const c = starcie(k('a', 1, 'cisza'), k('b', 5, 'ogien'));
assert.equal(c.wynik, 'cisza');
assert.ok(c.powod.includes('przestało istnieć'));
assert.equal(starcie(k('a', 5, 'ogien'), k('b', 1, 'cisza')).wynik, 'cisza');

// równo = nikt nie bierze
assert.equal(starcie(k('a', 3, 'woda'), k('b', 3, 'woda')).wynik, 'cisza');

// karta bez przyStole nie siada do stołu i nie wchodzi do ręki
assert.equal(doStolu(k('luneta', null, null)), false);
assert.equal(utworzStol([k('luneta', null, null)], [k('x', 2, 'woda')]).stan().rekaGracza.length, 0);

// bot gra przewagą nad tym, co gracz POKAZAŁ — nie zagląda mu w rękę
const wybor = wybierzBot([k('slaby-ale-bije', 2, 'woda'), k('mocny', 3, 'ziemia')], [k('zagrany', 1, 'ogien')], () => 0);
assert.equal(wybor.id, 'slaby-ale-bije');
assert.equal(wybierzBot([], [], () => 0), null);

// pełne starcie, które gracz WYGRYWA — i zabiera najcenniejszą kartę ze stołu przegranego
const mocneReka = [k('g1', 5, 'woda'), k('g2', 5, 'woda'), k('g3', 5, 'woda')];
const slabeReka = [k('p1', 1, 'woda'), k('p2', 1, 'woda', 'legendarna'), k('p3', 1, 'woda')];
const stol = utworzStol(mocneReka, slabeReka, () => 0);
for (const id of ['g1', 'g2', 'g3']) assert.ok('runda' in stol.zagraj(id));
assert.equal(stol.stan().koniec, true);
assert.equal(stol.stan().zwyciezca, 'gracz');
assert.deepEqual(stol.punkty(), { gracz: 3, przeciwnik: 0, cisza: 0 });
const s = stol.stawka();
assert.equal(s.od, 'przeciwnik');
assert.equal(s.karta.rzadkosc, 'legendarna', 'zwycięzca bierze najcenniejszą z POŁOŻONYCH');
assert.equal('odmowa' in stol.zagraj('g1'), true, 'zamknięty stół nie przyjmuje kart');

// ...i starcie, które gracz PRZEGRYWA. Gra, której nie da się przegrać, nie jest grą.
const przegrany = utworzStol([k('g1', 1, 'woda'), k('g2', 1, 'woda'), k('g3', 1, 'woda')], [k('p1', 4, 'woda'), k('p2', 4, 'woda'), k('p3', 4, 'woda')], () => 0);
for (const id of ['g1', 'g2', 'g3']) przegrany.zagraj(id);
assert.equal(przegrany.stan().zwyciezca, 'przeciwnik');
assert.equal(przegrany.stawka().od, 'gracz');

// remis całego stołu = nikt nic nie bierze
const remis = utworzStol([k('g1', 3, 'woda'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 3, 'woda'), k('p2', 3, 'woda'), k('p3', 3, 'woda')], () => 0);
for (const id of ['g1', 'g2', 'g3']) remis.zagraj(id);
assert.equal(remis.stan().zwyciezca, 'cisza');
assert.equal(remis.stawka(), null);

// krótsza ręka kończy stół wcześniej, zamiast zawieszać go w pół drogi
const krotki = utworzStol([k('g1', 5, 'woda')], [k('p1', 1, 'woda'), k('p2', 1, 'woda')], () => 0);
krotki.zagraj('g1');
assert.equal(krotki.stan().koniec, true);
assert.equal(krotki.stan().zwyciezca, 'gracz');

// karta, której nie ma w ręce, dostaje odmowę z powodem
assert.equal(utworzStol([k('g1', 2, 'woda')], [k('p1', 2, 'woda')]).zagraj('nie-ma').odmowa, 'Nie masz takiej karty w ręce.');

console.log('stol: wszystkie sprawdzenia przeszły');
