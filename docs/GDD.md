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
PRZEPRAWA (Etap 3, w grze): na skraju karty stoją Wrota. Za nimi cieśnina: rafy, wiry, prądy, sztorm i skrzynie. Rozbicie cofa na spokojną wodę z połową łupu.
TRZY KARTY MÓRZ (w grze): Morze Pierwszej Mgły, Morze Szklanych Prądów i Morze Siedmiu Dzwonów. Każde ma własne wyspy, załogi i barwy, a dalej łup jest większy i załogi mocniejsze. Droga powrotna jest wolna.
BAZA (Etap 3, w grze, klawisz B): przystań (woda bez Marynarki), warsztat (moduły statku), wieża (rozwiewa mgłę) i skarbiec (mniejsze straty), po trzy poziomy. Buduje się z drewna, płótna, żelaza i kryształów.

STATEK GRV (wizja Suwerena, 27.12.2026): pływa się dokładnie tym statkiem, który gracz zbudował w Stoczni w Teterhii. Statek to jeden obiekt JSON: id, nazwa, tworca_katedra, moduly (kadłub, żagle, armaty, galion), statystyki, historia i wycena_grv. Statystyki i wycenę liczy kod z modułów i historii, nikt ich nie wpisuje ręcznie. Rejs dopisuje historię: wygrane bitwy, uciszone Widma, przebyte morza. Portal z Teterhii wpuszcza tylko ze statkiem ze Skarbca. Format: docs/STATEK-GRV.md.

TRZY PRÓBY: przegrany pojedynek, abordaż albo rozbicie w cieśninie zabiera jedną. Legendarne rzeczy dokładają najwyżej trzy. Po ostatniej statek tonie, a baza, morza, talia i dublony zostają.
ROZBITEK: kapitan zatopionego statku dryfuje na tratwie. Wyłowiony oddaje najlepszy moduł, kartę kadłuba i połowę materiałów.

ŁADOWNIA GRV: statek wiezie prawdziwe GRV ze Skarbca. Kadłub decyduje, ile się zmieści (50, 120, 250 albo 500). Trudniejsze morza i wyzwania mają opłatę wstępu: ładunek płynie na pokładzie i schodzi dopiero po udanej przeprawie, więc do końca można go stracić.
SKARB NA DNIE: gdy statek tonie, ładunek dzieli się na pół. Jedna połowa zostaje we wraku w miejscu zatonięcia, druga od razu zasila Pulę Ukrytych Skarbów. Nieparzyste GRV idzie do puli.
WYŁAWIANIE: mini-gra z hakiem nad wrakiem. Wynik mówi, jaka część połowy z wraku wraca do kapitana. Wrak wyławia się raz, a czego hak nie złapie, to prąd niesie do puli.
MAPY SKARBÓW: do każdego skarbu z puli prowadzi mapa z trzech kawałków. Kawałki dają Wraki, Lochy, Statki Widmo (po dwa) i wyzwania. Jeden kawałek zdradza morze, dwa szeroki krąg, trzy dokładne miejsce. Kwota zostaje tajemnicą do wykopania.
ZASADA: GRV nie powstaje i nie znika. Suma w ładowniach, wrakach, skarbach i wypłatach jest stała.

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

### Etap 3: Przeprawa i baza (gotowy, 4 z 4)

Nowe karty mórz i wyspa, która rośnie.

- [x] Przeprawa zręcznościowa: rafy, wiry, sztormy, prądy i skrzynie
- [x] Druga i trzecia karta mórz za przeprawą
- [x] Baza: przystań i warsztat z łupów
- [x] Baza: wieża i skarbiec

### Statek GRV i portal z Teterhii (w toku, 6 z 7)

Statek zbudowany w Teterhii pływa po morzach One Jo-Puso i wraca bogatszy o historię.

- [x] Dane statku w jednym formacie: moduły, statystyki, historia i wycena liczona przez kod
- [x] Bramka portalu: wejście z Teterhii tylko ze statkiem, który ma właściciela w Skarbcu
- [x] Rejs odsyła do Skarbca nowe wpisy historii i świeżą wycenę
- [x] Wygląd statku składa się z modułów: kadłub, żagle, armaty i galion
- [x] Trzy próby statku, legendarne rzeczy dokładają kolejne, łatanie w bazie i u handlarza
- [x] Rozbitek: kapitan zatopionego statku dryfuje na tratwie i można go wyłowić
- [ ] Cudzy kapitan: rozbitek z innej Katedry na Twoim morzu

### Ładownia GRV i Mapy Skarbów (w toku, 1 z 9)

Ładunek, który można stracić, wrak, do którego się wraca, i skarby innych kapitanów na dnie.

- [x] Zasady w kodzie: ładownia, podział 50/50, wrak, pula, mapa z trzech kawałków i test, że GRV nie znika
- [ ] Skarbiec prowadzi konta ładowni, wraków i puli na prawdziwej księdze GRV
- [ ] Ładownia w porcie i w oknie Statek: załadunek, wyładunek i pojemność z kadłuba
- [ ] Opłata za drugie i trzecie morze oraz za wyzwania, płacona z ładowni po udanej przeprawie
- [ ] Zatonięcie: wrak ze skarbem na mapie i w świecie, połowa ładunku w puli
- [ ] Mini-gra wyławiania: hak na linie, prąd i zapas powietrza
- [ ] Mapy Skarbów z Wraków, Lochów, Widm i wyzwań, z kręgiem na karcie morza
- [ ] Wykopanie skarbu i wypłata do Skarbca
- [ ] Wspólna pula wielu Katedr: skarb z cudzego statku na Twoim morzu

### Następny rejs (czeka, 0 z 5)

Kroki zapisane w plan.md.

- [ ] Połów ryb: pierwsza mini-gra pisana od razu jako moduł, przy wyspie z portem
- [ ] Planszówka portowa jako druga mini-gra na wyspie
- [ ] Karta kolekcjonerska w panelu talii (dziś lista wierszy)
- [ ] Bryły 3D załogi (portrety są, rigów nie ma)
- [ ] Panel bramy paczek w Hubie Katedry
