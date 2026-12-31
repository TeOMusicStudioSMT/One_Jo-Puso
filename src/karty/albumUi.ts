/**
 * 🃏 Karty rozłożone na stole: cała talia jako karty kolekcjonerskie, nie jako lista wierszy.
 *
 * Okno niczego nie liczy. Klik wnosi kartę na pokład albo z niego zdejmuje, tak samo jak wiersz w panelu talii,
 * a powód odmowy przychodzi z tej samej funkcji.
 */
import './album.css';
import { RZADKOSCI, type Karta } from './model.ts';
import type { Talia } from './talia.ts';
import { zbudujKarte } from '../ui/CardComponent.ts';
import { ikona, IKONA_RODZAJU } from '../ui/ikony.ts';

const RODZAJ: Record<string, string> = { postac: 'Załoga', ekwipunek: 'Ekwipunek', statek: 'Statki', budynek: 'Budynki', skarb: 'Skarby', mapa: 'Mapy', owoc: 'Owoce' };
export interface Album { otwarty(): boolean; otworz(): void; zamknij(): void; odswiez(): void }

export function utworzAlbum(talia: Talia, czymDziala: (k: Karta) => string, przeloz: (k: Karta, naPokladzie: boolean) => string): Album {
  const el = <K extends keyof HTMLElementTagNameMap>(t: K, k = '', x = '') => { const n = document.createElement(t); n.className = k; n.textContent = x; return n; };
  const e = el('div', 'okno'), pas = el('header'), filtry = el('div', 'filtry'), polki = el('div', 'polki'), powod = el('p', 'powod'), zwin = el('button', 'na-zloto', 'Składam karty'); e.id = 'album'; e.hidden = true; zwin.type = 'button'; powod.setAttribute('role', 'status'); pas.append(el('h2', '', 'Twoje karty'), zwin); e.append(pas, filtry, powod, polki); document.body.append(e);
  let rodzaj = ''; const pasuje = (k: Karta) => !rodzaj || k.rodzaj === rodzaj, waga = (k: Karta) => RZADKOSCI.indexOf(k.rzadkosc) * 100 + (k.przyStole?.sila ?? 0);
  function polka(tytul: string, karty: Karta[], naPokladzie: boolean, pusto: string) {
    const s = el('section'), rzad = el('div', 'rzad'); s.append(el('h3', '', tytul), rzad);
    for (const k of karty.filter(pasuje).sort((a, b) => waga(b) - waga(a) || a.nazwa.localeCompare(b.nazwa))) {
      const m = el('div', 'miejsce'), zlamana = talia.uszkodzona(k.id), kartaEl = zbudujKarte(k, { uszkodzona: zlamana, naKlik: () => { powod.textContent = przeloz(k, naPokladzie); const id = k.id; odswiez(); e.querySelector<HTMLElement>(`[data-karta="${CSS.escape(id)}"] button`)?.focus({ preventScroll: true }); } }); m.dataset.karta = k.id;
      m.append(kartaEl, el('span', 'dziala', zlamana ? 'Połamana. Port ją naprawi.' : czymDziala(k)), el('span', 'ruch', naPokladzie ? 'zdejmij' : 'załóż')); rzad.append(m);
    }
    if (!rzad.children.length) rzad.append(el('p', 'pusto', rodzaj ? 'Nic z tej grupy.' : pusto)); return s;
  }
  function odswiez() {
    if (e.hidden) return; const { pokład, plecak } = talia.stan, wszystkie = [...pokład, ...plecak], mam = Object.keys(RODZAJ).filter((r) => wszystkie.some((k) => k.rodzaj === r)); if (rodzaj && !mam.includes(rodzaj)) rodzaj = '';
    filtry.replaceChildren(...['', ...mam].map((r) => { const b = el('button', r === rodzaj ? 'wybrany' : ''); b.type = 'button'; b.setAttribute('aria-pressed', String(r === rodzaj)); if (r) b.append(ikona(IKONA_RODZAJU[r] ?? 'karty')); b.append(el('span', '', r ? RODZAJ[r] : 'Wszystkie'), el('small', '', String(wszystkie.filter((k) => !r || k.rodzaj === r).length))); b.onclick = () => { rodzaj = r; powod.textContent = ''; odswiez(); }; return b; }));
    polki.replaceChildren(polka('Na pokładzie', pokład, true, 'Pusty pokład.'), polka('W plecaku', plecak, false, 'Plecak pusty. Wszystko jest w robocie.'));
  }
  const zamknij = () => { e.hidden = true; }; zwin.onclick = zamknij;
  addEventListener('keydown', (ev) => { if (!e.hidden && ev.key === 'Escape') { ev.stopImmediatePropagation(); zamknij(); } }, true);
  return { otwarty: () => !e.hidden, zamknij, odswiez, otworz() { e.hidden = false; powod.textContent = ''; odswiez(); e.scrollTop = 0; zwin.focus({ preventScroll: true }); } };
}
