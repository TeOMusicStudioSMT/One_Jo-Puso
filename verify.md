# ✅ Jak sprawdzić One Jo-Puso

> Bramka jest jedna i ma dwie części: **maszyna** (`npm test`, `npm run build`) i **ekran**.
> Test mówi, że liczba się zgadza. Ekran mówi, że gracz to widzi.

## 1. Maszyna — zawsze obie komendy

```
npm test
npm run build
```

- `npm test` — pięć zestawów czystych zasad w node (`karty`, `pakiet`, `stol`, `plansza`, `zapis`)
  plus moduły, które dołożysz. Bez przeglądarki, bez sieci, bez losu.
- `npm run build` — `tsc --noEmit` (cały `src`) i `vite build`. Ostrzeżenie o rozmiarze paczki jest
  znane i nie jest błędem.

Czerwone? Nie commituj. Pominięte? Napisz w commicie, że pominięte.

## 2. Ekran — co trzeba zobaczyć na własne oczy

```
npm run dev        # http://localhost:5173
```

Dotknąłeś któregoś kawałka — przejdź jego ścieżkę:

| zmiana w… | sprawdź |
|---|---|
| stole karcianym | zagraj trzy rundy; policz siły z ekranu; wynik i stawka zgodne z rundami |
| kartach / efektach | zagraj kartę i zobacz jej skutek **w HUD-zie**, nie tylko w konsoli |
| planszy wyspy | przybij, rzuć do końca wizyty, wyjdź na morze |
| sztormie | przyjmij i ucisz — dublony, cofnięcie i połamana karta mają się zgadzać |
| zapisie | patrz niżej |
| wyglądzie kart | cztery rzadkości obok siebie: Zwykła, Szlachetna, Neonowa, Suwerenna |

Konsola przy starcie ma być **cicha**: ostrzeżenie o kartach albo efektach znaczy, że coś nie weszło.

## 3. Zapis — osobna ścieżka, bo kosztuje czyjś czas

1. Pograj: odkryj wyspę, zagraj stół, weź paczkę.
2. Zapamiętaj: 💰 dublony, 🏝️ wyspy, Odkryte, zawartość pokładu i plecaka.
3. Odśwież stronę (F5).
4. **Wszystko ma się zgadzać co do karty i co do kafelka.** Pasek na dole mówi
   „💾 wczytano grę z …".
5. Zmieniłeś kształt zapisu? Sprawdź też STARY zapis: ma wejść albo **odmówić z powodem**
   (`⛵ zapis z innej wersji gry …`). Cicha, krzywa gra = błąd najgorszego rodzaju.
6. **Przemianowałeś kartę?** Dopisz ją do `PRZEMIANOWANE` w `src/zapis/zapis.ts` i sprawdź na
   starym zapisie: karta ma wrócić pod NOWYM imieniem, a nie zniknąć z plecaka.

## 4. Mini-gra — dodatkowo

- `dostepna()` nic nie otwiera i nic nie zapisuje (wołamy ją przy każdym rysowaniu HUD-u).
- Dwa razy ten sam `id` = **odmowa** rejestracji, nie ciche nadpisanie.
- Zasady deterministyczne z ziarna wyspy: ta sama wyspa = ten sam przebieg.
- Mini-gra nie dopisała nic do zapisu bez uzgodnienia.

## 5. Zanim zrobisz commit

- [ ] `npm test` zielony
- [ ] `npm run build` czysty
- [ ] ścieżka na ekranie przejdzie
- [ ] `git add <konkretne pliki>` — **nigdy `git add .`**
- [ ] w commicie napisane, **czego nie sprawdziłeś**
