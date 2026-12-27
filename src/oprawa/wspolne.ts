/**
 * 🌅 Wspólne światło One Jo-Puso — „Aksamitny Świt” (Suweren 2026-12-24: ten sam kinowy poziom co TeoQuest i Teterhia).
 *
 * Morze, mgła i fala Owocu liczą się w shaderach, ale świat mają JEDEN: ten sam czas, to samo słońce, to samo miejsce statku.
 * Dlatego uniformy leżą tutaj, a `main.ts` ustawia je raz na klatkę. ⚠️ Tu jest tylko WYGLĄD — żadna zasada gry nie czyta tego pliku.
 */
import * as THREE from 'three';

export const SWIAT = {
  uCzas: { value: 0 },
  uStatek: { value: new THREE.Vector3() },
  /** Ile światła niesie statek: 0,35 łódź bez latarni, 1 statek z latarnią. */
  uLampa: { value: 0.35 },
  uSlonce: { value: new THREE.Vector3(0.42, 0.36, -0.83).normalize() },
  uOdkryte: { value: null as THREE.Texture | null },
  uSzum: { value: null as THREE.Texture | null },
  uFale: { value: null as THREE.Texture | null },
  // 🎨 Paleta karty morza. Wartości startowe to „Aksamitny Świt” pierwszego morza, co do liczby takie jak dotąd.
  uHoryzont: { value: new THREE.Vector3(0.62, 0.36, 0.32) }, uNiebo: { value: new THREE.Vector3(0.30, 0.19, 0.34) }, uZenit: { value: new THREE.Vector3(0.055, 0.07, 0.20) },
  uGlebia: { value: new THREE.Vector3(0.012, 0.062, 0.13) }, uGrzbiet: { value: new THREE.Vector3(0.03, 0.19, 0.25) }, uMgla: { value: new THREE.Vector3(1, 1, 1) },
};
/** Ustawia barwy morza. Woła się raz, zanim powstanie scena. */
export function ustawPalete(p: { horyzont: number[]; niebo: number[]; zenit: number[]; glebia: number[]; grzbiet: number[]; dal: number; mgla: number[] }): void {
  for (const [u, v] of [[SWIAT.uHoryzont, p.horyzont], [SWIAT.uNiebo, p.niebo], [SWIAT.uZenit, p.zenit], [SWIAT.uGlebia, p.glebia], [SWIAT.uGrzbiet, p.grzbiet], [SWIAT.uMgla, p.mgla]] as const) u.value.fromArray(v); MGLA_DALI.set(p.dal);
}
export const MGLA_DALI = new THREE.Color(0x39345f);

const los = (z: number) => () => { z = (z * 16807) % 2147483647; return z / 2147483647; };

/** Kafelkowalna mapa: suma fal o całkowitych częstościach. R,G = nachylenie wody, B = wysokość. Liczona raz, potem tylko czytana. */
function mapaFal(): THREE.DataTexture {
  const n = 256, r = los(5), fale = Array.from({ length: 26 }, () => { const k = 2 + Math.floor(r() ** 1.6 * 15), a = r() * Math.PI * 2; return { x: Math.round(Math.cos(a) * k), y: Math.round(Math.sin(a) * k), f: r() * 6.28 }; }).filter((w) => w.x || w.y);
  const d = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let sx = 0, sy = 0, h = 0;
    for (const w of fale) { const k = Math.hypot(w.x, w.y), a = 1 / k ** 0.9, t = ((w.x * i + w.y * j) / n) * Math.PI * 2 + w.f; h += a * Math.sin(t); sx += (a * w.x * Math.cos(t)) / 6; sy += (a * w.y * Math.cos(t)) / 6; }
    d.set([128 + sx * 56, 128 + sy * 56, 128 + h * 48, 255].map((v) => Math.max(0, Math.min(255, v))), (j * n + i) * 4);
  }
  return tekstura(d, n);
}
/** Kafelkowalny szum chmur (cztery oktawy) — mgła czyta go zamiast liczyć własny w każdym pikselu. */
function mapaSzumu(): THREE.DataTexture {
  const n = 256, d = new Uint8Array(n * n * 4), siatki = [8, 16, 32, 64].map((g, o) => { const r = los(31 + o * 7); return { g, v: Float32Array.from({ length: g * g }, r) }; }), gl = (t: number) => t * t * (3 - 2 * t);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let s = 0, w = 0.52;
    for (const { g, v } of siatki) { const x = (i / n) * g, y = (j / n) * g, a = Math.floor(x), b = Math.floor(y), fx = gl(x - a), fy = gl(y - b), q = (p: number, u: number) => v[(u % g) * g + (p % g)]; s += w * ((q(a, b) * (1 - fx) + q(a + 1, b) * fx) * (1 - fy) + (q(a, b + 1) * (1 - fx) + q(a + 1, b + 1) * fx) * fy); w *= 0.5; }
    const u = Math.round(s * 255); d.set([u, u, u, 255], (j * n + i) * 4);
  }
  return tekstura(d, n);
}
function tekstura(d: Uint8Array<ArrayBuffer>, n: number) {
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
SWIAT.uFale.value = mapaFal(); SWIAT.uSzum.value = mapaSzumu();

let plamaT: THREE.Texture | null = null;
/** Miękka plama światła — poświaty lamp, iskry, blask na wodzie. */
export function plama(): THREE.Texture {
  if (plamaT) return plamaT;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.28, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return (plamaT = new THREE.CanvasTexture(c));
}
export function poswiata(kolor: THREE.ColorRepresentation, skala: number, moc: number): THREE.Sprite {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: plama(), color: kolor, transparent: true, opacity: moc, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(skala); s.renderOrder = 12; return s;
}
