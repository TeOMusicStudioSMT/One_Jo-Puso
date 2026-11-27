/**
 * ⛵ Statek Latarni — kadłub, maszt, żagiel i światło na szczycie.
 *
 * ⚠️ TEN STATEK PŁYNIE, NIE PRZESKAKUJE. Plansza jest kafelkowa, ale ruch nie: prędkość narasta
 * i wytraca się sama (bezwładność), a ster ma ograniczoną szybkość skrętu. Żaglowiec ma się czuć
 * jak ciężar na wodzie — inaczej cała kafelkowa plansza zmieni się w szachownicę.
 *
 * Dwie drogi sterowania działają naraz: klik myszą ustawia CEL (statek sam do niego dopływa),
 * a WSAD przejmuje ster ręcznie. To, co człowiek naciśnie, zawsze wygrywa z celem — dlatego
 * `main.ts` kasuje cel przy pierwszym dotknięciu klawisza.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const PRZYSPIESZENIE = 1.8;      // j/s² — jak szybko żagiel łapie wiatr
const OPOR = 0.6;                // j/s² — ile wody zabiera prędkości, gdy nikt nie napiera
const MAKS_PREDKOSC = 6;         // j/s
const MAKS_SKRET = 1.2;          // rad/s
const BLISKO_CELU = 1;           // j — tu uznajemy, że dopłynęliśmy

export interface Statek {
  obiekt: THREE.Group;
  krok(dt: number, klawisze: Record<string, boolean>, cel: THREE.Vector3 | null): void;
  pozycja(): THREE.Vector3;
  predkosc(): number;
  /** Zatrzymuje kadlub po uderzeniu w ląd. `odbicie` odpycha go z powrotem na wodę. */
  zatrzymaj(odbicie?: number): void;
}

