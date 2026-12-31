// 🏴‍☠️ One Jo-Puso — krok 1: morze, kamera 2.5D i statek, który płynie.
import { jezyk, LOKALNY } from './jezyk/jezyk.ts';
import * as THREE from 'three';
import { utworzMorze } from './swiat/morze.ts';
import { utworzStatek } from './statek/statek.ts';
import { utworzSiatke } from './swiat/siatka.ts';
import { utworzWyspy } from './swiat/wyspy.ts';
import { utworzPasek, type DaneZalogi } from './zaloga/karty.ts';
import daneZalogi from './dane/zaloga.json';
import { utworzOwoc } from './zaloga/owoc.ts';
import { utworzObceZalogi } from './swiat/obceZalogi.ts';
import { utworzOknoTunelu } from './swiat/tunelUi.ts';
import { utworzRejestr, type MiejsceGry } from './minigames/registry.ts';
import { przyjmijKarty, type Karta } from './karty/model.ts';
import { utworzTalie } from './karty/talia.ts';
import { utworzPanelTalii } from './karty/pasekTalii.ts';
import { utworzStol, doStolu } from './stol/stol.ts';
import { rekaObcych, ileKartObcych, jednostronneEfekty } from './stol/taliaObcych.ts';
import { utworzOknoStolu } from './stol/stolUi.ts';
import pakietObcych from './dane/karty-obce.json';
import pakietRady from './dane/karty-rada7.json';
import { ktoNaWyspie } from './wyspa/spotkania.ts';
import { ulozPierscien, utworzPlansze, cenaBudynku, oplataZaCumowanie, RZUTY_NA_WIZYTE } from './wyspa/plansza.ts';
import { utworzOknoPlanszy, type SwiatPlanszy } from './wyspa/planszaUi.ts';
import pakietBudynkow from './dane/karty-budynki.json';
import pakietStatkow from './dane/karty-statki.json';
import { otworzPaczke, spioceEfekty, zlozPakiety, przetop, zIdOdbicia, doKarty, daSiePrzetopic, DO_PRZETOPU, DUBEL_NA_DUBLONY, KART_W_PACZCE, type Pakiet } from './karty/pakiet.ts';
import { utworzOknoPaczki, type WierszDubla } from './karty/paczkaUi.ts';
import { type OpcjeStatku } from './statek/statek.ts';
import pakietStartowy from './dane/karty-start.json';
import { zapisz, wczytaj, skasuj, oczyscMorze, KLUCZ, doBase64, zBase64, WERSJA, type Zapis, type SwiatZapisu } from './zapis/zapis.ts';
import { utworzPasekZapisu } from './zapis/zapisUi.ts';
import './oprawa/styl.css';
import { utworzNiebo } from './oprawa/niebo.ts';
import { utworzKamere } from './oprawa/kamera.ts';
import { utworzSalwy } from './oprawa/salwa.ts';
import { SWIAT as OPRAWA } from './oprawa/wspolne.ts';
import { utworzPulpit } from './ui/hud.ts';
import { utworzEkranStartu } from './start/ekran.ts';
import { utworzRadio } from './muzyka/radio.ts';
import { AI_DOSTEPNE, czytajSilnik, type Silnik } from './ai/silnik.ts';
import { Towarzysz, type Decyzja } from './ai/towarzysz.ts';
import { Sternik, type Powod } from './ai/sternik.ts';
import { utworzPanelTowarzysza } from './ai/panel.ts';
import type { Stol } from './stol/stol.ts';
import pakietRelikwii from './dane/karty-relikty.json';
import type { ObcaZaloga } from './swiat/obceZalogi.ts';
import { gwiazdki, ogranicz, ZA_CO, CHWILA_CISZY, CHWILA_PRZY_BAZIE, KLASY, lupMarynarki, mandat } from './swiat/listGonczy.ts';
import { CENA_FLAGI, CENA_KUPNA, CENA_NAPRAWY, CENA_SPRZEDAZY, lada, TYPY, ulozWraki } from './swiat/archipelag.ts';
import { IKONA_TYPU } from './swiat/znakiWysp.ts';
import { utworzOknoWyboru, type Opcja } from './ui/oknoWyboru.ts';
import { utworzMape } from './swiat/mapaUi.ts';
import { utworzList } from './swiat/listUi.ts';
import { utworzZagrozenia } from './swiat/zagrozenia.ts';
import { utworzLoch, KOMNAT } from './minigames/loch/loch.ts';
import { utworzOknoLochu } from './minigames/loch/lochUi.ts';
import { utworzArmaty } from './minigames/armaty/armatyUi.ts';
import type { WygladOkretu } from './minigames/armaty/scena.ts';
import { utworzAbordaz } from './minigames/abordaz/abordazUi.ts';
import { POKLAD, rozstaw } from './minigames/abordaz/abordaz.ts';
import { KSZTALTY, sprawdzArene, type Arena } from './minigames/abordaz/arena.ts';
import pierwszaArena from './dane/arena-pierwsza.json';
import { losowanie } from './swiat/losowanie.ts';
import { ustawPalete } from './oprawa/wspolne.ts';
import { utworzWrota } from './swiat/wrota.ts';
import { utworzPrzeprawe } from './minigames/przeprawa/przeprawaUi.ts';
import { utworzOknoBazy } from './przygoda/bazaUi.ts';
import { czegoBrak, kosztBudynku, OCHRONA, OPISY, SCHRONIENIE, STYGNIE, WZROK_WIEZY, zaplac } from './przygoda/baza.ts';
import { miejsceWrot, MORZA, morzeNr } from './przygoda/kartyMorz.ts';
import { ktoreMorze, oczyscPrzygode, przejdz, swiatMorza } from './przygoda/przygoda.ts';
import { gdzieDryfuje, dary, rozbij, wylow } from './przygoda/rozbitek.ts';
import { utworzRozbitka } from './swiat/rozbitek.ts';
import { naWode, utworzZnak } from './swiat/znakiSkarbow.ts';
import { oddajWrak, oplacWyzwanie, stanSkarbow, wykopSkarb, zaplacWstep, znajdzMape, type StanSkarbow } from './statek/skarbySkarbca.ts';
import type { ZrodloMapy } from './statek/ladownia.ts';
import { dopiszDoAtlasu, GATUNKI, gatunek, wartosc } from './minigames/polow/polow.ts';
import { utworzPolow } from './minigames/polow/polowUi.ts';
import { utworzSwiatla, type Przeciwnik } from './minigames/swiatla/swiatlaUi.ts';
import { utworzHak } from './minigames/hak/hakUi.ts';
import { cudzyKapitan, doPortu, statekNaMorzu, uratowaniGdzieIndziej, wylowCudzego, wyslijDziennik, zglosRatunek, zglosRozbicie, type CudzyKapitan } from './statek/skarbiecStatkow.ts';
import { dlugoscZModulow, type PoziomyModulow } from './statek/wygladModulow.ts';
import { dopisz, MATERIALY, modul, napraw, nowyStatek, probyStatku, uszkodz, wczytajStatek, nazwaMaterialu, wymien, type Dorobek, type Miejsce, type Zapas } from './statek/statekGrv.ts';

// 🏃 `?bieg=1` — Bieg Sprawnościowy mostu: model gra sam, bez cudzego zapisu, z kośćmi z ziarna, żeby każdy dostał to samo morze.
const PAR = new URLSearchParams(location.search);
const BIEG = PAR.has('bieg') && AI_DOSTEPNE;
function losZZiarna(ziarno: number): () => number { let a = ziarno >>> 0; return () => { a += 0x6d2b79f5; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Kości, paczki i karty rywala. Obraz (iskry, fale) losuje sobie osobno i nie przesuwa tej kolejki. */
const los = BIEG ? losZZiarna(Number(PAR.get('ziarno')) || 7) : Math.random;

// 🗺️ Która karta morza. Czytane przed budową świata, bo od niej zależą ziarna, nazwy i barwy.
const NR_MORZA = BIEG ? 1 : ktoreMorze((() => { try { return localStorage.getItem(KLUCZ); } catch { return null; } })()), KARTA = morzeNr(NR_MORZA);
if (KARTA.paleta) ustawPalete(KARTA.paleta);
const kontener = document.getElementById('gra')!;
const hud = document.getElementById('hud')!;

const scena = new THREE.Scene();
const kamera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 400);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
// ⚠️ Powyżej 1.5 obraz jest nie do odróżnienia, a karta liczy prawie dwa razy więcej pikseli.
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
kontener.appendChild(renderer.domElement);

// 🌅 Oprawa: niebo ze światłem, trzy ujęcia kamery i salwy świateł. Nic z tego nie rozstrzyga zasad.
const niebo = utworzNiebo(renderer, scena);
const rezyser = utworzKamere(kamera, renderer.domElement);
const salwy = utworzSalwy(scena);
const pulpit = utworzPulpit(hud);
const radio = utworzRadio((t) => pulpit.powiedz(t, 'nuta'));

const morze = utworzMorze(scena);
// 🗺️ Bok siatki w kafelkach. Zmierzone: przy 80 statek wypływał poza planszę w kilkanaście sekund
// i mgła znikała z ekranu — nie dlatego, że ją odkrył, tylko dlatego, że był już poza mapą.
const BOK_SIATKI = 160;
const KRANIEC = BOK_SIATKI / 2 - 1;
// 💾 Ziarna świata w JEDNYM miejscu: zapis nosi je ze sobą i odmawia wczytania, gdy się
// rozminą. Statek z innego świata wylądowałby na środku wyspy, której tam dziś nie ma.
const ZIARNO_WYSP = KARTA.ziarnoWysp;
const ZIARNO_OBCYCH = KARTA.ziarnoObcych;
const SWIAT: SwiatZapisu = swiatMorza(NR_MORZA, BOK_SIATKI);
const siatka = utworzSiatke(scena, BOK_SIATKI);
// 🏝️ 24 wyspy na archipelag; to samo ziarno = ten sam świat po odświeżeniu
const wyspy = utworzWyspy(scena, BOK_SIATKI, 24, ZIARNO_WYSP, KARTA.wyspy);

// 🎒 Talia gracza. Zaczynamy SAMI: mała łódź, luneta, mapa i JEDNA koja — Rada 7 jest do zebrania.
// Karty odrzucone przez widełki mówią o tym w konsoli — cicho nic nie wypada z gry.
const { karty: startowe, odrzucone } = przyjmijKarty(pakietStartowy.karty, pakietStartowy.pakiet);
if (odrzucone.length) console.warn('🃏 karty odrzucone przy starcie:', odrzucone);
const talia = utworzTalie(startowe, 1);
talia.zaladuj('luneta-mglistego-poranka');
talia.zaladuj('lodz-pierwszego-poranka');

/**
 * ⛵ Kadłub z karty `statek` leżącej na pokładzie. Bez takiej karty gracz dryfuje na tratwie —
 * i dokładnie tak to wygląda, zamiast dawać mu po cichu poprzedni statek.
 */
/** 🔩 Moduły statku, który teraz płynie. Statek ze Skarbca GRV wygląda tak, jak go zbudowano, więc bryła z karty mu nie przykrywa roboty. */
let wygladModulow: { moduly: PoziomyModulow; zeSkarbca: boolean } | null = null, wygladKlucz = '';
function kadlubZTalii(): OpcjeStatku {
  const k = talia.stan.pokład.find((x) => x.rodzaj === 'statek'), karta = k?.bryla?.dlugosc ?? 1.4, w = wygladModulow, plik = w?.zeSkarbca ? null : k?.bryla?.plik ?? null;
  return { dlugosc: w && !plik && (k || w.zeSkarbca) ? dlugoscZModulow(Math.min(karta, 3), w.moduly) : karta, bryla: plik, latarnia: k?.bryla?.latarnia ?? false, moduly: w && (k || w.zeSkarbca) ? w.moduly : undefined };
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
  if (k.id === 'mistrz-pauzy') zlotaPauzaDo = window.__gra.czas + 5;                             // Złota Pauza
  // ⚠️ Oddi i Jadziunia czekają na systemy, których jeszcze nie ma (zapis gry, stół karciany).
  // Ich karty NIC nie robią i mówią to wprost w podpowiedzi — zamiast udawać, że działają.
  hud.dataset.zdolnosc = k.zdolnosc ?? '';
});
let przyspieszenieDo = 0;

/** Kto stoi na pokładzie i ile koi jest wolnych. Jedno miejsce, z którego pasek bierze prawdę. */
let statekZaloga: ReturnType<typeof utworzStatek>['zaloga'] | null = null;
function odswiezZaloge() {
  const na = talia.zaloga().map((k: Karta) => {
    const z = ksiegaZdolnosci.get(k.id);
    return { id: k.id, imie: k.nazwa, rola: z?.rola ?? 'Załoga', opis: k.opis, zdolnosc: z?.zdolnosc, odnowienie_s: z?.odnowienie_s, obraz: k.obraz ?? null };
  });
  zaloga.odswiez(na, talia.stan.miejscZalogi + talia.bonusy().miejsceZalogi);
  statekZaloga?.ustaw(na.map((k) => k.id));
}

// 🏴 Obce zalogi i Owoc — rdzen tej gry: starcie, ktore przestaje byc starciem.
const wraki = ulozWraki(5, BOK_SIATKI, ZIARNO_WYSP, wyspy.lista);
const obce = utworzObceZalogi(scena, BOK_SIATKI, 6, ZIARNO_OBCYCH, wyspy.lista, wraki, KARTA.piraci);
const owoc = utworzOwoc(scena, daneZalogi.owoc?.odnowienie_s ?? 45);
function uzyjOwocu(): number {
  // ⚠️ Gotowość sprawdzamy PRZED użyciem. Po `uzyj` owoc ZAWSZE odpoczywa, więc pytanie o nią potem
  // kazało grze mówić „owoc odpoczywa" nawet wtedy, gdy właśnie zadziałał i nikogo nie było w zasięgu.
  const bylGotowy = owoc.gotowy(), przed = new Set(obce.lista.filter((z) => z.rozbrojona).map((z) => z.id));
  const ile = owoc.uzyj(statek.pozycja(), obce.lista.filter((z) => z.rodzaj !== 'wrak'), owoc.zasiegBazowy() + talia.bonusy().zasiegOwocu);
  window.__gra.rozbrojone = obce.ileRozbrojonych();
  hud.dataset.owoc = !bylGotowy ? 'owoc odpoczywa' : ile ? 'zywa cisza x' + ile : 'nikogo w zasiegu';
  for (const z of [...obce.lista]) if (z.rozbrojona && !przed.has(z.id)) poCiszy(z);
  return ile;
}
addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== (daneZalogi.owoc?.klawisz ?? 'f').toLowerCase()) return;
  uzyjOwocu();
});
let kursSercaDo = 0;
let zlotaPauzaDo = 0;
// 🧭 Przygoda: statek w formacie GRV, ładownia, budynki bazy i karty mórz (docs/STATEK-GRV.md).
const nowyKadlub = () => ({ id: `statek-${[...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, '0')).join('')}`, nazwa: 'Poranna Latarnia', kiedy: new Date().toISOString() });
let przygoda = oczyscPrzygode(null, NR_MORZA, null, wyspy.lista.length, nowyKadlub());
const statek = utworzStatek(scena, kadlubZTalii(), () => talia.bonusy().predkosc + przygoda.statek.statystyki.predkosc);
statekZaloga = statek.zaloga;

// 🎒 Panel talii: pokład i plecak. Każda zmiana od razu przekłada się na kadłub i koje —
// karta, która zmienia liczby dopiero po restarcie, nie jest kartą, tylko ustawieniem.
const panelTalii = utworzPanelTalii(talia, () => { statek.przebuduj(kadlubZTalii()); odswiezZaloge(); });
/** Jedna droga po każdej zmianie talii: kadłub, koje i panel. */
function poZmianieTalii() { statek.przebuduj(kadlubZTalii()); odswiezZaloge(); panelTalii.odswiez(); }
odswiezZaloge();

// 📦 Paczka dnia od stada. Paczka, która nie przeszła widełek, NIE WCHODZI do gry — i mówi,
// dlaczego. Efekty, których gra jeszcze nie wykonuje, wypisujemy w konsoli zamiast udawać, że działają.
// Każdy `pakiet-*.json` wchodzi sam: brama w Hubie dokłada plik, a gra bierze go przy najbliższym buildzie.
const { pakiet: pakietDnia, odrzucone: odrzuconePaczki } = zlozPakiety(import.meta.glob('./dane/pakiet-*.json', { eager: true, import: 'default' }));
for (const o of odrzuconePaczki) console.warn(`📦 ${o.plik}:`, o.powody);
if (pakietDnia) {
  const spiace = spioceEfekty(pakietDnia);
  if (spiace.length) console.info('📦 efekty z paczki, których gra jeszcze NIE wykonuje:', spiace.join(', '));
}
const oknoPaczki = utworzOknoPaczki();

// ⚗️ Alchemia Przetopu: duble leżą na stosie, a trzy z nich przetapiają się w jedną sztukę
// odbicie wyżej. Dubel nie jest śmieciem — jest rudą. Suwerenny nie ma dokąd iść, więc idzie w złoto.
const stosDubli = new Map<string, number>();

function obslugaDubla(karta: Karta): WierszDubla {
  const r = karta.rzadkosc;
  if (!daSiePrzetopic(r) || !pakietDnia) {
    window.__gra.dublony += DUBEL_NA_DUBLONY[r];
    return { karta, tekst: `wyżej już nic nie ma → +${DUBEL_NA_DUBLONY[r]} dublonów` };
  }
  const stos = (stosDubli.get(karta.id) ?? 0) + 1;
  const { sztuk, reszta, na } = przetop(stos, r);
  const rozlozone = zIdOdbicia(pakietDnia, karta.id);
  const wyzej = sztuk && na && rozlozone ? doKarty(rozlozone.karta, na, pakietDnia.dzien) : null;
  if (wyzej) {
    stosDubli.set(karta.id, reszta);
    talia.dodaj(wyzej);
    return { karta, tekst: `⚗️ trzy duble przetopione w: ${wyzej.nazwa}` };
  }
  stosDubli.set(karta.id, stos);
  // ⚠️ Złoto to WYBÓR, nie domyślna droga: kto woli mieć teraz niż mieć lepiej, klika sam.
  return {
    karta,
    tekst: `na stos do przetopu: ${stos}/${DO_PRZETOPU}`,
    zloto: {
      dublony: DUBEL_NA_DUBLONY[r],
      wez: () => {
        const teraz = stosDubli.get(karta.id) ?? 0;
        if (teraz <= 0) return;
        stosDubli.set(karta.id, teraz - 1);
        window.__gra.dublony += DUBEL_NA_DUBLONY[r];
      },
    },
  };
}

/** Paczka za konkretną rzecz, którą gracz zrobił — nigdy „za nic" i nigdy sama z siebie. */
function dajPaczke(powod: string, ile = KART_W_PACZCE) {
  if (!pakietDnia) return;
  const mam = new Set([...talia.stan.plecak, ...talia.stan.pokład].map((k) => k.id));
  const paczka = otworzPaczke(pakietDnia, mam, los, ile);
  for (const k of paczka.karty) talia.dodaj(k);
  const duble = paczka.duble.map((d) => obslugaDubla(d.karta));
  poZmianieTalii();
  oknoPaczki.pokaz(paczka.karty, duble, powod);
  window.__gra.paczki += 1;
}

