/**
 * 🗺️ Siatka kafelków i mgła wojny.
 *
 * Plansza daje STRUKTURĘ odkrywania, nie ruch — statek po niej płynie płynnie, a kafelki tylko mówią,
 * co już widzieliśmy. Nieodkryty kafelek to płyta mgły unosząca się nad wodą; odkrycie opuszcza ją
 * i gasi w 0,4 s. To ma być przyjemne, bo odkrywanie jest nagrodą tej gry.
 *
 * ⚠️ WSZYSTKIE PŁYTY TO JEDEN `InstancedMesh`. Przy boku 80 to 6400 kafelków — jako osobne siatki
 * byłoby 6400 wywołań rysowania na klatkę i gra stanęłaby na starcie. Tu jest jedno.
 *
 * ⚠️ W każdej klatce ruszamy macierze TYLKO tych płyt, które właśnie znikają. Przepisywanie 6400 macierzy
 * co klatkę kosztowałoby więcej niż samo rysowanie.
 */
import * as THREE from 'three';

export type RodzajKafelka = 'ocean' | 'wyspa' | 'rafa';

export interface Kafelek {
  x: number;
  z: number;
  rodzaj: RodzajKafelka;
  odkryty: boolean;
}

export interface Siatka {
  grupa: THREE.Group;
  /** Odsłania kafelek pod pozycją świata i wszystkie w promieniu (w kafelkach). Zwraca, ile odsłonił TERAZ. */
  odkryj(x: number, z: number, promien: number): number;
  krok(dt: number): void;
  ileOdkrytych(): number;
  kafelek(x: number, z: number): Kafelek | null;
  /** 💾 Odkryte kafelki jako bity (1 = odkryty) — do zapisu gry. */
  bity(): Uint8Array;
  /**
   * 💾 Wkłada odkrycie z zapisu i oddaje, ile kafelków odsłoniło.
   *
   * ⚠️ BEZ ANIMACJI. Te kafelki odkryto w poprzedniej sesji, więc mgła ma ich nie mieć już
   * w chwili wejścia. Opadanie sześciu tysięcy płyt naraz wyglądałoby jak awaria.
   */
  wczytajBity(b: Uint8Array): number;
}

const WYSOKOSC_MGLY = 0.15;
const OPADANIE = 0.6;
const CZAS_ZNIKANIA = 0.4;

export function utworzSiatke(scena: THREE.Scene, bok: number): Siatka {
  const ile = bok * bok;
  const polowa = bok / 2;
  const grupa = new THREE.Group();
  grupa.name = 'siatka';

  const geometria = new THREE.BoxGeometry(0.98, 0.3, 0.98);
  const material = new THREE.MeshStandardMaterial({
    color: 0x0a1420,
    roughness: 0.95,
    transparent: true,
    opacity: 0.92,
  });
  const plyty = new THREE.InstancedMesh(geometria, material, ile);
  plyty.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  plyty.frustumCulled = false;
  plyty.name = 'mgla';

  const kafelki: Kafelek[] = new Array(ile);
  const postep = new Float32Array(ile);   // 0 = mgła stoi, > 0 = znika, >= 1 = zniknęła
  const znikajace: number[] = [];
  let odkrytych = 0;

  const m = new THREE.Matrix4();
  const pozycja = new THREE.Vector3();
  const skala = new THREE.Vector3(1, 1, 1);
  const obrot = new THREE.Quaternion();

  const swiatX = (gx: number) => gx - polowa + 0.5;
  const swiatZ = (gz: number) => gz - polowa + 0.5;
  const indeks = (gx: number, gz: number) => gz * bok + gx;

  for (let gz = 0; gz < bok; gz++) {
    for (let gx = 0; gx < bok; gx++) {
      const i = indeks(gx, gz);
      kafelki[i] = { x: swiatX(gx), z: swiatZ(gz), rodzaj: 'ocean', odkryty: false };
      pozycja.set(kafelki[i].x, WYSOKOSC_MGLY, kafelki[i].z);
      plyty.setMatrixAt(i, m.compose(pozycja, obrot, skala));
    }
  }
  plyty.instanceMatrix.needsUpdate = true;
  grupa.add(plyty);
  scena.add(grupa);

  /** Płyta w trakcie znikania: opada i maleje; po czasie chowa się na dobre (skala 0). */
  const ustawPlyte = (i: number, p: number) => {
    const k = kafelki[i];
    const t = Math.min(1, p);
    const s = Math.max(0.0001, 1 - t);
    pozycja.set(k.x, WYSOKOSC_MGLY - OPADANIE * t, k.z);
    skala.set(s, s, s);
    plyty.setMatrixAt(i, m.compose(pozycja, obrot, skala));
  };

  return {
    grupa,
    ileOdkrytych: () => odkrytych,
    kafelek(x, z) {
      const gx = Math.floor(x + polowa);
      const gz = Math.floor(z + polowa);
      if (gx < 0 || gz < 0 || gx >= bok || gz >= bok) return null;
      return kafelki[indeks(gx, gz)];
    },
    bity() {
      const b = new Uint8Array(Math.ceil(ile / 8));
      for (let i = 0; i < ile; i++) if (kafelki[i].odkryty) b[i >> 3] |= 1 << (i & 7);
      return b;
    },
    wczytajBity(b) {
      let nowe = 0;
      for (let i = 0; i < ile; i++) {
        if (kafelki[i].odkryty) continue;
        if (!(b[i >> 3] & (1 << (i & 7)))) continue;
        kafelki[i].odkryty = true;
        postep[i] = 1;
        ustawPlyte(i, 1);
        odkrytych += 1;
        nowe += 1;
      }
      if (nowe) plyty.instanceMatrix.needsUpdate = true;
      return nowe;
    },
    odkryj(x, z, promien) {
      const sx = Math.floor(x + polowa);
      const sz = Math.floor(z + polowa);
      const r = Math.max(0, Math.floor(promien));
      let nowe = 0;
      for (let gz = sz - r; gz <= sz + r; gz++) {
        if (gz < 0 || gz >= bok) continue;
        for (let gx = sx - r; gx <= sx + r; gx++) {
          if (gx < 0 || gx >= bok) continue;
          if (Math.hypot(gx - sx, gz - sz) > promien) continue;
          const i = indeks(gx, gz);
          if (kafelki[i].odkryty) continue;
          kafelki[i].odkryty = true;
          postep[i] = 0.0001;
          znikajace.push(i);
          odkrytych += 1;
          nowe += 1;
        }
      }
      return nowe;
    },
    krok(dt) {
      if (!znikajace.length) return;
      for (let n = znikajace.length - 1; n >= 0; n--) {
        const i = znikajace[n];
        postep[i] += dt / CZAS_ZNIKANIA;
        ustawPlyte(i, postep[i]);
        if (postep[i] >= 1) znikajace.splice(n, 1);
      }
      plyty.instanceMatrix.needsUpdate = true;
    },
  };
}
