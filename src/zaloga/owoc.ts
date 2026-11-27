/**
 * 🍑 Aksamitne Wspomnienie (Kioku Kioku no Mi — Velvet Dawn).
 *
 * ⚠️ TO NIE JEST PRZYCISK „WYGRAJ". Owoc nie zadaje obrażeń, nie niszczy i nie zatapia.
 * Rozbraja: obca załoga przestaje być starciem i zostaje na morzu jako ktoś, z kim można
 * po prostu płynąć obok. Suweren 2026-11-26, ze słów Rady 7: „owoc, który nie służy do
 * wygrywania bitew, tylko do tego, żeby bitwy w ogóle przestawały istnieć".
 *
 * Dlatego ma dwa ograniczenia, których NIE WOLNO zdjąć bez decyzji Suwerena:
 *  1. odnowienie — nie da się go trzymać wciśniętego,
 *  2. jedna załoga = jedno rozbrojenie; drugi raz na tę samą nic nie da.
 * Bez nich zamieniłby się dokładnie w to, czym nie jest.
 *
 * Wygląd fali wprost z karty owocu: głęboki indygo i złoto, miękko, bez wybuchu.
 */
import * as THREE from 'three';

const ZASIEG_BAZOWY = 14;
const CZAS_FALI = 1.6;

export interface Owoc {
  /** Próbuje rozbroić wszystko w zasięgu. Zwraca liczbę załóg, które właśnie przestały być starciem. */
  uzyj(srodek: THREE.Vector3, zaloga: { id: string; pozycja: THREE.Vector3; rozbrojona: boolean }[], zasieg?: number): number;
  /** Zasięg bazowy owocu — karty dokładają do niego swoje `zasiegOwocu`. */
  zasiegBazowy(): number;
  krok(dt: number): void;
  gotowy(): boolean;
  doOdnowienia(): number;
}

export function utworzOwoc(scena: THREE.Scene, odnowienieS: number): Owoc {
  // fala: pierścień, który rośnie i gaśnie — miękko, bo to nie wybuch
  const fala = new THREE.Mesh(
    new THREE.RingGeometry(0.6, 1, 48),
    new THREE.MeshBasicMaterial({ color: 0x4b3a8f, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
  );
  fala.rotation.x = -Math.PI / 2;
  fala.position.y = 0.3;
  fala.visible = false;
  scena.add(fala);

  const blask = new THREE.PointLight(0xc8a8ff, 0, ZASIEG_BAZOWY * 1.6, 2);
  blask.position.y = 1.5;
  scena.add(blask);

  let odnowienie = 0;
  let postepFali = -1;
  // ⚠️ Fala rysuje DOKŁADNIE ten zasięg, którym właśnie zadziałał owoc — inaczej pierścień kłamie.
  let zasiegFali = ZASIEG_BAZOWY;
  const rozbrojone = new Set<string>();

  return {
    gotowy: () => odnowienie <= 0,
    doOdnowienia: () => Math.max(0, odnowienie),
    zasiegBazowy: () => ZASIEG_BAZOWY,
    uzyj(srodek, zaloga, zasieg) {
      if (odnowienie > 0) return 0;
      odnowienie = odnowienieS;
      zasiegFali = Math.max(1, zasieg ?? ZASIEG_BAZOWY);
      postepFali = 0;
      fala.position.set(srodek.x, 0.3, srodek.z);
      blask.position.set(srodek.x, 1.5, srodek.z);
      fala.visible = true;
      let ile = 0;
      for (const z of zaloga) {
        if (z.rozbrojona || rozbrojone.has(z.id)) continue;
        if (z.pozycja.distanceTo(srodek) > zasiegFali) continue;
        z.rozbrojona = true;        // starcie przestaje istnieć — załoga zostaje
        rozbrojone.add(z.id);
        ile += 1;
      }
      return ile;
    },
    krok(dt) {
      if (odnowienie > 0) odnowienie = Math.max(0, odnowienie - dt);
      if (postepFali < 0) return;
      postepFali += dt / CZAS_FALI;
      if (postepFali >= 1) {
        postepFali = -1;
        fala.visible = false;
        blask.intensity = 0;
        return;
      }
      const t = postepFali;
      const r = 0.6 + t * zasiegFali;
      fala.scale.setScalar(r);
      (fala.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - t) * (1 - t);
      (fala.material as THREE.MeshBasicMaterial).color.setRGB(0.29 + 0.5 * t, 0.23 + 0.35 * t, 0.56 + 0.2 * t);  // indygo → złoto
      blask.intensity = 3 * (1 - t);
    },
  };
}