// 🎴 Stół karciany. Spotkanie z obcą załogą ma trzy drogi: Owoc (F), stół (T) albo minąć.
const { karty: pulaObcych, odrzucone: odrzuconeObce } = przyjmijKarty(pakietObcych.karty, pakietObcych.pakiet);
if (odrzuconeObce.length) console.warn('🃏 karty obcych odrzucone:', odrzuconeObce);
// 🏴 Obca załoga gra TYLKO efektami, które rozstrzygają się w starciu — premii nie ma gdzie
// wykonać po jej stronie. Karta z takim efektem dalej jest dobrą zdobyczą dla GRACZA,
// ale w ręce bota byłaby napisem, więc gra mówi o tym wprost.
const jednostronne = jednostronneEfekty(pulaObcych);
if (jednostronne.length) console.warn('🏴 karty obcych z efektem, którego bot nie wykona:', jednostronne.join(', '));
// 🎥 Przy stole kamera schodzi do wody i pokazuje OBIE łodzie; po stole wraca nad planszę.
let rywalStolu: string | null = null;
let poStole: (() => void) | null = null;
let stolTeraz: Stol | null = null;
/** 📊 Wynik wyprawy do Biegu: zdobyte przy stołach i na wyspach w tej sesji. */
const licznik = { stoly: 0, wygrane: 0, pokoje: 0, wizyty: 0, budynki: 0 };
const oknoStolu = utworzOknoStolu(() => { rywalStolu = null; stolTeraz = null; radio.nastroj('rejs'); document.body.classList.remove('przy-stole'); rezyser.przejdz('rejs', 1.8); const f = poStole; poStole = null; f?.(); });
// ⚠️ Z JEDNĄ ZAŁOGĄ GRA SIĘ RAZ. Bez tego gracz zawracałby do tej samej łodzi po kolejną kartę
// — stół przestałby być spotkaniem, a stałby się automatem do monet.
const ograne = new Set<string>();
// 🎴→🏝️ Co stół wyniósł poza stół i czeka na najbliższą wyspę. Zużywa się przy wizycie,
// nie leży w nieskończoność — karta ma działać raz, a nie być stałą premią.
const zeStolu = {
  rzutKostka: 0, podwojnyTarg: 0, dodatkowyRuch: 0, uciszenieSztormu: 0, bezCofania: 0,
  ignorujUjemne: 0, ujemneNaPremie: 0, darmoweCumowanie: 0, skokDoPortu: 0, wyborKierunku: 0,
};
// 🌀 Przejścia Kwantowym Tunelem czekają NA MORZU, nie na wyspie — tunel jest drogą, nie polem.
let tunele = 0;
const oknoTunelu = utworzOknoTunelu();
/**
 * 🗺️ Mapa Jo-Puso ma CZTERY fragmenty.
 *
 * ⚠️ Liczba wzięta z tego, co w grze da się zrobić: obcych załóg jest sześć, a z jedną gra się raz,
 * więc siedem fragmentów byłoby obietnicą bez pokrycia. Cztery da się złożyć — i dlatego są cztery.
 */
const FRAGMENTOW_MAPY = 4;
let fragmentyMapy = 0;

/**
 * 🗺️ Fragment mapy pokazuje wyspę NAJDALSZĄ od statku — mapa pokazuje to, czego sam byś nie
 * dopłynął. Tym różni się od sekretu wyspy, który odsłania najbliższą. Pełna mapa stawia na
 * swoich miejscach wszystkie pozostałe wyspy; otwarte morze zostaje zamglone, bo odkrywanie
 * morza jest nagrodą za żeglowanie, nie za mapę.
 */
function dolozFragmenty(ile: number): string[] {
  const slowa: string[] = [];
  for (let i = 0; i < ile; i++) {
    if (fragmentyMapy >= FRAGMENTOW_MAPY) { slowa.push('mapa Jo-Puso jest już pełna'); continue; }
    fragmentyMapy += 1;
    const poz = statek.pozycja();
    const daleka = wyspy.lista.filter((w) => !w.odkryta)
      .sort((a, b) => Math.hypot(b.x - poz.x, b.z - poz.z) - Math.hypot(a.x - poz.x, a.z - poz.z))[0];
    if (daleka) siatka.odkryj(daleka.x, daleka.z, Math.ceil(daleka.promien) + 1);
    if (fragmentyMapy >= FRAGMENTOW_MAPY) {
      let reszta = 0;
      for (const w of wyspy.lista) {
        if (w.odkryta) continue;
        siatka.odkryj(w.x, w.z, Math.ceil(w.promien) + 1);
        reszta += 1;
      }
      slowa.push(`🗺️ MAPA JO-PUSO PEŁNA — ${reszta} ${reszta === 1 ? 'wyspa' : 'wysp'} na swoich miejscach`);
    } else {
      slowa.push(`🗺️ fragment mapy ${fragmentyMapy}/${FRAGMENTOW_MAPY}${daleka ? ' — daleka wyspa na mapie' : ''}`);
    }
  }
  return slowa;
}
// 🏝️→🎴 ...i w drugą stronę: co wyspa odnosi do stołu. Dziś jedno — kara ze sztormu zamieniona
// przez Kociołek Jadziuni w siłę następnej karty.
const naStol = { silaNastepnej: 0 };

/** Najbliższa załoga, z którą da się usiąść do kart: nierozbrojona, nieograna i w zasięgu. */
function zalogaDoStolu(zasieg = 12): { id: string; dystans: number } | null {
  let najblizsza: { id: string; dystans: number } | null = null;
  for (const z of obce.lista) {
    if (z.rozbrojona || z.rodzaj === 'wrak' || z.spokojna || ograne.has(z.id)) continue;
    const d = z.pozycja.distanceTo(statek.pozycja());
    if (d > zasieg) continue;
    if (!najblizsza || d < najblizsza.dystans) najblizsza = { id: z.id, dystans: d };
  }
  return najblizsza;
}

/** `id` podaje okno starcia; bez niego siadamy z najbliższą załogą (klawisz T). */
function otworzStol(id?: string): string {
  if (oknoStolu.otwarty()) return 'stół już stoi';
  const z = id ? { id, dystans: 0 } : zalogaDoStolu();
  if (!z) return 'nikogo do kart w pobliżu';
  // ręka gracza = to, czym NAPRAWDĘ dysponuje: karty z pokładu i plecaka, które mają co robić przy stole
  const moja = [...talia.stan.pokład, ...talia.stan.plecak].filter(doStolu);
  if (!moja.length) return 'nie masz czym grać';
  const ichLodz = obce.lista.find((x) => x.id === z.id)!;
  const nazwa = ichLodz.rodzaj === 'wrak' ? 'Rabusie z wraku' : ichLodz.nazwa;
  // ⚪ Premia przyniesiona z wyspy wchodzi do stołu i tu się zużywa — nie wraca na następny.
  // 🂠 Ręka obcej załogi ma SWÓJ rozmiar (3–5 z jej ziarna) — przy jednych stołach jest ciaśniej
  // niż przy innych, a karty od równoważenia zasobów mają co wyrównywać.
  const stol = utworzStol(moja, rekaRywala(ichLodz), los, { silaNastepnej: naStol.silaNastepnej });
  // ⚠️ Zużywamy ją dopiero wtedy, gdy stół NAPRAWDĘ staje. Stół, którego nie ma, nie bierze premii.
  if (!stol.stan().rekaPrzeciwnika.length) return 'oni nie mają czym grać';
  naStol.silaNastepnej = 0;
  ograne.add(z.id);
  rywalStolu = z.id;
  stolTeraz = stol;
  radio.nastroj('stol');
  cel = null;
  statek.zatrzymaj();
  document.body.classList.add('przy-stole');
  rezyser.przejdz('stol', 1.9, ichLodz.pozycja);
  oknoStolu.otworz(stol, nazwa, ({ zwyciezca, stawka }) => {
    licznik.stoly += 1; if (zwyciezca === 'gracz') licznik.wygrane += 1; else if (zwyciezca === 'cisza') licznik.pokoje += 1;
    if (stawka?.od === 'przeciwnik') talia.dodaj(pulaObcych.find((k) => k.id === stawka.karta.id) ?? stawka.karta);
    if (stawka?.od === 'gracz') talia.usun(stawka.karta.id);
    poStole = () => poKartach(ichLodz, (zwyciezca ?? 'cisza') as 'gracz' | 'przeciwnik' | 'cisza');
    // ✨ Dopiero teraz wykonujemy to, co karty obiecały poza stołem — stół liczy, gra robi.
    const p = stol.premie();
    if (p.dublony) window.__gra.dublony += p.dublony;
    // ⚠️ Mgła odsuwa się DALEJ, niż sięga wzrok. Zmierzone na ekranie: odkrywanie promienia 2 przy
    // statku, który i tak widzi na 2, nie odkrywało ani jednego kafelka — karta nie robiła nic.
    if (p.mgla) siatka.odkryj(statek.pozycja().x, statek.pozycja().z, 1 + talia.bonusy().promienOdkrycia + p.mgla);
    for (let i = 0; i < p.sekretWyspy; i++) {
      const w = wyspy.lista.find((x) => !x.odkryta);
      if (w) siatka.odkryj(w.x, w.z, Math.ceil(w.promien) + 1);
    }
    // ⚪ Światło dochodzi od razu — nie czeka na wyspę, bo nie jest premią do kości, tylko walutą.
    if (p.swiatlo) window.__gra.swiatlo += p.swiatlo;
    // ⚡ Naprawa też dzieje się teraz: połamany żagiel ma znowu liczyć, zanim gracz wypłynie.
    const naprawione: string[] = [];
    for (let i = 0; i < p.naprawa; i++) {
      const k = talia.napraw();
      if (k) naprawione.push(k.nazwa);
    }
    zeStolu.rzutKostka += p.rzutKostka;
    zeStolu.podwojnyTarg += p.podwojnyTarg;
    zeStolu.dodatkowyRuch += p.dodatkowyRuch;
    zeStolu.uciszenieSztormu += p.uciszenieSztormu;
    zeStolu.bezCofania += p.bezCofania;
    zeStolu.ignorujUjemne += p.ignorujUjemne;
    zeStolu.ujemneNaPremie += p.ujemneNaPremie;
    zeStolu.darmoweCumowanie += p.darmoweCumowanie;
    zeStolu.skokDoPortu += p.skokDoPortu;
    zeStolu.wyborKierunku += p.wyborKierunku;
    // 🌀 Tunel dochodzi od razu: jest drogą po morzu, a nie premią czekającą na wyspę.
    tunele += p.tunel;
    // 🕊️ Rozbrojone spotkanie gaśnie NA MORZU — tak samo jak po Owocu. Dzięki temu Światło i paczka
    // za pokój idą tą samą drogą, którą już sprawdziliśmy, a nie drugą, osobną i nieprzetestowaną.
    if (p.rozbrojenie) {
      const zal = obce.lista.find((x) => x.id === z.id);
      if (zal) zal.rozbrojona = true;
    }
    const mapa = dolozFragmenty(p.fragmentMapy);
    const wyniesione = [
      p.dublony ? `+${p.dublony} dublonów` : '',
      p.swiatlo ? `+${p.swiatlo} Światła` : '',
      p.mgla ? `mgła −${p.mgla}` : '',
      p.sekretWyspy ? 'sekret wyspy' : '',
      p.rzutKostka ? `+${p.rzutKostka} do kości` : '',
      p.podwojnyTarg ? 'podwójny Targ' : '',
      p.dodatkowyRuch ? `+${p.dodatkowyRuch} rzut` : '',
      p.uciszenieSztormu ? `uciszenie sztormu x${p.uciszenieSztormu}` : '',
      p.bezCofania ? 'sztorm Cię nie cofnie' : '',
      p.ignorujUjemne ? 'sztorm nic nie zabierze' : '',
      p.ujemneNaPremie ? 'kara ze sztormu → +2 siły' : '',
      naprawione.length ? `naprawione: ${naprawione.join(', ')}` : '',
      p.dodatkowaKarta ? `+${p.dodatkowaKarta} karta z puli za pokój` : '',
      p.rozbrojenie ? '🕊️ spotkanie rozbrojone — ta załoga już nie jest obca' : '',
      ...mapa,
      p.darmoweCumowanie ? `darmowe cumowanie x${p.darmoweCumowanie}` : '',
      p.skokDoPortu ? `przeskok na Port x${p.skokDoPortu}` : '',
      p.wyborKierunku ? `wybór kierunku x${p.wyborKierunku}` : '',
      p.tunel ? `🌀 tunel x${p.tunel}` : '',
      // ⚠️ Naprawa, która nie miała czego naprawić, mówi to wprost — zamiast milczeć jak sukces.
      p.naprawa && !naprawione.length ? 'nic nie było połamane' : '',
    ].filter(Boolean).join(' · ');
    poZmianieTalii();
    hud.dataset.stol = `${nazwa}: ${zwyciezca === 'gracz' ? 'stół jest Twój' : zwyciezca === 'przeciwnik' ? 'tym razem oni' : 'żywa cisza'}${wyniesione ? `. ${wyniesione}` : ''}`;
    // ✨ Promień Sojuszu · 0.00G: za spotkanie, które skończyło się pokojem, idzie karta Z PULI DNIA —
    // tą samą drogą co paczka, więc dubel trafia na stos do przetopu, a nie znika po cichu.
    if (p.dodatkowaKarta) dajPaczke('Za spotkanie, które skończyło się pokojem.', p.dodatkowaKarta);
  }, (wynik) => salwy.pokaz(statek.pozycja(), ichLodz.pozycja, wynik, () => rezyser.wstrzas(wynik === 'przeciwnik' ? 0.9 : 0.45)));
  return `stół z ${nazwa}`;
}

/** 🎴 Ręka rywala. Większy okręt siada z pełniejszą ręką i mocniejszymi kartami; reszta zasad jest ta sama. */
function rekaRywala(z: ObcaZaloga): Karta[] {
  const k = z.klasa ? KLASY[z.klasa] : null, reka = rekaObcych(pulaObcych, z.id, k?.kart ?? ileKartObcych(z.id));
  return k?.sila ? reka.map((x) => ({ ...x, przyStole: { ...x.przyStole, sila: Math.min(8, (x.przyStole?.sila ?? 0) + k.sila) } })) : reka;
}

