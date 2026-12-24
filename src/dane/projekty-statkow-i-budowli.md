# 🚢🏛️ Statki i budowle — projekty (2026-12-03)

Pięć obiektów, których gra jeszcze NIE MA. Dobrane pod **faktyczną planszę**
(`src/wyspa/plansza.ts` → `RODZAJE_POL`: start, cisza, wrak, port, targ, spotkanie, sztorm)
i pod `RODZAJE` kart (`src/karty/model.ts`) — do dziś nie istniała ani jedna karta
`statek`, ani jedna `budynek`, a świat miał 4 bryły: statek-latarni, drzewo, trawa, sanktuarium.

Świat: **The Lighthouse Pirates**, dewiza **„Presence Is the Purpose”** (Obecność jest Celem).
Dlatego przeciwnik to HAŁAS, a nie przemoc: nasze statki nie mają armat — mają dzwony,
soczewki i światło. Wrogi ma klaksony.

| # | nazwa | rodzaj | rzadkość | pole planszy |
|---|-------|--------|----------|--------------|
| 1 | Latarniowiec „Obecność” | statek | suwerenna | start / flagowiec |
| 2 | Żniwiarz Ciszy | statek | szlachetna | cisza / zwiad (Oddi) |
| 3 | Rdzawy Młyn | statek | zwykła | wrak / sztorm (obca załoga) |
| 4 | Port Pauzy | budynek | szlachetna | port (Mistrz Pauzy) |
| 5 | Targ Pływów | budynek | zwykła | targ |

---

## 1. Latarniowiec „Obecność” — statek, suwerenna

Dom załogi, nie okręt wojenny. Pływająca latarnia morska: szeroka drewniana barka,
na śródokręciu **kamienna wieża latarni** z mosiężną soczewką Fresnela świecącą ciepłym
złotym światłem. Dwa krótkie masztu z łatanymi żaglami w kolorze kości. Wokół pokładu lina
z lampionami. Ciemne deski zasolone morzem, mosiężne okucia.

> Czemu tak: nazwa gry mówi o latarni, a flagowca jako bryły nie było — `statek-latarni.glb`
> to generyczny żaglowiec z Meshy, nie latarnia.

## 2. Żniwiarz Ciszy — statek, szlachetna

Slup zwiadowczy Oddi. Wąski czarny kadłub, jeden pochylony maszt, zwinięty czarny żagiel.
Zamiast bukszprytu **duży mosiężny dzwon na dziobie** — bo zwiad polega na słuchaniu.
Wiosła owinięte szmatami (płynie bez dźwięku), zero armat, niska sylwetka.
Matowa czerń i stare srebro.

## 3. Rdzawy Młyn — statek, zwykła

Obca załoga / wrak. Zardzewiała barka z **bocznym kołem łopatkowym**, pancerz ze złomu
przynitowanego byle jak, krzywy komin dymiący czarnym dymem, **trąbki i klaksony
przyspawane do nadbudówki**. Pomarańczowa rdza, zacieki smaru, przechylony na bakier.
Ta sama bryła obsługuje pole `wrak` (postawiona pod kątem) i obcą załogę na `sztorm`.

## 4. Port Pauzy — budynek, szlachetna

Pole `port` nie miało własnej bryły. Kamienne molo z okrągłym pawilonem: osiem smukłych
kolumn, dach w formie **tarczy zegara słonecznego BEZ wskazówki** (czas, którego się nie mierzy),
w środku jedna kamienna ławka, pod dachem trzy mosiężne dzwonki. Jasny piaskowy kamień,
wyblakłe lniane zasłony między kolumnami. Miejsce Mistrza Pauzy.

## 5. Targ Pływów — budynek, zwykła

Pole `targ` (`CENY_BUDYNKOW.zwykla` = 40). Targ na palach nad wodą: pomost z nierównych
desek, trzy kramy pod baldachimami z łatanego żaglowego płótna w pasach, skrzynie i beczki,
sieci, wiszące lampiony naftowe, liny z suszonymi rybami.

---

## Droga produkcji

1. Pracownia obrazów, styl `pojedynczy` (FLUX, lokalnie, 0 kredytów) → koncept 1024²
2. TRELLIS.2 lokalnie (`POST /api/assety3d/generuj {zObrazu}`, 0 kredytów) → bryła z kolorami wierzchołków
3. Meshy `obraz3d` (**30 kredytów każdy**, 5 × 30 = 150) → wersja z PRAWDZIWYMI teksturami
4. `public/assety/` + wpis w `assety.json` + `REKWIZYTY` w `src/swiat/wyspy.ts`

Karty (`statek`, `budynek`) dla tych obiektów idą osobno — przez Bramę paczek dnia
(`services/PaczkaJoPuso.js` → szkic → 📥 Izba zgód), bo zasad gry Katedra nie wymyśla sama.
