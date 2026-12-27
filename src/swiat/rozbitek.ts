/** 🛟 Kapitan na tratwie: kilka desek, latarnia i ktoś, kto macha. Widać go z bliska i słychać z daleka, bo gra podaje kierunek. */
import * as THREE from 'three';
import { poswiata, SWIAT } from '../oprawa/wspolne.ts';

const m = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.92 }), M = { deska: m(0x8a6240), plaszcz: m(0x2f5c7a), skora: m(0xe0b48c), kapelusz: m(0x2a2030), szmata: m(0xc8483a) };
export function utworzRozbitka(scena: THREE.Scene, x: number, z: number) {
  const g = new THREE.Group(), d = (geo: THREE.BufferGeometry, mat: THREE.Material, px: number, py: number, pz: number, rz = 0) => { const q = new THREE.Mesh(geo, mat); q.position.set(px, py, pz); q.rotation.z = rz; q.castShadow = q.receiveShadow = true; g.add(q); return q; }; g.name = 'rozbitek';
  for (let i = 0; i < 5; i++) { const b = d(new THREE.CylinderGeometry(0.15, 0.17, 2 + (i % 2) * 0.35, 7).rotateX(Math.PI / 2), M.deska, -0.62 + i * 0.31, 0.06, (i % 2) * 0.12); b.rotation.y = (i - 2) * 0.03; } d(new THREE.BoxGeometry(1.6, 0.07, 0.16), M.deska, 0, 0.22, -0.6); d(new THREE.BoxGeometry(1.6, 0.07, 0.16), M.deska, 0, 0.22, 0.6);
  d(new THREE.CylinderGeometry(0.17, 0.27, 0.62, 9), M.plaszcz, 0.1, 0.55, 0.05); d(new THREE.SphereGeometry(0.17, 12, 10), M.skora, 0.1, 0.99, 0.05); d(new THREE.CylinderGeometry(0.29, 0.29, 0.05, 12), M.kapelusz, 0.1, 1.1, 0.05); d(new THREE.CylinderGeometry(0.15, 0.18, 0.18, 10), M.kapelusz, 0.1, 1.2, 0.05);
  const reka = new THREE.Group(); reka.position.set(0.28, 0.78, 0.05); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6), M.plaszcz); r.position.y = 0.25; const s = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28), M.szmata); s.position.set(0.2, 0.55, 0); s.material.side = THREE.DoubleSide; reka.add(r, s); g.add(reka);
  d(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 6), M.deska, -0.5, 0.7, -0.45); const l = poswiata(0xffb45a, 2.4, 0.8); l.position.set(-0.5, 1.3, -0.45); g.add(l); const sw = new THREE.PointLight(0xffa040, 6, 9, 1.9); sw.position.copy(l.position); g.add(sw); g.position.set(x, 0, z); scena.add(g);
  return { x, z, krok(p: THREE.Vector3) { const t = SWIAT.uCzas.value; g.visible = Math.hypot(p.x - x, p.z - z) < 55; g.position.y = Math.sin(t * 1.3) * 0.07; g.rotation.set(Math.sin(t * 0.9) * 0.05, Math.sin(t * 0.21) * 0.5, Math.cos(t * 1.1) * 0.06); reka.rotation.z = -0.35 + Math.sin(t * 5.2) * 0.45; }, usun() { scena.remove(g); } };
}
