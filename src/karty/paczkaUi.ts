/**
 * 📦 Otwarcie paczki na ekranie — trzy karty i prawda o tym, co wypadło.
 *
 * ⚠️ PACZKA NIE ROZDAJE SAMA. Karty, dublony i przetop liczy `main.ts`; tutaj je tylko widać.
 * Dubel nie znika po cichu — ma swój wiersz, swój stan przetopu i przycisk na złoto,
 * bo inaczej gracz myśli, że go okradziono.
 */
import type { Karta } from './model.ts';
import { ODBICIA } from './pakiet.ts';

/** Co się stało z dublem — tekst mówi gracz, nie kod. */
export interface WierszDubla {
  karta: Karta;
  tekst: string;
  /** Gdy dubel czeka na przetop, można go zamiast tego wziąć w złocie. */
  zloto?: { dublony: number; wez: () => void } | null;
}

export interface OknoPaczki {
  element: HTMLDivElement;
  pokaz(karty: Karta[], duble: WierszDubla[], powod: string): void;
  otwarty(): boolean;
}

function wiersz(k: Karta, podpis: string, klasa = ''): HTMLDivElement {
  const w = document.createElement('div');
  w.className = `karta-paczki ${k.rzadkosc}${klasa ? ` ${klasa}` : ''}`;
  w.title = k.opis;
  w.innerHTML = '<b></b><i></i>';
  (w.querySelector('b') as HTMLElement).textContent = k.nazwa;
  (w.querySelector('i') as HTMLElement).textContent = podpis;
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
    pokaz(karty, duble, powod) {
      element.replaceChildren();
      const h = document.createElement('h2');
      h.textContent = '📦 Paczka kart';
      element.appendChild(h);
      const za = document.createElement('p');
      za.className = 'za-co';
      za.textContent = powod;
      element.appendChild(za);

      for (const k of karty) {
        element.appendChild(wiersz(k, `${ODBICIA[k.rzadkosc].nazwa} · siła ${k.przyStole?.sila ?? 0}`));
      }

      for (const d of duble) {
        const w = wiersz(d.karta, d.tekst, 'dubel');
        if (d.zloto) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'na-zloto';
          b.textContent = `weź złoto (+${d.zloto.dublony})`;
          b.addEventListener('click', () => {
            d.zloto!.wez();
            b.remove();
            (w.querySelector('i') as HTMLElement).textContent = `oddane w złocie: +${d.zloto!.dublony} dublonów`;
          });
          w.appendChild(b);
        }
        element.appendChild(w);
      }

      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'zamknij-paczke';
      b.textContent = 'Biorę';
      b.addEventListener('click', () => { element.hidden = true; });
      element.appendChild(b);
      element.hidden = false;
    },
  };
}
