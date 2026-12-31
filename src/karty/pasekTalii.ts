/**
 * 🎒 Panel talii — pokład i plecak, czyli co działa i co tylko leży.
 *
 * ⚠️ TO JEST JEDYNE MIEJSCE, GDZIE GRACZ WIDZI RÓŻNICĘ między kartą zdobytą a kartą używaną.
 * Bez tego panelu „zdobyłem kartę" nie znaczy nic: wszystko działałoby samo i wybór by zniknął.
 *
 * Panel niczego nie liczy. Klika się w nim `zaladuj`/`zdejmij` na talii, a skutki (promień
 * odkrycia, prędkość, kadłub) wychodzą z `main.ts` przez `naZmiane`. Jedna prawda, jedno miejsce.
 */
import { type Karta } from './model.ts';
import { type Talia } from './talia.ts';
import { utworzAlbum, type Album } from './albumUi.ts';
import { ikona as znak, IKONA_RODZAJU } from '../ui/ikony.ts';

/** Krótka linijka „co ta karta robi" — z pól karty, nie z opisu literackiego. */
export function czymDziala(k: Karta): string {
  const czesci: string[] = [];
  const m = k.naMorzu ?? {};
  if (m.promienOdkrycia) czesci.push(`${m.promienOdkrycia > 0 ? '+' : ''}${m.promienOdkrycia} widoku`);
  if (m.predkosc) czesci.push(`${m.predkosc > 0 ? '+' : ''}${m.predkosc} prędkości`);
  if (m.miejsceZalogi) czesci.push(`${m.miejsceZalogi > 0 ? '+' : ''}${m.miejsceZalogi} koi`);
  if (m.zasiegOwocu) czesci.push(`${m.zasiegOwocu > 0 ? '+' : ''}${m.zasiegOwocu} zasięgu Owocu`);
  if (k.rodzaj === 'postac') czesci.push('zajmuje koję');
  const s = k.przyStole ?? {};
  if (s.sila) czesci.push(`siła ${s.sila} przy stole`);
  // karta bez liczb na morzu mówi to wprost, zamiast udawać, że coś robi po cichu
  return czesci.length ? czesci.join(' · ') : 'na morzu nic — tylko przy stole';
}

export interface PanelTalii {
  element: HTMLDivElement;
  odswiez(): void;
  album: Album;
}

