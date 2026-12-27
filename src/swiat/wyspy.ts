/**
 * 🏝️ Wyspy Tetherii — teren z liczb, życie z rekwizytów.
 *
 * ⚠️ TETHERIA NIE MA MODELI WYSP. Sprawdzone: 62 assety w `teterhia-wieczna-saga/public/assety` to
 * POSTACIE i REKWIZYTY (drzewa, trawy, sanktuarium), ani jednego terenu. Dlatego wyspę robimy z liczb
 * — niska bryła z szumu — i dopiero OBSADZAMY ją rekwizytami Tetherii. Gdy w Blenderze powstaną
 * prawdziwe wyspy, podmienia się `ksztaltWyspy`, a reszta zostaje.
 *
 * ⚠️ WYSPY RODZĄ SIĘ LENIWIE. Model i rekwizyty powstają dopiero wtedy, gdy mgła nad wyspą opadnie.
 * Przy 24 wyspach na starcie byłoby ~200 obiektów sceny, z których gracz widzi jedną.
 *
 * Położenie wysp jest DETERMINISTYCZNE (ziarno): ta sama gra wygląda tak samo po odświeżeniu,
 * a Jadziunia może kiedyś zapisać, co kto odkrył.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { SWIAT } from '../oprawa/wspolne.ts';
import { losowanie } from './losowanie.ts';
import { przydzielTypy, type TypWyspy } from './archipelag.ts';
import type { Budynki } from '../przygoda/baza.ts';
import { znakWyspy, type ZnakWyspy } from './znakiWysp.ts';

export interface Wyspa {
  x: number;
  z: number;
  promien: number;
  ziarno: number;
  odkryta: boolean;
  obiekt: THREE.Group | null;
  /** Co czeka na brzegu poza pierścieniem: handel, loch albo miejsce na bazę. */
  typ: TypWyspy;
  nazwa: string;
  znak: ZnakWyspy | null;
}

export interface Wyspy {
  grupa: THREE.Group;
  lista: Wyspa[];
  /** Pokazuje wyspy, nad którymi mgła już opadła. Zwraca, ile wynurzyło się TERAZ. */
  odsloń(odkryty: (x: number, z: number) => boolean): number;
  krok(dt: number): void;
  ileOdslonietych(): number;
  najblizsza(x: number, z: number): Wyspa | null;
  /** Stawia obóz gracza na tej wyspie. Baza jest jedna, więc poprzedni obóz znika. `null` = brak bazy. */
  ustawBaze(nr: number | null, budynki?: Budynki): void;
}

// Trzy pierwsze to pożyczki z Teterhii. Dwie ostatnie są WŁASNE (2026-12-03, Meshy image-to-3D
// z konceptów FLUX) i niosą pola planszy: Port Pauzy = `port`, Targ Pływów = `targ`.
// Statki (Latarniowiec, Żniwiarz Ciszy, Rdzawy Młyn) tu NIE wchodzą — kadłub stawia karta
// rodzaju `statek` przez `bryla.plik`, a kart Katedra sama nie wymyśla (idą przez Izbę zgód).
const REKWIZYTY = [
  'assety/drzewo.glb',
  'assety/trawa.glb',
  'assety/sanktuarium.glb',
  'assety/port-pauzy.glb',
  'assety/targ-plywow.glb',
];
const wczytane = new Map<string, THREE.Object3D>();
const ladowarka = new GLTFLoader();

/** Rekwizyt wczytujemy RAZ i klonujemy — ten sam plik na dwudziestu wyspach to jedno pobranie. */
function rekwizyt(sciezka: string): Promise<THREE.Object3D | null> {
  const gotowy = wczytane.get(sciezka);
  if (gotowy) return Promise.resolve(gotowy.clone(true));
  return new Promise((gotowe) => {
    ladowarka.load(
      sciezka,
      (glb) => {
        const pudlo = new THREE.Box3().setFromObject(glb.scene);
        const rozmiar = pudlo.getSize(new THREE.Vector3());
        // rekwizyty Tetherii mają swoje skale — sprowadzamy każdy do ~1,2 j wysokości
        glb.scene.scale.setScalar(1.2 / Math.max(0.001, rozmiar.y));
        glb.scene.traverse((o) => { o.castShadow = o.receiveShadow = true; });
        wczytane.set(sciezka, glb.scene);
        gotowe(glb.scene.clone(true));
      },
      undefined,
      () => gotowe(null),   // brak pliku = wyspa bez tego rekwizytu, nie wyspa-widmo
    );
  });
}

