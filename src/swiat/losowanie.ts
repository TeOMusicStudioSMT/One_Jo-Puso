/** 🎲 Mały, powtarzalny generator liczb: to samo ziarno daje ten sam świat. Bez sceny i bez DOM-u, więc korzystają z niego też testy. */
export function losowanie(ziarno: number): () => number {
  let a = ziarno >>> 0;
  return () => { a += 0x6d2b79f5; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Tasuje kopię tablicy. */
export function potasuj<T>(l: readonly T[], los: () => number): T[] { const w = [...l]; for (let i = w.length - 1; i > 0; i--) { const j = Math.floor(los() * (i + 1)); [w[i], w[j]] = [w[j], w[i]]; } return w; }
