# 🗺️ Plan One Jo-Puso

> Co stoi, co jest następne i **jak dołożyć swoją mini-grę**, nie dotykając reszty gry.
> Zasady: [rules.md](rules.md). Sprawdzanie: [verify.md](verify.md).

## Co już stoi

| kawałek | gdzie | stan |
|---|---|---|
| Morze, mgła, wyspy z ziarna | `src/swiat/` | ✅ |
| Statek z karty `statek`, załoga = pokład | `src/statek/`, `src/karty/talia.ts` | ✅ |
| 🎴 Stół karciany (bot na tych samych zasadach) | `src/stol/` | ✅ mini-gra |
| 🏝️ Plansza wyspy (pierścień 16 pól, 2k6, sztorm) | `src/wyspa/` | ✅ mini-gra |
| Paczki Rady 7, 32 efekty, Alchemia Przetopu | `src/karty/pakiet.ts` | ✅ |
| ⛵ Żywe Morze: czujność, typy statków, list gończy, karta morza | `src/swiat/` | ✅ Etap 1 |
| 🗝️ Loch (cztery komnaty, karty z talii) | `src/minigames/loch/` | ✅ mini-gra |
| 🌀 Przeprawa przez cieśninę | `src/minigames/przeprawa/` | ✅ Etap 3 |
| 🏗️ Baza, ładownia i trzy karty mórz | `src/przygoda/`, bryły `src/swiat/budowle.ts` | ✅ Etap 3 |
| ⛵ Statek w formacie GRV | `src/statek/statekGrv.ts` | ✅ dane, węzeł w Skarbcu czeka |
| 💾 Zapis gry | `src/zapis/` | ✅ |
| 🔌 Gniazdo mini-gier | `src/minigames/registry.ts` | ✅ |
| 🃏 Karta kolekcjonerska (wizualna) | `src/ui/CardComponent.ts` | ✅ |

## Następne kroki

**Trzy etapy Wielkiej Przygody Morskiej są w grze.** Następna duża rzecz to **Statek GRV i portal z Teterhii**: [docs/STATEK-GRV.md](docs/STATEK-GRV.md), [docs/GDD.md](docs/GDD.md). Poza nią czekają:

1. **🎣 Połów ryb** — pierwsza mini-gra pisana OD RAZU jako moduł; sprawdzian, czy gniazdo jest
   wygodne, czy tylko wygląda na wygodne. Dostępna przy wyspie z portem.
2. **🏛️ Planszówka portowa** — druga mini-gra na wyspie; dziś plansza wyspy jest jedna dla wszystkich.
3. **Karta kolekcjonerska w panelu talii** — dziś wizualne karty są przy stole, panel talii dalej
   jest listą wierszy.
4. **Bryły 3D załogi** — portrety są, rigów nie.
5. **Panel bramy paczek w Hubie Katedry** — dziś ✓/✕ idzie przez Izbę Akceptacji na StoL.

## Jak dołożyć mini-grę

Cztery kroki i ani jednego dotknięcia `main.ts` poza rejestracją:

1. `src/minigames/polow/polow.ts` — **zasady bez DOM-u**. Czyste funkcje, deterministyczne z ziarna
   wyspy, żeby ta sama wyspa dawała ten sam połów.
2. `src/minigames/polow/polowUi.ts` — okno. Składniki wspólne bierz z `src/ui/`.
3. Opisz grę jako `MiniGra` i zarejestruj:

```ts
rejestr.zarejestruj({
  id: 'polow-ryb',
  nazwa: 'Połów ryb',
  znak: '🎣',
  opis: 'Przy porcie zarzucasz sieć. Co wyciągniesz, zależy od wyspy.',
  dostepna: (m) => m.wyspa !== null && m.odkryta,
  otworz: (m) => otworzPolow(m.wyspa!),
});
```

4. `src/minigames/polow/polow.test.mjs` — zasady testem. Potem `npm test && npm run build`
   i sprawdzenie na ekranie.

**`dostepna()` nie może nic otwierać ani zapisywać** — pytamy o nią przy każdym rysowaniu HUD-u.
Mini-gra nie dopisuje nic do zapisu bez uzgodnienia (patrz `rules.md`, zasada 1).

## Czego nie robimy

- Płatnych API w grze. Gra ma chodzić z pliku, lokalnie, bez klucza.
- Drugiego źródła prawdy o kartach — widełki i rejestr efektów mieszkają w `src/karty/pakiet.ts`
  i czyta je także brama paczek po stronie Katedry.
- Mini-gry, która wie o `main.ts`. Jak potrzebuje czegoś ze świata — dokładamy to do `MiejsceGry`.
