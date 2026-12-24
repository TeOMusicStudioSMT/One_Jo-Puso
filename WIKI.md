# One Jo-Puso — mapa projektu

_Plik generowany automatycznie po każdym udanym zleceniu Kodeksa. Nie pisz tu ręcznie._

## Moduły

### src/global.d.ts (19 linii) — typy
Typ okna stanu do testów (puppeteer czyta window.__gra po wciśnięciu klawiszy). Rozszerzaj TUTAJ (nowe pola dopisuj w nowych liniach), nie w main.ts.

_importuje:_ — · _używany przez:_ — (nikt!)

### src/main.ts (90 linii)
🏴‍☠️ One Jo-Puso — krok 1: morze, kamera 2.5D i statek, który płynie.

_importuje:_ swiat/morze, statek/statek · _używany przez:_ — (nikt!)

### src/statek/statek.ts (126 linii)
⛵ Statek Latarni — kadłub, maszt, żagiel i światło na szczycie. ⚠️ TEN STATEK PŁYNIE, NIE PRZESKAKUJE. Plansza jest kafelkowa, ale ruch nie: prędkość narasta i wytraca się sama (bezwładność), a ster ma ograniczoną szybkość skrętu. Żaglowiec ma się czuć jak ciężar na wodzie — inaczej cała kafelkowa plansza zmieni się w szachownicę.

```ts
export interface Statek
export function utworzStatek(scena: THREE.Scene): Statek
```

_importuje:_ — · _używany przez:_ main

### src/swiat/morze.ts (43 linii)
🌊 Morze One Jo-Puso — tafla, po której wszystko się dzieje. Jedna wielka płaszczyzna, nie siatka trójkątów: fala jest UDAWANA kolorem i połyskiem, bo na 2.5D z góry i tak nie widać geometrii fali, a każdy wierzchołek kosztowałby klatki. Prawdziwa fala wejdzie dopiero wtedy, gdy kamera zejdzie niżej.

```ts
export const BOK_MORZA = 400
export interface Morze
export function utworzMorze(scena: THREE.Scene): Morze
```

_importuje:_ — · _używany przez:_ main

## Gdzie co podpiąć (src/main.ts)

- **pętla gry** — linia ~63
- **stan do testów (window.__gra)** — linia ~60

## Ostatnie zlecenia

- ✗ Krok 1 gry One Jo-Puso: MORZE I STATEK (widok 2.5D z góry).

Zrób DWA NOWE PLIKI i podepnij je w src/main.ts:

1) NOWY P