// ── ⛵ ŻYWE MORZE (Etap 1): list gończy, starcia, widma, wraki, brzegi i baza ──
const { karty: pulaRelikwii, odrzucone: odrzuconeRelikwie } = przyjmijKarty(pakietRelikwii.karty, pakietRelikwii.pakiet);
if (odrzuconeRelikwie.length) console.warn('🃏 relikwie odrzucone:', odrzuconeRelikwie);
const stanMorza = oczyscMorze(null, wyspy.lista.length);
const lochy = new Map<number, number>();
const oknoStarcia = utworzOknoWyboru('starcie'), oknoBrzegu = utworzOknoWyboru('brzeg'), oknoLochu = utworzOknoLochu(), listGonczy = utworzList(), oknoAren = utworzOknoWyboru('areny'), armaty = utworzArmaty(renderer, los), abordaz = utworzAbordaz(los);
const mapaMorza = utworzMape({
  stan: () => { const p = statek.pozycja(); return {
    bok: BOK_SIATKI, bity: siatka.bity(), statek: { x: p.x, z: p.z, kat: statek.obiekt.rotation.y }, cel, schronienie: SCHRONIENIE[przygoda.budynki.przystan], nazwa: KARTA.nazwa, skarby: naKarcie(), wrota: BIEG ? null : { x: wrota.x, z: wrota.z }, rozbitkowie: naTratwach().filter((k) => przygoda.budynki.wieza === 3 || siatka.kafelek(k.x, k.z)?.odkryty || Math.hypot(k.x - p.x, k.z - p.z) < 42),
    wyspy: wyspy.lista.flatMap((w, nr) => (w.odkryta ? [{ nr, x: w.x, z: w.z, promien: w.promien, typ: w.typ, nazwa: w.nazwa, baza: stanMorza.baza === nr }] : [])),
    statki: obce.lista.filter((z) => (przygoda.budynki.wieza === 3 && przygoda.baza?.morze === NR_MORZA && (z.rodzaj === 'wrak' || z.rodzaj === 'widmo')) || z.pozycja.distanceTo(p) < 42 && (z.rodzaj !== 'wrak' || siatka.kafelek(z.pozycja.x, z.pozycja.z)?.odkryty)).map((z) => ({ x: z.pozycja.x, z: z.pozycja.z, rodzaj: z.rodzaj, promien: z.promien, groza: z.czujnosc.stan === 'sciga', cichy: z.rozbrojona })),
  }; },
  plyn: (x, z) => { if (sternik?.dziala) sternik.stoj(); cel = new THREE.Vector3(Math.max(-KRANIEC, Math.min(KRANIEC, x)), 0, Math.max(-KRANIEC, Math.min(KRANIEC, z))); },
});
/** Każde okno, które zatrzymuje morze. Starcie nie ma prawa otworzyć się nad kartami ani nad kośćmi. */
const oknoOtwarte = (zPaczka = true) => oknoStolu.otwarty() || oknoPlanszy.otwarty() || oknoTunelu.otwarty() || oknoStarcia.otwarty() || oknoBrzegu.otwarty() || oknoLochu.otwarty() || armaty.otwarty() || abordaz.otwarty() || oknoAren.otwarty() || oknoWrot.otwarty() || oknoRatunku.otwarty() || oknoRozbicia.otwarty() || oknoBazy.otwarty() || przeprawa.otwarty() || hak.otwarty() || polow.otwarty() || swiatla.otwarty() || panelTalii.album.otwarty() || (zPaczka && (mapaMorza.otwarty() || !oknoPaczki.element.hidden));
/** Do tej chwili nikt nikogo nie szuka: pierwsze sekundy po wypłynięciu i po każdym starciu. */
let ciszaDo = Infinity, chwilaCiszy = 0;
// ── 🧭 ETAP 3: ładownia, kronika statku, baza i Wrota ──
const kronika = (co: Dorobek | 'morze', opis: string) => { przygoda.statek = dopisz(przygoda.statek, { co, opis, morze: KARTA.id, kiedy: new Date().toISOString() }); };
/** Materiały do ładowni. Na dalszych morzach jest ich więcej. */
function dajMaterialy(m: Partial<Zapas>, czemu: string, surowo = false) {
  const t: string[] = []; for (const k of MATERIALY) { const n = Math.floor((m[k] ?? 0) * (surowo ? 1 : KARTA.lup)); if (n > 0) { przygoda.materialy[k] += n; t.push(`${nazwaMaterialu(k).toLowerCase()} ${n}`); } } if (t.length) pulpit.powiedz(`${czemu} Do ładowni: ${t.join(', ')}.`.trim(), 'drewno');
}
const bazaTu = () => (przygoda.baza?.morze === NR_MORZA ? wyspy.lista[przygoda.baza.wyspa] ?? null : null);
const przyBazie = () => { const b = bazaTu(), p = statek.pozycja(); return !!b && Math.hypot(b.x - p.x, b.z - p.z) < b.promien + 7; };
/** Budynki na wyspie i to, co z nich wynika od razu: bryły oraz mgła rozwiana przez wieżę. */
function pokazBaze() { stanMorza.baza = przygoda.baza?.morze === NR_MORZA ? przygoda.baza.wyspa : null; wyspy.ustawBaze(stanMorza.baza, przygoda.budynki); const b = bazaTu(), r = WZROK_WIEZY[przygoda.budynki.wieza]; if (b && r) siatka.odkryj(b.x, b.z, r); }
// ── 🛟 TRZY PRÓBY: każda przegrana walka i każde rozbicie robi dziurę, a po ostatniej statek idzie na dno ──
/** Legendarne przedmioty na pokładzie: relikwie i Suwerenny ekwipunek stąd oraz legendarne talizmany, które przyszły portalem z TeoQuest. */
const legendy = () => talia.stan.pokład.filter((k) => k.rodzaj === 'ekwipunek' && k.rzadkosc === 'suwerenna' && !talia.uszkodzona(k.id)).length + ((window as unknown as { __grv?: { przedmioty?: { przedmiot?: { rzadkosc?: string } | null }[] } }).__grv?.przedmioty ?? []).filter((x) => x.przedmiot?.rzadkosc === 'legendarny').length;
const proby = () => Math.max(probyStatku(legendy()), przygoda.statek.uszkodzenia + 1), zostalo = () => proby() - przygoda.statek.uszkodzenia;
const oknoRatunku = utworzOknoWyboru('ratunek'), oknoRozbicia = utworzOknoWyboru('rozbicie'), LATANIE = { materialy: { drewno: 5, zelazo: 1 }, dublony: 5 }, LATANIE_W_PORCIE = 14;
const tutejsi = () => przygoda.rozbitkowie.filter((k) => k.morze === NR_MORZA);
/** 🌍 Rozbitek z innej Katedry. Nie wchodzi do zapisu gry: pamięta go most. */
let gosc: (CudzyKapitan & { x: number; z: number }) | null = null;
const naTratwach = (): { id: string; x: number; z: number; nazwa: string; od?: string }[] => [...tutejsi().map((k) => ({ id: k.id, x: k.x, z: k.z, nazwa: k.statek.nazwa })), ...(gosc ? [{ id: `${gosc.od}/${gosc.id}`, x: gosc.x, z: gosc.z, nazwa: gosc.nazwa, od: gosc.od }] : [])];
async function odswiezKapitanow() {
  if (BIEG) return; const g = await cudzyKapitan(KARTA.id), tu = g?.morze === KARTA.id ? g : null;
  if (`${tu?.od}/${tu?.id}` !== `${gosc?.od}/${gosc?.id}`) { const ziarno = tu ? parseInt(tu.id.slice(7), 16) % 2147483647 : 0, l = losowanie(ziarno + 7), r = BOK_SIATKI / 2 - 40; gosc = tu && { ...tu, ...gdzieDryfuje(BOK_SIATKI, ziarno, { x: (l() * 2 - 1) * r, z: (l() * 2 - 1) * r }, wyspy.lista) }; pokazRozbitkow(); }
  if (oknoOtwarte() || !przygoda.rozbitkowie.some((k) => k.statek.tworca_katedra)) return; const wracaja = await uratowaniGdzieIndziej();
  for (const k of [...przygoda.rozbitkowie]) { const przez = wracaja.get(k.statek.id); if (przez) naPoklad(k.id, `Kapitan statku ${k.statek.nazwa} wrócił. Wyłowiła go Katedra ${przez}.`); }
}
let tratwy: ReturnType<typeof utworzRozbitka>[] = [], slyszany = '';
function pokazRozbitkow() { for (const t of tratwy) t.usun(); tratwy = BIEG ? [] : naTratwach().map((k) => utworzRozbitka(scena, k.x, k.z)); }
const odmienProby = (n: number) => (n === 1 ? 'Została ostatnia próba.' : n < 5 ? `Zostały ${n} próby.` : `Zostało ${n} prób.`);
/** Oddaje `true`, gdy statek zatonął. */
function dziura(opis: string): boolean {
  const w = uszkodz(przygoda.statek, proby(), { morze: KARTA.id, kiedy: new Date().toISOString(), opis }); przygoda.statek = w.statek; if (!w.tonie) { pulpit.powiedz(`Dziura w kadłubie. ${odmienProby(zostalo())}`, 'statek'); return false; } naDno(); return true;
}
function naDno() {
  const byl = przygoda.statek, tu = statek.pozycja(), karta = talia.stan.pokład.find((k) => k.rodzaj === 'statek') ?? null, przed = { ...przygoda.materialy }, d = gdzieDryfuje(BOK_SIATKI, parseInt(byl.id.slice(7), 16) % 2147483647, tu, wyspy.lista); if (byl.tworca_katedra) void zglosRozbicie(byl, KARTA.id, tu).then(() => odswiezSkarby()); const wiozl = ladunek()?.grv ?? 0; if (karta) talia.usun(karta.id);
  przygoda = rozbij(przygoda, { ...d, kiedy: new Date().toISOString(), karta, nowy: nowyKadlub(), morzeId: KARTA.id }); if (przygoda.wDoku) { przygoda.statek = przygoda.wDoku; przygoda.wDoku = null; }
  const b = bazaTu(); statek.pozycja().set(b ? b.x : 0, 0, b ? b.z + b.promien + 4 : 0); statek.zatrzymaj(); cel = null; poZmianieTalii(); pokazRozbitkow(); zapiszTeraz(); const ocalone = MATERIALY.filter((m) => przygoda.materialy[m]).map((m) => `${nazwaMaterialu(m).toLowerCase()} ${przygoda.materialy[m]}`), mial = MATERIALY.some((m) => przed[m]);
  const opcje: Opcja[] = [{ napis: 'Zaczynam nową łodzią', glowna: true, opis: b ? `Przy bazie: ${b.nazwa}.` : 'Na spokojnej wodzie.', rob: () => { oknoRozbicia.zamknij(); pulpit.powiedz(`Kapitan statku ${byl.nazwa} dryfuje na tym morzu. Możesz go wyłowić.`, 'kotwica'); } }];
  const pokaz = () => oknoRozbicia.pokaz({ znak: 'kotwica', kolor: '#ff9a7a', tytul: `${byl.nazwa} idzie na dno`, opis: `Kapitan uratował się na tratwie i dryfuje gdzieś na tym morzu. ${przygoda.baza ? 'Baza i budynki stoją dalej.' : 'Sakiewka i talia zostają z Tobą.'} ${!mial ? '' : ocalone.length ? `Skarbiec ocalił: ${ocalone.join(', ')}.` : 'Ładownia przepadła.'}${wiozl ? ` Z ${wiozl} GRV połowa czeka we wraku na Twój hak, a połowa trafiła do Puli Skarbów.` : ''}`.trim(), opcje }); pokaz();
  // 🌀 Sala Portalu: tylko tam, gdzie naprawdę stoi obok (Katedra podaje obie gry spod jednego adresu)
  const sala = '../swiaty-katedry/?swiat=one-jo-puso&pokoj=sala-portalu'; if (/^\/apki\//.test(location.pathname)) void fetch('../swiaty-katedry/swiaty/one-jo-puso/pokoje/sala-portalu.json', { method: 'HEAD' }).then((o) => { if (!o.ok || !oknoRozbicia.otwarty()) return; opcje.unshift({ napis: 'Do Sali Portalu', znak: 'wrota', opis: 'Stamtąd wrócisz tutaj albo do Stoczni w Teterhii po nowy statek.', rob: () => { zapiszTeraz(); location.href = sala; } }); pokaz(); }).catch(() => { /* gra stoi sama: zostaje nowa łódź */ });
}
/** Kapitan oddaje, co ocalił. Tak samo, gdy wyłowisz go sam i gdy odwiezie go inna Katedra. */
function naPoklad(id: string, wiesc: string) {
  const w = wylow(przygoda, id, KARTA.id, new Date().toISOString()); if (!w) return; przygoda = w.przygoda; const kk = przyjmijKarty(w.karta ? [w.karta] : []).karty[0]; if (kk) talia.dodaj(kk); poZmianieTalii(); pokazRozbitkow(); zapiszTeraz(); pulpit.powiedz(wiesc, 'kotwica'); if (kk) oknoPaczki.pokaz([kk], [], 'Z tratwy rozbitka.', 'Odzyskane');
}
/** 🌍 Obcy kapitan nie ma dla Ciebie swoich modułów, bo wracają z nim do domu. Dziękuje materiałami, dublonami i czasem kawałkiem mapy. */
function ratujGoscia(g: CudzyKapitan) {
  cel = null; statek.zatrzymaj(); mapaMorza.zamknij();
  oknoRatunku.pokaz({ znak: 'kotwica', kolor: '#8fd8ff', tytul: 'Rozbitek z daleka', opis: `To kapitan statku ${g.nazwa}. Prąd przyniósł go aż z Katedry ${g.od}.`, opcje: [{ napis: 'Odwieź go do domu', znak: 'hak', opis: `Katedra ${g.od} odzyska kapitana, a Ty dostaniesz 25 dublonów, 2 drewna i 2 płótna.`, rob: () => {
    oknoRatunku.zamknij(); void wylowCudzego(g).then((w) => { if (w === null) { ciszaRatunku = true; pulpit.powiedz('Skarbiec nie odpowiada. Kapitan poczeka na tratwie.', 'kotwica'); return; }
      gosc = null; pokazRozbitkow(); przygoda.statek = dopisz(przygoda.statek, { co: 'kapitan', morze: KARTA.id, kiedy: new Date().toISOString(), opis: `Wyłowiony kapitan statku ${g.nazwa} z Katedry ${g.od}.` }); dajDublony(25); dajMaterialy({ drewno: 2, plotno: 2 }, ''); zapiszTeraz(); pulpit.powiedz(w ? `Kapitan statku ${g.nazwa} wraca do Katedry ${g.od}.` : `Kapitan jest bezpieczny. Katedra ${g.od} dowie się, gdy się obudzi.`, 'kotwica'); void szukajMapy('wrak'); }); } },
    { napis: 'Wrócę po niego', glowna: true, rob: () => { oknoRatunku.zamknij(); ciszaRatunku = true; } }] });
}
function ratuj(id: string) {
  const k = przygoda.rozbitkowie.find((x) => x.id === id); if (!k) return; cel = null; statek.zatrzymaj(); mapaMorza.zamknij(); const d = dary(k, przygoda.statek), mat = MATERIALY.filter((m) => d.materialy[m]).map((m) => `${nazwaMaterialu(m).toLowerCase()} ${d.materialy[m]}`), ma = [d.modul?.nazwa.pl, k.karta ? 'karta kadłuba' : null, ...mat].filter(Boolean);
  oknoRatunku.pokaz({ znak: 'kotwica', kolor: '#ffb45a', tytul: 'Ktoś macha z tratwy', opis: `To kapitan statku ${k.statek.nazwa}. ${ma.length ? `Uratował: ${ma.join(', ')}.` : 'Uratował tylko siebie i dobrą opowieść.'}`, opcje: [{ napis: 'Wciągnij go na pokład', znak: 'hak', opis: d.modul ? `Moduł od razu trafia na Twój statek.` : 'Dopisze się do historii Twojego statku.', rob: () => {
    oknoRatunku.zamknij(); if (k.statek.tworca_katedra) void zglosRatunek(k.statek.id); naPoklad(id, `Kapitan statku ${k.statek.nazwa} jest na pokładzie.`); } },
    { napis: 'Wrócę po niego', glowna: true, rob: () => { oknoRatunku.zamknij(); ciszaRatunku = true; } }] });
}
let ciszaRatunku = false;
// ── 💰 ŁADOWNIA GRV: wraki z ładunkiem i skarby z map (Skarbiec prowadzi konta, tu są znaki na wodzie i hak) ──
const polow = utworzPolow(), swiatla = utworzSwiatla(), hak = utworzHak(); let skarby: StanSkarbow | null = null, znaki: ReturnType<typeof utworzZnak>[] = [], pominiety = '';
const ladunek = () => skarby?.ladownie.find((l) => l.id === przygoda.statek.id) ?? null, tuMapy = () => (skarby?.mapy ?? []).filter((m) => m.morze === KARTA.id && m.krag);
function naKarcie() { return [...(skarby?.wraki ?? []).filter((w) => w.morze === KARTA.id).map((w) => ({ x: w.x, z: w.z, wrak: true })), ...tuMapy().map((m) => (m.kawalki >= m.z ? { ...naWode(m.krag!, wyspy.lista), wrak: false } : { ...m.krag!, wrak: false }))]; }
async function odswiezSkarby() {
  if (BIEG) return; skarby = await stanSkarbow(); for (const z of znaki) z.usun();
  znaki = [...(skarby?.wraki ?? []).filter((w) => w.morze === KARTA.id).map((w) => utworzZnak(scena, { id: w.id, co: 'wrak', x: w.x, z: w.z })), ...tuMapy().filter((m) => m.kawalki >= m.z).map((m) => utworzZnak(scena, { id: m.id, co: 'skarb', ...naWode(m.krag!, wyspy.lista) }))];
}
/** 🗺️ Kawałek mapy ze zdobyczy. Gdy pula jest pusta albo Skarbiec milczy, nic nie mówimy: gracz o niczym nie wiedział. */
async function szukajMapy(zrodlo: ZrodloMapy) {
  if (BIEG || !skarby) return; const w = await znajdzMape(zrodlo); if (!w.ok) return; const m = w.d.mapa, gdzie = MORZA.find((x) => x.id === m.morze)?.nazwa ?? 'inne morze'; await odswiezSkarby(); pulpit.powiedz(m.kawalki >= m.z ? `Mapa skarbu jest cała. Krzyżyk widać na karcie: ${gdzie}.${m.od ? ` Skarb zatonął przy Katedrze ${m.od}.` : ''}` : `Kawałek Mapy Skarbu: ${m.kawalki} z ${m.z}. ${m.krag ? `Szukaj w kręgu na karcie: ${gdzie}.` : `Morze: ${gdzie}.`}`, 'mapa');
}
function nadSkarbem(z: { id: string; co: 'wrak' | 'skarb'; x: number; z: number }) {
  cel = null; statek.zatrzymaj(); mapaMorza.zamknij(); const pozniej: Opcja = { napis: 'Wrócę tu później', rob: () => { oknoRatunku.zamknij(); pominiety = z.id; } }, w = skarby?.wraki.find((x) => x.id === z.id);
  if (z.co === 'wrak' && w) return oknoRatunku.pokaz({ znak: 'hak', kolor: '#ffcf6a', tytul: `Tu leży ${w.nazwa}`, opis: `W ładowni wraku jest ${w.grv} GRV w pięciu skrzyniach. Hak zarzuca się raz: czego nie wyciągniesz, to prąd zabierze do Puli Skarbów.`, opcje: [{ napis: 'Zarzuć hak', znak: 'hak', opis: 'Pięćdziesiąt sekund, lina i meduzy.', rob: () => { oknoRatunku.zamknij(); radio.nastroj('stol'); hak.otworz({ ziarno: (parseInt(w.id.slice(5), 16) || Date.now()) % 2147483647, nazwa: w.nazwa, grv: w.grv, koniec: (czesc) => { radio.nastroj('rejs'); pominiety = z.id; void oddajWrak(w.id, czesc).then(async (r) => { pulpit.powiedz(r.ok ? `Do Skarbca wraca ${r.d.odzyskane} GRV.${r.d.doPuli ? ` Prąd zabrał ${r.d.doPuli}.` : ''}` : r.powod ?? 'Skarbiec nie odpowiada. Wrak poczeka.', 'hak'); await odswiezSkarby(); }); } }); } }, pozniej] });
  oknoRatunku.pokaz({ znak: 'skarb', kolor: '#ffcf6a', tytul: 'Krzyżyk z mapy', opis: 'Dokładnie pod Tobą. Lina sięga dna i o coś zahacza.', opcje: [{ napis: 'Wyciągnij skarb', znak: 'skarb', opis: 'Zawartość trafia prosto do Skarbca.', rob: () => { oknoRatunku.zamknij(); pominiety = z.id; void wykopSkarb(z.id, KARTA.id, z.x, z.z).then(async (r) => { pulpit.powiedz(r.ok ? (r.d.czeka ? `Skrzynia jest Twoja. GRV przyjdą, gdy odezwie się Katedra ${r.d.od}.` : `Skarb: ${r.d.grv} GRV. Kiedyś wiózł je ${r.d.zeStatku}${r.d.od ? ` z Katedry ${r.d.od}` : ''}.`) : r.powod ?? 'Skarbiec nie odpowiada. Skarb poczeka.', 'skarb'); await odswiezSkarby(); }); } }, pozniej] });
}
/** Ile GRV trzeba mieć w ładowni, żeby pierwszy raz ruszyć na to morze. Tylko statek ze Skarbca i tylko, gdy Skarbiec odpowiada. */
const wstepNa = (nr: number) => (przygoda.znane < nr && przygoda.statek.tworca_katedra && ladunek() && !skarby!.oplacone.includes(`${przygoda.statek.id}|${nr}`) ? skarby!.oplaty[nr] ?? 0 : 0);
// ⛵ Statek ze Skarbca: gdy ze Stoczni wypłynął statek, pływa się właśnie nim, a łódź zbudowana tutaj czeka w doku
let wyslane = '';
async function sprawdzSkarbiec() {
  const g = await statekNaMorzu(); if (g === undefined) return; if (g === null) { if (przygoda.statek.tworca_katedra) { przygoda.statek = przygoda.wDoku ?? nowyStatek({ ...nowyKadlub(), morze: KARTA.id }); przygoda.wDoku = null; } return; } if (g.id === przygoda.statek.id) return; const nowy = wczytajStatek(g); if (!nowy) return;
  if (!przygoda.statek.tworca_katedra) przygoda.wDoku = przygoda.statek; przygoda.statek = nowy; pulpit.powiedz(`Płyniesz statkiem ze Skarbca: ${nowy.nazwa}.`, 'statek');
}
async function doSkarbca() { const s = przygoda.statek, t = JSON.stringify([s.id, s.nazwa, s.moduly, s.uszkodzenia, s.historia.wpisy.at(-1)?.nr]); if (!s.tworca_katedra || t === wyslane) return; if (await wyslijDziennik(s)) wyslane = t; }
const oknoBazy = utworzOknoBazy({
  zalataj() { if (!przyBazie() || !przygoda.statek.uszkodzenia || czegoBrak(LATANIE, przygoda.materialy, window.__gra.dublony)) return 'Tego teraz nie załatasz.'; przygoda.materialy = zaplac(LATANIE, przygoda.materialy); dajDublony(-LATANIE.dublony); przygoda.statek = napraw(przygoda.statek, KARTA.id, new Date().toISOString()); return `Kadłub załatany. ${odmienProby(zostalo())}`; },
  doPortu() { const id = przygoda.statek.id; void (async () => { await doSkarbca(); if (!(await doPortu(id))) { pulpit.powiedz('Skarbiec nie odpowiada, więc statek zostaje na morzu.', 'statek'); return; } przygoda.statek = przygoda.wDoku ?? nowyStatek({ ...nowyKadlub(), morze: KARTA.id }); przygoda.wDoku = null; zapiszTeraz(); location.href = '../teterhia-wieczna-saga/'; })(); },
  stan: () => ({ statek: przygoda.statek, zapas: przygoda.materialy, dublony: window.__gra.dublony, budynki: przygoda.budynki, gdzie: przygoda.baza ? (bazaTu()?.nazwa ?? `Baza: ${morzeNr(przygoda.baza.morze).nazwa}`) : null, przy: przyBazie(), proby: proby(), latanie: LATANIE, zeSkarbca: !!przygoda.statek.tworca_katedra, grv: skarby && { ladunek: ladunek()?.grv ?? 0, pojemnosc: ladunek()?.pojemnosc ?? 0, mapy: skarby.mapy.map((m) => ({ kawalki: m.kawalki, z: m.z, morze: MORZA.find((x) => x.id === m.morze)?.nazwa ?? m.morze })) } }),
  buduj(b) { const k = kosztBudynku(przygoda.budynki[b]); if (!k || !przyBazie() || czegoBrak(k, przygoda.materialy, window.__gra.dublony)) return 'Tego teraz nie zbudujesz.'; przygoda.materialy = zaplac(k, przygoda.materialy); dajDublony(-k.dublony); przygoda.budynki[b] += 1; pokazBaze(); return `${OPISY[b].nazwa}, poziom ${przygoda.budynki[b]}: gotowe.`; },
  wymien(id) { const m = modul(id); if (!m || !przyBazie() || m.poziom > przygoda.budynki.warsztat) return 'Warsztat jeszcze tego nie potrafi.'; const k = { materialy: m.koszt, dublony: m.dublony }; if (czegoBrak(k, przygoda.materialy, window.__gra.dublony)) return 'Brakuje materiałów.'; przygoda.materialy = zaplac(k, przygoda.materialy); dajDublony(-m.dublony); przygoda.statek = wymien(przygoda.statek, id, KARTA.id, new Date().toISOString()); return `${m.nazwa.pl}: założone.`; },
  nazwij(t) { przygoda.statek = { ...przygoda.statek, nazwa: t }; },
});

const oknoWrot = utworzOknoWyboru('wrota'), przeprawa = utworzPrzeprawe(renderer), miejsce = miejsceWrot(BOK_SIATKI, ZIARNO_WYSP, wyspy.lista, wraki), wrota = utworzWrota(scena, miejsce.x, miejsce.z);
/** Po odejściu od Wrót okno może się otworzyć znowu. Na starcie zamknięte, bo zapis mógł zostać zrobiony tuż przy nich. */
let przyWrotach = true;
/** 🌀 Zapisujemy świat po drugiej stronie i składamy go od nowa ze swojego ziarna. Jedna droga startu, tak jak przy „od nowa”. */
function wplyn(doMorza: number) {
  const z = przejdz(zbierzZapis(), doMorza, BOK_SIATKI), w = zapisz(z, magazyn); if ('odmowa' in w) { pulpit.powiedz(`Nie mogę zapisać przejścia, więc zostajemy tutaj. ${w.odmowa}`, 'wrota'); return; } wolnoZapisywac = false; try { sessionStorage.setItem('ojp:wplyw', String(doMorza)); } catch { /* bez tego po prostu zobaczysz ekran startowy */ }
  const p = document.createElement('div'); p.className = 'wplyw wchodzi'; document.body.appendChild(p); setTimeout(() => location.reload(), 650);
}
function przezCiesnine(nr: number) {
  const m = morzeNr(nr), znana = przygoda.znane >= nr, wstep = wstepNa(nr); oknoWrot.zamknij(); radio.nastroj('stol');
  przeprawa.otworz({ ziarno: znana ? (Date.now() >>> 0) : m.ziarnoWysp * 101, trudnosc: Math.min(3, nr - 1 + (znana ? 1 : 0)), ostatnia: zostalo() === 1, tytul: `Cieśnina: ${m.nazwa}`, statek: { ...kadlubZTalii(), wytrzymalosc: przygoda.statek.statystyki.wytrzymalosc, zwrotnosc: przygoda.statek.statystyki.zwrotnosc }, koniec: (w) => {
    radio.nastroj('rejs'); statek.przebuduj(kadlubZTalii()); ciszaDo = window.__gra.czas + 5; const { dublony = 0, ...mat } = w.lup, pol = (n: number) => (w.doplynal ? n : Math.floor(n / 2)); dajDublony(pol(dublony)); dajMaterialy(Object.fromEntries(Object.entries(mat).map(([k, n]) => [k, pol(n as number)])), w.doplynal ? 'Skrzynie z cieśniny.' : 'Tyle udało się wyłowić.', true);
    if (!w.doplynal) { if (!dziura(`Rozbicie w cieśninie: ${m.nazwa}.`)) pulpit.powiedz('Wrota poczekają. Mocniejszy kadłub zniesie więcej.', 'wrota'); return; } przygoda.statek = dopisz(dopisz(przygoda.statek, { co: 'przeprawy', morze: KARTA.id, kiedy: new Date().toISOString(), opis: `Przeprawa przez cieśninę: ${m.nazwa}.` }), { co: 'morze', morze: m.id, kiedy: new Date().toISOString(), opis: `Statek wpływa na ${m.nazwa}.` }); if (wstep) void zaplacWstep(przygoda.statek.id, nr, m.id).then(() => wplyn(nr)); else wplyn(nr);
  } });
}
function otworzWrota() {
  cel = null; statek.zatrzymaj(); mapaMorza.zamknij(); const dalej = MORZA.find((m) => m.nr === NR_MORZA + 1), wstecz = MORZA.find((m) => m.nr === NR_MORZA - 1), opcje: Opcja[] = [], s = przygoda.statek.statystyki;
  if (dalej) { const znane = przygoda.znane >= dalej.nr; if (znane) opcje.push({ napis: dalej.nazwa, znak: 'mapa', opis: 'Znasz już spokojny prąd. Płyniesz bez przeprawy.', rob: () => { oknoWrot.zamknij(); wplyn(dalej.nr); } });
    opcje.push({ napis: znane ? 'Jeszcze raz przez cieśninę' : `Przeprawa: ${dalej.nazwa}`, znak: 'wrota', opis: znane ? 'Inna droga, więcej skał i nowe skrzynie.' : `${dalej.opis} Rafy, wiry i sztorm, a między nimi skrzynie. Kadłub zniesie ${3 + s.wytrzymalosc} uderzenia.${wstepNa(dalej.nr) ? ` Po przeprawie Wrota biorą ${wstepNa(dalej.nr)} GRV z ładowni.` : ''}`, brak: (ladunek()?.grv ?? 0) < wstepNa(dalej.nr) ? `W ładowni trzeba mieć ${wstepNa(dalej.nr)} GRV, a masz ${ladunek()?.grv ?? 0}. Załadujesz je w Stoczni w Teterhii.` : undefined, rob: () => przezCiesnine(dalej.nr) }); }
  if (wstecz) opcje.push({ napis: `Wróć: ${wstecz.nazwa}`, znak: 'mapa', opis: 'Zostało tam wszystko tak, jak to zostawiłeś.', rob: () => { oknoWrot.zamknij(); wplyn(wstecz.nr); } });
  opcje.push({ napis: 'Zostaję na tym morzu', glowna: true, rob: () => oknoWrot.zamknij() });
  oknoWrot.pokaz({ znak: 'wrota', kolor: '#8ff0e0', tytul: 'Wrota', opis: dalej ? 'Między iglicami woda płynie w górę. Za nią jest inne morze.' : 'Dalej nie ma już żadnej karty. Tutaj kończy się znany świat.', opcje });
}
const dajDublony = (n: number) => { window.__gra.dublony = Math.max(0, window.__gra.dublony + n); };

function zmienRozglos(ile: number, czemu = '') {
  const bylo = gwiazdki(stanMorza.rozglos); stanMorza.rozglos = ogranicz(stanMorza.rozglos + ile); chwilaCiszy = 0; const jest = gwiazdki(stanMorza.rozglos);
  if (jest > bylo) { listGonczy.pokaz(stanMorza.rozglos, true); if (czemu) pulpit.powiedz(czemu, 'gwiazda'); }
  else if (jest < bylo) pulpit.powiedz(jest ? `${czemu ? `${czemu} ` : ''}Na liście zostaje ${jest} z 7.` : `${czemu ? `${czemu} ` : ''}Twoje nazwisko znika z listów gończych.`, 'gwiazda');
}
function oddajRelikwie(z: ObcaZaloga, powod: string) {
  const k = pulaRelikwii[stanMorza.widma]; stanMorza.widma = Math.min(pulaRelikwii.length, stanMorza.widma + 1); obce.zabierz(z.id); obce.ustawWidmo(stanMorza.widma < pulaRelikwii.length ? stanMorza.widma : null); if (!k) return;
  kronika('widma', `Widmo oddało relikwię: ${k.nazwa}.`); dajMaterialy({ krysztal: 1 }, 'We mgle coś błyszczało.', true); talia.dodaj(k); poZmianieTalii(); oknoPaczki.pokaz([k], [], powod, 'Relikwia'); void szukajMapy('widmo');
}
/** 🕊️ Po Owocu. Paczkę i Światło za piratów daje pętla (tak jak dotąd), tutaj tylko Marynarka i widma. */
function poCiszy(z: ObcaZaloga) {
  if (oknoStarcia.otwarty()) oknoStarcia.zamknij(); ciszaDo = Math.max(ciszaDo === Infinity ? 0 : ciszaDo, window.__gra.czas + 3);
  if (z.rodzaj === 'marynarka') zmienRozglos(ZA_CO.owocNaMarynarke, 'Okręt opuszcza działa i zawraca.');
  if (z.rodzaj === 'widmo') { window.__gra.swiatlo += 1; oddajRelikwie(z, 'Widmo przestało błądzić i zostawiło Ci relikwię.'); }
}
/** 🎴 Po kartach. Stawkę wymienia stół; tu dochodzi łup, rozgłos i to, co robi druga strona. */
function poKartach(z: ObcaZaloga, wynik: 'gracz' | 'przeciwnik' | 'cisza') {
  ciszaDo = window.__gra.czas + 5; const g = gwiazdki(stanMorza.rozglos);
  if (z.rodzaj === 'piraci') { z.spokojna = true; if (wynik === 'gracz') { const l = 6 + (z.nazwa.length % 7); dajDublony(l); pulpit.powiedz(`${z.nazwa} oddaje ${l} dublonów łupu.`, 'dublony'); dajMaterialy({ plotno: 1, zelazo: 1 }, ''); zmienRozglos(ZA_CO.wygranaZPiratami, 'Wieść o wygranej niesie się po portach.'); } }
  if (z.rodzaj === 'marynarka') {
    obce.zabierz(z.id); if (wynik === 'gracz') { const l = lupMarynarki(g); dajDublony(l); pulpit.powiedz(`Skarbiec okrętu był otwarty: ${l} dublonów.`, 'dublony'); kronika('okrety', `Okręt pokonany przy kartach: ${z.nazwa}.`); dajMaterialy({ zelazo: 2, plotno: 1 }, ''); zmienRozglos(ZA_CO.wygranaZMarynarka, 'Marynarka tego nie zapomni.'); }
    else if (wynik === 'przeciwnik') zmienRozglos(ZA_CO.aresztowanie, 'Kapitan okrętu zabiera kartę i skreśla dwie gwiazdki.');
  }
  if (z.rodzaj === 'widmo') { if (wynik === 'gracz') oddajRelikwie(z, 'Widmo dotrzymało słowa. Relikwia jest Twoja.'); else { obce.zabierz(z.id); obce.ustawWidmo(stanMorza.widma); pulpit.powiedz('Widmo rozpływa się we mgle. Wróci w innym miejscu.', 'widmo'); } }
  if (z.rodzaj === 'wrak') { if (wynik !== 'przeciwnik') { const l = wraki.find((w) => w.id === z.id)?.dublony ?? 10; dajDublony(l); pulpit.powiedz(`Rabusie uciekli, a skrzynia została: ${l} dublonów.`, 'wrak'); zWraku(); zmienRozglos(ZA_CO.wrak); } przeszukany(z.id); }
}
const zWraku = () => { kronika('wraki', 'Wrak przeszukany do dna.'); dajMaterialy({ drewno: 3, zelazo: 1 }, ''); void szukajMapy('wrak'); };
/** 🤖 Towarzysz jeszcze nie umie strzelać ani szukać załogi, więc nie dostaje przycisków, których nie rozumie. */
const samMysli = () => BIEG || !!sternik?.dziala;
const sprawnyKadlub = () => 80 + Math.round((talia.stan.pokład.find((k) => k.rodzaj === 'statek')?.bryla?.dlugosc ?? 1.4) * 10) + przygoda.statek.statystyki.kadlub;
const wygladNasz = (): WygladOkretu => { const k = kadlubZTalii(); return { dlugosc: 8, latarnia: k.latarnia, plik: k.bryla, moduly: k.moduly }; };
/** Zmienił się moduł albo cały statek: nowy kadłub od razu na wodzie. */
function odswiezWyglad() { const s = przygoda.statek, t = JSON.stringify([s.moduly, !!s.tworca_katedra]); if (t === wygladKlucz) return; wygladKlucz = t; const p = (m: Miejsce) => modul(s.moduly[m])?.poziom ?? 0; wygladModulow = { moduly: { kadlub: p('kadlub'), zagle: p('zagle'), armaty: p('armaty'), galion: p('galion') }, zeSkarbca: !!s.tworca_katedra }; statek.przebuduj(kadlubZTalii()); }
function wygladRywala(z: ObcaZaloga): WygladOkretu {
  if (z.rodzaj === 'marynarka') return { dlugosc: 8, drewno: 0x33496b, plotno: '#eef0ec', znak: 'kotwica', proporzec: 0x2b5c9e };
  const i = Number(z.id.split('-')[1]) - 1; return { dlugosc: 8, drewno: [0x5f4436, 0x4a4a58, 0x6d4a34][i % 3], plotno: ['#b9a48c', '#8f8aa0', '#a8867c'][i % 3], znak: 'laty', proporzec: [0x6a3f8a, 0x2f6d74, 0x8a5a2a][i % 3], plik: i % 3 === 2 ? 'rdzawy-mlyn.glb' : null };
}
/** 1–4: piraci są różni, a okręt walczy zgodnie ze swoją klasą. */
const trudnosc = (z: ObcaZaloga) => Math.min(4, KARTA.trudniej + (z.klasa ? { kuter: 1, bryg: 2, fregata: 3, liniowy: 4 }[z.klasa] : 1 + (z.nazwa.length % 2))), KADLUBY = [85, 100, 125, 150];
/** ⚔️ Po armatach i po abordażu. Z jedną załogą dalej walczy się raz, tak jak przy stole. */
function poWalce(z: ObcaZaloga, wynik: 'gracz' | 'rywal' | 'cisza', czym: 'armaty' | 'abordaz') {
  let tonie = false; ciszaDo = window.__gra.czas + 5; ograne.add(z.id); const g = gwiazdki(stanMorza.rozglos), marynarka = z.rodzaj === 'marynarka';
  if (wynik === 'gracz') {
    if (z.rodzaj === 'wrak') { poKartach(z, 'gracz'); return; } const l = Math.round((marynarka ? lupMarynarki(g) : 8 + (z.nazwa.length % 7)) * 1.4 * KARTA.lup); dajDublony(l); pulpit.powiedz(`${z.nazwa} oddaje ${l} dublonów.`, 'dublony'); kronika(marynarka ? 'okrety' : czym === 'armaty' ? 'bitwy' : 'abordaze', `${czym === 'armaty' ? 'Wygrany pojedynek armatni' : 'Wygrany abordaż'}: ${z.nazwa}.`); dajMaterialy(czym === 'armaty' ? { zelazo: marynarka ? 3 : 2, plotno: 1 } : { plotno: marynarka ? 3 : 2, zelazo: 1 }, '');
    // abordaż bierze też kartę: byłeś na ich pokładzie. Z dystansu karty się nie zabierze
    if (czym === 'abordaz') { const mam = new Set([...talia.stan.plecak, ...talia.stan.pokład].map((k) => k.id)), k = rekaObcych(pulaObcych, z.id, 5).find((x) => !mam.has(x.id)); if (k) { talia.dodaj(k); poZmianieTalii(); oknoPaczki.pokaz([k], [], `Z pokładu: ${z.nazwa}.`, 'Zdobycz'); } }
    zmienRozglos(marynarka ? ZA_CO.wygranaZMarynarka : ZA_CO.wygranaZPiratami, marynarka ? 'Marynarka tego nie zapomni.' : 'Wieść o wygranej niesie się po portach.');
  } else if (wynik === 'rywal') {
    const s = Math.round(Math.min(marynarka ? 20 : 14, window.__gra.dublony) * (1 - OCHRONA[przygoda.budynki.skarbiec])); dajDublony(-s); const k = czym === 'armaty' ? talia.uszkodz() : null; poZmianieTalii(); pulpit.powiedz([s ? `Tracisz ${s} dublonów.` : 'Sakiewka i tak była pusta.', k ? `${k.nazwa} wraca połamana.` : ''].filter(Boolean).join(' '), 'zlamane'); if (marynarka) zmienRozglos(ZA_CO.aresztowanie, 'Sprawiedliwości stało się zadość.');
    if (z.rodzaj !== 'wrak') tonie = dziura(`${czym === 'armaty' ? 'Przegrany pojedynek armatni' : 'Przegrany abordaż'}: ${z.nazwa}.`);
  } else pulpit.powiedz('Remis. Rozpływacie się każdy w swoją stronę.', 'okret');
  if (z.rodzaj === 'wrak') przeszukany(z.id); else if (marynarka) obce.zabierz(z.id); else z.spokojna = true; if (tonie) ciszaDo = window.__gra.czas + 12;
}
function doArmat(z: ObcaZaloga) {
  oknoStarcia.zamknij(); radio.nastroj('stol'); const t = trudnosc(z); licznikZiaren += 1;
  armaty.otworz({ ziarno: (Math.round(window.__gra.czas * 10) + licznikZiaren * 7919) >>> 0, trudnosc: t, podglad: podgladToru(), gracz: { nazwa: przygoda.statek.nazwa, kadlub: sprawnyKadlub(), dziala: przygoda.statek.statystyki.dziala, zwrot: Math.max(0, talia.bonusy().predkosc + przygoda.statek.statystyki.predkosc), wyglad: wygladNasz() }, rywal: { nazwa: z.nazwa, kadlub: KADLUBY[t - 1], wyglad: wygladRywala(z) }, koniec: (w) => { radio.nastroj('rejs'); poWalce(z, w, 'armaty'); } });
}
let licznikZiaren = 0;
/** 🔭 Kto widzi dalej, ten widzi dłuższy kawałek toru kuli. */
const podgladToru = () => Math.min(0.62, 0.3 + talia.bonusy().promienOdkrycia * 0.06);
function doAbordazu(z: ObcaZaloga) {
  oknoStarcia.zamknij(); radio.nastroj('stol'); const t = trudnosc(z), k = (w: 'gracz' | 'rywal') => { radio.nastroj('rejs'); poWalce(z, w, 'abordaz'); }, l = losowanie(licznikZiaren++ * 104729 + Math.round(window.__gra.czas * 10));
  if (z.rodzaj === 'marynarka') abordaz.otworz({ tryb: 'pojedynek', tytul: `Abordaż: ${z.nazwa}`, opis: 'Oni szukają Twoich ludzi, Ty ich. Kto pierwszy znajdzie całą czwórkę, bierze pokład.', uwaga: [0.1, 0.3, 0.55, 0.8][t - 1], koniec: k });
  else { const ks = Object.values(KSZTALTY), p = z.rodzaj === 'wrak' ? KSZTALTY.szalupa.poklad : ks[z.nazwa.length % ks.length].poklad; abordaz.otworz({ tryb: 'szukaj', tytul: `Abordaż: ${z.rodzaj === 'wrak' ? 'rabusie z wraku' : z.nazwa}`, opis: 'Czterech ludzi schowało się na pokładzie. Liczba na pustej desce mówi, ile pól załogi jest tuż obok.', poklad: p, zaloga: rozstaw(p, l), strzaly: t === 1 ? 18 : 16, koniec: k }); }
}

// ── 🏟️ Areny Wyzwań: jedna dziennie od Stada (`areny/dzis.json` wkłada most po ✓). Bez niej gra ma swoją pierwszą arenę ──
let arena = pierwszaArena as unknown as Arena, zeStada = false;
const PROB_NA_ARENE = 3, stanAreny = (id: string) => stanMorza.areny.find((a) => a[0] === id)?.[1] ?? 0, wpiszArene = (id: string, v: number) => { stanMorza.areny = [...stanMorza.areny.filter((a) => a[0] !== id), [id, v] as [string, number]].slice(-40); };
void fetch('areny/dzis.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((a) => { if (!a) return; const b = sprawdzArene(a); if (b.length) { console.warn('🏟️ arena dnia odrzucona:', b); return; } arena = a as Arena; zeStada = true; }).catch(() => { /* nie ma dziś areny od Stada: zostaje pierwsza */ });
/** Stado pisze areny po polsku i po angielsku. Kto gra w innym języku, dostaje angielski oryginał zamiast tłumaczenia z polskiego. */
const slowa = (d: { pl: string; en: string }) => (jezyk() === 'pl' ? d.pl : d.en);
function grajArene(a: Arena, szkic = false) {
  oknoAren.zamknij(); const bylo = stanAreny(a.id), liczy = !szkic && bylo < PROB_NA_ARENE;
  abordaz.otworz({ tryb: 'szukaj', tytul: slowa(a.nazwa), opis: slowa(a.opis), poklad: a.poklad, zaloga: a.zaloga, strzaly: a.strzaly, poNapis: 'Wracam do aren', koniec: (w) => { if (liczy) { if (w === 'gracz') { wpiszArene(a.id, 9); dajDublony(a.nagroda.dublony); pulpit.powiedz(`Arena zdobyta: ${a.nagroda.dublony} dublonów.`, 'arena'); void szukajMapy('wyzwanie'); } else wpiszArene(a.id, bylo + 1); } otworzAreny(); } });
}
/** 💰 Wyzwanie za GRV z ładowni: opłata idzie do Puli Skarbów od razu, a wygrana daje dwa kawałki mapy. */
let placiZaWyzwanie = false;
async function grajWyzwanie() {
  if (placiZaWyzwanie) return; placiZaWyzwanie = true; oknoAren.zamknij(); const w = await oplacWyzwanie(przygoda.statek.id, KARTA.id); placiZaWyzwanie = false; await odswiezSkarby(); if (!w.ok) { pulpit.powiedz(w.powod ?? 'Skarbiec nie odpowiada. Nic nie zapłacone.', 'arena'); return; }
  const ks = Object.values(KSZTALTY), l = losowanie(Date.now() >>> 0), p = ks[Math.floor(l() * ks.length)].poklad;
  abordaz.otworz({ tryb: 'szukaj', tytul: 'Wyzwanie za GRV', opis: 'Czterech ludzi i szesnaście strzałów. Wygrana daje dwa kawałki Mapy Skarbu.', poklad: p, zaloga: rozstaw(p, l), strzaly: 16, poNapis: 'Wracam do aren', koniec: (k) => { if (k === 'gracz') { dajDublony(40); void szukajMapy('proba'); } else pulpit.powiedz('Wyzwanie przegrane. Opłata leży już w Puli Skarbów.', 'arena'); otworzAreny(); } });
}
/** Wyzwanie widać tylko na statku ze Skarbca. Gdy nie da się go opłacić, przycisk mówi dlaczego. */
function opcjaWyzwania(): Opcja[] {
  const q = skarby?.wyzwanie, l = ladunek(); if (!q || !l || !przygoda.statek.tworca_katedra) return []; const brak = !q.zostalo ? 'Na dziś koniec wyzwań za GRV. Wróć jutro.' : l.grv < q.oplata ? `W ładowni trzeba mieć ${q.oplata} GRV, a masz ${l.grv}. Załadujesz je w Stoczni w Teterhii.` : undefined;
  return [{ napis: `Wyzwanie za ${q.oplata} GRV`, znak: 'skarb', opis: `Opłata z ładowni idzie do Puli Skarbów, także gdy przegrasz. Wygrana: dwa kawałki Mapy Skarbu i 40 dublonów. Zostało dziś: ${q.zostalo}.`, brak, rob: () => void grajWyzwanie() }];
}
function otworzAreny() {
  if (armaty.otwarty() || abordaz.otwarty()) return;
  cel = null; const s = stanAreny(arena.id), stan = s === 9 ? 'Zdobyta. Możesz zagrać jeszcze raz, już bez nagrody.' : s >= PROB_NA_ARENE ? 'Próby na nagrodę wykorzystane. Dla sportu dalej można.' : `Nagroda: ${arena.nagroda.dublony} dublonów. Prób na nagrodę: ${PROB_NA_ARENE - s}.`;
  oknoAren.pokaz({ znak: 'arena', kolor: '#ffd884', tytul: 'Areny', opis: zeStada ? `Dzisiejszą ułożył TeOgochi ${arena.autor}.` : 'Stado nie przysłało dziś areny, więc czeka pierwsza.', opcje: [
    { napis: slowa(arena.nazwa), znak: 'gwiazda', opis: `${slowa(arena.opis)} Strzałów: ${arena.strzaly}. ${stan}`, rob: () => grajArene(arena) },
    ...opcjaWyzwania(),
    { napis: 'Pojedynek z rywalem', znak: 'hak', opis: 'Obie strony chowają po czterech ludzi. Trening, bez stawki.', rob: () => { oknoAren.zamknij(); abordaz.otworz({ tryb: 'pojedynek', tytul: 'Pojedynek na pokładzie', opis: 'Trafienie daje jeszcze jeden strzał.', uwaga: 0.5, poNapis: 'Wracam do aren', koniec: () => otworzAreny() }); } },
    { napis: 'We dwoje przy jednym ekranie', znak: 'spotkanie', opis: 'Dwie osoby na zmianę. Między turami gra zasłania pokład.', rob: () => { oknoAren.zamknij(); abordaz.otworz({ tryb: 'dwoje', tytul: 'Pojedynek we dwoje', opis: 'Trafienie daje jeszcze jeden strzał.', poklad: POKLAD, poNapis: 'Wracam do aren', koniec: () => otworzAreny() }); } },
    { napis: 'Ćwiczenia armatnie', znak: 'kula', opis: 'Pojedynek ze statkiem ćwiczebnym. Bez stawki, za to z wiatrem.', rob: () => { oknoAren.zamknij(); armaty.otworz({ ziarno: Date.now() >>> 0, trudnosc: 1, cwiczenia: true, podglad: podgladToru(), gracz: { nazwa: przygoda.statek.nazwa, kadlub: sprawnyKadlub(), dziala: przygoda.statek.statystyki.dziala, zwrot: Math.max(0, talia.bonusy().predkosc), wyglad: wygladNasz() }, rywal: { nazwa: 'Statek ćwiczebny', kadlub: 85, wyglad: { dlugosc: 8, drewno: 0x7a5a3c, plotno: '#d8c49a', znak: 'pusty', proporzec: 0xe0a53a } }, koniec: () => otworzAreny() }); } },
    { napis: 'Wracam na morze', glowna: true, rob: () => oknoAren.zamknij() }] });
}
function przeszukany(id: string) { if (!stanMorza.wraki.includes(id)) stanMorza.wraki.push(id); obce.zabierz(id); }

/** ⚔️ Burta w burtę. Okno pokazuje tylko to, co gra naprawdę potrafi: karty, Owoc, sakiewkę i ster. */
function otworzStarcie(z: ObcaZaloga) {
  cel = null; statek.zatrzymaj(); mapaMorza.zamknij(); const g = gwiazdki(stanMorza.rozglos), d = window.__gra.dublony, ruszaj = (s: number) => { oknoStarcia.zamknij(); obce.odpusc(z.id, s, statek.pozycja()); ciszaDo = window.__gra.czas + 1.5; };
  const maKarty = [...talia.stan.pokład, ...talia.stan.plecak].some(doStolu), grane = ograne.has(z.id);
  const karty: Opcja = { napis: 'Do kart', znak: 'karty', opis: 'Trzy rundy. Zwycięzca zabiera kartę.', brak: grane ? 'Z tą załogą już grałeś.' : maKarty ? undefined : 'Nie masz czym grać.', ai: true, rob: () => { oknoStarcia.zamknij(); const w = otworzStol(z.id); if (rywalStolu !== z.id) { pulpit.powiedz(w, 'karty'); obce.odpusc(z.id, 20, statek.pozycja()); } } };
  const cisza: Opcja = { napis: 'Użyj Owocu', znak: 'owoc', opis: 'Starcie przestaje być starciem.', brak: owoc.gotowy() ? undefined : `Owoc odpocznie za ${Math.ceil(owoc.doOdnowienia())} s.`, rob: () => { uzyjOwocu(); oknoStarcia.zamknij(); } };
  // z dystansu i na pokładzie: tylko tam, gdzie po drugiej stronie są żywi ludzie i cały statek
  const walka = (opisA: string, opisB: string): Opcja[] => (samMysli() ? [] : [{ napis: 'Armaty', znak: 'kula', opis: opisA, brak: grane ? 'Z tą załogą już walczyłeś.' : undefined, rob: () => doArmat(z) }, { napis: 'Abordaż', znak: 'hak', opis: opisB, brak: grane ? 'Z tą załogą już walczyłeś.' : undefined, rob: () => doAbordazu(z) }]);
  if (z.rodzaj === 'wrak') {
    const w = wraki.find((x) => x.id === z.id)!;
    oknoStarcia.pokaz({ znak: 'wrak', kolor: '#e4cd97', tytul: 'Wrak na mieliźnie', opis: 'Kadłub trzeszczy, w ładowni coś błyszczy. Albo skarb, albo ktoś tu czeka.', opcje: [
      { napis: 'Przeszukaj ładownię', znak: 'skarb', opis: 'Nie wiadomo, co jest pod pokładem.', ai: true, rob: () => {
        if (w.co === 'skarb') { dajDublony(w.dublony); zWraku(); przeszukany(z.id); oknoStarcia.zamknij(); pulpit.powiedz(`W ładowni było ${w.dublony} dublonów i skrzynia z kartą.`, 'wrak'); zmienRozglos(ZA_CO.wrak); dajPaczke('Z ładowni wraku.', 1); return; }
        const okup = Math.min(12, window.__gra.dublony);
        oknoStarcia.pokaz({ znak: 'wrak', kolor: '#ff8a5c', tytul: 'Zasadzka!', opis: 'Spod pokładu wychodzą rabusie. Chcą kart albo sakiewki.', opcje: [{ ...karty, opis: 'Wygrasz albo zremisujesz, a skrzynia jest Twoja.' }, ...walka('', 'Przeszukaj szalupę i znajdź całą czwórkę.').slice(1), { napis: okup ? `Rzuć sakiewkę (${okup} dublonów)` : 'Pokaż pustą sakiewkę', znak: 'dublony', opis: 'Rabusie zabierają wrak i odchodzą.', glowna: true, rob: () => { dajDublony(-okup); przeszukany(z.id); oknoStarcia.zamknij(); ciszaDo = window.__gra.czas + 3; } }] });
      } },
      { napis: 'Zostaw wrak', opis: 'Może tu wrócisz.', glowna: true, rob: () => ruszaj(25) }] }); return;
  }
  if (z.rodzaj === 'marynarka') {
    const m = mandat(g); oknoStarcia.pokaz({ znak: 'okret', kolor: '#7fb4ff', tytul: z.nazwa, opis: g ? `Masz ${g} z 7 na liście gończym. Kapitan czyta je na głos.` : 'Patrol prosi o papiery.', pasek: [{ znak: 'gwiazda', tekst: `${g} z 7` }, { znak: 'dublony', tekst: `${d} dublonów` }], opcje: [
      { ...karty, opis: `Wygrana daje ${lupMarynarki(g)} dublonów, kartę i więcej gwiazdek. Przegrana zabiera kartę i dwie gwiazdki.` }, ...walka(`Pojedynek z dystansu. Wygrana daje większy łup, przegrana łamie kartę i zabiera próbę. ${odmienProby(zostalo())}`, `Szukacie się nawzajem. Wygrana daje łup i kartę, przegrana zabiera próbę. ${odmienProby(zostalo())}`), cisza,
      { napis: `Zapłać mandat (${m} dublonów)`, znak: 'dublony', opis: 'Jedna gwiazdka mniej, a okręt odpływa.', brak: d < m ? `Brakuje ${m - d} dublonów.` : undefined, rob: () => { dajDublony(-m); oknoStarcia.zamknij(); obce.zabierz(z.id); ciszaDo = window.__gra.czas + 6; zmienRozglos(ZA_CO.mandat, 'Mandat zapłacony.'); } },
      { napis: 'Odbij i uciekaj', opis: 'Masz osiem sekund przewagi, a rozgłos rośnie.', glowna: true, rob: () => { ruszaj(8); zmienRozglos(ZA_CO.ucieczkaPrzedMarynarka, 'Uciekłeś spod burty Marynarki.'); } }] }); return;
  }
  if (z.rodzaj === 'widmo') { oknoStarcia.pokaz({ znak: 'widmo', kolor: '#d6f3ff', tytul: z.nazwa, opis: 'Na pokładzie nikogo, a karty są już rozdane. Wiozą relikwię, której nie oddaje się za złoto.', opcje: [{ ...karty, opis: 'Wygrana oddaje Ci relikwię. Widmo też gra o kartę.' }, { ...cisza, opis: 'Kto przestaje błądzić, zostawia to, co niósł.', ai: owoc.gotowy() }, { napis: 'Odpłyń w milczeniu', glowna: true, rob: () => ruszaj(30) }] }); return; }
  const h = 5 + (z.nazwa.length % 6);
  oknoStarcia.pokaz({ znak: 'zaloga', kolor: '#ff8a5c', tytul: z.nazwa, opis: 'Haki już wiszą na Twojej burcie. Chcą łupu, karty albo chociaż dobrej opowieści.', pasek: [{ znak: 'dublony', tekst: `${d} dublonów` }], opcje: [
    { ...karty, opis: 'Wygrana: karta, łup i gwiazdka na liście gończym. Przegrana: tracisz kartę.' }, ...walka('Pojedynek z dystansu. Większy łup, ale przegrana łamie kartę.', 'Znajdź czterech ludzi na ich pokładzie. Łup i karta.'), { ...cisza, opis: 'Rozbrojenie, 1 Światło i paczka kart. Bez rozgłosu.' },
    { napis: `Oddaj haracz (${h} dublonów)`, znak: 'dublony', opis: 'Dają Ci spokój na dwie minuty.', brak: d < h ? `Brakuje ${h - d} dublonów.` : undefined, rob: () => { dajDublony(-h); ruszaj(120); } },
    { napis: 'Odbij i uciekaj', opis: 'Masz osiem sekund przewagi.', glowna: true, rob: () => ruszaj(8) }] });
}

/** 🏝️ Brzeg wyspy: typ mówi, co tu jest poza pierścieniem. Wracamy tu po kościach i po lochu, dopóki gracz nie odbije. */
const naBrzegu = { kosci: false, loch: false };
// ── 🎣 POŁÓW: pomost przy każdej wyspie z portem. Ławica wraca po ośmiu minutach żeglugi ──
const LAWICA_WRACA = 480, lowiska = new Map<number, number>();
function otworzPolow(nr: number, ziarno: number) {
  const znane = (stanMorza.ryby ?? []).map((w) => w[0]);
  polow.otworz({ ziarno: (ziarno + Math.floor(window.__gra.czas) * 7919 + Math.floor(Date.now() / 1000)) >>> 0, znane, koniec: (z) => {
    lowiska.set(nr, window.__gra.czas + LAWICA_WRACA); if (!z.length) { otworzBrzeg(nr, 'Wiadro zostało puste. Ławica jeszcze wróci.'); return; }
    const a = dopiszDoAtlasu(stanMorza.ryby ?? [], z), d = wartosc(z); stanMorza.ryby = a.atlas; dajDublony(d); zapiszTeraz(); otworzBrzeg(nr, `Port kupił połów za ${d} dublonów. ${a.nowe.length ? `Nowe w Atlasie Ryb: ${a.nowe.map((i) => gatunek(i)!.nazwa).join(', ')}.` : ''}`.trim()); if (a.komplet) dajPaczke('Za pełny Atlas Ryb.', 2);
  } });
}
function opcjaPolowu(nr: number): Opcja {
  const min = Math.ceil(((lowiska.get(nr) ?? 0) - window.__gra.czas) / 60), a = stanMorza.ryby ?? [], naj = [...a].sort((x, y) => y[2] - x[2])[0];
  return { napis: 'Łów ryby z pomostu', znak: 'ryba', opis: `Trzy przynęty. Atlas Ryb: ${a.length} z ${GATUNKI.length}.${naj ? ` Największa: ${gatunek(naj[0])!.nazwa}, ${naj[2]} cm.` : ''}`, brak: min > 0 ? (min === 1 ? 'Ławica odpłynęła. Wróci za minutę.' : `Ławica odpłynęła. Wróci za ${min} min.`) : undefined, rob: () => { oknoBrzegu.zamknij(); const x = miniGry.otworz('polow-ryb', gdzieJestem(nr)); if ('odmowa' in x) hud.dataset.wyspa = x.odmowa; } };
}
// ── 🏮 ŚWIATŁA PORTU: planszówka w karczmie. Kto przegra stawkę, liczy straty przez osiem minut żeglugi ──
const RYWALE: Przeciwnik[] = [{ id: 'mewa', imie: 'Mewa z pomostu', opis: 'Stawia latarnie tam, gdzie akurat usiądzie.', stawka: 5 }, { id: 'bosman', imie: 'Bosman na emeryturze', opis: 'Zna każdą skałę w tej zatoce.', stawka: 8 }, { id: 'latarniczka', imie: 'Stara Latarniczka', opis: 'Patrzy dwa ruchy dalej i nie mruga.', stawka: 10 }], przegrani = new Map<string, number>(), wygraneSwiatel = () => stanMorza.swiatla ?? [0, 0, 0];
function otworzSwiatla(nr: number, ziarno: number) {
  let paczka = false; const lista = (): Przeciwnik[] => [...RYWALE.map((r) => ({ ...r, brak: (przegrani.get(`${nr}-${r.id}`) ?? 0) > window.__gra.czas ? 'Liczy straty. Wróć za kilka minut.' : window.__gra.dublony < r.stawka ? 'Nie masz na stawkę.' : undefined })), { id: 'dwoje', imie: 'Dwie osoby przy stole', opis: 'Na zmianę, przy jednym ekranie.', stawka: 0 }], przeciwnicy = lista();
  swiatla.otworz({ ziarno: (ziarno + Math.floor(Date.now() / 1000)) >>> 0, przeciwnicy, siada: (p) => dajDublony(-p.stawka), wynik: (p, kto) => {
    const i = RYWALE.findIndex((r) => r.id === p.id); let zdanie = 'Światła gasną, a zatoka czeka na następną partię.'; if (i >= 0 && kto === null) { dajDublony(p.stawka); zdanie = 'Stawka wraca do Ciebie.'; } else if (i >= 0 && kto === 1) zdanie = `Tracisz stawkę: ${p.stawka} dublonów.`;
    else if (i >= 0) { const w = [...wygraneSwiatel()], pierwszy = !w[i]; w[i]++; stanMorza.swiatla = w; dajDublony(p.stawka * 2); przegrani.set(`${nr}-${p.id}`, window.__gra.czas + LAWICA_WRACA); zdanie = `Bierzesz ze stołu ${p.stawka * 2} dublonów.`; if (pierwszy && p.id === 'latarniczka') { paczka = true; zdanie += ' Latarniczka dokłada paczkę kart. Czeka na brzegu.'; } }
    zapiszTeraz(); przeciwnicy.splice(0, przeciwnicy.length, ...lista()); return zdanie; }, koniec: () => { otworzBrzeg(nr); if (paczka) dajPaczke('Od Starej Latarniczki.', 2); } });
}
function opcjaSwiatel(nr: number): Opcja { const w = wygraneSwiatel(); return { napis: 'Zagraj w Światła Portu', znak: 'swiatlo', opis: `Planszówka na latarnie. Pokonani rywale: ${w.filter(Boolean).length} z ${RYWALE.length}.`, rob: () => { oknoBrzegu.zamknij(); const x = miniGry.otworz('swiatla-portu', gdzieJestem(nr)); if ('odmowa' in x) hud.dataset.wyspa = x.odmowa; } }; }
function otworzBrzeg(nr: number, wiesc = ''): void {
  const w = wyspy.lista[nr]; if (!w) return; mapaMorza.zamknij(); cel = null; statek.zatrzymaj(); radio.nastroj('wyspa'); statek.zaloga.pomachaj(); const d = window.__gra.dublony, g = gwiazdki(stanMorza.rozglos), opcje: Opcja[] = [], znow = (t: string) => { poZmianieTalii(); otworzBrzeg(nr, t); };
  if (w.typ === 'handlowa') {
    const n = talia.stan.uszkodzone.size; if (n) opcje.push({ napis: `Napraw kartę (${CENA_NAPRAWY} dublonów)`, znak: 'naprawa', opis: n === 1 ? 'Jedna karta czeka na warsztat.' : `Do naprawy: ${n}.`, brak: d < CENA_NAPRAWY ? 'Za mało dublonów.' : undefined, ai: true, rob: () => { const k = talia.napraw(); if (k) dajDublony(-CENA_NAPRAWY); znow(k ? `${k.nazwa} jest jak nowa.` : ''); } });
    if (przygoda.statek.uszkodzenia) opcje.push({ napis: `Załataj kadłub (${LATANIE_W_PORCIE} dublonów)`, znak: 'statek', opis: odmienProby(zostalo()), brak: d < LATANIE_W_PORCIE ? `Brakuje ${LATANIE_W_PORCIE - d} dublonów.` : undefined, rob: () => { dajDublony(-LATANIE_W_PORCIE); przygoda.statek = napraw(przygoda.statek, KARTA.id, new Date().toISOString()); znow(`Kadłub załatany. ${odmienProby(zostalo())}`); } });
    if (g) { const m = mandat(g, true); opcje.push({ napis: `Zamaż gwiazdkę (${m} dublonów)`, znak: 'gwiazda', opis: 'Pisarz portowy ma dużo atramentu i krótką pamięć.', brak: d < m ? `Brakuje ${m - d} dublonów.` : undefined, rob: () => { dajDublony(-m); stanMorza.rozglos = ogranicz(stanMorza.rozglos + ZA_CO.mandat); znow(`Na liście zostaje ${gwiazdki(stanMorza.rozglos)} z 7.`); } }); }
    for (const [m, n, c] of [['drewno', 4, 6], ['plotno', 2, 6], ['zelazo', 2, 9]] as const) opcje.push({ napis: `Kup: ${nazwaMaterialu(m).toLowerCase()} ${n} (${c} dublonów)`, znak: m, opis: `W ładowni masz ${przygoda.materialy[m]}.`, brak: d < c ? `Brakuje ${c - d} dublonów.` : undefined, rob: () => { dajDublony(-c); przygoda.materialy[m] += n; znow('Materiał jest w ładowni.'); } });
    opcje.push(opcjaPolowu(nr), opcjaSwiatel(nr));
    opcje.push({ napis: 'Zajrzyj na ladę', znak: 'targ', opis: 'Trzy karty na sprzedaż i skup z Twojego plecaka.', rob: () => otworzLade(nr) });
  }
  if (w.typ === 'loch') { const s = lochy.get(nr) ?? 0, ile = [0, 1, 2, 3].filter((i) => s & (1 << i)).length; opcje.push({ napis: 'Zejdź do lochu', znak: 'loch', opis: ile === KOMNAT ? 'Wszystkie skrzynie są już puste.' : `Skrzynie opróżnione: ${ile} z ${KOMNAT}. Każda karta służy raz na wyprawę.`, brak: naBrzegu.loch ? 'Na dziś wystarczy. Odbij i wróć.' : undefined, ai: ile < KOMNAT, rob: () => otworzLoch(nr) }); }
  if (w.typ === 'zabudowa') {
    if (stanMorza.baza === nr) opcje.push({ napis: 'Buduj i ulepszaj', znak: 'warsztat', opis: 'Cztery budynki, cztery moduły statku i ładownia.', rob: () => { oknoBrzegu.zamknij(); oknoBazy.otworz(() => otworzBrzeg(nr)); } }, { napis: 'Odpocznij w obozie', znak: 'baza', opis: talia.stan.uszkodzone.size ? 'Załoga naprawi wszystko, co połamane.' : 'Nic nie jest połamane.', brak: talia.stan.uszkodzone.size ? undefined : 'Wszystkie karty są całe.', ai: true, rob: () => { let n = 0; while (talia.napraw()) n++; znow(`Naprawione: ${n}.`); } });
    else opcje.push({ napis: `Zatknij flagę (${CENA_FLAGI} dublonów)`, znak: 'baza', opis: przygoda.baza === null ? 'To będzie Twoja baza: darmowe naprawy, budynki i woda, na którą Marynarka nie wpływa.' : `Baza przeniesie się tu razem z budynkami. Teraz stoi: ${bazaTu()?.nazwa ?? morzeNr(przygoda.baza.morze).nazwa}.`, brak: d < CENA_FLAGI ? `Brakuje ${CENA_FLAGI - d} dublonów.` : undefined, ai: przygoda.baza === null, rob: () => { dajDublony(-CENA_FLAGI); przygoda.baza = { morze: NR_MORZA, wyspa: nr }; pokazBaze(); znow('Twoja flaga stoi. Na tę wodę Marynarka nie wpływa.'); } });
  }
  opcje.push({ napis: 'Zejdź na wyspę', znak: 'kosc', opis: 'Pierścień, kości i ten, kto tu mieszka. Cumowanie kosztuje.', brak: naBrzegu.kosci ? 'Obszedłeś już tę wyspę. Odbij i wróć.' : undefined, ai: true, rob: () => { oknoBrzegu.zamknij(); naBrzegu.kosci = true; const x = miniGry.otworz('plansza-wyspy', gdzieJestem(nr)); if ('odmowa' in x) hud.dataset.wyspa = x.odmowa; } });
  opcje.push({ napis: 'Odbij od brzegu', glowna: true, rob: () => { oknoBrzegu.zamknij(); radio.nastroj('rejs'); } });
  oknoBrzegu.pokaz({ znak: IKONA_TYPU[w.typ], kolor: TYPY[w.typ].kolor, tytul: w.nazwa, opis: stanMorza.baza === nr ? 'Twoja baza.' : TYPY[w.typ].opis, pasek: [{ znak: 'dublony', tekst: `${d} dublonów` }, ...(g ? [{ znak: 'gwiazda' as const, tekst: `${g} z 7` }] : [])], wiesc, opcje });
}
function otworzLade(nr: number, wiesc = '') {
  const w = wyspy.lista[nr], d = window.__gra.dublony, mam = (id: string) => [...talia.stan.plecak, ...talia.stan.pokład].some((k) => k.id === id), co = (k: Karta) => `${k.przyStole?.sila !== undefined ? `Siła ${k.przyStole.sila}. ` : ''}${k.opis}`, znow = (t: string) => { poZmianieTalii(); otworzLade(nr, t); };
  const kup: Opcja[] = lada([...pulaObcych, ...pulaStatkow], w.ziarno, mam).map((k) => { const c = CENA_KUPNA[k.rzadkosc]; return { napis: `Kup: ${k.nazwa} (${c})`, znak: 'targ', opis: co(k), brak: d < c ? `Brakuje ${c - d} dublonów. ${co(k)}` : undefined, rob: () => { dajDublony(-c); talia.dodaj(k); znow(`${k.nazwa} jest w plecaku.`); } }; });
  // ⚠️ Rady 7, Owocu i relikwii się nie sprzedaje: załoga nie jest towarem, a druga taka relikwia nie wypłynie
  const sprzedaj: Opcja[] = talia.stan.plecak.filter((k) => k.rodzaj !== 'postac' && k.rodzaj !== 'owoc' && !pulaRelikwii.some((r) => r.id === k.id)).slice(0, 6).map((k) => ({ napis: `Sprzedaj: ${k.nazwa} (+${CENA_SPRZEDAZY[k.rzadkosc]})`, znak: 'dublony', opis: co(k), rob: () => { talia.usun(k.id); dajDublony(CENA_SPRZEDAZY[k.rzadkosc]); znow(`${k.nazwa} idzie w świat.`); } }));
  oknoBrzegu.pokaz({ znak: 'targ', kolor: TYPY.handlowa.kolor, tytul: `Lada: ${w.nazwa}`, opis: sprzedaj.length ? 'Kupisz tu kartę, a z plecaka możesz coś sprzedać.' : 'W plecaku nie masz nic na sprzedaż.', pasek: [{ znak: 'dublony', tekst: `${d} dublonów` }], wiesc, opcje: [...kup, ...sprzedaj, { napis: 'Wróć na brzeg', glowna: true, rob: () => otworzBrzeg(nr) }] });
}
function otworzLoch(nr: number) {
  const w = wyspy.lista[nr]; oknoBrzegu.zamknij(); naBrzegu.loch = true; const l = utworzLoch(w.ziarno, [...talia.stan.pokład, ...talia.stan.plecak].filter((k) => doStolu(k) && !talia.uszkodzona(k.id)), lochy.get(nr) ?? 0);
  oknoLochu.otworz(l, w.nazwa, (x) => {
    const bylo = lochy.get(nr) ?? 0; let teraz = x.skrzynie; if (x.lup) dajDublony(x.lup); if (x.stracona) talia.uszkodz(x.stracona);
    // nagroda za dno jest jedna na wyspę: pamięta ją piąty bit
    const dno = x.stan === 'zdobyty' && !(bylo & 16); if (dno) teraz |= 16; if (teraz) lochy.set(nr, teraz); poZmianieTalii(); otworzBrzeg(nr, x.stan === 'przegrana' ? 'Wracasz na brzeg z pustymi rękami.' : x.lup ? `Z lochu wynosisz ${x.lup} dublonów.` : 'Wracasz na brzeg.'); if (dno) { dajMaterialy({ krysztal: 1 }, 'Na samym dnie rósł kryształ.', true); dajPaczke('Za dno lochu.', 2); void szukajMapy('loch'); }
  });
}
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); if (ekran.widoczny() || (e.target as HTMLElement).closest?.('dialog')) return;
  if (k === 'k' && (mapaMorza.otwarty() || !oknoOtwarte())) { listGonczy.zamknij(); mapaMorza.przelacz(); }
  if (k === 'j' && !oknoOtwarte()) { cel = null; panelTalii.album.otworz(); return; }
  if (k === 'o' && (oknoAren.otwarty() || !oknoOtwarte())) { if (oknoAren.otwarty()) oknoAren.zamknij(); else otworzAreny(); }
  if (k === 'b' && !BIEG && (oknoBazy.otwarty() || !oknoOtwarte())) { if (oknoBazy.otwarty()) oknoBazy.zamknij(); else { cel = null; oknoBazy.otworz(); } }
  if (k === 'g') { if (listGonczy.otwarty()) listGonczy.zamknij(); else listGonczy.pokaz(stanMorza.rozglos); }
});

addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== 't') return;
  // ⚠️ Przez GNIAZDO, nie wprost: jak dojdzie druga mini-gra pod tym klawiszem, zmienia się
  // jedna linia tutaj, a nie zasady stołu.
  const w = miniGry.otworz('stol-karciany', gdzieJestem());
  hud.dataset.stol = 'odmowa' in w ? w.odmowa : w.ok;
});

// 🏝️ Spotkania na wyspach — Rada 7 mieszka na archipelagu i trzeba do nich dopłynąć.
const { karty: pulaRady, odrzucone: odrzuconaRada } = przyjmijKarty(pakietRady.karty, pakietRady.pakiet);
if (odrzuconaRada.length) console.warn('🃏 karty Rady odrzucone:', odrzuconaRada);
const { karty: pulaBudynkow, odrzucone: odrzuconeBudynki } = przyjmijKarty(pakietBudynkow.karty, pakietBudynkow.pakiet);
if (odrzuconeBudynki.length) console.warn('🃏 budynki odrzucone:', odrzuconeBudynki);

// ⛵ KADŁUBY NA SPRZEDAŻ. Statek z `bryla.plik` może przyjść TYLKO z pełnego modelu karty —
// paczka dnia (`doKarty`) sprasowuje kartę do `przyStole` i pole `bryla` po drodze ginie.
// Targ to jedyne pole planszy, które wkłada kartę do PLECAKA; port stawia budynki na wyspie,
// więc statku nie ma gdzie indziej kupić. Na pokład wkłada go potem gracz w panelu talii.
// ⚠️ Te karty NIE wchodzą do `pulaObcych`: obca załoga trzymałaby wtedy nasz flagowiec w ręce.
const { karty: pulaStatkow, odrzucone: odrzuconeStatki } = przyjmijKarty(pakietStatkow.karty, pakietStatkow.pakiet);
if (odrzuconeStatki.length) console.warn('🃏 statki odrzucone:', odrzuconeStatki);

