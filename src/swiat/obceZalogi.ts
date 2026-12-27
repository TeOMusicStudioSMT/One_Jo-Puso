/**
 * 🏴 Kto pływa po archipelagu: piraci, Marynarka, widma i wraki.
 *
 * Każdy statek ma krąg czujności (`czujnosc.ts`). Wpłyniesz w niego — załoga nabiera pewności, potem ściga, a burta w burtę zaczyna starcie.
 * Rozbrojona załoga gaśnie do spokojnego turkusu, traci krąg i zostaje na morzu jako ktoś, kogo można po prostu minąć.
 *
 * ⚠️ TU NIKT NIE STRZELA. Ten moduł mówi tylko, KTO dopłynął do burty. Co z tego wyniknie, rozstrzygają okno starcia, stół i Owoc.
 * Walka z dystansu i abordaż to Etap 2 (docs/GDD.md) — dopóki ich nie ma, gra o nich nie mówi.
 *
 * ⚠️ PIRACI TO WCIĄŻ TE SAME SZEŚĆ ZAŁÓG (`obca-1`…`obca-6`) w tych samych miejscach: zapisy znają je po id.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { poswiata } from '../oprawa/wspolne.ts';
import { zbudujLodz, type Lodz } from '../statek/lodz.ts';
import { utworzKilwater } from '../statek/kilwater.ts';
import { losowanie } from './losowanie.ts';
import { krokCzujnosci, nowaCzujnosc, promienDla, type Czujnosc } from './czujnosc.ts';
import { KLASY, poscig, type Klasa } from './listGonczy.ts';
import { utworzKrag, type Krag } from './krag.ts';
import type { Wrak } from './archipelag.ts';

export type RodzajStatku = 'piraci' | 'marynarka' | 'widmo' | 'wrak';
export interface ObcaZaloga {
  id: string;
  rodzaj: RodzajStatku;
  nazwa: string;
  pozycja: THREE.Vector3;
  rozbrojona: boolean;
  /** Ta załoga nie zaczepia: już z nią grano, dostała haracz albo odpływa. */
  spokojna: boolean;
  obiekt: THREE.Group;
  czujnosc: Czujnosc;
  /** Promień kręgu w tej chwili — dokładnie ten, który widać na wodzie. */
  promien: number;
  klasa?: Klasa;
}
export type WiescMorza = { typ: 'zauwazyl' | 'zgubil' | 'starcie' | 'widmo'; z: ObcaZaloga };
export interface OkoMorza {
  nasz: THREE.Vector3; predkosc: number;
  /** Załoga, z którą siedzimy przy stole: rzuca kotwicę i nie odpływa w pół rozdania. */
  stoi: string | null;
  /** Otwarte okno, ekran startowy albo pierwsze sekundy po wypłynięciu: nikt nikogo nie szuka. */
  cisza: boolean;
  gwiazdki: number;
  schronienie: { x: number; z: number; promien: number } | null;
  /** 0–0,3: o tyle mniejszy krąg mają wszyscy, którzy Cię szukają (galion statku). */
  ciszej?: number;
}
export interface ObceZalogi {
  lista: ObcaZaloga[];
  krok(dt: number, o: OkoMorza): WiescMorza[];
  /** Podprowadza najbliższych piratów w zasięg stołu (gałąź „stół karciany” na Drzewie Gier). */
  przywolaj(nasz: THREE.Vector3): void;
  ilePiratow(): number;
  ileRozbrojonych(): number;
  ileBlisko(nasz: THREE.Vector3, zasieg: number): number;
  /** Czy jakikolwiek okręt Marynarki właśnie Cię widzi albo ściga. */
  widziMarynarka(): boolean;
  /** Załoga daje spokój na `s` sekund i odsuwa się od burty. */
  odpusc(id: string, s: number, nasz: THREE.Vector3): void;
  /** Statek odpływa i znika we mgle (okręt po starciu, widmo z oddaną relikwią, przeszukany wrak). */
  zabierz(id: string): void;
  /** Które widmo jeszcze krąży (0–2). `null` = wszystkie oddały relikwie. */
  ustawWidmo(nr: number | null): void;
  usunWraki(ids: string[]): void;
}

