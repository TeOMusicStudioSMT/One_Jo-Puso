/** 🤖 Karta Towarzysza: kto trzyma ster, co myśli i z jakiego silnika. Wybór silnika bierze listę z mostu. */
import { ikona } from '../ui/ikony.ts';
import { czytajSilnik, wybory, zapiszSilnik, type Silnik } from './silnik.ts';
import type { Decyzja } from './towarzysz.ts';

export interface PanelTowarzysza { rysuj(o: { dziala: boolean; mysli: boolean; ostatnia?: Decyzja; ile: number }): void; wybierz(): void }
const el = <K extends keyof HTMLElementTagNameMap>(t: K, k = '', x = '') => { const e = document.createElement(t); if (k) e.className = k; if (x) e.textContent = x; return e; };
export const NAZWA_TRYBU: Record<string, string> = { katedra: 'silnik Katedry', lokalny: 'model lokalny', pula: 'Darmowa Pula', taktyka: 'taktyka gry', los: 'rzut kością' };

export function utworzPanelTowarzysza(o: { wlacz: (s: Silnik) => void; wylacz: () => void }): PanelTowarzysza {
  const e = el('section'); e.id = 'towarzysz'; e.setAttribute('aria-label', 'Towarzysz AI'); document.body.appendChild(e); let otwarte = false, stan = { dziala: false, mysli: false, ile: 0 } as Parameters<PanelTowarzysza['rysuj']>[0];
  const okno = el('dialog', 'okno'); okno.id = 'wybor-silnika'; document.body.appendChild(okno);
  function rysuj() {
    const g = el('button', 'naglowek'); g.type = 'button'; g.title = stan.dziala ? 'Przejmij ster (P)' : 'Oddaj ster Towarzyszowi AI (P)'; g.append(ikona('towarzysz'), el('b', '', stan.dziala ? 'Steruje Towarzysz' : 'Towarzysz AI'), el('small', '', stan.dziala ? 'Kliknij, żeby przejąć ster' : 'Oddaj mu ster')); g.onclick = () => { g.blur(); if (stan.dziala) o.wylacz(); else wybierz(); };
    const c: HTMLElement[] = [g], d = stan.ostatnia; if (stan.dziala) { const m = el('p', stan.mysli ? 'mysl mysli' : 'mysl', stan.mysli ? 'Myślę…' : d?.mysl || d?.ruch || 'Rozglądam się po morzu.'); c.push(m); if (d && !stan.mysli) c.push(el('p', d.zrodlo === 'zapas' ? 'kto zle' : 'kto', d.zrodlo === 'ai' ? `${d.mysl ? `${d.ruch}. ` : ''}${d.model.split('/').pop()}, ${(d.ms / 1000).toFixed(1)} s` : d.zrodlo === 'zapas' ? `Model nie dał rady, wybrała taktyka gry (${d.powod})` : NAZWA_TRYBU[d.zrodlo])); }
    e.classList.toggle('dziala', stan.dziala); e.replaceChildren(...c);
  }
  async function wybierz() {
    if (otwarte) return; otwarte = true; const f = el('form'); f.method = 'dialog'; f.append(el('h2', '', 'Kto przejmie ster?'), el('p', 'za-co', 'Pytam most, jakie silniki ma ta Katedra.')); okno.replaceChildren(f); okno.showModal();
    const w = await wybory(), byl = czytajSilnik(), tryb = el('select'), model = el('select'), lt = el('label', '', 'Silnik'), lm = el('label', '', 'Model'); for (const x of w) tryb.append(new Option(x.nazwa, x.tryb)); tryb.value = w.some((x) => x.tryb === byl.tryb) ? byl.tryb : 'katedra'; lt.appendChild(tryb); lm.appendChild(model);
    const modele = async () => { lm.hidden = true; const l = await w.find((x) => x.tryb === tryb.value)!.modele(); model.replaceChildren(); if (!l.length) return; if (tryb.value !== 'lokalny') model.append(new Option('dobierze most', '')); for (const m of l) model.append(new Option(m, m)); if (l.includes(byl.model)) model.value = byl.model; lm.hidden = false; }; tryb.onchange = () => void modele(); await modele();
    const tak = el('button', 'glowny', 'Oddaję ster'), nie = el('button', 'wybor', 'Jednak płynę sam'); tak.type = nie.type = 'button'; tak.onclick = () => { const s = { tryb: tryb.value, model: model.value || '' }; if (byl.tryb !== s.tryb || byl.model !== s.model) zapiszSilnik(s); okno.close(); o.wlacz(s); }; nie.onclick = () => okno.close();
    f.replaceChildren(el('h2', '', 'Kto przejmie ster?'), el('p', 'za-co', 'Towarzysz widzi to samo co Ty i klika te same przyciski. Ster odbierasz mu jednym klawiszem.'), lt, lm, tak, nie); tryb.focus();
  }
  okno.addEventListener('close', () => { otwarte = false; }); rysuj();
  return { rysuj(s) { stan = s; rysuj(); }, wybierz: () => void wybierz() };
}
