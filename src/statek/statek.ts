/**
 * ⛵ Kadłub pod stopami gracza — od małej łodzi po Statek Latarni.
 *
 * ⚠️ TEN STATEK PŁYNIE, NIE PRZESKAKUJE. Plansza jest kafelkowa, ale ruch nie: prędkość narasta
 * i wytraca się sama (bezwładność), a ster ma ograniczoną szybkość skrętu. Żaglowiec ma się czuć
 * jak ciężar na wodzie — inaczej cała kafelkowa plansza zmieni się w szachownicę.
 *
 * ⚠️ STATEK NIE MA WŁASNYCH LICZB POZA BAZOWYMI. Kadłub, długość i latarnia biorą się z KARTY
 * rodzaju `statek`, a prędkość to BAZA + suma kart na pokładzie (`bonusPredkosci` czytany na
 * bieżąco, nie raz przy starcie). Dzięki temu wymiana karty zmienia statek, a nie kod.
 *
 * Dwie drogi sterowania działają naraz: klik myszą ustawia CEL (statek sam do niego dopływa),
 * a WSAD przejmuje ster ręcznie. To, co człowiek naciśnie, zawsze wygrywa z celem — dlatego
 * `main.ts` kasuje cel przy pierwszym dotknięciu klawisza.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const PRZYSPIESZENIE = 1.8;      // j/s² — jak szybko żagiel łapie wiatr
const OPOR = 0.6;                // j/s² — ile wody zabiera prędkości, gdy nikt nie napiera
// 🚣 BAZA MAŁEJ ŁODZI. Statek Latarni miał 6 — gracz, który zaczyna sam, ma zaczynać wolniej,
// a karty mają tę różnicę nadrabiać. Inaczej zdobycie lepszego kadłuba nic nie znaczy.
const MAKS_PREDKOSC_BAZA = 4;    // j/s
const MIN_MAKS_PREDKOSC = 1.5;   // j/s — nawet z karami łódź musi dać się doprowadzić do brzegu
const MAKS_SKRET = 1.2;          // rad/s
const BLISKO_CELU = 1;           // j — tu uznajemy, że dopłynęliśmy

export interface OpcjeStatku {
  /** Długość kadłuba w jednostkach świata (mała łódź 1,8; Statek Latarni 3). */
  dlugosc?: number;
  /** Nazwa pliku bryły w `assety/`. Brak = klocki; mała łódź nie ma własnej bryły i nie udaje, że ma. */
  bryla?: string | null;
  latarnia?: boolean;
}

export interface Statek {
  obiekt: THREE.Group;
  krok(dt: number, klawisze: Record<string, boolean>, cel: THREE.Vector3 | null): void;
  pozycja(): THREE.Vector3;
  predkosc(): number;
  /** Maksymalna prędkość TERAZ: baza + karty. */
  maks(): number;
  /** Wymienia kadłub bez ruszania pozycji i kursu — karta `statek` zeszła z pokładu albo weszła nowa. */
  przebuduj(o: OpcjeStatku): void;
  /** Zatrzymuje kadlub po uderzeniu w ląd. `odbicie` odpycha go z powrotem na wodę. */
  zatrzymaj(odbicie?: number): void;
}

