// One Jo-Puso — szablon gry three.js z TeO Games Studio. Kodeks rozbuduje go wg zadania.
import * as THREE from 'three';

// Okno stanu do testów — typ w src/global.d.ts, wartość ZAWSZE aktualna w każdej klatce.
const kontener = document.getElementById('gra')!;
const hud = document.getElementById('hud')!;
const scena = new THREE.Scene();
scena.background = new THREE.Color(0x05070d);
const kamera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 200);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
kontener.appendChild(renderer.domElement);
scena.add(new THREE.HemisphereLight(0xffffff, 0x223344, 1.2));

const ziemia = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
ziemia.rotation.x = -Math.PI / 2;
scena.add(ziemia);

const gracz = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
gracz.position.y = 0.5;
scena.add(gracz);

const klawisze: Record<string, boolean> = {};
addEventListener('keydown', (e) => { klawisze[e.key.toLowerCase()] = true; });
addEventListener('keyup', (e) => { klawisze[e.key.toLowerCase()] = false; });
addEventListener('resize', () => { kamera.aspect = innerWidth / innerHeight; kamera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

window.__gra = { wynik: 0, pozycja: { x: 0, z: 0 }, monety: 0, czas: 0 };

let ostatni = performance.now();
function petla(teraz: number) {
  const dt = Math.min((teraz - ostatni) / 1000, 0.05);
  ostatni = teraz;
  const v = 6 * dt;
  if (klawisze['w'] || klawisze['arrowup']) gracz.position.z -= v;
  if (klawisze['s'] || klawisze['arrowdown']) gracz.position.z += v;
  if (klawisze['a'] || klawisze['arrowleft']) gracz.position.x -= v;
  if (klawisze['d'] || klawisze['arrowright']) gracz.position.x += v;
  kamera.position.set(gracz.position.x, 10, gracz.position.z + 10);
  kamera.lookAt(gracz.position);
  window.__gra.pozycja = { x: gracz.position.x, z: gracz.position.z };
  window.__gra.czas += dt;
  hud.textContent = 'GRV: ' + window.__gra.wynik;
  renderer.render(scena, kamera);
  requestAnimationFrame(petla);
}
requestAnimationFrame(petla);
