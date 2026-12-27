/** 🌌 Niebo „Aksamitny Świt”: indygo z gwiazdami u góry, różowe złoto nad horyzontem. Do tego słońce tuż przed wschodem i mapa odbić. */
import * as THREE from 'three';
import { MGLA_DALI, SWIAT } from './wspolne.ts';

/** Barwa nieba w kierunku `d` — czyta ją i kopuła, i odbicie w wodzie, więc jedno nigdy nie kłóci się z drugim. */
export const NIEBO_GLSL = /* glsl */ `
  uniform vec3 uHoryzont, uNiebo, uZenit;
  vec3 niebo(vec3 d){
    float h = clamp(d.y, 0., 1.), s = max(0., dot(normalize(vec3(d.x, d.y * .6, d.z)), uSlonce));
    vec3 c = mix(uNiebo, uZenit, smoothstep(0., .5, h));
    c = mix(uHoryzont, c, smoothstep(-.02, .2, h));
    c += vec3(1., .52, .22) * (pow(s, 5.) * .5 * (1. - h * .6) + pow(s, 60.) * .9);
    return c;
  }`;

export function utworzNiebo(renderer: THREE.WebGLRenderer, scena: THREE.Scene) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const kopula = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSlonce: SWIAT.uSlonce, uCzas: SWIAT.uCzas, uSzum: SWIAT.uSzum, uHoryzont: SWIAT.uHoryzont, uNiebo: SWIAT.uNiebo, uZenit: SWIAT.uZenit },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); gl_Position.z = gl_Position.w * .99999; }',
    fragmentShader: /* glsl */ `
      varying vec3 vD; uniform vec3 uSlonce; uniform float uCzas; uniform sampler2D uSzum; ${NIEBO_GLSL}
      float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main(){
        vec3 d = normalize(vD), c = niebo(d); float h = max(d.y, 0.);
        vec2 p = d.xz / (h + .16); float n = texture2D(uSzum, p * .055 + uCzas * .0011).r * .65 + texture2D(uSzum, p * .14 - uCzas * .0016).r * .35;
        float s = max(0., dot(d, uSlonce)), ch = smoothstep(.47, .72, n) * smoothstep(.0, .12, h);
        c = mix(c, mix(vec3(.17, .13, .29), vec3(1., .58, .36), pow(s, 2.5) * .9 + .06), ch * .75);
        vec2 q = d.xz / (h + .35) * 46., g = floor(q); float r = h2(g); c += vec3(1., .92, .78) * step(.982, r) * smoothstep(.14, .02, length(fract(q) - .5)) * smoothstep(.12, .5, h) * (1. - ch) * (.45 + .4 * sin(uCzas * 1.4 + r * 900.));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  kopula.renderOrder = -10; kopula.frustumCulled = false; kopula.name = 'niebo'; scena.add(kopula);

  // mapa odbić z tego samego nieba: mosiądz i mokre deski odbijają świt, cień nie jest czarną dziurą
  const s = new THREE.Scene(), panel = (k: number, moc: number, x: number, y: number, z: number, w: number, h: number) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k).multiplyScalar(moc), side: THREE.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); };
  s.background = new THREE.Color(0x3a3560); panel(0xffb070, 6, 4, 2.4, -6, 6, 3); panel(0xb9c4ff, 2.2, 0, 7, 1, 9, 9); panel(0x2b5a78, 1, 0, -5, 0, 16, 16);
  const pm = new THREE.PMREMGenerator(renderer); scena.environment = pm.fromScene(s, 0.05).texture; scena.environmentIntensity = 0.55; pm.dispose();

  scena.fog = new THREE.Fog(MGLA_DALI, 46, 150);
  scena.add(new THREE.HemisphereLight(0xc4ccff, 0x4a5468, 1.15));
  const slonce = new THREE.DirectionalLight(0xffc48a, 3.1); slonce.castShadow = true; slonce.shadow.mapSize.set(1024, 1024); slonce.shadow.radius = 4; slonce.shadow.normalBias = 0.03; slonce.shadow.bias = -0.0006;
  Object.assign(slonce.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 70 }); scena.add(slonce, slonce.target);
  // cień idzie ze statkiem: ostre 30×30 jednostek wokół gracza zamiast rozmytego całego morza
  const kierunek = new THREE.Vector3(0.5, 0.78, -0.55).normalize().multiplyScalar(32);
  return { krok(gdzie: THREE.Vector3) { slonce.target.position.set(Math.round(gdzie.x), 0, Math.round(gdzie.z)); slonce.position.copy(slonce.target.position).add(kierunek); } };
}
