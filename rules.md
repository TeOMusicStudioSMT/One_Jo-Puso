# 📜 Zasady One Jo-Puso

> Gra jest projektem hobbystycznym i ma dać się rozwijać **lokalnie, bez płatnych API**.
> Ten plik jest krótki celowo: zasada, której nikt nie pamięta, nie jest zasadą.

## 1. Zero psucia zapisu gry

Zapis (`src/zapis/`) trzyma godziny czyjejś żeglugi. Każda zmiana w grze ma **wczytać stary zapis
albo powiedzieć wprost, że nie umie** — nigdy nie wczytać go po cichu krzywo.

- Nowe pole w zapisie = pole **opcjonalne** z sensowną wartością domyślną. Stary zapis ma dalej wchodzić.
- Zmiana, po której stary zapis **nie ma już sensu** (inny kształt świata, inne znaczenie pól) =
  podbicie `WERSJA` w `src/zapis/zapis.ts`. Wtedy gra odmawia z powodem, zamiast udawać.
- **Mini-gra nie dopisuje nic do zapisu bez uzgodnienia.** Gniazdo wtykowe (`src/minigames/registry.ts`)
  celowo nie trzyma stanu, który idzie do pliku — dołożenie mini-gry nie ma prawa unieważnić zapisów.
- Zanim zmienisz kształt zapisu: `src/zapis/zapis.test.mjs` musi dalej przechodzić, a pełny obieg
  (zapisz → odśwież → porównaj) sprawdza się **na ekranie**, nie tylko testem.

## 2. Zero zastrzeżonych nazw

W grze wolno używać **wyłącznie nazw własnych tego projektu** i nazw rodzajowych.

- Zakazane: marki, tytuły cudzych gier, imiona cudzych postaci, cytaty, logotypy, czcionki i grafiki
  na licencji, której nie mamy. Także „tylko na próbę" i „tylko w komentarzu".
- Nasze i wolno ich używać: *One Jo-Puso*, *Jo-Puso*, *Teterhia*, *Rada 7*, *0.00G*, *HArCNe*,
  *Aether*, *Materiał*, ***Złota Pauza***, imiona załogi (Bella, Flash Bob, Wiesio, ISTed,
  Arkadiusz, Oddi, Jadziunia), nazwy kart z paczek Rady.
- **Rozstrzygnięte 2026-11-28 przez Suwerena: *Złota Pauza* ZOSTAJE.** Pytanie wracało przy każdym
  przeglądzie nazw, bo słowo przyszło z tego samego świata, co przemianowane niżej. Stoi jednak
  w fundamentach Katedry (`CLAUDE.md`, `SŁOWO_SUWERENA.md`) jako jedna z zasad 0.00G — jest nasze
  i nie podnosimy tego drugi raz.
- Przejrzane 2026-11-28 — wszystkie nazwy kart w `src/dane/*.json`. **Czysto.**
- Przemianowane tego dnia (słowa były pożyczone ze świata Crimson Circle):
  *Mistrz Adamus* → **Mistrz Pauzy**, *Kompas Shaumbry* → **Kompas Własnego Kursu**,
  *Alchemia Adamusa* → **Alchemia Przetopu**, *załoga z Shaumbry* → **Załoga Przymierza**.
- ⚠️ Przemianowanie karty NIE MA PRAWA zepsuć zapisu: stare id i stara nazwa dostają wpis w
  `PRZEMIANOWANE` (`src/zapis/zapis.ts`) i wchodzą jako nowe. **Ten wpis zostaje na zawsze** —
  skasowany za rok sprawi, że stary zapis po cichu zgubi kartę.
- Asset z sieci wchodzi tylko z licencją pozwalającą na użycie komercyjne — i z zapisem **skąd jest**.

## 3. Każda mini-gra to osobny moduł

Wyspa ma móc odpalić **swoją** mini-grę: stół karciany, połów ryb z pomostu (`src/minigames/polow/`, wzór takiego modułu), planszówkę portową Światła Portu (`src/minigames/swiatla/`).

- Moduł mieszka w `src/minigames/<nazwa>/` i **sam się rejestruje** w `src/minigames/registry.ts`.
- Moduł **nie importuje `main.ts`**. Dostaje `MiejsceGry` (gdzie jesteśmy) i oddaje zdanie dla HUD-u.
- Zasady osobno od pikseli: logika w module bez DOM-u (do testu w node), rysowanie w `*Ui.ts`.
- Składnik wspólny (karta, przycisk, ramka) idzie do `src/ui/` ze **swoim** plikiem CSS obok —
  moduł ma być przenośny w całości, a nie wisieć na stylach z `index.html`.
- Dwie mini-gry o tym samym `id` = **odmowa**, nie ciche nadpisanie.

## 4. Bramka jakości

Nic nie wchodzi do gałęzi bez obu:

```
npm test        # zasady — czysta logika, bez przeglądarki
npm run build   # tsc --noEmit + vite build
```

A do tego: **sprawdź to na ekranie**. Test mówi, że liczba się zgadza; ekran mówi, że gracz to widzi.
Czego nie sprawdziłeś — nazwij wprost w commicie. Szczegóły: [verify.md](verify.md).

### Każdy nowy napis ma też angielski

Teksty piszemy po polsku, a angielski leży w `src/jezyk/en.json` (zdanie z liczbą albo nazwą = wzór z `{}`).
Nowy napis bez wpisu nie przejdzie `npm test`; `node src/jezyk/zbierz.mjs` wypisze, czego brakuje.
Czego gracz nie widzi, trafia do `src/jezyk/pomin.json`. Imiona statków, nicki Katedr i tytuły utworów zostają w oryginale.

## 5. Zero „z dupy"

Funkcja, która udaje, że działa, jest gorsza niż jej brak. Efekt, którego gra nie wykonuje, ma
`dziala: false` i mówi o tym w konsoli. Karta, która nic nie dała, mówi dlaczego. Zapis, który się
nie udał, świeci się na czerwono.