// 🏝️ Plansza wyspy. `naLadzie` to wyspy, na których WŁAŚNIE stoimy — wyjście w morze je zwalnia,
// więc tu się WRACA. `postawione` i `zabrane` zostają na zawsze: budynek stoi, a kto odpłynął, odpłynął.
const oknoPlanszy = utworzOknoPlanszy();
const naLadzie = new Set<number>();
const postawione = new Map<number, Set<string>>();
const zabrane = new Set<string>();
let biezacaWyspa = -1;

const swiatPlanszy: SwiatPlanszy = {
  dublony: () => window.__gra.dublony,
  dodajDublony: (n) => { window.__gra.dublony = Math.max(0, window.__gra.dublony + n); },
  przyjmij: (k) => { talia.dodaj(k); poZmianieTalii(); },
  oddaj: (id) => { const k = talia.usun(id); poZmianieTalii(); return k; },
  plecak: () => talia.stan.plecak,
  postaw: (k) => { licznik.budynki += 1; postawione.get(biezacaWyspa)?.add(k.id); },
  stoi: (id) => !!postawione.get(biezacaWyspa)?.has(id),
  zabierz: (id) => { zabrane.add(id); },
  swiatlo: () => window.__gra.swiatlo,
  dodajSwiatlo: (n) => { window.__gra.swiatlo = Math.max(0, window.__gra.swiatlo + n); },
  // 🌪️ Sztorm łamie kartę NA POKŁADZIE — i od razu widać to na prędkości i na tym, ile widać.
  uszkodz: () => { const k = talia.uszkodz(); poZmianieTalii(); return k; },
  doStolu: (sila) => { naStol.silaNastepnej += sila; },
};

