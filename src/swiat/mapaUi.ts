/**
 * 🗺️ Karta morza (K): to, co naprawdę odkryłeś, typy wysp i statki, które widać. Kliknięcie w kartę ustawia kurs.
 *
 * ⚠️ KARTA NIE WIE WIĘCEJ NIŻ TY. Wysp pod mgłą na niej nie ma, a obcy statek widać tylko z bliska.
 */
import { TYPY, type TypWyspy } from './archipelag.ts';
import { IKONA_TYPU } from './znakiWysp.ts';
import { IKONY, ikona, type Ikona } from '../ui/ikony.ts';
import type { RodzajStatku } from './obceZalogi.ts';

export interface StanMapy { bok: number; bity: Uint8Array; statek: { x: number; z: number; kat: number }; cel: { x: number; z: number } | null; wyspy: { nr: number; x: number; z: number; promien: number; typ: TypWyspy; nazwa: string; baza: boolean }[]; statki: { x: number; z: number; rodzaj: RodzajStatku; promien: number; groza: boolean; cichy: boolean }[]; schronienie: number; nazwa: string; wrota: { x: number; z: number } | null; rozbitkowie: { x: number; z: number }[]; /** Wraki z GRV i skarby z map: `promien` to jeszcze niepewność mapy, bez niego miejsce jest znane. */ skarby: { x: number; z: number; wrak: boolean; promien?: number }[] }
export const KOLOR_STATKU: Record<RodzajStatku, string> = { piraci: '#ff8a5c', marynarka: '#7fb4ff', widmo: '#d6f3ff', wrak: '#e4cd97' };
const ZNAK_STATKU: Record<RodzajStatku, Ikona> = { piraci: 'zaloga', marynarka: 'okret', widmo: 'widmo', wrak: 'wrak' }, NAZWA: Record<RodzajStatku, string> = { piraci: 'Piraci', marynarka: 'Marynarka', widmo: 'Widmo', wrak: 'Wrak' };