/** Teren wyspy: plaża, łąka i skalne wzgórze z jednej funkcji wysokości. Ta sama funkcja stawia rekwizyty NA ziemi, nie w niej. */
function ksztaltWyspy(promien: number, los: () => number): { mesh: THREE.Mesh; wysokosc: (x: number, z: number) => number; brzeg: (kat: number) => number } {
  const f = Array.from({ length: 5 }, () => los() * Math.PI * 2), szczyt = 0.3 + los() * 0.34, kx = (los() - 0.5) * 0.5, kz = (los() - 0.5) * 0.5;
  const brzeg = (a: number) => promien * (0.93 + 0.07 * Math.sin(a * 2 + f[0]) + 0.05 * Math.sin(a * 3 + f[1]) + 0.03 * Math.sin(a * 7 + f[2]));
  const wysokosc = (x: number, z: number) => {
    const r = Math.min(1.12, Math.hypot(x, z) / brzeg(Math.atan2(z, x))), plaza = 0.26 * (1 - r ** 3) - 0.34 * Math.max(0, r - 0.92) * 8;
    const g = Math.max(0, 1 - Math.hypot(x / promien - kx, z / promien - kz) / 0.72), szum = Math.sin(x * 2.1 + f[3]) * Math.cos(z * 1.8 + f[4]) * 0.07;
    return plaza + promien * szczyt * g * g * (3 - 2 * g) + szum * Math.min(1, (1 - r) * 4);
  };
  const R = 18, S = 56, poz: number[] = [], kol: number[] = [], idx: number[] = [], c = new THREE.Color();
  for (let i = 0; i <= R; i++) for (let k = 0; k <= S; k++) {
    const a = (k / S) * Math.PI * 2, r = brzeg(a) * 1.12 * (i / R) ** 0.85, x = Math.cos(a) * r, z = Math.sin(a) * r, y = wysokosc(x, z), e = 0.18;
    const nach = Math.hypot(wysokosc(x + e, z) - y, wysokosc(x, z + e) - y) / e, zm = Math.sin(x * 5.3 + z * 3.1) * 0.5 + 0.5;
    c.set(0xe2c48e); if (y < 0.03) c.lerp(new THREE.Color(0xa88860), 0.7);
    c.lerp(new THREE.Color(zm > 0.5 ? 0x5d8f43 : 0x4a7c42), THREE.MathUtils.smoothstep(y, 0.17, 0.3)); c.lerp(new THREE.Color(0x8b7f86), THREE.MathUtils.smoothstep(nach, 0.62, 0.95) * 0.9);
    poz.push(x, y, z); kol.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < R; i++) for (let k = 0; k < S; k++) { const a = i * (S + 1) + k; idx.push(a, a + 1, a + S + 1, a + 1, a + S + 2, a + S + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(kol, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); mesh.castShadow = mesh.receiveShadow = true;
  return { mesh, wysokosc, brzeg };
}

/** 🏖️ Przybój: turkusowa płycizna i dwie fale piany, które idą do brzegu. */
function przyboj(promien: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CircleGeometry(promien * 1.75, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uCzas: SWIAT.uCzas, uSzum: SWIAT.uSzum, uR: { value: promien } },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vP; uniform sampler2D uSzum; uniform float uCzas, uR; void main(){ float r = length(vP) / uR, n = texture2D(uSzum, vP * .07 + uCzas * .006).r, d = r + (n - .5) * .22; float pl = smoothstep(1.62, .95, d); float f1 = fract(d * 2.6 + uCzas * .11), pi = smoothstep(.80, .97, f1) * smoothstep(1., .985, f1) * smoothstep(1.5, 1.02, d) * smoothstep(.36, .6, n + .06); float br = smoothstep(.10, .0, abs(d - .99)) * (.55 + .45 * n); gl_FragColor = vec4(mix(vec3(.05, .34, .38), vec3(.86, .9, .9), clamp(pi + br, 0., 1.)), max(pl * .62, clamp(pi * .8 + br, 0., .92))); }',
  }));
  m.position.y = 0.025; m.renderOrder = 1; m.raycast = () => {}; return m;
}

