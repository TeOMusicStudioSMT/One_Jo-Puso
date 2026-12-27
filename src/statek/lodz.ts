/**
 * 🚣 Łódź z desek — kadłub liczony z krzywych, żagiel, który łapie wiatr, proporzec i lina.
 * Pływa nią gracz, dopóki nie zdobędzie karty statku z prawdziwą bryłą, i pływają nią obce załogi (inne płótno, inne drewno).
 * Dziób patrzy w -Z, długość kadłuba 1 → wszystko skaluje `dlugosc`.
 */
import * as THREE from 'three';
import { poswiata } from '../oprawa/wspolne.ts';
import { dodajModuly, DREWNO, PLOTNO, type PoziomyModulow } from './wygladModulow.ts';

export type ZnakZagla = 'latarnia' | 'laty' | 'kotwica' | 'pusty';
export interface WygladLodzi { dlugosc: number; latarnia?: boolean; drewno?: number; plotno?: string; znak?: ZnakZagla; proporzec?: number; /** Poziomy modułów statku gracza: zmieniają drewno, płótno i dokładają części. */ moduly?: PoziomyModulow }
export interface Lodz { g: THREE.Group; zagiel: THREE.Mesh; lampa: THREE.Mesh | null; poswiata: THREE.Sprite | null; krok(czas: number, wiatr: number): void }