function otworzPlansze(nr: number) {
  const w = wyspy.lista[nr];
  if (!w || oknoPlanszy.otwarty()) return;
  biezacaWyspa = nr;
  licznik.wizyty += 1;
  radio.nastroj('wyspa');
  const stoi = postawione.get(nr) ?? new Set<string>();
  postawione.set(nr, stoi);

  // 🏛️ To, co tu stoi, działa OD RAZU po przybiciu — po to się wraca na swoją wyspę.
  let dodatkoweRzuty = 0;
  const dziala: string[] = [];
  for (const b of pulaBudynkow) {
    if (!stoi.has(b.id) || !b.budynek) continue;
    if (b.budynek.odkryjWokol) siatka.odkryj(w.x, w.z, b.budynek.odkryjWokol);
    if (b.budynek.dublonyNaWizyte) swiatPlanszy.dodajDublony(b.budynek.dublonyNaWizyte);
    if (b.budynek.przerzut) dodatkoweRzuty += b.budynek.przerzut;
    dziala.push(b.nazwa);
  }

  // ⚓ OPŁATA ZA CUMOWANIE. Płaci się za PRZYBICIE, nie za pole — dlatego liczy się tu, przed
  // pierwszym rzutem. Bez tego „bezpieczne zacumowanie bez opłaty" nie miało z czego zwalniać.
  const oplata = oplataZaCumowanie(w.ziarno);
  let mniejRzutow = 0;
  let cumowanie: string;
  if (zeStolu.darmoweCumowanie > 0) {
    zeStolu.darmoweCumowanie -= 1;
    cumowanie = `⚓ cumowanie darmowe (${oplata} dublonów zostaje w sakiewce)`;
  } else if (window.__gra.dublony >= oplata) {
    swiatPlanszy.dodajDublony(-oplata);
    cumowanie = `⚓ cumowanie −${oplata}`;
  } else {
    // ⚠️ PUSTA SAKIEWKA NIE ZAMYKA WYSPY. Gra, która nie wpuszcza spłukanego gracza na brzeg,
    // zatrzymuje się na dobre. Cumujesz na dziko: wyspa bierze, co masz, i jeden rzut mniej.
    const bylo = window.__gra.dublony;
    swiatPlanszy.dodajDublony(-bylo);
    mniejRzutow = 1;
    cumowanie = `⚓ cumowanie na dziko: oddajesz ${bylo} i masz o jeden rzut mniej`;
  }
  hud.dataset.cumowanie = cumowanie;

  const kto = ktoNaWyspie(nr, pulaRady);
  // premie ze stołu zużywają się na TEJ wizycie — bierzemy je i zerujemy, żeby nie działały w kółko
  const premieWizyty = {
    rzutKostka: zeStolu.rzutKostka,
    podwojnyTarg: zeStolu.podwojnyTarg,
    uciszenieSztormu: zeStolu.uciszenieSztormu,
    bezCofania: zeStolu.bezCofania,
    ignorujUjemne: zeStolu.ignorujUjemne,
    ujemneNaPremie: zeStolu.ujemneNaPremie,
    skokDoPortu: zeStolu.skokDoPortu,
    wyborKierunku: zeStolu.wyborKierunku,
  };
  const rzutyZeStolu = zeStolu.dodatkowyRuch;
  zeStolu.rzutKostka = 0;
  zeStolu.podwojnyTarg = 0;
  zeStolu.dodatkowyRuch = 0;
  zeStolu.uciszenieSztormu = 0;
  zeStolu.bezCofania = 0;
  zeStolu.ignorujUjemne = 0;
  zeStolu.ujemneNaPremie = 0;
  zeStolu.skokDoPortu = 0;
  zeStolu.wyborKierunku = 0;

  const plansza = utworzPlansze(
    ulozPierscien(w.ziarno, !!kto && !zabrane.has(kto.id)),
    {
      spotkanie: kto,
      budynki: pulaBudynkow.map((k) => ({ karta: k, cena: cenaBudynku(k) })),
      targ: [...pulaObcych, ...pulaStatkow],
      postawione: stoi,
      zabrane,
    },
    los,
    RZUTY_NA_WIZYTE + dodatkoweRzuty + rzutyZeStolu - mniejRzutow,
    premieWizyty,
  );
  oknoPlanszy.otworz(plansza, `${w.nazwa} · ${cumowanie}${dziala.length ? ` · ${dziala.join(', ')}` : ''}`, swiatPlanszy, () => {
    // 🛡️ Tarcze, których sztorm nie wypróbował, WRACAJĄ. Zmierzone na ekranie: Kotwica Obecności
    // ginęła na spokojnej wyspie i karta nie robiła nic — a tarcza czeka na sztorm, nie na wizytę.
    const t = plansza.tarcze();
    zeStolu.uciszenieSztormu += t.uciszenieSztormu;
    zeStolu.bezCofania += t.bezCofania;
    zeStolu.ignorujUjemne += t.ignorujUjemne;
    zeStolu.ujemneNaPremie += t.ujemneNaPremie;
    poZmianieTalii();
    radio.nastroj('rejs');
    hud.dataset.wyspa = `wizyta na wyspie ${nr + 1} skończona`;
    otworzBrzeg(nr);
  });
}

/**
 * 🌀 Most Wiesia · 0.00G — Kwantowy Tunel. Tunel prowadzi MIĘDZY DWIEMA ODKRYTYMI WYSPAMI, więc
 * trzeba stać przy jednej i wybrać drugą. „Bez zużycia tury" na otwartym morzu, gdzie tur nie ma,
 * znaczy jedno: bez żeglugi — i bez mgły odkrytej po drodze.
 */
function otworzTunel(): string {
  if (tunele <= 0) return 'nie masz czym tunelować';
  if (oknoOtwarte()) return 'najpierw zamknij okno';
  const poz = statek.pozycja();
  const tu = wyspy.lista.findIndex((w) => w.odkryta && Math.hypot(w.x - poz.x, w.z - poz.z) <= w.promien + 8);
  if (tu < 0) return 'tunel prowadzi MIĘDZY wyspami — podpłyń do odkrytej wyspy';
  const cele = wyspy.lista
    .map((w, nr) => ({ w, nr }))
    .filter((x) => x.w.odkryta && x.nr !== tu)
    .map((x) => ({ nr: x.nr, nazwa: x.w.nazwa, dystans: Math.round(Math.hypot(x.w.x - poz.x, x.w.z - poz.z)) }))
    // najdalsze na górze — po to jest tunel, żeby nie płynąć tam dwie minuty
    .sort((a, b) => b.dystans - a.dystans);
  if (!cele.length) return 'odkryłeś tylko tę jedną wyspę — tunel nie ma drugiego końca';
  oknoTunelu.otworz(wyspy.lista[tu].nazwa, cele, tunele, (docel) => {
    const w = wyspy.lista[docel];
    if (!w) return;
    tunele -= 1;
    // ⚠️ Wychodzimy OBOK brzegu, nie na brzegu: na wyspę schodzi się samemu, a tunel nie ma prawa
    // otwierać planszy wyspy za gracza.
    statek.pozycja().set(w.x, 0, w.z + w.promien + 2.5);
    statek.zatrzymaj();
    cel = null;
    hud.dataset.tunel = `🌀 tunel → wyspa ${docel + 1}`;
  });
  return `🌀 tunel z wyspy ${tu + 1}`;
}

addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() !== 'q') return;
  hud.dataset.tunel = otworzTunel();
});

/**
 * 🔌 GNIAZDO MINI-GIER. Stół karciany i plansza wyspy wchodzą tą samą drogą, co wejdzie
 * połów ryb i planszówka portowa — przez rejestr, nie przez kolejny `if` w pętli.
 *
 * ⚠️ `main.ts` zostaje JEDYNYM miejscem, które zna i świat, i mini-gry. Mini-gra dostaje
 * `MiejsceGry` i oddaje zdanie; nie importuje tego pliku i nie sięga do statku.
 */
const miniGry = utworzRejestr();

/** Gdzie teraz jesteśmy — jedno miejsce, z którego gniazdo bierze prawdę o świecie. */
function gdzieJestem(nrWyspy: number | null = null): MiejsceGry {
  const nr = nrWyspy ?? ([...naLadzie][0] ?? null);
  const w = nr === null ? null : wyspy.lista[nr];
  return {
    wyspa: nr,
    odkryta: !!w?.odkryta,
    ziarno: w?.ziarno ?? null,
    zaloga: zalogaDoStolu()?.id ?? null,
    zajete: oknoOtwarte(false),   // paczka i karta morza nie zasłaniają brzegu: inaczej wyspa, do której dobiłeś z otwartą paczką, nigdy by się nie odezwała
  };
}

miniGry.zarejestruj({
  id: 'stol-karciany',
  nazwa: 'stół karciany',
  znak: '🎴',
  opis: 'Trzy rundy z obcą załogą. Cisza nie wygrywa i nie przegrywa — sprawia, że runda przestaje istnieć.',
  // ⚠️ Czysta odpowiedź: nikogo w zasięgu albo okno otwarte = nie teraz. Nic tu nie otwieramy.
  dostepna: (m) => !!m.zaloga && !m.zajete,
  otworz: () => otworzStol(),
});

miniGry.zarejestruj({
  id: 'plansza-wyspy',
  nazwa: 'plansza wyspy',
  znak: '🏝️',
  opis: 'Pierścień 16 pól z ziarna wyspy, trzy rzuty 2k6, sztorm czeka na decyzję.',
  dostepna: (m) => m.wyspa !== null && m.odkryta && !m.zajete,
  otworz: (m) => { otworzPlansze(m.wyspa as number); return `plansza wyspy ${(m.wyspa as number) + 1}`; },
});

miniGry.zarejestruj({
  id: 'brzeg-wyspy',
  nazwa: 'brzeg wyspy',
  znak: '⚓',
  opis: 'Handel, loch albo miejsce na bazę: to, co dana wyspa ma poza pierścieniem.',
  dostepna: (m) => m.wyspa !== null && m.odkryta && !m.zajete,
  otworz: (m) => { naBrzegu.kosci = naBrzegu.loch = false; otworzBrzeg(m.wyspa as number); return `brzeg wyspy ${(m.wyspa as number) + 1}`; },
});

miniGry.zarejestruj({
  id: 'polow-ryb', nazwa: 'połów ryb', znak: '🎣', opis: 'Trzy przynęty z pomostu: zarzut, zacięcie i hol. Port skupuje wszystko.',
  dostepna: (m) => m.wyspa !== null && m.odkryta && !m.zajete && wyspy.lista[m.wyspa].typ === 'handlowa' && (lowiska.get(m.wyspa) ?? 0) <= window.__gra.czas,
  otworz: (m) => { otworzPolow(m.wyspa as number, m.ziarno ?? 1); return 'połów z pomostu'; },
});

miniGry.zarejestruj({
  id: 'swiatla-portu', nazwa: 'Światła Portu', znak: '🏮', opis: 'Planszówka z karczmy: latarnie, skały i boje na zatoce pięć na pięć.',
  dostepna: (m) => m.wyspa !== null && m.odkryta && !m.zajete && wyspy.lista[m.wyspa].typ === 'handlowa',
  otworz: (m) => { otworzSwiatla(m.wyspa as number, m.ziarno ?? 1); return 'partia w karczmie'; },
});

const klawisze: Record<string, boolean> = {};
let cel: THREE.Vector3 | null = null;

