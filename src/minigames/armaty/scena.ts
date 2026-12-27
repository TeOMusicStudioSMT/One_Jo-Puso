/**
 * 🎬 Pojedynek armatni w 3D: osobna scena z tym samym niebem i morzem. Pokazuje to, co policzył `armaty.ts`, i niczego nie rozstrzyga.
 * Współrzędne są wspólne: X i Y sceny to X i Y lotu kuli, więc kropki podglądu leżą dokładnie na torze.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { utworzMorze } from '../../swiat/morze.ts';
import { utworzNiebo } from '../../oprawa/niebo.ts';
import { utworzSalwy } from '../../oprawa/salwa.ts';
import { SWIAT } from '../../oprawa/wspolne.ts';
import { zbudujLodz, type Lodz, type WygladLodzi } from '../../statek/lodz.ts';
import { DLUGOSC, LUFA, skalaY, strona, type Kto, type Morze, type Okret, type Trafienie } from './armaty.ts';

/** Wygląd statku w pojedynku. `plik` to bryła z Katedry; gdy jej nie ma, walczy łódź z desek. */
export type WygladOkretu = WygladLodzi & { plik?: string | null };
interface Statek { g: THREE.Group; kolysz: THREE.Group; lodz: Lodz; ozaglowanie: THREE.Group; liny: THREE.Object3D[]; pada: number; padl: boolean; flaga: THREE.Mesh; x: number; dym: number; wstrzas: number }
export type ScenaArmat = ReturnType<typeof utworzSceneArmat>;

