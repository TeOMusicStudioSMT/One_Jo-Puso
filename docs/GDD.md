<!-- Kopia do czytania. Źródło: gdd.json w Katedrze (Game Studio → Reżyser, Żywe Drzewo Katedry). Stan z 2026-12-27. -->

# One Jo-Puso: Piraci Latarni

Żegluga, odkrywanie i gra karciana. Widok 2,5D z góry na morze, stół karciany z bliska. Platformy: przeglądarka, telefon.

## Wizja

Piracka przygoda, w której największą mocą jest cisza. Archipelag śpi pod mgłą, a statek niesie latarnię. Owoc Aksamitne Wspomnienie nie wygrywa bitew: sprawia, że przestają istnieć.

Gra ma chodzić z pliku, lokalnie, bez płatnych API i bez klucza.

TRZY ETAPY WIELKIEJ PRZYGODY MORSKIEJ (Suweren, 27.12.2026): 1. Żywe Morze: statki, które Cię widzą, list gończy i trzy typy wysp. 2. Nowe tryby walki: pojedynek armatni, abordaż i codzienna arena od Stada. 3. Przeprawa na nową kartę mórz i rozbudowa własnej bazy. Cisza zostaje najmocniejszą mocą: każde starcie dalej można zamienić w Światło.

## Mechanika

PĘTLA: morze, wyspa, kości, karty, z powrotem na morze.

ŻEGLUGA: kliknięcie albo ster, z bezwładnością prawdziwego żaglowca. Mgła znika wokół statku, brzegi zatrzymują.
WYSPA: pierścień 16 pól i dwie kości, ze sztormem po drodze. Nowa wyspa daje paczkę kart.
STÓŁ: gra karciana z botem na tych samych zasadach. Siedem rodzajów kart i 32 działające efekty.
OWOC (F): starcie zamienia się w Światło.
TALIA: łódź ma tyle koi, ile załogi udźwignie. Alchemia Przetopu przerabia zbędne karty.
MINI-GRY wpina się w gniazdo bez dotykania reszty gry.

ŻYWE MORZE (Etap 1, w grze):
KRĄG CZUJNOŚCI: każdy statek ma na wodzie promień wykrywania. W kręgu rośnie pasek „widzi Cię”, potem zaczyna się pościg, a burta w burtę otwiera starcie. Powolna żegluga zmniejsza krąg, a odpłynięcie gubi pościg.
CZTERY TYPY STATKÓW: Marynarka (szuka według gwiazdek), Piraci (łup i karta), Widma (trzy relikwie, do opieczętowania jako przedmioty GRV), Wraki (skarb albo zasadzka).
LIST GOŃCZY, 1–7 GWIAZDEK: więcej gwiazdek to więcej okrętów, większe klasy, szybsze rozkazy i szerszy krąg. Żaden okręt nie jest szybszy od podstawowej łodzi. Gwiazdki stygną poza wzrokiem Marynarki, zdejmuje je mandat, Owoc albo wykup na wyspie handlowej.
TRZY TYPY WYSP: handlowa (naprawa, lada, skup, wykup gwiazdki), z lochem (cztery komnaty, strażnicy i karty z talii), do zabudowy (flaga, darmowe naprawy i woda bez Marynarki). Pierścień z kośćmi zostaje na każdej.
KARTA MORZA (K) i LIST GOŃCZY (G).

WALKA Z DALEKA (Etap 2, w grze): turowy pojedynek armatni dwóch statków. Kąt, siła, wiatr i fala, a trafienia łamią maszty i kadłub.
ABORDAŻ (Etap 2, w grze): siatka pokładu. Wariant A: rywal chowa załogę, a Ty odgadujesz pola. Wariant B: rozstawiasz czterech załogantów i szukacie się nawzajem (z AI, z drugim graczem albo w arenie).
ARENY WYZWAŃ (Etap 2, w grze, klawisz O): układ pokładu w JSON (docs/ARENY.md), jedna nowa dziennie od Stada.
PRZEPRAWA (Etap 3): krótki etap zręcznościowy między kartami morza: rafy, wiry, sztormy, prądy i skrzynie.
BAZA (Etap 3): przystań, warsztat, wieża i skarbiec z łupów z morza.

## Fabuła

Statek z latarnią płynie przez archipelag Teterhii. Kapitan zbiera Radę 7, a obce załogi chcą się bić, dopóki nie zobaczą Światła. Dewiza załogi: obecność jest celem.

## Postacie

