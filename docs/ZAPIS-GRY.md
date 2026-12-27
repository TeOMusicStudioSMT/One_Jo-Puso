# 💾 Zapis gry — One Jo-Puso

> Kod: `src/zapis/zapis.ts` (czysta logika), `src/zapis/zapisUi.ts` (pasek), wczytanie i zbieranie
> stanu w `src/main.ts`. Test: `npm test` → `zapis: wszystkie sprawdzenia przeszły`.

## Zasada

**Zapis jest ODBICIEM stanu gry, nie stanem.** Prawdę trzymają dalej moduły: talia, siatka mgły,
plansza, obce załogi. `zapis.ts` zamienia to w jedną płaską strukturę, którą da się zserializować,
sprawdzić i **odrzucić**. Gdyby moduły zaczęły czytać wprost z zapisu, zapis stałby się drugim
źródłem prawdy — a dwa źródła prawdy to zawsze jedno kłamstwo.

Leży w `localStorage` pod kluczem `one-jo-puso:zapis`. Jeden klucz, jedna gra. Około **8 KB**.

## Co jest zapisane

- **Talia:** pokład i plecak w całości, razem z kartami połamanymi przez sztorm.
- **Sakiewka i waluty:** dublony, Światło, fragmenty mapy Jo-Puso, przejścia Kwantowym Tunelem.
- **Mgła** — wszystkie 25 600 kafelków jako **bity w base64**. Lista numerów odkrytych kafelków
  ważyłaby dziesiątki razy więcej, a mapa po wczytaniu ma być ta sama **co do kafelka**.
- **Świat:** pozycja statku, które wyspy odkryte, co na nich stoi, kogo z nich zabrano.
- **Spotkania:** z kim już grano (`ograne`), kogo rozbrojono.
- **W locie:** premie wyniesione ze stołu i siła niesiona z wyspy na stół, stos dubli do przetopu.

- **Żywe Morze** (pole `morze`, opcjonalne): rozgłos, oddane relikwie, przeszukane wraki, skrzynie w lochach
  i baza. Zapis sprzed 2026-12-27 go nie ma i wchodzi z czystym kontem.
- **Areny Wyzwań** (`morze.areny`, opcjonalne): pary `[id, próby]`, 1–3 to wykorzystane próby, 9 to arena zdobyta.
  Ostatnie 40. Starszy zapis bez tego pola wczytuje się normalnie.
- **Przygoda** (pole `przygoda`, opcjonalne, Etap 3): statek w formacie [STATEK-GRV.md](STATEK-GRV.md), materiały, budynki,
  miejsce bazy i **odłożone karty mórz**. Zapis zawsze leży na jednym morzu; to, z którego odpływasz, idzie do `odlozone`
  z własną mgłą, wyspami i wrakami, a po powrocie wraca co do kafelka. `przygoda.morze` gra czyta, zanim zbuduje świat,
  bo od niego zależą ziarna. Zapis sprzed Etapu 3 wchodzi na pierwsze morze i dostaje po 2 drewna za każdą odkrytą wyspę.
- **Rozbitkowie** (`przygoda.rozbitkowie`, opcjonalne): kapitanowie, którzy czekają na tratwach, z morzem, miejscem i tym, co uratowali.
  `przygoda.wDoku` to lokalna łódź, która czeka, gdy płyniesz statkiem ze Skarbca. Oba pola są opcjonalne, `WERSJA` zostaje 1.

## Czego NIE ma — i dlaczego

- **Otwartych okien.** Stół, plansza wyspy i paczka giną z odświeżeniem. Załoga, z którą zaczęło się
  grać, **zostaje ograna**: z jedną gra się raz i odświeżenie strony tego nie cofa, bo inaczej byłby
  to sposób na powtarzanie rozdania do skutku.
- **Pozycji obcych statków i okrętów w pościgu.** Krążą po swoich wodach z własnego ziarna; po wczytaniu są tam, gdzie
  niesie je czas, a nie tam, gdzie stały. Nic z tego nie wynika dla gracza.
- **Czasu odnowienia zdolności załogi** (Kurs Serca, Iskra w Kotle). Po wczytaniu są gotowe.

## Czego kod nie przepuści

Zapis wchodzi **cały albo wcale** — pół stanu gry jest gorsze niż żaden, bo wygląda na działające.

1. **Zapis z innego świata.** Niesie ze sobą ziarna wysp i obcych oraz bok siatki. Inne ziarno =
   wyspy leżą gdzie indziej, a statek wylądowałby na środku lądu. Odmowa, nie „prawie dobrze".
2. **Zapis z innej wersji** (`WERSJA` w `zapis.ts`). Podbija się ją, gdy kształt zapisu przestaje
   pasować. Stary zapis wtedy nie wchodzi **i mówi dlaczego**.
3. **Uszkodzony plik** — zepsuty JSON, brak talii, brak mgły.
4. **Karta spoza widełek.** Zapis to plik, który da się otworzyć i przepisać, więc karty z niego
   przechodzą przez `przyjmijKarty` tak samo jak paczka dnia. „+99 do prędkości" nie wchodzi do gry
   tylko dlatego, że leżało w magazynie — gra wypisuje odrzuconą kartę w konsoli i gra dalej.

**Odrzuconego zapisu gra NIE KASUJE.** To gracz decyduje, czy go nadpisać — pierwszy zapis zrobi to
sam, ale do tego czasu plik leży nietknięty.

## Kiedy się zapisuje

Co **3 sekundy**, jeśli cokolwiek się zmieniło (ta sama treść nie jest przepisywana), oraz zawsze
przy wychodzeniu ze strony — `pagehide` i schowanie karty, bo `beforeunload` nie łapie telefonu,
który uśpił przeglądarkę.

## Pasek na dole ekranu

`💾 zapisano 18:54:40` — i to jest cała obietnica. **Nieudany zapis musi być widać**: pełny magazyn
albo tryb prywatny pokazuje `⚠️ zapis się nie udał: …` na czerwono. Gra, która po cichu przestała
zapisywać, jest gorsza niż gra bez zapisu — gracz dowiaduje się o stracie dopiero przy odświeżeniu.

Po wczytaniu pasek trzyma `💾 wczytano grę z …` przez **10 sekund**, zanim pierwszy automatyczny
zapis go zmieni. Zmierzone na ekranie: bez tego powitanie znikało po trzech sekundach, zanim gracz
zdążył zobaczyć, że gra go pamięta.

**🗑️ Od nowa** kasuje zapis i przeładowuje stronę — po **drugim** kliknięciu w ciągu 5 sekund.
Jeden klik obok kasowałby godziny żeglugi bez odwrotu. Przeładowanie, a nie składanie świata od zera
w locie: druga ścieżka startu gry to drugi zestaw błędów.
