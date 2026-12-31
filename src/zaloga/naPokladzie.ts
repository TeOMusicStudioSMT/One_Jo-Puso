/**
 * 🧍 Załoga na pokładzie: kto zajmuje koję, ten stoi na statku.
 *
 * Ciała to lekkie kopie brył załogi z Katedry (`public/zaloga/<id>.glb`, ~7 tys. trójkątów, tekstury 512 px, trzy ruchy).
 * Pełne bryły po 100 tys. trójkątów zostają w `public/assety` i gra ich nie wczytuje.
 * Karta postaci bez ciała (np. żeglarz z obcej załogi) dalej działa: po prostu nie widać jej na deskach.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const Z_CIALEM = ['arkadiusz', 'bella', 'flash-bob', 'isted', 'jadziunia', 'mistrz-pauzy', 'oddi', 'wiesio'] as const;
/** Miejsca na deskach w długościach kadłuba: x w bok, z ku rufie, dokąd patrzy. Kapitan stoi przy rufie i patrzy na dziób. */
const MIEJSCA: [number, number, number][] = [[0, 0.27, Math.PI], [0.075, 0.05, Math.PI * 0.72], [-0.075, 0.09, -Math.PI * 0.75], [0.055, -0.22, Math.PI * 0.9], [-0.06, -0.18, -Math.PI * 0.6], [0.08, 0.17, Math.PI * 0.55], [-0.08, 0.2, -Math.PI * 0.5], [0, -0.32, Math.PI]];
const WZROST = 0.215, NAJNIZEJ = 0.085, RUCHY = { stoi: 'Idle', macha: 'Big_Wave_Hello', mowi: 'Talk_Passionately' } as const;
type Ruch = keyof typeof RUCHY;
interface Osoba { id: string; g: THREE.Group; mikser: THREE.AnimationMixer | null; akcje: Partial<Record<Ruch, THREE.AnimationAction>>; gra: Ruch; zegar: number }

/** `kadlub`: grupa, której deski mierzymy promieniem z góry. Łódź z desek i bryła z Katedry mają pokład na innej wysokości. */
export function utworzZalogePokladu(poklad: THREE.Group, kadlub: THREE.Group) {
  const osoby = new Map<string, Osoba>(), promien = new THREE.Raycaster(), ladowarka = new GLTFLoader(); let dlugosc = 0, limit = 8, kolejnosc: string[] = [];
  function graj(o: Osoba, r: Ruch) { const a = o.akcje[r]; if (!a || (o.gra === r && a.isRunning())) return; const b = o.akcje[o.gra]; a.reset(); a.setLoop(r === 'stoi' ? THREE.LoopRepeat : THREE.LoopOnce, r === 'stoi' ? Infinity : 1); a.fadeIn(0.35).play(); if (b && b !== a) b.fadeOut(0.35); o.gra = r; o.zegar = r === 'stoi' ? 7 + Math.random() * 14 : a.getClip().duration - 0.35; }
  /** Wysokość desek pod stopami. Promień rusza spod żagla, więc nie trafia w reję ani w płótno. */
  function deski(x: number, z: number): number {
    const cele = kadlub.children.filter((c) => c !== poklad && c.visible); kadlub.updateWorldMatrix(true, true); const od = kadlub.localToWorld(new THREE.Vector3(x * dlugosc, 0.29 * dlugosc, z * dlugosc)), wDol = new THREE.Vector3(0, -1, 0).transformDirection(kadlub.matrixWorld);
    promien.set(od, wDol); promien.far = dlugosc * 0.4; const t = promien.intersectObjects(cele, true).find((q) => (q.object as THREE.Mesh).isMesh); return t ? kadlub.worldToLocal(t.point.clone()).y : 0.055 * dlugosc;
  }
  function ustawMiejsca() { let n = 0; for (const id of kolejnosc) { const o = osoby.get(id); if (!o) continue; const m = MIEJSCA[n++]; o.g.scale.setScalar(dlugosc * WZROST); o.g.position.set(m[0] * dlugosc, Math.max(NAJNIZEJ * dlugosc, deski(m[0], m[1])), m[1] * dlugosc); o.g.rotation.y = m[2]; } }
  function wejdz(id: string) {
    const o: Osoba = { id, g: new THREE.Group(), mikser: null, akcje: {}, gra: 'stoi', zegar: 0 }; osoby.set(id, o); poklad.add(o.g);
    ladowarka.load(`zaloga/${id}.glb`, (glb) => {
      if (osoby.get(id) !== o) return; const c = glb.scene; c.updateMatrixWorld(true);
      c.traverse((x) => { const s = x as THREE.SkinnedMesh; if (s.isMesh) { s.castShadow = true; s.frustumCulled = false; } });
      // ⚠️ Wzrost z kości, nie z pudełka siatki: skóra z rigu ma własną skalę i pudełko kłamie.
      let dol = Infinity, gora = -Infinity; const v = new THREE.Vector3(); c.traverse((x) => { if ((x as THREE.Bone).isBone) { x.getWorldPosition(v); dol = Math.min(dol, v.y); gora = Math.max(gora, v.y); } }); const w = gora > dol ? 1 / (gora - dol) : 1; c.scale.multiplyScalar(w); c.position.y = -dol * w; o.g.add(c);
      o.mikser = new THREE.AnimationMixer(c); for (const [r, nazwa] of Object.entries(RUCHY) as [Ruch, string][]) { const k = glb.animations.find((a) => a.name === nazwa); if (k) o.akcje[r] = o.mikser.clipAction(k); }
      o.akcje.stoi?.play(); o.mikser.update(Math.random() * 3); graj(o, 'macha');
    }, undefined, () => { /* bez pliku: karta działa, tylko nikogo nie widać */ });
  }
  return {
    /** Kto ma koję. Kapitan pierwszy, reszta w kolejności wejścia. */
    ustaw(ids: string[]) { const chce = ids.map((i) => i.split('#')[0]).filter((i) => (Z_CIALEM as readonly string[]).includes(i)).sort((a, b) => Number(b === 'arkadiusz') - Number(a === 'arkadiusz')).slice(0, limit); for (const [id, o] of osoby) if (!chce.includes(id)) { o.mikser?.stopAllAction(); o.g.removeFromParent(); osoby.delete(id); } kolejnosc = chce; for (const id of chce) if (!osoby.has(id)) wejdz(id); if (dlugosc) ustawMiejsca(); },
    /** Nowy kadłub albo bryła, która właśnie doszła. */
    kadlub(dl: number) { dlugosc = dl; ustawMiejsca(); },
    pomachaj() { for (const o of osoby.values()) graj(o, 'macha'); },
    ograniczDo(n: number) { limit = n; },
    krok(dt: number) { for (const o of osoby.values()) { if (!o.mikser) continue; o.mikser.update(Math.min(dt, 0.1)); if ((o.zegar -= dt) <= 0) graj(o, o.gra !== 'stoi' ? 'stoi' : osoby.size > 1 && Math.random() < 0.7 ? 'mowi' : 'macha'); } },
    ile: () => [...osoby.values()].filter((o) => o.mikser).length,
  };
}