export function utworzStatek(scena: THREE.Scene): Statek {
  const grupa = new THREE.Group();
  grupa.name = 'statek';

  const kadlub = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.5, 3),
    new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 0.8 }),
  );
  kadlub.position.y = 0.25;
  grupa.add(kadlub);

  const maszt = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 2.2, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x3f2d1c, roughness: 0.9 }),
  );
  maszt.position.y = 1.6;
  grupa.add(maszt);

  const zagiel = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 1.4),
    new THREE.MeshStandardMaterial({ color: 0xf3e8d2, roughness: 1, side: THREE.DoubleSide }),
  );
  zagiel.position.set(0, 1.9, 0.1);
  grupa.add(zagiel);

  // 🔦 latarnia na szczycie — sygnatura tej załogi; światło widać na wodzie, nie tylko na plakacie
  const latarnia = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xffe9b0, emissive: 0xffc24d, emissiveIntensity: 1.4 }),
  );
  latarnia.position.y = 2.8;
  grupa.add(latarnia);
  const swiatlo = new THREE.PointLight(0xffc24d, 2.2, 18, 2);
  swiatlo.position.y = 2.8;
  grupa.add(swiatlo);

  // 🗿 Prawdziwy kadłub z Katedry (FLUX → TRELLIS, 8000 ścian). Klocki z Box/Plane ZOSTAJĄ jako zapas:
  // gdy pliku nie ma albo się nie wczyta, gra dalej pływa czymś widocznym, zamiast pokazać puste morze.
  const klocki = [kadlub, maszt, zagiel];
  new GLTFLoader().load(
    'assety/statek-latarni.glb',
    (glb) => {
      const bryla = glb.scene;
      // bryła z TRELLIS ma własną skalę i środek — sprowadzamy ją do długości kadłuba (3 jednostki)
      const pudlo = new THREE.Box3().setFromObject(bryla);
      const rozmiar = pudlo.getSize(new THREE.Vector3());
      const skalaBryly = 3 / Math.max(rozmiar.x, rozmiar.y, rozmiar.z);
      bryla.scale.setScalar(skalaBryly);
      const srodek = pudlo.getCenter(new THREE.Vector3()).multiplyScalar(skalaBryly);
      bryla.position.set(-srodek.x, -pudlo.min.y * skalaBryly, -srodek.z);
      grupa.add(bryla);
      for (const k of klocki) k.visible = false;
    },
    undefined,
    () => { /* bryły nie ma — zostają klocki; nie udajemy, że statek się wczytał */ },
  );

  scena.add(grupa);

  let predkosc = 0;
  let czas = 0;

  /** Najkrótsza droga kątowa — bez tego statek skręcałby „dookoła świata" przy przejściu przez ±π. */
  const roznicaKata = (a: number, b: number) => {
    let d = (a - b) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  };

  return {
    obiekt: grupa,
    pozycja: () => grupa.position,
    predkosc: () => predkosc,
    zatrzymaj(odbicie = 0) {
      // ⚠️ Statek NIE WPŁYWA NA LĄD. Zmierzone na ekranie: bez tego kadłub wjeżdżał w środek wyspy
      // i stawał w trawie. Uderzenie zabiera prędkość i cofa dziób o kawałek — bez obrażeń,
      // bo w tej grze nic się nie rozbija; po prostu dalej nie da się płynąć.
      predkosc = 0;
      if (odbicie > 0) {
        grupa.position.x += Math.sin(grupa.rotation.y) * odbicie;
        grupa.position.z += Math.cos(grupa.rotation.y) * odbicie;
      }
    },
    krok(dt, klawisze, cel) {
      czas += dt;
      const naprzod = !!(klawisze['w'] || klawisze['arrowup']);
      const wstecz = !!(klawisze['s'] || klawisze['arrowdown']);
      const wLewo = !!(klawisze['a'] || klawisze['arrowleft']);
      const wPrawo = !!(klawisze['d'] || klawisze['arrowright']);

      let napiera = false;
      if (naprzod) { predkosc += PRZYSPIESZENIE * dt; napiera = true; }
      if (wstecz) { predkosc -= PRZYSPIESZENIE * dt; napiera = true; }
      if (wLewo) grupa.rotation.y += MAKS_SKRET * dt;
      if (wPrawo) grupa.rotation.y -= MAKS_SKRET * dt;

      // 🎯 autopilot do klikniętego celu — tylko gdy człowiek nie trzyma steru
      if (cel && !naprzod && !wstecz && !wLewo && !wPrawo) {
        const doCelu = new THREE.Vector3().subVectors(cel, grupa.position);
        const dystans = Math.hypot(doCelu.x, doCelu.z);
        if (dystans > BLISKO_CELU) {
          // dziób patrzy w -z (od kamery w głąb ekranu), więc cel liczymy w tej samej osi
          const chciany = Math.atan2(-doCelu.x, -doCelu.z);
          const roznica = roznicaKata(chciany, grupa.rotation.y);
          grupa.rotation.y += Math.sign(roznica) * Math.min(Math.abs(roznica), MAKS_SKRET * dt);
          // ⚓ DROGA HAMOWANIA. Sam opór wytraca 6 j/s dopiero po ~30 jednostkach — statek mijał wyspę
          // i dryfował na kraniec mapy. Żaglowiec zwija żagiel PRZED brzegiem, nie na brzegu.
          const drogaHamowania = (predkosc * predkosc) / (2 * OPOR);
          if (dystans < drogaHamowania) { predkosc -= PRZYSPIESZENIE * dt; napiera = true; }
          // pełny żagiel dopiero, gdy dziób patrzy mniej więcej tam, gdzie płyniemy
          else if (Math.abs(roznica) < 0.9) { predkosc += PRZYSPIESZENIE * dt; napiera = true; }
        }
      }

      if (!napiera) {
        const ubytek = OPOR * dt;
        predkosc = Math.abs(predkosc) <= ubytek ? 0 : predkosc - Math.sign(predkosc) * ubytek;
      }
      predkosc = Math.max(-MAKS_PREDKOSC / 2, Math.min(MAKS_PREDKOSC, predkosc));

      // ⚠️ DZIÓB PATRZY W -Z. Kamera wisi po stronie +z, więc ruch w +z cofałby statek w jej stronę
      // i „naprzód" wyglądałoby jak wstecz. Zmierzone w przeglądarce, zanim ktokolwiek to zobaczył.
      grupa.position.x -= Math.sin(grupa.rotation.y) * predkosc * dt;
      grupa.position.z -= Math.cos(grupa.rotation.y) * predkosc * dt;

      // kołysanie rośnie z prędkością — stojący statek stoi spokojnie
      const si = Math.min(1, Math.abs(predkosc) / MAKS_PREDKOSC);
      grupa.rotation.z = Math.sin(czas * 2.1) * 0.05 * (0.3 + si);
      grupa.position.y = Math.sin(czas * 1.4) * 0.04 * (0.3 + si);
      latarnia.material.emissiveIntensity = 1.2 + 0.3 * Math.sin(czas * 3);
    },
  };
}
