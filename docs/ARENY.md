# 🏟️ Areny Wyzwań: format JSON (projekt na Etap 2)

> To jest **umowa na zapas**: gra jeszcze tych plików nie czyta, a Stado ich nie pisze. Etap 2 zaczyna się od sprawdzarki `sprawdzArene` w grze i dopiero z niej skorzysta most, tak jak dziś z widełek kart (`src/karty/pakiet.ts`).

Jedna arena to jeden plik `public/areny/RRRR-MM-DD.json`. Arena jest pokładem do przeszukania: na siatce stoją przeszkody i czterech załogantów.

```json
{
  "wersja": 1,
  "id": "arena-2027-01-04",
  "dzien": "2027-01-04",
  "nazwa": { "pl": "Pokład bez cieni", "en": "Deck Without Shadows" },
  "opis": { "pl": "Jedno zdanie zapowiedzi.", "en": "One line of teaser." },
  "tryb": "szukaj",
  "poklad": ["..####..", ".#....#.", "#..M...#", "#......#", "#..M...#", ".#....#.", "..####.."],
  "zaloga": [
    { "id": "bosman", "pola": [[2, 3], [2, 4], [2, 5]] },
    { "id": "kucharz", "pola": [[4, 5], [4, 6]] },
    { "id": "oko", "pola": [[3, 1]] },
    { "id": "kapitan", "pola": [[3, 5]] }
  ],
  "strzaly": 14,
  "wiatr": 0,
  "nagroda": { "dublony": 20 }
}
```

| pole | zasada |
|---|---|
| `poklad` | 5–9 wierszy po 6–10 znaków. `.` pokład, `#` burta, `M` maszt. Na `#` i `M` nikt nie stoi. |
| `tryb` | `szukaj` (Wariant A: Ty odgadujesz) albo `pojedynek` (Wariant B: obie strony chowają załogę). |
| `zaloga` | dokładnie 4 osoby, razem 6–9 pól. Pola jednej osoby stykają się bokiem, a nikt na nikogo nie nachodzi. `[wiersz, kolumna]` od zera. |
| `strzaly` | od liczby pól załogi × 1,5 do liczby wolnych pól pokładu. Poza tym zakresem arena jest niemożliwa albo za darmo. |
| `wiatr` | −3…3. W `szukaj` zawsze 0. |
| `nagroda` | 5–40 dublonów. Karty dają paczki, nie areny. |
| `nazwa`, `opis` | po polsku i po angielsku, tylko nasze nazwy (`rules.md`, zasada 2). |

**Droga jednej areny dziennie:** model Stada układa JSON → sprawdzarka gry przyjmuje albo oddaje listę błędów (jedna poprawka) → prosty bot rozgrywa ją 200 razy, a za łatwa i za trudna odpada → plik wchodzi do gry. Brak dobrej areny danego dnia = zostaje wczorajsza, z datą na wierzchu.
