/**
 * 🎴 Stół na ekranie — okno nad morzem, w którym widać KAŻDĄ liczbę, z której wyszedł wynik.
 *
 * ⚠️ UI NICZEGO NIE ROZSTRZYGA. Wszystko liczy `stol.ts`; tutaj są tylko przyciski i tekst.
 * Gdyby wynik powstawał w tym pliku, bot i człowiek graliby w dwie różne gry.
 *
 * Gracz widzi siłę po przewadze, powód rundy i stawkę — bo przegrana, której nie da się przeliczyć,
 * wygląda jak oszustwo.
 */
import type { Karta } from '../karty/model.ts';
import { RUND, type Stol, type Runda } from './stol.ts';
import { zbudujKarte, rzadKart } from '../ui/CardComponent.ts';

export interface OknoStolu {
  element: HTMLDivElement;
  otwarty(): boolean;
  /** Otwiera stół. `naKoniec` dostaje zwycięzcę i stawkę — dopiero wtedy karty zmieniają właściciela. */
  otworz(stol: Stol, przeciwnik: string, naKoniec: (w: { zwyciezca: string | null; stawka: { od: string; karta: Karta } | null }) => void): void;
  zamknij(): void;
}

const ZYWIOLY: Record<string, string> = { woda: '💧', ogien: '🔥', powietrze: '🌬️', ziemia: '⛰️', cisza: '🤫' };

/** Jedna linijka o karcie — tam, gdzie karta się nie mieści (powody rund, wiadomości). */
function opisKarty(k: Karta): string {
  const z = k.przyStole?.zywiol;
  return `${z ? `${ZYWIOLY[z] ?? ''} ` : ''}${k.nazwa} · siła ${k.przyStole?.sila ?? 0}`;
}

