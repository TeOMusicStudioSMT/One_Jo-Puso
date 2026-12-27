/**
 * 🪟 Jedno okno decyzji dla starcia na morzu, brzegu wyspy i lochu: tytuł, jedno zdanie, liczby i przyciski.
 *
 * ⚠️ UI NICZEGO NIE ROZSTRZYGA. Dostaje gotowe opcje i woła funkcję, którą dostało. Opcja, na którą Cię nie stać, mówi czego brakuje, zamiast znikać.
 */
import { ikona, type Ikona } from './ikony.ts';

export interface Opcja { napis: string; opis?: string; znak?: Ikona; /** Powód, dla którego teraz się nie da. */ brak?: string; glowna?: boolean; /** Rada dla Towarzysza AI: rozsądny ruch, gdy nikt nie pyta modelu. */ ai?: boolean; rob: () => void }
export interface Widok { znak?: Ikona; kolor?: string; tytul: string; opis?: string; pasek?: { znak: Ikona; tekst: string }[]; wiesc?: string; srodek?: HTMLElement; opcje: Opcja[] }
export interface OknoWyboru { otwarty(): boolean; pokaz(w: Widok): void; zamknij(): void }

export function utworzOknoWyboru(id: string): OknoWyboru {
  const e = document.createElement('section'); e.id = id; e.className = 'okno wyborne'; e.hidden = true; e.setAttribute('role', 'dialog'); document.body.appendChild(e);
  const el = (t: string, k: string, x = '') => { const n = document.createElement(t); n.className = k; n.textContent = x; return n; };
  return {
    otwarty: () => !e.hidden, zamknij() { e.hidden = true; e.replaceChildren(); },
    pokaz(w) {
      const h = el('h2', '', w.tytul); h.id = `${id}-tytul`; e.setAttribute('aria-labelledby', h.id); const g = el('header', ''); if (w.znak) { const z = ikona(w.znak); z.style.color = w.kolor ?? ''; g.appendChild(z); } g.appendChild(h); if (w.opis) g.appendChild(el('p', 'za-co', w.opis));
      const cz: HTMLElement[] = [g]; if (w.pasek?.length) { const p = el('div', 'pasek'); for (const x of w.pasek) { const s = el('span', ''); s.append(ikona(x.znak), x.tekst); p.appendChild(s); } cz.push(p); } if (w.srodek) cz.push(w.srodek); if (w.wiesc) cz.push(el('p', 'wiadomosc', w.wiesc));
      const l = el('div', 'opcje'); for (const o of w.opcje) {
        const b = el('button', o.glowna ? 'glowny' : 'wybor') as HTMLButtonElement; b.type = 'button'; b.disabled = !!o.brak; if (o.ai && !o.brak) b.dataset.ai = '1'; if (o.znak && !o.glowna) b.appendChild(ikona(o.znak)); b.appendChild(el('b', '', o.napis)); if (o.brak || o.opis) { b.appendChild(el('small', '', o.brak ?? o.opis)); b.title = o.brak ?? o.opis!; }
        b.addEventListener('click', () => o.rob()); l.appendChild(b);
      }
      cz.push(l); e.replaceChildren(...cz); e.hidden = false; e.scrollTop = 0; (e.querySelector<HTMLButtonElement>('.opcje button:not(:disabled)'))?.focus({ preventScroll: true });
    },
  };
}
