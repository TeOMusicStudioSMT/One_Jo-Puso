/** 🌀 Przeprawa na ekranie: kadłub, droga, łup i jeden ster dla klawiszy, myszy i palca. */
import type * as THREE from 'three';
import { ikona, type Ikona } from '../../ui/ikony.ts';
import { nazwaMaterialu, type Material } from '../../statek/statekGrv.ts';
import type { OpcjeStatku } from '../../statek/statek.ts';
import { DLUGOSC, sterBota, ulozCiesnine, wyplyn, type Lup, type Rejs, type ZdarzeniePrzeprawy } from './przeprawa.ts';
import { utworzScenePrzeprawy, type ScenaPrzeprawy } from './scena.ts';

export interface OpisPrzeprawy { ziarno: number; trudnosc: number; tytul: string; /** Statek ma już tylko jedną próbę. */ ostatnia?: boolean; statek: OpcjeStatku & { wytrzymalosc: number; zwrotnosc: number }; koniec: (w: { doplynal: boolean; lup: Partial<Record<Lup, number>> }) => void }
export const nazwaLupu = (l: Lup): string => (l === 'dublony' ? 'Dublony' : nazwaMaterialu(l as Material)), IKONA_LUPU: Record<Lup, Ikona> = { drewno: 'drewno', plotno: 'plotno', zelazo: 'zelazo', krysztal: 'krysztal', dublony: 'dublony' };
export function utworzPrzeprawe(renderer: THREE.WebGLRenderer) {
  const e = document.createElement('section'); e.id = 'przeprawa'; e.hidden = true; e.setAttribute('aria-label', 'Przeprawa'); document.body.appendChild(e); const el = (t: string, k = '', x = '') => { const n = document.createElement(t); n.className = k; n.textContent = x; return n; };
  const kadlub = el('div', 'punkty'), droga = el('div', 'droga'), ile = el('i'), lup = el('div', 'lup'), wiesc = el('p', 'wiesc'), g = el('header'); droga.appendChild(ile); wiesc.setAttribute('role', 'status'); g.append(kadlub, droga, lup); e.append(g, wiesc); let S: ScenaPrzeprawy | null = null, r: Rejs | null = null, o: OpisPrzeprawy | null = null, cel: number | null = null, start = 0, znika = 0, bot = false; const kl: Record<string, boolean> = {};
  const powiedz = (t: string, s = 2.4) => { wiesc.textContent = t; wiesc.classList.add('widac'); znika = s; };
  function rysuj() { if (!r) return; kadlub.replaceChildren(...Array.from({ length: r.maks }, (_, i) => { const x = ikona('statek'); x.classList.toggle('brak', i >= r!.kadlub); return x; })); kadlub.title = `Kadłub ${r.kadlub} z ${r.maks}`; lup.replaceChildren(...(Object.entries(r.lup) as [Lup, number][]).map(([k, n]) => { const s = el('span'); s.title = nazwaLupu(k); s.append(ikona(IKONA_LUPU[k]), String(n)); return s; })); }
  function co(z: ZdarzeniePrzeprawy) { S!.zdarzenie(z); if (z.typ === 'rafa') powiedz('Rafa! Kadłub trzeszczy.'); else if (z.typ === 'brzeg') powiedz('Skały przy brzegu!'); else if (z.typ === 'wir') powiedz('Wir ciągnie w dół. Odbij!'); else if (z.typ === 'burza') powiedz(`Sztorm! Wiatr spycha w ${z.b.strona > 0 ? 'prawo' : 'lewo'}.`, 3.4); else if (z.typ === 'skrzynia') powiedz(`${nazwaLupu(z.s.co)} +${z.s.ile}`, 1.3); else if (z.typ === 'koniec') koniec(z.doplynal); if (z.typ !== 'burza') rysuj(); }
  function koniec(doplynal: boolean) {
    const f = el('div', `final ${doplynal ? 'gracz' : 'rywal'}`), b = el('button', 'glowny', doplynal ? 'Wpływam na nowe morze' : o!.ostatnia ? 'Do szalup' : 'Wracam na spokojną wodę') as HTMLButtonElement, l = Object.entries(r!.lup) as [Lup, number][]; b.type = 'button'; b.onclick = () => { const w = { doplynal, lup: r!.lup }, k = o!.koniec; zamknij(); k(w); };
    f.append(el('h3', '', doplynal ? 'Cieśnina za Tobą' : o!.ostatnia ? 'Statek nabiera wody' : 'Prąd wyrzuca Cię z powrotem'), el('p', '', doplynal ? (l.length ? `W ładowni: ${l.map(([k, n]) => `${nazwaLupu(k).toLowerCase()} ${n}`).join(', ')}.` : 'Ładownia pusta, ale statek cały.') : o!.ostatnia ? 'To była ostatnia próba tego statku.' : 'Kadłub ma nową dziurę, a połowa skrzyń została na skałach.'), b); e.appendChild(f); setTimeout(() => b.focus({ preventScroll: true }), 60);
  }
  function zamknij() { e.hidden = true; r = null; o = null; cel = null; e.querySelector('.final')?.remove(); document.body.classList.remove('w-bitwie'); for (const k of Object.keys(kl)) kl[k] = false; }
  for (const [z, jest] of [['keydown', true], ['keyup', false]] as const) addEventListener(z, (ev) => { if (e.hidden) return; const k = ev.key.toLowerCase(); if (k === 'tab' || (k === 'enter' && (ev.target as HTMLElement).tagName === 'BUTTON')) return; ev.stopImmediatePropagation(); if ([' ', 'arrowup', 'arrowdown'].includes(k) && !(ev.target as HTMLElement).closest('button')) ev.preventDefault(); kl[k] = jest; if (jest && ['a', 'd', 'arrowleft', 'arrowright'].includes(k)) cel = null; }, true);
  e.addEventListener('pointerdown', (ev) => { if ((ev.target as HTMLElement).closest('.final')) return; e.setPointerCapture(ev.pointerId); cel = ev.clientX; }); e.addEventListener('pointermove', (ev) => { if (cel !== null) cel = ev.clientX; }); for (const z of ['pointerup', 'pointercancel'] as const) e.addEventListener(z, () => { cel = null; });
  return {
    otwarty: () => !e.hidden, zamknij,
    otworz(x: OpisPrzeprawy) { o = x; r = wyplyn(ulozCiesnine(x.ziarno, x.trudnosc), x.statek); S ??= utworzScenePrzeprawy(renderer); S.ustaw(r, x.statek); start = 2.6; bot = false; e.querySelector('.final')?.remove(); e.hidden = false; document.body.classList.add('w-bitwie'); rysuj(); powiedz(`${x.tytul}. Skręcaj: A i D, strzałki albo palec. W przyspiesza, S zwalnia.`, 6); },
    krok(dt: number, obraz = true): boolean {
      if (e.hidden || !S || !r) return false; if ((znika -= dt) < 0) wiesc.classList.remove('widac'); start = Math.max(0, start - dt); let bok = Number(!!(kl.d || kl.arrowright)) - Number(!!(kl.a || kl.arrowleft)); const gaz = Number(!!(kl.w || kl.arrowup)) - Number(!!(kl.s || kl.arrowdown)); if (cel !== null) { const q = (S.bok(cel) - r.x - r.vx * 0.2) * 0.8; bok = Math.max(-1, Math.min(1, q)); }
      if (bot) bok = sterBota(r).bok; if (!start && !r.koniec) for (const z of r.krok(dt, { bok, gaz })) co(z); if (!r) return true; ile.style.width = `${Math.min(100, (r.d / DLUGOSC) * 100)}%`; e.classList.toggle('burza', !!r.wBurzy); S.krok(dt, r.koniec ? 0 : bok); if (obraz) S.rysuj(); return true;
    },
    test: { stan: () => r && { d: r.d, x: r.x, kadlub: r.kadlub, koniec: r.koniec, lup: r.lup, burza: !!r.wBurzy, wir: !!r.wWirze }, bot: (t: boolean) => { bot = t; }, rysuj: () => S?.rysuj(), skocz: (d: number) => { if (r) { r.d = d; r.x = r.c.sciezka(d); } }, ciesnina: () => r?.c },
  };
}
