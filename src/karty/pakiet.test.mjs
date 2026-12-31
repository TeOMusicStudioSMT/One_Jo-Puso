import assert from 'node:assert/strict';
import { sprawdzKarte, RZADKOSCI } from './model.ts';
import { sprawdzPakiet, zlozPakiety, spioceEfekty, doKarty, wylosujOdbicie, otworzPaczke, przetop, zIdOdbicia, daSiePrzetopic, ODBICIA, EFEKTY, KART_W_PACZCE, DUBEL_NA_DUBLONY, DO_PRZETOPU, ODBICIE_WYZEJ } from './pakiet.ts';
import pierwsza from '../dane/pakiet-01-przebudzenie-latarni.json' with { type: 'json' };

// szanse Rady sumują się do stu — inaczej losowanie obiecuje coś, czego nie rozdaje
assert.equal(RZADKOSCI.reduce((a, r) => a + ODBICIA[r].szansa, 0), 100);

// pierwsza paczka Rady przechodzi widełki w całości
assert.deepEqual(sprawdzPakiet(pierwsza), [], 'paczka 01 odrzucona');
assert.equal(pierwsza.cards.length, 10, 'paczka 01 domknięta: 8 kart Rady + 2 od Załogi Przymierza');

// ...a każda jej wersja daje KARTĘ, którą przyjmuje reszta gry
for (const k of pierwsza.cards) {
  for (const r of RZADKOSCI) {
    const karta = doKarty(k, r, pierwsza.dzien);
    assert.ok(karta, `${k.id}.${r}: brak wersji`);
    assert.deepEqual(sprawdzKarte(karta), [], `${k.id}.${r}: ${JSON.stringify(sprawdzKarte(karta))}`);
    assert.equal(karta.rzadkosc, r);
  }
}

// dwa odbicia tej samej karty to DWIE karty — inaczej lepsze po cichu podmieniałoby to, co gracz ma
const a = doKarty(pierwsza.cards[1], 'zwykla', pierwsza.dzien);
const b = doKarty(pierwsza.cards[1], 'suwerenna', pierwsza.dzien);
assert.notEqual(a.id, b.id);
assert.ok(b.przyStole.sila >= a.przyStole.sila);

// efekt spoza rejestru = odmowa z listą znanych; sam ładny napis nic nie zrobi
const zPrzemytem = JSON.parse(JSON.stringify(pierwsza));
zPrzemytem.cards[0].versions.suwerenna.effect = 'natychmiast_wygrywasz';
const powody = sprawdzPakiet(zPrzemytem);
assert.ok(powody.some((p) => p.includes('nie istnieje')), powody.join('; '));

// siła poza skalą odpada
const zaMocna = JSON.parse(JSON.stringify(pierwsza));
zaMocna.cards[0].versions.zwykla.power = 99;
assert.ok(sprawdzPakiet(zaMocna).some((p) => p.includes('power')));

// mocniejsze odbicie nie może być słabsze — suwerenna karta nie jest karą za szczęście
const odwrotna = JSON.parse(JSON.stringify(pierwsza));
odwrotna.cards[0].versions.suwerenna.power = 1;
assert.ok(sprawdzPakiet(odwrotna).some((p) => p.includes('słabsza')));

// brak jednego odbicia = odmowa: szanse obiecują cztery, więc mają być cztery
const bezNeonu = JSON.parse(JSON.stringify(pierwsza));
delete bezNeonu.cards[2].versions.neonowa;
assert.ok(sprawdzPakiet(bezNeonu).some((p) => p.includes('brak wersji')));

// karta w paczce dwa razy
const zDublem = JSON.parse(JSON.stringify(pierwsza));
zDublem.cards.push(JSON.parse(JSON.stringify(zDublem.cards[0])));
assert.ok(sprawdzPakiet(zDublem).some((p) => p.includes('dwa razy')));

// 🏁 Efekty, których gra nie wykonuje, są WYPISANE, a nie przemilczane. Od fali 4 paczka 01 nie
// ma już ani jednego takiego efektu — i to właśnie sprawdzamy, zamiast kasować test.
// ⚠️ Mechanizm zostaje: następna paczka stada znowu przyniesie kody, których kod nie zna.
const spiace = spioceEfekty(pierwsza);
assert.deepEqual(spiace, [], `paczka 01 miała budzić wszystko, a śpi: ${spiace.join(', ')}`);
assert.ok(spiace.every((e) => EFEKTY[e] && !EFEKTY[e].dziala));
assert.ok(Object.values(EFEKTY).every((e) => e.dziala), 'cały rejestr efektów jest wykonywany');
// ⚠️ Efekt spoza rejestru dalej NIE WCHODZI — to jest druga bramka i ona musi zostać otwarta
// na odmowę, bo jutrzejsza paczka stada napisze kod, którego gra nie zna.
const zObcymKodem = JSON.parse(JSON.stringify(pierwsza));
zObcymKodem.cards[0].versions.zwykla.effect = 'natychmiast_wygrywasz';
assert.ok(sprawdzPakiet(zObcymKodem).some((p) => p.includes('natychmiast_wygrywasz')));

