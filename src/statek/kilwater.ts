/** 🌊 Kilwater: kłębki piany za rufą, które rosną i gasną. Jeden obiekt, 90 kwadratów, każdy pamięta tylko chwilę narodzin. */
import * as THREE from 'three';
import { SWIAT } from '../oprawa/wspolne.ts';

export function utworzKilwater(scena: THREE.Scene, ile = 90) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  const kto = new THREE.InstancedBufferAttribute(new Float32Array(ile * 4).fill(-999), 4), jak = new THREE.InstancedBufferAttribute(new Float32Array(ile * 2), 2); g.setAttribute('kto', kto); g.setAttribute('jak', jak); g.instanceCount = ile;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms: { uCzas: SWIAT.uCzas, uSzum: SWIAT.uSzum },
    vertexShader: 'attribute vec4 kto; attribute vec2 jak; uniform float uCzas; varying vec2 vU; varying float vZ, vS; void main(){ float w = (uCzas - kto.w) / jak.y; vZ = w; vS = kto.z; vU = uv - .5; float r = (w < 0. || w > 1.) ? 0. : jak.x * (.45 + 1.5 * sqrt(w)); gl_Position = projectionMatrix * viewMatrix * vec4(kto.x + position.x * r, .035, kto.y + position.z * r, 1.); }',
    fragmentShader: 'uniform sampler2D uSzum; varying vec2 vU; varying float vZ, vS; void main(){ float n = texture2D(uSzum, vU * .22 + vS).r, a = smoothstep(.5, .12, length(vU)) * smoothstep(.34 + vZ * .3, .74 + vZ * .22, n) * pow(1. - vZ, 1.4); gl_FragColor = vec4(vec3(.72, .8, .86), a * .85); }',
  }));
  m.frustumCulled = false; m.renderOrder = 0; m.name = 'kilwater'; m.raycast = () => {}; scena.add(m);
  let nr = 0;
  return { /** Nowy kłąb: gdzie, jak duży, ile sekund żyje. */ dodaj(x: number, z: number, r: number, zyje: number) { kto.setXYZW(nr, x, z, Math.random(), SWIAT.uCzas.value); jak.setXY(nr, r, zyje); nr = (nr + 1) % ile; kto.needsUpdate = jak.needsUpdate = true; } };
}
