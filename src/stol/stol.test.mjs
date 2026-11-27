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
const slabeReka = [k('p1', 1, 'woda'), k('p2', 1, 'woda', 'suwerenna'), k('p3', 1, 'woda')];
const stol = utworzStol(mocneReka, slabeReka, () => 0);
for (const id of ['g1', 'g2', 'g3']) assert.ok('runda' in stol.zagraj(id));
assert.equal(stol.stan().koniec, true);
assert.equal(stol.stan().zwyciezca, 'gracz');
assert.deepEqual(stol.punkty(), { gracz: 3, przeciwnik: 0, cisza: 0 });
const s = stol.stawka();
assert.equal(s.od, 'przeciwnik');
assert.equal(s.karta.rzadkosc, 'suwerenna', 'zwycięzca bierze najcenniejszą z POŁOŻONYCH');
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

// ✨ EFEKTY KART PRZY STOLE (fala 1) — karta z efektem to karta, która coś robi, a nie napis
const ke = (id, sila, zywiol, efekt) => ({ ...k(id, sila, zywiol), efekt });

// 🌉 Most Wiesia: liczy się jako żywioł, który bije to, co leży naprzeciwko
assert.equal(starcie(ke('most', 3, 'ziemia', 'any_element'), k('x', 4, 'ziemia')).wynik, 'gracz');
// ...ale nie wymyśla przewagi nad ciszą — ciszy nie bije nic
assert.equal(starcie(ke('most', 3, 'ziemia', 'any_element'), k('x', 1, 'cisza')).wynik, 'cisza');

// 🌀 Odejmowanie Oddi: zdejmuje przewagę żywiołu przeciwnika
// bez efektu woda bije ogień i wygrywa 6 do 5...
assert.equal(starcie(k('ogien', 5, 'ogien'), k('woda', 4, 'woda')).wynik, 'przeciwnik');
// ...a ze zdjętą przewagą liczą się same siły: 5 do 4
assert.equal(starcie(ke('oddi', 5, 'ogien', 'strip_element_bonus'), k('woda', 4, 'woda')).wynik, 'gracz');
const bezPrzewagi = starcie(k('woda', 3, 'woda'), ke('oddi', 2, 'ogien', 'strip_element_bonus'));
assert.equal(bezPrzewagi.gracz.przewaga, false, 'przewaga wody nad ogniem zdjęta');
assert.equal(bezPrzewagi.wynik, 'gracz', '3 do 2 bez premii');

// zdjęcie efektu specjalnego wyłącza cudzą sztuczkę...
const zdjety = starcie(ke('most', 3, 'ziemia', 'any_element'), ke('oddi', 4, 'ziemia', 'strip_special_effect'));
assert.equal(zdjety.gracz.przewaga, false);
assert.equal(zdjety.wynik, 'przeciwnik');
// ...ale CISZY nie zdejmuje: Złota Pauza działa przez to, CZYM karta jest
assert.equal(starcie(k('owoc', 0, 'cisza'), ke('oddi', 5, 'woda', 'strip_special_effect')).wynik, 'cisza');

// 🍲 Bigos: cała ręka +1 od następnej rundy; ✨ Promień: tylko następna karta
const bigos = utworzStol([ke('bigos', 1, 'woda', 'hand_plus_1'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 9, 'woda'), k('p2', 3, 'woda'), k('p3', 3, 'woda')], () => 0);
bigos.zagraj('bigos');
assert.equal(bigos.stan().premiaReki, 1);
assert.equal(bigos.zagraj('g2').runda.gracz.sila, 4, 'druga karta już z premią ręki');
assert.equal(bigos.zagraj('g3').runda.gracz.sila, 4, 'premia ręki zostaje do końca');

const promien = utworzStol([ke('promien', 1, 'woda', 'next_card_plus_1'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 9, 'woda'), k('p2', 3, 'woda'), k('p3', 3, 'woda')], () => 0);
promien.zagraj('promien');
assert.equal(promien.zagraj('g2').runda.gracz.sila, 4, 'następna karta +1');
assert.equal(promien.zagraj('g3').runda.gracz.sila, 3, 'ale tylko ta jedna');

