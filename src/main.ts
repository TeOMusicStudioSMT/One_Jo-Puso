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
import { otworzPaczke, spioceEfekty, sprawdzPakiet, przetop, zIdOdbicia, doKarty, daSiePrzetopic, DO_PRZETOPU, DUBEL_NA_DUBLONY, KART_W_PACZCE, type Pakiet } from './karty/pakiet.ts';
import { utworzOknoPaczki, type WierszDubla } from './karty/paczkaUi.ts';
import paczkaDnia from './dane/pakiet-01-przebudzenie-latarni.json';
import { type OpcjeStatku } from './statek/statek.ts';
import pakietStartowy from './dane/karty-start.json';
import { zapisz, wczytaj, skasuj, doBase64, zBase64, WERSJA, type Zapis, type SwiatZapisu } from './zapis/zapis.ts';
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

// 🏃 `?bieg=1` — Bieg Sprawnościowy mostu: model gra sam, bez cudzego zapisu, z kośćmi z ziarna, żeby każdy dostał to samo morze.
const PAR = new URLSearchParams(location.search);
const BIEG = PAR.has('bieg') && AI_DOSTEPNE;
function losZZiarna(ziarno: number): () => number { let a = ziarno >>> 0; return () => { a += 0x6d2b79f5; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Kości, paczki i karty rywala. Obraz (iskry, fale) losuje sobie osobno i nie przesuwa tej kolejki. */
const los = BIEG ? losZZiarna(Number(PAR.get('ziarno')) || 7) : Math.random;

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
const ZIARNO_WYSP = 7;
const ZIARNO_OBCYCH = 11;
const SWIAT: SwiatZapisu = { bok: BOK_SIATKI, ziarnoWysp: ZIARNO_WYSP, ziarnoObcych: ZIARNO_OBCYCH };
const siatka = utworzSiatke(scena, BOK_SIATKI);
// 🏝️ 24 wyspy na archipelag; ziarno 7 = ten sam świat po odświeżeniu
const wyspy = utworzWyspy(scena, BOK_SIATKI, 24, ZIARNO_WYSP);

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
  if (k.id === 'mistrz-pauzy') zlotaPauzaDo = window.__gra.czas + 5;                             // Złota Pauza
  // ⚠️ Oddi i Jadziunia czekają na systemy, których jeszcze nie ma (zapis gry, stół karciany).
  // Ich karty NIC nie robią i mówią to wprost w podpowiedzi — zamiast udawać, że działają.
  hud.dataset.zdolnosc = k.zdolnosc ?? '';
});
let przyspieszenieDo = 0;

/** Kto stoi na pokładzie i ile koi jest wolnych. Jedno miejsce, z którego pasek bierze prawdę. */
function odswiezZaloge() {
  const na = talia.zaloga().map((k: Karta) => {
    const z = ksiegaZdolnosci.get(k.id);
    return { id: k.id, imie: k.nazwa, rola: z?.rola ?? 'Załoga', opis: k.opis, zdolnosc: z?.zdolnosc, odnowienie_s: z?.odnowienie_s, obraz: k.obraz ?? null };
  });
  zaloga.odswiez(na, talia.stan.miejscZalogi + talia.bonusy().miejsceZalogi);
}

// 🏴 Obce zalogi i Owoc — rdzen tej gry: starcie, ktore przestaje byc starciem.
const obce = utworzObceZalogi(scena, BOK_SIATKI, 6, ZIARNO_OBCYCH);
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