// losowanie odbicia trzyma się szans: przy los()≈0 wypada zwykła, przy ≈1 suwerenna
assert.equal(wylosujOdbicie(() => 0), 'zwykla');
assert.equal(wylosujOdbicie(() => 0.999999), 'suwerenna');

// paczka daje trzy karty
const paczka = otworzPaczke(pierwsza, new Set(), () => 0.1);
assert.equal(paczka.karty.length + paczka.duble.length, KART_W_PACZCE);

// dubel nie znika po cichu — wraca jako dublony i paczka o tym mówi
const znana = doKarty(pierwsza.cards[Math.floor(0.1 * pierwsza.cards.length)], 'zwykla', pierwsza.dzien);
const zDublami = otworzPaczke(pierwsza, new Set([znana.id]), () => 0.1);
assert.ok(zDublami.duble.length >= 1, 'ten sam los ma dać tę samą kartę');
assert.equal(zDublami.dublony, zDublami.duble.reduce((s, d) => s + d.dublony, 0));
assert.equal(zDublami.duble[0].dublony, DUBEL_NA_DUBLONY[zDublami.duble[0].karta.rzadkosc]);

// ⚗️ Alchemia Przetopu: trzy duble = jedna sztuka odbicie wyżej
assert.deepEqual(przetop(3, 'zwykla'), { sztuk: 1, reszta: 0, na: 'szlachetna' });
assert.deepEqual(przetop(7, 'szlachetna'), { sztuk: 2, reszta: 1, na: 'neonowa' });
assert.deepEqual(przetop(2, 'zwykla'), { sztuk: 0, reszta: 2, na: 'szlachetna' });
// suwerennego nie ma w co przetopić — wyżej już nic nie ma
assert.deepEqual(przetop(9, 'suwerenna'), { sztuk: 0, reszta: 9, na: null });
assert.equal(daSiePrzetopic('suwerenna'), false);
assert.equal(daSiePrzetopic('neonowa'), true);
assert.equal(ODBICIE_WYZEJ.neonowa, 'suwerenna');
assert.equal(DO_PRZETOPU, 3);

// liczby złota od Rady
assert.deepEqual(DUBEL_NA_DUBLONY, { zwykla: 15, szlachetna: 35, neonowa: 80, suwerenna: 150 });

// id z odbiciem rozkłada się z powrotem na kartę paczki — bez tego nie ma czego przetapiać
const rozlozone = zIdOdbicia(pierwsza, 'luneta_belli#neonowa');
assert.equal(rozlozone.karta.id, 'luneta_belli');
assert.equal(rozlozone.rzadkosc, 'neonowa');
assert.equal(zIdOdbicia(pierwsza, 'nie_ma_takiej#neonowa'), null);
assert.equal(zIdOdbicia(pierwsza, 'luneta_belli#zlota'), null);

// karty Załogi Przymierza są w puli i przechodzą jak każda inna
for (const id of ['kompas_wlasnego_kursu', 'promien_sojuszu']) {
  const k = pierwsza.cards.find((c) => c.id === id);
  assert.ok(k, `brak karty ${id}`);
  assert.equal(k.versions.suwerenna.power, 6);
}

// wszystkie paczki idą do jednej puli: zła odpada z powodem, a zajęte id karty zostaje przy pierwszej
const druga = { ...pierwsza, packId: 'druga', cards: [{ ...pierwsza.cards[0], id: 'nowa_karta', en: { name: 'New card', opis: 'A new card.' } }, pierwsza.cards[1]] };
const pula = zlozPakiety({ 'b.json': druga, 'a.json': pierwsza, 'c.json': { packId: 'x' } });
assert.equal(pula.pakiet.cards.length, pierwsza.cards.length + 1); assert.equal(pula.pakiet.packId, pierwsza.packId); assert.deepEqual(pula.odrzucone.map((o) => o.plik), ['b.json', 'c.json']);
assert.equal(zlozPakiety({}).pakiet, null); assert.ok(sprawdzPakiet({ ...druga, cards: [{ ...druga.cards[0], en: { name: 'New' } }] }).some((p) => p.includes('en potrzebuje')));

console.log('pakiet: wszystkie sprawdzenia przeszły');