addEventListener('keydown', (e) => {
  klawisze[e.key.toLowerCase()] = true;
  // ⚠️ Ręka człowieka zawsze wygrywa z autopilotem — inaczej statek szarpałby się z klikniętym celem.
  if (['w', 's', 'a', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase()) && !(e.target as HTMLElement).closest?.('dialog')) { cel = null; if (sternik?.dziala && e.isTrusted) sternik.stoj(); }
  if (e.key.toLowerCase() === 'p' && AI_DOSTEPNE && !ekran.widoczny() && !(e.target as HTMLElement).closest?.('dialog')) { if (sternik?.dziala) sternik.stoj(); else panelAI?.wybierz(); }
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
  if (e.button !== 0 || ekran.widoczny() || oknoOtwarte()) return;
  mysz.x = (e.clientX / innerWidth) * 2 - 1;
  mysz.y = -(e.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(mysz, kamera);
  const trafienia = raycaster.intersectObject(morze.tafla, false);
  if (trafienia.length) { if (sternik?.dziala) sternik.stoj(); cel = trafienia[0].point.clone(); }
});

window.__gra = { wynik: 0, pozycja: { x: 0, z: 0 }, monety: 0, czas: 0, x: 0, z: 0, predkosc: 0, cel: null, odkryte: 0, wyspy: 0, rozbrojone: 0, obceBlisko: 0, naPokladzie: 0, wPlecaku: 0, zaloga: 0, promien: 0, maksPredkosc: 0, koi: 0, doStolu: false, spotkani: 0, dublony: 0, paczki: 0, swiatlo: 0, uszkodzone: 0, mapa: 0, tunele: 0, gwiazdki: 0, scigaja: 0, statki: 0, baza: null, morze: NR_MORZA, materialy: {}, wycena: 0, okno: null };

// 🧪 Tylko w trybie dewelopera: ustaw kurs z konsoli albo z testu (puppeteer nie ma jak kliknąć w morze).
// W zbudowanej grze tego nie ma — `import.meta.env.DEV` wycina blok przy budowaniu.
if (import.meta.env.DEV) {
  (window as unknown as { __plyn: (x: number, z: number) => void }).__plyn = (x, z) => { cel = new THREE.Vector3(x, 0, z); };
  (window as unknown as { __wyspa: () => { x: number; z: number } | null }).__wyspa = () => {
    const w = wyspy.najblizsza(statek.pozycja().x, statek.pozycja().z);
    return w ? { x: w.x, z: w.z } : null;
  };
  // 🧪 Obce załogi i skok — TYLKO w trybie dewelopera: bez tego sprawdzenie stołu znaczyłoby
  // pół godziny żeglugi przez mgłę przy każdej poprawce zasad.
  (window as unknown as { __obce: () => unknown }).__obce = () =>
    obce.lista.map((z) => ({ id: z.id, rodzaj: z.rodzaj, stan: z.czujnosc.stan, promien: z.promien, x: Math.round(z.pozycja.x), z: Math.round(z.pozycja.z), rozbrojona: z.rozbrojona, ograna: ograne.has(z.id) }));
  (window as unknown as { __wyspy: () => unknown }).__wyspy = () =>
    wyspy.lista.map((w, nr) => ({ nr, x: Math.round(w.x), z: Math.round(w.z), promien: w.promien, odkryta: w.odkryta, typ: w.typ, nazwa: w.nazwa, naLadzie: naLadzie.has(nr), postawione: [...(postawione.get(nr) ?? [])], kto: ktoNaWyspie(nr, pulaRady)?.nazwa ?? null }));
  (window as unknown as { __skocz: (x: number, z: number) => void }).__skocz = (x, z) => {
    statek.pozycja().set(x, 0, z);
    statek.zatrzymaj();
    cel = null;
  };
  // 🧪 Talia z konsoli: te same drogi, którymi klika gracz w panelu — żaden skrót na boku.
  (window as unknown as { __talia: Record<string, unknown> }).__talia = {
    pokladowi: statek.zaloga,
    zaladuj: (id: string) => { const ok = talia.zaladuj(id); poZmianieTalii(); return ok; },
    zdejmij: (id: string) => { const ok = talia.zdejmij(id); poZmianieTalii(); return ok; },
    dodaj: (k: Karta) => { talia.dodaj(k); poZmianieTalii(); },
    stol: () => otworzStol(),
    rozglos: (n: number) => { zmienRozglos(n); return stanMorza.rozglos; },
    dublony: (n: number) => dajDublony(n),
    materialy: (m: Partial<Zapas>) => { for (const k of MATERIALY) przygoda.materialy[k] += m[k] ?? 0; }, przygoda: () => przygoda, przeprawa: przeprawa.test, wrota: () => miejsce, baza: () => bazaTu(),
    dziura: () => dziura('Próba przy stole Klaudiusza.'), skarbiec: () => sprawdzSkarbiec(), hak: hak.test, polow: polow.test, swiatla: swiatla.test, brzeg: (nr: number) => otworzBrzeg(nr), port: () => wyspy.lista.findIndex((w) => w.typ === 'handlowa'), odkryj: (nr: number) => { wyspy.lista[nr].odkryta = true; }, skarby: () => skarby, znaki: () => znaki.map((z) => ({ id: z.id, co: z.co, x: z.x, z: z.z })), odswiezSkarby, odswiezKapitanow, gosc: () => gosc, szukajMapy, wyslij: () => doSkarbca(),
    armaty: armaty.test, areny: () => otworzAreny(), arena: (a: Arena) => { arena = a; zeStada = true; },
    widmo: () => { const z = obce.lista.find((x) => x.rodzaj === 'widmo'); return z ? { x: z.pozycja.x, z: z.pozycja.z } : null; },
    morze: () => ({ ...stanMorza, lochy: [...lochy], wrakiWszystkie: wraki }),
    wyspa: (nr: number) => { naLadzie.add(nr); otworzPlansze(nr); },
    paczka: () => dajPaczke('Próba przy stole Klaudiusza.'),
    // 🧪 Konkretne odbicie z paczki dnia — tą samą drogą, którą karta wchodzi z paczki (`doKarty`),
    // żeby dało się sprawdzić JEDEN efekt bez losowania paczek do rana.
    zPaczki: (id: string, rzadkosc: string) => {
      if (!pakietDnia) return 'paczka dnia odrzucona';
      const k = pakietDnia.cards.find((c) => c.id === id);
      if (!k) return `nie ma karty ${id}`;
      const karta = doKarty(k, rzadkosc as Karta['rzadkosc'], pakietDnia.dzien);
      if (!karta) return `nie ma odbicia ${rzadkosc}`;
      talia.dodaj(karta);
      poZmianieTalii();
      return karta.nazwa;
    },
    stosDubli: () => Object.fromEntries(stosDubli),
    zeStolu: () => ({ ...zeStolu, naStol: { ...naStol }, tunele, mapa: `${fragmentyMapy}/${FRAGMENTOW_MAPY}` }),
    tunel: () => otworzTunel(),
    // 🧪 Co gniazdo zna i co da się odpalić TU — bez zgadywania z ekranu.
    minigry: () => ({
      wszystkie: miniGry.wszystkie().map((g) => ({ id: g.id, nazwa: g.nazwa, znak: g.znak })),
      tutaj: miniGry.dla(gdzieJestem()).map((g) => g.id),
      miejsce: gdzieJestem(),
    }),
    zapisz: () => { zapiszTeraz(); return localStorage.getItem('one-jo-puso:zapis')?.length ?? 0; },
    // 🧪 Wstrzymanie zapisu — żeby dało się sprawdzić, co gra robi ze ZEPSUTYM zapisem. Bez tego
    // każda podmiana w magazynie ginęła pod zapisem, który gra robi przy wychodzeniu ze strony.
    wstrzymaj: () => { wolnoZapisywac = false; return true; },
    zapis: () => { const t = localStorage.getItem('one-jo-puso:zapis'); return t ? JSON.parse(t) : null; },
    uszkodzone: () => [...talia.stan.uszkodzone],
    napraw: () => talia.napraw()?.nazwa ?? null,
    // 🧪 Układ pierścienia wyspy BEZ wchodzenia na nią — ziarno jest stałe, więc to tylko podejrzenie
    // tego, co i tak tam jest. Kości dalej są losowe: niczego tu nie ustawiamy pod wynik.
    pierscien: (nr: number) => {
      const w = wyspy.lista[nr];
      if (!w) return null;
      const kto = ktoNaWyspie(nr, pulaRady);
      return ulozPierscien(w.ziarno, !!kto && !zabrane.has(kto.id)).map((p) => `${p.nr}:${p.rodzaj}`);
    },
    stan: () => ({
      pokład: talia.stan.pokład.map((k) => k.id),
      plecak: talia.stan.plecak.map((k) => k.id),
      bonusy: talia.bonusy(),
      kadłub: kadlubZTalii(),
    }),
  };
}

if (import.meta.env.DEV) (window as unknown as { __scena: unknown }).__scena = { scena, kamera, renderer, talia };

let odslonietychBylo = 0;
let rozbrojonychBylo = 0;

// 💾 ZAPIS GRY. Jedno miejsce, w którym stan gry zamienia się w tekst i z powrotem.
// ⚠️ Zapis jest ODBICIEM stanu, nie stanem: gra dalej trzyma prawdę w swoich modułach.
const magazyn = {
  getItem: (k: string) => localStorage.getItem(k),
  setItem: (k: string, v: string) => localStorage.setItem(k, v),
  removeItem: (k: string) => localStorage.removeItem(k),
};

function zbierzZapis(): Zapis {
  const p = statek.pozycja();
  return {
    wersja: WERSJA,
    zapisano: new Date().toISOString(),
    swiat: SWIAT,
    statek: { x: p.x, z: p.z },
    dublony: window.__gra.dublony,
    swiatlo: window.__gra.swiatlo,
    paczki: window.__gra.paczki,
    czas: window.__gra.czas,
    mapa: fragmentyMapy,
    tunele,
    talia: {
      poklad: talia.stan.pokład,
      plecak: talia.stan.plecak,
      uszkodzone: [...talia.stan.uszkodzone],
    },
    mgla: doBase64(siatka.bity()),
    // ⚠️ Zapisujemy NASZ licznik, nie `wyspy.ileOdslonietych()`. Ta druga liczba powstaje dopiero
    // w pętli, więc zapis zrobiony przed pierwszą klatką mówiłby „zero odkrytych wysp" o świecie,
    // po którym gracz żegluje od godziny.
    odkrytychWysp: odslonietychBylo,
    rozbrojonychBylo,
    rozbrojone: obce.lista.filter((z) => z.rozbrojona && z.rodzaj === 'piraci').map((z) => z.id),
    ograne: [...ograne],
    postawione: [...postawione].map(([nr, ids]) => [nr, [...ids]] as [number, string[]]),
    zabrane: [...zabrane],
    stosDubli: [...stosDubli],
    zeStolu: { ...zeStolu },
    naStol: { ...naStol },
    morze: { ...stanMorza, wraki: [...stanMorza.wraki], lochy: [...lochy], areny: [...stanMorza.areny], ...(stanMorza.ryby?.length ? { ryby: stanMorza.ryby } : {}), ...(stanMorza.swiatla ? { swiatla: stanMorza.swiatla } : {}) },
    przygoda: { ...przygoda, materialy: { ...przygoda.materialy }, budynki: { ...przygoda.budynki }, rozbitkowie: [...przygoda.rozbitkowie] },
  };
}

function odNowa() {
  // 🗑️ Od nowa: kasujemy zapis i PRZEŁADOWUJEMY stronę. Składanie świata od zera w locie
  // znaczyłoby drugą ścieżkę startu gry — a druga ścieżka startu to drugi zestaw błędów.
  skasuj(magazyn);
  wolnoZapisywac = false;
  location.reload();
}
const pasekZapisu = utworzPasekZapisu(odNowa);
let wolnoZapisywac = !BIEG;
let ostatniTekst = '';

function zapiszTeraz() {
  if (!wolnoZapisywac) return;
  const z = zbierzZapis();
  // ⚠️ Nie piszemy tego samego dwa razy: statek stoi w porcie całe minuty, a magazyn nie jest
  // od tego, żeby go co trzy sekundy przepisywać tą samą treścią.
  const tekst = JSON.stringify(z);
  if (tekst === ostatniTekst) return;
  const w = zapisz(z, magazyn);
  if ('odmowa' in w) { pasekZapisu.bledny(w.odmowa); return; }
  ostatniTekst = tekst;
  pasekZapisu.zapisano(new Date());
}

/** Wkłada zapis do gry. Oddaje zdanie, które gracz przeczyta na pasku. */
function wlozZapis(z: Zapis): string {
  // ⚠️ Karty z zapisu PRZECHODZĄ PRZEZ WIDEŁKI. To jest plik, który da się otworzyć i przepisać
  // — a karta „+99 do prędkości" nie ma prawa wejść do gry tylko dlatego, że leżała w magazynie.
  const poklad = przyjmijKarty(z.talia.poklad);
  const plecak = przyjmijKarty(z.talia.plecak);
  if (poklad.odrzucone.length || plecak.odrzucone.length) {
    console.warn('💾 karty z zapisu odrzucone przez widełki:', [...poklad.odrzucone, ...plecak.odrzucone]);
  }
  talia.wczytaj({ poklad: poklad.karty, plecak: plecak.karty, uszkodzone: z.talia.uszkodzone });
  poZmianieTalii();

  window.__gra.dublony = z.dublony;
  window.__gra.swiatlo = z.swiatlo;
  window.__gra.paczki = z.paczki;
  window.__gra.czas = z.czas;
  fragmentyMapy = z.mapa;
  tunele = z.tunele;

  statek.pozycja().set(z.statek.x, 0, z.statek.z);
  statek.zatrzymaj();
  siatka.wczytajBity(zBase64(z.mgla));
  // ⚠️ Wyspy wynurzamy OD RAZU, a nie w pierwszej klatce. Zmierzone na ekranie: gra zapisana
  // przed pierwszą klatką pamiętała zero wysp, a po wczytaniu wypłacała paczkę za każdą z nich
  // — za odkrycia sprzed godziny. Świat po wczytaniu ma być spójny NATYCHMIAST.
  wyspy.odsloń((wx, wz) => !!siatka.kafelek(wx, wz)?.odkryty);
  // Licznik bierze to, co większe: zapis albo stan, który właśnie z tego zapisu wyszedł.
  odslonietychBylo = Math.max(z.odkrytychWysp, wyspy.ileOdslonietych());
  rozbrojonychBylo = z.rozbrojonychBylo;
  for (const id of z.ograne) ograne.add(id);
  const cisi = new Set(z.rozbrojone);
  for (const o of obce.lista) { if (o.rodzaj !== 'piraci') continue; o.rozbrojona = cisi.has(o.id); o.spokojna = ograne.has(o.id); }
  Object.assign(stanMorza, oczyscMorze(z.morze, wyspy.lista.length));
  for (const [nr, bity] of stanMorza.lochy) lochy.set(nr, bity);
  obce.usunWraki(stanMorza.wraki);
  przygoda = oczyscPrzygode(z.przygoda, NR_MORZA, stanMorza.baza, wyspy.lista.length, nowyKadlub(), BOK_SIATKI);
  pokazRozbitkow();
  // zapis sprzed Etapu 3 dostaje drewno za wyspy, które już odkrył: nikt nie zaczyna budowy z pustą ładownią dlatego, że grał wcześniej
  if (!z.przygoda) przygoda.materialy.drewno = 2 * odslonietychBylo;
  pokazBaze(); wyspy.odsloń((wx, wz) => !!siatka.kafelek(wx, wz)?.odkryty); odslonietychBylo = Math.max(odslonietychBylo, wyspy.ileOdslonietych());
  for (const [nr, ids] of z.postawione) postawione.set(nr, new Set(ids));
  for (const id of z.zabrane) zabrane.add(id);
  for (const [id, ile] of z.stosDubli) stosDubli.set(id, ile);
  Object.assign(zeStolu, z.zeStolu);
  Object.assign(naStol, z.naStol);

  const kiedy = new Date(z.zapisano);
  return `💾 wczytano grę z ${Number.isNaN(kiedy.getTime()) ? 'poprzedniej sesji' : kiedy.toLocaleString(LOKALNY())}`;
}

if (BIEG) document.body.classList.add('bieg');
const wczytany = BIEG ? { odmowa: 'Bieg Sprawnościowy zaczyna od pustej mapy.' } : wczytaj(magazyn, SWIAT);
if ('zapis' in wczytany) {
  pasekZapisu.powitanie(wlozZapis(wczytany.zapis));
} else {
  // ⚠️ Mówimy, DLACZEGO zaczynamy od nowa. „Pierwsze wypłynięcie" po utracie zapisu wyglądałoby
  // jak kradzież. Starego zapisu NIE kasujemy sami — pierwszy zapis i tak go nadpisze.
  pasekZapisu.powitanie(`⛵ ${wczytany.odmowa}`);
  console.info('💾 zapis:', wczytany.odmowa);
}

// ⏱️ Zapisujemy co 3 s (gdy coś się zmieniło) i ZAWSZE przy wychodzeniu ze strony.
// `pagehide` łapie też zamknięcie karty i telefon, który uśpił przeglądarkę — `beforeunload` nie.
setInterval(zapiszTeraz, 3000);
addEventListener('pagehide', zapiszTeraz);
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') zapiszTeraz(); });

// 🎴 Adres `?miejsce=stol` (gałąź na Drzewie Gier): po wypłynięciu od razu siadasz do kart, o ile obca załoga jest w pobliżu.
let prostoDoStolu = new URLSearchParams(location.search).get('miejsce') === 'stol' ? Infinity : 0;
// 🌅 Ekran startowy to ten sam świat, tylko kamera stoi przy wodzie. Zapis jest już wczytany, więc statek czeka tam, gdzie stanął.
const ekran = utworzEkranStartu({
  zapis: 'zapis' in wczytany ? { kiedy: () => new Date(wczytany.zapis.zapisano).toLocaleString(LOKALNY(), { dateStyle: 'long', timeStyle: 'short' }), wyspy: odslonietychBylo, wysp: wyspy.lista.length, dublony: wczytany.zapis.dublony, morze: KARTA.nazwa } : null,
  naStart: () => { ciszaDo = window.__gra.czas + 9; radio.start(); rezyser.przejdz('rejs', 3); if (PAR.get('miejsce') === 'arena') otworzAreny(); if (prostoDoStolu) obce.przywolaj(statek.pozycja()); if (prostoDoStolu) prostoDoStolu = window.__gra.czas + 1.6; },
  odNowa,
});
// 🏟️ `?miejsce=arena` prowadzi prosto do aren, a `?arena=<id>` otwiera szkic Stada przy Katedrze (zanim dostanie ✓).
const szkicAreny = PAR.get('arena'); if (szkicAreny && /^r-[0-9a-f]{8}$/.test(szkicAreny)) void fetch(`/api/jo-puso/areny/${szkicAreny}`).then((r) => r.json()).then((j) => { if (!j.arena || sprawdzArene(j.arena).length) throw new Error(j.message ?? 'zła arena'); ekran.wyplyn(); grajArene(j.arena, true); }).catch((e) => pulpit.powiedz(`Nie ma takiego szkicu areny: ${e.message}`, 'arena'));
obce.ustawWidmo(stanMorza.widma < pulaRelikwii.length ? stanMorza.widma : null);
// 🌀 Po przejściu przez Wrota nie ma ekranu startowego: światło gaśnie i jesteś już na nowym morzu.
try { if (sessionStorage.getItem('ojp:wplyw') === String(NR_MORZA)) { sessionStorage.removeItem('ojp:wplyw'); ekran.wyplyn(); const p = document.createElement('div'), h = document.createElement('h2'), o = document.createElement('p'); p.className = 'wplyw'; h.textContent = KARTA.nazwa; o.textContent = KARTA.opis; p.append(h, o); document.body.appendChild(p); setTimeout(() => p.remove(), 5200); } } catch { /* prywatne okno: zostaje ekran startowy */ }
if (!BIEG) { void sprawdzSkarbiec().then(doSkarbca).then(odswiezSkarby).then(odswiezKapitanow); setInterval(() => void doSkarbca(), 20_000); setInterval(() => void odswiezKapitanow(), 120_000); }
const zagrozenia = utworzZagrozenia(kamera);
const BEZ_STERU: Record<string, boolean> = {};

// 🤖 Towarzysz AI przy sterze (tylko w Katedrze gospodarza: gość z internetu nie wydaje cudzych tokenów).
let sternik: Sternik | null = null, ostatniaMysl: Decyzja | undefined;
const mostGry = {
  poz: () => statek.pozycja(), predkosc: () => statek.maks(), kraniec: KRANIEC, plynie: () => cel !== null,
  plyn: (x: number, z: number) => { cel = new THREE.Vector3(x, 0, z); }, stoj: () => { cel = null; statek.zatrzymaj(); },
  wyspy: () => wyspy.lista.map((w, nr) => ({ nr, nazwa: w.nazwa, typ: TYPY[w.typ].nazwa.toLowerCase(), x: w.x, z: w.z, promien: w.promien, odkryta: w.odkryta })), odkryte: (x: number, z: number) => !!siatka.kafelek(x, z)?.odkryty,
  zalogi: () => obce.lista.filter((z) => z.rodzaj === 'piraci').map((z) => ({ id: z.id, x: z.pozycja.x, z: z.pozycja.z, obca: !z.rozbrojona, doKart: !z.rozbrojona && !ograne.has(z.id) })),
  owoc: () => ({ za: owoc.doOdnowienia(), zasieg: owoc.zasiegBazowy() + talia.bonusy().zasiegOwocu }), uzyjOwocu: () => { uzyjOwocu(); },
  siadz: () => otworzStol(), stol: () => stolTeraz, plecak: () => talia.stan.plecak, wolnaKoja: () => talia.zaloga().length < talia.stan.miejscZalogi + talia.bonusy().miejsceZalogi,
  naPoklad: (id: string) => { const ok = talia.zaladuj(id); poZmianieTalii(); return ok; },
  fakty: () => ({ wyspy: wyspy.ileOdslonietych(), wysp: wyspy.lista.length, cisi: obce.ileRozbrojonych(), zalog: obce.ilePiratow(), dublony: window.__gra.dublony, swiatlo: window.__gra.swiatlo, poklad: talia.stan.pokład.map((k) => k.nazwa) }),
};
const panelAI = AI_DOSTEPNE ? utworzPanelTowarzysza({ wlacz: (s) => oddajSter(s), wylacz: () => sternik?.stoj() }) : null;
function oddajSter(s: Silnik, limit = Infinity) {
  sternik?.stoj(); const t = new Towarzysz(s, los); sternik = new Sternik(mostGry, t, limit, BIEG ? 0.7 : 1);
  const pokaz = (d?: Decyzja) => { if (d) ostatniaMysl = d; panelAI?.rysuj({ dziala: !!sternik?.dziala, mysli: !!sternik?.mysli, ostatnia: ostatniaMysl, ile: t.dziennik.length }); if (BIEG) zglosBieg(t, 'gra'); };
  sternik.naZmiane = pokaz; sternik.naKoniec = (p) => { if (BIEG) zglosBieg(t, p); else if (p === 'koniec') pulpit.powiedz('Towarzysz nie widzi już, dokąd płynąć. Ster jest Twój.', 'towarzysz'); }; ostatniaMysl = undefined; sternik.ruszaj();
}
/** Wspólny kontrakt Biegu Sprawnościowego: te same pola oddaje każda gra, punkty liczy most. */
function zglosBieg(t: Towarzysz, stan: 'gra' | Powod) {
  const g = window.__gra, m = { wyspy: wyspy.ileOdslonietych(), cisi: obce.ileRozbrojonych(), ...licznik, dublony: g.dublony, swiatlo: g.swiatlo, spotkani: g.spotkani };
  (window as unknown as { __bieg: unknown }).__bieg = { wersja: 1, gra: 'one-jo-puso', stan: stan === 'gra' ? 'gra' : 'koniec', powod: stan === 'gra' ? null : stan, kroki: t.dziennik.length, sam: t.dziennik.filter((d) => d.zrodlo !== 'zapas').length, metryki: m, muzyka: radio.teraz()?.plik ?? null, ...(stan === 'gra' ? {} : { zdarzenia: t.zdarzenia(stan, `Wyspy ${m.wyspy}, rozbrojone załogi ${m.cisi}, wygrane stoły ${m.wygrane}, dublony ${m.dublony}.`) }) };
}
if (BIEG) setTimeout(() => { ekran.wyplyn(); setTimeout(() => oddajSter(czytajSilnik(), Math.min(120, Math.max(5, Number(PAR.get('limit')) || 40))), 3200); }, 1500);


const STRONY_SWIATA = ['wschodzie', 'południowym wschodzie', 'południu', 'południowym zachodzie', 'zachodzie', 'północnym zachodzie', 'północy', 'północnym wschodzie'];
let ostatni = performance.now();
// 🧪 Krok „na rękę" (tylko DEV): przeglądarka dławi `requestAnimationFrame` w schowanym oknie — próba
// „dopłyń do wyspy" stała w miejscu, bo zegar gry nie szedł. Z tym można przeliczyć świat bez okna.
let bezRaf = false;
let klatka = 0;
// 🐢 Gdy karta nie nadąża (np. liczy film w tle), obraz schodzi o stopień z ostrości, zamiast szarpać. Tylko w dół i tylko trzy stopnie.
const OSTROSCI = [Math.min(devicePixelRatio, 1.5), Math.min(devicePixelRatio, 1), 0.75];
let ostrosc = 0;
let wolnych = 0;
function pilnujPlynnosci(ms: number) {
  if (ms > 250 || bezRaf || ostrosc >= OSTROSCI.length - 1) return;   // > 250 ms = karta była w tle, to nie jest powolność
  wolnych = Math.max(0, wolnych + (ms > 27 ? 1 : -2));
  if (wolnych < 90) return;
  wolnych = 0;
  ostrosc += 1;
  renderer.setPixelRatio(OSTROSCI[ostrosc]);
}
function petla(teraz: number) {
  pilnujPlynnosci(teraz - ostatni);
  const dt = Math.min((teraz - ostatni) / 1000, 0.05);
  ostatni = teraz;

  // ⏳ Złota Pauza Mistrza Pauzy: świat zwalnia o połowę, statek płynie normalnie.
  // 💥 Pojedynek armatni ma własną scenę. Świat czeka tam, gdzie go zostawiłeś.
  if (armaty.krok(dt, !bezRaf)) { window.__gra.okno = 'armaty'; zagrozenia([], false); if (!bezRaf) klatka = requestAnimationFrame(petla); return; }
  if (swiatla.krok(dt, !bezRaf)) { window.__gra.okno = 'swiatla'; zagrozenia([], false); if (!bezRaf) klatka = requestAnimationFrame(petla); return; }
  if (polow.krok(dt, !bezRaf)) { window.__gra.okno = 'polow'; zagrozenia([], false); if (!bezRaf) klatka = requestAnimationFrame(petla); return; }
  if (hak.krok(dt, !bezRaf)) { window.__gra.okno = 'hak'; zagrozenia([], false); if (!bezRaf) klatka = requestAnimationFrame(petla); return; }
  if (przeprawa.krok(dt, !bezRaf)) { window.__gra.okno = 'przeprawa'; zagrozenia([], false); if (!bezRaf) klatka = requestAnimationFrame(petla); return; }
  const dtSwiata = window.__gra.czas < zlotaPauzaDo ? dt * 0.5 : dt;
  morze.krok(dtSwiata);
  // 💛 Kurs Serca Kapitana: przez 8 s statek trzyma kurs, choćby ręka zwolniła ster.
  // 🎴 Przy stole ster stoi: ręce są zajęte kartami, a łódź ma zostać w kadrze.
  const okno = oknoOtwarte(), ster = okno && !oknoPlanszy.otwarty() || rywalStolu ? BEZ_STERU : klawisze;
  statek.krok(dt, window.__gra.czas < kursSercaDo && !rywalStolu ? { ...ster, w: true } : ster, cel);
  // ⚓ Kraniec mapy: statek nie wypływa poza kafelki — inaczej gra pokazuje puste morze bez mgły.
  const poz = statek.pozycja();
  poz.x = Math.max(-KRANIEC, Math.min(KRANIEC, poz.x));
  poz.z = Math.max(-KRANIEC, Math.min(KRANIEC, poz.z));
  // 🔥 Iskra w Kotle Flash Boba: szerszy krąg odkrycia, póki działa
  // 👁️ Ile widać: BAZA małej łodzi + to, co dokładają karty na pokładzie. Jedno miejsce na tę liczbę.
  const promien = 1 + talia.bonusy().promienOdkrycia + (window.__gra.czas < przyspieszenieDo ? 1 : 0);
  siatka.odkryj(poz.x, poz.z, promien);
  for (const w of wraki) if (!stanMorza.wraki.includes(w.id) && Math.hypot(w.x - poz.x, w.z - poz.z) < 8) siatka.odkryj(w.x, w.z, 3);   // maszt wraku rozcina mgłę: ma kusić z daleka, a nie wyskakiwać spod dziobu
  for (const t of tratwy) t.krok(poz); const kap = naTratwach().map((k) => ({ k, d: Math.hypot(k.x - poz.x, k.z - poz.z) })).sort((a, b) => a.d - b.d)[0]; if (!kap || kap.d > 9) ciszaRatunku = false;
  for (const z of znaki) z.krok(poz); for (const z of znaki) if (Math.hypot(z.x - poz.x, z.z - poz.z) < 14) siatka.odkryj(z.x, z.z, 3); const nad = znaki.find((z) => Math.hypot(z.x - poz.x, z.z - poz.z) < 3.4); if (!nad) pominiety = ''; else if (nad.id !== pominiety && !ekran.widoczny() && !oknoOtwarte() && !samMysli()) nadSkarbem(nad);
  if (kap && !ekran.widoczny() && !oknoOtwarte() && !samMysli()) { if (kap.d < 14) siatka.odkryj(kap.k.x, kap.k.z, 3); if (kap.d < 3.2 && !ciszaRatunku) { if (kap.k.od && gosc) ratujGoscia(gosc); else ratuj(kap.k.id); } else if (kap.d < 60 && slyszany !== kap.k.id) { slyszany = kap.k.id; pulpit.powiedz(`Na ${STRONY_SWIATA[Math.round(((Math.atan2(kap.k.z - poz.z, kap.k.x - poz.x) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8]} ktoś macha latarnią. To kapitan statku ${kap.k.nazwa}${kap.k.od ? ` z Katedry ${kap.k.od}` : ''}.`, 'kotwica'); } }
  wrota.krok(poz); const doWrot = BIEG ? 99 : Math.hypot(wrota.x - poz.x, wrota.z - poz.z); if (doWrot < 16) siatka.odkryj(wrota.x, wrota.z, 5);
  if (doWrot > 11) przyWrotach = false; else if (doWrot < 5.5 && !przyWrotach && !samMysli() && !ekran.widoczny() && !oknoOtwarte()) { przyWrotach = true; otworzWrota(); }
  siatka.krok(dtSwiata);
  wyspy.odsloń((wx, wz) => !!siatka.kafelek(wx, wz)?.odkryty);
  wyspy.krok(dtSwiata);
  zaloga.krok(dt);
  const cisza = okno || ekran.widoczny() || window.__gra.czas < ciszaDo, gw = gwiazdki(stanMorza.rozglos), dom = bazaTu(), krag = SCHRONIENIE[przygoda.budynki.przystan];
  for (const w of obce.krok(dtSwiata, { nasz: statek.pozycja(), predkosc: statek.predkosc(), stoi: rywalStolu, cisza, gwiazdki: gw, schronienie: dom ? { x: dom.x, z: dom.z, promien: krag } : null, ciszej: przygoda.statek.statystyki.cisza })) {
    if (w.typ === 'starcie') { if (!oknoOtwarte()) otworzStarcie(w.z); }
    else if (w.typ === 'widmo') pulpit.powiedz(`Na ${STRONY_SWIATA[Math.round(((Math.atan2(w.z.pozycja.z - statek.pozycja().z, w.z.pozycja.x - statek.pozycja().x) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8]} płynie coś, co nie rzuca cienia.`, 'widmo');
    // cała eskadra mówi jednym głosem: trzy takie same wieści naraz zasłaniały pół morza
    else if (w.typ === 'zauwazyl' && w.z.rodzaj === 'marynarka' && obce.lista.some((x) => x !== w.z && x.rodzaj === 'marynarka' && x.czujnosc.stan === 'sciga')) continue;
    else if (w.typ === 'zauwazyl') pulpit.powiedz(w.z.rodzaj === 'marynarka' ? `${w.z.nazwa} bierze Cię na cel. Odpłyń albo szykuj papiery.` : w.z.rodzaj === 'widmo' ? 'Widmo obraca dziób w Twoją stronę.' : `${w.z.nazwa} rusza za Tobą.`, w.z.rodzaj === 'marynarka' ? 'okret' : w.z.rodzaj === 'widmo' ? 'widmo' : 'zaloga');
    else if (w.typ === 'zgubil' && w.z.rodzaj !== 'widmo' && !w.z.spokojna && !w.z.rozbrojona) pulpit.powiedz(`${w.z.nazwa} traci Cię z oczu.`, 'zaloga');
  }
  // ⭐ Gwiazdki stygną, gdy Marynarka Cię nie widzi; przy własnej bazie dwa razy szybciej.
  if (!cisza && stanMorza.rozglos && !obce.widziMarynarka()) { chwilaCiszy += dtSwiata; const p0 = statek.pozycja(); if (chwilaCiszy > (dom && Math.hypot(p0.x - dom.x, p0.z - dom.z) < krag ? CHWILA_PRZY_BAZIE * STYGNIE[przygoda.budynki.przystan] : CHWILA_CISZY)) zmienRozglos(ZA_CO.chwilaCiszy, 'Poszukiwania cichną.'); } else if (!cisza) chwilaCiszy = 0;
  owoc.krok(dt);
  // 🪨 Brzegi i burty: ląd i cudzy kadłub zatrzymują statek, zamiast go przepuszczać.
  const kadlub = statek.pozycja();
  for (const [nr, w] of wyspy.lista.entries()) {
    if (!w.odkryta) continue;
    const dx = kadlub.x - w.x;
    const dz = kadlub.z - w.z;
    const d = Math.hypot(dx, dz);
    const brzeg = w.promien + 1.2;
    if (d >= brzeg || d === 0) continue;
    // ⚓ Dotknąłeś brzegu — schodzisz na wyspę i otwiera się jej plansza. Raz na przybicie:
    // dopóki nie odbijesz na morze, ta wyspa już nie pyta drugi raz.
    if (!naLadzie.has(nr) && !ekran.widoczny()) {
      naLadzie.add(nr);
      // 🔌 Wyspa odpala SWOJĄ mini-grę przez gniazdo. Dziś każda ma tę samą planszę; jutro
      // wyspa z portem dostanie połów, a nikt nie będzie przepisywał tej pętli.
      const w = miniGry.otworz('brzeg-wyspy', gdzieJestem(nr));
      if ('odmowa' in w) naLadzie.delete(nr);   // inne okno jest otwarte: zapytamy przy następnym dotknięciu brzegu
    }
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
  // ⛵ Odbicie na morze zwalnia wyspę: dopiero wtedy można tu kiedyś wrócić po następną wizytę.
  for (const nr of naLadzie) {
    const w = wyspy.lista[nr];
    if (!w || Math.hypot(kadlub.x - w.x, kadlub.z - w.z) > w.promien + 7) naLadzie.delete(nr);
  }
  window.__gra.spotkani = talia.stan.plecak.concat(talia.stan.pokład).filter((k) => k.rodzaj === 'postac').length;

  // 📦 Za co jest paczka (Rada 7): odkrycie nowej wyspy i pokojowe rozwiązanie spotkania.
  // Liczymy ZMIANĘ, nie stan — inaczej paczka sypałaby się co klatkę.
  const wysp = wyspy.ileOdslonietych();
  if (wysp > odslonietychBylo) { dajMaterialy({ drewno: 2 * (wysp - odslonietychBylo) }, ''); if (odslonietychBylo < 3 && wysp >= 3 && przygoda.znane === 1 && !BIEG) pulpit.powiedz('Na skraju karty morza świecą Wrota. Klawisz K pokaże, gdzie.', 'wrota'); odslonietychBylo = wysp; sternik?.t.odkrycie(`Nowa wyspa, już ${wysp}.`); dajPaczke('Za odkrycie nowej wyspy.'); }
  const cichych = obce.ileRozbrojonych();
  if (cichych > rozbrojonychBylo) {
    sternik?.t.odkrycie('Obca załoga rozbrojona bez walki.');
    // ⚪ Żywa cisza daje ŚWIATŁO. To jedyna waluta w tej grze, której nie zdobywa się wygrywaniem —
    // rodzi się tam, gdzie starcie przestało być starciem. Potem ucisza sztorm na wyspie.
    window.__gra.swiatlo += cichych - rozbrojonychBylo;
    rozbrojonychBylo = cichych;
    statek.zaloga.pomachaj();
    dajPaczke('Za spotkanie rozwiązane bez walki.');
  }

  if (cel && statek.pozycja().distanceTo(cel) < 1) cel = null;

  const p = statek.pozycja();
  OPRAWA.uStatek.value.copy(p);
  niebo.krok(p);
  salwy.krok(dt);
  // 🎬 Na ekranie startowym żadna obca łódź nie przepływa przez sam obiektyw.
  for (const z of obce.lista) z.obiekt.visible = !ekran.widoczny() || z.pozycja.distanceTo(kamera.position) > 8;
  rezyser.krok(dt, p, rywalStolu ? obce.lista.find((z) => z.id === rywalStolu)?.pozycja ?? null : null);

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
  window.__gra.uszkodzone = talia.stan.uszkodzone.size;
  window.__gra.mapa = fragmentyMapy;
  window.__gra.tunele = tunele;
  // 🔌 Podpowiedź w HUD-zie idzie z gniazda: dopisana mini-gra pokaże się sama.
  const tuMozna = miniGry.dla(gdzieJestem());
  if (prostoDoStolu && window.__gra.czas > prostoDoStolu) {
    prostoDoStolu = 0;
    if (tuMozna.some((g) => g.id === 'stol-karciany')) otworzStol();
    else pulpit.powiedz('Podpłyń do obcej załogi i usiądź do stołu.', 'karty');
  }
  const doKart = zalogaDoStolu();
  pulpit.rysuj({
    predkosc: v, maks: statek.maks(), wyspy: window.__gra.wyspy, wysp: wyspy.lista.length, cisi: window.__gra.rozbrojone, zalog: obce.ilePiratow(),
    dublony: window.__gra.dublony, swiatlo: window.__gra.swiatlo, zlamane: window.__gra.uszkodzone, mapa: fragmentyMapy, mapy: FRAGMENTOW_MAPY, tunele,
    stol: tuMozna.some((g) => g.id === 'stol-karciany'), owocZa: owoc.doOdnowienia(), owocCaly: daneZalogi.owoc?.odnowienie_s ?? 45, kurs: !!cel, gwiazdki: gw, proby: `${zostalo()} z ${proby()}`,
  });
  zagrozenia(obce.lista, !cisza);
  window.__gra.gwiazdki = gw;
  window.__gra.scigaja = obce.lista.filter((z) => z.czujnosc.stan === 'sciga').length;
  window.__gra.statki = obce.lista.length;
  odswiezWyglad(); window.__gra.baza = stanMorza.baza; window.__gra.materialy = przygoda.materialy; window.__gra.wycena = przygoda.statek.wycena_grv;
  window.__gra.okno = oknoStarcia.otwarty() ? 'starcie' : oknoBrzegu.otwarty() ? 'brzeg' : oknoLochu.otwarty() ? 'loch' : mapaMorza.otwarty() ? 'mapa' : abordaz.otwarty() ? 'abordaz' : oknoAren.otwarty() ? 'areny' : oknoBazy.otwarty() ? 'baza' : oknoWrot.otwarty() ? 'wrota' : oknoRatunku.otwarty() ? 'ratunek' : oknoRozbicia.otwarty() ? 'rozbicie' : null;
  window.__gra.doStolu = !!doKart;

  if (!bezRaf) renderer.render(scena, kamera);
  if (!bezRaf) klatka = requestAnimationFrame(petla);
}
klatka = requestAnimationFrame(petla);

if (import.meta.env.DEV) {
  (window as unknown as { __tik: (sekundy: number) => number }).__tik = (sekundy) => {
    bezRaf = true;
    cancelAnimationFrame(klatka);   // inaczej każde wywołanie dokładało drugi, trzeci… łańcuch klatek
    const krokow = Math.max(1, Math.round(sekundy * 60));
    for (let i = 0; i < krokow; i++) petla(ostatni + 1000 / 60);
    bezRaf = false;
    // ⚠️ Trzeba ZNOWU zapalić łańcuch klatek: ostatni krok „na rękę" niczego nie zaplanował, więc bez
    // tej linii gra stawała na zawsze po pierwszym teście — obraz zostawał, a świat już nie szedł.
    ostatni = performance.now();
    klatka = requestAnimationFrame(petla);
    return window.__gra.czas;
  };
}
