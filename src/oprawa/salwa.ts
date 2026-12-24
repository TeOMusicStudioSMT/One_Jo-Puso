/**
 * 🔆 Salwa świateł — jak WYGLĄDA runda przy stole.
 *
 * ⚠️ W TEJ GRZE NIE MA BITWY. Rozstrzyga ją `stol.ts` kartami; tutaj wygrana runda to trzy kule światła, które lecą
 * łukiem na drugą burtę i rozpryskują wodę, a cisza to aksamitna kopuła, w której światła gasną, zanim dolecą.
 * Nikt nie traci punktów życia, bo nikt ich nie ma.
 */
import * as THREE from 'three';
import { plama, poswiata, SWIAT } from './wspolne.ts';

export function utworzSalwy(scena: THREE.Scene) {
  const N = 420, poz = new Float32Array(N * 3), kol = new Float32Array(N * 3), roz = new Float32Array(N), v = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, zyje: 0, ile: 1, g: 0, r: 0.2 })); let nr = 0;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(poz, 3)); g.setAttribute('kolor', new THREE.BufferAttribute(kol, 3)); g.setAttribute('roz', new THREE.BufferAttribute(roz, 1));
  const p = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { m: { value: plama() }, h: { value: innerHeight } },
    vertexShader: 'attribute vec3 kolor; attribute float roz; uniform float h; varying vec3 vK; void main(){ vK = kolor; vec4 w = modelViewMatrix * vec4(position, 1.); gl_PointSize = min(90., roz * h * 1.35 / max(.5, -w.z)); gl_Position = projectionMatrix * w; }', fragmentShader: 'uniform sampler2D m; varying vec3 vK; void main(){ gl_FragColor = vec4(vK * texture2D(m, gl_PointCoord).a, 1.); }' }));
  p.frustumCulled = false; p.renderOrder = 14; p.name = 'iskry'; scena.add(p);
  const iskra = (x: number, y: number, z: number, vx: number, vy: number, vz: number, ile: number, r: number, k: [number, number, number], gr = 0) => { const i = nr; nr = (nr + 1) % N; poz.set([x, y, z], i * 3); kol.set(k, i * 3); v[i] = { x: vx, y: vy, z: vz, zyje: ile, ile, g: gr, r }; };
  const kule = Array.from({ length: 6 }, () => { const s = poswiata(0xffb45a, 0.9, 0); scena.add(s); return { s, t: -1, od: new THREE.Vector3(), do_: new THREE.Vector3(), w: 0, zanika: false, trafi: null as (() => void) | null }; });
  const blysk = new THREE.PointLight(0xffc070, 0, 14, 1.8); scena.add(blysk);
  const uK = { value: 0 }, kopula = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK, uCzas: SWIAT.uCzas, uSzum: SWIAT.uSzum },
    vertexShader: 'varying vec3 vN, vV, vP; void main(){ vP = position; vec4 w = modelViewMatrix * vec4(position, 1.); vN = normalize(normalMatrix * normal); vV = normalize(-w.xyz); gl_Position = projectionMatrix * w; }',
    fragmentShader: 'varying vec3 vN, vV, vP; uniform float uK, uCzas; uniform sampler2D uSzum; void main(){ float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.2), n = texture2D(uSzum, vP.xz * .4 + uCzas * .03).r; float s = pow(.5 + .5 * sin(atan(vP.z, vP.x) * 6. + vP.y * 14. - uCzas * 2.5 + n * 5.), 6.); gl_FragColor = vec4((mix(vec3(.36, .28, 1.), vec3(1., .7, .4), vP.y * .7) * (f * .9 + s * .16 + .03)) * sin(uK * 3.1416), 1.); }' }));
  kopula.visible = false; kopula.renderOrder = 9; scena.add(kopula); let kop = -1;
  function plusk(q: THREE.Vector3, k: [number, number, number]) {
    for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, s = 0.5 + Math.random() * 2.2; iskra(q.x, 0.2, q.z, Math.cos(a) * s, 2.4 + Math.random() * 3.4, Math.sin(a) * s, 0.7 + Math.random() * 0.6, 0.12 + Math.random() * 0.16, i % 3 ? [0.5, 0.66, 0.8] : k, -7.5); }
    blysk.position.set(q.x, 1.2, q.z); blysk.intensity = 40;
  }
  return {
    /** Runda rozstrzygnięta: światło leci od zwycięzcy; w ciszy z obu stron i gaśnie pod kopułą. */
    pokaz(moj: THREE.Vector3, jego: THREE.Vector3, wynik: 'gracz' | 'przeciwnik' | 'cisza', trafienie: () => void) {
      if (wynik === 'cisza') { kopula.position.lerpVectors(moj, jego, 0.5).setY(0); kopula.scale.setScalar(moj.distanceTo(jego) * 0.5 + 2.4); kop = 0; kopula.visible = true; }
      const pary: [THREE.Vector3, THREE.Vector3][] = wynik === 'gracz' ? [[moj, jego], [moj, jego], [moj, jego]] : wynik === 'przeciwnik' ? [[jego, moj], [jego, moj], [jego, moj]] : [[moj, jego], [jego, moj], [moj, jego], [jego, moj]];
      let raz = true;
      pary.forEach(([a, b], i) => { const k = kule[i], roz = () => (Math.random() - 0.5) * 1.5; k.od.set(a.x + roz() * 0.3, 1.1, a.z + roz() * 0.3); k.do_.set(b.x + roz(), 0.4, b.z + roz()); k.t = -0.09 * i - 0.001; k.w = 1.9 + Math.random() * 0.8; k.zanika = wynik === 'cisza'; k.s.material.color.set(wynik === 'przeciwnik' ? 0xff6f4e : wynik === 'gracz' ? 0xffc25e : 0x9d8cff); k.trafi = () => { if (raz) { raz = false; trafienie(); } }; });
    },
    iskra,
    krok(dt: number) {
      for (const k of kule) {
        if (k.t < -0.5 || (k.t === -1)) continue; k.t += dt / (k.t < 0 ? 1 : 0.85); if (k.t < 0) continue;
        const t = Math.min(1, k.t), q = k.s.position; q.lerpVectors(k.od, k.do_, t); q.y += Math.sin(t * Math.PI) * k.w; const c = k.s.material.color, m = k.zanika ? Math.max(0, 1 - t * 1.9) : 1; k.s.material.opacity = m; k.s.scale.setScalar(0.75 + 0.2 * Math.sin(k.t * 40));
        if (m > 0) iskra(q.x, q.y, q.z, (Math.random() - 0.5) * 0.5, (Math.random() - 0.3) * 0.5, (Math.random() - 0.5) * 0.5, 0.45, 0.2, [c.r * 0.7, c.g * 0.6, c.b * 0.6]);
        if (t >= 1) { k.t = -1; k.s.material.opacity = 0; if (!k.zanika) plusk(k.do_, [c.r, c.g, c.b]); k.trafi?.(); }
      }
      if (kop >= 0) { kop += dt / 2.3; uK.value = Math.min(1, kop); if (kop >= 1) { kop = -1; kopula.visible = false; } }
      blysk.intensity *= Math.exp(-dt * 5);
      for (let i = 0; i < N; i++) { const w = v[i]; if (w.zyje <= 0) { roz[i] = 0; continue; } w.zyje -= dt; w.y += w.g * dt; poz[i * 3] += w.x * dt; poz[i * 3 + 1] += w.y * dt; poz[i * 3 + 2] += w.z * dt; roz[i] = Math.max(0, w.zyje / w.ile) * w.r; }
      g.attributes.position.needsUpdate = g.attributes.kolor.needsUpdate = g.attributes.roz.needsUpdate = true;
    },
  };
}
