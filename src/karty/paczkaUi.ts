/**
 * 📦 Otwarcie paczki na ekranie — trzy karty i prawda o tym, co wypadło.
 *
 * ⚠️ PACZKA NIE ROZDAJE SAMA. Karty, dublony i przetop liczy `main.ts`; tutaj je tylko widać.
 * Dubel nie znika po cichu — ma swój wiersz, swój stan przetopu i przycisk na złoto,
 * bo inaczej gracz myśli, że go okradziono.
 */
import type { Karta } from './model.ts';
import { zbudujKarte } from '../ui/CardComponent.ts';
import { iskryKarty } from '../ui/iskryKarty.ts';
import { bezEmoji } from '../ui/ikony.ts';

/** Co się stało z dublem — tekst mówi gracz, nie kod. */
export interface WierszDubla {
  karta: Karta;
  tekst: string;
  /** Gdy dubel czeka na przetop, można go zamiast tego wziąć w złocie. */
  zloto?: { dublony: number; wez: () => void } | null;
}

export interface OknoPaczki {
  element: HTMLDivElement;
  pokaz(karty: Karta[], duble: WierszDubla[], powod: string, tytul?: string): void;
  otwarty(): boolean;
}

export function utworzOknoPaczki(): OknoPaczki {
  const element = document.createElement('div');
  element.id = 'paczka';
  element.className = 'okno';
  element.hidden = true;
  document.body.appendChild(element);

  return {
    element,
    otwarty: () => !element.hidden,
    pokaz(karty, duble, powod, tytul = 'Paczka kart') {
      element.replaceChildren();
      const h = document.createElement('h2');
      h.textContent = tytul;
      const za = document.createElement('p');
      za.className = 'za-co';
      za.textContent = powod;
      element.append(h, za);

      // 🂠 Nowe karty leżą zakryte i odwracają się po kolei. Klik odwraca od razu — nikt nie ma czekać na swoją nagrodę.
      const rzad = document.createElement('div');
      rzad.className = 'nowe';
      const spokoj = matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden;
      karty.forEach((k, i) => {
        const miejsce = document.createElement('div');
        miejsce.className = 'odkrywana';
        const odkryj = () => {
          if (miejsce.dataset.odkryta) return;
          miejsce.dataset.odkryta = '1';
          const przod = zbudujKarte(k);
          miejsce.replaceChildren(przod);
          if (spokoj) return;
          przod.animate([{ transform: 'rotateY(-88deg) scale(.96)' }, { transform: 'rotateY(0) scale(1.06)', offset: 0.7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
          iskryKarty(miejsce, k.rzadkosc, { zwykla: 8, szlachetna: 18, neonowa: 30, suwerenna: 46 }[k.rzadkosc] ?? 8);
        };
        if (spokoj) odkryj();
        else { miejsce.appendChild(zbudujKarte(k, { rewers: true })); miejsce.addEventListener('click', odkryj); setTimeout(odkryj, 550 + i * 480); }
        rzad.appendChild(miejsce);
      });
      if (karty.length) element.appendChild(rzad);

      if (duble.length) {
        const lista = document.createElement('div');
        lista.className = 'duble';
        for (const d of duble) {
          const w = document.createElement('div');
          w.className = 'dubel';
          const t = document.createElement('p'), b = document.createElement('b'), i = document.createElement('i');
          b.textContent = d.karta.nazwa;
          i.textContent = `Masz już tę kartę. ${bezEmoji(d.tekst).replace(/^./, (c) => c.toUpperCase())}`;
          t.append(b, i);
          w.append(zbudujKarte(d.karta, { mala: true }), t);
          if (d.zloto) {
            const z = document.createElement('button');
            z.type = 'button';
            z.className = 'na-zloto';
            z.textContent = `Weź złoto (+${d.zloto.dublony})`;
            z.addEventListener('click', () => {
              d.zloto!.wez();
              z.remove();
              i.textContent = `Oddane w złocie: +${d.zloto!.dublony} dublonów.`;
            });
            w.appendChild(z);
          }
          lista.appendChild(w);
        }
        element.appendChild(lista);
      }

      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'glowny';
      b.textContent = karty.length ? 'Biorę do plecaka' : 'Płynę dalej';
      b.addEventListener('click', () => { element.hidden = true; });
      element.appendChild(b);
      element.hidden = false;
    },
  };
}
