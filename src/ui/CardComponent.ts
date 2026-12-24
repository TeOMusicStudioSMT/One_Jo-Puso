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
import { RZADKOSCI } from '../karty/model.ts';
import { etykietaRzadkosci, tytulKarty, opisEfektu } from './kartaOpis.ts';
import { ikona, IKONA_RODZAJU, NAZWA_ZYWIOLU, type Ikona } from './ikony.ts';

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
    el.appendChild(ikona('swiatlo', 'jp-karta__znak'));
    return el;
  }

  el.title = tytulKarty(k);

  const span = (klasa: string, tekst?: string) => { const x = document.createElement('span'); x.className = klasa; if (tekst !== undefined) x.textContent = tekst; return x; };

  // 🖼️ Ilustracja: portret z paczki na pergaminie albo — gdy obrazu nie ma — znak rodzaju na barwie żywiołu.
  const obraz = span('jp-karta__obraz');
  const zastepczy = () => { obraz.classList.remove('portret'); obraz.appendChild(ikona(IKONA_RODZAJU[k.rodzaj] ?? 'karty', 'jp-karta__znak')); };
  if (k.obraz) {
    const img = document.createElement('img');
    img.src = k.obraz;
    img.alt = '';
    obraz.classList.add('portret');
    // ⚠️ Brak pliku = znak rodzaju, nie połamana ikonka. Karta bez obrazu gra od razu.
    img.addEventListener('error', () => { img.remove(); zastepczy(); });
    obraz.appendChild(img);
  } else zastepczy();
  el.appendChild(obraz);

  const liczba = o.sila ?? k.przyStole?.sila ?? null;
  const sila = span('jp-karta__sila', liczba === null ? '–' : String(liczba));
  if (o.przewaga) sila.classList.add('wyzej');
  el.appendChild(sila);
  if (zywiol) { const z = ikona(zywiol as Ikona, 'jp-karta__zywiol'); z.title = `żywioł: ${NAZWA_ZYWIOLU[zywiol] ?? zywiol}`; el.appendChild(z); }

  el.appendChild(span('jp-karta__nazwa', k.nazwa));
  const tekstEfektu = o.mala ? null : opisEfektu(k)?.replace(/^✨ /, '');
  const efekt = span('jp-karta__efekt');
  efekt.appendChild(span('tekst', tekstEfektu ?? (o.mala ? '' : k.opis)));
  if (!tekstEfektu) efekt.classList.add('opis');
  el.appendChild(efekt);

  // 💠 Rzadkość dwa razy: ile kamieni świeci (z daleka) i jak się nazywa (z bliska).
  const rzadkosc = span('jp-karta__rzadkosc');
  const kamienie = span('kamienie'); for (let i = 0; i < RZADKOSCI.length; i++) kamienie.appendChild(span(i <= RZADKOSCI.indexOf(k.rzadkosc) ? 'k swieci' : 'k'));
  rzadkosc.append(kamienie, span('slowo', etykietaRzadkosci(k.rzadkosc)));
  el.appendChild(rzadkosc);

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
