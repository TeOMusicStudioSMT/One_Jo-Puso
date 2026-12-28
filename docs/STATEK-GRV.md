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
  "wycena_grv": 214,
  "uszkodzenia": 0
}
```

`uszkodzenia` (0–5) doszły 27.12.2026. Starszy statek ich nie ma i liczy się jako cały.

## Trzy zasady

1. **Prawdą są tylko `moduly` i `historia`.** `statystyki` i `wycena_grv` liczy `przelicz()`, także przy wczytaniu. Kto dopisze sobie ręcznie wycenę, zobaczy po wczytaniu prawdziwą.
2. **Wycena to nie pieniądze.** Składa się na nią 10 na start, wartość materiałów i dublonów włożonych w moduły, dorobek oraz 40 za każde kolejne morze. Każde następne takie samo zdarzenie waży 0,88 poprzedniego, więc setna ta sama bitwa nie dokłada prawie nic.
3. **`tworca_katedra: null` znaczy „zbudowany w grze, bez pieczęci”.** Stocznia w Teterhii wpisuje nick Katedry razem z podpisem i ten nick zostaje na zawsze, także po sprzedaży.

`bledyStatku(x)` oddaje listę powodów, dla których obiekt nie jest naszym statkiem. Pusta lista = można nim płynąć.

## Trzy próby i rozbitek

- Statek ma **3 próby**. Jedną zabiera przegrany pojedynek armatni, przegrany abordaż i rozbicie w cieśninie.
- **Legendarne rzeczy dokładają próby**, razem najwyżej 3: suwerenny ekwipunek na pokładzie i legendarne przedmioty z TeoQuest pokazane przez portal.
- Łatanie jednej próby: we własnej bazie 5 drewna, 1 żelazo i 5 dublonów, na wyspie handlowej 14 dublonów.
- Po ostatniej próbie statek tonie. Przepadają moduły, karta kadłuba i ładownia (Skarbiec w bazie ratuje część). **Baza, poznane morza, talia i dublony zostają.** Dalej płynie się nową łodzią albo wraca do Sali Portalu.
- Kapitan zatopionego statku dryfuje na tratwie na tym samym morzu, a gra podpowiada kierunek. Wyłowiony oddaje najlepszy moduł, kartę kadłuba i połowę materiałów.

Kod: `src/przygoda/rozbitek.ts`, test: `src/przygoda/rozbitek.test.mjs`.

## Węzeł w Skarbcu

Most: `services/StatkiGrv.js`, księga `_OtakOs_Wymiar/statki-grv.json`. Każdy wpis (`wodowanie`, `portal`, `dziennik`, `rozbicie`, `ratunek`) nosi skrót poprzedniego i podpis Katedry, a węzeł jest tylko odczytem tych wpisów:

```json
{
  "rodzaj": "grv-statek-wezel",
  "wersja": 1,
  "wlasciciel": "teo-mas",
  "projekt": { "tworca_katedra": "teo-mas", "tantiemy_procent": 10 },
  "stan": "w-rejsie",
  "miejsce": "one-jo-puso",
  "od": "2026-12-27T20:39:20.874Z",
  "kapitan": null,
  "statek": { "rodzaj": "grv-statek" }
}
```

- `stan`: `w-porcie`, `w-rejsie` albo `rozbity`. Rozbity statek ma `kapitan.stan`: `dryfuje`, potem `uratowany`.
- Statek jest zawsze w jednym miejscu, a na morzu może być jeden naraz.
- Rejs dosyła nowe wpisy historii co 20 sekund, najwyżej 20 na raz i 60 na godzinę. Statystyki i wycenę liczy Most tym samym plikiem `statekGrv.ts`, którego używa gra.
- **Tantiemy: 10% ceny każdej odsprzedaży dla Katedry, która zaprojektowała statek.**

## Co jest dziś, a czego jeszcze nie ma

| | Stan |
|---|---|
| Format, przeliczanie, sprawdzarka, historia z rejsów | jest |
| Moduły, które naprawdę działają: kadłub i armaty w pojedynku, prędkość na morzu, krąg wzroku, wytrzymałość i ster w przeprawie | jest |
| Stocznia w Teterhii: moduły, nazwa, koszt w surowcach z wyspy, podgląd statku na pochylni | jest |
| Węzeł w Skarbcu, podpis, portal, dziennik z rejsu | jest |
| Trzy próby, rozbitek i ratunek | jest |
| Wygląd statku na morzu składany z modułów (`src/statek/wygladModulow.ts`): morze, pojedynek armatni i przeprawa | jest. Statek ze Skarbca zawsze wygląda tak, jak go zbudowano. Lokalny z kartą, która ma własną bryłę, zostaje przy bryle karty |
| Sklep Statków i wypłata tantiem | jest (Marketplace → Statki). Sprawdzony na trzech próbnych Katedrach, między prawdziwymi jeszcze nie |
| Ładownia GRV, wrak ze skarbem i Mapy Skarbów ([LADOWNIA-GRV.md](LADOWNIA-GRV.md)) | jest, dla jednej Katedry |
| Cudzy kapitan na Twoim morzu | działa: po dobie bez ratunku kapitan może wypłynąć w innej Katedrze. Ratownik dostaje 25 dublonów, 2 drewna i 2 płótna, a właściciel przy następnym wejściu do gry odzyskuje kapitana i to, co ocalił |

## Jak działa Sklep Statków

- Kupujący płaci pełną cenę i dostaje **akt własności** podpisany przez sprzedającego. W akcie płynie **metryka**: wpis wodowania podpisany przez twórcę, więc nie da się podać innego twórcy, żeby ominąć tantiemy.
- Zaraz po sprzedaży Katedra sprzedającego sama wysyła 10% twórcy. Gdy twórca śpi, GRV czekają odłożone i idą, kiedy wróci. Gdy sprzedaje sam twórca, tantiem nie ma.
- Wystawiony statek nie wypływa. Statek na morzu i na dnie nie jest na sprzedaż.

- Sprzedaż między Katedrami: `RozliczeniaKatedr` (dwie połowy przelewu spięte podpisami). Księgi są osobne, więc tantiemy to osobne pokwitowanie, a nie ruch w cudzej księdze.
- ⚠️ Zapis gry leży w przeglądarce i da się go przepisać. Historia przysłana z gry jest deklaracją, dlatego Skarbiec przyjmuje wpisy pojedynczo i z limitem tempa.
