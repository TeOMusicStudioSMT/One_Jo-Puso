// 🏴‍☠️ One Jo-Puso — krok 1: morze, kamera 2.5D i statek, który płynie.
import * as THREE from 'three';
import { utworzMorze } from './swiat/morze.ts';
import { utworzStatek } from './statek/statek.ts';
import { utworzSiatke } from './swiat/siatka.ts';
import { utworzWyspy } from './swiat/wyspy.ts';
import { utworzPasek, type DaneZalogi } from './zaloga/karty.ts';
import daneZalogi from './dane/zaloga.json';
import { utworzOwoc } from './zaloga/owoc.ts';
import { utworzObceZalogi } from './swiat/obceZalogi.ts';
import { przyjmijKarty, type Karta } from './karty/model.ts';
import { utworzTalie } from './karty/talia.ts';
import { utworzPanelTalii } from './karty/pasekTalii.ts';
import { type OpcjeStatku } from './statek/statek.ts';
import pakietStartowy from './dane/karty-start.json';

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
// 🏝️ 24 wyspy na archipelag; ziarno 7 = ten sam świat po odświeżeniu
const wyspy = utworzWyspy(scena, BOK_SIATKI, 24, 7);

// 🎒 Talia gracza. Zaczynamy SAMI: mała łódź, luneta, mapa i JEDNA koja — Rada 7 jest do zebrania.
// Karty odrzucone przez widełki mówią o tym w konsoli — cicho nic nie wypada z gry.
const { karty: startowe, odrzucone } = przyjmijKarty(pakietStartowy.karty);
if (odrzucone.length) console.warn('🃏 karty odrzucone przy starcie:', odrzucone);
const talia = utworzTalie(startowe, 1);
talia.zaladuj('luneta-mglistego-poranka');
talia.zaladuj('lodz-pierwszego-poranka');

/**
 * ⛵ Kadłub z karty `statek` leżącej na pokładzie. Bez takiej karty gracz dryfuje na tratwie —
 * i dokładnie tak to wygląda, zamiast dawać mu po cichu poprzedni statek.
 */
function kadlubZTalii(): OpcjeStatku {
  const k = talia.stan.pokład.find((x) => x.rodzaj === 'statek');
  return { dlugosc: k?.bryla?.dlugosc ?? 1.4, bryla: k?.bryla?.plik ?? null, latarnia: k?.bryla?.latarnia ?? false };
}

// 🃏 Pasek załogi pokazuje POKŁAD, nie katalog. Zdolności opisuje `zaloga.json` (po id karty),
// więc postać z pakietu stada wejdzie na pokład nawet wtedy, gdy nikt jej jeszcze nie napisał zdolności.
const ksiegaZdolnosci = new Map((daneZalogi as DaneZalogi).karty.map((k) => [k.id, k]));
const zaloga = utworzPasek((k) => {
  if (k.id === 'bella') siatka.odkryj(statek.pozycja().x, statek.pozycja().z, 4);          // Dalekie Spojrzenie
  if (k.id === 'flash-bob') przyspieszenieDo = window.__gra.czas + 6;                      // Iskra w Kotle
  if (k.id === 'wiesio') { const w = wyspy.najblizsza(statek.pozycja().x, statek.pozycja().z); if (w) cel = new THREE.Vector3(w.x, 0, w.z); }
  if (k.id === 'isted') { const w = wyspy.lista.find((x) => !x.odkryta); if (w) cel = new THREE.Vector3(w.x, 0, w.z); }  // Linia Prawdy
  if (k.id === 'arkadiusz') kursSercaDo = window.__gra.czas + 8;                           // Kurs Serca
  if (k.id === 'adamus') zlotaPauzaDo = window.__gra.czas + 5;                             // Złota Pauza
  // ⚠️ Oddi i Jadziunia czekają na systemy, których jeszcze nie ma (zapis gry, stół karciany).
  // Ich karty NIC nie robią i mówią to wprost w podpowiedzi — zamiast udawać, że działają.
  hud.dataset.zdolnosc = k.zdolnosc ?? '';
});
let przyspieszenieDo = 0;

