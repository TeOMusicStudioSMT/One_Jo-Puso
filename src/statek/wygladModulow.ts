/**
 * 🔩 Moduły, które widać (Suweren 2026-12-27: „zwodujesz własny, spersonalizowany statek”). Każdy poziom zmienia sylwetkę łodzi z desek:
 * kadłub — klepki, kasztel z latarniami i okucia; żagle — drugi i trzeci maszt; armaty — pary luf na burtach; galion — figura na dziobie.
 * Wymiary są w długościach kadłuba (dziób −Z), bo całość skaluje potem `zbudujLodz`. Plik nie zna gry: dostaje same poziomy 0–3.
 */
import * as THREE from 'three';
import { poswiata } from '../oprawa/wspolne.ts';

export interface PoziomyModulow { kadlub: number; zagle: number; armaty: number; galion: number }
/** Drewno i płótno według poziomu. Poziom 0 = łódź, którą gracz zna z pierwszego ranka. */
export const DREWNO = [0xa06a3e, 0x9a5a34, 0x74452a, 0x474b58], PLOTNO = ['#f3e4c4', '#f6edd6', '#efe6da', '#ffdca0'];
/** O tyle rośnie łódź z mocniejszym kadłubem. */
export const dlugoscZModulow = (karta: number, m: PoziomyModulow): number => Math.max(karta, 1.8) + m.kadlub * 0.35 + m.zagle * 0.1;

interface Kadlub { sz: (t: number) => number; burta: (t: number) => number; zt: (t: number) => number; /** Gotowy żagiel głównego masztu: kolejne maszty biorą tę samą tkaninę. */ zagiel: THREE.Mesh; ciemne: THREE.Material }
export interface Dodatki { g: THREE.Group; zagle: THREE.Mesh[] }