// 💰 Promień Sojuszu płaci za CISZĘ, nie za każdą rundę
const zaCisze = utworzStol([ke('p', 3, 'cisza', 'dublony_20_on_silence'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 5, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
zaCisze.zagraj('p');
assert.equal(zaCisze.premie().dublony, 20);
const bezCiszy = utworzStol([ke('p', 3, 'woda', 'dublony_20_on_silence'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
bezCiszy.zagraj('p');
assert.equal(bezCiszy.premie().dublony, 0, 'wygrana to nie cisza');

// 🌊 Fala Pływu płaci za WYGRANĄ rundę
const zaWygrana = utworzStol([ke('fala', 5, 'woda', 'draw_resource_on_win'), k('g2', 1, 'woda'), k('g3', 1, 'woda')], [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
zaWygrana.zagraj('fala');
assert.equal(zaWygrana.premie().dublony, 25);

// 🎲 i 🌫️ premie, które stół WYNOSI poza stół
const wynios = utworzStol([ke('kompas', 3, 'woda', 'dice_bonus_1_and_fog_2'), ke('luneta', 3, 'woda', 'reveal_island_secret'), ke('iskra', 5, 'woda', 'reveal_fog_2_on_win')], [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
wynios.zagraj('kompas'); wynios.zagraj('luneta'); wynios.zagraj('iskra');
const pr = wynios.premie();
assert.equal(pr.rzutKostka, 1);
assert.equal(pr.mgla, 2);
assert.equal(pr.sekretWyspy, 1);

// 🔭 Luneta: po zagraniu widać kartę przeciwnika, a po następnym zagraniu już nie
const luneta = utworzStol([ke('luneta', 3, 'woda', 'peek_enemy_card'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 1, 'woda'), k('p2', 2, 'woda'), k('p3', 3, 'woda')], () => 0);
luneta.zagraj('luneta');
assert.ok(luneta.stan().podejrzana, 'Luneta pokazuje kartę przeciwnika');
luneta.zagraj('g2');
assert.equal(luneta.stan().podejrzana, null, 'podgląd gaśnie po zagraniu');

// stół bez żadnych efektów nie wynosi niczego — żadnych cichych premii
const czysty = utworzStol([k('g1', 3, 'woda'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
czysty.zagraj('g1'); czysty.zagraj('g2'); czysty.zagraj('g3');
assert.deepEqual(czysty.premie(), { dublony: 0, rzutKostka: 0, mgla: 0, sekretWyspy: 0, dodatkowyRuch: 0, podwojnyTarg: 0,
  swiatlo: 0, uciszenieSztormu: 0, bezCofania: 0, ignorujUjemne: 0, ujemneNaPremie: 0, naprawa: 0 });


// 🌪️⚪ FALA 2 — SZTORM I ŚWIATŁO

// ⚠️ SIŁA 0 TO NIE „nic”: karta, która jest ciszą albo nosi efekt, WCHODZI do ręki.
// Zmierzone na ekranie: Aksamitne Wspomnienie ma siłę 0 w każdym odbiciu i stary warunek
// (sila > 0) wyrzucał je z ręki — serce tej gry było nie do zagrania.
assert.equal(doStolu(k('owoc', 0, 'cisza')), true);
assert.equal(doStolu(ke('pauza', 0, 'woda', 'cancel_round')), true);
assert.equal(doStolu(k('zero', 0, 'woda')), false, 'samo zero nie ma po co siadać do stołu');

// ⏸️ Złota Pauza z EFEKTU: karta nie musi BYĆ ciszą, żeby ciszę zrobić
const pauza = utworzStol([ke('pauza', 3, 'woda', 'cancel_round_light_1'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 9, 'woda'), k('p2', 9, 'woda'), k('p3', 9, 'woda')], () => 0);
assert.equal(pauza.zagraj('pauza').runda.wynik, 'cisza', 'efekt anuluje rundę, choć żywioł to woda');
assert.equal(pauza.premie().swiatlo, 1, 'z ciszy zostaje Światło');

// ...ale TĘ ciszę da się zdjąć — w odróżnieniu od ciszy z żywiołu karty
const zdjetaPauza = starcie(ke('pauza', 2, 'woda', 'cancel_round'), ke('oddi', 4, 'woda', 'strip_special_effect'));
assert.equal(zdjetaPauza.wynik, 'przeciwnik', 'pauza z efektu ustępuje, cisza z żywiołu nigdy');

// ⚪ Światło NIE rodzi się z wygranej — tylko z rundy, która przestała istnieć
const zWygranej = utworzStol([k('g1', 9, 'woda'), k('g2', 9, 'woda'), k('g3', 9, 'woda')], [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
zWygranej.zagraj('g1');
assert.equal(zWygranej.premie().swiatlo, 0);

// 🌪️ Aksamitne Wspomnienie · HArCNe: cisza + uciszenie sztormu na wyspie
const ucisza = utworzStol([ke('wspomnienie', 3, 'woda', 'clear_anal_shiza'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 9, 'woda'), k('p2', 9, 'woda'), k('p3', 9, 'woda')], () => 0);
ucisza.zagraj('wspomnienie');
assert.equal(ucisza.premie().uciszenieSztormu, 1);

// ⚓ Kotwica Obecności · Aether płaci za WYGRANĄ rundę: tylko wtedy sztorm nie cofa
const kotwica = utworzStol([ke('kotwica', 9, 'ziemia', 'no_backtrack_1_turn'), k('g2', 1, 'ziemia'), k('g3', 1, 'ziemia')], [k('p1', 1, 'ziemia'), k('p2', 1, 'ziemia'), k('p3', 1, 'ziemia')], () => 0);
kotwica.zagraj('kotwica');
assert.equal(kotwica.premie().bezCofania, 1);
const kotwicaPrzegrana = utworzStol([ke('kotwica', 1, 'ziemia', 'no_backtrack_1_turn'), k('g2', 1, 'ziemia'), k('g3', 1, 'ziemia')], [k('p1', 9, 'ziemia'), k('p2', 9, 'ziemia'), k('p3', 9, 'ziemia')], () => 0);
kotwicaPrzegrana.zagraj('kotwica');
assert.equal(kotwicaPrzegrana.premie().bezCofania, 0, 'przegrana runda nie stawia kotwicy');

// 🛡️ tarcza na liczby, kara zamieniona w siłę i naprawa pokładu
const tarcze = utworzStol([ke('kotwica', 3, 'ziemia', 'ignore_negative_fields'), ke('kociolek', 3, 'ziemia', 'negative_to_bonus_2'), ke('iskra', 3, 'ogien', 'repair_and_extra_move')], [k('p1', 1, 'ziemia'), k('p2', 1, 'ziemia'), k('p3', 1, 'ziemia')], () => 0);
tarcze.zagraj('kotwica'); tarcze.zagraj('kociolek'); tarcze.zagraj('iskra');
const pt = tarcze.premie();
assert.equal(pt.ignorujUjemne, 1);
assert.equal(pt.ujemneNaPremie, 1);
assert.equal(pt.naprawa, 1);
assert.equal(pt.dodatkowyRuch, 1, 'Iskra naprawia I daje ruch');

// 🏝️→🎴 premia przyniesiona Z WYSPY wchodzi w pierwszą kartę i tylko w nią
const zWyspy = utworzStol([k('g1', 3, 'woda'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 9, 'woda'), k('p2', 9, 'woda'), k('p3', 9, 'woda')], () => 0, { silaNastepnej: 2 });
assert.equal(zWyspy.zagraj('g1').runda.gracz.sila, 5, 'kara ze sztormu wróciła jako siła');
assert.equal(zWyspy.zagraj('g2').runda.gracz.sila, 3, 'i zużyła się na jednej karcie');

console.log('stol: wszystkie sprawdzenia przeszły');
