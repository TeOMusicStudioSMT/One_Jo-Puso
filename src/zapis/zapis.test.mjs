import assert from 'node:assert/strict';
import { zapisz, wczytaj, skasuj, doBase64, zBase64, tenSamSwiat, przemianuj, przemianujKarte, noweId, PRZEMIANOWANE, KLUCZ, WERSJA } from './zapis.ts';

/** Magazyn na niby — ten sam kształt, co `localStorage`, bez przeglądarki. */
const magazyn = (start = {}) => {
  const dane = { ...start };
  return {
    dane,
    getItem: (k) => (k in dane ? dane[k] : null),
    setItem: (k, v) => { dane[k] = String(v); },
    removeItem: (k) => { delete dane[k]; },
  };
};

const SWIAT = { bok: 160, ziarnoWysp: 7, ziarnoObcych: 11 };

const karta = (id) => ({
  id, rodzaj: 'ekwipunek', nazwa: id, opis: '', rzadkosc: 'zwykla', pakiet: 'start',
  naMorzu: { predkosc: 1 },
});

const pelny = () => ({
  wersja: WERSJA,
  zapisano: '2026-11-27T20:00:00.000Z',
  swiat: SWIAT,
  statek: { x: 12.5, z: -3.25 },
  dublony: 140, swiatlo: 2, paczki: 5, czas: 613.5, mapa: 2, tunele: 1,
  talia: { poklad: [karta('lodz')], plecak: [karta('mapa-portu')], uszkodzone: ['lodz'] },
  mgla: doBase64(new Uint8Array([1, 0, 255, 128])),
  odkrytychWysp: 4,
  rozbrojonychBylo: 1,
  rozbrojone: ['obca-2'],
  ograne: ['obca-1', 'obca-2'],
  postawione: [[3, ['latarnia-portowa']]],
  zabrane: ['bella'],
  stosDubli: [['most_wiesia#zwykla', 2]],
  zeStolu: { rzutKostka: 1 },
  naStol: { silaNastepnej: 2 },
});

// 🧪 bity mgły wracają CO DO BITU — inaczej po wczytaniu mapa byłaby prawie ta sama, czyli nie ta
for (const probka of [[], [0], [255, 0, 1], Array.from({ length: 3200 }, (_, i) => i % 251)]) {
  const b = new Uint8Array(probka);
  assert.deepEqual([...zBase64(doBase64(b))], [...b], `bity nie wróciły: ${b.length}`);
}

// 💾 pełny obieg: co zapisane, to wczytane
const m = magazyn();
const w = zapisz(pelny(), m);
assert.ok('ok' in w && w.bajtow > 0);
assert.ok(m.dane[KLUCZ], 'zapis leży pod swoim kluczem');
const z = wczytaj(m, SWIAT);
assert.ok('zapis' in z, JSON.stringify(z));
assert.deepEqual(z.zapis, pelny());

// ⛵ pierwsze wypłynięcie mówi o sobie wprost, zamiast wyglądać na błąd
const pusty = wczytaj(magazyn(), SWIAT);
assert.ok('odmowa' in pusty && pusty.odmowa.includes('pierwsze wypłynięcie'));

// ⚠️ zapis z INNEGO ŚWIATA nie wchodzi: statek wylądowałby na środku wyspy, której tam nie ma
for (const inny of [{ ...SWIAT, ziarnoWysp: 8 }, { ...SWIAT, ziarnoObcych: 12 }, { ...SWIAT, bok: 80 }]) {
  const mm = magazyn();
  zapisz({ ...pelny(), swiat: inny }, mm);
  const r = wczytaj(mm, SWIAT);
  assert.ok('odmowa' in r && r.odmowa.includes('innego świata'), JSON.stringify(inny));
}
assert.equal(tenSamSwiat(SWIAT, { ...SWIAT }), true);

// ⚠️ zapis ze starej wersji gry NIE wchodzi po kawałku — mówi, że jest z innej wersji
const mStary = magazyn();
zapisz({ ...pelny(), wersja: WERSJA - 1 }, mStary);
const stary = wczytaj(mStary, SWIAT);
assert.ok('odmowa' in stary && stary.odmowa.includes('innej wersji'));

// ⚠️ ...i zapisu NIE kasujemy przy odmowie: to gracz decyduje, nie gra
assert.ok(mStary.dane[KLUCZ], 'odrzucony zapis dalej leży — pierwszy zapis go nadpisze');

// 🧪 śmieć w magazynie nie wywraca gry
for (const smiec of ['{', 'null', '"napis"', '[]']) {
  const r = wczytaj(magazyn({ [KLUCZ]: smiec }), SWIAT);
  assert.ok('odmowa' in r, smiec);
}
// ...a zapis bez talii albo bez mgły to połowa stanu — gorsza niż żaden, bo wygląda na działający
const bezTalii = { ...pelny() };
delete bezTalii.talia;
assert.ok('odmowa' in wczytaj(magazyn({ [KLUCZ]: JSON.stringify(bezTalii) }), SWIAT));
const bezMgly = { ...pelny(), mgla: 17 };
assert.ok('odmowa' in wczytaj(magazyn({ [KLUCZ]: JSON.stringify(bezMgly) }), SWIAT));

