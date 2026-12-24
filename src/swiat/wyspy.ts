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

export interface Wyspa {
  x: number;
  z: number;
  promien: number;
  ziarno: number;
  odkryta: boolean;
  obiekt: THREE.Group | null;
}

export interface Wyspy {
  grupa: THREE.Group;
  lista: Wyspa[];
  /** Pokazuje wyspy, nad którymi mgła już opadła. Zwraca, ile wynurzyło się TERAZ. */
  odsloń(odkryty: (x: number, z: number) => boolean): number;
  krok(dt: number): void;
  ileOdslonietych(): number;
  najblizsza(x: number, z: number): Wyspa | null;
}

/** Mały, powtarzalny generator liczb — ten sam ziarno daje ten sam archipelag. */
function losowanie(ziarno: number) {
  let a = ziarno >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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
        wczytane.set(sciezka, glb.scene);
        gotowe(glb.scene.clone(true));
      },
      undefined,
      () => gotowe(null),   // brak pliku = wyspa bez tego rekwizytu, nie wyspa-widmo
    );
  });
}

/** Niska bryła wyspy: stożek rozmyty szumem, żeby żadna nie wyglądała jak druga. */
function ksztaltWyspy(promien: number, los: () => number): THREE.Mesh {
  const geo = new THREE.ConeGeometry(promien, promien * 0.55, 12, 3);
  const poz = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < poz.count; i++) {
    const szum = 0.82 + los() * 0.36;
    poz.setX(i, poz.getX(i) * szum);
    poz.setZ(i, poz.getZ(i) * szum);
    if (poz.getY(i) > 0) poz.setY(i, poz.getY(i) * (0.7 + los() * 0.6));
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x3f6b3a, roughness: 1, flatShading: true }));
  mesh.position.y = promien * 0.2;
  return mesh;
}

export function utworzWyspy(scena: THREE.Scene, bok: number, ile: number, ziarno = 7): Wyspy {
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
      lista.push({ x, z, promien, ziarno: Math.floor(los() * 1e9), odkryta: false, obiekt: null });
      break;
    }
  }

  let odslonietych = 0;
  const wynurzajace: { w: Wyspa; postep: number }[] = [];

  const zbuduj = (w: Wyspa) => {
    const g = new THREE.Group();
    g.position.set(w.x, 0, w.z);
    const los2 = losowanie(w.ziarno);
    g.add(ksztaltWyspy(w.promien, los2));
    // obsada: 3–6 rekwizytów Tetherii na brzegu i w środku
    const ile = 3 + Math.floor(los2() * 4);
    for (let i = 0; i < ile; i++) {
      const kat = los2() * Math.PI * 2;
      const r = w.promien * 0.2 + los2() * w.promien * 0.55;
      const sciezka = REKWIZYTY[Math.floor(los2() * REKWIZYTY.length)];
      const skala = 0.7 + los2() * 0.8;
      void rekwizyt(sciezka).then((o) => {
        if (!o) return;
        o.position.set(Math.cos(kat) * r, w.promien * 0.3, Math.sin(kat) * r);
        o.rotation.y = los2() * Math.PI * 2;
        o.scale.multiplyScalar(skala);
        g.add(o);
      });
    }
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
      for (let i = wynurzajace.length - 1; i >= 0; i--) {
        const w = wynurzajace[i];
        w.postep = Math.min(1, w.postep + dt / 1.2);
        // łagodne wynurzenie zamiast wyskoku — wyspa ma się wyłonić, nie pojawić
        const t = 1 - (1 - w.postep) * (1 - w.postep);
        w.w.obiekt!.position.y = -w.w.promien * (1 - t);
        if (w.postep >= 1) wynurzajace.splice(i, 1);
      }
    },
  };
}
