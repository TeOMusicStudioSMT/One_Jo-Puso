# 💰 Ładownia GRV, skarb na dnie i Mapy Skarbów

> Zasady: `src/statek/ladownia.ts` (czysty moduł, bez zegara i losowania). Test: `src/statek/ladownia.test.mjs`, w tym 400 losowych rejsów,
> po których suma GRV zgadza się co do jednego. **Dziś to model liczb. W grze jeszcze go nie widać i żadne prawdziwe GRV się nie rusza.**

## Obieg

```
Skarbiec ──załadunek──▶ ŁADOWNIA ──udana przeprawa──▶ opłata wstępu, reszta wraca do Skarbca
                            │ zatonięcie
              ┌─────────────┴─────────────┐
        50% WRAK na dnie             50% PULA SKARBÓW ◀─ czego hak nie złapał
              │ wyławianie (raz)          │ mapa z 3 kawałków
              ▼                           ▼
        wraca do kapitana           dostaje znalazca
```

## Schemat danych

| Obiekt | Pola |
|---|---|
| `Ladownia` | `grv`, `pojemnosc` (50, 120, 250, 500 według poziomu kadłuba) |
| `WrakSkarbu` | `id`, `statek`, `nazwa`, `grv`, `morze`, `x`, `z`, `stan` (`na-dnie`, `wylowiony`), `odzyskane`, `od` |
| `Skarb` | `id`, `grv`, `morze`, `x`, `z`, `stan` (`ukryty`, `wykopany`), `kawalki` (0–3), `zeStatku`, `znalazca` |

- Nieparzyste GRV idzie do puli, więc z wraku nigdy nie wraca więcej niż połowa.
- Pula dzieli się na skarby do 250 GRV. Resztka poniżej 5 GRV dolicza się do skarbu, który już leży.
- Kawałki mapy: wrak, loch i wyzwanie dają jeden, Statek Widmo dwa. Zaczęta mapa ma pierwszeństwo.
- Opłata wstępu (do zmiany przez Suwerena): morze 1 za darmo, morze 2 za 20 GRV, morze 3 za 60 GRV.

## Co musi zrobić Skarbiec

1. Trzy konta w księdze: `ladownia-statkow`, `wraki-statkow`, `pula-skarbow`. Każdy ruch to przelew między kontami, nigdy emisja.
2. **Miejsca skarbów i losowanie zostają w Skarbcu.** Gra dostaje tylko `widokMapy`, bo zapis w przeglądarce da się podejrzeć.
3. Mini-gra liczy się w przeglądarce, więc jej wynik to deklaracja. Najgorsze, co może zrobić oszust, to odzyskać własną połowę wraku.
4. Kawałki map z limitem na dobę, żeby pula nie opróżniała się skryptem.
5. Dziś pula należy do jednej Katedry. Wspólna dla wielu wymaga przelewu przez `RozliczeniaKatedr`, tak jak Sklep Statków.