export function utworzStatek(
  scena: THREE.Scene,
  opcje: OpcjeStatku = {},
  bonusPredkosci: () => number = () => 0,
): Statek {
  const grupa = new THREE.Group();
  grupa.name = 'statek';
  // kadłub mieszka w osobnej grupie, żeby wymiana karty statku nie ruszała pozycji ani kursu
  const kadlubGrupa = new THREE.Group();
  grupa.add(kadlubGrupa);
  scena.add(grupa);

  let latarnia: THREE.Mesh | null = null;
  let wczytanie = 0;   // numer bieżącej budowy — bryła, która doszła po wymianie karty, nie wskakuje na nowy kadłub

  function zbuduj(o: OpcjeStatku) {
    const dlugosc = Math.max(1, Math.min(8, o.dlugosc ?? 1.8));
    const s = dlugosc / 3;   // proporcje Statku Latarni; mniejsza łódź to ten sam kształt w skali
    const moja = ++wczytanie;
    kadlubGrupa.clear();
    latarnia = null;

    const kadlub = new THREE.Mesh(
      new THREE.BoxGeometry(1.6 * s, 0.5 * s, dlugosc),
      new THREE.MeshStandardMaterial({ color: 0x6b4a2f, roughness: 0.8 }),
    );
    kadlub.position.y = 0.25 * s;
    kadlubGrupa.add(kadlub);

    const maszt = new THREE.Mesh(
      new THREE.BoxGeometry(0.12 * s, 2.2 * s, 0.12 * s),
      new THREE.MeshStandardMaterial({ color: 0x3f2d1c, roughness: 0.9 }),
    );
    maszt.position.y = 1.6 * s;
    kadlubGrupa.add(maszt);

    const zagiel = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2 * s, 1.4 * s),
      new THREE.MeshStandardMaterial({ color: 0xf3e8d2, roughness: 1, side: THREE.DoubleSide }),
    );
    zagiel.position.set(0, 1.9 * s, 0.1 * s);
    kadlubGrupa.add(zagiel);

    // 🔦 Latarnia to ZNAK, nie ozdoba: ma ją statek Rady 7, a nie łódź, którą gracz wypływa pierwszego ranka.
    if (o.latarnia) {
      const lampa = new THREE.Mesh(
        new THREE.SphereGeometry(0.16 * s, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xffe9b0, emissive: 0xffc24d, emissiveIntensity: 1.4 }),
      );
      lampa.position.y = 2.8 * s;
      kadlubGrupa.add(lampa);
      const swiatlo = new THREE.PointLight(0xffc24d, 2.2, 18, 2);
      swiatlo.position.y = 2.8 * s;
      kadlubGrupa.add(swiatlo);
      latarnia = lampa;
    }

    // 🗿 Prawdziwa bryła z Katedry (FLUX → TRELLIS). Klocki z Box/Plane ZOSTAJĄ jako zapas:
    // gdy pliku nie ma albo się nie wczyta, gra dalej pływa czymś widocznym, zamiast pokazać puste morze.
    if (!o.bryla) return;
    const klocki = [kadlub, maszt, zagiel];
    new GLTFLoader().load(
      `assety/${o.bryla}`,
      (glb) => {
        if (moja !== wczytanie) return;   // w międzyczasie gracz wymienił kartę statku
        const bryla = glb.scene;
        // bryła z TRELLIS ma własną skalę i środek — sprowadzamy ją do długości kadłuba
        const pudlo = new THREE.Box3().setFromObject(bryla);
        const rozmiar = pudlo.getSize(new THREE.Vector3());
        const skalaBryly = dlugosc / Math.max(rozmiar.x, rozmiar.y, rozmiar.z);
        bryla.scale.setScalar(skalaBryly);
        const srodek = pudlo.getCenter(new THREE.Vector3()).multiplyScalar(skalaBryly);
        bryla.position.set(-srodek.x, -pudlo.min.y * skalaBryly, -srodek.z);
        kadlubGrupa.add(bryla);
        for (const k of klocki) k.visible = false;
      },
      undefined,
      () => { /* bryły nie ma — zostają klocki; nie udajemy, że statek się wczytał */ },
    );
  }

  zbuduj(opcje);

  let predkosc = 0;
  let czas = 0;

  const maks = () => Math.max(MIN_MAKS_PREDKOSC, MAKS_PREDKOSC_BAZA + bonusPredkosci());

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
    maks,
    przebuduj(o) { zbuduj(o); },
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
          // ⚓ DROGA HAMOWANIA. Sam opór wytraca prędkość dopiero po kilkudziesięciu jednostkach —
          // statek mijał wyspę i dryfował na kraniec mapy. Żaglowiec zwija żagiel PRZED brzegiem.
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
      const m = maks();
      predkosc = Math.max(-m / 2, Math.min(m, predkosc));

      // ⚠️ DZIÓB PATRZY W -Z. Kamera wisi po stronie +z, więc ruch w +z cofałby statek w jej stronę
      // i „naprzód" wyglądałoby jak wstecz. Zmierzone w przeglądarce, zanim ktokolwiek to zobaczył.
      grupa.position.x -= Math.sin(grupa.rotation.y) * predkosc * dt;
      grupa.position.z -= Math.cos(grupa.rotation.y) * predkosc * dt;

      // kołysanie rośnie z prędkością — stojący statek stoi spokojnie
      const si = Math.min(1, Math.abs(predkosc) / m);
      grupa.rotation.z = Math.sin(czas * 2.1) * 0.05 * (0.3 + si);
      grupa.position.y = Math.sin(czas * 1.4) * 0.04 * (0.3 + si);
      if (latarnia) (latarnia.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.2 + 0.3 * Math.sin(czas * 3);
    },
  };
}
