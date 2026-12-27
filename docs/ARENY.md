# 🏟️ Areny Wyzwań: format JSON

Jedna arena to jeden pokład do przeszukania: na siatce stoją maszty, a czterech ludzi się schowało. Gra czyta dzisiejszą arenę z `areny/dzis.json`. Gdy pliku nie ma albo jest zepsuty, czeka wbudowana `src/dane/arena-pierwsza.json`.

```json
{
  "wersja": 1,
  "id": "arena-pierwsza",
  "dzien": "2026-12-27",
  "autor": "Pionek",
  "nazwa": {"pl": "Galeon na dwa ognie", "en": "The Galleon of Two Fires"},
  "opis": {"pl": "Z kambuza pachnie zupą, a na pokładzie ani żywej duszy. Znajdź całą czwórkę, zanim obiad ostygnie.", "en": "Soup on the stove, and not a soul on deck. Find all four before dinner goes cold."},
  "poklad": [
    "##....##",
    "#......#",
    "...M....",
    "........",
    "....M...",
    "#......#",
    "##....##"
  ],
  "zaloga": [
    {"id": "bosman", "pola": [[2, 4], [2, 5], [2, 6]]},
    {"id": "kucharz", "pola": [[0, 2], [1, 2]]},
    {"id": "oko", "pola": [[0, 3], [1, 3]]},
    {"id": "kapitan", "pola": [[1, 6]]}
  ],
  "strzaly": 17,
  "nagroda": {"dublony": 12}
}
```

| pole | zasada |
|---|---|
| `id` | `arena-` i małe litery, cyfry, myślniki. Pod tym id zapis pamięta próby i nagrodę. |
| `poklad` | 5–9 równych wierszy po 6–10 znaków: `.` pokład, `#` burta, `M` maszt. Co najmniej 22 wolne pola. |
| `zaloga` | bosman 3 pola, kucharz 2, oko z lunetą 2, kapitan 1. Każdy stoi w prostej linii, na wolnych polach, nikt na nikim. `[wiersz, kolumna]` od zera. |
| `strzaly` | od 10 do liczby wolnych pól minus jeden, a uważny bot ma wygrywać od 35% do 85% partii. |
| `nagroda` | 5–40 dublonów, raz na arenę. Na nagrodę są trzy próby. |
| `nazwa`, `opis` | po polsku i po angielsku, tylko nasze nazwy (`rules.md`, zasada 2). |

Zasady sprawdza `sprawdzArene` w `src/minigames/abordaz/arena.ts`. Innej kopii nie ma: most Katedry pyta grę przez `proba.mjs`.

## Droga jednej areny dziennie

1. W nocy (3–7) jeden TeOgochi pisze nazwę i zapowiedź w dwóch językach i wybiera kształt pokładu oraz trudność z listy.
2. Gra rozstawia załogę, a bot rozgrywa arenę kilkadziesiąt razy i ustala liczbę strzałów. Zła odpowiedź wraca do modelu z listą błędów.
3. Arena czeka w Izbie zgód ze zdjęciem pokładu. Szkic można zagrać przy Katedrze: `/apki/one-jo-puso/?arena=<id>`.
4. ✓ wkłada ją do `public/areny/dzis.json` i `dist/areny/dzis.json`. Bez nowej areny zostaje poprzednia.

Ręcznie: `POST /api/jo-puso/areny/zaproponuj {"temat": "…"}`. Po stronie Katedry: `services/ArenyJoPuso.js`.

## Nowy kształt pokładu

Dopisz go do `KSZTALTY` w `arena.ts` z krótkim opisem dla modelu i puść `npm test`: test układa na każdym kształcie arenę i sprawdza, czy da się ją wygrać i przegrać.
