/**
 * ⭕ Krąg czujności na wodzie: dokąd sięga wzrok załogi i jak bardzo jest już pewna, że Cię widzi.
 * Cienka przerywana linia idzie dokładnie po promieniu, z którego liczy `czujnosc.ts`. Łuk na linii to pasek „widzi Cię”.
 */
import * as THREE from 'three';
import { SWIAT } from '../oprawa/wspolne.ts';

export interface Krag { mesh: THREE.Mesh; ustaw(o: { promien: number; miara: number; moc: number; kolor: THREE.Color; poscig: boolean }): void }
export function utworzKrag(): Krag {
  const u = { uR: { value: 8 }, uMiara: { value: 0 }, uMoc: { value: 0 }, uKolor: { value: new THREE.Color() }, uPoscig: { value: 0 }, uCzas: SWIAT.uCzas };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: u,
    vertexShader: 'varying vec2 vP; uniform float uR; void main(){ vP = position.xz * uR; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * uR, position.y, position.z * uR, 1.); }',
    fragmentShader: /* glsl */ `varying vec2 vP; uniform float uR, uMiara, uMoc, uPoscig, uCzas; uniform vec3 uKolor;
      void main(){
        float r = length(vP), a = atan(vP.x, -vP.y) / 6.28318 + .5, d = abs(r - uR), px = fwidth(r);
        float n = floor(uR * 2.6), kreska = smoothstep(.0, .06, abs(fract(a * n + uCzas * .12) - .5) - .17);
        float linia = smoothstep(.055 + px, .055, d) * mix(1. - kreska, 1., uPoscig);
        float luk = smoothstep(.13 + px, .13, d) * step(a, uMiara) * step(.001, uMiara);
        float w = r / uR, srodek = step(w, 1.) * (pow(w, 5.) * .13 + uPoscig * .05 * (.5 + .5 * sin(uCzas * 5.)));
        float al = (linia * .75 + luk + srodek) * uMoc; if (al < .003) discard; gl_FragColor = vec4(mix(uKolor, vec3(1., .96, .86), luk * .45), al);
        #include <colorspace_fragment>
      }`,
  }));
  mesh.renderOrder = 6; mesh.raycast = () => {}; mesh.frustumCulled = false; mesh.name = 'krag';
  return { mesh, ustaw(o) { u.uR.value = o.promien; u.uMiara.value = o.miara; u.uMoc.value = o.moc; u.uKolor.value.copy(o.kolor).multiply(o.kolor);   // barwy opisujemy tak, jak je widać, a shader liczy w świetle liniowym
     u.uPoscig.value = o.poscig ? 1 : 0; mesh.visible = o.moc > 0.004; } };
}
