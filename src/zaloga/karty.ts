/**
 * 🃏 Pasek załogi — to, co stoi na pokładzie TWOJEJ łodzi, nie katalog Rady 7.
 *
 * ⚠️ PASEK POKAZUJE POKŁAD, NIE MARZENIA. Dawniej rysował osiem kart z `zaloga.json` od pierwszej
 * sekundy gry — gracz miał całą Radę 7, zanim kogokolwiek spotkał. Teraz dostaje LISTĘ (załoga,
 * która naprawdę jest na pokładzie) i rysuje tyle kart, ile koi jest zajętych, a resztę koi
 * pokazuje jako puste miejsca. Rada 7 jest do zebrania.
 *
 * To jest ZWYKŁY DOM pod płótnem, nie obiekty sceny: karty zmieniają się rzadko (odnowienie, klik),
 * a przeglądarka rysuje tekst i ramki lepiej niż my w WebGL. Płótno zostaje dla morza.
 *
 * Zdolności opisuje `src/dane/zaloga.json` — Suweren poprawia imiona i teksty bez dotykania logiki.
 * Postać BEZ wpisu o zdolności wchodzi na pokład normalnie i mówi wprost, że na morzu nic nie robi;
 * nie udajemy przycisku, który nic nie uruchamia.
 */

export interface KartaZalogi {
  id: string;
  imie: string;
  rola: string;
  opis: string;
  zdolnosc?: string;
  odnowienie_s?: number;
  /** Ścieżka do twarzy z karty (Paleta). Brak = sama nazwa i rola. */
  obraz?: string | null;
}

export interface DaneZalogi {
  zaloga: string;
  dewiza: string;
  karty: KartaZalogi[];
  owoc?: { nazwa: string; klawisz: string; odnowienie_s: number; czym_jest: string };
}

export interface PasekZalogi {
  element: HTMLDivElement;
  /** Próbuje użyć karty; zwraca false, gdy jeszcze się nie odnowiła albo nie ma czego użyć. */
  uzyj(id: string): boolean;
  krok(dt: number): void;
  gotowe(): string[];
  /** Przerysowuje pasek: kto jest na pokładzie i ile koi stoi pustych. */
  odswiez(karty: KartaZalogi[], miejsc: number): void;
}

const ODNOWIENIE_DOMYSLNE = 30;

export function utworzPasek(naUzycie: (k: KartaZalogi) => void): PasekZalogi {
  const element = document.createElement('div');
  element.id = 'zaloga';
  document.body.appendChild(element);

  // ⏳ Odnowienia żyją POZA przerysowaniem. Postać, która zeszła z pokładu i wróciła, nie dostaje
  // świeżej zdolności w prezencie — inaczej wymiana kart byłaby darmowym resetem.
  const odnowienia = new Map<string, number>();
  let naPokladzie: KartaZalogi[] = [];
  let paski = new Map<string, HTMLDivElement>();

  function uzyj(id: string): boolean {
    const k = naPokladzie.find((x) => x.id === id);
    if (!k || !k.zdolnosc) return false;
    if ((odnowienia.get(id) ?? 0) > 0) return false;
    odnowienia.set(id, k.odnowienie_s ?? ODNOWIENIE_DOMYSLNE);
    return true;
  }

  function odswiez(karty: KartaZalogi[], miejsc: number) {
    naPokladzie = [...karty];
    paski = new Map();
    element.replaceChildren();

    for (const k of naPokladzie) {
      const karta = document.createElement('button');
      karta.className = k.zdolnosc ? 'karta' : 'karta bez-zdolnosci';
      karta.type = 'button';
      karta.title = k.zdolnosc ? `${k.opis}\n${k.zdolnosc}` : `${k.opis}\nNa morzu nic nie robi — jej miejsce jest przy stole.`;
      karta.innerHTML = '<span class="twarz"></span><span class="imie"></span><span class="rola"></span><span class="pasek"><i></i></span>';
      if (k.obraz) {
        const img = document.createElement('img');
        img.src = k.obraz;
        img.alt = '';
        img.addEventListener('error', () => img.remove());
        (karta.querySelector('.twarz') as HTMLElement).appendChild(img);
      }
      (karta.querySelector('.imie') as HTMLElement).textContent = k.imie;
      (karta.querySelector('.rola') as HTMLElement).textContent = k.rola;
      paski.set(k.id, karta.querySelector('.pasek i') as HTMLDivElement);
      karta.addEventListener('click', () => { if (uzyj(k.id)) naUzycie(k); });
      element.appendChild(karta);
    }

    // ⚓ Puste koje widać. Gracz ma wiedzieć, że miejsce JEST — i że nikogo w nim jeszcze nie ma.
    for (let i = naPokladzie.length; i < Math.max(miejsc, naPokladzie.length); i++) {
      const pusta = document.createElement('div');
      pusta.className = 'karta pusta';
      pusta.title = 'Wolna koja — przyjmij kogoś na pokład z plecaka.';
      pusta.innerHTML = '<span class="imie">Wolna koja</span><span class="rola">Rada 7 czeka na wyspach</span>';
      element.appendChild(pusta);
    }
  }

  odswiez([], 1);

  return {
    element,
    uzyj,
    odswiez,
    gotowe: () => naPokladzie.filter((k) => k.zdolnosc && (odnowienia.get(k.id) ?? 0) <= 0).map((k) => k.id),
    krok(dt) {
      for (const k of naPokladzie) {
        const pelne = k.odnowienie_s ?? ODNOWIENIE_DOMYSLNE;
        const zostalo = Math.max(0, (odnowienia.get(k.id) ?? 0) - dt);
        odnowienia.set(k.id, zostalo);
        const pasek = paski.get(k.id);
        if (pasek) { pasek.style.width = `${Math.round(100 * (1 - zostalo / pelne))}%`; pasek.closest('.karta')?.classList.toggle('odpoczywa', zostalo > 0); }
      }
    },
  };
}
