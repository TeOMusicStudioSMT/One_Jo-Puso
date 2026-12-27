/**
 * 🪧 Po czym poznać wyspę z daleka: znak nad brzegiem i coś, co naprawdę na niej stoi.
 * Handlowa ma kramy z latarenkami, loch kamienną bramę z zimnym światłem, wyspa do zabudowy goły słup, a po zatknięciu flagi obóz.
 */
import * as THREE from 'three';
import { poswiata, SWIAT } from '../oprawa/wspolne.ts';
import { IKONY, type Ikona } from '../ui/ikony.ts';
import { TYPY, type TypWyspy } from './archipelag.ts';
import { utworzBudowle } from './budowle.ts';
import type { Budynki } from '../przygoda/baza.ts';

export const IKONA_TYPU: Record<TypWyspy, Ikona> = { handlowa: 'targ', loch: 'loch', zabudowa: 'baza' };
const M = { drewno: new THREE.MeshStandardMaterial({ color: 0x7a5638, roughness: 0.9 }), kamien: new THREE.MeshStandardMaterial({ color: 0x5b5668, roughness: 0.95, flatShading: true }), plotno: new THREE.MeshStandardMaterial({ color: 0xd9b27a, roughness: 0.95, side: THREE.DoubleSide }), pas: new THREE.MeshStandardMaterial({ color: 0xb5532f, roughness: 0.95, side: THREE.DoubleSide }), czern: new THREE.MeshBasicMaterial({ color: 0x0b0916 }), flaga: new THREE.MeshStandardMaterial({ color: 0xe0a53a, roughness: 0.85, side: THREE.DoubleSide, emissive: 0x7a4a10, emissiveIntensity: 0.4 }) };
const bryla = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rz = 0, ry = 0) => { const s = new THREE.Mesh(g, m); s.position.set(x, y, z); s.rotation.set(0, ry, rz); s.castShadow = s.receiveShadow = true; return s; };