// ⚠️ magazyn, który ODMAWIA (tryb prywatny, pełna pamięć), ma o tym POWIEDZIEĆ, a nie milczeć
const zepsuty = {
  getItem: () => { throw new Error('magazyn zamknięty'); },
  setItem: () => { throw new Error('brak miejsca'); },
  removeItem: () => { throw new Error('nie'); },
};
const nieudany = zapisz(pelny(), zepsuty);
assert.ok('odmowa' in nieudany && nieudany.odmowa.includes('brak miejsca'));
assert.ok('odmowa' in wczytaj(zepsuty, SWIAT));
skasuj(zepsuty);   // kasowanie na zepsutym magazynie nie ma prawa wywrócić gry

// 🗑️ od nowa: po skasowaniu nie ma czego wczytywać
const mKasuj = magazyn();
zapisz(pelny(), mKasuj);
skasuj(mKasuj);
assert.ok('odmowa' in wczytaj(mKasuj, SWIAT));


// 🔁 PRZEMIANOWANE KARTY — staraKarta zapis ma dalej WCHODZIĆ, a nie odmawiać
// Dwie nazwy („Mistrz Adamus", „Kompas Shaumbry") były pożyczone z cudzego świata i zmieniły się
// na własne. Zapis niesie CAŁE karty, więc bez tego Mistrz Adamus wracałby na pokład po zmianie.

assert.equal(noweId('adamus'), 'mistrz-pauzy');
assert.equal(noweId('kompas_shaumbry#neonowa'), 'kompas_wlasnego_kursu#neonowa', 'odbicie z paczki zostaje');
assert.equal(noweId('bella'), 'bella', 'karty nieprzemianowanej nie ruszamy');
assert.equal(noweId('mistrz-pauzy'), 'mistrz-pauzy', 'nowa nazwa przechodzi bez zmian — migracja się nie zapętla');

const staraKarta = { ...karta('adamus'), nazwa: 'Mistrz Adamus', obraz: 'karty/adamus.png', rzadkosc: 'suwerenna' };
const nowaKarta = przemianujKarte(staraKarta);
assert.equal(nowaKarta.id, 'mistrz-pauzy');
assert.equal(nowaKarta.nazwa, 'Mistrz Pauzy');
assert.equal(nowaKarta.obraz, 'karty/mistrz-pauzy.png', 'portret też zmienił nazwę pliku');
assert.equal(nowaKarta.przyStole, staraKarta.przyStole, 'reszta karty nietknięta');

// ⚠️ Odbicie z paczki nosi ogon („· HArCNe") — podmieniamy PRZEDROSTEK, nie całą nazwę
const odbicie = przemianujKarte({ ...karta('kompas_shaumbry#neonowa'), nazwa: 'Kompas Shaumbry · HArCNe' });
assert.equal(odbicie.id, 'kompas_wlasnego_kursu#neonowa');
assert.equal(odbicie.nazwa, 'Kompas Własnego Kursu · HArCNe');

// cały zapis: ręka, połamane, zabrane z wysp i stos dubli
const przedZmiana = {
  ...pelny(),
  talia: { poklad: [staraKarta], plecak: [karta('bella'), karta('kompas_shaumbry#zwykla')], uszkodzone: ['adamus', 'bella'] },
  zabrane: ['adamus', 'oddi'],
  stosDubli: [['kompas_shaumbry#zwykla', 2], ['most_wiesia#zwykla', 1]],
};
const po = przemianuj(przedZmiana);
assert.deepEqual(po.talia.poklad.map((k) => k.id), ['mistrz-pauzy']);
assert.deepEqual(po.talia.plecak.map((k) => k.id), ['bella', 'kompas_wlasnego_kursu#zwykla']);
assert.deepEqual(po.talia.uszkodzone, ['mistrz-pauzy', 'bella'], 'połamana karta zostaje połamana');
assert.deepEqual(po.zabrane, ['mistrz-pauzy', 'oddi'], 'kto zszedł z wyspy, nie wraca na nią pod nowym imieniem');
assert.deepEqual(po.stosDubli, [['kompas_wlasnego_kursu#zwykla', 2], ['most_wiesia#zwykla', 1]], 'stos do przetopu nie gubi dubli');
assert.equal(po.dublony, przedZmiana.dublony, 'poza nazwami nic się nie rusza');
assert.equal(po.mgla, przedZmiana.mgla);

// ⚠️ WERSJA zostaje 1: kształt zapisu się nie zmienił, więc staraKarta plik ma WEJŚĆ, a nie odmówić
const mPrzedZmiana = magazyn();
zapisz(przedZmiana, mPrzedZmiana);
const wczytany = wczytaj(mPrzedZmiana, SWIAT);
assert.ok('zapis' in wczytany, JSON.stringify(wczytany));
assert.deepEqual(wczytany.zapis.talia.poklad.map((k) => k.nazwa), ['Mistrz Pauzy'], 'wczytanie samo przemianowuje');

// ⚠️ Wpis o przemianowaniu zostaje na zawsze — skasowany, staraKarta zapis po cichu gubi kartę
assert.ok(PRZEMIANOWANE.some((x) => x.stare === 'adamus'));
assert.ok(PRZEMIANOWANE.some((x) => x.stare === 'kompas_shaumbry'));
assert.ok(PRZEMIANOWANE.every((x) => x.stare && x.nowe && x.staraNazwa && x.nowaNazwa));

console.log('zapis: wszystkie sprawdzenia przeszły');
