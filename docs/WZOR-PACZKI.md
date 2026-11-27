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

**Stół:** `cancel_round` ✅ · `cancel_round_light_1` · `clear_anal_shiza` · `peaceful_trade_and_map_piece` ·
`peek_enemy_card` · `see_3_and_swap` · `any_element` · `strip_element_bonus` · `strip_special_effect` ·
`refresh_discarded_1` · `hand_plus_1` · `draw_resource_on_win`

**Wyspa:** `dice_bonus_1` · `extra_move` · `repair_and_extra_move` · `free_mooring` · `jump_to_port` ·
`negative_to_bonus_2`

**Morze:** `reveal_fog_2_on_win` · `reveal_island_secret` · `quantum_tunnel`

✅ = gra naprawdę to wykonuje. Reszta czeka na kod.

## Jak paczka trafia do gracza

Paczka należy się **za to, co gracz zrobił** — nigdy „za nic". Dziś działają dwa powody z trzech,
które podała Rada: **odkrycie nowej wyspy** i **spotkanie rozwiązane bez walki** (Owoc). Trzeci —
zbudowanie Księgozbioru — czeka.

W paczce są **3 karty**. Dubel (ta sama karta w tym samym odbiciu) nie znika po cichu: wraca jako
dublony — 10 / 25 / 60 / 150. *To jest nasza reguła, dopóki Rada nie poda swojej — jej zdanie urwało
się w nagraniu na „jeśli trafi się duplikat tej samej karty i rzadkości — 3…".*

## Droga paczki do gry

1. Stado pisze plik → `src/dane/pakiet-NN-nazwa.json`.
2. `npm test` mówi, co odpadło i dlaczego. Paczka z błędem **nie wchodzi** — gra wypisuje powody w konsoli i gra dalej bez niej.
3. Suweren przyjmuje (Izba zgód — **jeszcze niepodłączona**).
4. Paleta dorysowuje obrazy. Karta bez obrazu gra od razu, ze znakiem rodzaju.