const tablice = new Map<string, THREE.Texture>();
/** Znak z tych samych ikon co pulpit: okrągła tarcza w kolorze typu. */
function tarcza(ik: Ikona, kolor: string): THREE.Texture {
  const id = ik + kolor, g0 = tablice.get(id); if (g0) return g0; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!, t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; tablice.set(id, t);
  x.fillStyle = 'rgba(17,22,42,.86)'; x.beginPath(); x.arc(64, 64, 56, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = kolor; x.stroke();
  const o = new Image(); o.onload = () => { x.drawImage(o, 28, 28, 72, 72); t.needsUpdate = true; }; o.src = `data:image/svg+xml,${encodeURIComponent(IKONY[ik].replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" color="${kolor}" `))}`; return t;
}

export interface ZnakWyspy { grupa: THREE.Group; ustawBaze(jest: boolean, budynki?: Budynki): void; krok(): void }
/** `ziemia(x, z)` oddaje wysokość terenu, więc nic nie wisi i nic nie tonie. */
export function znakWyspy(typ: TypWyspy, promien: number, ziemia: (x: number, z: number) => number, szczyt: number): ZnakWyspy {
  const grupa = new THREE.Group(), oboz = new THREE.Group(); grupa.add(oboz); oboz.visible = false; const budowle = typ === 'zabudowa' ? utworzBudowle(promien, ziemia) : null; if (budowle) grupa.add(budowle.grupa); let flaga: THREE.Mesh | null = null;
  const znak = new THREE.Sprite(new THREE.SpriteMaterial({ map: tarcza(IKONA_TYPU[typ], TYPY[typ].kolor), transparent: true, depthTest: false, fog: false })); znak.scale.setScalar(1.25); znak.position.set(0, szczyt + 1.9, 0); znak.renderOrder = 14; grupa.add(znak);
  const kat = 1.35, r = promien * 0.62, X = Math.cos(kat) * r, Z = Math.sin(kat) * r, Y = ziemia(X, Z);   // przód wyspy, od strony kamery
  if (typ === 'handlowa') for (const [i, dx] of [-0.75, 0.55].entries()) {
    const y = ziemia(X + dx, Z); for (const [a, b] of [[-0.42, -0.3], [0.42, -0.3], [-0.42, 0.3], [0.42, 0.3]]) grupa.add(bryla(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), M.drewno, X + dx + a, y + 0.4, Z + b));
    for (let p = 0; p < 4; p++) { const d = bryla(new THREE.PlaneGeometry(0.26, 0.86).rotateX(-1.25), (p + i) % 2 ? M.pas : M.plotno, X + dx - 0.39 + p * 0.26, y + 0.94, Z); grupa.add(d); }
    grupa.add(bryla(new THREE.BoxGeometry(0.86, 0.3, 0.34), M.drewno, X + dx, y + 0.14, Z + 0.22)); const l = poswiata(0xffa84a, 0.8, 0.75); l.position.set(X + dx + 0.42, y + 0.8, Z + 0.34); grupa.add(l);
  }
  if (typ === 'loch') {
    for (const s of [-1, 1]) grupa.add(bryla(new THREE.CylinderGeometry(0.2, 0.28, 1.45, 5), M.kamien, X + s * 0.56, Y + 0.66, Z, s * -0.05)); grupa.add(bryla(new THREE.BoxGeometry(1.6, 0.3, 0.46), M.kamien, X, Y + 1.46, Z, 0.05)); grupa.add(bryla(new THREE.BoxGeometry(1.5, 1.5, 0.5), M.kamien, X, Y + 0.62, Z - 0.42));
    grupa.add(bryla(new THREE.PlaneGeometry(0.8, 1.3), M.czern, X, Y + 0.62, Z - 0.12)); const b = poswiata(0x9a6bff, 1.9, 0.8); b.position.set(X, Y + 0.7, Z + 0.1); grupa.add(b); for (let i = 0; i < 3; i++) grupa.add(bryla(new THREE.BoxGeometry(0.9, 0.08, 0.2), M.kamien, X, ziemia(X, Z + 0.2 + i * 0.2) + 0.05, Z + 0.2 + i * 0.2));
  }
  if (typ === 'zabudowa') {
    const slup = bryla(new THREE.CylinderGeometry(0.035, 0.045, 1.5, 6), M.drewno, X, Y + 0.72, Z); grupa.add(slup, bryla(new THREE.BoxGeometry(0.6, 0.26, 0.05), M.drewno, X, Y + 1.15, Z + 0.05, 0.08));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.28, x = X - 1 + Math.cos(a) * 0.55, z = Z + Math.sin(a) * 0.4; grupa.add(bryla(new THREE.DodecahedronGeometry(0.09, 0), M.kamien, x, ziemia(x, z) + 0.03, z)); }
    // obóz: flaga latarni, namiot i ognisko. Budynki wyrastają obok, z `budowle.ts`
    flaga = bryla(new THREE.PlaneGeometry(0.85, 0.5, 8, 1).translate(0.425, 0, 0), M.flaga, X, Y + 1.95, Z); oboz.add(bryla(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), M.drewno, X, Y + 1.75, Z), flaga);
    const nx = X + 0.95, ny = ziemia(nx, Z - 0.1); oboz.add(bryla(new THREE.ConeGeometry(0.62, 0.8, 4), M.plotno, nx, ny + 0.36, Z - 0.1, 0, 0.78)); const o = poswiata(0xff8a35, 1.5, 0.9), ox = X - 1; o.position.set(ox, ziemia(ox, Z) + 0.22, Z); oboz.add(o, bryla(new THREE.ConeGeometry(0.14, 0.24, 5), M.drewno, ox, ziemia(ox, Z) + 0.1, Z)); const sw = new THREE.PointLight(0xff9a4a, 5, 7, 2); sw.position.set(ox, ziemia(ox, Z) + 0.8, Z); oboz.add(sw);
  }
  return { grupa, ustawBaze(jest, b) { oboz.visible = jest; budowle?.ustaw(jest, b); }, krok() { znak.position.y = szczyt + 1.9 + Math.sin(SWIAT.uCzas.value * 1.1 + promien * 9) * 0.07; if (flaga && oboz.visible) { const p = flaga.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(SWIAT.uCzas.value * 5 - p.getX(i) * 7) * p.getX(i) * 0.12); p.needsUpdate = true; } } };
}
