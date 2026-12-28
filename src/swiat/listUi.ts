/** ⭐ List gończy na ekranie: pergamin z twarzą Kapitana, kwotą i siedmioma gwiazdkami. Wyskakuje, gdy gwiazdek przybywa; G pokazuje go zawsze. */
import { LOKALNY } from '../jezyk/jezyk.ts';
import { ikona } from '../ui/ikony.ts';
import { gwiazdki, KLASY, MAKS_GWIAZDEK, nagroda, poscig } from './listGonczy.ts';

export function utworzList() {
  const e = document.createElement('aside'); e.id = 'list-gonczy'; e.hidden = true; document.body.appendChild(e); let zegar = 0;
  const el = (t: string, k: string, x = '') => { const n = document.createElement(t); n.className = k; n.textContent = x; return n; };
  function zamknij() { e.hidden = true; clearTimeout(zegar); }
  e.addEventListener('click', zamknij);
  return {
    zamknij, otwarty: () => !e.hidden,
    pokaz(rozglos: number, naChwile = false) {
      const g = gwiazdki(rozglos), p = poscig(g), st = el('p', 'gwiazdy'); st.setAttribute('role', 'img'); st.setAttribute('aria-label', `${g} z ${MAKS_GWIAZDEK} gwiazdek`); for (let i = 0; i < MAKS_GWIAZDEK; i++) { const s = ikona('gwiazda'); if (i < g) s.classList.add('pelna'); st.appendChild(s); }
      const tw = el('div', 'portret'), o = document.createElement('img'); o.src = 'karty/arkadiusz.png'; o.alt = ''; o.onerror = () => o.remove(); tw.appendChild(o);
      e.replaceChildren(el('p', 'naglowek', g ? 'Poszukiwany' : 'Czyste konto'), tw, el('h2', '', 'Kapitan Arkadiusz'), st, el('p', 'kwota', g ? `${nagroda(rozglos).toLocaleString(LOKALNY())} dublonów` : 'Nikt nie wyznaczył nagrody'),
        el('p', 'drobne', g ? `Szuka Cię ${p.okretow === 1 ? 'jeden okręt' : `${p.okretow} okręty`.replace('5 okręty', '5 okrętów')}: ${[...new Set(p.klasy)].map((k) => KLASY[k].krotko).join(', ')}. Gwiazdki stygną, gdy znikasz Marynarce z oczu.` : 'Marynarka pływa swoim kursem i nie zwraca na Ciebie uwagi.'));
      e.hidden = false; e.classList.remove('stempel'); void e.offsetWidth; e.classList.add('stempel'); clearTimeout(zegar); if (naChwile) zegar = window.setTimeout(zamknij, 4200);
    },
  };
}
