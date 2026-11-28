// Typ okna stanu do testów (puppeteer czyta window.__gra po wciśnięciu klawiszy).
// Rozszerzaj TUTAJ (nowe pola dopisuj w nowych liniach), nie w main.ts.
declare global {
  interface Window {
    __gra: {
      wynik: number;
      pozycja: { x: number; z: number };
      monety: number;
      czas: number;
      // 🏴‍☠️ One Jo-Puso
      x: number;
      z: number;
      predkosc: number;
      cel: { x: number; z: number } | null;
      odkryte: number;
      wyspy: number;
      rozbrojone: number;
      obceBlisko: number;
      naPokladzie: number;
      wPlecaku: number;
      zaloga: number;
      promien: number;
      maksPredkosc: number;
      koi: number;
      doStolu: boolean;
      spotkani: number;
      dublony: number;
      paczki: number;
      /** ⚪ Światło — waluta ciszy; ucisza sztorm na wyspie. */
      swiatlo: number;
      /** ⚡ Ile kart na pokładzie połamał sztorm. */
      uszkodzone: number;
    /** 🗺️ Ile fragmentów mapy Jo-Puso gracz już ma. */
    mapa: number;
    /** 🌀 Ile przejść Kwantowym Tunelem zostało. */
    tunele: number;
    };
  }
  // Vite podstawia te stałe przy budowaniu; bez deklaracji tsc ich nie zna (projekt ma `types: []`).
  interface ImportMeta {
    readonly env: { readonly DEV: boolean; readonly PROD: boolean };
  }
}
// Vite wczytuje CSS importowany z modułu i wkłada go do strony; projekt ma `types: []`,
// więc bez tej linii tsc nie wie, czym jest `import './CardComponent.css'`.
declare module '*.css';

export {};