export function utworzOknoStolu(): OknoStolu {
  const element = document.createElement('div');
  element.id = 'stol';
  element.hidden = true;
  document.body.appendChild(element);

  let biezacy: Stol | null = null;
  let koniecWyslany = false;

  function zamknij() {
    element.hidden = true;
    biezacy = null;
  }

  function rysuj(przeciwnik: string, naKoniec: Parameters<OknoStolu['otworz']>[2]) {
    const stol = biezacy;
    if (!stol) return;
    const s = stol.stan();
    const p = stol.punkty();
    element.replaceChildren();

    const naglowek = document.createElement('h2');
    naglowek.textContent = `🎴 Stół karciany · ${przeciwnik}`;
    element.appendChild(naglowek);

    const wynik = document.createElement('p');
    wynik.className = 'wynik';
    wynik.textContent = `Ty ${p.gracz} — ${p.przeciwnik} ${przeciwnik}${p.cisza ? ` · 🤫 ${p.cisza}` : ''} · runda ${Math.min(s.rundy.length + (s.koniec ? 0 : 1), RUND)}/${RUND}`;
    element.appendChild(wynik);

    for (const r of s.rundy) element.appendChild(wierszRundy(r, przeciwnik));

    // ⚠️ To, co się stało W TEJ RUNDZIE, pokazujemy TAKŻE przy zamkniętym stole. Zmierzone na
    // ekranie: ostatnia runda kończy stół, więc gracz nie dowiadywał się ani o zdjętym efekcie,
    // ani o dobranej karcie — akurat wtedy, gdy obie te rzeczy zdarzają się najczęściej.
    // 🚫 Strata idzie PRZED zyskiem i ma własny wiersz: zdjęty efekt to nie jest odmiana dobierania.
    for (const z of s.zdjete) {
      const p = document.createElement('p');
      p.className = 'zdjete';
      p.textContent = `🚫 ${z}`;
      element.appendChild(p);
    }
    for (const d of s.dobrane) {
      const p = document.createElement('p');
      p.className = 'dobrane';
      p.textContent = `🂠 ${d}`;
      element.appendChild(p);
    }

    if (!s.koniec) {
      // 🂠 Składnica: gracz MUSI wiedzieć, że ma jeszcze karty poza ręką — inaczej „dobierasz kartę"
      // brzmi jak obietnica bez pokrycia, a mała ręka wygląda na zgubione karty.
      const skladnica = document.createElement('p');
      skladnica.className = 'skladnica';
      skladnica.textContent = `🂠 Składnica: ${s.stos.length} ${s.stos.length === 1 ? 'karta' : 'kart'} · ręka ${s.rekaGracza.length}`;
      element.appendChild(skladnica);
      // 🔭 Luneta Belli: to, co pokazała, widać ZANIM gracz zagra następną kartę.
      if (s.podejrzana) {
        const p = document.createElement('p');
        p.className = 'podejrzana';
        p.textContent = '🔭 U przeciwnika widzisz:';
        element.append(p, rzadKart([zbudujKarte(s.podejrzana, { mala: true })], 'podglad'));
      }
      // 🔭 Luneta · 0.00G: trzy kolejne karty przeciwnika naraz.
      if (s.podejrzane3.length) {
        const p = document.createElement('p');
        p.className = 'podejrzana';
        p.textContent = '🔭 Trzy karty przeciwnika:';
        element.append(p, rzadKart(s.podejrzane3.map((k) => zbudujKarte(k, { mala: true })), 'podglad'));
      }
      if (s.premiaReki || s.premiaNastepnej) {
        const p = document.createElement('p');
        p.className = 'premia';
        p.textContent = s.premiaNastepnej
          ? `✨ Następna karta: +${s.premiaReki + s.premiaNastepnej} do siły`
          : `✨ Cała ręka: +${s.premiaReki} do siły`;
        element.appendChild(p);
      }
      // 🔄 Wymiana z Lunety · 0.00G: osobny rząd, bo klik ma znaczyć co innego niż zagranie karty.
      // Jeden przycisk, który raz gra, a raz wymienia, to najkrótsza droga do oddania złej karty.
      if (s.doWymiany > 0) {
        const w = document.createElement('div');
        w.className = 'wymiana';
        const tytul = document.createElement('p');
        tytul.className = 'powod';
        tytul.textContent = `🔄 Wymień jedną kartę na wierzch Składnicy (${s.stos.length} czeka):`;
        element.appendChild(tytul);
        for (const k of s.rekaGracza) {
          w.appendChild(zbudujKarte(k, {
            mala: true, podpis: '🔄 wymień',
            naKlik: () => {
              const r = stol.wymien(k.id);
              if ('odmowa' in r) { powiedz(r.odmowa); return; }
              rysuj(przeciwnik, naKoniec);
            },
          }));
        }
        element.appendChild(w);
      }
      // 🂠 Ręka przeciwnika ZAKRYTA — tyle rewersów, ile naprawdę trzyma. Gracz ma widzieć,
      // że tamta strona ma czym grać, ale nie czym.
      if (s.rekaPrzeciwnika.length) {
        const ich = document.createElement('p');
        ich.className = 'powod';
        ich.textContent = `🂠 ${przeciwnik}: ${s.rekaPrzeciwnika.length} ${s.rekaPrzeciwnika.length === 1 ? 'karta' : 'kart'} w ręce`;
        element.append(ich, rzadKart(s.rekaPrzeciwnika.map((k) => zbudujKarte(k, { mala: true, rewers: true })), 'ich-reka'));
      }
      const h = rzadKart(s.rekaGracza.map((k) => zbudujKarte(k, {
        naKlik: () => {
          const r = stol.zagraj(k.id);
          if ('odmowa' in r) { powiedz(r.odmowa); return; }
          rysuj(przeciwnik, naKoniec);
        },
      })), 'reka');
      element.appendChild(h);
      if (!s.rekaGracza.length) powiedz('Nie masz czym grać przy stole — karty potrzebują pola „przy stole".');
      return;
    }

    // 🏁 Koniec: nazywamy rzecz po imieniu i dopiero teraz karty zmieniają właściciela.
    const stawka = stol.stawka();
    const koniec = document.createElement('p');
    koniec.className = 'koniec';
    koniec.textContent = s.zwyciezca === 'gracz' ? '🏆 Wygrałeś stół.'
      : s.zwyciezca === 'przeciwnik' ? '🫱 Przegrałeś stół.'
      : '🤫 Żywa cisza — nikt nie bierze.';
    element.appendChild(koniec);
    if (stawka) {
      const st = document.createElement('p');
      st.className = 'stawka';
      st.textContent = stawka.od === 'przeciwnik' ? `Bierzesz ze stołu: ${stawka.karta.nazwa}.` : `Zostawiasz na stole: ${stawka.karta.nazwa}.`;
      element.appendChild(st);
    }
    if (!koniecWyslany) {
      koniecWyslany = true;
      naKoniec({ zwyciezca: s.zwyciezca, stawka });
    }
    const zam = document.createElement('button');
    zam.type = 'button';
    zam.className = 'zamknij';
    zam.textContent = 'Wracam na morze';
    zam.addEventListener('click', zamknij);
    element.appendChild(zam);
  }

  function powiedz(tekst: string) {
    const p = document.createElement('p');
    p.className = 'powod';
    p.textContent = tekst;
    element.appendChild(p);
  }

  /**
   * Runda: karta kontra karta. Siłę PO rozstrzygnięciu podaje `stol.ts` — okno jej nie liczy,
   * tylko pokazuje. Powód zostaje słowami, bo tego żadna ramka nie powie.
   */
  function wierszRundy(r: Runda, przeciwnik: string): HTMLDivElement {
    const w = document.createElement('div');
    w.className = `runda ${r.wynik}`;
    const moja = document.createElement('span');
    moja.className = 'moja';
    moja.appendChild(zbudujKarte(r.gracz.karta, { mala: true, sila: r.gracz.sila, przewaga: r.gracz.przewaga }));
    const srodek = document.createElement('span');
    srodek.className = 'srodek';
    srodek.textContent = r.wynik === 'gracz' ? '>' : r.wynik === 'przeciwnik' ? '<' : '=';
    const jego = document.createElement('span');
    jego.className = 'jego';
    jego.appendChild(zbudujKarte(r.przeciwnik.karta, { mala: true, sila: r.przeciwnik.sila, przewaga: r.przeciwnik.przewaga }));
    const powod = document.createElement('span');
    powod.className = 'powod';
    powod.textContent = `${przeciwnik}: ${r.powod}`;
    w.append(moja, srodek, jego, powod);
    return w;
  }

  return {
    element,
    otwarty: () => !element.hidden,
    zamknij,
    otworz(stol, przeciwnik, naKoniec) {
      biezacy = stol;
      koniecWyslany = false;
      element.hidden = false;
      rysuj(przeciwnik, naKoniec);
    },
  };
}
