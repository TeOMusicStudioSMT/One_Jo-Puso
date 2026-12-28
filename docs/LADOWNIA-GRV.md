# 💰 Ładownia GRV, skarb na dnie i Mapy Skarbów

> Zasady: `src/statek/ladownia.ts` (czysty moduł, bez zegara i losowania). Test: `src/statek/ladownia.test.mjs`, w tym 400 losowych rejsów,
> po których suma GRV zgadza się co do jednego. Konta prowadzi Skarbiec (`services/LadowniaStatkow.js` w Moście).

## Obieg

```
Skarbiec ──załadunek──▶ ŁADOWNIA ──udana przeprawa──▶ opłata wstępu zasila PULĘ, reszta płynie dalej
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

## Wyzwanie za GRV (areny)

- Tylko na statku ze Skarbca. Kosztuje 10 GRV z ładowni i zasila Pulę od razu, także po przegranej. Trzy na dobę.
- Szesnaście strzałów i losowy pokład. Wygrana: dwa kawałki mapy i 40 dublonów. Mapa ze źródła `proba` przychodzi tylko za opłacone wyzwanie i nie liczy się do sześciu map na dobę.
- Wygraną zgłasza gra z przeglądarki właściciela. Most sprawdza opłatę, nie przebieg wyzwania.

## Wspólna Pula wielu Katedr

- Katedra, która szuka map, prosi inną z rejestru o jeden skarb. Dostaje miejsce, a kwota zostaje u właścicielki.
- Skarb leży wtedy na morzu szukającej, a u siebie nikt go nie znajdzie. Najwyżej dwa naraz i trzy na dobę dla jednej Katedry. Po siedmiu dniach mapa wygasa, a po ośmiu skarb wraca.
- Po wykopaniu Katedra właścicielki płaci ze swojego konta `pula-skarbow` podpisanym rozliczeniem. Gdy śpi, wypłata czeka i idzie sama.
- „Wykopałem” to słowo tamtej Katedry. Ryzykuje się tylko to, co i tak już zatonęło.

## Jak to działa

1. **Załadunek** w Stoczni w Teterhii, tylko w porcie. GRV przechodzi z konta właściciela na `ladownia-statkow`. Statku z ładunkiem nie da się wystawić w Sklepie.
2. **Opłata** przy pierwszym wejściu na morze, po udanej przeprawie. Dotyczy tylko statku ze Skarbca. Łódź zbudowana w grze i gra bez Mostu płyną za darmo.
3. **Zatonięcie** dzieli ładunek na `wraki-statkow` i `pula-skarbow`. Nad wrakiem widać maszt i beczki, a na karcie morza hak.
4. **Hak** (`src/minigames/hak/`): 50 sekund, pięć skrzyń, prąd i cztery meduzy. Ile skrzyń, taka część wraku wraca. Jedno zarzucenie na wrak.
5. **Mapy**: wrak, dno lochu, zdobyta arena (po kawałku) i relikwia widma (dwa), najwyżej 6 znalezisk na dobę. Dwa kawałki rysują krąg na karcie, trzy stawiają krzyżyk na wodzie.
6. `GET /api/grv/ladownia` oddaje `zgodne: true`, gdy konta w Księdze równają się sumie ładowni, wraków i skarbów.

Miejsca skarbów i losowanie zostają w Skarbcu, a gra widzi tylko `widokMapy`. Wynik haka i miejsce kopania to deklaracje z przeglądarki.

## Czego jeszcze nie ma

- Wspólnej puli wielu Katedr. Dziś skarby pochodzą tylko z Twoich statków i opłat, więc krążą między Tobą a morzem.