// 📦 Paczka dnia od stada. Paczka, która nie przeszła widełek, NIE WCHODZI do gry — i mówi,
// dlaczego. Efekty, których gra jeszcze nie wykonuje, wypisujemy w konsoli zamiast udawać, że działają.
const bledyPaczki = sprawdzPakiet(paczkaDnia);
const pakietDnia: Pakiet | null = bledyPaczki.length ? null : (paczkaDnia as Pakiet);
if (bledyPaczki.length) console.warn('📦 paczka dnia odrzucona:', bledyPaczki);
else {
  const spiace = spioceEfekty(pakietDnia!);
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
let stolTeraz: Stol | null = null;
/** 📊 Wynik wyprawy do Biegu: zdobyte przy stołach i na wyspach w tej sesji. */
const licznik = { stoly: 0, wygrane: 0, pokoje: 0, wizyty: 0, budynki: 0 };
const oknoStolu = utworzOknoStolu(() => { rywalStolu = null; stolTeraz = null; radio.nastroj('rejs'); document.body.classList.remove('przy-stole'); rezyser.przejdz('rejs', 1.8); });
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
function zalogaDoStolu(zasieg = 12) {
  let najblizsza: { id: string; dystans: number } | null = null;
  for (const z of obce.lista) {
    if (z.rozbrojona || ograne.has(z.id)) continue;
    const d = z.pozycja.distanceTo(statek.pozycja());
    if (d > zasieg) continue;
    if (!najblizsza || d < najblizsza.dystans) najblizsza = { id: z.id, dystans: d };
  }
  return najblizsza;
}

function otworzStol(): string {
  if (oknoStolu.otwarty()) return 'stół już stoi';
  const z = zalogaDoStolu();
  if (!z) return 'nikogo do kart w pobliżu';
  // ręka gracza = to, czym NAPRAWDĘ dysponuje: karty z pokładu i plecaka, które mają co robić przy stole
  const moja = [...talia.stan.pokład, ...talia.stan.plecak].filter(doStolu);
  if (!moja.length) return 'nie masz czym grać';
  const nazwa = `załoga ${z.id}`;
  // ⚪ Premia przyniesiona z wyspy wchodzi do stołu i tu się zużywa — nie wraca na następny.
  // 🂠 Ręka obcej załogi ma SWÓJ rozmiar (3–5 z jej ziarna) — przy jednych stołach jest ciaśniej
  // niż przy innych, a karty od równoważenia zasobów mają co wyrównywać.
  const stol = utworzStol(moja, rekaObcych(pulaObcych, z.id, ileKartObcych(z.id)), los, { silaNastepnej: naStol.silaNastepnej });
  // ⚠️ Zużywamy ją dopiero wtedy, gdy stół NAPRAWDĘ staje. Stół, którego nie ma, nie bierze premii.
  if (!stol.stan().rekaPrzeciwnika.length) return 'oni nie mają czym grać';
  naStol.silaNastepnej = 0;
  ograne.add(z.id);
  const ichLodz = obce.lista.find((x) => x.id === z.id)!;
  rywalStolu = z.id;
  stolTeraz = stol;
  radio.nastroj('stol');
  cel = null;
  statek.zatrzymaj();
  document.body.classList.add('przy-stole');
  rezyser.przejdz('stol', 1.9, ichLodz.pozycja);
  oknoStolu.otworz(stol, nazwa, ({ zwyciezca, stawka }) => {
    licznik.stoly += 1; if (zwyciezca === 'gracz') licznik.wygrane += 1; else if (zwyciezca === 'cisza') licznik.pokoje += 1;
    if (stawka?.od === 'przeciwnik') talia.dodaj(stawka.karta);
    if (stawka?.od === 'gracz') talia.usun(stawka.karta.id);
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
    hud.dataset.stol = `${nazwa}: ${zwyciezca ?? 'cisza'}${wyniesione ? ` — ${wyniesione}` : ''}`;
    // ✨ Promień Sojuszu · 0.00G: za spotkanie, które skończyło się pokojem, idzie karta Z PULI DNIA —
    // tą samą drogą co paczka, więc dubel trafia na stos do przetopu, a nie znika po cichu.
    if (p.dodatkowaKarta) dajPaczke('Za spotkanie, które skończyło się pokojem.', p.dodatkowaKarta);
  }, (wynik) => salwy.pokaz(statek.pozycja(), ichLodz.pozycja, wynik, () => rezyser.wstrzas(wynik === 'przeciwnik' ? 0.9 : 0.45)));
  return `stół z ${nazwa}`;
}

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
  oknoPlanszy.otworz(plansza, `Wyspa ${nr + 1} · ${cumowanie}${dziala.length ? ` · ${dziala.join(', ')}` : ''}`, swiatPlanszy, () => {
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
  });
}

/**
 * 🌀 Most Wiesia · 0.00G — Kwantowy Tunel. Tunel prowadzi MIĘDZY DWIEMA ODKRYTYMI WYSPAMI, więc
 * trzeba stać przy jednej i wybrać drugą. „Bez zużycia tury" na otwartym morzu, gdzie tur nie ma,
 * znaczy jedno: bez żeglugi — i bez mgły odkrytej po drodze.
 */
