/** 🪝🗺️ Co widać na wodzie nad skarbem: przechylony maszt i beczki nad wrakiem, a nad skarbem z całej mapy złoty krąg z krzyżem. */
import * as THREE from 'three';
import { poswiata, SWIAT } from '../oprawa/wspolne.ts';

export interface PunktSkarbu { id: string; co: 'wrak' | 'skarb'; x: number; z: number }
/** Skarb wylosowany pod wyspą spływa na najbliższą wodę przy jej brzegu. */
export function naWode(p: { x: number; z: number }, wyspy: readonly { x: number; z: number; promien: number }[]): { x: number; z: number } {
  let { x, z } = p; for (let i = 0; i < 6; i++) { const w = wyspy.find((q) => Math.hypot(q.x - x, q.z - z) < q.promien + 3.5); if (!w) break; const d = Math.hypot(x - w.x, z - w.z), a = d > 0.01 ? Math.atan2(z - w.z, x - w.x) : 0; x = w.x + Math.cos(a) * (w.promien + 3.6); z = w.z + Math.sin(a) * (w.promien + 3.6); } return { x, z };
}
const mat = (color: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o });
export function utworzZnak(scena: THREE.Scene, p: PunktSkarbu) {
  const g = new THREE.Group(), d = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; g.add(q); return q; }; g.name = `znak-${p.co}`; g.position.set(p.x, 0, p.z);
  if (p.co === 'wrak') {
    const drewno = mat(0x4a3328), t = d(new THREE.CylinderGeometry(0.07, 0.12, 2.6, 8), drewno, 0, 0.9, 0); t.rotation.z = 0.42; const r = d(new THREE.CylinderGeometry(0.045, 0.045, 1.3, 6), drewno, -0.62, 1.55, 0); r.rotation.z = 0.42 + Math.PI / 2; const s = d(new THREE.PlaneGeometry(0.75, 0.85, 4, 4), mat(0xb9a98c, { side: THREE.DoubleSide }), -0.42, 1.1, 0.02); s.rotation.z = 0.42;
    for (const [x, z, a] of [[1, 0.5, 0.3], [-1.1, -0.7, 1.2], [0.5, -1.1, 2]]) { const b = d(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 10).rotateZ(Math.PI / 2), mat(0x7a5233), x, 0.06, z); b.rotation.y = a; }
  } else {
    const z = new THREE.MeshBasicMaterial({ color: 0xffcf6a, transparent: true, opacity: 0.85, depthWrite: false }); d(new THREE.RingGeometry(1.25, 1.42, 40).rotateX(-Math.PI / 2), z, 0, 0.14, 0).castShadow = false; for (const a of [1, -1]) { const k = d(new THREE.PlaneGeometry(1.7, 0.2).rotateX(-Math.PI / 2), z, 0, 0.15, 0); k.rotation.y = (a * Math.PI) / 4; k.castShadow = false; }
  }
  const b = poswiata(0xffc45a, 3.4, 0.7); b.position.y = p.co === 'wrak' ? 0.7 : 0.6; g.add(b); const l = new THREE.PointLight(0xffb048, 5, 8, 1.9); l.position.y = 1.2; g.add(l); scena.add(g);
  return { ...p, krok(poz: THREE.Vector3) { const t = SWIAT.uCzas.value; g.visible = Math.hypot(poz.x - p.x, poz.z - p.z) < 60; g.position.y = Math.sin(t * 1.2 + p.x) * 0.06; g.rotation.set(Math.sin(t * 0.8) * 0.04, p.co === 'skarb' ? t * 0.25 : 0, Math.cos(t) * 0.04); b.material.opacity = 0.5 + Math.sin(t * 2.4) * 0.2; }, usun() { scena.remove(g); } };
}