export function utworzPanelTalii(talia: Talia, naZmiane: () => void): PanelTalii {
  const element = document.createElement('div');
  element.id = 'talia';
  if (innerWidth < 900) element.classList.add('zwinieta');
  document.body.appendChild(element);

  let powod = '';
  /** Jedna droga dla wiersza i dla karty w albumie. Oddaje powód odmowy albo pusty napis. */
  function przeloz(k: Karta, naPokladzie: boolean): string {
    // ⚠️ Odmowa MA POWÓD. Karta, która nie wchodzi w ciszy, wygląda jak zepsuty przycisk.
    if (naPokladzie) { talia.zdejmij(k.id); powod = ''; } else powod = talia.zaladuj(k.id) ? '' : k.rodzaj === 'postac' ? 'Koja zajęta — najpierw zejdź z kimś na ląd.' : 'Ta karta nie wchodzi na pokład.';
    odswiez(); naZmiane(); return powod;
  }
  const album = utworzAlbum(talia, czymDziala, przeloz);

  function rzad(k: Karta, gdzie: 'pokład' | 'plecak'): HTMLButtonElement {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rzad';
    b.title = `${k.opis}\n${czymDziala(k)}`;
    b.innerHTML = '<span class="ikona"></span><span class="tresc"><b></b><i></i></span><span class="ruch"></span>';
    const ikona = b.querySelector('.ikona') as HTMLElement;
    // 🖼️ Twarz z pakietu, gdy jest. Karta bez obrazu gra dalej ze znakiem rodzaju — nie czekamy
    // z mechaniką na Paletę i nie zostawiamy pustej ramki.
    if (k.obraz) {
      const img = document.createElement('img');
      img.src = k.obraz;
      img.alt = '';
      img.loading = 'lazy';
      img.addEventListener('error', () => { img.replaceWith(znak(IKONA_RODZAJU[k.rodzaj] ?? 'karty')); });
      ikona.appendChild(img);
    } else ikona.appendChild(znak(IKONA_RODZAJU[k.rodzaj] ?? 'karty'));
    b.classList.add(k.rzadkosc, `z-${k.przyStole?.zywiol ?? 'brak'}`);
    // ⚡ Karta połamana przez sztorm leży dalej na pokładzie, ale nie liczy się ani jedną liczbą —
    // i musi to być widać TUTAJ, bo inaczej gracz szuka w grze błędu, którego nie ma.
    const zlamana = talia.uszkodzona(k.id);
    if (zlamana) b.classList.add('uszkodzona');
    (b.querySelector('b') as HTMLElement).textContent = k.nazwa;
    (b.querySelector('i') as HTMLElement).textContent = zlamana ? `połamana sztormem — ${czymDziala(k)} nie działa` : czymDziala(k);
    (b.querySelector('.ruch') as HTMLElement).textContent = gdzie === 'pokład' ? 'zdejmij' : 'załóż';
    b.addEventListener('click', () => { przeloz(k, gdzie === 'pokład'); });
    return b;
  }

  function sekcja(tytul: string, karty: Karta[], gdzie: 'pokład' | 'plecak', pusto: string) {
    const s = document.createElement('div');
    s.className = 'sekcja';
    const h = document.createElement('h3');
    h.textContent = tytul;
    s.appendChild(h);
    if (!karty.length) {
      const p = document.createElement('p');
      p.className = 'pusto';
      p.textContent = pusto;
      s.appendChild(p);
    }
    for (const k of karty) s.appendChild(rzad(k, gdzie));
    element.appendChild(s);
  }

  function odswiez() {
    element.replaceChildren();
    const b = talia.bonusy();
    // 🎒 Nagłówek zwija panel: morze ma być widać, a talia ma być o jedno kliknięcie stąd.
    const naglowek = document.createElement('button');
    naglowek.type = 'button';
    naglowek.className = 'naglowek';
    naglowek.setAttribute('aria-expanded', String(!element.classList.contains('zwinieta')));
    const napis = document.createElement('b');
    napis.textContent = 'Talia';
    const ile = document.createElement('span');
    ile.textContent = `na pokładzie ${talia.stan.pokład.length}, w plecaku ${talia.stan.plecak.length}, koje ${talia.zaloga().length} z ${talia.stan.miejscZalogi + b.miejsceZalogi}`;
    naglowek.append(znak('plecak'), napis, ile);
    naglowek.addEventListener('click', () => { element.classList.toggle('zwinieta'); odswiez(); naglowek.blur(); });
    element.appendChild(naglowek);
    const rozloz = document.createElement('button'); rozloz.type = 'button'; rozloz.className = 'rozloz'; const klawisz = document.createElement('kbd'); klawisz.textContent = 'J'; const co = document.createElement('span'); co.textContent = 'Rozłóż karty na stole'; rozloz.append(co, klawisz); rozloz.addEventListener('click', () => { rozloz.blur(); album.otworz(); }); element.appendChild(rozloz);
    sekcja('Na pokładzie: działa', talia.stan.pokład, 'pokład', 'Pusty pokład.');
    sekcja('W plecaku: czeka', talia.stan.plecak, 'plecak', 'Plecak pusty — wszystko jest w robocie.');
    if (powod) {
      const p = document.createElement('p');
      p.className = 'powod';
      p.textContent = powod;
      element.appendChild(p);
    }
    album.odswiez();
  }

  odswiez();
  return { element, odswiez, album };
}