export function dodajModuly(m: PoziomyModulow, k: Kadlub): Dodatki {
  const g = new THREE.Group(), zagle: THREE.Mesh[] = [], S = (color: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o });
  const dodaj = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, do_: THREE.Object3D = g) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; do_.add(q); return q; };
  const listwa = (b: number, dol: number, r: number, mat: THREE.Material) => dodaj(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => { const t = 0.03 + (i / 11) * 0.95; return new THREE.Vector3(b * (k.sz(t) * (1 - dol * 0.55) + 0.004), k.burta(t) - dol * 0.1, k.zt(t) - (1 - t) ** 4 * 0.1); })), 24, r, 5), mat, 0, 0, 0);
  const drewno = S(DREWNO[m.kadlub]), zloto = S(0xd2a04a, { metalness: 0.7, roughness: 0.35 });

  // kadłub: 1 = klepki, 2 = kasztel i dwie latarnie, 3 = okucia i złota listwa
  if (m.kadlub > 0) for (const b of [-1, 1]) for (const d of [0.35, 0.7]) listwa(b, d, 0.008, m.kadlub === 3 ? S(0x2d3038, { metalness: 0.7, roughness: 0.4 }) : k.ciemne);
  if (m.kadlub > 1) {
    dodaj(new THREE.BoxGeometry(k.sz(0.88) * 1.72, 0.13, 0.17), drewno, 0, 0.14, 0.37); dodaj(new THREE.BoxGeometry(k.sz(0.88) * 1.9, 0.016, 0.2), k.ciemne, 0, 0.212, 0.37);
    for (const b of [-1, 0, 1]) dodaj(new THREE.BoxGeometry(0.045, 0.045, 0.01), S(0xffd9a0, { emissive: 0xffa040, emissiveIntensity: 1.5 }), b * 0.075, 0.15, 0.459);
    for (const b of [-1, 1]) { const x = b * k.sz(0.9) * 0.82; dodaj(new THREE.CylinderGeometry(0.006, 0.008, 0.09, 6), k.ciemne, x, 0.26, 0.44); dodaj(new THREE.SphereGeometry(0.02, 10, 8), S(0xffe2a8, { emissive: 0xffa53a, emissiveIntensity: 2 }), x, 0.315, 0.44).castShadow = false; }
  }
  if (m.kadlub > 2) for (const b of [-1, 1]) { listwa(b, 0, 0.009, zloto); for (let i = 1; i < 8; i++) { const t = i / 8; dodaj(new THREE.SphereGeometry(0.009, 6, 5), zloto, b * (k.sz(t) * 0.9 + 0.006), k.burta(t) - 0.055, k.zt(t)); } }

  // żagle: 1 = fok przed masztem, 2 = drugi maszt, 3 = trzeci i płótno, które świeci świtem
  const tkanina = k.zagiel.material as THREE.MeshStandardMaterial;
  if (m.zagle === 1) { const fok = new THREE.BufferGeometry(); fok.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.3, -0.56, 0, 0.86, -0.13, 0.05, 0.3, -0.17], 3)); fok.setAttribute('uv', new THREE.Float32BufferAttribute([0.04, 0.05, 0.04, 0.95, 0.14, 0.05], 2)); fok.computeVertexNormals(); dodaj(fok, tkanina, 0, 0, 0); }
  for (const [z, h] of ([[0.2, 0.84], [-0.37, 0.74]] as const).slice(0, Math.max(0, m.zagle - 1))) {
    const maszt = new THREE.Group(); maszt.name = 'maszt'; maszt.position.set(0, 0, z); g.add(maszt); dodaj(new THREE.CylinderGeometry(0.011, 0.016, h, 8), k.ciemne, 0, h / 2 + 0.03, 0, maszt); const e = h / 0.98;
    for (const [y, w] of [[0.92, 0.42], [0.31, 0.5]]) dodaj(new THREE.CylinderGeometry(0.008, 0.008, w * e, 6).rotateZ(Math.PI / 2), k.ciemne, 0, y * e, -0.015, maszt);
    const p = dodaj(k.zagiel.geometry, tkanina, 0, 0, -0.02, maszt); p.scale.set(e, e, e); zagle.push(p);
  }
  if (m.zagle > 2) { tkanina.emissive.set(0xffa040); tkanina.emissiveIntensity = 0.28; }

  // armaty: tyle par luf, ile wynosi poziom; najwyższe odlane z dzwonu, więc z brązu
  const lufa = S(m.armaty > 2 ? 0xc98f3a : 0x24252d, { metalness: 0.75, roughness: 0.38 }), r = 0.014 + m.armaty * 0.003;
  for (let i = 0; i < m.armaty; i++) for (const b of [-1, 1]) { const t = 0.5 + (i - (m.armaty - 1) / 2) * 0.15, x = b * (k.sz(t) + 0.02), y = k.burta(t) + 0.012; dodaj(new THREE.CylinderGeometry(r, r * 1.35, 0.13, 10).rotateZ(-b * Math.PI / 2), lufa, x, y, k.zt(t)); dodaj(new THREE.TorusGeometry(r * 1.05, r * 0.32, 6, 12).rotateY(Math.PI / 2), lufa, x + b * 0.062, y, k.zt(t)); dodaj(new THREE.BoxGeometry(0.05, 0.03, 0.05), k.ciemne, b * (k.sz(t) - 0.035), y - 0.024, k.zt(t)); }

  // galion: 1 = mewa w locie, 2 = latarnik z lampą, 3 = śpiący smok
  if (m.galion) {
    const f = new THREE.Group(); f.position.set(0, k.burta(0) + 0.02, k.zt(0) - 0.09); g.add(f); const A = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => dodaj(geo, mat, x, y, z, f);
    if (m.galion === 1) {
      const b = S(0xf4efe4), sz = S(0x8d97a8); A(new THREE.SphereGeometry(0.036, 12, 10).scale(0.8, 0.8, 1.7), b, 0, 0.02, -0.03); A(new THREE.SphereGeometry(0.024, 12, 10), b, 0, 0.05, -0.095); A(new THREE.ConeGeometry(0.009, 0.035, 6).rotateX(-Math.PI / 2), S(0xe8a13a), 0, 0.047, -0.133);
      for (const s of [-1, 1]) { const q = A(new THREE.ConeGeometry(0.03, 0.17, 4).scale(1, 1, 0.3), b, s * 0.075, 0.055, 0); q.rotation.set(0.5, 0, -s * 1.15); const w = A(new THREE.ConeGeometry(0.016, 0.07, 4).scale(1, 1, 0.3), sz, s * 0.165, 0.098, 0.01); w.rotation.set(0.5, 0, -s * 1.15); }
    } else if (m.galion === 2) {
      A(new THREE.ConeGeometry(0.05, 0.16, 12), zloto, 0, 0.05, -0.02).rotation.x = -0.35; A(new THREE.SphereGeometry(0.026, 12, 10), zloto, 0, 0.145, -0.06); A(new THREE.CylinderGeometry(0.008, 0.01, 0.11, 6), zloto, 0, 0.115, -0.1).rotation.x = -1.25;
      A(new THREE.SphereGeometry(0.026, 12, 10), S(0xfff0c4, { emissive: 0xffb54a, emissiveIntensity: 2.4 }), 0, 0.13, -0.17).castShadow = false; const p = poswiata(0xffa040, 0.34, 0.7); p.position.set(0, 0.13, -0.17); f.add(p);
    } else {
      const l = S(0x7a5bd0, { metalness: 0.25, roughness: 0.4, emissive: 0x2a145a, emissiveIntensity: 0.6 }), rog = S(0xe9d9b0); A(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -0.03, 0.09], [0, 0.05, 0.03], [0, 0.13, -0.03], [0, 0.14, -0.1]].map((p) => new THREE.Vector3(...p as [number, number, number]))), 14, 0.034, 8), l, 0, 0, 0);
      A(new THREE.SphereGeometry(0.045, 12, 10).scale(0.85, 0.75, 1.1), l, 0, 0.14, -0.12); A(new THREE.SphereGeometry(0.03, 12, 10).scale(0.8, 0.6, 1.5), l, 0, 0.125, -0.175);
      for (const s of [-1, 1]) { A(new THREE.ConeGeometry(0.01, 0.075, 6), rog, s * 0.024, 0.185, -0.085).rotation.set(0.9, 0, -s * 0.3); A(new THREE.BoxGeometry(0.022, 0.004, 0.008), S(0x1d1030), s * 0.029, 0.15, -0.155).rotation.y = s * 0.5; const q = A(new THREE.ConeGeometry(0.07, 0.2, 3).scale(1, 1, 0.12), l, s * 0.08, 0.05, 0.05); q.rotation.set(0.3, s * 0.5, -s * 1.0); }
    }
  }
  return { g, zagle };
}
