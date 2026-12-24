/** ✨ Iskry nad kartą: jedno wspólne płótno na całym oknie, żyje tylko wtedy, gdy coś leci. */
const BARWY: Record<string, string[]> = { zwykla: ['#cfd6e8', '#9aa2b8'], szlachetna: ['#ffe3a0', '#e0aa4e'], neonowa: ['#c8f8ff', '#58cfff'], suwerenna: ['#ffe3a0', '#c7a6ff', '#ffffff'], swiatlo: ['#fff0c4', '#ffc25e', '#ff9d3c'], zar: ['#ffb08a', '#ff6f4e', '#a83a3a'], cisza: ['#c9bcff', '#8a74e8', '#ffd9a0'] };
interface Iskra { x: number; y: number; vx: number; vy: number; t: number; ile: number; r: number; k: string }
let plotno: HTMLCanvasElement | null = null, iskry: Iskra[] = [], leci = false, ost = 0;

function klatka(teraz: number) {
  const g = plotno!.getContext('2d')!, dt = Math.min(0.05, (teraz - ost) / 1000); ost = teraz; g.clearRect(0, 0, plotno!.width, plotno!.height); g.globalCompositeOperation = 'lighter';
  iskry = iskry.filter((i) => (i.t += dt) < i.ile);
  for (const i of iskry) { i.vy += 260 * dt; i.vx *= 1 - dt * 1.4; i.x += i.vx * dt; i.y += i.vy * dt; const z = 1 - i.t / i.ile; g.globalAlpha = z; g.fillStyle = i.k; g.beginPath(); g.arc(i.x, i.y, i.r * z, 0, 7); g.fill(); g.globalAlpha = z * 0.22; g.beginPath(); g.arc(i.x, i.y, i.r * z * 3.2, 0, 7); g.fill(); }
  g.globalAlpha = 1; if (iskry.length) requestAnimationFrame(klatka); else { leci = false; plotno!.remove(); }
}
export function iskryKarty(karta: Element, jakie: string, ile: number): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  plotno ??= Object.assign(document.createElement('canvas'), { id: 'iskry-kart' }); if (!plotno.isConnected) { plotno.width = innerWidth; plotno.height = innerHeight; document.body.appendChild(plotno); }
  const r = karta.getBoundingClientRect(), b = BARWY[jakie] ?? BARWY.zwykla;
  for (let i = 0; i < ile * 2; i++) { const a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 260; iskry.push({ x: r.left + r.width * (0.5 + Math.cos(a) * 0.46), y: r.top + r.height * (0.5 + Math.sin(a) * 0.46), vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, t: 0, ile: 0.5 + Math.random() * 0.7, r: 1.4 + Math.random() * 2.8, k: b[i % b.length] }); }
  if (!leci) { leci = true; ost = performance.now(); requestAnimationFrame(klatka); }
}
