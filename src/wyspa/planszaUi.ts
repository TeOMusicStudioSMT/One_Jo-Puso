/**
 * 🏝️ Plansza wyspy na ekranie — pierścień, kości, pionek i wybór, który naprawdę coś zmienia.
 *
 * ⚠️ UI NICZEGO NIE ROZSTRZYGA. Pola, rzuty i skutki liczy `plansza.ts`; tutaj są przyciski i tekst.
 * Wszystko, co dotyka dublonów i talii, idzie przez `SwiatPlanszy` — jeden adapter, który podaje
 * `main.ts`. Dzięki temu okno nie wie nic o statku, a gra nie wie nic o pikselach.
 *
 * ⚠️ WYBÓR NALEŻY DO GRACZA. Port i targ nie wykonują się same: pokazują ofertę i czekają.
 * Pole, które samo zabiera karty z plecaka, nie jest polem — jest podatkiem.
 */
import type { Karta } from '../karty/model.ts';
import type { Plansza, Pole, Rzut } from './plansza.ts';
import { bezEmoji, ikona, kostka, type Ikona } from '../ui/ikony.ts';

const ZNAKI: Record<string, Ikona> = {
  start: 'kotwica', cisza: 'cisza', wrak: 'dublony', port: 'budynek', targ: 'targ', spotkanie: 'spotkanie', sztorm: 'sztorm',
};
const NAZWY: Record<string, string> = { start: 'Pomost', cisza: 'Cisza', wrak: 'Wrak', port: 'Port', targ: 'Targ', spotkanie: 'Spotkanie', sztorm: 'Sztorm' };

/** Czym plansza dotyka gry. Wszystko, co zmienia stan świata, przechodzi tędy. */
export interface SwiatPlanszy {
  dublony(): number;
  dodajDublony(n: number): void;
  /** Karta wchodzi do plecaka gracza. */
  przyjmij(k: Karta): void;
  /** Karta odchodzi z talii na dobre (oddana na targu). */
  oddaj(id: string): Karta | null;
  plecak(): Karta[];
  /** Budynek staje na tej wyspie i już tu zostaje. */
  postaw(k: Karta): void;
  /** Czy ten budynek JUŻ tu stoi — oferta pyta na bieżąco, nie raz przy rzucie. */
  stoi(id: string): boolean;
  /** Ta karta zeszła z wyspy — nie ma jej tu drugi raz. */
  zabierz(id: string): void;
  /** ⚪ Ile Światła ma gracz i jak je wydać — to jedyna waluta, która ucisza sztorm. */
  swiatlo(): number;
  dodajSwiatlo(n: number): void;
  /** 🌪️ Sztorm łamie jedną kartę na pokładzie. Zwraca połamaną albo null. */
  uszkodz(): Karta | null;
  /** Premia, którą wyspa odnosi do stołu (kara ze sztormu zamieniona w siłę). */
  doStolu(silaNastepnej: number): void;
}

export interface OknoPlanszy {
  element: HTMLDivElement;
  otwarty(): boolean;
  otworz(plansza: Plansza, tytul: string, swiat: SwiatPlanszy, naKoniec: () => void): void;
  zamknij(): void;
}