export function utworzSceneArmat(renderer: THREE.WebGLRenderer) {
  const scena = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(38, 1, 0.5, 500), niebo = utworzNiebo(renderer, scena); scena.fog = new THREE.Fog(0x39345f, 95, 280); utworzMorze(scena); const salwy = utworzSalwy(scena), srodek = new THREE.Vector3();
  scena.traverse((o) => { const l = o as THREE.DirectionalLight; if (l.isDirectionalLight) { l.intensity = 2.6; Object.assign(l.shadow.camera, { left: -44, right: 44, top: 30, bottom: -20, far: 120 }); l.shadow.camera.updateProjectionMatrix(); } });
  // słońce jest za plecami okrętów; ciepłe światło od strony widza pokazuje deski, a nie same cienie
  const dolne = new THREE.DirectionalLight(0xffc592, 1.7); dolne.position.set(-6, 9, 40); scena.add(dolne, new THREE.HemisphereLight(0xb7a8e6, 0x2d3a55, 0.7));
  const kamien = new THREE.MeshStandardMaterial({ color: 0x5d566b, roughness: 0.95, flatShading: true }), statki = {} as Record<Kto, Statek>; let skala: THREE.Mesh | null = null, czas = 0, fala = 3, kx = 0, kw = 84, drga = 0;
  const kula = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), new THREE.MeshStandardMaterial({ color: 0x15131c, roughness: 0.4, metalness: 0.7 })), lancuch = new THREE.Group(); { const m = kula.material, a = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), m), b = a.clone(), p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.5, 6).rotateZ(Math.PI / 2), m); a.position.x = -0.75; b.position.x = 0.75; lancuch.add(a, b, p); } kula.visible = lancuch.visible = false; kula.castShadow = true; scena.add(kula, lancuch);
  // podgląd: kropki na torze, coraz mniejsze, żeby było widać, że dalej trzeba już wyczuć
  const kropki = new THREE.InstancedMesh(new THREE.SphereGeometry(0.19, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3b1530, transparent: true, opacity: 0.85, fog: false }), 40), M4 = new THREE.Matrix4(); kropki.count = 0; kropki.frustumCulled = false; kropki.renderOrder = 13; scena.add(kropki);
  let lot: { tor: [number, number][]; i: number; w: Trafienie; lancuch: boolean; koniec: () => void; stoj: number } | null = null; const slad: THREE.Vector3[] = [];

  function postaw(k: Kto, wyglad: WygladOkretu, x: number) {
    const st = statki[k]; if (st) scena.remove(st.g); const g = new THREE.Group(), kolysz = new THREE.Group(), lodz = zbudujLodz({ ...wyglad, dlugosc: DLUGOSC }), oz = new THREE.Group(), liny: THREE.Object3D[] = []; oz.position.set(0, 0.07, -0.1);
    for (const o of [...lodz.g.children]) { if ((o as THREE.LineSegments).isLineSegments) { liny.push(o); continue; } const wysoko = o === lodz.zagiel || (o.position.y > 0.28 && Math.abs(o.position.x) < 0.01 && o.position.z < 0); if (wysoko) { o.position.y -= 0.07; o.position.z += 0.1; oz.add(o); } } lodz.g.add(oz); oz.rotation.y = 0.75 * strona(k); for (const o of lodz.g.children) if (o.name === 'maszt') o.rotation.y = 0.75 * strona(k);   // żagiel zbrasowany do kamery, inaczej widać samą krawędź
    lodz.g.rotation.y = -strona(k) * Math.PI / 2; kolysz.add(lodz.g); g.add(kolysz); const flaga = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6, 6, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x8a8a96, side: THREE.DoubleSide, roughness: 0.9 })); const drzewce = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4, 6), new THREE.MeshStandardMaterial({ color: 0x4a2f1c })); drzewce.position.set(1.3, -1.1, 0); flaga.add(drzewce); flaga.position.set(-strona(k) * 2.6, 4.6, 0); flaga.visible = false; kolysz.add(flaga);
    // lufa na dziobie: to z niej wylatuje kula
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 1.7, 12).rotateZ(-Math.PI / 2 * strona(k)), new THREE.MeshStandardMaterial({ color: 0x23202c, metalness: 0.75, roughness: 0.4 })); l.position.set(strona(k) * 1.8, LUFA - 0.1, 0); l.name = 'lufa'; l.castShadow = true; kolysz.add(l);
    if (wyglad.plik) new GLTFLoader().load(`assety/${wyglad.plik}`, (glb) => {
      if (statki[k]?.g !== g) return; const b = glb.scene, r = new THREE.Box3().setFromObject(b).getSize(new THREE.Vector3()); if (r.x > r.z * 1.2) b.rotation.y = wyglad.plik === 'zniwiarz-ciszy.glb' ? Math.PI / 2 : -Math.PI / 2; b.scale.setScalar((DLUGOSC * 1.1) / Math.max(r.x, r.z)); b.updateMatrixWorld(true);
      const q = new THREE.Box3().setFromObject(b), c = q.getCenter(new THREE.Vector3()), w = new THREE.Group(); b.position.set(-c.x, -(q.min.y + (q.max.y - q.min.y) * 0.07), -c.z); b.traverse((m) => { m.castShadow = m.receiveShadow = true; }); w.add(b); w.rotation.y = lodz.g.rotation.y; kolysz.add(w); lodz.g.visible = false;
    }, undefined, () => { /* bryły nie ma: zostaje łódź z desek */ });
    g.position.x = x; scena.add(g); statki[k] = { g, kolysz, lodz, ozaglowanie: oz, liny, pada: 0, padl: false, flaga, x, dym: 0, wstrzas: 0 };
  }
  function zbudujSkale(m: Morze) {
    if (skala) { scena.remove(skala); skala.geometry.dispose(); } const N = 26, D = 9, p: number[] = [], ix: number[] = [], sz = (a: number, b: number) => Math.sin(a * 2.3 + b * 4.1) * Math.cos(a * 1.1 - b * 2.7);
    for (let i = 0; i <= N; i++) for (let j = 0; j <= D; j++) { const u = (i / N) * 2 - 1, z = ((j / D) * 2 - 1) * m.skala.s * 0.95, x = m.skala.x + u * m.skala.s * 1.9, r = Math.exp(-((z / (m.skala.s * 0.55)) ** 2)); p.push(x + sz(x, z) * 0.25 * Math.abs(z), (skalaY(m, x) + 0.6) * r - 0.6 + sz(x, z) * 0.5 * (1 - r), z); }
    for (let i = 0; i < N; i++) for (let j = 0; j < D; j++) { const a = i * (D + 1) + j; ix.push(a, a + 1, a + D + 1, a + 1, a + D + 2, a + D + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); skala = new THREE.Mesh(g, kamien); skala.castShadow = skala.receiveShadow = true; scena.add(skala);
  }
  const rozprysk = (x: number, y: number, woda: boolean) => { for (let i = 0; i < 60; i++) { const a = Math.random() * 6.28, s = Math.random(); if (woda) salwy.iskra(x, 0.2, 0, Math.cos(a) * s * 2.4, 5 + Math.random() * 7, Math.sin(a) * s * 2.4, 1.1 + Math.random() * 0.5, 0.6 + Math.random() * 0.7, [0.4, 0.55, 0.7], -11); else salwy.iskra(x, y, 0.4, Math.cos(a) * s * 7, 2 + Math.random() * 6, Math.sin(a) * s * 5, 0.6 + Math.random() * 0.6, 0.5 + Math.random() * 0.6, i % 3 ? [0.9, 0.5, 0.2] : [0.45, 0.35, 0.3], -9); } };

  return {
    scena, kamera, statki,
    ustaw(m: Morze, o: Record<Kto, Okret>, w: Record<Kto, WygladOkretu>) { fala = m.fala; for (const k of ['gracz', 'rywal'] as const) postaw(k, w[k], o[k].x); zbudujSkale(m); kropki.count = 0; lot = null; kula.visible = lancuch.visible = false; kx = o.gracz.x * 0.5; kw = 70; },
    /** Przechył w stopniach w tej chwili. Ta sama liczba idzie do strzału i do kąta kadłuba na ekranie. */
    przechyl: (k: Kto) => Math.sin(czas * 1.15 + (k === 'gracz' ? 0 : 2.1)) * fala,
    podglad(tor: [number, number][] | null, ulamek: number) { if (!tor) { kropki.count = 0; return; } const n = Math.min(40, Math.max(4, Math.floor((tor.length * ulamek) / 5))); for (let i = 0; i < n; i++) { const [x, y] = tor[Math.min(tor.length - 1, 4 + i * 5)], s = 1.15 - (i / n) * 0.75; kropki.setMatrixAt(i, M4.makeScale(s, s, s).setPosition(x, y, 0)); } kropki.count = n; kropki.instanceMatrix.needsUpdate = true; },
    strzal(kto: Kto, tor: [number, number][], w: Trafienie, zLancuchem: boolean, koniec: () => void) { const [x, y] = tor[0], d = strona(kto); for (let i = 0; i < 46; i++) salwy.iskra(x + d * 0.3, y + 0.15, 0, d * (2 + Math.random() * 7) * (0.4 + Math.random()), (Math.random() - 0.3) * 3, (Math.random() - 0.5) * 3, 0.6 + Math.random() * 0.9, 1 + Math.random() * 1.3, i < 16 ? [1, 0.7, 0.3] : [0.22, 0.2, 0.24], 0.6); statki[kto].wstrzas = -d * 0.05; drga = 0.35; slad.length = 0; lot = { tor, i: 0, w, lancuch: zLancuchem, koniec, stoj: 0 }; },
    zlamMaszt(k: Kto) { statki[k].padl = true; for (const l of statki[k].liny) l.visible = false; },
    przesun(k: Kto, x: number) { statki[k].x = x; }, poddaj(k: Kto) { statki[k].flaga.visible = true; }, zajeta: () => !!lot,
    /** Gdzie na torze celuje wskaźnik: punkt ekranu przeniesiony na płaszczyznę pojedynku. */
    punkt(cx: number, cy: number): { x: number; y: number } { const v = new THREE.Vector3((cx / innerWidth) * 2 - 1, 1 - (cy / innerHeight) * 2, 0.5).unproject(kamera).sub(kamera.position), t = -kamera.position.z / v.z; return { x: kamera.position.x + v.x * t, y: kamera.position.y + v.y * t }; },
    krok(dt: number, tura: Kto) {
      czas += dt; SWIAT.uCzas.value += dt;
      if (lot) {
        if (lot.i < lot.tor.length - 1) { lot.i = Math.min(lot.tor.length - 1, lot.i + dt * 60 * 1.15); const [x, y] = lot.tor[Math.floor(lot.i)], o = lot.lancuch ? lancuch : kula; kula.visible = !lot.lancuch; lancuch.visible = lot.lancuch; o.position.set(x, y, 0); lancuch.rotation.z += dt * 14; if (Math.floor(lot.i) % 2 === 0) salwy.iskra(x, y, 0, 0, 0.1, 0, 0.7, 0.3, [0.2, 0.18, 0.2]); }
        else if (!lot.stoj) { lot.stoj = 0.001; kula.visible = lancuch.visible = false; const w = lot.w; if (w.co !== 'daleko') rozprysk(w.x, w.y, w.co === 'woda'); if (w.co === 'kadlub' || w.co === 'maszt') { drga = 1; statki[w.kogo].wstrzas = strona(w.kogo) * -0.12; statki[w.kogo].dym = 1; if (w.zlamany) this.zlamMaszt(w.kogo); } }
        else { lot.stoj += dt; if (lot.stoj > 0.9) { const f = lot.koniec; lot = null; f(); } }
      }
      for (const k of ['gracz', 'rywal'] as const) {
        const s = statki[k]; if (!s) continue; s.g.position.x += (s.x - s.g.position.x) * Math.min(1, dt * 1.6); s.g.position.y = Math.sin(czas * 1.15 + (k === 'gracz' ? 1 : 3)) * 0.14; s.wstrzas *= Math.exp(-dt * 3);
        s.kolysz.rotation.z = (this.przechyl(k) * Math.PI / 180) * strona(k) + s.wstrzas; s.kolysz.rotation.x = Math.sin(czas * 0.8 + s.g.id) * 0.04; s.lodz.krok(czas, s.padl ? 0.1 : 0.7); if (s.padl && s.pada < 1) { s.pada = Math.min(1, s.pada + dt * 0.9); const t = s.pada * s.pada; s.ozaglowanie.rotation.set(0, s.ozaglowanie.rotation.y, 0); s.ozaglowanie.rotateX(-t * 1.32); }
        if (s.flaga.visible) { const p = s.flaga.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(czas * 6 + p.getX(i) * 3) * 0.12); p.needsUpdate = true; }
        if (s.dym > 0 && Math.random() < dt * 16 * s.dym) salwy.iskra(s.g.position.x + (Math.random() - 0.5) * 3, 1.4, (Math.random() - 0.5), 0.4, 1.3 + Math.random(), 0, 1.8, 0.9, [0.1, 0.09, 0.11]);
      }
      // kamera: oba okręty w kadrze, lekko do tego, kto działa; w wąskim oknie idzie za kulą, bo dwa statki i skała się nie zmieszczą
      const wasko = innerWidth / innerHeight < 1.05, [bx] = lot ? lot.tor[Math.floor(lot.i)] : [0], g = statki.gracz?.x ?? -28, r = statki.rywal?.x ?? 28, chceX = wasko ? (lot ? bx : (tura === 'gracz' ? g + 11 : r - 11)) : (g + r) / 2 + (lot ? bx * 0.12 : (tura === 'gracz' ? -2 : 2)), chceW = wasko ? 34 : (r - g) + 17; const q = 1 - Math.exp(-dt * (wasko && lot ? 5 : 2)); kx += (chceX - kx) * q; kw += (chceW - kw) * q;
      kamera.aspect = innerWidth / innerHeight; const h = kw / kamera.aspect, odl = h / 2 / Math.tan((kamera.fov * Math.PI) / 360); drga = Math.max(0, drga - dt * 2.2); const w = drga * drga * 0.5; kamera.position.set(kx + Math.sin(czas * 61) * w, 5.5 + h * 0.12 + Math.sin(czas * 73) * w, odl); kamera.lookAt(kx, h * 0.27, 0); if (wasko) kamera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.17, innerWidth, innerHeight); else kamera.clearViewOffset();   // na telefonie dół zajmują przyrządy, więc obraz idzie wyżej
      kamera.updateProjectionMatrix(); kamera.updateMatrixWorld();
      srodek.set((g + r) / 2, 0, 0); niebo.krok(srodek); SWIAT.uStatek.value.set(g, 0, 0); salwy.krok(dt);
    },
  };
}
