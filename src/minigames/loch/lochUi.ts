/** 🗝️ Loch na ekranie: strażnik, żywioł, łup i karty, którymi możesz przejść. Zasady liczy `loch.ts`. */
import { utworzOknoWyboru, type Opcja } from '../../ui/oknoWyboru.ts';
import { ikona, NAZWA_ZYWIOLU, type Ikona } from '../../ui/ikony.ts';
import { PRZEWAGA } from '../../stol/stol.ts';
import { KOMNAT, zmierz, type Loch } from './loch.ts';

export interface WynikLochu { stan: 'wyszedl' | 'przegrana' | 'zdobyty'; lup: number; skrzynie: number; /** Karta, która nie dała rady strażnikowi. */ stracona: string | null }
export function utworzOknoLochu() {
  const okno = utworzOknoWyboru('loch');
  const bije = (z: string) => Object.entries(PRZEWAGA).find(([, v]) => v === z)?.[0] ?? '';
  return {
    otwarty: okno.otwarty,
    otworz(l: Loch, nazwa: string, naKoniec: (w: WynikLochu) => void) {
      let wiesc = ''; const koniec = (w: WynikLochu, tytul: string, opis: string) => okno.pokaz({ znak: 'loch', kolor: '#b99bff', tytul, opis, wiesc, opcje: [{ napis: 'Wyjdź na powietrze', glowna: true, ai: true, rob: () => { okno.zamknij(); naKoniec(w); } }] });
      function rysuj() {
        const k = l.teraz(); if (!k) return; const s = k.straznik, droga = document.createElement('div'); droga.className = 'komnaty'; for (const x of l.komnaty) { const d = document.createElement('span'); d.className = x.nr < k.nr ? 'za' : x.nr === k.nr ? 'tu' : ''; d.append(ikona(x.nr <= k.nr ? (x.straznik.zywiol as Ikona) : 'loch'), x.nr <= k.nr ? String(x.straznik.sila) : '?'); droga.appendChild(d); }
        const karty = l.reka().map((c) => ({ c, p: zmierz(c, s) })).sort((a, b) => Number(b.p.przejdzie) - Number(a.p.przejdzie) || a.p.moja - b.p.moja);
        const opcje: Opcja[] = karty.slice(0, 8).map(({ c, p }) => ({ napis: c.nazwa, znak: (c.przyStole?.zywiol as Ikona) ?? 'karty', opis: p.cisza ? 'Strażnik zasypia. Przechodzisz, ale jego skrzynia zostaje zamknięta.' : `${p.moja} przeciw ${p.jego}${p.przewaga ? ', masz przewagę żywiołu' : ''}. ${p.przejdzie ? 'Przejdziesz.' : 'Za mało.'}`,
          rob: () => { const w = l.zagraj(c.id); if (!w) return; if (l.stan() === 'przegrana') { wiesc = `${s.nazwa} był silniejszy: ${p.moja} przeciw ${p.jego}.`; koniec({ stan: 'przegrana', lup: 0, skrzynie: l.skrzynie(), stracona: c.id }, 'Loch Cię wypluł', 'Łup z tej wyprawy został na dole, a karta wraca połamana.'); return; }
            wiesc = w.proba.cisza ? `${s.nazwa} śpi. Idziesz dalej na palcach.` : w.pusta ? `${s.nazwa} pokonany, ale tę skrzynię już kiedyś opróżniłeś.` : `${s.nazwa} pokonany. W skrzyni było ${w.dublony} dublonów.`;
            if (l.stan() === 'zdobyty') koniec({ stan: 'zdobyty', lup: l.lup(), skrzynie: l.skrzynie(), stracona: null }, 'Dno lochu', `Wynosisz ${l.lup()} dublonów.`); else rysuj(); } }));
        opcje.push({ napis: l.lup() ? `Wynieś łup (${l.lup()} dublonów)` : 'Zawróć', opis: k.nr > 1 ? 'Wracasz na brzeg z tym, co masz.' : undefined, glowna: true, rob: () => { const lup = l.wyjdz(); okno.zamknij(); naKoniec({ stan: 'wyszedl', lup, skrzynie: l.skrzynie(), stracona: null }); } });
        okno.pokaz({ znak: 'loch', kolor: '#b99bff', tytul: `${nazwa}: komnata ${k.nr} z ${KOMNAT}`, opis: `${s.nazwa}. Żywioł: ${NAZWA_ZYWIOLU[s.zywiol]}, siła ${s.sila}. Przewagę ma nad nim ${NAZWA_ZYWIOLU[bije(s.zywiol)]}.`, pasek: [{ znak: 'dublony', tekst: l.pusta(k.nr) ? 'Skrzynia już pusta' : `W skrzyni ${k.dublony} dublonów` }, { znak: 'plecak', tekst: `Łup: ${l.lup()}` }], srodek: droga, wiesc, opcje });
      }
      rysuj();
    },
  };
}