const KRAG_PIRATOW = 7.5, KRAG_WIDMA = 6, KRAG_WRAKU = 3.6, BURTA = 3.5, WIDAC_KRAG = 30;
const PIRACI = ['Załoga Rudej Kotwicy', 'Bracia od Siedmiu Lin', 'Mewy z Czarnej Rafy', 'Ludzie Pustej Beczki', 'Załoga Krzywego Masztu', 'Dzieci Odpływu'];
const WIDMA = ['Statek widmo „Ostatni Dzwon”', 'Statek widmo „Umarła Fala”', 'Statek widmo „Zimna Lampa”'];
const roznica = (a: number, b: number) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

interface Cialo { lodz: Lodz; lampa: THREE.Mesh | null; blask: THREE.Sprite | null; krag: Krag; droga: number; faza: number; dl: number; predkosc: number; cel: THREE.Vector3 | null; karencja: number; odplywa: boolean; duch?: THREE.MeshStandardMaterial[]; widac: number; mgla?: THREE.Sprite[] }

export function utworzObceZalogi(scena: THREE.Scene, bok: number, ile: number, ziarno: number, wyspy: { x: number; z: number; promien: number }[], wraki: Wrak[], nazwy: readonly string[] = PIRACI): ObceZalogi {
  const lista: ObcaZaloga[] = [], ciala = new Map<string, Cialo>(), kraniec = bok / 2 - 6, kilwater = utworzKilwater(scena, 200), barwa = new THREE.Color(), losM = losowanie(ziarno * 977 + 3);

  function postaw(id: string, rodzaj: RodzajStatku, nazwa: string, x: number, z: number, kat: number, lodz: Lodz, dl: number, predkosc: number, promien: number, swiatlo = true): Cialo {
    const g = new THREE.Group(); g.add(lodz.g); let lampa: THREE.Mesh | null = null, blask: THREE.Sprite | null = null;
    if (swiatlo) { const y = dl * 1.1; lampa = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })); lampa.position.set(0, y, -0.1 * dl); g.add(lampa); blask = poswiata(0xffffff, 1.35, 0.7); blask.position.copy(lampa.position); g.add(blask); }
    // ⚠️ Krąg leży na scenie, nie na łodzi: przechył kadłuba chował połowę linii pod taflę
    const krag = utworzKrag(); scena.add(krag.mesh); g.position.set(x, 0, z); g.rotation.y = kat; scena.add(g);
    const c: Cialo = { lodz, lampa, blask, krag, droga: 0, faza: lista.length * 1.7, dl, predkosc, cel: null, karencja: 0, odplywa: false, widac: 1 };
    lista.push({ id, rodzaj, nazwa, pozycja: g.position, rozbrojona: false, spokojna: false, obiekt: g, czujnosc: nowaCzujnosc(), promien }); ciala.set(id, c); return c;
  }
  function usun(z: ObcaZaloga) { const c = ciala.get(z.id)!; scena.remove(z.obiekt, c.krag.mesh); ciala.delete(z.id); lista.splice(lista.indexOf(z), 1); }

  // ── 🏴 Piraci: łatane płótna i ciemne drewno; co trzecia załoga pływa Rdzawym Młynem (bryła z Katedry, łódź zostaje zapasem) ──
  const los = losowanie(ziarno), kr = bok / 2 - 10;
  for (let i = 0; i < ile; i++) {
    const lodz = zbudujLodz({ dlugosc: 2.5, drewno: [0x5f4436, 0x4a4a58, 0x6d4a34][i % 3], plotno: ['#b9a48c', '#8f8aa0', '#a8867c'][i % 3], znak: 'laty', proporzec: [0x6a3f8a, 0x2f6d74, 0x8a5a2a][i % 3] });
    let x = (los() * 2 - 1) * kr, z = (los() * 2 - 1) * kr; const odPortu = Math.hypot(x, z) || 1; if (odPortu < 24) { x *= 24 / odPortu; z *= 24 / odPortu; }   // ⚓ przy porcie startowym nikt nie czyha: odkąd załogi ścigają, dwie z nich dopadały nowego gracza w dziesięć sekund
    postaw(`obca-${i + 1}`, 'piraci', nazwy[i % nazwy.length], x, z, los() * Math.PI * 2, lodz, 2.5, 2.1 + (i % 4) * 0.25, KRAG_PIRATOW);
    const g = lista[lista.length - 1].obiekt;
    if (i % 3 === 2) new GLTFLoader().load('assety/rdzawy-mlyn.glb', (glb) => {
      const b = glb.scene, r = new THREE.Box3().setFromObject(b).getSize(new THREE.Vector3()), sk = 3 / Math.max(r.x, r.z); if (r.x > r.z) b.rotation.y = -Math.PI / 2; b.scale.setScalar(sk); b.updateMatrixWorld(true);
      const p = new THREE.Box3().setFromObject(b), c = p.getCenter(new THREE.Vector3()); b.position.set(-c.x, -p.min.y - 0.12, -c.z); b.traverse((o) => { o.castShadow = o.receiveShadow = true; }); g.add(b); lodz.g.visible = false;
    }, undefined, () => { /* bryły nie ma — zostaje łódź z desek */ });
  }

  // ── 🪵 Wraki: przechylone, bez żagla, z beczkami na wodzie ──
  const drewno = new THREE.MeshStandardMaterial({ color: 0x3d2d2a, roughness: 1 });
  for (const w of wraki) {
    const lodz = zbudujLodz({ dlugosc: 2.8, drewno: 0x4a3a33, znak: 'pusty', plotno: '#6b6257' }), l = losowanie(Math.round(w.x * 100 + w.z)); lodz.zagiel.visible = false;
    postaw(w.id, 'wrak', 'Wrak na mieliźnie', w.x, w.z, l() * 6.28, lodz, 2.8, 0, KRAG_WRAKU, false); const g = lista[lista.length - 1].obiekt; lodz.g.rotation.set(0.2, 0, 0.4); lodz.g.position.y = -0.12;
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(i % 2 ? new THREE.BoxGeometry(0.34, 0.2, 0.26) : new THREE.CylinderGeometry(0.13, 0.13, 0.34, 10), drewno), a = l() * 6.28, r = 1.5 + l() * 1.1; b.position.set(Math.cos(a) * r, 0.04, Math.sin(a) * r); b.rotation.set(l() * 3, l() * 3, 1.3); b.castShadow = true; g.add(b); }
  }

  // ── ⚓ Marynarka: biel, granat i kotwica na żaglu. Rodzi się we mgle, poza kadrem ──
  let nrOkretu = 0, odPosilku = 99, odRozkazu = 99; const rozkaz = new THREE.Vector3();
  const wolne = (x: number, z: number) => Math.abs(x) < kraniec && Math.abs(z) < kraniec && !wyspy.some((w) => Math.hypot(w.x - x, w.z - z) < w.promien + 3);
  const miejsce = (o: THREE.Vector3, od: number, do_: number) => { for (let i = 0; i < 40; i++) { const a = losM() * 6.28, r = od + losM() * (do_ - od), x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r; if (wolne(x, z)) return { x, z }; } return null; };
  function okret(g: number, nasz: THREE.Vector3) {
    const m = miejsce(nasz, 27, 38); if (!m) return; const p = poscig(g), klasa = p.klasy[Math.floor(losM() * p.klasy.length)], k = KLASY[klasa], lodz = zbudujLodz({ dlugosc: k.dlugosc, drewno: 0x33496b, plotno: '#eef0ec', znak: 'kotwica', proporzec: 0x2b5c9e });
    if (klasa === 'fregata' || klasa === 'liniowy') { const s = lodz.zagiel.parent!; for (const z of klasa === 'liniowy' ? [0.28, -0.42] : [0.26]) { const drugi = lodz.zagiel.clone(); drugi.position.z += z; drugi.scale.multiplyScalar(0.82); s.add(drugi); const maszt = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.016, 0.8, 6), drewno); maszt.position.set(0, 0.44, drugi.position.z + 0.02); s.add(maszt); } }
    postaw(`okret-${++nrOkretu}`, 'marynarka', k.nazwa, m.x, m.z, losM() * 6.28, lodz, k.dlugosc, p.predkosc, p.promien); lista[lista.length - 1].klasa = klasa;
  }

  // ── 👻 Widmo: zawsze najwyżej jedno. Pojawia się i gaśnie, a gdy długo nikt go nie znajdzie, wypływa gdzie indziej ──
  let widmo: number | null = null, odWidma = 0;
  function wypuscWidmo(nasz: THREE.Vector3): ObcaZaloga | null {
    if (widmo === null) return null; const m = miejsce(nasz, 24, 40); if (!m) return null;
    const lodz = zbudujLodz({ dlugosc: 3.2, drewno: 0x7fa8b8, plotno: '#cfe6ee', znak: 'pusty', proporzec: 0x9fc8d8 }), duch: THREE.MeshStandardMaterial[] = [];
    lodz.g.traverse((o) => { const me = o as THREE.Mesh; if (!me.isMesh) return; const s = me.material as THREE.MeshStandardMaterial, n = new THREE.MeshStandardMaterial({ map: s.map ?? null, color: 0x9fd4e4, emissive: 0x4fa3bd, emissiveIntensity: 0.55, transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }); me.material = n; me.castShadow = false; me.renderOrder = 7;   /* duch nie zapisuje głębi, więc mgła rysowana później zakryłaby go w całości */ duch.push(n); });
    const c = postaw(`widmo-${widmo + 1}`, 'widmo', WIDMA[widmo], m.x, m.z, losM() * 6.28, lodz, 3.2, 0.7, KRAG_WIDMA); c.duch = duch; c.mgla = []; const z = lista[lista.length - 1];
    for (let i = 0; i < 5; i++) { const s = poswiata(0x8fc4d8, 3.2 + i * 0.5, 0.2); s.position.set(Math.cos(i * 1.26) * 1.3, 0.5, Math.sin(i * 1.26) * 1.5); z.obiekt.add(s); c.mgla.push(s); }
    return z;
  }

  let czas = 0;
  const naMorzu = (r: RodzajStatku) => lista.filter((z) => z.rodzaj === r);
  return {
    lista,
    ilePiratow: () => naMorzu('piraci').length,
    ileRozbrojonych: () => lista.filter((z) => z.rodzaj === 'piraci' && z.rozbrojona).length,
    ileBlisko: (nasz, zasieg) => lista.filter((z) => z.rodzaj !== 'wrak' && !z.rozbrojona && z.pozycja.distanceTo(nasz) <= zasieg).length,
    przywolaj(nasz) { const z = lista.filter((x) => x.rodzaj === 'piraci' && !x.rozbrojona && !x.spokojna).sort((a, b) => a.pozycja.distanceTo(nasz) - b.pozycja.distanceTo(nasz))[0]; if (z && z.pozycja.distanceTo(nasz) > 10) z.pozycja.set(nasz.x + 6, 0, nasz.z - 6); },
    widziMarynarka: () => lista.some((z) => z.rodzaj === 'marynarka' && (z.czujnosc.stan === 'widzi' || z.czujnosc.stan === 'sciga')),
    odpusc(id, s, nasz) {
      const z = lista.find((x) => x.id === id), c = z && ciala.get(id); if (!z || !c) return; c.karencja = s; z.czujnosc = nowaCzujnosc();
      const dx = z.pozycja.x - nasz.x, dz = z.pozycja.z - nasz.z, d = Math.hypot(dx, dz) || 1; if (z.rodzaj !== 'wrak') { z.pozycja.x += (dx / d) * 1.6; z.pozycja.z += (dz / d) * 1.6; }
    },
    zabierz(id) { const z = lista.find((x) => x.id === id), c = z && ciala.get(id); if (!z || !c) return; z.spokojna = true; c.odplywa = true; if (z.rodzaj === 'wrak') usun(z); },
    ustawWidmo(nr) { widmo = nr; odWidma = 0; },
    usunWraki(ids) { for (const id of ids) { const z = lista.find((x) => x.id === id && x.rodzaj === 'wrak'); if (z) usun(z); } },
    krok(dt, o) {
      czas += dt; const wiesci: WiescMorza[] = [], p = poscig(o.gwiazdki); let burta: ObcaZaloga | null = null, jak = BURTA;

      if (!o.cisza) {
        // rozkaz: gdzie Marynarka teraz szuka. Im więcej gwiazdek, tym częściej i tym celniej
        odRozkazu += dt; odPosilku += dt; if (odRozkazu > p.rozkazCo) { odRozkazu = 0; const m = miejsce(o.nasz, 0, p.blad); if (m) rozkaz.set(m.x, 0, m.z); for (const z of naMorzu('marynarka')) ciala.get(z.id)!.cel = null; }
        const okrety = naMorzu('marynarka').filter((z) => !ciala.get(z.id)!.odplywa); if (okrety.length < p.okretow && odPosilku > p.posilkiCo) { odPosilku = 0; okret(o.gwiazdki, o.nasz); }
        if (okrety.length > p.okretow) { const z = okrety.find((x) => x.czujnosc.stan === 'spokoj'); if (z) { z.spokojna = true; ciala.get(z.id)!.odplywa = true; } }
        odWidma += dt; const w = naMorzu('widmo')[0]; if (!w && widmo !== null && odWidma > 45) { odWidma = 0; const n = wypuscWidmo(o.nasz); if (n) wiesci.push({ typ: 'widmo', z: n }); } else if (w && odWidma > 110 && w.pozycja.distanceTo(o.nasz) > 20 && !ciala.get(w.id)!.odplywa) { odWidma = 15; usun(w); }
      }

      for (const z of [...lista]) {
        const c = ciala.get(z.id)!, stoi = z.id === o.stoi, d = z.pozycja.distanceTo(o.nasz); c.karencja = Math.max(0, c.karencja - dt); if (z.rozbrojona && z.rodzaj !== 'piraci' && !c.odplywa) { z.spokojna = true; c.odplywa = true; }
        if (z.rodzaj === 'marynarka' && !c.odplywa) c.predkosc = p.predkosc;
        const baza = z.rodzaj === 'marynarka' ? p.promien : z.rodzaj === 'widmo' ? KRAG_WIDMA : z.rodzaj === 'wrak' ? KRAG_WRAKU : KRAG_PIRATOW, chce = z.rodzaj === 'wrak' ? baza : promienDla(baza, o.predkosc) * (1 - (o.ciszej ?? 0)); z.promien += (chce - z.promien) * Math.min(1, dt * 3);
        const schron = z.rodzaj === 'marynarka' && !!o.schronienie && Math.hypot(o.nasz.x - o.schronienie.x, o.nasz.z - o.schronienie.z) < o.schronienie.promien;
        const zaczepia = !z.spokojna && !z.rozbrojona && c.karencja <= 0 && !schron && (z.rodzaj !== 'marynarka' || o.gwiazdki > 0);

        if (z.rodzaj === 'wrak') { if (!o.cisza && zaczepia && d < z.promien) { if (d < jak + 0.2) { burta = z; jak = d; } } }
        else if (!stoi) {
          if (!o.cisza) {
            const zd = krokCzujnosci(z.czujnosc, d, z.promien, dt, zaczepia, z.rodzaj === 'marynarka' ? 14 + o.gwiazdki * 3 : undefined); if (zd) wiesci.push({ typ: zd, z });
            if (zaczepia && d < Math.min(jak, BURTA + (c.dl - 2.5) * 0.3) && z.czujnosc.stan !== 'odpuszcza') { burta = z; jak = d; }
          }
          // ster: ściga, płynie na rozkaz, odpływa we mgłę albo krąży leniwie po własnych wodach
          let v = 0.9, dokad: { x: number; z: number } | null = null;
          if (c.odplywa) { v = 2.6; dokad = { x: z.pozycja.x * 2 - o.nasz.x, z: z.pozycja.z * 2 - o.nasz.z }; }
          else if (o.cisza) v = z.rodzaj === 'marynarka' ? 0 : 0.9;
          else if (z.czujnosc.stan === 'sciga') { v = c.predkosc; dokad = o.nasz; }
          else if (z.czujnosc.stan === 'widzi') { v = c.predkosc * 0.45; dokad = o.nasz; }
          else if (z.rodzaj === 'marynarka') { if (!c.cel || z.pozycja.distanceTo(c.cel) < 3) { const m = o.gwiazdki ? miejsce(rozkaz, 0, 9) : miejsce(z.pozycja, 12, 30); if (m) c.cel = new THREE.Vector3(m.x, 0, m.z); } v = c.predkosc * (o.gwiazdki ? 0.85 : 0.8); dokad = c.cel; }
          if (dokad) { const chciany = Math.atan2(-(dokad.x - z.pozycja.x), -(dokad.z - z.pozycja.z)), r = roznica(chciany, z.obiekt.rotation.y); z.obiekt.rotation.y += Math.sign(r) * Math.min(Math.abs(r), 0.95 * dt); if (Math.abs(r) > 1.2) v *= 0.55; }
          else z.obiekt.rotation.y += (0.12 + (c.faza % 7) * 0.008) * dt;
          const s = Math.sin(z.obiekt.rotation.y), k = Math.cos(z.obiekt.rotation.y); z.pozycja.x = THREE.MathUtils.clamp(z.pozycja.x - s * v * dt, -kraniec - 4, kraniec + 4); z.pozycja.z = THREE.MathUtils.clamp(z.pozycja.z - k * v * dt, -kraniec - 4, kraniec + 4);
          // ląd omija każdy, także pod mgłą: ześlizguje się po brzegu, zamiast stawać
          for (const w of wyspy) { const dx = z.pozycja.x - w.x, dz = z.pozycja.z - w.z, q = Math.hypot(dx, dz), b = w.promien + 1.6; if (q < b && q > 0) { z.pozycja.x = w.x + (dx / q) * b + (-dz / q) * v * dt; z.pozycja.z = w.z + (dz / q) * b + (dx / q) * v * dt; } }
          c.droga += v * dt; if (c.droga > 0.5 && d < 40 && !c.duch) { c.droga = 0; kilwater.dodaj(z.pozycja.x + s * c.dl * 0.52, z.pozycja.z + k * c.dl * 0.52, c.dl * 0.3, 3); }
        }
        if (c.odplywa && (d > 34 || (c.duch && c.widac < 0.03))) { usun(z); continue; }

        if (z.rodzaj !== 'wrak') { z.pozycja.y = Math.sin(czas * 1.3 + c.faza) * 0.05; z.obiekt.rotation.z = Math.sin(czas * 1.1 + c.faza * 2) * 0.05; z.obiekt.rotation.x = Math.sin(czas * 0.8 + c.faza) * 0.03; c.lodz.krok(czas + c.faza, stoi ? 0.3 : z.czujnosc.stan === 'sciga' ? 1 : 0.7); }
        else z.pozycja.y = Math.sin(czas * 0.7 + c.faza) * 0.03;

        // barwy: turkus = cisza, bursztyn → czerwień = piraci, błękit = Marynarka, zimna biel = widmo, piasek = wrak
        const pewni = z.czujnosc.stan === 'sciga' ? 1 : z.czujnosc.miara, puls = 0.6 + 0.4 * Math.sin(czas * 6);
        if (z.rozbrojona) barwa.setRGB(0.25, 0.85, 0.78); else if (z.rodzaj === 'marynarka') barwa.setRGB(0.42 + 0.58 * pewni, 0.7 - 0.32 * pewni, 1 - 0.7 * pewni); else if (z.rodzaj === 'widmo') barwa.setRGB(0.62, 0.92, 1); else if (z.rodzaj === 'wrak') barwa.setRGB(0.95, 0.82, 0.55); else barwa.setRGB(1, 0.66 - 0.46 * pewni, 0.32 - 0.2 * pewni);
        const dalekoKrag = THREE.MathUtils.smoothstep(d - z.promien, 5, WIDAC_KRAG - 12), bezKregu = z.rozbrojona || z.spokojna || c.karencja > 0 || (z.rodzaj === 'marynarka' && !o.gwiazdki);
        if (c.duch) { const cel = c.odplywa ? 0 : 0.42 + 0.3 * Math.sin(czas * 0.55 + c.faza) + (d < 9 ? 0.25 : 0); c.widac += (Math.max(0, cel) - c.widac) * Math.min(1, dt * 1.4); for (const m of c.duch) m.opacity = c.widac * 0.8; for (const m of c.mgla!) m.material.opacity = c.widac * 0.16; }
        c.krag.mesh.position.set(z.pozycja.x, 0.09, z.pozycja.z); c.krag.ustaw({ promien: z.promien, miara: z.czujnosc.stan === 'sciga' ? 1 : z.czujnosc.miara, moc: bezKregu ? (z.rozbrojona ? 0.16 : 0) : (1 - dalekoKrag) * (z.rodzaj === 'wrak' ? 0.4 : 0.62) * (c.duch ? c.widac : 1), kolor: barwa, poscig: z.czujnosc.stan === 'sciga' });
        if (c.lampa) { (c.lampa.material as THREE.MeshBasicMaterial).color.copy(barwa).lerp(new THREE.Color(1, 1, 1), 0.35).multiplyScalar(2.6); c.blask!.material.color.copy(barwa); c.blask!.material.opacity = (z.rozbrojona ? 0.55 : 0.45 + 0.5 * pewni * puls) * (c.duch ? c.widac : 1); }
      }
      if (burta) wiesci.push({ typ: 'starcie', z: burta });
      return wiesci;
    },
  };
}
