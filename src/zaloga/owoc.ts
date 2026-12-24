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
import { SWIAT } from '../oprawa/wspolne.ts';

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
  // Rysuje ją shader na jednym kwadracie: krawędź fali, za nią spirale indygo i złota, przed nią spokojne morze.
  const uT = { value: 0 };
  const fala = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT, uSzum: SWIAT.uSzum, uCzas: SWIAT.uCzas },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vP; uniform float uT, uCzas; uniform sampler2D uSzum; void main(){ float r = length(vP), a = atan(vP.y, vP.x), n = texture2D(uSzum, vP * .35 + uCzas * .02).r; float cz = 1. - smoothstep(0., .035, abs(r - uT + (n - .5) * .04)); float za = smoothstep(uT, uT - .55, r) * step(r, uT); za = step(r, uT) * exp(-(uT - r) * 3.2); float sp = pow(.5 + .5 * sin(a * 5. + r * 15. - uT * 16. + n * 3.), 5.); vec3 c = mix(vec3(.34, .22, .95), vec3(1., .68, .34), clamp(uT * .8 + sp * .5, 0., 1.)); float g = (1. - uT) * (1. - uT * .3); gl_FragColor = vec4(c * (cz * 1.6 + za * (.22 + sp * .75)) * g, 1.); if (r > 1.12) discard; }',
  }));
  fala.position.y = 1.55; fala.renderOrder = 8; fala.raycast = () => {};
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
      fala.position.set(srodek.x, 1.55, srodek.z);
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
      fala.scale.setScalar(zasiegFali);
      uT.value = 1 - (1 - t) * (1 - t);   // szybko rusza, miękko dochodzi do granicy zasięgu
      blask.intensity = 26 * (1 - t);
    },
  };
}
