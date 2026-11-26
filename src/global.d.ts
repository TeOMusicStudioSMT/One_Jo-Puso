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
    };
  }
}
export {};
