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

export interface ObcaZaloga {
  id: string;
  pozycja: THREE.Vector3;
  rozbrojona: boolean;
  obiekt: THREE.Group;
}

export interface ObceZalogi {
  lista: ObcaZaloga[];
  krok(dt: number, nasz: THREE.Vector3): void;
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

  for (let i = 0; i < ile; i++) {
    const g = new THREE.Group();
    const kadlub = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.45, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x4a3326, roughness: 0.9 }),
    );
    kadlub.position.y = 0.22;
    g.add(kadlub);
    const zagiel = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1.2),
      new THREE.MeshStandardMaterial({ color: 0xcfc3ad, roughness: 1, side: THREE.DoubleSide }),
    );
    zagiel.position.set(0, 1.2, 0);
    g.add(zagiel);
    const lampa = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x3366aa, emissiveIntensity: 1 }),
    );
    lampa.position.y = 1.9;
    g.add(lampa);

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
    krok(dt, nasz) {
      czas += dt;
      for (const [i, z] of lista.entries()) {
        // krążenie po własnych wodach — wolno, leniwie, każda w swoim rytmie
        z.obiekt.rotation.y += (0.12 + i * 0.013) * dt;
        z.pozycja.x += Math.sin(z.obiekt.rotation.y) * -0.9 * dt;
        z.pozycja.z += Math.cos(z.obiekt.rotation.y) * -0.9 * dt;
        z.obiekt.position.y = Math.sin(czas * 1.3 + i) * 0.05;

        const lampa = z.obiekt.children[2] as THREE.Mesh;
        const mat = lampa.material as THREE.MeshStandardMaterial;
        if (z.rozbrojona) {
          // 🕊️ żywa cisza — spokojny błękit, bez pulsowania
          mat.emissive.setHex(0x4fd1c5);
          mat.emissiveIntensity = 0.8;
        } else {
          const blisko = Math.max(0, 1 - z.pozycja.distanceTo(nasz) / 18);
          mat.emissive.setRGB(0.2 + 0.8 * blisko, 0.4 * (1 - blisko), 0.67 * (1 - blisko));
          mat.emissiveIntensity = 0.8 + 1.6 * blisko * (0.6 + 0.4 * Math.sin(czas * 6));
        }
      }
    },
  };
}
