/**
 * 🃏 Pasek kart załogi — osiem twarzy na dole ekranu.
 *
 * To jest ZWYKŁY DOM pod płótnem, nie obiekty sceny: karty zmieniają się rzadko (odnowienie, klik),
 * a przeglądarka rysuje tekst i ramki lepiej niż my w WebGL. Płótno zostaje dla morza.
 *
 * Dane przychodzą z `src/dane/zaloga.json` — Suweren poprawia imiona, opisy i zdolności bez dotykania
 * logiki. Kod nie zna żadnej karty z nazwy; jeśli plik zniknie, pasek po prostu się nie pokaże.
 */

export interface KartaZalogi {
  id: string;
  imie: string;
  rola: string;
  opis: string;
  zdolnosc: string;
  odnowienie_s: number;
}

export interface DaneZalogi {
  zaloga: string;
  dewiza: string;
  karty: KartaZalogi[];
  owoc?: { nazwa: string; klawisz: string; odnowienie_s: number; czym_jest: string };
}

export interface PasekZalogi {
  element: HTMLDivElement;
  /** Próbuje użyć karty; zwraca false, gdy jeszcze się nie odnowiła. */
  uzyj(id: string): boolean;
  krok(dt: number): void;
  gotowe(): string[];
}

export function utworzPasek(dane: DaneZalogi, naUzycie: (k: KartaZalogi) => void): PasekZalogi {
  const element = document.createElement('div');
  element.id = 'zaloga';
  const odnowienia = new Map<string, number>();
  const paski = new Map<string, HTMLDivElement>();

  for (const k of dane.karty) {
    const karta = document.createElement('button');
    karta.className = 'karta';
    karta.type = 'button';
    karta.title = `${k.opis}\n${k.zdolnosc}`;
    karta.innerHTML = `<span class="imie"></span><span class="rola"></span><span class="pasek"><i></i></span>`;
    (karta.querySelector('.imie') as HTMLElement).textContent = k.imie;
    (karta.querySelector('.rola') as HTMLElement).textContent = k.rola;
    paski.set(k.id, karta.querySelector('.pasek i') as HTMLDivElement);
    karta.addEventListener('click', () => { if (uzyj(k.id)) naUzycie(k); });
    element.appendChild(karta);
  }

  function uzyj(id: string): boolean {
    if ((odnowienia.get(id) ?? 0) > 0) return false;
    const k = dane.karty.find((x) => x.id === id);
    if (!k) return false;
    odnowienia.set(id, k.odnowienie_s);
    return true;
  }

  document.body.appendChild(element);

  return {
    element,
    uzyj,
    gotowe: () => dane.karty.filter((k) => (odnowienia.get(k.id) ?? 0) <= 0).map((k) => k.id),
    krok(dt) {
      for (const k of dane.karty) {
        const zostalo = Math.max(0, (odnowienia.get(k.id) ?? 0) - dt);
        odnowienia.set(k.id, zostalo);
        const pasek = paski.get(k.id);
        if (pasek) pasek.style.width = `${Math.round(100 * (1 - zostalo / k.odnowienie_s))}%`;
      }
    },
  };
}
