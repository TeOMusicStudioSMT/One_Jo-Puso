/**
 * 🎥 Kamera One Jo-Puso: trzy ujęcia i miękkie przejścia między nimi.
 *  · start  — nisko nad wodą, statek z prawej, świt w tle, powolne krążenie,
 *  · rejs   — 2.5D nad statkiem; kółko i szczypanie przybliżają,
 *  · stół   — z boku, tak żeby oba statki stały naprzeciw siebie nad kartami.
 * ⚠️ W rejsie kamera podąża MIĘKKO: twarde przypięcie zamieniłoby kołysanie żaglowca w kołysanie całego świata.
 */
import * as THREE from 'three';

export type Ujecie = 'start' | 'rejs' | 'stol';
const gladko = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export function utworzKamere(kamera: THREE.PerspectiveCamera, plotno: HTMLElement) {
  let ujecie: Ujecie = 'start', od: { p: THREE.Vector3; c: THREE.Vector3; f: number } | null = null, t = 1, ile = 1, zblizenie = 1, chce = 1, czas = 0, drga = 0;
  const p = new THREE.Vector3(), c = new THREE.Vector3(), sp = new THREE.Vector3(), sc = new THREE.Vector3(), cp = new THREE.Vector3(), cc = new THREE.Vector3(), rywal = new THREE.Vector3(); let pierwszy = true, odsun = 0;
  plotno.addEventListener('wheel', (e) => { chce = THREE.MathUtils.clamp(chce * Math.exp(e.deltaY * 0.0011), 0.6, 1.7); }, { passive: true });
  const palce = new Map<number, [number, number]>(); let rozstaw = 0;
  plotno.addEventListener('pointerdown', (e) => { palce.set(e.pointerId, [e.clientX, e.clientY]); rozstaw = 0; });
  for (const z of ['pointerup', 'pointercancel', 'pointerleave'] as const) plotno.addEventListener(z, (e) => { palce.delete(e.pointerId); rozstaw = 0; });
  plotno.addEventListener('pointermove', (e) => { if (!palce.has(e.pointerId)) return; palce.set(e.pointerId, [e.clientX, e.clientY]); if (palce.size !== 2) return; const [a, b] = [...palce.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (rozstaw) chce = THREE.MathUtils.clamp((chce * rozstaw) / d, 0.6, 1.7); rozstaw = d; });

  return {
    ujecie: () => ujecie,
    /** Przechodzi do ujęcia w `s` sekund. Przy stole podajemy, gdzie stoi druga strona. */
    przejdz(u: Ujecie, s = 2.4, gdzie?: THREE.Vector3) { od = { p: kamera.position.clone(), c: sc.clone(), f: kamera.fov }; ujecie = u; t = 0; ile = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.01 : s; if (gdzie) rywal.copy(gdzie); },
    /** Krótkie szarpnięcie po uderzeniu światła (0–1). */
    wstrzas(sila: number) { drga = Math.max(drga, sila); },
    krok(dt: number, statek: THREE.Vector3, rywalTeraz: THREE.Vector3 | null) {
      czas += dt; zblizenie += (chce - zblizenie) * Math.min(1, dt * 6); const waski = kamera.aspect < 1; let f = 38, przes = 0;
      if (ujecie === 'start') { const a = 0.75 + Math.sin(czas * 0.05) * 0.3; cp.set(statek.x + Math.sin(a) * 6.4, 1.75 + Math.sin(czas * 0.21) * 0.12, statek.z + Math.cos(a) * 6.4); cc.set(statek.x, 1.15, statek.z); f = waski ? 52 : 40; przes = waski ? 0 : -0.2; }
      else if (ujecie === 'rejs') { const d = (waski ? 1.35 : 1) * zblizenie; cp.set(statek.x, 16.5 * d, statek.z + 13 * d); cc.set(statek.x, 0, statek.z - 0.6 * d); f = 40; }
      else { if (rywalTeraz) rywal.copy(rywalTeraz); const dx = rywal.x - statek.x, dz = rywal.z - statek.z, l = Math.max(3, Math.hypot(dx, dz)), o = (l * 0.75 + 6.4) * (waski ? 1.7 : 1); cc.set((statek.x + rywal.x) / 2, 0.2, (statek.z + rywal.z) / 2); /* nasza burta zawsze z lewej, jak nasza karta */ cp.set(cc.x - (dz / l) * o, 3.4 + l * 0.1, cc.z + (dx / l) * o); cc.y = -l * 0.13 - 0.7; f = 40;
        // 📱 w wąskim oknie dwie łodzie obok siebie się nie zmieszczą: patrzymy znad naszej rufy na ich burtę
        if (waski) { cp.set(statek.x - (dx / l) * 7.5 - (dz / l) * 1.6, 4.6, statek.z - (dz / l) * 7.5 + (dx / l) * 1.6); cc.set((statek.x + rywal.x) / 2, -l * 0.09 - 1.3, (statek.z + rywal.z) / 2); f = 50; } }
      if (pierwszy) { sp.copy(cp); sc.copy(cc); pierwszy = false; kamera.fov = f; odsun = przes; }
      if (t < 1 && od) { t = Math.min(1, t + dt / ile); const g = gladko(t); p.lerpVectors(od.p, cp, g); c.lerpVectors(od.c, cc, g); p.y += Math.sin(g * Math.PI) * 1.5; kamera.fov = od.f + (f - od.f) * g; sp.copy(p); sc.copy(c); }
      else { const k = ujecie === 'rejs' ? 1 - Math.exp(-dt * 4.8) : 1 - Math.exp(-dt * 3); sp.lerp(cp, k); sc.lerp(cc, k); kamera.fov += (f - kamera.fov) * k; }
      drga = Math.max(0, drga - dt * 2.4); const w = drga * drga * 0.22;
      kamera.position.copy(sp).add(p.set(Math.sin(czas * 61) * w, Math.sin(czas * 73 + 1) * w, Math.sin(czas * 67 + 2) * w)); kamera.lookAt(sc);
      odsun += (przes - odsun) * (1 - Math.exp(-dt * 2.2)); if (Math.abs(odsun) > 0.002) kamera.setViewOffset(innerWidth, innerHeight, innerWidth * odsun, 0, innerWidth, innerHeight); else if (kamera.view?.enabled) kamera.clearViewOffset();
      kamera.updateProjectionMatrix();
    },
  };
}
export type KameraGry = ReturnType<typeof utworzKamere>;
