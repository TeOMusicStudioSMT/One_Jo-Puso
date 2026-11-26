/**
 * 🌊 Morze One Jo-Puso — tafla, po której wszystko się dzieje.
 *
 * Jedna wielka płaszczyzna, nie siatka trójkątów: fala jest UDAWANA kolorem i połyskiem,
 * bo na 2.5D z góry i tak nie widać geometrii fali, a każdy wierzchołek kosztowałby klatki.
 * Prawdziwa fala wejdzie dopiero wtedy, gdy kamera zejdzie niżej.
 */
import * as THREE from 'three';

/** Bok tafli w jednostkach świata. Kafelek ma 1 — to jest 400 na 400 kafelków. */
export const BOK_MORZA = 400;

export interface Morze {
  tafla: THREE.Mesh;
  krok(dt: number): void;
}

export function utworzMorze(scena: THREE.Scene): Morze {
  const material = new THREE.MeshStandardMaterial({
    color: 0x0b2a4a,
    roughness: 0.35,
    metalness: 0.1,
    emissive: new THREE.Color(0x05131f),
  });
  const tafla = new THREE.Mesh(new THREE.PlaneGeometry(BOK_MORZA, BOK_MORZA), material);
  tafla.rotation.x = -Math.PI / 2;
  tafla.name = 'morze';
  scena.add(tafla);

  let czas = 0;
  return {
    tafla,
    krok(dt: number) {
      czas += dt;
      // dwa sinusy o różnych okresach — oddech wody nie wpada w regularny rytm
      const oddech = 0.5 + 0.5 * Math.sin(czas * 0.6);
      const drugi = 0.5 + 0.5 * Math.sin(czas * 0.23 + 1.7);
      material.emissive.setRGB(0.02 + 0.03 * oddech, 0.07 + 0.05 * drugi, 0.12 + 0.06 * oddech);
      material.roughness = 0.3 + 0.1 * drugi;
    },
  };
}
