# 📦 Wzór dziennej paczki kart — One Jo-Puso

> Projekt Rady 7 z 2026-11-27 („Przebudzenie Latarni"), przepisany do formatu, który **kod sprawdza**.
> Kod: `src/karty/pakiet.ts`. Przykład: `src/dane/pakiet-01-przebudzenie-latarni.json`.
> Test: `npm test` → `pakiet: wszystkie sprawdzenia przeszły`.

## Zasada

**Jedna karta ma cztery odbicia.** To nie są cztery karty — to ta sama karta w czterech
rzadkościach, każde mocniejsze i z własnym efektem. Dlatego plik opisuje `versions`, a nie gotowe
karty. Gra sprasowuje wylosowane odbicie do zwykłej karty dopiero przy otwarciu paczki.

| rzadkość | nazwa Rady | wygląd | szansa | do siły |
|---|---|---|---|---|
| `zwykla` | Materiał | zwykła ramka | 60% | +0 |
| `szlachetna` | Aether | złota ramka, lekki połysk | 25% | +1 |
| `neonowa` | HArCNe | pulsująca poświata | 12% | +2 |
| `suwerenna` | 0.00G | złoto-indygo holografia | 3% | +2 |

Szanse muszą sumować się do 100 — pilnuje tego test.

## Plik paczki

```json
{
  "packId": "pack_02_nazwa_dnia",
  "dzien": "2026-11-28",
  "opis": "Jedno zdanie: co ta paczka wnosi.",
  "doUstalenia": ["Czego jeszcze nie wiemy — wprost, nie w domyśle."],
  "cards": [
    {
      "id": "nazwa_karty",
      "name": "Nazwa Karty",
      "element": "ogien",
      "rodzaj": "ekwipunek",
      "opis": "Jedno–dwa zdania. To, co gracz czyta na karcie.",
      "obraz": "karty/nazwa_karty.png",
      "oncePerScene": false,
      "versions": {
        "zwykla":     { "power": 4, "effect": null },
        "szlachetna": { "power": 5, "effect": "dice_bonus_1" },
        "neonowa":    { "power": 6, "effect": "reveal_fog_2_on_win" },
        "suwerenna":  { "power": 6, "effect": "quantum_tunnel" }
      }
    }
  ]
}
```

- `packId` — małe litery, cyfry, `-`, `_`, 3–64 znaki.
- `dzien` — data `RRRR-MM-DD`. Karta nosi ją potem przy sobie.
- `element` — `woda`, `ogien`, `powietrze`, `ziemia`, `cisza`. Koło przewag: **woda > ogień > powietrze > ziemia > woda**, a **cisza nie wygrywa i nie przegrywa** (runda przestaje istnieć).
- `rodzaj` — `postac`, `ekwipunek`, `statek`, `budynek`, `skarb`, `mapa`, `owoc`. Bez tego pola: `ekwipunek`.
- `obraz` — **względna ścieżka do pliku w grze** (`karty/....png`). Bez `..`, bez adresu z sieci. Brak obrazu nie blokuje karty.
- `power` — 0–8. **0 = karta, która nie bije** (tak działa cisza).
- 1–24 kart w paczce.

## Czego kod nie przepuści

1. **Efekt spoza listy** — odmowa z wypisaną listą znanych kodów. Sam ładny napis nic nie zrobi.
2. **Brak któregoś odbicia** — szanse obiecują cztery, więc mają być cztery.
3. **Mocniejsze odbicie słabsze od poprzedniego** — suwerenna karta nie jest karą za szczęście.
4. **Siła poza 0–8**, zła data, złe `id`, ta sama karta dwa razy w paczce.
5. **Ścieżka obrazu wychodząca poza grę.**

## Lista efektów (zamknięta)

Kod zna **kod efektu**, nie zdanie o nim. Dopisujesz efekt? Najpierw do `EFEKTY` w `pakiet.ts` i do
kodu, który go wykonuje — w tej kolejności. `dziala: false` znaczy: karta wchodzi do gry, ale efekt
jeszcze śpi, i gra mówi to w konsoli przy starcie, zamiast udawać.

**Stół:** `cancel_round` ✅ · `cancel_round_light_1` ✅ · `clear_anal_shiza` ✅ · `peek_enemy_card` ✅ ·
`any_element` ✅ · `strip_element_bonus` ✅ · `strip_special_effect` ✅ · `hand_plus_1` ✅ ·
`next_card_plus_1` ✅ · `draw_resource_on_win` ✅ · `dublony_20_on_silence` ✅ · `see_3_and_swap` ✅ ·
`refresh_discarded_1` ✅ · `equalize_hand` ✅ · `pure_power_and_draw` ✅ · `extra_card_on_peace` ✅ ·
`peaceful_trade_and_map_piece` ✅

**Wyspa:** `dice_bonus_1` ✅ · `extra_move` ✅ · `double_market_gain` ✅ · `dice_bonus_1_and_fog_2` ✅ ·
`repair_and_extra_move` ✅ · `negative_to_bonus_2` ✅ · `no_backtrack_1_turn` ✅ ·
`ignore_negative_fields` ✅ · `free_mooring` ✅ · `jump_to_port` ✅ · `choose_board_direction` ✅

**Morze:** `reveal_fog_1` ✅ · `reveal_fog_2_on_win` ✅ · `reveal_island_secret` ✅ · `quantum_tunnel` ✅

✅ = gra naprawdę to wykonuje — **32 z 32**, stan 2026-11-27, fala 4. Rejestr nie ma już ani
jednego śpiącego kodu, więc gra nie wypisuje nic przy starcie. **Mechanizm zostaje**: jutrzejsza
paczka stada znowu przyniesie kod, którego gra nie wykonuje — wtedy `dziala: false` i konsola
znowu to powie. To nie jest przełącznik do wyłączenia, tylko sposób, żeby nigdy nie udawać.

### Co znaczy „działa" przy każdym z nich

- `any_element` — karta liczy się jako żywioł, który bije to, co leży naprzeciwko. **Nie bije ciszy.**
- `strip_special_effect` — zdejmuje efekt, ale **nie żywioł**: Złota Pauza działa przez to, CZYM karta jest.
  Zdjęty efekt **nie wynosi też nic poza stół**: premia do kości, Targ, tarcza na sztorm — nic.
  Stół mówi o tym osobnym, czerwonym wierszem, bo strata przemilczana wygląda jak zepsuta karta.
- `pure_power_and_draw` odziera przeciwnika z iluzji **tak samo poza starciem** — ale dwa Odejmowania
  naprzeciwko siebie **nie znoszą się**: karta, która przestaje być sobą wobec własnego odbicia, jest zepsuta.
- `hand_plus_1` działa od następnej rundy do końca spotkania; `next_card_plus_1` tylko na jedną kartę.
- `draw_resource_on_win` płaci 25 dublonów za **wygraną** rundę, `dublony_20_on_silence` — 20 za **ciszę**.
  Żadna z nich nie płaci za cudzą rundę.
- Premie wychodzące poza stół (kości, mgła, Targ) wykonują się **przy zamknięciu stołu** i zużywają
  się **raz**, na najbliższej wizycie na wyspie. Karta ma działać raz, nie być stałą premią.
- `reveal_fog_*` odkrywa **dalej, niż sięga wzrok** — inaczej karta nie odkrywałaby ani jednego kafelka.
- `cancel_round_light_1` i `clear_anal_shiza` robią ciszę **z efektu**, nie z żywiołu — i dlatego
  `strip_special_effect` potrafi je zdjąć. Ciszy z ŻYWIOŁU karty nie zdejmuje nic.
- Tarcze na sztorm (`no_backtrack_1_turn`, `ignore_negative_fields`, `negative_to_bonus_2`,
  `clear_anal_shiza`) **nie zużywają się na spokojnej wyspie** — czekają na sztorm, a nie na wizytę.
  Premia do kości i podwójny Targ dalej zużywają się na najbliższej wizycie.

## 🏴 Czym grają obce załogi

Cztery z dziesięciu kart w `karty-obce.json` noszą efekt — i **tylko takie, które rozstrzygają się
w samym `starcie`**. W rejestrze mają znacznik `obustronny: true`:

| karta | efekt | co robi przy stole |
|---|---|---|
| Hak Bosmana | `strip_special_effect` | zdejmuje efekt Twojej karty — razem z tym, co miała wynieść poza stół |
| Skrzynia Bez Dna | `strip_element_bonus` | zabiera przewagę żywiołu |
| Lina z Mgły | `any_element` | liczy się jako żywioł, który bije to, co położyłeś |
| Żeglarz Bez Imienia | `cancel_round` | Złota Pauza: runda przestaje istnieć |

⚠️ **Reszty efektów obcej załodze dać NIE WOLNO.** Premie — kości, Targ, mgła, tarcze, dobieranie —
wykonuje `main.ts` **dla gracza**: bot nie ma sakiewki, nie schodzi na wyspę i nie ma Składnicy.
Karta z takim efektem w ręce bota byłaby napisem na kartonie, więc gra wypisuje ją w konsoli
(`jednostronneEfekty`) zamiast udawać. U gracza — zdobyta jako stawka albo na Targu — działa normalnie.

⚠️ **Bot sięga po te karty, bo ocenia je z tego, co WIDZIAŁ.** Hak Bosmana (siła 3) nie wyszedłby
nigdy przed Latarenką (siła 4), więc zdejmowanie efektu jest warte tyle co przewaga żywiołu — ale
dopiero wtedy, gdy gracz **pokazał**, że gra efektami. `cancel_round` nie dostaje nic: opłaca się
przegrywającemu, a tego bot z zagranych kart gracza nie wyczyta, więc zgadywanie udawałoby wiedzę.

## 🂠 Ręka, Składnica i dobieranie (fala 3)

Do ręki przy stole wchodzą **4 karty** (o jedną więcej niż rund), reszta grywalnych leży na
**Składnicy** i czeka. Kolejność jest ta sama, co w talii: **najpierw pokład, potem plecak** — to
gracz ustawia w panelu talii, co ma pod ręką. Ręka **nie dopełnia się sama**: dobieranie to jest
dokładnie to, co dają karty.

Ręka obcej załogi ma **swój rozmiar (3–5), z jej ziarna** — przy jednym stole jest ciaśniej niż
przy innym. Bez tego „równoważy zasoby" nie miałoby czego wyrównywać.

- `refresh_discarded_1` — wraca **ostatnia inna** zagrana karta. Karta nie wskrzesza samej siebie,
  bo jedna karta rozgrywałaby wtedy cały stół.
- `equalize_hand` — to karta **doganiającego**: gdy masz tyle samo kart, nie robi nic i mówi to wprost.
- `pure_power_and_draw` — zostaje **sama siła bazowa**: bez żywiołów, bez premii z ręki, bez efektów
  po obu stronach. Ciszy z żywiołu to nie dotyka — cisza nie jest iluzją, tylko tym, czym karta jest.
- `see_3_and_swap` — trzy karty przeciwnika i **jedna** wymiana; oddana idzie na **spód** Składnicy.

- `extra_card_on_peace` — płaci za **pokój**, czyli za stół zakończony ciszą, a nie za zagranie.
- `draw_resource_on_win` — odkąd Składnica istnieje, **dobiera naprawdę**; pusty stos płaci 25 dublonami.

## 🗺️⚓🧭🌀 Mapa, cumowanie, pierścień i tunel (fala 4)

**⚓ Cumowanie kosztuje.** Każda wyspa bierze **8–24 dublony** za przybicie — z własnego ziarna, więc
ta sama wyspa bierze zawsze tyle samo i da się policzyć, czy warto tam wracać. Pusta sakiewka **nie
zamyka wyspy**: cumujesz na dziko, wyspa bierze, co masz, i masz **o jeden rzut mniej**. Gra, która
nie wpuszcza spłukanego gracza na brzeg, zatrzymuje się na dobre.

**🧭 Pierścień ma dwie strony.** Pionek domyślnie idzie zgodnie z numerami pól; Kompas Własnego Kursu
pozwala **zawrócić**. Wtedy sztorm też zdmuchuje w drugą stronę — przeciw Twojemu kursowi, a nie
„w dół numerów". Inaczej zawrócenie byłoby sposobem na to, żeby sztorm podwoził w stronę portu.

**🗺️ Mapa Jo-Puso ma cztery fragmenty.** Liczba wzięta z tego, co w grze da się zrobić: obcych
załóg jest **sześć**, a z jedną gra się raz — siedem fragmentów byłoby obietnicą bez pokrycia.
Fragment odsłania wyspę **NAJDALSZĄ** od statku (tym różni się od sekretu wyspy, który odsłania
najbliższą). Pełna mapa stawia na miejscach **wszystkie pozostałe wyspy**; otwarte morze zostaje
zamglone, bo odkrywanie morza jest nagrodą za żeglowanie, nie za mapę.

- `free_mooring` — jedno przybicie bez opłaty. Zużywa się na najbliższej wyspie, jak premia do kości.
- `jump_to_port` — pionek staje na **wybranym** Porcie i **rzut Ci zostaje**. Gdyby zużywał rzut,
  byłby zwykłym rzutem z wybranym celem. Niewykorzystany **nie wraca** na następną wyspę: Port jest
  na każdym pierścieniu, więc to decyzja gracza, a nie pech — inaczej niż tarcza, która czeka na sztorm.
- `choose_board_direction` — jedno zawrócenie na wizytę; kierunek widać w pasku zawsze, nie tylko po zmianie.
- `peaceful_trade_and_map_piece` — **rozbraja całe spotkanie**: stół kończy się w tej chwili i kończy
  się POKOJEM, choćbyś prowadził 2:0. To jest cena — **stawki nie bierze nikt**. Załoga gaśnie na
  morzu tak samo jak po Owocu, więc Światło i paczka za pokój idą tą samą, sprawdzoną drogą.
  Do tego otwarty handel (Targ bez oddawania karty) i fragment mapy.
- `quantum_tunnel` — prowadzi **między dwiema odkrytymi wyspami**: trzeba stać przy jednej i wybrać
  drugą. „Bez zużycia tury" na morzu, gdzie tur nie ma, znaczy: bez żeglugi — i **bez mgły odkrytej
  po drodze**. To jest cena skrótu i okno mówi o niej, zanim gracz kliknie.

## 🌪️ Sztorm i ⚪ Światło (fala 2)

Na pierścieniu każdej wyspy stoją **dwa pola Sztormu**. Sztorm **nie wykonuje się sam** — staje nad
polem i czeka, bo pole, które samo zabiera, nie jest polem, tylko podatkiem. Póki czeka, nie ma
następnego rzutu, a wizyta się nie kończy.

Przyjęty sztorm robi trzy rzeczy naraz: **zabiera 5–20 dublonów**, **cofa pionek o 2–4 pola**
(pole, na które Cię zdmuchnął, nic nie daje — sztorm nie wręcza prezentów) i **łamie jedną kartę na
pokładzie** — tę najbardziej wystawioną, czyli dającą najwięcej na morzu. Połamana karta leży dalej
na pokładzie, ale **nie liczy się ani jedną liczbą**: prędkość spada, widać mniej. Naprawia ją
`repair_and_extra_move`. Liczby sztormu idą z ziarna wyspy, więc ta sama wyspa ma ten sam sztorm.

**Światło** to jedyna waluta, której nie zdobywa się wygrywaniem: rodzi się tam, gdzie starcie
przestało być starciem — z Owocu na morzu (`żywa cisza`) i z karty `cancel_round_light_1`.
Jeden punkt **ucisza sztorm**: pole milknie do końca wizyty, nic nie tracisz i nie cofasz się.
Wyspa tego nie pamięta — przy następnym przybiciu sztorm wraca.

## Jak paczka trafia do gracza

Paczka należy się **za to, co gracz zrobił** — nigdy „za nic". Dziś działają dwa powody z trzech,
które podała Rada: **odkrycie nowej wyspy** i **spotkanie rozwiązane bez walki** (Owoc). Trzeci —
zbudowanie Księgozbioru — czeka.

W paczce są **3 karty**.

### ⚗️ Alchemia Przetopu — co z dublami

Dubel nie jest śmieciem, jest rudą. **Trzy duble tej samej karty w tej samej rzadkości przetapiają
się w jedną sztukę odbicie wyżej**: 3 Materiały → 1 Aether, 3 Aethery → 1 HArCNe, 3 HArCNe → 1 0.00G.
Dubel czeka na stosie, aż uzbiera się trzeci — gra pokazuje `na stos do przetopu: 2/3`.

**0.00G nie ma dokąd iść w górę**, więc jego dubel idzie od razu w złoto: **+150 dublonów**.
Każdy inny dubel ma przycisk „weź złoto" — **15 / 35 / 80** — dla tych, którzy wolą mieć teraz
niż mieć lepiej. To WYBÓR gracza, nie domyślna droga.

## Droga paczki do gry

0. Paczka 01 „Przebudzenie Latarni" jest **zamknięta**: 10 kart (8 Rady + Kompas Własnego Kursu i Promień Sojuszu).
1. **Katedra składa szkic** — `POST /api/jo-puso/szkic` (`services/PaczkaJoPuso.js`): kompletny szkielet
   z kodami efektów **z tego rejestru**, który gra naprawdę wykonuje. Szkic nosi znacznik `DO NAPISANIA`
   i sam z siebie **nie wejdzie** do gry.
2. **Stado dopisuje słowa** — nazwy i opisy kart. To jedyne, czego w szkicu nie ma.
3. **Brama sprawdza widełkami SAMEJ GRY** — Katedra czyta `src/karty/pakiet.ts` i `model.ts` wprost,
   bez kopii zasad po swojej stronie. Paczka z błędem nie staje nawet w kolejce i mówi dlaczego.
4. **Suweren przyjmuje w 📥 Izbie zgód** — ✓ zapisuje `src/dane/pakiet-NN-nazwa.json` w grze. Przyjęcie
   sprawdza paczkę **od nowa**: zgoda sprzed tygodnia nie jest zgodą na dzisiejszy stan gry. Commit zostaje Suwerenowi.
5. Paleta dorysowuje obrazy. Karta bez obrazu gra od razu, ze znakiem rodzaju.

Szczegóły bramy: `TeO_Genesis/services/PaczkaJoPuso.js` — i to ona, nie ten plik, jest prawdą o tym, co przejdzie.
