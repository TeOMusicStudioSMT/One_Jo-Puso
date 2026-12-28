/** 🎣 Połów na ekranie: pomost o zachodzie, cienie w wodzie i jeden przycisk. Zasady: polow.ts. */
import { BLISKO, cenaRyby, DALEKO, gatunek, gdzieRyba, krokPolowu, nowyPolow, PRZYNET, rekaPolowu, wPlywaWPrawo, wartosc, type Gatunek, type Polow, type Zdobycz } from './polow.ts';
import './polow.css';

export interface OpisPolowu { ziarno: number; /** Gatunki, które gracz już zna. Nowe dostają w wiadrze dopisek. */ znane: readonly string[]; koniec: (z: Zdobycz[]) => void }
const SZER = 21;
/** Ryba z profilu, głową w prawo. `cien` = sam ciemny kształt w wodzie, z oczami gatunku dopiero po wyciągnięciu. */
function ryba(g: CanvasRenderingContext2D, r: Gatunek, x: number, y: number, dl: number, wPrawo: boolean, t: number, cien: boolean) {
  const wegorz = r.id === 'wegorz-mgly', wys = dl * (wegorz ? 0.11 : r.id === 'opalowy-karp' ? 0.3 : r.id === 'krol-zatoki' ? 0.27 : 0.21), m = Math.sin(t * 6) * dl * 0.05; g.save(); g.translate(x, y); if (!wPrawo) g.scale(-1, 1);
  if (r.swieci && cien) { const p = g.createRadialGradient(dl * 0.3, 0, 0, dl * 0.3, 0, dl * 0.75); p.addColorStop(0, `${r.barwa}66`); p.addColorStop(1, `${r.barwa}00`); g.fillStyle = p; g.beginPath(); g.arc(dl * 0.3, 0, dl * 0.75, 0, 7); g.fill(); }
  g.fillStyle = cien ? 'rgba(6,14,34,.72)' : r.barwa; g.beginPath(); g.moveTo(dl * 0.5, 0); g.bezierCurveTo(dl * 0.28, -wys * 1.15, -dl * 0.15, -wys, -dl * 0.36, m * 0.5); g.lineTo(-dl * 0.52, -wys * 0.75 + m); g.quadraticCurveTo(-dl * 0.44, m, -dl * 0.52, wys * 0.75 + m); g.lineTo(-dl * 0.36, m * 0.5); g.bezierCurveTo(-dl * 0.15, wys, dl * 0.28, wys * 1.05, dl * 0.5, 0); g.fill();
  g.beginPath(); g.moveTo(dl * 0.12, -wys * 0.75); g.quadraticCurveTo(-dl * 0.06, -wys * (r.id === 'krol-zatoki' ? 2.1 : 1.45), -dl * 0.2, -wys * 0.5); g.fill();
  if (!cien) { g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(dl * 0.08, wys * 0.28, dl * 0.28, wys * 0.24, 0, 0, 7); g.fill(); if (r.id === 'pregowiec') { g.strokeStyle = 'rgba(70,40,20,.55)'; g.lineWidth = dl * 0.035; for (const q of [-0.18, -0.02, 0.14]) { g.beginPath(); g.moveTo(dl * q, -wys * 0.7); g.lineTo(dl * (q - 0.03), wys * 0.6); g.stroke(); } } g.fillStyle = '#131a35'; g.beginPath(); g.arc(dl * 0.35, -wys * 0.18, Math.max(1.4, dl * 0.026), 0, 7); g.fill(); }
  else if (r.swieci) { g.fillStyle = r.barwa; g.beginPath(); g.arc(dl * 0.36, -wys * 0.1, Math.max(1.6, dl * 0.035), 0, 7); g.fill(); } g.restore();
}
export function utworzPolow() {
  const el = <K extends keyof HTMLElementTagNameMap>(t: K, k = '', x = '') => { const n = document.createElement(t); n.className = k; n.textContent = x; return n; }, e = el('section'); e.id = 'polow'; e.hidden = true; e.setAttribute('aria-label', 'Połów ryb'); document.body.appendChild(e);
  const c = el('canvas'), g = c.getContext('2d')!, gora = el('header'), ile = el('div', 'przynety'), zwin = el('button', 'zwin', 'Zwijam wędkę'), zylka = el('div', 'zylka'), podpis = el('span'), tor = el('div', 'tor'), pasek = el('i'), wiesc = el('p', 'wiesc'); zwin.type = 'button'; wiesc.setAttribute('role', 'status'); tor.append(pasek); zylka.append(podpis, tor); gora.append(ile, zwin); e.append(c, gora, zylka, wiesc);
  let p: Polow | null = null, o: OpisPolowu | null = null, t = 0, trzyma = false, bot = false, W = 0, H = 0, plusk = 0; const dotyk = () => matchMedia('(pointer: coarse)').matches, X = (x: number) => W * 0.04 + (x / SZER) * W * 0.96, LUSTRO = () => H * 0.44, powiedz = (x: string) => { wiesc.textContent = x; };
  const przynety = () => ile.replaceChildren(el('span', '', 'Przynęty'), ...Array.from({ length: PRZYNET }, (_, i) => el('i', i < p!.przynety ? '' : 'brak')));
  function rozmiar() { const d = Math.min(2, devicePixelRatio); if (W === innerWidth && H === innerHeight) return; W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
  function rysuj() {
    if (!p) return; rozmiar(); const w = LUSTRO(), s = Math.min(W / 21, H / 24);
    const n = g.createLinearGradient(0, 0, 0, w); n.addColorStop(0, '#2a2857'); n.addColorStop(0.55, '#a65f7c'); n.addColorStop(1, '#ffc08a'); g.fillStyle = n; g.fillRect(0, 0, W, w); const sl = g.createRadialGradient(W * 0.72, w * 0.94, 0, W * 0.72, w * 0.94, H * 0.34); sl.addColorStop(0, 'rgba(255,240,200,.95)'); sl.addColorStop(0.14, 'rgba(255,214,150,.7)'); sl.addColorStop(1, 'rgba(255,170,110,0)'); g.fillStyle = sl; g.fillRect(0, 0, W, w);
    g.fillStyle = '#5d3d66'; g.beginPath(); g.moveTo(W * 0.42, w); for (let i = 0; i <= 20; i++) g.lineTo(W * (0.42 + i * 0.03), w - (Math.sin(i * 0.9) * 0.4 + Math.sin(i * 0.37 + 1) + 1.5) * H * 0.014); g.lineTo(W * 1.02, w); g.fill();
    const v = g.createLinearGradient(0, w, 0, H); v.addColorStop(0, '#5a8fa0'); v.addColorStop(0.16, '#2b6788'); v.addColorStop(1, '#0c1432'); g.fillStyle = v; g.fillRect(0, w, W, H - w); g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 14; i++) { const y = w + 4 + i * i * 0.9, sz = W * (0.05 + i * 0.012) * (0.8 + Math.sin(t * 1.4 + i * 1.7) * 0.2); g.fillStyle = `rgba(255,196,130,${0.32 - i * 0.021})`; g.fillRect(W * 0.72 - sz / 2 + Math.sin(t + i) * 5, y, sz, 2.4); } g.restore();
    // ryby: cień tym większy, im większa ryba
    const gleb = (q: number) => w + H * 0.07 + q * H * 0.33; p.ryby.forEach((r, i) => { if (r.nieMa || (p!.faza === 'hol' && i === p!.ktora)) return; const q = gatunek(r.gatunek)!, ku = i === p!.ktora ? 1 : 0, x0 = gdzieRyba(r, p!.czas), blisko = ku ? Math.max(0, Math.min(1, p!.faza === 'branie' ? 1 : 1 - p!.zegar / 2.2)) : 0, x = x0 + (p!.splawik - x0) * blisko, y = gleb(r.glebia) + (w + H * 0.1 - gleb(r.glebia)) * blisko; ryba(g, q, X(x), y, s * (1.1 + r.cm / 34), ku ? p!.splawik > x0 : wPlywaWPrawo(r, p!.czas), t + i, true); });
    // pomost i wędkarz
    g.fillStyle = '#3a2433'; for (const x of [0.3, 1.5]) g.fillRect(X(x), w - s * 1.1, s * 0.32, H * 0.2); g.fillStyle = '#5b3a38'; g.fillRect(-4, w - s * 1.35, X(2) + 4, s * 0.42); g.fillStyle = '#7c5143'; g.fillRect(-4, w - s * 1.35, X(2) + 4, s * 0.12);
    const bx = X(0.95), by = w - s * 1.35, cof = p.faza === 'zamach' ? -0.55 - p.zamach * 0.7 : p.faza === 'hol' ? -0.12 - p.napiecie * 0.25 : 0, kx = bx + s * 0.45, ky = by - s * 1.35, dl = s * 4.6, kat = -0.72 + cof, ugiecie = p.faza === 'hol' ? p.napiecie * 0.85 : 0, wx = kx + Math.cos(kat + ugiecie) * dl, wy = ky + Math.sin(kat + ugiecie) * dl;
    g.fillStyle = '#241a2e'; g.beginPath(); g.moveTo(bx - s * 0.5, by); g.lineTo(bx - s * 0.36, by - s * 1.6); g.quadraticCurveTo(bx, by - s * 2, bx + s * 0.36, by - s * 1.6); g.lineTo(bx + s * 0.5, by); g.fill(); g.beginPath(); g.arc(bx, by - s * 2.1, s * 0.4, 0, 7); g.fill(); g.fillStyle = '#6b4a3a'; g.beginPath(); g.ellipse(bx, by - s * 2.32, s * 0.78, s * 0.14, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(bx, by - s * 2.42, s * 0.4, s * 0.34, 0, Math.PI, 0); g.fill(); g.strokeStyle = '#241a2e'; g.lineCap = 'round'; g.lineWidth = s * 0.28; g.beginPath(); g.moveTo(bx + s * 0.2, by - s * 1.5); g.lineTo(kx, ky); g.stroke();
    g.strokeStyle = '#8a5a34'; g.lineWidth = Math.max(2.5, s * 0.13); g.beginPath(); g.moveTo(kx, ky); g.quadraticCurveTo(kx + Math.cos(kat) * dl * 0.6, ky + Math.sin(kat) * dl * 0.6, wx, wy); g.stroke();
    if (['czeka', 'branie', 'hol'].includes(p.faza)) {
      const hol = p.faza === 'hol', fx = X(hol ? p.odleglosc : p.splawik), nurt = p.faza === 'branie' ? s * 0.5 : 0, fy = w + Math.sin(t * 2.2) * 2 + nurt; if (hol) { const r = p.ryby[p.ktora!]; ryba(g, gatunek(r.gatunek)!, fx, w + H * 0.075 + Math.sin(t * 7) * (p.zryw ? 7 : 2), s * (1.1 + r.cm / 34), p.zryw && !trzyma, t * (p.zryw ? 3 : 1.4), true); }
      g.strokeStyle = p.napiecie > 0.8 ? '#ffb4a2' : 'rgba(255,244,220,.8)'; g.lineWidth = 1.4; const zwis = hol ? (1 - p.napiecie) * H * 0.1 : H * 0.07; g.beginPath(); g.moveTo(wx, wy); g.quadraticCurveTo((wx + fx) / 2, Math.min(w - 2, (wy + fy) / 2 + zwis), fx, hol ? w + H * 0.06 : fy); g.stroke();
      if (!hol) { g.fillStyle = '#f2ead8'; g.beginPath(); g.arc(fx, fy, s * 0.24, 0, 7); g.fill(); g.fillStyle = '#e2563c'; g.beginPath(); g.arc(fx, fy, s * 0.24, Math.PI, 0); g.fill(); } if (p.faza === 'branie' || p.zryw || plusk > 0) for (let i = 0; i < 3; i++) { const q = (t * 1.4 + i / 3) % 1; g.strokeStyle = `rgba(235,250,255,${(1 - q) * 0.75})`; g.lineWidth = 2; g.beginPath(); g.ellipse(fx, w + 3, s * (0.4 + q * 1.8), s * (0.1 + q * 0.4), 0, 0, 7); g.stroke(); }
    }
    if (p.faza === 'zamach') { const x = X(BLISKO + p.zamach * (DALEKO - BLISKO)); g.strokeStyle = '#ffe3a6'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, w + 4, s * 0.75, s * 0.24, 0, 0, 7); g.stroke(); g.setLineDash([3, 8]); g.lineWidth = 2; g.beginPath(); g.moveTo(wx, wy); g.quadraticCurveTo((wx + x) / 2, Math.min(wy, w) - H * 0.12, x, w); g.stroke(); g.setLineDash([]); }
    g.strokeStyle = 'rgba(255,236,205,.6)'; g.lineWidth = 1.6; g.beginPath(); for (let x = 0; x <= W; x += 10) g[x ? 'lineTo' : 'moveTo'](x, w + Math.sin(x * 0.022 + t * 1.5) * 2.2); g.stroke();
  }
  function final() {
    const z = p!.zlowione, f = el('div', 'wiadro'), b = el('button', 'glowny', 'Wracam na brzeg'), l = el('ul'); b.type = 'button'; b.onclick = oddaj;
    for (const x of z) { const q = gatunek(x.gatunek)!, r = el('li'), k = el('canvas'), op = el('span'); k.width = 112; k.height = 60; ryba(k.getContext('2d')!, q, 56, 32, 96, true, 0, false); op.append(el('b', '', q.nazwa), el('small', '', `${x.cm} cm${o!.znane.includes(q.id) ? '' : ', nowa w Atlasie'}`)); const cena = cenaRyby(x); r.append(k, op, el('span', '', cena === 1 ? '1 dublon' : `${cena} ${cena < 5 ? 'dublony' : 'dublonów'}`)); l.append(r); }
    f.append(el('h3', '', z.length ? 'Wiadro na pomoście' : 'Puste wiadro'), ...(z.length ? [l] : []), el('p', '', z.length ? `Port kupi wszystko za ${wartosc(z)} dublonów.` : 'Ryby były dziś sprytniejsze. Odpuszczaj żyłkę, gdy ryba szarpie.'), b); zylka.hidden = true; zwin.hidden = true; powiedz(''); e.append(f); setTimeout(() => b.focus({ preventScroll: true }), 60);
  }
  function oddaj() { const k = o!.koniec, z = p!.zlowione; zamknij(); k(z); }
  function zamknij() { e.hidden = true; p = null; o = null; trzyma = false; e.querySelector('.wiadro')?.remove(); document.body.classList.remove('w-bitwie'); }
  zwin.onclick = () => { if (p && p.faza !== 'koniec') { p.faza = 'koniec'; final(); } };
  for (const [zd, jest] of [['keydown', true], ['keyup', false]] as const) addEventListener(zd, (ev) => { if (e.hidden) return; const k = ev.key.toLowerCase(); if (k === 'tab' || ((k === 'enter' || k === ' ') && (ev.target as HTMLElement).tagName === 'BUTTON')) return; ev.stopImmediatePropagation(); if (k === 'escape' && jest) { if (p?.faza === 'koniec') oddaj(); else zwin.click(); return; } if (k === ' ') { ev.preventDefault(); if (!ev.repeat) trzyma = jest; } }, true);
  e.addEventListener('pointerdown', (ev) => { if ((ev.target as HTMLElement).closest('.wiadro, button')) return; ev.preventDefault(); e.setPointerCapture(ev.pointerId); trzyma = true; }); for (const zd of ['pointerup', 'pointercancel'] as const) e.addEventListener(zd, () => { trzyma = false; }); addEventListener('blur', () => { trzyma = false; }); e.addEventListener('contextmenu', (ev) => ev.preventDefault());
  const start = () => powiedz(dotyk() ? 'Przytrzymaj palec i puść, gdy kółko będzie nad rybą. Im większy cień, tym większa zdobycz.' : 'Przytrzymaj spację albo mysz i puść, gdy kółko będzie nad rybą. Im większy cień, tym większa zdobycz.');
  return {
    otwarty: () => !e.hidden, zamknij,
    otworz(x: OpisPolowu) { o = x; p = nowyPolow(x.ziarno); bot = false; trzyma = false; e.querySelector('.wiadro')?.remove(); e.hidden = false; zylka.hidden = true; zwin.hidden = false; document.body.classList.add('w-bitwie'); przynety(); start(); (document.activeElement as HTMLElement | null)?.blur(); },
    krok(dt: number, obraz = true): boolean {
      if (e.hidden || !p) return false; t += dt; plusk = Math.max(0, plusk - dt);
      if (p.faza !== 'koniec') for (const z of krokPolowu(p, dt, bot ? rekaPolowu(p) : trzyma)) {
        const zl = p.zlowione.at(-1), q = zl && gatunek(zl.gatunek);
        if (z === 'zarzut') { plusk = 0.8; powiedz('Czekaj, aż spławik zniknie pod wodą.'); } else if (z === 'podplywa') powiedz('Coś podpływa. Jeszcze nie teraz.'); else if (z === 'branie') { navigator.vibrate?.(60); powiedz('Bierze! Naciśnij!'); } else if (z === 'zaciecie') { zylka.hidden = false; powiedz('Trzymaj, żeby ciągnąć. Gdy ryba szarpie, odpuść.'); }
        else if (z === 'sploszona') powiedz('Za wcześnie. Ryba odpłynęła, przynęta została.'); else if (z === 'zwinieta') powiedz('Nikt nie podpłynął. Zarzuć bliżej cienia.'); else if (z === 'zerwana') powiedz('Żyłka pękła. Odpuszczaj, gdy pasek robi się czerwony.'); else if (z === 'uciekla') powiedz('Ryba zabrała przynętę i odpłynęła.'); else if (z === 'zlowiona' && q) { plusk = 0.8; powiedz(`${q.nazwa}, ${zl.cm} cm.`); }
        if (['zerwana', 'uciekla', 'zlowiona'].includes(z)) { przynety(); zylka.hidden = true; } if (z === 'koniec') final();
      }
      if (p.faza === 'hol') { pasek.style.width = `${Math.min(1, p.napiecie) * 100}%`; tor.className = `tor${p.napiecie > 0.8 ? ' zaraz' : p.napiecie > 0.6 ? ' mocno' : ''}`; const x = p.zryw ? 'Ryba szarpie' : 'Napięcie żyłki'; if (podpis.textContent !== x) podpis.textContent = x; }
      if (obraz) rysuj(); return true;
    },
    test: { stan: () => p, bot: (x: boolean) => { bot = x; }, rysuj },
  };
}
