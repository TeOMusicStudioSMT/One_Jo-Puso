/**
 * 🗺️ Siatka kafelków i mgła wojny.
 *
 * Plansza daje STRUKTURĘ odkrywania, nie ruch — statek po niej płynie płynnie, a kafelki tylko mówią,
 * co już widzieliśmy. Nieodkryty kafelek to płyta mgły unosząca się nad wodą; odkrycie opuszcza ją
 * i gasi w 0,4 s. To ma być przyjemne, bo odkrywanie jest nagrodą tej gry.
 *
 * ⚠️ MGŁA TO TRZY WARSTWY CHMUR, NIE 25 600 PŁYT. Każda czyta jedną małą teksturę „ile mgły stoi nad kafelkiem”;
 * odkrycie zmienia w niej jeden piksel, a karta graficzna sama go rozmywa. Kafelek dalej jest kafelkiem — miękki jest obraz.
 */
import * as THREE from 'three';
import { SWIAT } from '../oprawa/wspolne.ts';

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

const CZAS_ZNIKANIA = 0.7;

export function utworzSiatke(scena: THREE.Scene, bok: number): Siatka {
  const ile = bok * bok;
  const polowa = bok / 2;
  const grupa = new THREE.Group();
  grupa.name = 'siatka';

  const gestosc = new Uint8Array(ile).fill(255);
  const mapa = new THREE.DataTexture(gestosc, bok, bok, THREE.RedFormat);
  mapa.magFilter = mapa.minFilter = THREE.LinearFilter; mapa.unpackAlignment = 1; mapa.needsUpdate = true;
  SWIAT.uOdkryte.value = mapa;
  const WARSTWY = [0.32, 0.85, 1.4];
  for (const [i, y] of WARSTWY.entries()) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(bok * 2.4, bok * 2.4).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false,
      uniforms: { ...SWIAT, uBok: { value: bok }, uW: { value: i } },
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); vP.y = modelMatrix[3].y; }',
      fragmentShader: /* glsl */ `
        varying vec3 vP; uniform sampler2D uOdkryte, uSzum; uniform float uBok, uW, uCzas, uLampa; uniform vec3 uStatek, uMgla;
        void main(){
          vec2 q = vP.xz * .03; float t = uCzas * .004, n = texture2D(uSzum, q + vec2(t, uW * .37)).r * .6 + texture2D(uSzum, q * 2.7 - vec2(t * 1.6, uW * .21)).r * .4;
          vec2 u = vP.xz / uBok + .5; vec2 poza = max(abs(u - .5) - .5, 0.);
          float g = max(texture2D(uOdkryte, u + (n - .5) * .011).r, step(1e-5, poza.x + poza.y));
          float a = smoothstep(.22 + uW * .1, .82, g);
          if (a < .004) discard;
          float dal = length(cameraPosition - vP), brzeg = a * (1. - a) * 4., ks = smoothstep(.34, .72, n);
          vec3 c = mix(vec3(.030, .034, .088), vec3(.17, .16, .32), ks * (.4 + uW * .3));
          c += vec3(.52, .30, .24) * pow(ks, 2.) * .22 * uW;                                   // świt muska tylko górne kłęby
          c += vec3(1., .66, .34) * brzeg * (.10 + .10 * ks);                                  // brzeg odkrytego morza zbiera światło
          c += vec3(1., .58, .24) * uLampa * smoothstep(8.5, .5, length(vP.xz - uStatek.xz)) * (.1 + .25 * ks);
          c = mix(c, vec3(.16, .13, .25), smoothstep(45., 150., dal));
          c *= uMgla;
          gl_FragColor = vec4(c, a * (uW < .5 ? .97 : smoothstep(.3, .75, n) * .72));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    w.position.y = y; w.renderOrder = 2 + i; w.raycast = () => {}; w.name = 'mgla'; w.frustumCulled = false; grupa.add(w);
  }

  const kafelki: Kafelek[] = new Array(ile);
  const postep = new Float32Array(ile);   // 0 = mgła stoi, > 0 = znika, >= 1 = zniknęła
  const znikajace: number[] = [];
  let odkrytych = 0;

  const swiatX = (gx: number) => gx - polowa + 0.5;
  const swiatZ = (gz: number) => gz - polowa + 0.5;
  const indeks = (gx: number, gz: number) => gz * bok + gx;

  for (let gz = 0; gz < bok; gz++) {
    for (let gx = 0; gx < bok; gx++) {
      const i = indeks(gx, gz);
      kafelki[i] = { x: swiatX(gx), z: swiatZ(gz), rodzaj: 'ocean', odkryty: false };
    }
  }
  scena.add(grupa);

  /** Mgła nad kafelkiem w trakcie znikania: gęstość schodzi do zera miękko, bez skoku na końcu. */
  const ustawPlyte = (i: number, p: number) => { const t = Math.min(1, p); gestosc[i] = Math.round(255 * (1 - t * t * (3 - 2 * t))); };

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
      if (nowe) mapa.needsUpdate = true;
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
      mapa.needsUpdate = true;
    },
  };
}