function otworzTunel(): string {
  if (tunele <= 0) return 'nie masz czym tunelować';
  if (oknoTunelu.otwarty() || oknoPlanszy.otwarty() || oknoStolu.otwarty()) return 'najpierw zamknij okno';
  const poz = statek.pozycja();
  const tu = wyspy.lista.findIndex((w) => w.odkryta && Math.hypot(w.x - poz.x, w.z - poz.z) <= w.promien + 8);
  if (tu < 0) return 'tunel prowadzi MIĘDZY wyspami — podpłyń do odkrytej wyspy';
  const cele = wyspy.lista
    .map((w, nr) => ({ w, nr }))
    .filter((x) => x.w.odkryta && x.nr !== tu)
    .map((x) => ({ nr: x.nr, nazwa: `Wyspa ${x.nr + 1}`, dystans: Math.round(Math.hypot(x.w.x - poz.x, x.w.z - poz.z)) }))
    // najdalsze na górze — po to jest tunel, żeby nie płynąć tam dwie minuty
    .sort((a, b) => b.dystans - a.dystans);
  if (!cele.length) return 'odkryłeś tylko tę jedną wyspę — tunel nie ma drugiego końca';
  oknoTunelu.otworz(`Wyspa ${tu + 1}`, cele, tunele, (docel) => {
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
    zajete: oknoPlanszy.otwarty() || oknoStolu.otwarty() || oknoTunelu.otwarty(),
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
  if (e.button !== 0 || ekran.widoczny() || rywalStolu) return;
  mysz.x = (e.clientX / innerWidth) * 2 - 1;
  mysz.y = -(e.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(mysz, kamera);
  const trafienia = raycaster.intersectObject(morze.tafla, false);
  if (trafienia.length) { if (sternik?.dziala) sternik.stoj(); cel = trafienia[0].point.clone(); }
});

window.__gra = { wynik: 0, pozycja: { x: 0, z: 0 }, monety: 0, czas: 0, x: 0, z: 0, predkosc: 0, cel: null, odkryte: 0, wyspy: 0, rozbrojone: 0, obceBlisko: 0, naPokladzie: 0, wPlecaku: 0, zaloga: 0, promien: 0, maksPredkosc: 0, koi: 0, doStolu: false, spotkani: 0, dublony: 0, paczki: 0, swiatlo: 0, uszkodzone: 0, mapa: 0, tunele: 0 };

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
    obce.lista.map((z) => ({ id: z.id, x: Math.round(z.pozycja.x), z: Math.round(z.pozycja.z), rozbrojona: z.rozbrojona, ograna: ograne.has(z.id) }));
  (window as unknown as { __wyspy: () => unknown }).__wyspy = () =>
    wyspy.lista.map((w, nr) => ({ nr, x: Math.round(w.x), z: Math.round(w.z), promien: w.promien, odkryta: w.odkryta, naLadzie: naLadzie.has(nr), postawione: [...(postawione.get(nr) ?? [])], kto: ktoNaWyspie(nr, pulaRady)?.nazwa ?? null }));
  (window as unknown as { __skocz: (x: number, z: number) => void }).__skocz = (x, z) => {
    statek.pozycja().set(x, 0, z);
    statek.zatrzymaj();
    cel = null;
  };
  // 🧪 Talia z konsoli: te same drogi, którymi klika gracz w panelu — żaden skrót na boku.
  (window as unknown as { __talia: Record<string, unknown> }).__talia = {
    zaladuj: (id: string) => { const ok = talia.zaladuj(id); poZmianieTalii(); return ok; },
    zdejmij: (id: string) => { const ok = talia.zdejmij(id); poZmianieTalii(); return ok; },
    dodaj: (k: Karta) => { talia.dodaj(k); poZmianieTalii(); },
    stol: () => otworzStol(),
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
    rozbrojone: obce.lista.filter((z) => z.rozbrojona).map((z) => z.id),
    ograne: [...ograne],
    postawione: [...postawione].map(([nr, ids]) => [nr, [...ids]] as [number, string[]]),
    zabrane: [...zabrane],
    stosDubli: [...stosDubli],
    zeStolu: { ...zeStolu },
    naStol: { ...naStol },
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
  const cisi = new Set(z.rozbrojone);
  for (const o of obce.lista) o.rozbrojona = cisi.has(o.id);
  for (const id of z.ograne) ograne.add(id);
  for (const [nr, ids] of z.postawione) postawione.set(nr, new Set(ids));
  for (const id of z.zabrane) zabrane.add(id);
  for (const [id, ile] of z.stosDubli) stosDubli.set(id, ile);
  Object.assign(zeStolu, z.zeStolu);
  Object.assign(naStol, z.naStol);

  const kiedy = new Date(z.zapisano);
  return `💾 wczytano grę z ${Number.isNaN(kiedy.getTime()) ? 'poprzedniej sesji' : kiedy.toLocaleString('pl-PL')}`;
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
  zapis: 'zapis' in wczytany ? { kiedy: new Date(wczytany.zapis.zapisano).toLocaleString('pl-PL', { dateStyle: 'long', timeStyle: 'short' }), wyspy: odslonietychBylo, wysp: wyspy.lista.length, dublony: wczytany.zapis.dublony } : null,
  naStart: () => { radio.start(); rezyser.przejdz('rejs', 3); if (prostoDoStolu) prostoDoStolu = window.__gra.czas + 1.6; },
  odNowa,
});
const BEZ_STERU: Record<string, boolean> = {};

// 🤖 Towarzysz AI przy sterze (tylko w Katedrze gospodarza: gość z internetu nie wydaje cudzych tokenów).
let sternik: Sternik | null = null, ostatniaMysl: Decyzja | undefined;
const mostGry = {
  poz: () => statek.pozycja(), predkosc: () => statek.maks(), kraniec: KRANIEC, plynie: () => cel !== null,
  plyn: (x: number, z: number) => { cel = new THREE.Vector3(x, 0, z); }, stoj: () => { cel = null; statek.zatrzymaj(); },
  wyspy: () => wyspy.lista.map((w, nr) => ({ nr, x: w.x, z: w.z, promien: w.promien, odkryta: w.odkryta })), odkryte: (x: number, z: number) => !!siatka.kafelek(x, z)?.odkryty,
  zalogi: () => obce.lista.map((z) => ({ id: z.id, x: z.pozycja.x, z: z.pozycja.z, obca: !z.rozbrojona, doKart: !z.rozbrojona && !ograne.has(z.id) })),
  owoc: () => ({ za: owoc.doOdnowienia(), zasieg: owoc.zasiegBazowy() + talia.bonusy().zasiegOwocu }), uzyjOwocu: () => { dispatchEvent(new KeyboardEvent('keydown', { key: daneZalogi.owoc?.klawisz ?? 'f' })); },
  siadz: () => otworzStol(), stol: () => stolTeraz, plecak: () => talia.stan.plecak, wolnaKoja: () => talia.zaloga().length < talia.stan.miejscZalogi + talia.bonusy().miejsceZalogi,
  naPoklad: (id: string) => { const ok = talia.zaladuj(id); poZmianieTalii(); return ok; },
  fakty: () => ({ wyspy: wyspy.ileOdslonietych(), wysp: wyspy.lista.length, cisi: obce.ileRozbrojonych(), zalog: obce.lista.length, dublony: window.__gra.dublony, swiatlo: window.__gra.swiatlo, poklad: talia.stan.pokład.map((k) => k.nazwa) }),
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
  const dtSwiata = window.__gra.czas < zlotaPauzaDo ? dt * 0.5 : dt;
  morze.krok(dtSwiata);
  // 💛 Kurs Serca Kapitana: przez 8 s statek trzyma kurs, choćby ręka zwolniła ster.
  // 🎴 Przy stole ster stoi: ręce są zajęte kartami, a łódź ma zostać w kadrze.
  const ster = rywalStolu ? BEZ_STERU : klawisze;
  statek.krok(dt, window.__gra.czas < kursSercaDo && !rywalStolu ? { ...ster, w: true } : ster, cel);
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
  obce.krok(dtSwiata, statek.pozycja(), rywalStolu);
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
      const w = miniGry.otworz('plansza-wyspy', gdzieJestem(nr));
      if ('odmowa' in w) hud.dataset.wyspa = w.odmowa;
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
  if (wysp > odslonietychBylo) { odslonietychBylo = wysp; sternik?.t.odkrycie(`Nowa wyspa, już ${wysp}.`); dajPaczke('Za odkrycie nowej wyspy.'); }
  const cichych = obce.ileRozbrojonych();
  if (cichych > rozbrojonychBylo) {
    sternik?.t.odkrycie('Obca załoga rozbrojona bez walki.');
    // ⚪ Żywa cisza daje ŚWIATŁO. To jedyna waluta w tej grze, której nie zdobywa się wygrywaniem —
    // rodzi się tam, gdzie starcie przestało być starciem. Potem ucisza sztorm na wyspie.
    window.__gra.swiatlo += cichych - rozbrojonychBylo;
    rozbrojonychBylo = cichych;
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
    predkosc: v, maks: statek.maks(), wyspy: window.__gra.wyspy, wysp: wyspy.lista.length, cisi: window.__gra.rozbrojone, zalog: obce.lista.length,
    dublony: window.__gra.dublony, swiatlo: window.__gra.swiatlo, zlamane: window.__gra.uszkodzone, mapa: fragmentyMapy, mapy: FRAGMENTOW_MAPY, tunele,
    stol: tuMozna.some((g) => g.id === 'stol-karciany'), owocZa: owoc.doOdnowienia(), owocCaly: daneZalogi.owoc?.odnowienie_s ?? 45, kurs: !!cel,
  });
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
