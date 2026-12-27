/** 🏘️ Budynki bazy w 3D. Każdy poziom coś dokłada, więc z daleka widać, ile już zbudowałeś. Te same materiały dla wszystkich brył. */
import * as THREE from 'three';
import { poswiata } from '../oprawa/wspolne.ts';
import { pusteBudynki, type Budynek, type Budynki } from '../przygoda/baza.ts';

const S = (color: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o });
const M = { deska: S(0x8a6240), belka: S(0x57402f), kamien: S(0x7b7488, { flatShading: true }), dach: S(0x9c4a34, { flatShading: true }), dachB: S(0x35607a, { flatShading: true }), mur: S(0xd8c7a6), okno: new THREE.MeshBasicMaterial({ color: 0xffc56b }), metal: S(0xd9a441, { metalness: 0.6, roughness: 0.35 }) };
const G = { b: new THREE.BoxGeometry(1, 1, 1), c: new THREE.CylinderGeometry(0.5, 0.5, 1, 10), s: new THREE.CylinderGeometry(0.42, 0.5, 1, 9), d4: new THREE.ConeGeometry(0.72, 1, 4).rotateY(Math.PI / 4), d9: new THREE.ConeGeometry(0.5, 1, 9) };
type Dodaj = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, sx: number, sy: number, sz: number, ry?: number, rz?: number) => void;
const dom = (d: Dodaj, x: number, z: number, w: number, h: number, g: number, dach: THREE.Material, mur: THREE.Material) => { d(G.b, mur, x, h / 2 - 0.15, z, w, h + 0.3, g); d(G.d4, dach, x, h + 0.24, z, w * 1.16, 0.56, g * 1.16); d(G.b, M.belka, x, 0.24, z + g / 2 + 0.01, 0.2, 0.48, 0.03); d(G.b, M.okno, x + w * 0.3, h * 0.6, z + g / 2 + 0.012, 0.13, 0.15, 0.03); d(G.b, M.okno, x - w * 0.3, h * 0.6, z + g / 2 + 0.012, 0.13, 0.15, 0.03); };
const RYS: Record<Budynek, (p: number, d: Dodaj) => void> = {
  // pomost wychodzi w morze (+Z), każdy poziom go wydłuża i dokłada żuraw albo magazyn
  przystan(p, d) { const n = 3 + p * 2; for (let i = 0; i < n; i++) { d(G.b, M.deska, 0, 0.3, i * 0.42, 0.95, 0.07, 0.36); if (i % 2) for (const s of [-0.42, 0.42]) d(G.c, M.belka, s, 0.05, i * 0.42, 0.1, 1.05, 0.1); } if (p > 1) { const z = (n - 1.6) * 0.42; d(G.c, M.belka, 0.32, 0.9, z, 0.09, 1.3, 0.09); d(G.b, M.belka, 0.7, 1.5, z, 1, 0.07, 0.07, 0, 0.16); d(G.b, M.deska, 1.08, 0.95, z, 0.3, 0.28, 0.3); } if (p > 2) for (let i = 0; i < 5; i++) d(G.b, M.deska, -0.7 - i * 0.36, 0.3, (n - 2) * 0.42, 0.32, 0.07, 0.95); for (const x of p > 2 ? [-2.2, -0.42] : [-0.42]) { d(G.c, M.belka, x, 0.75, (n - 1) * 0.42, 0.06, 0.9, 0.06); d(G.b, M.okno, x, 1.22, (n - 1) * 0.42, 0.15, 0.19, 0.15); } },
  warsztat(p, d) { dom(d, 0, 0, 1.05, 0.72, 0.8, M.dach, M.deska); d(G.b, M.belka, 0.78, 0.1, 0.42, 0.42, 0.32, 0.2); if (p > 1) { dom(d, -0.95, 0.1, 0.75, 0.55, 0.65, M.dach, M.deska); d(G.b, M.kamien, 0.34, 1.05, -0.2, 0.22, 0.8, 0.22); } if (p > 2) { d(G.c, M.belka, 0.95, 0.75, -0.1, 0.09, 1.7, 0.09); d(G.b, M.belka, 0.6, 1.55, -0.1, 1.15, 0.08, 0.08); d(G.c, M.kamien, 0.2, 1.3, -0.1, 0.22, 0.22, 0.22); } },
  wieza(p, d) { const h = 0.8 + p * 0.75; d(G.s, M.kamien, 0, h / 2 - 0.25, 0, 0.95, h + 0.5, 0.95); d(G.c, M.belka, 0, h + 0.05, 0, 1.12, 0.1, 1.12); d(G.c, M.okno, 0, h + 0.28, 0, 0.5, 0.36, 0.5); d(G.d9, M.dachB, 0, h + 0.72, 0, 1.15, 0.56, 1.15); for (let i = 0; i < p; i++) d(G.b, M.okno, 0, 0.35 + i * 0.7, 0.44 - i * 0.02, 0.12, 0.2, 0.05); if (p > 2) d(G.c, M.metal, 0, h + 1.15, 0, 0.05, 0.5, 0.05); },
  skarbiec(p, d) { const w = 0.85 + p * 0.16; d(G.b, M.kamien, 0, 0.3, 0, w, 0.9, w * 0.8); d(G.b, M.mur, 0, 0.8, 0, w * 1.08, 0.12, w * 0.88); d(G.b, M.metal, 0, 0.3, w * 0.4 + 0.01, 0.34, 0.5, 0.04); if (p > 1) for (const s of [-1, 1]) d(G.c, M.mur, s * w * 0.42, 0.36, w * 0.4 + 0.12, 0.13, 0.86, 0.13); if (p > 2) { d(G.d4, M.metal, 0, 1.08, 0, w * 1.05, 0.46, w * 0.86); } },
};
/** Kąt i odległość od środka wyspy: przystań na brzegu od kamery, wieża wysoko, reszta po bokach obozu. */
const GDZIE: Record<Budynek, { kat: number; r: number; obrot: number; skala: number }> = { przystan: { kat: 0.72, r: 0.97, obrot: 0.86, skala: 1 }, warsztat: { kat: 2.5, r: 0.6, obrot: -0.45, skala: 1.05 }, wieza: { kat: -1.5, r: 0.16, obrot: 0, skala: 1.1 }, skarbiec: { kat: 0.15, r: 0.55, obrot: 0.5, skala: 1.05 } };