const PALMA = (() => {
  const pien = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(0.06, 0.5, 0), new THREE.Vector3(0.26, 1, 0)), 8, 0.035, 6), li = new THREE.PlaneGeometry(0.17, 0.72, 2, 6).translate(0, 0.36, 0), p = li.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.72, x = p.getX(i) * Math.sin(Math.min(1, y * 1.05 + 0.08) * Math.PI) ** 0.6; p.setXYZ(i, x, 0.1 * Math.sin(y * 2.2) * 1.6 - y * y * 0.34 - Math.abs(x) * 0.5, y * 0.62); } li.computeVertexNormals();
  return { pien, li, mp: new THREE.MeshStandardMaterial({ color: 0x8a6a48, roughness: 0.95 }), ml: new THREE.MeshStandardMaterial({ color: 0x5c9a45, roughness: 0.8, side: THREE.DoubleSide }), skala: new THREE.DodecahedronGeometry(0.2, 0), ms: new THREE.MeshStandardMaterial({ color: 0x8a8296, roughness: 0.95, flatShading: true }) };
})();
function palma(los: () => number): THREE.Group {
  const g = new THREE.Group(), t = new THREE.Mesh(PALMA.pien, PALMA.mp); t.castShadow = true; g.add(t); const n = 7, f = los() * 6;
  for (let i = 0; i < n; i++) { const l = new THREE.Mesh(PALMA.li, PALMA.ml); l.position.set(0.26, 1, 0); l.rotation.y = f + (i / n) * Math.PI * 2; l.castShadow = true; g.add(l); }
  g.rotation.y = los() * Math.PI * 2; return g;
}

