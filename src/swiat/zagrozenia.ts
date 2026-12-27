/** 🚨 Strzałki na skraju ekranu: skąd nadpływa ktoś, kogo jeszcze nie widać, a kto już Cię ściga. */
import * as THREE from 'three';
import { KOLOR_STATKU } from './mapaUi.ts';
import type { ObcaZaloga } from './obceZalogi.ts';

export function utworzZagrozenia(kamera: THREE.PerspectiveCamera) {
  const w = document.createElement('div'); w.id = 'zagrozenia'; w.setAttribute('aria-hidden', 'true'); document.body.appendChild(w); const v = new THREE.Vector3(), pula: HTMLElement[] = [];
  return (lista: ObcaZaloga[], pokaz: boolean) => {
    let n = 0; if (pokaz) for (const z of lista) {
      if (z.czujnosc.stan !== 'sciga' && z.czujnosc.stan !== 'widzi') continue; v.copy(z.pozycja); v.y = 1; v.project(kamera); if (v.z > 1) { v.x *= -1; v.y *= -1; } const m = Math.max(Math.abs(v.x), Math.abs(v.y)); if (m < 0.96 && v.z < 1) continue;
      const s = pula[n] ?? (() => { const e = document.createElement('i'); w.appendChild(e); return (pula[n] = e); })(); n++; const x = (v.x / m) * 0.9, y = (v.y / m) * 0.74; s.hidden = false; s.style.cssText = `left:${(x * 0.5 + 0.5) * 100}%;top:${(0.5 - y * 0.5) * 100}%;--k:${KOLOR_STATKU[z.rodzaj]};--o:${Math.atan2(v.x * innerWidth, v.y * innerHeight)}rad;opacity:${z.czujnosc.stan === 'sciga' ? 1 : 0.35 + 0.6 * z.czujnosc.miara}`;
    }
    for (let i = n; i < pula.length; i++) pula[i].hidden = true;
  };
}
