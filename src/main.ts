// 🏴‍☠️ One Jo-Puso — krok 1: morze, kamera 2.5D i statek, który płynie.
import * as THREE from 'three';
import { utworzMorze } from './swiat/morze.ts';
import { utworzStatek } from './statek/statek.ts';
import { utworzSiatke } from './swiat/siatka.ts';

const kontener = document.getElementById('gra')!;
const hud = document.getElementById('hud')!;

const scena = new THREE.Scene();
scena.background = new THREE.Color(0x05070d);
scena.fog = new THREE.Fog(0x05070d, 40, 120);

const kamera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 400);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
kontener.appendChild(renderer.domElement);

scena.add(new THREE.HemisphereLight(0x9ec8ff, 0x0a1a2a, 1.0));
const ksiezyc = new THREE.DirectionalLight(0xdfe9ff, 0.8);
ksiezyc.position.set(-20, 30, 10);
scena.add(ksiezyc);

const morze = utworzMorze(scena);
// 🗺️ Bok siatki w kafelkach. Zmierzone: przy 80 statek wypływał poza planszę w kilkanaście sekund
// i mgła znikała z ekranu — nie dlatego, że ją odkrył, tylko dlatego, że był już poza mapą.
const BOK_SIATKI = 160;
const KRANIEC = BOK_SIATKI / 2 - 1;
const siatka = utworzSiatke(scena, BOK_SIATKI);
const statek = utworzStatek(scena);

// 🎥 Kamera 2.5D: wisi nad statkiem i podąża MIĘKKO. Twarde przypięcie do statku
// zamieniłoby kołysanie żaglowca w kołysanie całego świata.
// Wyżej i dalej niż „za plecami bohatera": to ma być plansza oglądana z góry, a nie gra akcji.
// Zmierzone na ekranie: przy (0,14,10) statek zasłaniał pół widoku i kafelków prawie nie było widać.
const ODSUNIECIE = new THREE.Vector3(0, 22, 15);
const PATRZ_LERP = 0.08;
const celKamery = new THREE.Vector3();
const patrzenie = new THREE.Vector3();

const klawisze: Record<string, boolean> = {};
let cel: THREE.Vector3 | null = null;

addEventListener('keydown', (e) => {
  klawisze[e.key.toLowerCase()] = true;
  // ⚠️ Ręka człowieka zawsze wygrywa z autopilotem — inaczej statek szarpałby się z klikniętym celem.
  if (['w', 's', 'a', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) cel = null;
});
addEventListener('keyup', (e) => { klawisze[e.key.toLowerCase()] = false; });
addEventListener('resize', () => {
  kamera.aspect = innerWidth / innerHeight;
  kamera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// 🖱️ Klik na morze = „płyń tam". Raycaster trafia w taflę, nie w statek.
const raycaster = new THREE.Raycaster();
const mysz = new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  mysz.x = (e.clientX / innerWidth) * 2 - 1;
  mysz.y = -(e.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(mysz, kamera);
  const trafienia = raycaster.intersectObject(morze.tafla, false);
  if (trafienia.length) cel = trafienia[0].point.clone();
});

window.__gra = { wynik: 0, pozycja: { x: 0, z: 0 }, monety: 0, czas: 0, x: 0, z: 0, predkosc: 0, cel: null, odkryte: 0 };

let ostatni = performance.now();
function petla(teraz: number) {
  const dt = Math.min((teraz - ostatni) / 1000, 0.05);
  ostatni = teraz;

  morze.krok(dt);
  statek.krok(dt, klawisze, cel);
  // ⚓ Kraniec mapy: statek nie wypływa poza kafelki — inaczej gra pokazuje puste morze bez mgły.
  const poz = statek.pozycja();
  poz.x = Math.max(-KRANIEC, Math.min(KRANIEC, poz.x));
  poz.z = Math.max(-KRANIEC, Math.min(KRANIEC, poz.z));
  siatka.odkryj(poz.x, poz.z, 2);
  siatka.krok(dt);
  if (cel && statek.pozycja().distanceTo(cel) < 1) cel = null;

  const p = statek.pozycja();
  celKamery.copy(p).add(ODSUNIECIE);
  kamera.position.lerp(celKamery, PATRZ_LERP);
  patrzenie.lerp(p, PATRZ_LERP);
  kamera.lookAt(patrzenie);

  const v = statek.predkosc();
  window.__gra.pozycja = { x: p.x, z: p.z };
  window.__gra.x = p.x;
  window.__gra.z = p.z;
  window.__gra.predkosc = v;
  window.__gra.cel = cel ? { x: cel.x, z: cel.z } : null;
  window.__gra.czas += dt;
  window.__gra.odkryte = siatka.ileOdkrytych();
  hud.textContent = `Prędkość: ${v.toFixed(1)}  ·  Odkryte: ${window.__gra.odkryte}` + (cel ? '  ·  🎯 kurs' : '');

  renderer.render(scena, kamera);
  requestAnimationFrame(petla);
}
requestAnimationFrame(petla);