KAPITAN ARKADIUSZ prowadzi obecnością, nie rozkazem.
RADA 7: Bella, Flash Bob, Mistrz Pauzy, ISTed, Oddi, Wiesio, Jadziunia. Każde ma zdolność na pokładzie i kartę przy stole.
OBCE ZAŁOGI: grają własnymi kartami.
TOWARZYSZ AI: może stanąć przy sterze.
MARYNARKA ARCHIPELAGU: granat, biel i kotwica na żaglu. Kuter, bryg, fregata, okręt liniowy.
WIDMA: „Ostatni Dzwon”, „Umarła Fala”, „Zimna Lampa”. Każde wiezie jedną relikwię.

## Wygląd

Świt nad morzem: indygo, złoto i ciepłe światło latarni. Żywa woda, wyspy wynurzające się z mgły. Stół stoi nad wodą, karty wyglądają jak kolekcjonerskie.

## Dźwięk

Radio Latarni: album Katedry i jeden nowy utwór dziennie od stada, w nastroju rejsu, wyspy albo stołu. M wycisza, N gra następny.

## Technika

three.js, TypeScript, Vite, bez Reacta. Widełki i rejestr efektów mieszkają w jednym miejscu (`src/karty/pakiet.ts`), z którego czyta też brama paczek Katedry. Zapis musi przyjąć każdą starszą wersję albo odmówić z powodem. W grze są tylko nasze nazwy.

## Kamienie milowe

### Morze i statek (gotowy, 3 z 3)

Płynięcie, które czuć.

- [x] Morze, mgła wojny i statek z bezwładnością
- [x] Wyspy z ziarna i brzegi, które zatrzymują
- [x] Owoc i zdolności załogi

### Karty i stół (gotowy, 3 z 3)

Gra karciana z botem.

- [x] Siedem rodzajów, talia i koje
- [x] Stół z botem i twarze Rady 7
- [x] 32 z 32 efektów działa

### Plansza wyspy (gotowy, 1 z 1)

Pełna pętla od morza do morza.

- [x] Pierścień, kości, sztorm i pola

### Zapis i moduły (gotowy, 3 z 3)

Fundament pod rozbudowę.

- [x] Zapis gry i przemianowane karty
- [x] Gniazdo mini-gier i karty kolekcjonerskie
- [x] Paczki kart przez Izbę zgód

### Odpicowanie i Flota Latarni (gotowy, 3 z 3)

Świąteczna oprawa.

- [x] Ekran startowy, żywe morze i stół nad wodą
- [x] Paczka Flota Latarni
- [x] Karty jako podpisane przedmioty Katedry

### Radio, Towarzysz i Bieg (gotowy, 3 z 3)

Gra żyje sama.

- [x] Radio Latarni od stada
- [x] Towarzysz AI przy sterze
- [x] Dyscyplina Biegu Sprawnościowego

### Etap 1: Żywe Morze (gotowy, 5 z 5)

Statki, które Cię widzą, list gończy i wyspy, które różnią się od siebie.

- [x] Promień zauważalności: krąg na wodzie, pasek „widzi Cię”, pościg i ucieczka
- [x] Cztery typy statków: Marynarka, Piraci, Widma z relikwiami, Wraki
- [x] List gończy 1–7 gwiazdek i Marynarka, która według nich szuka
- [x] Trzy typy wysp: handlowa, z lochem, do zabudowy z pierwszą bazą
- [x] Karta morza z typami wysp i statkami w pobliżu

### Etap 2: Nowe tryby walki (gotowy, 5 z 5)

Dystans, abordaż i codzienna arena.

- [x] Pojedynek armatni: kąt, siła, wiatr i fala, łamanie masztów i kadłuba
- [x] Abordaż, wariant A: odgadujesz pola, na których rywal schował załogę
- [x] Abordaż, wariant B: rozstawiasz czterech załogantów (z rywalem gry albo we dwoje przy jednym ekranie)
- [x] Sprawdzarka areny JSON w grze (docs/ARENY.md) i bot, który ją rozgrywa
- [x] Stado układa jedną Arenę Wyzwań dziennie

### Etap 3: Przeprawa i baza (czeka, 0 z 4)

Nowe karty mórz i wyspa, która rośnie.

- [ ] Przeprawa zręcznościowa: rafy, wiry, sztormy, prądy i skrzynie
- [ ] Druga karta mórz za przeprawą
- [ ] Baza: przystań i warsztat z łupów
- [ ] Baza: wieża i skarbiec

### Następny rejs (czeka, 0 z 5)

Kroki zapisane w plan.md.

- [ ] Połów ryb: pierwsza mini-gra pisana od razu jako moduł, przy wyspie z portem
- [ ] Planszówka portowa jako druga mini-gra na wyspie
- [ ] Karta kolekcjonerska w panelu talii (dziś lista wierszy)
- [ ] Bryły 3D załogi (portrety są, rigów nie ma)
- [ ] Panel bramy paczek w Hubie Katedry
