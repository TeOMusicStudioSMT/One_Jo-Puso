/**
 * 📦 Otwarcie paczki na ekranie — trzy karty i prawda o tym, co wypadło.
 *
 * ⚠️ PACZKA NIE ROZDAJE SAMA. Karty i dublony dopisuje `main.ts`; tutaj je tylko widać.
 * Dubel nie znika po cichu — ma swój wiersz i swoją kwotę, bo inaczej gracz myśli, że go okradziono.
 */
import type { Karta } from './model.ts';
import { ODBICIA, type Paczka } from './pakiet.ts';

export interface OknoPaczki {
  element: HTMLDivElement;
  pokaz(p: Paczka, powod: string): void;
  otwarty(): boolean;
}

function wiersz(k: Karta, dublony: number | null): HTMLDivElement {
  const w = document.createElement('div');
  w.className = `karta-paczki ${k.rzadkosc}`;
  w.title = k.opis;
  const o = ODBICIA[k.rzadkosc];
  w.innerHTML = '<b></b><i></i>';
  (w.querySelector('b') as HTMLElement).textContent = k.nazwa;
  (w.querySelector('i') as HTMLElement).textContent = dublony === null
    ? `${o.nazwa} · siła ${k.przyStole?.sila ?? 0}`
    : `${o.nazwa} · masz już takie odbicie → +${dublony} dublonów`;
  return w;
}

export function utworzOknoPaczki(): OknoPaczki {
  const element = document.createElement('div');
  element.id = 'paczka';
  element.hidden = true;
  document.body.appendChild(element);

  return {
    element,
    otwarty: () => !element.hidden,
    pokaz(p, powod) {
      element.replaceChildren();
      const h = document.createElement('h2');
      h.textContent = '📦 Paczka kart';
      element.appendChild(h);
      const za = document.createElement('p');
      za.className = 'za-co';
      za.textContent = powod;
      element.appendChild(za);
      for (const k of p.karty) element.appendChild(wiersz(k, null));
      for (const d of p.duble) element.appendChild(wiersz(d.karta, d.dublony));
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'zamknij-paczke';
      b.textContent = p.dublony ? `Biorę (+${p.dublony} dublonów za duble)` : 'Biorę';
      b.addEventListener('click', () => { element.hidden = true; });
      element.appendChild(b);
      element.hidden = false;
    },
  };
}