export function utworzOknoPlanszy(): OknoPlanszy {
  const element = document.createElement('div');
  element.id = 'plansza';
  element.className = 'okno';
  element.hidden = true;
  document.body.appendChild(element);

  let biezaca: Plansza | null = null;
  let wiadomosc = '';
  let swiezy = false;   // kości lecą tylko w chwili rzutu, nie przy każdym przerysowaniu okna
  // ⚠️ Jedno wyjście z wyspy. `naKoniec` wołamy RAZ, przy zamknięciu okna — wcześniej gra myślałaby,
  // że gracz jest już na morzu, kiedy on jeszcze stawia latarnię.
  let poZamknieciu: (() => void) | null = null;

  function zamknij() {
    element.hidden = true;
    biezaca = null;
    const f = poZamknieciu;
    poZamknieciu = null;
    f?.();
  }

  function pierscien(pola: Pole[], pionek: number): HTMLDivElement {
    const ring = document.createElement('div');
    ring.className = 'pierscien';
    for (const p of pola) {
      const pole = document.createElement('span');
      pole.className = `pole ${p.rodzaj}${p.nr === pionek ? ' pionek' : ''}`;
      pole.title = p.rodzaj === 'wrak' ? `Wrak: ${p.dublony} dublonów` : NAZWY[p.rodzaj] ?? p.rodzaj;
      // 🔄 Szesnaście pól po obwodzie 5×5: pierścień wygląda jak pierścień, a w środku zostaje miejsce na kości.
      const [k, w] = p.nr < 4 ? [p.nr + 1, 1] : p.nr < 8 ? [5, p.nr - 3] : p.nr < 12 ? [13 - p.nr, 5] : [1, 17 - p.nr];
      pole.style.gridColumn = String(k);
      pole.style.gridRow = String(w);
      const podpis = document.createElement('small');
      podpis.textContent = NAZWY[p.rodzaj] ?? p.rodzaj;
      pole.append(ikona(ZNAKI[p.rodzaj] ?? 'cisza'), podpis);
      ring.appendChild(pole);
    }
    return ring;
  }

  function wybory(r: Rzut, swiat: SwiatPlanszy, odswiez: () => void): HTMLDivElement | null {
    const s = r.skutek;
    const lista = document.createElement('div');
    lista.className = 'wybory';

    if (s.rodzaj === 'port' && s.oferta?.length) {
      // ⚠️ Oferta filtrowana PRZY RYSOWANIU, nie przy rzucie. Zmierzone na ekranie: po kupieniu
      // Latarni jej przycisk zostawał na liście, bo lista pamiętała stan sprzed zakupu.
      const wolne = s.oferta.filter((o) => !swiat.stoi(o.karta.id));
      if (!wolne.length) {
        wiadomosc = 'Wszystko, co tu można było postawić, już stoi.';
        return null;
      }
      for (const o of wolne) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'wybor';
        b.title = o.karta.opis;
        b.textContent = `Postaw: ${o.karta.nazwa} (${o.cena} dublonów)`;
        b.addEventListener('click', () => {
          // ⚠️ Odmowa MA POWÓD. Przycisk, który nic nie robi i nic nie mówi, wygląda na zepsuty.
          if (swiat.dublony() < o.cena) { wiadomosc = `Brakuje ${o.cena - swiat.dublony()} dublonów.`; odswiez(); return; }
          swiat.dodajDublony(-o.cena);
          swiat.postaw(o.karta);
          wiadomosc = `${o.karta.nazwa} stoi na tej wyspie. Zostanie tu i po Twoim odpłynięciu.`;
          odswiez();
        });
        lista.appendChild(b);
      }
      return lista;
    }

    if (s.rodzaj === 'targ' && s.wymiana && s.bezOddania) {
      // 🌊 Fala Pływu: towar bierzesz, karty nie oddajesz. Jeden przycisk, bo nie ma czego wybierać.
      const za = s.wymiana.za;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wybor';
      b.title = za.opis;
      b.textContent = `Weź: ${za.nazwa} (nic nie oddajesz)`;
      b.addEventListener('click', () => {
        swiat.przyjmij(za);
        swiat.zabierz(za.id);
        wiadomosc = `${za.nazwa} idzie z Tobą, a Twoja karta zostaje w plecaku.`;
        odswiez();
      });
      lista.appendChild(b);
      return lista;
    }

    if (s.rodzaj === 'targ' && s.wymiana) {
      const za = s.wymiana.za;
      const plecak = swiat.plecak();
      if (!plecak.length) {
        wiadomosc = 'Targ chce karty za kartę, a plecak pusty.';
        return null;
      }
      for (const k of plecak) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'wybor';
        b.title = k.opis;
        b.textContent = `Oddaj: ${k.nazwa}`;
        b.addEventListener('click', () => {
          if (!swiat.oddaj(k.id)) { wiadomosc = 'Tej karty już nie ma w plecaku.'; odswiez(); return; }
          swiat.przyjmij(za);
          swiat.zabierz(za.id);
          wiadomosc = `${k.nazwa} zostaje na targu, ${za.nazwa} idzie z Tobą.`;
          odswiez();
        });
        lista.appendChild(b);
      }
      return lista;
    }
    return null;
  }

  function rysuj(tytul: string, swiat: SwiatPlanszy) {
    const plansza = biezaca;
    if (!plansza) return;
    const stan = plansza.stan();
    element.replaceChildren();

    const h = document.createElement('h2');
    const [wyspa, ...reszta] = tytul.split(' · ');
    h.textContent = wyspa;
    element.appendChild(h);
    const przybicie = document.createElement('p');
    przybicie.className = 'za-co';
    przybicie.textContent = reszta.map(bezEmoji).map((x) => x.replace(/^./, (c) => c.toUpperCase())).join('. ');
    element.appendChild(przybicie);

    const pasek = document.createElement('div');
    pasek.className = 'pasek';
    const liczba = (ik: Ikona, t: string) => { const e = document.createElement('span'); e.append(ikona(ik), document.createTextNode(t)); pasek.appendChild(e); };
    liczba('dublony', `${swiat.dublony()} dublonów`);
    liczba('swiatlo', `${swiat.swiatlo()} Światła`);
    liczba('kosc', `rzuty: ${stan.zostalo}`);
    // 🧭 Kierunek widać ZAWSZE, nie tylko po zawróceniu: inaczej gracz nie wie, skąd wyszło pole.
    liczba('mapa', stan.kierunek === 1 ? 'idziesz w przód' : 'idziesz wstecz');
    if (stan.skoki) liczba('kotwica', `przeskoki: ${stan.skoki}`);
    if (stan.zwroty) liczba('tunel', `zwroty: ${stan.zwroty}`);
    element.appendChild(pasek);

    const ring = pierscien(stan.pola, stan.pionek);
    const srodek = document.createElement('div');
    srodek.className = 'srodek';
    ring.appendChild(srodek);
    element.appendChild(ring);

    const ostatni = stan.rzuty[stan.rzuty.length - 1];
    if (ostatni) {
      const r = document.createElement('p');
      r.className = `rzut ${ostatni.pole.rodzaj}`;
      // ⚠️ Przeskok nie miał kości i nie udajemy, że miał — pokazujemy, SKĄD i DOKĄD.
      if (ostatni.przeskok) r.textContent = `Przeskok z pola ${ostatni.z} na ${ostatni.na}. ${ostatni.skutek.opis}`;
      else {
        const kosci = document.createElement('div');
        kosci.className = `kostki${swiezy ? ' leca' : ''}`;
        for (const k of ostatni.kosci) kosci.appendChild(kostka(k));
        srodek.appendChild(kosci);
        r.textContent = ostatni.dodatek ? `${ostatni.suma} z kartą (+${ostatni.dodatek}). ${ostatni.skutek.opis}` : ostatni.skutek.opis;
      }
      swiezy = false;
      srodek.appendChild(r);
      const w = wybory(ostatni, swiat, () => rysuj(tytul, swiat));
      if (w) element.appendChild(w);
    }

    if (!ostatni) { const r = document.createElement('p'); r.className = 'rzut'; r.textContent = 'Rzuć kośćmi i zobacz, co jest na wyspie.'; srodek.appendChild(r); }

    if (wiadomosc) {
      const m = document.createElement('p');
      m.className = 'wiadomosc';
      m.textContent = bezEmoji(wiadomosc);
      element.appendChild(m);
    }

    // 🌪️ Sztorm czeka na decyzję i zasłania wszystko inne — nie ma rzutu nad głową człowieka,
    // który stoi w burzy. Dwie drogi: przyjmij albo ucisz Światłem.
    if (stan.sztorm) {
      const lista = document.createElement('div');
      lista.className = 'wybory';
      const odswiez = () => rysuj(tytul, swiat);

      const przyjmij = document.createElement('button');
      przyjmij.type = 'button';
      przyjmij.className = 'wybor sztorm';
      przyjmij.textContent = 'Przyjmij sztorm';
      przyjmij.addEventListener('click', () => {
        const w = plansza.przyjmijSztorm();
        if ('odmowa' in w) { wiadomosc = w.odmowa; odswiez(); return; }
        const s = w.sztorm;
        const kawalki = [...s.powody];
        if (s.dublony) { swiat.dodajDublony(s.dublony); kawalki.push(`${s.dublony} dublonów`); }
        if (s.cofniecie) kawalki.push(`cofnięty o ${s.cofniecie} pola`);
        if (s.uszkodzenie) {
          const zlamana = swiat.uszkodz();
          kawalki.push(zlamana ? `⚡ ${zlamana.nazwa} połamana — jej liczby nie działają, póki jej nie naprawisz` : 'na pokładzie nie było czego złamać');
        }
        if (s.silaNastepnej) { swiat.doStolu(s.silaNastepnej); kawalki.push(`+${s.silaNastepnej} do siły następnej karty przy stole`); }
        wiadomosc = kawalki.join(' · ');
        odswiez();
      });
      lista.appendChild(przyjmij);

      const maSwiatlo = swiat.swiatlo() > 0;
      if (stan.uciszenia > 0 || maSwiatlo) {
        const ucisz = document.createElement('button');
        ucisz.type = 'button';
        ucisz.className = 'wybor ucisz';
        ucisz.textContent = stan.uciszenia > 0 ? 'Ucisz sztorm (z karty)' : 'Ucisz sztorm (1 Światło)';
        ucisz.addEventListener('click', () => {
          const w = plansza.uciszSztorm(swiat.swiatlo() > 0);
          if ('odmowa' in w) { wiadomosc = w.odmowa; odswiez(); return; }
          // ⚠️ Światło wydaje się TYLKO wtedy, gdy nie było darmowego uciszenia z karty.
          if (!w.zaKarte) swiat.dodajSwiatlo(-1);
          wiadomosc = w.zaKarte
            ? 'Aksamitne Wspomnienie ucisza sztorm — Światła nie wydajesz.'
            : 'Jeden punkt Światła i sztorm milknie. Tu już cicho do końca wizyty.';
          odswiez();
        });
        lista.appendChild(ucisz);
      } else {
        // ⚠️ Mówimy, CZEGO brakuje, zamiast pokazywać przycisk, który odmówi po kliknięciu.
        const brak = document.createElement('p');
        brak.className = 'wiadomosc';
        brak.textContent = 'Sztorm ucisza tylko Światło — a Światło rodzi się z ciszy przy stole.';
        element.appendChild(brak);
      }
      element.appendChild(lista);
      return;
    }

    if (!stan.koniec) {
      const odswiez = () => rysuj(tytul, swiat);
      // ⚓🧭 Karty pierścienia dostają OSOBNY rząd. Przycisk, który raz rzuca, a raz przeskakuje,
      // to przycisk, po którym gracz nie wie, co właśnie zrobił.
      if (stan.skoki > 0 || stan.zwroty > 0) {
        const rzad = document.createElement('div');
        rzad.className = 'wybory pierscienRuchy';
        for (const nr of stan.skoki > 0 ? plansza.porty() : []) {
          if (nr === stan.pionek) continue;
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'wybor skok';
          b.textContent = `Przeskocz na Port (pole ${nr})`;
          b.addEventListener('click', () => {
            const w = plansza.skocz(nr);
            if ('odmowa' in w) { wiadomosc = w.odmowa; odswiez(); return; }
            wiadomosc = 'Most Wiesia: stoisz w Porcie, a rzut Ci został.';
            odswiez();
          });
          rzad.appendChild(b);
        }
        if (stan.zwroty > 0) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'wybor zwrot';
          b.textContent = stan.kierunek === 1 ? 'Zawróć (wstecz po pierścieniu)' : 'Zawróć (w przód po pierścieniu)';
          b.addEventListener('click', () => {
            const w = plansza.zawroc();
            if ('odmowa' in w) { wiadomosc = w.odmowa; odswiez(); return; }
            wiadomosc = w.kierunek === 1
              ? 'Kompas Własnego Kursu: znowu w przód po pierścieniu.'
              : 'Kompas Własnego Kursu: teraz idziesz wstecz — i sztorm też będzie Cię zdmuchiwał w drugą stronę.';
            odswiez();
          });
          rzad.appendChild(b);
        }
        if (rzad.children.length) element.appendChild(rzad);
      }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'glowny';
      b.textContent = 'Rzuć kośćmi';
      b.addEventListener('click', () => {
        const w = plansza.rzuc();
        if ('odmowa' in w) { wiadomosc = w.odmowa; rysuj(tytul, swiat); return; }
        wiadomosc = '';
        swiezy = true;
        // 💰 i 🤝 dzieją się same — nikt nie pyta pirata, czy chce skrzynię i czy chce kogoś poznać.
        const s = w.rzut.skutek;
        if (s.dublony) swiat.dodajDublony(s.dublony);
        if (s.rodzaj === 'spotkanie' && s.karta) {
          swiat.przyjmij(s.karta);
          swiat.zabierz(s.karta.id);
          wiadomosc = `${s.karta.nazwa} wchodzi do plecaka — na pokład bierzesz ją sam.`;
        }
        rysuj(tytul, swiat);
      });
      srodek.appendChild(b);
      return;
    }

    const koniec = document.createElement('p');
    koniec.className = 'koniec';
    koniec.textContent = 'Wizyta skończona. Co tu postawiłeś, zostaje.';
    srodek.appendChild(koniec);
    const wroc = document.createElement('button');
    wroc.type = 'button';
    wroc.className = 'glowny';
    wroc.textContent = 'Wracam na morze';
    wroc.addEventListener('click', zamknij);
    srodek.appendChild(wroc);
  }

  return {
    element,
    otwarty: () => !element.hidden,
    zamknij,
    otworz(plansza, tytul, swiat, naKoniec) {
      biezaca = plansza;
      poZamknieciu = naKoniec;
      wiadomosc = '';
      element.hidden = false;
      rysuj(tytul, swiat);
    },
  };
}