const plotnoT = new Map<string, THREE.Texture>();
/** Żagiel z brytów: szwy, liny, znak załogi albo łaty. */
function teksturaZagla(kolor: string, znak: ZnakZagla): THREE.Texture {
  const id = kolor + znak; const g0 = plotnoT.get(id); if (g0) return g0;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!; g.fillStyle = kolor; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(${i % 2 ? '255,245,220' : '60,40,60'},.09)`; g.fillRect(i * 43, 0, 43, 256); g.strokeStyle = 'rgba(70,45,50,.35)'; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(i * 43, 0); g.lineTo(i * 43, 256); g.stroke(); }
  g.setLineDash([]); const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, 'rgba(40,20,50,.05)'); d.addColorStop(1, 'rgba(40,20,50,.3)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256);
  if (znak === 'latarnia') {   // znak Latarni: płomień w pierścieniu z promieniami
    g.translate(128, 132); g.strokeStyle = g.fillStyle = '#b5532f'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke();
    for (let i = 0; i < 12; i++) { g.save(); g.rotate((i / 12) * Math.PI * 2); g.fillRect(-3, -72, 6, i % 2 ? 12 : 20); g.restore(); }
    g.beginPath(); g.moveTo(0, -32); g.bezierCurveTo(26, -4, 22, 28, 0, 30); g.bezierCurveTo(-22, 28, -26, -4, 0, -32); g.fill();
  } else if (znak === 'kotwica') {   // Marynarka Archipelagu: kotwica w kole, granat na bieli
    g.translate(128, 128); g.strokeStyle = g.fillStyle = '#23456f'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 74, 0, 7); g.stroke(); g.beginPath(); g.arc(0, -40, 11, 0, 7); g.moveTo(0, -28); g.lineTo(0, 46); g.moveTo(-26, -12); g.lineTo(26, -12); g.moveTo(-42, 12); g.quadraticCurveTo(-34, 48, 0, 48); g.quadraticCurveTo(34, 48, 42, 12); g.stroke();
  } else if (znak === 'laty') for (const [x, y, w, h, k] of [[30, 40, 46, 38, '#6d4a52'], [150, 110, 58, 44, '#4f5570'], [80, 176, 40, 48, '#77603f']] as [number, number, number, number, string][]) { g.fillStyle = k; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(240,225,200,.6)'; g.setLineDash([6, 5]); g.strokeRect(x + 3, y + 3, w - 6, h - 6); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; plotnoT.set(id, t); return t;
}
let deskiT: THREE.Texture | null = null;
function deski(): THREE.Texture {
  if (deskiT) return deskiT;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 8; i++) { const j = 205 + ((i * 53) % 45); g.fillStyle = `rgb(${j},${j - 6},${j - 14})`; g.fillRect(0, i * 16, 128, 16); g.fillStyle = 'rgba(30,15,10,.75)'; g.fillRect(0, i * 16, 128, 2); g.fillRect(((i * 47) % 100) + 10, i * 16, 2, 16); }
  deskiT = new THREE.CanvasTexture(c); deskiT.colorSpace = THREE.SRGBColorSpace; deskiT.wrapS = deskiT.wrapT = THREE.RepeatWrapping; return deskiT;
}

export function zbudujLodz(w: WygladLodzi): Lodz {
  const o: WygladLodzi = w.moduly ? { drewno: DREWNO[w.moduly.kadlub], plotno: PLOTNO[w.moduly.zagle], ...w } : w;
  const g = new THREE.Group(), s = o.dlugosc, drewno = new THREE.MeshStandardMaterial({ map: deski(), color: o.drewno ?? 0xa06a3e, roughness: 0.72, side: THREE.DoubleSide }), ciemne = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.drewno ?? 0xa06a3e).multiplyScalar(0.55), roughness: 0.75 });
  const dodaj = <T extends THREE.Object3D>(m: T, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  // kadłub: przekrój przez całą długość; szerokość rośnie od ostrego dzioba, burty podnoszą się na końcach
  const N = 22, M = 10, sz = (t: number) => 0.2 * Math.min(1, Math.sin(Math.min(1, t * 1.25 + 0.02) * Math.PI * 0.5) ** 0.8) * (1 - 0.32 * Math.max(0, t - 0.6) / 0.4), burta = (t: number) => 0.13 + 0.17 * (1 - t) ** 3 + 0.07 * t ** 4, kil = (t: number) => -0.09 + 0.12 * (1 - t) ** 5, zt = (t: number) => -0.52 + t * 1.0;
  const poz: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const t = i / N, a = (j / M) * 2 - 1, k = Math.abs(a), w = sz(t) * Math.sign(a) * Math.pow(Math.sin(k * Math.PI * 0.5), 0.7), y = kil(t) + (burta(t) - kil(t)) * k ** 2.4; poz.push(w, y, zt(t) - (1 - t) ** 4 * 0.1 * k); uv.push(t * 2, k); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j; idx.push(a, a + 1, a + M + 1, a + 1, a + M + 2, a + M + 1); }
  const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); kg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); kg.setIndex(idx); kg.computeVertexNormals(); dodaj(new THREE.Mesh(kg, drewno));
  // pawęż, pokład, listwy
  const rufa = new THREE.Shape(); for (let j = 0; j <= M; j++) { const [x, y] = [poz[(N * (M + 1) + j) * 3], poz[(N * (M + 1) + j) * 3 + 1]]; if (j) rufa.lineTo(x, y); else rufa.moveTo(x, y); }
  dodaj(new THREE.Mesh(new THREE.ShapeGeometry(rufa), new THREE.MeshStandardMaterial({ color: o.drewno ?? 0xa06a3e, roughness: 0.7, side: THREE.DoubleSide })), 0, 0, zt(1));
  const pokl = new THREE.Shape(); pokl.moveTo(0, zt(0.06)); for (let i = 2; i <= N; i++) pokl.lineTo(sz(i / N) * 0.86, zt(i / N)); for (let i = N; i >= 2; i--) pokl.lineTo(-sz(i / N) * 0.86, zt(i / N));
  const pg = new THREE.ShapeGeometry(pokl).rotateX(Math.PI / 2); pg.scale(1, 1, 1); const pm = new THREE.MeshStandardMaterial({ map: deski(), color: new THREE.Color(o.drewno ?? 0xa06a3e).lerp(new THREE.Color(0xe0b886), 0.35), roughness: 0.8, side: THREE.DoubleSide }); dodaj(new THREE.Mesh(pg, pm), 0, 0.055, 0);
  for (const b of [-1, 1]) { const k = new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => { const t = i / 11; return new THREE.Vector3(b * sz(t), burta(t) + 0.006, zt(t) - (1 - t) ** 4 * 0.1); })); dodaj(new THREE.Mesh(new THREE.TubeGeometry(k, 24, 0.014, 6), ciemne)); }
  for (const z of [-0.08, 0.2]) dodaj(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.018, 0.07), ciemne), 0, 0.105, z);
  const beczka = dodaj(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.09, 10), ciemne), 0.07, 0.1, 0.33); beczka.rotation.z = 0.05; dodaj(new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 14).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xcbb083, roughness: 1 })), -0.07, 0.07, 0.34);
  // maszt, reje i wybrzuszony żagiel
  dodaj(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.98, 8), ciemne), 0, 0.52, -0.1); for (const [y, w] of [[0.92, 0.42], [0.31, 0.5]]) dodaj(new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, w, 6).rotateZ(Math.PI / 2), ciemne), 0, y, -0.115);
  const S = 10, zg = new THREE.PlaneGeometry(1, 1, S, S), zp = zg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < zp.count; i++) { const x = zp.getX(i), y = zp.getY(i) + 0.5, w = 0.48 - 0.08 * y; zp.setXYZ(i, x * w, 0.32 + y * 0.6, -(1 - (x * 2) ** 2) * Math.sin(Math.min(1, y * 1.15) * Math.PI) ** 0.8 * 0.17); } zg.computeVertexNormals();
  const zagiel = dodaj(new THREE.Mesh(zg, new THREE.MeshStandardMaterial({ map: teksturaZagla(o.plotno ?? '#f3e4c4', o.znak ?? 'latarnia'), roughness: 0.95, side: THREE.DoubleSide, emissive: 0xff9a5a, emissiveIntensity: 0.07 })), 0, 0, -0.12);
  const prop = dodaj(new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.055, 8, 1).translate(0.1, 0, 0), new THREE.MeshStandardMaterial({ color: o.proporzec ?? 0xb5432f, side: THREE.DoubleSide, roughness: 0.9 })), 0, 1.0, -0.1), pp = prop.geometry.attributes.position as THREE.BufferAttribute, px = Array.from({ length: pp.count }, (_, i) => pp.getX(i));
  const lina = new THREE.LineBasicMaterial({ color: 0x2c2028 }); g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([[0, 0.98, -0.1], [0, 0.29, -0.6], [0, 0.98, -0.1], [0.17, 0.17, 0.4], [0, 0.98, -0.1], [-0.17, 0.17, 0.4]].map((p) => new THREE.Vector3(...p as [number, number, number]))), lina));
  let lampa: THREE.Mesh | null = null, blask: THREE.Sprite | null = null;
  if (o.latarnia) {
    dodaj(new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.34, 6), ciemne), 0, 0.36, 0.45); const m = new THREE.MeshStandardMaterial({ color: 0xc79a4c, metalness: 0.7, roughness: 0.35 });
    lampa = dodaj(new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffe9b0, emissive: 0xffb54a, emissiveIntensity: 2.2 })), 0, 0.57, 0.45); lampa.castShadow = false; dodaj(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.05, 6), m), 0, 0.62, 0.45); dodaj(new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.014, 6), m), 0, 0.53, 0.45);
    blask = poswiata(0xffa040, 0.55, 0.75); blask.position.set(0, 0.57, 0.45); g.add(blask);
  }
  const czesci = o.moduly ? dodajModuly(o.moduly, { sz, burta, zt, zagiel, ciemne }) : null; if (czesci) for (const c of [...czesci.g.children]) g.add(c);
  g.scale.setScalar(s);
  return { g, zagiel, lampa, poswiata: blask, krok(czas, wiatr) {
    zagiel.scale.z = 0.45 + 0.75 * wiatr + Math.sin(czas * 2.3) * 0.05; for (const [i, q] of (czesci?.zagle ?? []).entries()) q.scale.z = 0.45 + 0.75 * wiatr + Math.sin(czas * 2.3 + i + 1) * 0.05; prop.rotation.y = Math.PI / 2 + Math.sin(czas * 0.9) * 0.2 - 0.2;
    for (let i = 0; i < pp.count; i++) pp.setZ(i, Math.sin(czas * 7 - px[i] * 32) * px[i] * 0.16); pp.needsUpdate = true;
  } };
}
