# ⛵ Statek GRV: jeden obiekt dla One Jo-Puso, Teterhii i Skarbca

> Kod: `src/statek/statekGrv.ts` (czysty moduł, bez three.js i DOM-u), katalog modułów: `src/dane/moduly-statku.json`,
> test: `src/przygoda/przygoda.test.mjs`. Gracz widzi go w oknie „Baza” (klawisz B), skąd może też pobrać plik JSON.

## Kształt

```json
{
  "wersja": 1,
  "rodzaj": "grv-statek",
  "id": "statek-03063543aa02",
  "nazwa": "Poranna Latarnia",
  "tworca_katedra": null,
  "moduly": { "kadlub": "kadlub-debowy", "zagle": "zagiel-szyty", "armaty": "stara-lufa", "galion": "galion-mewa" },
  "statystyki": { "kadlub": 40, "predkosc": 0.4, "dziala": 0, "cisza": 0.07, "wytrzymalosc": 2, "zwrotnosc": 0.1 },
  "historia": {
    "dorobek": { "bitwy": 3, "abordaze": 1, "okrety": 0, "wraki": 2, "widma": 1, "przeprawy": 1 },
    "morza": ["morze-pierwszej-mgly", "morze-szklanych-pradow"],
    "wpisy": [{ "nr": 7, "kiedy": "2026-12-27T19:58:17.094Z", "co": "przeprawy", "morze": "morze-pierwszej-mgly", "opis": "Przeprawa przez cieśninę: Morze Szklanych Prądów." }]
  },
  "wycena_grv": 214
}
```

## Trzy zasady

1. **Prawdą są tylko `moduly` i `historia`.** `statystyki` i `wycena_grv` liczy `przelicz()`, także przy wczytaniu. Kto dopisze sobie ręcznie wycenę, zobaczy po wczytaniu prawdziwą.
2. **Wycena to nie pieniądze.** Składa się na nią 10 na start, wartość materiałów i dublonów włożonych w moduły, dorobek oraz 40 za każde kolejne morze. Każde następne takie samo zdarzenie waży 0,88 poprzedniego, więc setna ta sama bitwa nie dokłada prawie nic.
3. **`tworca_katedra: null` znaczy „zbudowany w grze, bez pieczęci”.** Nick Katedry wpisze Stocznia w Teterhii razem z podpisem.

`bledyStatku(x)` oddaje listę powodów, dla których obiekt nie jest naszym statkiem. Pusta lista = można nim płynąć.

## Co jest dziś, a czego jeszcze nie ma

| | Stan |
|---|---|
| Format, przeliczanie, sprawdzarka, historia z rejsów | jest |
| Moduły, które naprawdę działają: kadłub i armaty w pojedynku, prędkość na morzu, krąg wzroku, wytrzymałość i ster w przeprawie | jest |
| Wygląd statku składany z modułów | nie ma, kadłub nadal bierze się z karty `statek` |
| Stocznia w Teterhii (te same materiały: `drewno` i `krysztal`) | nie ma |
| Węzeł w Skarbcu GRV, podpis i bramka portalu | nie ma, gra używa statku z zapisu |
| Sklep ze statkami i tantiemy dla twórcy | nie ma |

## Na czym to stanie w Katedrze

- Własność i podpis: `WlasnoscPrzedmiotow` i `PieczecPrzedmiotu`, tak jak przedmioty z TeoQuest. Podpis obejmuje `id`, `tworca_katedra`, `moduly` i `historia`; liczby wyliczane nie muszą być podpisane, bo każdy policzy je sam.
- Sprzedaż między Katedrami: `RozliczeniaKatedr` (dwie połowy przelewu spięte podpisami). Księgi są osobne, więc tantiemy to osobne pokwitowanie, a nie ruch w cudzej księdze.
- Wysokość tantiem ustala Suweren.
- ⚠️ Zapis gry leży w przeglądarce i da się go przepisać. Historia przysłana z gry jest deklaracją; Skarbiec powinien przyjmować wpisy pojedynczo, z limitem tempa, zamiast całej historii naraz.
