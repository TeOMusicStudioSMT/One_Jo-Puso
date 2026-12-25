<!-- Kopia do czytania. Źródło: gdd.json w Katedrze (Game Studio → Reżyser, Żywe Drzewo Katedry). Stan z 2026-12-25. -->

# One Jo-Puso: Piraci Latarni

Żegluga, odkrywanie i gra karciana. Widok 2,5D z góry na morze, stół karciany z bliska. Platformy: przeglądarka, telefon.

## Wizja

Piracka przygoda, w której największą mocą jest cisza. Archipelag śpi pod mgłą, a statek niesie latarnię. Owoc Aksamitne Wspomnienie nie wygrywa bitew: sprawia, że przestają istnieć.

Gra ma chodzić z pliku, lokalnie, bez płatnych API i bez klucza.

## Mechanika

PĘTLA: morze, wyspa, kości, karty, z powrotem na morze.

ŻEGLUGA: kliknięcie albo ster, z bezwładnością prawdziwego żaglowca. Mgła znika wokół statku, brzegi zatrzymują.
WYSPA: pierścień 16 pól i dwie kości, ze sztormem po drodze. Nowa wyspa daje paczkę kart.
STÓŁ: gra karciana z botem na tych samych zasadach. Siedem rodzajów kart i 32 działające efekty.
OWOC (F): starcie zamienia się w Światło.
TALIA: łódź ma tyle koi, ile załogi udźwignie. Alchemia Przetopu przerabia zbędne karty.
MINI-GRY wpina się w gniazdo bez dotykania reszty gry.

## Fabuła

Statek z latarnią płynie przez archipelag Teterhii. Kapitan zbiera Radę 7, a obce załogi chcą się bić, dopóki nie zobaczą Światła. Dewiza załogi: obecność jest celem.

## Postacie

KAPITAN ARKADIUSZ prowadzi obecnością, nie rozkazem.
RADA 7: Bella, Flash Bob, Mistrz Pauzy, ISTed, Oddi, Wiesio, Jadziunia. Każde ma zdolność na pokładzie i kartę przy stole.
OBCE ZAŁOGI: grają własnymi kartami.
TOWARZYSZ AI: może stanąć przy sterze.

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

### Następny rejs (czeka, 0 z 5)

Kroki zapisane w plan.md.

- [ ] Połów ryb: pierwsza mini-gra pisana od razu jako moduł, przy wyspie z portem
- [ ] Planszówka portowa jako druga mini-gra na wyspie
- [ ] Karta kolekcjonerska w panelu talii (dziś lista wierszy)
- [ ] Bryły 3D załogi (portrety są, rigów nie ma)
- [ ] Panel bramy paczek w Hubie Katedry