export function utworzBudowle(promien: number, ziemia: (x: number, z: number) => number) {
  const grupa = new THREE.Group(), stoi = new Map<Budynek, { p: number; g: THREE.Group }>(); grupa.visible = false;
  return { grupa, ustaw(jest: boolean, b: Budynki = pusteBudynki()) {
    grupa.visible = jest; if (!jest) return;
    for (const k of Object.keys(GDZIE) as Budynek[]) {
      const byl = stoi.get(k); if (byl?.p === b[k]) continue; if (byl) grupa.remove(byl.g); if (!b[k]) { stoi.delete(k); continue; }
      const g = new THREE.Group(), w = GDZIE[k], x = Math.cos(w.kat) * w.r * promien, z = Math.sin(w.kat) * w.r * promien; g.position.set(x, k === 'przystan' ? 0 : Math.max(0.1, ziemia(x, z)), z); g.rotation.y = w.obrot; g.scale.setScalar(w.skala); RYS[k](b[k], (geo, m, px, py, pz, sx, sy, sz, ry = 0, rz = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(px, py, pz); q.scale.set(sx, sy, sz); q.rotation.set(0, ry, rz); q.castShadow = q.receiveShadow = true; g.add(q); });
      if (k === 'wieza') { const l = poswiata(0xffc56b, 1.6 + b[k] * 0.7, 0.75); l.position.y = 0.8 + b[k] * 0.75 + 0.3; g.add(l); } grupa.add(g); stoi.set(k, { p: b[k], g });
    }
  } };
}