export function utworzMape(o: { stan: () => StanMapy; plyn: (x: number, z: number) => void }) {
  const e = document.createElement('section'); e.id = 'mapa'; e.className = 'okno'; e.hidden = true; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Karta morza'); document.body.appendChild(e);
  const p = document.createElement('canvas'), g = p.getContext('2d')!, obrazki = new Map<string, HTMLImageElement>(); let raf = 0, S = 600, tlo: HTMLCanvasElement | null = null, najechana: number | null = null;
  const obraz = (ik: Ikona, k: string) => { const id = ik + k; let o = obrazki.get(id); if (!o) { o = new Image(); o.src = `data:image/svg+xml,${encodeURIComponent(IKONY[ik].replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" color="${k}" `))}`; obrazki.set(id, o); } return o; };
  const naEkran = (s: StanMapy, x: number) => (x / s.bok + 0.5) * S;
  function mgla(s: StanMapy) { const c = document.createElement('canvas'); c.width = c.height = s.bok; const x = c.getContext('2d')!, d = x.createImageData(s.bok, s.bok); for (let i = 0; i < s.bok * s.bok; i++) { const w = s.bity[i >> 3] & (1 << (i & 7)), z = ((i % s.bok) * 7 + ((i / s.bok) | 0) * 13) % 9; d.data.set(w ? [36 + z, 84 + z, 112 + z, 255] : [23 + (z >> 1), 27 + (z >> 1), 50 + z, 255], i * 4); } x.putImageData(d, 0, 0); return c; }
  function rysuj() {
    if (e.hidden) return; raf = requestAnimationFrame(rysuj); const s = o.stan(), k = S / s.bok, t = performance.now() / 1000; tlo ??= mgla(s); g.imageSmoothingEnabled = true; g.drawImage(tlo, 0, 0, S, S);
    g.strokeStyle = 'rgba(220,179,102,.10)'; g.lineWidth = 1; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo((i * S) / 8, 0); g.lineTo((i * S) / 8, S); g.moveTo(0, (i * S) / 8); g.lineTo(S, (i * S) / 8); g.stroke(); }
    for (const w of s.wyspy) { const x = naEkran(s, w.x), y = naEkran(s, w.z), r = Math.max(9, w.promien * k), kol = TYPY[w.typ].kolor; if (w.baza) { g.fillStyle = 'rgba(143,217,138,.10)'; g.strokeStyle = 'rgba(143,217,138,.55)'; g.setLineDash([5, 5]); g.beginPath(); g.arc(x, y, s.schronienie * k, 0, 7); g.fill(); g.stroke(); g.setLineDash([]); } g.fillStyle = w.nr === najechana ? '#fff0cf' : '#d8bd88'; g.beginPath(); g.arc(x, y, r + 1.5, 0, 7); g.fill(); g.fillStyle = '#222a45'; g.beginPath(); g.arc(x, y, r - 1, 0, 7); g.fill(); const q = r * 1.45; g.drawImage(obraz(IKONA_TYPU[w.typ], kol), x - q / 2, y - q / 2, q, q); }
    for (const z of s.statki) { const x = naEkran(s, z.x), y = naEkran(s, z.z), kol = z.cichy ? '#5fd8c8' : KOLOR_STATKU[z.rodzaj]; if (!z.cichy) { g.strokeStyle = kol; g.globalAlpha = z.groza ? 0.5 + 0.4 * Math.sin(t * 7) : 0.38; g.lineWidth = z.groza ? 2 : 1; g.beginPath(); g.arc(x, y, z.promien * k, 0, 7); g.stroke(); g.globalAlpha = 1; } g.drawImage(obraz(ZNAK_STATKU[z.rodzaj], kol), x - 9, y - 9, 18, 18); }
    for (const r of s.rozbitkowie) { const q = 20 + Math.sin(t * 4) * 3; g.drawImage(obraz('kotwica', '#ffb45a'), naEkran(s, r.x) - q / 2, naEkran(s, r.z) - q / 2, q, q); }
    for (const r of s.skarby) { const x = naEkran(s, r.x), y = naEkran(s, r.z); if (r.promien) { g.fillStyle = 'rgba(255,207,106,.10)'; g.strokeStyle = 'rgba(255,207,106,.7)'; g.setLineDash([6, 6]); g.lineDashOffset = -t * 8; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, r.promien * k, 0, 7); g.fill(); g.stroke(); g.setLineDash([]); } const q = 20 + Math.sin(t * 3 + r.x) * 2; g.globalAlpha = r.promien ? 0.6 : 1; g.drawImage(obraz(r.wrak ? 'hak' : 'skarb', '#ffcf6a'), x - q / 2, y - q / 2, q, q); g.globalAlpha = 1; }
    if (s.wrota) { const wx = naEkran(s, s.wrota.x), wy = naEkran(s, s.wrota.z), q = 22 + Math.sin(t * 2.4) * 2; g.fillStyle = 'rgba(127,240,220,.16)'; g.beginPath(); g.arc(wx, wy, q * 0.8, 0, 7); g.fill(); g.drawImage(obraz('wrota', '#8ff0e0'), wx - q / 2, wy - q / 2, q, q); }
    const x = naEkran(s, s.statek.x), y = naEkran(s, s.statek.z); if (s.cel) { g.strokeStyle = 'rgba(255,216,132,.7)'; g.setLineDash([4, 5]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(naEkran(s, s.cel.x), naEkran(s, s.cel.z)); g.stroke(); g.setLineDash([]); }
    g.save(); g.translate(x, y); g.rotate(-s.statek.kat); g.fillStyle = '#ffd884'; g.strokeStyle = '#131a2e'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -11); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.stroke(); g.fill(); g.restore();
  }
  function zamknij() { e.hidden = true; cancelAnimationFrame(raf); }
  function otworz() {
    tlo = null; najechana = null; const s = o.stan(), h = document.createElement('h2'), pod = document.createElement('p'), leg = document.createElement('div'), z = document.createElement('button'); h.textContent = s.nazwa; pod.className = 'za-co'; pod.textContent = 'Kliknij odkryte miejsce, a statek ustawi kurs.';
    leg.className = 'legenda'; for (const t of Object.keys(TYPY) as TypWyspy[]) { const x = document.createElement('span'), ik = ikona(IKONA_TYPU[t]); ik.style.color = TYPY[t].kolor; x.append(ik, `${TYPY[t].nazwa}: ${s.wyspy.filter((w) => w.typ === t).length}`); leg.appendChild(x); } for (const r of ['piraci', 'marynarka', 'widmo', 'wrak'] as const) { const x = document.createElement('span'), ik = ikona(ZNAK_STATKU[r]); ik.style.color = KOLOR_STATKU[r]; x.append(ik, NAZWA[r]); leg.appendChild(x); }
    if (s.rozbitkowie.length) { const x = document.createElement('span'), ik = ikona('kotwica'); ik.style.color = '#ffb45a'; x.append(ik, 'Rozbitek'); leg.appendChild(x); }
    for (const [w, ik0, n] of [[true, 'hak', 'Wrak z ładunkiem'], [false, 'skarb', 'Skarb z mapy']] as const) if (s.skarby.some((q) => q.wrak === w)) { const x = document.createElement('span'), ik = ikona(ik0); ik.style.color = '#ffcf6a'; x.append(ik, n); leg.appendChild(x); }
    if (s.wrota) { const x = document.createElement('span'), ik = ikona('wrota'); ik.style.color = '#8ff0e0'; x.append(ik, 'Wrota na inne morze'); leg.appendChild(x); }
    z.type = 'button'; z.className = 'glowny'; z.textContent = 'Zwiń kartę'; z.onclick = zamknij; S = Math.floor(Math.min(innerWidth - 56, innerHeight - 250, 620)); const dpr = Math.min(2, devicePixelRatio); p.width = p.height = S * dpr; p.style.width = p.style.height = `${S}px`; g.setTransform(dpr, 0, 0, dpr, 0, 0); e.replaceChildren(h, pod, p, leg, z); e.hidden = false; rysuj();
  }
  const gdzie = (ev: PointerEvent) => { const b = p.getBoundingClientRect(), s = o.stan(), x = ((ev.clientX - b.left) / b.width - 0.5) * s.bok, z = ((ev.clientY - b.top) / b.height - 0.5) * s.bok; return { x, z, w: s.wyspy.find((q) => Math.hypot(q.x - x, q.z - z) < Math.max(3.5, q.promien)) ?? null }; };
  p.addEventListener('pointermove', (ev) => { const { w } = gdzie(ev); najechana = w?.nr ?? null; e.querySelector('.za-co')!.textContent = w ? `${w.nazwa}. ${w.baza ? 'Twoja baza.' : TYPY[w.typ].opis}` : 'Kliknij odkryte miejsce, a statek ustawi kurs.'; });
  p.addEventListener('click', (ev) => { const { x, z } = gdzie(ev as PointerEvent); zamknij(); o.plyn(x, z); });
  addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !e.hidden) zamknij(); });
  return { otwarty: () => !e.hidden, otworz, zamknij, przelacz() { if (e.hidden) otworz(); else zamknij(); } };
}