/** Kto stoi na pokładzie i ile koi jest wolnych. Jedno miejsce, z którego pasek bierze prawdę. */
function odswiezZaloge() {
  const na = talia.zaloga().map((k: Karta) => {
    const z = ksiegaZdolnosci.get(k.id);
    return { id: k.id, imie: k.nazwa, rola: z?.rola ?? 'Załoga', opis: k.opis, zdolnosc: z?.zdolnosc, odnowienie_s: z?.odnowienie_s };
  });
  zaloga.odswiez(na, talia.stan.miejscZalogi + talia.bonusy().miejsceZalogi);
}

// 🏴 Obce zalogi i Owoc — rdzen tej gry: starcie, ktore przestaje byc starciem.
const obce = utworzObceZalogi(scena, BOK_SIATKI, 6, 11);
const owoc = utworzOwoc(scena, daneZalogi.owoc?.odnowienie_s ?? 45);
addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== (daneZalogi.owoc?.klawisz ?? 'f').toLowerCase()) return;
  // ⚠️ Gotowość sprawdzamy PRZED użyciem. Po `uzyj` owoc ZAWSZE odpoczywa, więc pytanie o nią potem
  // kazało grze mówić „owoc odpoczywa" nawet wtedy, gdy właśnie zadziałał i nikogo nie było w zasięgu.
  const bylGotowy = owoc.gotowy();
  const ile = owoc.uzyj(statek.pozycja(), obce.lista, owoc.zasiegBazowy() + talia.bonusy().zasiegOwocu);
  window.__gra.rozbrojone = obce.ileRozbrojonych();
  hud.dataset.owoc = !bylGotowy ? 'owoc odpoczywa' : ile ? 'zywa cisza x' + ile : 'nikogo w zasiegu';
});
let kursSercaDo = 0;
let zlotaPauzaDo = 0;
const statek = utworzStatek(scena, kadlubZTalii(), () => talia.bonusy().predkosc);

// 🎒 Panel talii: pokład i plecak. Każda zmiana od razu przekłada się na kadłub i koje —
// karta, która zmienia liczby dopiero po restarcie, nie jest kartą, tylko ustawieniem.
const panelTalii = utworzPanelTalii(talia, () => { statek.przebuduj(kadlubZTalii()); odswiezZaloge(); });
/** Jedna droga po każdej zmianie talii: kadłub, koje i panel. */
function poZmianieTalii() { statek.przebuduj(kadlubZTalii()); odswiezZaloge(); panelTalii.odswiez(); }
odswiezZaloge();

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

window.__gra = { wynik: 0, pozycja: { x: 0, z: 0 }, monety: 0, czas: 0, x: 0, z: 0, predkosc: 0, cel: null, odkryte: 0, wyspy: 0, rozbrojone: 0, obceBlisko: 0, naPokladzie: 0, wPlecaku: 0, zaloga: 0, promien: 0, maksPredkosc: 0, koi: 0 };

// 🧪 Tylko w trybie dewelopera: ustaw kurs z konsoli albo z testu (puppeteer nie ma jak kliknąć w morze).
// W zbudowanej grze tego nie ma — `import.meta.env.DEV` wycina blok przy budowaniu.
if (import.meta.env.DEV) {
  (window as unknown as { __plyn: (x: number, z: number) => void }).__plyn = (x, z) => { cel = new THREE.Vector3(x, 0, z); };
  (window as unknown as { __wyspa: () => { x: number; z: number } | null }).__wyspa = () => {
    const w = wyspy.najblizsza(statek.pozycja().x, statek.pozycja().z);
    return w ? { x: w.x, z: w.z } : null;
  };
  // 🧪 Talia z konsoli: te same drogi, którymi klika gracz w panelu — żaden skrót na boku.
  (window as unknown as { __talia: Record<string, unknown> }).__talia = {
    zaladuj: (id: string) => { const ok = talia.zaladuj(id); poZmianieTalii(); return ok; },
    zdejmij: (id: string) => { const ok = talia.zdejmij(id); poZmianieTalii(); return ok; },
    dodaj: (k: Karta) => { talia.dodaj(k); poZmianieTalii(); },
    stan: () => ({
      pokład: talia.stan.pokład.map((k) => k.id),
      plecak: talia.stan.plecak.map((k) => k.id),
      bonusy: talia.bonusy(),
      kadłub: kadlubZTalii(),
    }),
  };
}

