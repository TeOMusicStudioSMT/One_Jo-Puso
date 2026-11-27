import assert from 'node:assert/strict';
import { zapisz, wczytaj, skasuj, doBase64, zBase64, tenSamSwiat, KLUCZ, WERSJA } from './zapis.ts';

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

console.log('zapis: wszystkie sprawdzenia przeszły');
