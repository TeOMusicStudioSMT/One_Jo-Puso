/**
 * 🌊 Morze One Jo-Puso — tafla, po której wszystko się dzieje.
 *
 * Jedna wielka płaszczyzna: falę robi światło, nie geometria. Trzy przesuwające się mapy nachyleń łamią odbicie świtu,
 * a im niżej kamera, tym więcej nieba widać w wodzie. Siatka kafelków prześwituje cienką kreską — to dalej jest plansza.
 */
import * as THREE from 'three';
import { MGLA_DALI, SWIAT } from '../oprawa/wspolne.ts';
import { NIEBO_GLSL } from '../oprawa/niebo.ts';

/** Bok tafli w jednostkach świata. Kafelek ma 1 — to jest 400 na 400 kafelków. */
export const BOK_MORZA = 400;

export interface Morze {
  tafla: THREE.Mesh;
  krok(dt: number): void;
}

export function utworzMorze(scena: THREE.Scene): Morze {
  const material = new THREE.ShaderMaterial({
    fog: false,
    uniforms: { ...SWIAT, uDal: { value: MGLA_DALI } },
    vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `
      varying vec3 vP; uniform sampler2D uFale, uOdkryte; uniform float uCzas, uLampa; uniform vec3 uSlonce, uStatek, uDal; ${NIEBO_GLSL}
      void main(){
        vec2 p = vP.xz; float t = uCzas, dal = length(cameraPosition - vP);
        vec3 a = texture2D(uFale, p * .021 + t * vec2(.0065, .004)).xyz, b = texture2D(uFale, p.yx * .057 - t * vec2(.011, -.007)).xyz, c = texture2D(uFale, p * .16 + t * vec2(-.018, .021)).xyz;
        float gladko = smoothstep(120., 18., dal);
        vec2 s = (a.xy - .5) * .85 + (b.yx - .5) * .8 + (c.xy - .5) * .55 * gladko; float h = a.z * .5 + b.z * .3 + c.z * .2;
        vec3 n = normalize(vec3(-s.x * .55, 1., -s.y * .55)), v = normalize(cameraPosition - vP), r = reflect(-v, n); r.y = abs(r.y);
        float f = .03 + .97 * pow(1. - max(0., dot(n, v)), 5.);
        // głębia: granat w dolinach, szmaragd na grzbietach, trochę światła przechodzącego przez falę
        vec3 k = mix(vec3(.012, .062, .13), vec3(.03, .19, .25), smoothstep(.3, .72, h));
        k += vec3(.05, .16, .15) * pow(max(0., h - .52) * 2.6, 2.) ;
        k = mix(k, niebo(r), clamp(f * 1.25, 0., 1.));
        vec3 hv = normalize(uSlonce + v); k += vec3(1., .66, .36) * (pow(max(0., dot(n, hv)), 260.) * 2.4 + pow(max(0., dot(n, hv)), 40.) * .16);
        // światło ze statku kładzie się na fali
        vec3 l = uStatek + vec3(0., 2.2, 0.) - vP; float d = length(l); k += vec3(1., .62, .26) * uLampa * (pow(max(0., dot(n, normalize(l / d + v))), 34.) * 1.5 + .055) * smoothstep(9., .6, d);
        // grzywy i cienka kreska planszy
        k += vec3(.75, .78, .8) * smoothstep(.74, .86, h + (c.z - .5) * .22) * .4 * gladko;
        vec2 g = abs(fract(p) - .5); float kr = smoothstep(.476, .497, max(g.x, g.y)) * smoothstep(46., 14., dal); k += vec3(.5, .66, .8) * kr * .035;
        k = mix(k, uDal * .8 + niebo(vec3(-v.x, .02, -v.z)) * .25, smoothstep(60., 175., dal));
        gl_FragColor = vec4(k, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const tafla = new THREE.Mesh(new THREE.PlaneGeometry(BOK_MORZA, BOK_MORZA), material);
  tafla.rotation.x = -Math.PI / 2; tafla.name = 'morze'; tafla.renderOrder = -5;
  scena.add(tafla);
  // cienie statków i wysp na wodzie: osobna, prawie niewidzialna tafla (shader wody nie zna map cieni)
  const cien = new THREE.Mesh(new THREE.PlaneGeometry(BOK_MORZA, BOK_MORZA), new THREE.ShadowMaterial({ opacity: 0.34, color: 0x050a1e })); cien.rotation.x = -Math.PI / 2; cien.position.y = 0.012; cien.receiveShadow = true; cien.renderOrder = -4; cien.raycast = () => {}; scena.add(cien);
  return { tafla, krok(dt) { SWIAT.uCzas.value += dt; } };
}