let ostatni = performance.now();
function petla(teraz: number) {
  const dt = Math.min((teraz - ostatni) / 1000, 0.05);
  ostatni = teraz;

  // ⏳ Złota Pauza Mistrza Adamusa: świat zwalnia o połowę, statek płynie normalnie.
  const dtSwiata = window.__gra.czas < zlotaPauzaDo ? dt * 0.5 : dt;
  morze.krok(dtSwiata);
  // 💛 Kurs Serca Kapitana: przez 8 s statek trzyma kurs, choćby ręka zwolniła ster.
  statek.krok(dt, window.__gra.czas < kursSercaDo ? { ...klawisze, w: true } : klawisze, cel);
  // ⚓ Kraniec mapy: statek nie wypływa poza kafelki — inaczej gra pokazuje puste morze bez mgły.
  const poz = statek.pozycja();
  poz.x = Math.max(-KRANIEC, Math.min(KRANIEC, poz.x));
  poz.z = Math.max(-KRANIEC, Math.min(KRANIEC, poz.z));
  // 🔥 Iskra w Kotle Flash Boba: szerszy krąg odkrycia, póki działa
  // 👁️ Ile widać: BAZA małej łodzi + to, co dokładają karty na pokładzie. Jedno miejsce na tę liczbę.
  const promien = 1 + talia.bonusy().promienOdkrycia + (window.__gra.czas < przyspieszenieDo ? 1 : 0);
  siatka.odkryj(poz.x, poz.z, promien);
  siatka.krok(dtSwiata);
  wyspy.odsloń((wx, wz) => !!siatka.kafelek(wx, wz)?.odkryty);
  wyspy.krok(dtSwiata);
  zaloga.krok(dt);
  obce.krok(dtSwiata, statek.pozycja());
  owoc.krok(dt);
  // 🪨 Brzegi i burty: ląd i cudzy kadłub zatrzymują statek, zamiast go przepuszczać.
  const kadlub = statek.pozycja();
  for (const w of wyspy.lista) {
    if (!w.odkryta) continue;
    const dx = kadlub.x - w.x;
    const dz = kadlub.z - w.z;
    const d = Math.hypot(dx, dz);
    const brzeg = w.promien + 1.2;
    if (d >= brzeg || d === 0) continue;
    kadlub.x = w.x + (dx / d) * brzeg;   // wypychamy na linię brzegu, nie teleportujemy
    kadlub.z = w.z + (dz / d) * brzeg;
    statek.zatrzymaj();
    cel = null;                           // autopilot nie dobija się do lądu w nieskończoność
    hud.dataset.brzeg = 'brzeg';
  }
  for (const z of obce.lista) {
    const dx = kadlub.x - z.pozycja.x;
    const dz = kadlub.z - z.pozycja.z;
    const d = Math.hypot(dx, dz);
    if (d >= 2.4 || d === 0) continue;
    kadlub.x = z.pozycja.x + (dx / d) * 2.4;
    kadlub.z = z.pozycja.z + (dz / d) * 2.4;
    statek.zatrzymaj();
    cel = null;
  }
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
  window.__gra.wyspy = wyspy.ileOdslonietych();
  window.__gra.rozbrojone = obce.ileRozbrojonych();
  window.__gra.obceBlisko = obce.ileBlisko(statek.pozycja(), 14);
  window.__gra.naPokladzie = talia.stan.pokład.length;
  window.__gra.wPlecaku = talia.stan.plecak.length;
  window.__gra.zaloga = talia.zaloga().length;
  window.__gra.promien = promien;
  window.__gra.maksPredkosc = statek.maks();
  window.__gra.koi = talia.stan.miejscZalogi + talia.bonusy().miejsceZalogi;
  hud.textContent = `Prędkość: ${v.toFixed(1)}/${statek.maks().toFixed(1)}  ·  Odkryte: ${window.__gra.odkryte}  ·  🏝️ ${window.__gra.wyspy}/24  ·  🏴 ${window.__gra.rozbrojone}/6` + (cel ? '  ·  🎯 kurs' : '');

  renderer.render(scena, kamera);
  requestAnimationFrame(petla);
}
requestAnimationFrame(petla);
