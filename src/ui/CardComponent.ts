/**
 * 🃏 Karta kolekcjonerska — jeden składnik, z którego korzysta każda mini-gra.
 *
 * Do fali 9 stół karciany był LISTĄ NAPISÓW: „💧 Łódź Pierwszego Poranka · siła 1”. Wszystko się
 * zgadzało i nic nie wyglądało jak karty. Tu jest to samo, tylko widać ramkę rzadkości, żywioł,
 * siłę i miejsce na ilustrację.
 *
 * ⚠️ TU JEST SAMO RYSOWANIE. Co na karcie napisane, liczy `kartaOpis.ts` — bez DOM-u, więc
 * sprawdzane testem w node. Ten plik wciąga własny arkusz i dlatego do node nie wejdzie.
 *
 * ⚠️ TO JEST WIDOK, NIE SĘDZIA. Komponent niczego nie liczy i nie rozstrzyga: siłę po przewadze
 * podaje ten, kto ją policzył (`stol.ts`). Karta, która sama liczy, zaczyna grać w swoją grę.
 */
import './CardComponent.css';
import type { Karta } from '../karty/model.ts';
import { etykietaRzadkosci, znakZywiolu, znakRodzaju, tytulKarty, opisEfektu } from './kartaOpis.ts';

export * from './kartaOpis.ts';

export interface OpcjeKarty {
  /** Klikalna = `<button>`. Bez tego karta jest obrazkiem i nie łapie fokusu. */
  naKlik?: () => void;
  /** Siła PO rozstrzygnięciu (z przewagą, z premią) — pokazujemy ją zamiast bazowej. */
  sila?: number | null;
  przewaga?: boolean;
  uszkodzona?: boolean;
  /** Mniejsza karta — historia rund. */
  mala?: boolean;
  /** Rewers: karta, której gracz jeszcze nie widzi. */
  rewers?: boolean;
  /** Dodatkowa linijka na dole (np. „🔄 wymień”). */
  podpis?: string;
  /** Dodatkowe klasy, gdy mini-gra chce swój wariant. */
  klasa?: string;
}

/**
 * Buduje kartę. `<button>` gdy klikalna, `<div>` gdy tylko do oglądania.
 *
 * ⚠️ Wszystko przez `textContent`, nigdy `innerHTML`: nazwy i opisy kart piszą paczki dnia, a te
 * pisze model językowy. Napis z paczki nie ma prawa stać się znacznikiem w naszym oknie.
 */
export function zbudujKarte(k: Karta, o: OpcjeKarty = {}): HTMLElement {
  const klikalna = typeof o.naKlik === 'function';
  const el = document.createElement(klikalna ? 'button' : 'div');
  if (klikalna) (el as HTMLButtonElement).type = 'button';

  const zywiol = k.przyStole?.zywiol ?? '';
  el.className = [
    'jp-karta', `jp-karta--${k.rzadkosc}`,
    zywiol ? `jp-karta--${zywiol}` : '',
    o.mala ? 'jp-karta--mala' : '',
    o.rewers ? 'jp-karta--rewers' : '',
    o.przewaga ? 'jp-karta--przewaga' : '',
    o.uszkodzona ? 'jp-karta--uszkodzona' : '',
    o.klasa ?? '',
  ].filter(Boolean).join(' ');

  if (o.rewers) {
    // 🂠 Rewers nie zdradza ANI nazwy, ani rzadkości — inaczej zakryta karta nie byłaby zakryta.
    el.title = 'Karta przeciwnika — zakryta.';
    const znak = document.createElement('span');
    znak.className = 'jp-karta__znak';
    znak.textContent = '🂠';
    el.appendChild(znak);
    return el;
  }

  el.title = tytulKarty(k);

  const gora = document.createElement('span');
  gora.className = 'jp-karta__gora';
  const zyw = document.createElement('span');
  zyw.className = 'jp-karta__zywiol';
  zyw.textContent = znakZywiolu(k);
  const sila = document.createElement('span');
  sila.className = 'jp-karta__sila';
  const liczba = o.sila ?? k.przyStole?.sila ?? null;
  sila.textContent = liczba === null ? '–' : `${liczba}${o.przewaga ? ' ⬆' : ''}`;
  gora.append(zyw, sila);
  el.appendChild(gora);

  const obraz = document.createElement('span');
  obraz.className = 'jp-karta__obraz';
  if (k.obraz) {
    const img = document.createElement('img');
    img.src = k.obraz;
    img.alt = '';
    // ⚠️ Brak pliku = znak rodzaju, nie połamana ikonka. Karta bez obrazu gra od razu.
    img.addEventListener('error', () => {
      img.remove();
      const znak = document.createElement('span');
      znak.className = 'jp-karta__znak';
      znak.textContent = znakRodzaju(k);
      obraz.appendChild(znak);
    });
    obraz.appendChild(img);
  } else {
    const znak = document.createElement('span');
    znak.className = 'jp-karta__znak';
    znak.textContent = znakRodzaju(k);
    obraz.appendChild(znak);
  }
  el.appendChild(obraz);

  const nazwa = document.createElement('span');
  nazwa.className = 'jp-karta__nazwa';
  nazwa.textContent = k.nazwa;
  el.appendChild(nazwa);

  const rzadkosc = document.createElement('span');
  rzadkosc.className = 'jp-karta__rzadkosc';
  rzadkosc.textContent = etykietaRzadkosci(k.rzadkosc);
  el.appendChild(rzadkosc);

  const tekstEfektu = o.mala ? null : opisEfektu(k);
  if (tekstEfektu) {
    const efekt = document.createElement('span');
    efekt.className = 'jp-karta__efekt';
    efekt.textContent = tekstEfektu;
    el.appendChild(efekt);
  }

  if (o.podpis) {
    const p = document.createElement('span');
    p.className = 'jp-karta__podpis';
    p.textContent = o.podpis;
    el.appendChild(p);
  }

  if (klikalna) el.addEventListener('click', () => o.naKlik!());
  return el;
}

/** Rząd kart, który się zawija. Tyle razy powtarzany, że zasługuje na własną funkcję. */
export function rzadKart(karty: HTMLElement[], klasa = ''): HTMLDivElement {
  const r = document.createElement('div');
  r.className = `jp-rzad ${klasa}`.trim();
  for (const k of karty) r.appendChild(k);
  return r;
}