export function utworzWyspy(scena: THREE.Scene, bok: number, ile: number, ziarno = 7, nazwy?: Record<TypWyspy, string[]>): Wyspy {
  const grupa = new THREE.Group();
  grupa.name = 'wyspy';
  scena.add(grupa);

  const los = losowanie(ziarno);
  const lista: Wyspa[] = [];
  const kraniec = bok / 2 - 8;
  for (let i = 0; i < ile; i++) {
    for (let proba = 0; proba < 40; proba++) {
      const x = (los() * 2 - 1) * kraniec;
      const z = (los() * 2 - 1) * kraniec;
      const promien = 2.5 + los() * 2.5;
      if (Math.hypot(x, z) < 12) continue;   // ⚓ port startowy zostaje pusty — gracz ma gdzie ruszyć
      if (lista.some((w) => Math.hypot(w.x - x, w.z - z) < w.promien + promien + 6)) continue;
      lista.push({ x, z, promien, ziarno: Math.floor(los() * 1e9), odkryta: false, obiekt: null, typ: 'handlowa', nazwa: '', znak: null });
      break;
    }
  }
  // ⚠️ Typy PO ułożeniu wysp i z osobnego ziarna: położenie archipelagu zostaje co do kafelka takie, jak w starych zapisach.
  for (const [i, t] of przydzielTypy(lista.length, ziarno, nazwy).entries()) Object.assign(lista[i], t);
  let budynki: Budynki | undefined, baza: number | null = null;

  let odslonietych = 0;
  const wynurzajace: { w: Wyspa; postep: number }[] = [];

  const zbuduj = (w: Wyspa) => {
    const g = new THREE.Group();
    g.position.set(w.x, 0, w.z);
    const los2 = losowanie(w.ziarno);
    const teren = ksztaltWyspy(w.promien, los2);
    g.add(teren.mesh);
    const woda = przyboj(w.promien); woda.position.set(w.x, 0.025, w.z); grupa.add(woda);   // przybój zostaje na wodzie, gdy wyspa się wynurza
    const postaw = (o: THREE.Object3D, kat: number, r: number, wDol = 0.02) => { const x = Math.cos(kat) * r, z = Math.sin(kat) * r; o.position.set(x, teren.wysokosc(x, z) - wDol, z); g.add(o); };
    // obsada: 3–6 rekwizytów Tetherii; Targ stoi na palach przy wodzie, reszta na suchym lądzie
    const ile = 3 + Math.floor(los2() * 4), kat0 = los2() * Math.PI * 2;
    for (let i = 0; i < ile; i++) {
      const sciezka = REKWIZYTY[Math.floor(los2() * REKWIZYTY.length)], targ = sciezka.includes('targ');
      const kat = kat0 + (i / ile) * Math.PI * 2 + (los2() - 0.5) * 0.5, r = targ ? teren.brzeg(kat) * 0.96 : w.promien * (0.26 + los2() * 0.4), skala = 0.8 + los2() * 0.6, obrot = targ ? -kat : los2() * Math.PI * 2;
      void rekwizyt(sciezka).then((o) => {
        if (!o) return;
        o.rotation.y = obrot;
        o.scale.multiplyScalar(targ ? 1.15 : sciezka.includes('trawa') ? skala * 0.55 : skala);
        postaw(o, kat, r, targ ? 0.15 : 0.02);
      });
    }
    for (let i = 0, n = 3 + Math.floor(w.promien); i < n; i++) { const p = palma(los2), kat = los2() * Math.PI * 2; p.scale.setScalar(0.75 + los2() * 0.6); postaw(p, kat, teren.brzeg(kat) * (0.68 + los2() * 0.16)); }
    for (let i = 0; i < 7; i++) { const k = new THREE.Mesh(PALMA.skala, PALMA.ms), kat = los2() * Math.PI * 2; k.scale.set(0.6 + los2() * 1.2, 0.5 + los2() * 0.9, 0.6 + los2()); k.rotation.set(los2() * 3, los2() * 3, 0); k.castShadow = k.receiveShadow = true; postaw(k, kat, teren.brzeg(kat) * (0.84 + los2() * 0.22)); }
    let szczyt = 0; for (let i = 0; i < 60; i++) { const a = i * 2.4, r = (i / 60) * w.promien; szczyt = Math.max(szczyt, teren.wysokosc(Math.cos(a) * r, Math.sin(a) * r)); }
    w.znak = znakWyspy(w.typ, w.promien, teren.wysokosc, szczyt); w.znak.ustawBaze(lista.indexOf(w) === baza, budynki); g.add(w.znak.grupa);
    g.position.y = -w.promien;   // wynurzanie zaczyna się pod wodą
    grupa.add(g);
    w.obiekt = g;
    wynurzajace.push({ w, postep: 0 });
  };

  return {
    grupa,
    lista,
    ileOdslonietych: () => odslonietych,
    najblizsza(x, z) {
      let naj: Wyspa | null = null;
      let d = Infinity;
      for (const w of lista) {
        const t = Math.hypot(w.x - x, w.z - z);
        if (t < d) { d = t; naj = w; }
      }
      return naj;
    },
    ustawBaze(nr, b) { baza = nr; budynki = b; for (const [i, w] of lista.entries()) w.znak?.ustawBaze(i === nr, b); },
    odsloń(odkryty) {
      let nowe = 0;
      for (const w of lista) {
        if (w.odkryta || !odkryty(w.x, w.z)) continue;
        w.odkryta = true;
        odslonietych += 1;
        nowe += 1;
        zbuduj(w);
      }
      return nowe;
    },
    krok(dt) {
      for (const w of lista) w.znak?.krok();
      for (let i = wynurzajace.length - 1; i >= 0; i--) {
        const w = wynurzajace[i];
        w.postep = Math.min(1, w.postep + dt / 1.2);
        // łagodne wynurzenie zamiast wyskoku — wyspa ma się wyłonić, nie pojawić
        const t = 1 - (1 - w.postep) * (1 - w.postep);
        w.w.obiekt!.position.y = -w.w.promien * (1 - t);   // brzeg pieni się od pierwszej chwili
        if (w.postep >= 1) wynurzajace.splice(i, 1);
      }
    },
  };
}
