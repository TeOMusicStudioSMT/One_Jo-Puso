/** 🌀 Wrota: dwie skalne iglice i światło nad prądem, który niesie na następną kartę morza. Widać je z daleka, także nad mgłą. */
import * as THREE from 'three';
import { poswiata, SWIAT } from '../oprawa/wspolne.ts';

const skala = new THREE.MeshStandardMaterial({ color: 0x5b5470, roughness: 0.95, flatShading: true }), runa = new THREE.MeshBasicMaterial({ color: 0x8ff0e0, fog: false });
/** Iglica z kilku krzywych bloków. Ta sama w świecie i na końcu cieśniny. */
export function iglica(h: number, ziarno: number): THREE.Group {
  const g = new THREE.Group(); let y = -0.6, r = h * 0.2; for (let i = 0; i < 6; i++) { const b = (h / 5) * (1.05 - i * 0.06), m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, b, 6 + (i % 2)), skala); m.position.set(Math.sin(ziarno + i * 2.1) * h * 0.025, y + b / 2, Math.cos(ziarno + i * 1.3) * h * 0.025); m.rotation.set(Math.sin(ziarno * 3 + i) * 0.09, ziarno + i, Math.cos(ziarno + i * 2) * 0.09); m.castShadow = m.receiveShadow = true; g.add(m); y += b * 0.93; r *= 0.78; }
  for (let i = 0; i < 3; i++) { const z = new THREE.Mesh(new THREE.TorusGeometry(h * 0.045, h * 0.009, 6, 18), runa); z.position.set(0, h * (0.28 + i * 0.17), h * (0.185 - i * 0.034)); g.add(z); } return g;
}
/** Wir światła na wodzie między iglicami. */
export function wirSwiatla(r: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { uCzas: SWIAT.uCzas, uSzum: SWIAT.uSzum }, vertexShader: 'varying vec2 vU; void main(){ vU = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 vU; uniform float uCzas; uniform sampler2D uSzum; void main(){ float r = length(vU), a = atan(vU.y, vU.x), n = texture2D(uSzum, vU * .4 + uCzas * .02).r, s = pow(.5 + .5 * sin(a * 3. + 9. * log(r + .06) + uCzas * 2.2 + n * 3.), 3.); float k = smoothstep(1., .55, r); gl_FragColor = vec4((mix(vec3(.05, .55, .6), vec3(.75, 1., .9), s) * (s * .8 + .16)) * k + vec3(.5, .9, .8) * smoothstep(.22, 0., r) * .8, 1.); }' })); m.position.y = 0.05; m.renderOrder = 6; m.raycast = () => {}; return m;
}
export function utworzWrota(scena: THREE.Scene, x: number, z: number) {
  const g = new THREE.Group(); g.name = 'wrota'; const a = iglica(5.4, 1.3), b = iglica(4.7, 4.1); a.position.x = -2.9; b.position.x = 2.9; b.rotation.y = 0.3; g.add(a, b, wirSwiatla(3.4)); const blask = poswiata(0x7ff0dc, 6, 0.42); blask.position.y = 2.2; g.add(blask); const sw = new THREE.PointLight(0x7ff0dc, 14, 16, 1.8); sw.position.y = 2.4; g.add(sw); g.position.set(x, 0, z); g.traverse((o) => { o.frustumCulled = true; }); scena.add(g);
  return { x, z, krok(statek: THREE.Vector3) { const d = Math.hypot(statek.x - x, statek.z - z); g.visible = d < 60; blask.material.opacity = 0.34 + 0.12 * Math.sin(SWIAT.uCzas.value * 1.6); } };
}
