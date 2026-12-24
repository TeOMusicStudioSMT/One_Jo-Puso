/**
 * 💾 Pasek zapisu — jedno zdanie prawdy o tym, czy gra pamięta.
 *
 * ⚠️ NIEUDANY ZAPIS MA BYĆ WIDAĆ. Gra, która po cichu przestała zapisywać (pełny magazyn, tryb
 * prywatny), jest gorsza niż gra bez zapisu: gracz dowiaduje się o stracie dopiero przy odświeżeniu.
 *
 * ⚠️ „OD NOWA" PYTA DRUGI RAZ. Jeden klik obok kasowałby godziny żeglugi bez odwrotu.
 */
import { bezEmoji } from '../ui/ikony.ts';

export interface PasekZapisu {
  element: HTMLDivElement;
  /** Zapisano — pokazujemy godzinę, bo „zapisano" bez godziny nie mówi nic. */
  zapisano(kiedy: Date): void;
  /** Nie udało się — mówimy, dlaczego, zamiast migać kłamliwym „zapisano". */
  bledny(powod: string): void;
  /** Pierwsze wejście albo zapis odrzucony: skąd ta gra się wzięła. */
  powitanie(tekst: string): void;
}

const CZAS = (d: Date) => d.toTimeString().slice(0, 8);

export function utworzPasekZapisu(odNowa: () => void): PasekZapisu {
  const element = document.createElement('div');
  element.id = 'zapis';
  const tekst = document.createElement('span');
  tekst.className = 'stan';
  const przycisk = document.createElement('button');
  przycisk.type = 'button';
  przycisk.className = 'odnowa';
  przycisk.textContent = 'Od nowa';
  element.append(tekst, przycisk);
  document.body.appendChild(element);

  let pyta = 0;
  /**
   * ⚠️ „Wczytano grę z…" MA SIĘ DAĆ PRZECZYTAĆ. Zmierzone na ekranie: pierwszy automatyczny zapis
   * po trzech sekundach zmiatał powitanie, zanim gracz zdążył zobaczyć, że gra go pamięta.
   * Błąd zapisu przebija powitanie zawsze — zła wiadomość nie czeka w kolejce.
   */
  let powitanieDo = 0;
  przycisk.addEventListener('click', () => {
    // ⚠️ Drugi klik musi paść świadomie, ale nie zostaje „uzbrojony" na zawsze: po 5 s wraca do siebie.
    if (!pyta || Date.now() - pyta > 5000) {
      pyta = Date.now();
      przycisk.textContent = 'Na pewno? Stracisz wszystko';
      przycisk.classList.add('pyta');
      setTimeout(() => {
        if (!pyta || Date.now() - pyta < 5000) return;
        pyta = 0;
        przycisk.textContent = 'Od nowa';
        przycisk.classList.remove('pyta');
      }, 5200);
      return;
    }
    pyta = 0;
    odNowa();
  });

  return {
    element,
    zapisano(kiedy) {
      if (Date.now() < powitanieDo) return;
      tekst.className = 'stan';
      tekst.textContent = `Zapisano o ${CZAS(kiedy)}`;
    },
    bledny(powod) {
      tekst.className = 'stan zle';
      tekst.textContent = `Zapis się nie udał: ${powod}`;
    },
    powitanie(t) {
      powitanieDo = Date.now() + 10000;
      tekst.className = 'stan';
      const c = bezEmoji(t);
      tekst.textContent = c.charAt(0).toUpperCase() + c.slice(1);
    },
  };
}
