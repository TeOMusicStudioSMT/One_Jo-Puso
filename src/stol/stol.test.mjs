import assert from 'node:assert/strict';
import { starcie, utworzStol, wybierzBot, doStolu, PREMIA_PRZEWAGI, RECE } from './stol.ts';
import { ileKartObcych, rekaObcych, jednostronneEfekty } from './taliaObcych.ts';
import { EFEKTY, obustronny } from '../karty/pakiet.ts';
import { przyjmijKarty } from '../karty/model.ts';
import obce from '../dane/karty-obce.json' with { type: 'json' };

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
  swiatlo: 0, uciszenieSztormu: 0, bezCofania: 0, ignorujUjemne: 0, ujemneNaPremie: 0, naprawa: 0, dodatkowaKarta: 0,
  rozbrojenie: 0, fragmentMapy: 0, darmoweCumowanie: 0, skokDoPortu: 0, wyborKierunku: 0, tunel: 0 });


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


// 🂠 FALA 3 — RĘKA, SKŁADNICA I DOBIERANIE

// do ręki wchodzi RECE kart W PODANEJ KOLEJNOŚCI (pokład, potem plecak), reszta na Składnicę
const szeroka = utworzStol(
  [k('g1', 3, 'woda'), k('g2', 3, 'woda'), k('g3', 3, 'woda'), k('g4', 3, 'woda'), k('g5', 3, 'woda'), k('g6', 3, 'woda')],
  [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
assert.equal(szeroka.stan().rekaGracza.length, RECE, 'ręka ma rozmiar, inaczej dobieranie nic nie znaczy');
assert.deepEqual(szeroka.stan().rekaGracza.map((x) => x.id), ['g1', 'g2', 'g3', 'g4']);
assert.deepEqual(szeroka.stan().stos.map((x) => x.id), ['g5', 'g6'], 'reszta czeka na Składnicy');

// 🍲 Kociołek Jadziuni · Aether: wraca ostatnia INNA zagrana karta — karta nie wskrzesza sama siebie
const odrzucone = utworzStol([k('g1', 3, 'woda'), ke('kociolek', 3, 'ziemia', 'refresh_discarded_1'), k('g3', 3, 'woda')], [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
odrzucone.zagraj('g1');
odrzucone.zagraj('kociolek');
assert.ok(odrzucone.stan().rekaGracza.some((x) => x.id === 'g1'), 'zużyta karta wraca na rękę');
assert.ok(!odrzucone.stan().zagraneGracza.some((x) => x.id === 'g1'), 'i znika z odrzuconych');
assert.ok(odrzucone.stan().dobrane.join(' ').includes('g1'));

const sama = utworzStol([ke('kociolek', 3, 'ziemia', 'refresh_discarded_1'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
sama.zagraj('kociolek');
assert.ok(!sama.stan().rekaGracza.some((x) => x.id === 'kociolek'), 'nie wskrzesza samej siebie');
assert.ok(sama.stan().dobrane.join(' ').includes('nie ma co wracać'));

// 🌊 Fala Pływu · 0.00G: dociąga do ręki przeciwnika...
const rownowaga = utworzStol(
  [ke('fala', 3, 'woda', 'equalize_hand'), k('g2', 3, 'woda'), k('g3', 3, 'woda'), k('g4', 3, 'woda'), k('g5', 3, 'woda')],
  [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda'), k('p4', 1, 'woda'), k('p5', 1, 'woda')], () => 0);
assert.equal(rownowaga.stan().stos.length, 1);
rownowaga.zagraj('fala');
assert.equal(rownowaga.stan().rekaGracza.length, rownowaga.stan().rekaPrzeciwnika.length, 'ręce wyrównane');
assert.equal(rownowaga.stan().stos.length, 0);

// ...ale przy równych rękach NIE udaje, że coś dała
const bezPotrzeby = utworzStol([ke('fala', 3, 'woda', 'equalize_hand'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
bezPotrzeby.zagraj('fala');
assert.ok(bezPotrzeby.stan().dobrane.join(' ').includes('tyle samo'));

// pusta Składnica mówi o tym wprost, zamiast milczeć
const pustaSkladnica = utworzStol([ke('oddi', 5, 'woda', 'pure_power_and_draw'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
pustaSkladnica.zagraj('oddi');
assert.ok(pustaSkladnica.stan().dobrane.join(' ').includes('Składnica pusta'));

// 🌊 Odejmowanie Oddi · 0.00G: zostaje SAMA SIŁA BAZOWA — bez żywiołów, premii i efektów
const golaSila = starcie(ke('oddi', 5, 'woda', 'pure_power_and_draw'), k('ziemia', 4, 'ziemia'), 3);
assert.equal(golaSila.wynik, 'gracz', 'ziemia bije wodę, ale nie wtedy, gdy nie ma żywiołów');
assert.equal(golaSila.gracz.sila, 5, 'premia z ręki też jest iluzją');
assert.equal(golaSila.przeciwnik.przewaga, false);
assert.ok(golaSila.powod.includes('sama siła'));
// cisza z ŻYWIOŁU jest silniejsza niż odarcie z iluzji — cisza to nie iluzja, tylko to, CZYM karta jest
assert.equal(starcie(k('owoc', 0, 'cisza'), ke('oddi', 5, 'woda', 'pure_power_and_draw')).wynik, 'cisza');
// ...a zdjęty efekt oddaje żywiołom ich przewagę
assert.equal(starcie(ke('oddi', 5, 'woda', 'pure_power_and_draw'), ke('x', 4, 'ziemia', 'strip_special_effect')).wynik, 'przeciwnik');

// 🔭 Luneta Belli · 0.00G: trzy karty przeciwnika i JEDNA wymiana na wierzch Składnicy
const luneta3 = utworzStol(
  [ke('luneta', 3, 'powietrze', 'see_3_and_swap'), k('g2', 3, 'woda'), k('g3', 3, 'woda'), k('g4', 3, 'woda'), k('g5', 9, 'woda')],
  [k('p1', 1, 'woda'), k('p2', 2, 'woda'), k('p3', 3, 'woda'), k('p4', 1, 'woda')], () => 0);
luneta3.zagraj('luneta');
assert.equal(luneta3.stan().podejrzane3.length, 3, 'widać trzy karty, nie całą rękę');
assert.equal(luneta3.stan().doWymiany, 1);
const rekaPrzed = luneta3.stan().rekaGracza.length;
const w = luneta3.wymien('g2');
assert.equal(w.wzieta.id, 'g5', 'bierzesz wierzch Składnicy');
assert.equal(luneta3.stan().rekaGracza.length, rekaPrzed, 'wymiana nie zmienia liczby kart');
assert.equal(luneta3.stan().stos[luneta3.stan().stos.length - 1].id, 'g2', 'oddana idzie na SPÓD');
assert.ok('odmowa' in luneta3.wymien('g3'), 'jedna karta, jedna wymiana');

// ✨ Promień Sojuszu · 0.00G płaci za POKÓJ, a nie za zagranie
const pokoj = utworzStol([ke('promien', 3, 'cisza', 'extra_card_on_peace'), k('g2', 1, 'woda'), k('g3', 1, 'woda')], [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
pokoj.zagraj('promien'); pokoj.zagraj('g2'); pokoj.zagraj('g3');
assert.equal(pokoj.stan().zwyciezca, 'cisza');
assert.equal(pokoj.premie().dodatkowaKarta, 1);
const wojna = utworzStol([ke('promien', 9, 'woda', 'extra_card_on_peace'), k('g2', 9, 'woda'), k('g3', 9, 'woda')], [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
wojna.zagraj('promien'); wojna.zagraj('g2'); wojna.zagraj('g3');
assert.equal(wojna.stan().zwyciezca, 'gracz');
assert.equal(wojna.premie().dodatkowaKarta, 0, 'wygrany stół to nie pokój');

// 🌊 „dobierasz 1 zasób ze Składnicy" dobiera NAPRAWDĘ, a pusty stos płaci złotem
const zeSkladnicy = utworzStol(
  [ke('fala', 5, 'woda', 'draw_resource_on_win'), k('g2', 1, 'woda'), k('g3', 1, 'woda'), k('g4', 1, 'woda'), k('g5', 7, 'woda')],
  [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
zeSkladnicy.zagraj('fala');
assert.equal(zeSkladnicy.premie().dublony, 0, 'skoro było co dobrać, złota nie ma');
assert.ok(zeSkladnicy.stan().rekaGracza.some((x) => x.id === 'g5'));

// 🂠 ręka obcej załogi ma SWÓJ rozmiar (3–5) — inaczej „równoważy zasoby" nie ma czego wyrównywać
for (const id of ['obca-1', 'obca-2', 'obca-3', 'obca-4', 'obca-5', 'obca-6']) {
  const ile = ileKartObcych(id);
  assert.ok(ile >= 3 && ile <= 5, `${id}: ${ile}`);
  assert.equal(ileKartObcych(id), ile, 'ta sama załoga, ta sama ręka');
}
assert.ok(new Set(['obca-1', 'obca-2', 'obca-3', 'obca-4', 'obca-5', 'obca-6'].map(ileKartObcych)).size > 1, 'nie wszystkie załogi siadają tak samo');


// 🗺️⚓🧭🌀 FALA 4 — MAPA, CUMOWANIE, PIERŚCIEŃ I TUNEL

// te cztery tylko wynoszą ładunek poza stół — i robią to przez zagranie, nie przez wygraną
const ladunek = [
  ['free_mooring', 'darmoweCumowanie'],
  ['jump_to_port', 'skokDoPortu'],
  ['choose_board_direction', 'wyborKierunku'],
  ['quantum_tunnel', 'tunel'],
];
for (const [efekt, pole] of ladunek) {
  const s = utworzStol([ke('x', 3, 'woda', efekt), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
  s.zagraj('x');
  assert.equal(s.premie()[pole], 1, `${efekt} → ${pole}`);
}

// 🕊️ Aksamitne Wspomnienie · 0.00G: rozbraja CAŁE spotkanie — stół kończy się w tej chwili i POKOJEM
const rozbrojenie = utworzStol(
  [k('g1', 9, 'woda'), k('g2', 9, 'woda'), ke('aksamit', 0, 'cisza', 'peaceful_trade_and_map_piece')],
  [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
rozbrojenie.zagraj('g1');
rozbrojenie.zagraj('g2');
assert.equal(rozbrojenie.punkty().gracz, 2, 'prowadzisz 2:0...');
assert.equal(rozbrojenie.stan().koniec, false);
rozbrojenie.zagraj('aksamit');
assert.equal(rozbrojenie.stan().koniec, true, 'rozbrojenie kończy stół NATYCHMIAST');
// ⚠️ ...i kończy go POKOJEM, choćbyś prowadził. To jest cena: stawki nie bierze nikt.
assert.equal(rozbrojenie.stan().zwyciezca, 'cisza');
assert.equal(rozbrojenie.stawka(), null);
assert.equal(rozbrojenie.punkty().gracz, 2, 'wygrane rundy zostają w zapisie — nie przepisujemy historii');
const poRozbrojeniu = rozbrojenie.premie();
assert.equal(poRozbrojeniu.rozbrojenie, 1);
assert.equal(poRozbrojeniu.fragmentMapy, 1, 'fragment mapy Jo-Puso');
assert.equal(poRozbrojeniu.podwojnyTarg, 1, 'otwarty handel = Targ bez oddawania karty');

// ⚠️ i w drugą stronę: bez ciszy nie ma rozbrojenia. Karta płaci za POKÓJ, nie za zagranie.
const bezPokoju = utworzStol([ke('aksamit', 7, 'woda', 'peaceful_trade_and_map_piece'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 1, 'woda'), k('p2', 1, 'woda'), k('p3', 1, 'woda')], () => 0);
bezPokoju.zagraj('aksamit');
assert.equal(bezPokoju.stan().koniec, false, 'wygrana runda nie rozbraja nikogo');
assert.equal(bezPokoju.premie().rozbrojenie, 0);
assert.equal(bezPokoju.premie().fragmentMapy, 0);


// 🚫 ZDJĘTY EFEKT NIE WYNOSI NIC POZA STÓŁ
// Dziura znaleziona po fali 4: `poZagraniu` czytało `karta.efekt` wprost, więc karta zdjęta przy
// starciu i tak dokładała premię na wyspę. „Zdejmuję efekt" było prawdą tylko w tej połowie,
// którą gracz widzi.

// starcie mówi WPROST, które kody się utrzymały
const kto = starcie(ke('luneta', 3, 'woda', 'dice_bonus_1'), ke('oddi', 4, 'ziemia', 'strip_special_effect'));
assert.deepEqual(kto.efekty, { gracz: null, przeciwnik: 'strip_special_effect' });
assert.deepEqual(
  starcie(ke('luneta', 3, 'woda', 'dice_bonus_1'), k('zwykla', 4, 'ziemia')).efekty,
  { gracz: 'dice_bonus_1', przeciwnik: null });

// 🔭 premia do kości ZNIKA razem z efektem — i stół mówi, czyja to sprawka
const zdjetaPremia = utworzStol([ke('luneta', 3, 'woda', 'dice_bonus_1'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [ke('oddi', 4, 'ziemia', 'strip_special_effect')], () => 0);
zdjetaPremia.zagraj('luneta');
assert.equal(zdjetaPremia.premie().rzutKostka, 0, 'zdjęty efekt nie dokłada do kości');
assert.equal(zdjetaPremia.stan().zdjete.length, 1, 'strata nie jest przemilczana');
assert.ok(zdjetaPremia.stan().zdjete[0].includes('luneta'));

// ...a bez zdejmowania ta sama karta dalej działa — poprawka nie wyłączyła efektów
const calaPremia = utworzStol([ke('luneta', 3, 'woda', 'dice_bonus_1'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [k('p1', 1, 'ziemia')], () => 0);
calaPremia.zagraj('luneta');
assert.equal(calaPremia.premie().rzutKostka, 1);
assert.deepEqual(calaPremia.stan().zdjete, []);

// 🌊 Odejmowanie Oddi odziera z iluzji TAKŻE poza starciem
const przezOddi = utworzStol([ke('luneta', 3, 'woda', 'dice_bonus_1'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [ke('oddi', 4, 'ziemia', 'pure_power_and_draw')], () => 0);
przezOddi.zagraj('luneta');
assert.equal(przezOddi.premie().rzutKostka, 0);
assert.equal(przezOddi.stan().zdjete.length, 1);

// ⚠️ CISZA Z ŻYWIOŁU ZOSTAJE, ale wypłata za nią znika razem z efektem. To nie jest sprzeczność:
// cisza jest tym, CZYM karta przeciwnika jest, a premia była tym, co robiła moja.
const ciszaBezZaplaty = utworzStol([ke('bigos', 3, 'woda', 'dublony_20_on_silence'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [ke('mgla', 4, 'cisza', 'strip_special_effect')], () => 0);
const rc = ciszaBezZaplaty.zagraj('bigos');
assert.equal(rc.runda.wynik, 'cisza', 'ciszy z żywiołu nie zdejmuje nic');
assert.equal(ciszaBezZaplaty.premie().dublony, 0, 'ale 20 dublonów za nią już nie ma');

// 🌊 zdjęte Odejmowanie Oddi NIE DOBIERA — karta, która przestała działać, przestaje działać cała
const oddiZdjete = utworzStol(
  [ke('oddi', 5, 'woda', 'pure_power_and_draw'), k('g2', 3, 'woda'), k('g3', 3, 'woda'), k('g4', 3, 'woda'), k('g5', 3, 'woda')],
  [ke('x', 4, 'ziemia', 'strip_special_effect')], () => 0);
assert.equal(oddiZdjete.stan().stos.length, 1);
oddiZdjete.zagraj('oddi');
assert.equal(oddiZdjete.stan().stos.length, 1, 'nic nie dobrano');
assert.deepEqual(oddiZdjete.stan().dobrane, []);

// ⚠️ ...ale DWA Odejmowania naprzeciwko siebie się NIE znoszą: każde robi swoje
const oddiNaOddi = utworzStol(
  [ke('oddi', 5, 'woda', 'pure_power_and_draw'), k('g2', 3, 'woda'), k('g3', 3, 'woda'), k('g4', 3, 'woda'), k('g5', 3, 'woda')],
  [ke('oddi2', 5, 'ziemia', 'pure_power_and_draw')], () => 0);
oddiNaOddi.zagraj('oddi');
assert.equal(oddiNaOddi.stan().stos.length, 0, 'własne odbicie nie odbiera karcie jej roboty');

// 🂠 kanał strat jest OSOBNY od kanału dobierania i czyści się co rundę
const czystyKanal = utworzStol([ke('luneta', 3, 'woda', 'dice_bonus_1'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [ke('oddi', 4, 'ziemia', 'strip_special_effect'), k('p2', 1, 'woda')], () => 0);
czystyKanal.zagraj('luneta');
assert.equal(czystyKanal.stan().zdjete.length, 1);
czystyKanal.zagraj('g2');
assert.deepEqual(czystyKanal.stan().zdjete, [], 'strata dotyczy JEDNEJ rundy');


// 🏴 OBCE ZAŁOGI MAJĄ EFEKTY — ale tylko takie, które ktoś po ich stronie wykona

const pulaObcych = przyjmijKarty(obce.karty, obce.pakiet);
assert.equal(pulaObcych.odrzucone.length, 0, JSON.stringify(pulaObcych.odrzucone));

// ⚠️ Nie udajemy: karta obcej załogi nosi WYŁĄCZNIE efekt rozstrzygany w samym starciu. Premie
// (kości, Targ, mgła, tarcze, dobieranie) wykonuje gra DLA GRACZA — bot nie ma sakiewki ani wyspy.
assert.deepEqual(jednostronneEfekty(pulaObcych.karty), [],
  'obca karta z efektem, którego nikt nie wykona, to napis na kartonie');
const zEfektem = pulaObcych.karty.filter((x) => x.efekt);
assert.ok(zEfektem.length >= 3, `obce załogi mają grać czymś: ${zEfektem.length}`);
assert.ok(zEfektem.every((x) => EFEKTY[x.efekt] && EFEKTY[x.efekt].dziala));
// ...i nie wszystkie naraz — stół, na którym każda karta coś zdejmuje, przestaje być stołem
assert.ok(zEfektem.length < pulaObcych.karty.length / 2);

// mechanizm łapie podróbkę: efekt JEDNOSTRONNY w ręce obcych zostaje nazwany
assert.deepEqual(
  jednostronneEfekty([{ ...k('x', 3, 'woda'), nazwa: 'Fałszywa Kostka', efekt: 'dice_bonus_1' }]),
  ['Fałszywa Kostka (dice_bonus_1)']);
assert.equal(obustronny('dice_bonus_1'), false);
assert.equal(obustronny('strip_special_effect'), true);

// 🪝 Hak Bosmana ROBI SWOJE po stronie obcych: premia gracza przepada
const hak = pulaObcych.karty.find((x) => x.efekt === 'strip_special_effect');
const przyHaku = utworzStol([ke('luneta', 3, 'woda', 'dice_bonus_1'), k('g2', 3, 'woda'), k('g3', 3, 'woda')], [hak], () => 0);
przyHaku.zagraj('luneta');
assert.equal(przyHaku.premie().rzutKostka, 0, 'obca załoga zdejmuje efekt naprawdę');
assert.ok(przyHaku.stan().zdjete[0].includes(hak.nazwa));

// ⚓ Żeglarz bez Imienia: runda przy nim przestaje istnieć
const zeglarz = pulaObcych.karty.find((x) => x.efekt === 'cancel_round');
assert.equal(starcie(k('mocna', 8, 'ogien'), zeglarz).wynik, 'cisza');

// 🧰 Skrzynia bez Dna zabiera przewagę żywiołu
const skrzynia = pulaObcych.karty.find((x) => x.efekt === 'strip_element_bonus');
const bezPrzewagiGracza = starcie(k('woda', 3, 'woda'), skrzynia);
assert.equal(bezPrzewagiGracza.gracz.przewaga, false, 'ziemia nie dostaje już darmowej przewagi');

// ⚠️ Żywioł pokazanej karty (ziemia) nie daje przewagi ŻADNEJ z dwóch — żeby test mówił
// o efektach, a nie o kole żywiołów.
// 🤖 Bot NAPRAWDĘ sięga po te karty — inaczej „obce załogi mają efekty" byłoby napisem.
// Zdejmowanie efektu ma sens tylko wtedy, gdy gracz POKAZAŁ, że gra efektami:
const mocniejsza = k('latarenka', 4, 'ogien');
assert.equal(wybierzBot([mocniejsza, hak], [k('zwykla', 3, 'ziemia')], () => 0).id, mocniejsza.id,
  'przeciw karcie bez efektu bot bierze mocniejszą');
assert.equal(wybierzBot([mocniejsza, hak], [ke('zefektem', 3, 'ziemia', 'dice_bonus_1')], () => 0).id, hak.id,
  'ale gdy gracz pokazał efekt — sięga po Hak');

// ⚠️ Złotej Pauzy bot NIE przecenia: opłaca się przegrywającemu, a tego z zagranych kart nie wyczyta.
assert.equal(wybierzBot([mocniejsza, zeglarz], [ke('zefektem', 3, 'ziemia', 'dice_bonus_1')], () => 0).id, mocniejsza.id);

// 🏴 ręka obcej załogi dalej jest TA SAMA dla tej samej załogi, choć w puli są teraz efekty
assert.deepEqual(
  rekaObcych(pulaObcych.karty, 'obca-2', 4).map((x) => x.id),
  rekaObcych(pulaObcych.karty, 'obca-2', 4).map((x) => x.id));

console.log('stol: wszystkie sprawdzenia przeszły');
