/**
 * 🧭 Pulpit żeglarza: liczby u góry, działania u dołu i wieści, które gra dotąd zapisywała po cichu.
 *
 * ⚠️ ZMIERZONE 2026-12-24: „owoc odpoczywa”, „wyniesione ze stołu”, „cumowanie −6” i „nikogo do kart w pobliżu” gra wpisywała
 * w `data-*` pulpitu, którego nikt nie wyświetlał. Gracz naciskał T i nic się nie działo. Teraz każda taka wieść pokazuje się słowami.
 */
import { bezEmoji, ikona, type Ikona } from './ikony.ts';

export interface StanPulpitu { predkosc: number; maks: number; wyspy: number; wysp: number; cisi: number; zalog: number; dublony: number; swiatlo: number; zlamane: number; mapa: number; mapy: number; tunele: number; stol: boolean; owocZa: number; owocCaly: number; kurs: boolean; gwiazdki: number; proby: string }
const WIESCI: Record<string, string> = { owoc: 'owoc', stol: 'karty', wyspa: 'wyspa', tunel: 'tunel', zdolnosc: 'zaloga', brzegi: 'kotwica' };
const PO_LUDZKU: Record<string, string> = { 'owoc odpoczywa': 'Owoc jeszcze odpoczywa.', 'nikogo w zasiegu': 'Fala poszła w morze, ale nikogo nie było w zasięgu.', 'nikogo do kart w pobliżu': 'Nie ma tu nikogo do kart. Podpłyń bliżej obcej załogi.' };

export function utworzPulpit(hud: HTMLElement) {
  hud.replaceChildren(); const pola = new Map<string, { e: HTMLElement; b: HTMLElement; bylo: string }>();
  const pole = (id: string, ik: Ikona, opis: string) => { const e = document.createElement('div'); e.className = 'liczba'; e.title = opis; const b = document.createElement('b'), s = document.createElement('span'); s.textContent = opis; e.append(ikona(ik), b, s); hud.appendChild(e); pola.set(id, { e, b, bylo: '' }); };
  pole('predkosc', 'predkosc', 'Prędkość'); pole('proby', 'statek', 'Próby statku'); pole('wyspy', 'wyspa', 'Wyspy'); pole('zalogi', 'zaloga', 'Rozbrojone'); pole('dublony', 'dublony', 'Dublony'); pole('swiatlo', 'swiatlo', 'Światło'); pole('zlamane', 'zlamane', 'Połamane'); pole('mapa', 'mapa', 'Mapa Jo-Puso'); pole('gwiazdki', 'gwiazda', 'List gończy (G)');
  const list = pola.get('gwiazdki')!.e; list.classList.add('scigany'); list.addEventListener('click', () => dispatchEvent(new KeyboardEvent('keydown', { key: 'g' })));
  const ustaw = (id: string, t: string, widac = true) => { const p = pola.get(id)!; p.e.hidden = !widac; if (p.bylo === t) return; const pierwszy = p.bylo === ''; p.bylo = t; p.b.textContent = t; if (!pierwszy && id !== 'predkosc') { p.e.classList.remove('nowe'); void p.e.offsetWidth; p.e.classList.add('nowe'); } };

  const dzialania = document.createElement('div'); dzialania.id = 'dzialania'; document.body.appendChild(dzialania);
  const guzik = (klawisz: string, ik: Ikona, nazwa: string, opis: string) => { const b = document.createElement('button'); b.type = 'button'; b.title = opis; const t = document.createElement('span'), k = document.createElement('kbd'); t.textContent = nazwa; k.textContent = klawisz; b.append(ikona(ik), t, k); b.addEventListener('click', () => { dispatchEvent(new KeyboardEvent('keydown', { key: klawisz.toLowerCase() })); b.blur(); }); dzialania.appendChild(b); return b; };
  const owoc = guzik('F', 'owoc', 'Owoc', 'Aksamitne Wspomnienie: rozbraja obce załogi w zasięgu. Potem odpoczywa.'), stol = guzik('T', 'karty', 'Do stołu', 'Siadasz do kart z najbliższą obcą załogą.'), tunel = guzik('Q', 'tunel', 'Tunel', 'Kwantowy Tunel między dwiema odkrytymi wyspami.'); guzik('K', 'mapa', 'Karta', 'Karta morza: odkryte wyspy, ich typy i statki w pobliżu.'); guzik('B', 'baza', 'Baza', 'Twoja baza, statek i ładownia.'); guzik('O', 'arena', 'Areny', 'Arena dnia od Stada, pojedynki na pokładzie i ćwiczenia armatnie.');

  const wiesci = document.createElement('div'); wiesci.id = 'wiesci'; wiesci.setAttribute('role', 'status'); document.body.appendChild(wiesci);
  function powiedz(tekst: string, ik: Ikona = 'zaloga') {
    const w = document.createElement('p'); w.append(ikona(ik)); const s = document.createElement('span'); s.textContent = tekst = bezEmoji(tekst); s.textContent = tekst.charAt(0).toUpperCase() + tekst.slice(1); w.append(s); wiesci.appendChild(w); while (wiesci.children.length > 3) wiesci.firstElementChild!.remove();
    setTimeout(() => { w.classList.add('gasnie'); setTimeout(() => w.remove(), 500); }, 3600 + tekst.length * 45);
  }
  new MutationObserver((zm) => { for (const z of zm) { const k = z.attributeName!.slice(5), t = hud.dataset[k]; if (!t || !WIESCI[k] || /^stół z /.test(t) || /^(plansza wyspy|wizyta na wyspie)/.test(t) || t.startsWith('🌀 tunel z')) continue; const zStolu = t.match(/^załoga [^:]+: (?:gracz|przeciwnik|cisza)(?: — (.+))?$/); if (zStolu) { if (zStolu[1]) powiedz(`Ze stołu wynosisz: ${zStolu[1].replace(/ · /g, ', ')}.`, 'karty'); continue; } const cisza = t.match(/^zywa cisza x(\d+)/); powiedz(cisza ? `Żywa cisza. ${cisza[1] === '1' ? 'Ta załoga nie jest już obca.' : `${cisza[1]} załogi nie są już obce.`}` : PO_LUDZKU[t] ?? t, WIESCI[k] as Ikona); } }).observe(hud, { attributes: true, attributeFilter: Object.keys(WIESCI).map((k) => `data-${k}`) });

  return {
    powiedz,
    rysuj(s: StanPulpitu) {
      ustaw('predkosc', `${Math.abs(s.predkosc).toFixed(1)} z ${s.maks.toFixed(1)}`); ustaw('proby', s.proby); ustaw('wyspy', `${s.wyspy} z ${s.wysp}`); ustaw('zalogi', `${s.cisi} z ${s.zalog}`); ustaw('dublony', String(s.dublony)); ustaw('swiatlo', String(s.swiatlo)); ustaw('zlamane', String(s.zlamane), s.zlamane > 0); ustaw('mapa', `${s.mapa} z ${s.mapy}`, s.mapa > 0); ustaw('gwiazdki', `${s.gwiazdki} z 7`, s.gwiazdki > 0);
      const g = 1 - s.owocZa / s.owocCaly; owoc.style.setProperty('--g', g.toFixed(3)); owoc.classList.toggle('gotowe', s.owocZa <= 0); stol.hidden = !s.stol; tunel.hidden = !s.tunele; if (s.tunele) tunel.querySelector('span:not(.ik)')!.textContent = `Tunel (${s.tunele})`;
    },
  };
}
