/**
 * 🏴 Obce załogi — po to, żeby Owoc miał kogo rozbroić.
 *
 * W MVP nie walczą i nie ścigają: krążą po swoich wodach i reagują na bliskość naszego statku
 * napięciem (czerwieni się światło na maszcie). Rozbrojona załoga gaśnie do spokojnego błękitu
 * i przestaje reagować — zostaje na morzu jako ktoś, kogo można po prostu minąć.
 *
 * ⚠️ NIE MA TU SYSTEMU WALKI I NIE UDAJEMY, ŻE JEST. Napięcie to kolor i nic więcej.
 * Walka, handel i rozmowa to osobne kroki — jeśli w ogóle mają powstać.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { plama, poswiata } from '../oprawa/wspolne.ts';
import { zbudujLodz, type Lodz } from '../statek/lodz.ts';
import { utworzKilwater } from '../statek/kilwater.ts';

export interface ObcaZaloga {
  id: string;
  pozycja: THREE.Vector3;
  rozbrojona: boolean;
  obiekt: THREE.Group;
}

export interface ObceZalogi {
  lista: ObcaZaloga[];
  /** `stoi` = załoga, z którą właśnie siedzimy przy stole: rzuca kotwicę i nie odpływa w pół rozdania. */
  krok(dt: number, nasz: THREE.Vector3, stoi?: string | null): void;
  ileRozbrojonych(): number;
  ileBlisko(nasz: THREE.Vector3, zasieg: number): number;
}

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

export function utworzObceZalogi(scena: THREE.Scene, bok: number, ile: number, ziarno = 11): ObceZalogi {
  const los = losowanie(ziarno);
  const lista: ObcaZaloga[] = [];
  const kraniec = bok / 2 - 10;
  const lodzie: { lodz: Lodz; lampa: THREE.Mesh; blask: THREE.Sprite; krag: THREE.Mesh; droga: number }[] = [], kilwater = utworzKilwater(scena, 120), barwa = new THREE.Color();

  for (let i = 0; i < ile; i++) {
    const g = new THREE.Group();
    // 🏴 Łatane płótna i ciemne drewno; co trzecia załoga pływa Rdzawym Młynem (bryła z Katedry, łódź zostaje zapasem)
    const lodz = zbudujLodz({ dlugosc: 2.5, drewno: [0x5f4436, 0x4a4a58, 0x6d4a34][i % 3], plotno: ['#b9a48c', '#8f8aa0', '#a8867c'][i % 3], znak: 'laty', proporzec: [0x6a3f8a, 0x2f6d74, 0x8a5a2a][i % 3] });
    g.add(lodz.g);
    if (i % 3 === 2) new GLTFLoader().load('assety/rdzawy-mlyn.glb', (glb) => {
      const b = glb.scene, r = new THREE.Box3().setFromObject(b).getSize(new THREE.Vector3()), sk = 3 / Math.max(r.x, r.z); if (r.x > r.z) b.rotation.y = -Math.PI / 2; b.scale.setScalar(sk); b.updateMatrixWorld(true);
      const p = new THREE.Box3().setFromObject(b), c = p.getCenter(new THREE.Vector3()); b.position.set(-c.x, -p.min.y - 0.12, -c.z); b.traverse((o) => { o.castShadow = o.receiveShadow = true; }); g.add(b); lodz.g.visible = false;
    }, undefined, () => { /* bryły nie ma — zostaje łódź z desek */ });
    const lampa = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); lampa.position.set(0, 2.75, -0.25); g.add(lampa);
    const blask = poswiata(0xffffff, 1.35, 0.7); blask.position.copy(lampa.position); g.add(blask);
    // krąg napięcia na wodzie: czerwieniejący, gdy podpływamy; po rozbrojeniu spokojny turkus
    const krag = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: plama(), transparent: true, opacity: 0.2, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); krag.position.y = 0.05; krag.renderOrder = 6; krag.raycast = () => {}; g.add(krag);
    lodzie.push({ lodz, lampa, blask, krag, droga: 0 });

    const x = (los() * 2 - 1) * kraniec;
    const z = (los() * 2 - 1) * kraniec;
    g.position.set(x, 0, z);
    g.rotation.y = los() * Math.PI * 2;
    scena.add(g);
    lista.push({ id: `obca-${i + 1}`, pozycja: g.position, rozbrojona: false, obiekt: g });
  }

  let czas = 0;
  return {
    lista,
    ileRozbrojonych: () => lista.filter((z) => z.rozbrojona).length,
    ileBlisko: (nasz, zasieg) => lista.filter((z) => !z.rozbrojona && z.pozycja.distanceTo(nasz) <= zasieg).length,
    krok(dt, nasz, stoi = null) {
      czas += dt;
      for (const [i, z] of lista.entries()) {
        // krążenie po własnych wodach — wolno, leniwie, każda w swoim rytmie
        const l = lodzie[i];
        if (z.id !== stoi) {
          z.obiekt.rotation.y += (0.12 + i * 0.013) * dt;
          z.pozycja.x += Math.sin(z.obiekt.rotation.y) * -0.9 * dt;
          z.pozycja.z += Math.cos(z.obiekt.rotation.y) * -0.9 * dt;
          l.droga += 0.9 * dt;
          if (l.droga > 0.5) { l.droga = 0; kilwater.dodaj(z.pozycja.x + Math.sin(z.obiekt.rotation.y) * 1.3, z.pozycja.z + Math.cos(z.obiekt.rotation.y) * 1.3, 0.75, 3); }
        }
        z.obiekt.position.y = Math.sin(czas * 1.3 + i) * 0.05;
        z.obiekt.rotation.z = Math.sin(czas * 1.1 + i * 2) * 0.05; z.obiekt.rotation.x = Math.sin(czas * 0.8 + i) * 0.03;
        // ⚠️ Krąg leży na wodzie, choć łódź się przechyla: pochylony wpadał połową pod taflę i na mgle zostawała ostra kreska
        l.krag.quaternion.copy(z.obiekt.quaternion).invert(); l.krag.position.y = 0.09 - z.obiekt.position.y;
        l.lodz.krok(czas + i * 3, z.id === stoi ? 0.3 : 0.7);

        // 🕊️ żywa cisza to spokojny turkus bez pulsowania; obca załoga bursztynowieje i czerwieni się, im bliżej jesteśmy
        const blisko = Math.max(0, 1 - z.pozycja.distanceTo(nasz) / 18), puls = 0.6 + 0.4 * Math.sin(czas * 6);
        if (z.rozbrojona) barwa.setRGB(0.25, 0.85, 0.78); else barwa.setRGB(1, 0.62 - 0.45 * blisko, 0.32 - 0.2 * blisko);
        (l.lampa.material as THREE.MeshBasicMaterial).color.copy(barwa).lerp(new THREE.Color(1, 1, 1), 0.35).multiplyScalar(2.6);
        l.blask.material.color.copy(barwa); l.blask.material.opacity = z.rozbrojona ? 0.55 : 0.45 + 0.5 * blisko * puls;
        const k = l.krag.material as THREE.MeshBasicMaterial; k.color.copy(barwa); k.opacity = z.rozbrojona ? 0.16 : 0.1 + 0.34 * blisko * puls;
      }
    },
  };
}
