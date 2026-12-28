/**
 * 🎣 POŁÓW RYB przy pomoście portu. Czysta logika, bez DOM-u i bez świata.
 *
 * Jeden przycisk na wszystko: przytrzymaj i puść (zarzut), naciśnij, gdy spławik znika (zacięcie), trzymaj i odpuszczaj (hol).
 * Cienie w wodzie widać od razu, więc wybierasz, komu podać przynętę. Rzadkie pływają dalej i mocniej ciągną.
 * Trzy przynęty na wyprawę. Przynętę zabiera tylko ryba, która wzięła: pusty zarzut nic nie kosztuje.
 */
import { losowanie } from '../../swiat/losowanie.ts';

export interface Gatunek { id: string; nazwa: string; /** Od i do, w centymetrach. */ cm: readonly [number, number]; cena: number; /** Jak mocno ciągnie, 0–1. */ sila: number; waga: number; /** Jak daleko od pomostu pływa. */ gdzie: readonly [number, number]; barwa: string; swieci?: boolean }
export const GATUNKI: readonly Gatunek[] = [
  { id: 'srebrzyk', nazwa: 'Srebrzyk', cm: [10, 22], cena: 1, sila: 0.15, waga: 34, gdzie: [4, 11], barwa: '#c9dce6' },
  { id: 'pregowiec', nazwa: 'Pręgowiec', cm: [20, 40], cena: 2, sila: 0.32, waga: 26, gdzie: [5, 14], barwa: '#d7a45c' },
  { id: 'latarnica', nazwa: 'Latarnica', cm: [25, 45], cena: 3, sila: 0.45, waga: 18, gdzie: [7, 16], barwa: '#ffcf7a', swieci: true },
  { id: 'opalowy-karp', nazwa: 'Opalowy Karp', cm: [35, 70], cena: 5, sila: 0.62, waga: 12, gdzie: [9, 17], barwa: '#9fe0d2' },
  { id: 'wegorz-mgly', nazwa: 'Węgorz Mgły', cm: [60, 120], cena: 7, sila: 0.8, waga: 7, gdzie: [11, 18], barwa: '#b7a4e8' },
  { id: 'krol-zatoki', nazwa: 'Król Zatoki', cm: [80, 150], cena: 12, sila: 1, waga: 3, gdzie: [13, 18.5], barwa: '#ff9f6a', swieci: true },
];
export const gatunek = (id: string): Gatunek | undefined => GATUNKI.find((g) => g.id === id);
export const BLISKO = 2.5, DALEKO = 19, PRZYNET = 3, RYB = 6, WIDZI = 2, NA_ZACIECIE = 1, NERWY = 1.5;

export interface Ryba { gatunek: string; cm: number; x0: number; zasieg: number; tempo: number; faza: number; glebia: number; /** Odpłynęła albo leży już w wiadrze. */ nieMa: boolean }
export interface Zdobycz { gatunek: string; cm: number }
export interface Polow {
  faza: 'brzeg' | 'zamach' | 'czeka' | 'branie' | 'hol' | 'koniec'; czas: number; ryby: Ryba[]; przynety: number; zlowione: Zdobycz[];
  /** Siła zamachu 0–1. Rośnie i opada, dopóki trzymasz. */ zamach: number; fazaZamachu: number; splawik: number;
  /** Nr ryby, która podpływa albo wisi na haczyku. */ ktora: number | null; zegar: number; luz: number;
  napiecie: number; odleglosc: number; zryw: boolean; doZmiany: number; zmeczenie: number; los: number; trzymal: boolean;
}
export type Zdarzenie = 'zarzut' | 'podplywa' | 'branie' | 'sploszona' | 'zaciecie' | 'zerwana' | 'uciekla' | 'zlowiona' | 'zwinieta' | 'koniec';

/** Każdy krok losuje z ziarna wyprawy, więc ta sama ręka daje ten sam połów. */
function kosc(p: Polow): number { p.los = (Math.imul(p.los ^ (p.los >>> 15), 2246822507) + 0x9e3779b9) >>> 0; return p.los / 4294967296; }

export function nowyPolow(ziarno: number): Polow {
  const l = losowanie(ziarno), suma = GATUNKI.reduce((s, g) => s + g.waga, 0);
  const ryby = Array.from({ length: RYB }, (): Ryba => {
    let r = l() * suma; const g = GATUNKI.find((x) => (r -= x.waga) < 0) ?? GATUNKI[0], cm = Math.round(g.cm[0] + (l() ** 1.6) * (g.cm[1] - g.cm[0]));
    return { gatunek: g.id, cm, x0: g.gdzie[0] + l() * (g.gdzie[1] - g.gdzie[0]), zasieg: 0.8 + l() * 1.8, tempo: 0.18 + l() * 0.3, faza: l() * 6.28, glebia: 0.22 + l() * 0.6, nieMa: false };
  });
  return { faza: 'brzeg', czas: 0, ryby, przynety: PRZYNET, zlowione: [], zamach: 0, fazaZamachu: 0, splawik: 0, ktora: null, zegar: 0, luz: 0, napiecie: 0, odleglosc: 0, zryw: false, doZmiany: 0, zmeczenie: 0, los: (ziarno ^ 0x5bd1e995) >>> 0, trzymal: false };
}
export const gdzieRyba = (r: Ryba, czas: number): number => Math.max(BLISKO, Math.min(DALEKO, r.x0 + Math.sin(czas * r.tempo + r.faza) * r.zasieg));
export const wPlywaWPrawo = (r: Ryba, czas: number): boolean => Math.cos(czas * r.tempo + r.faza) > 0;
export const cenaRyby = (z: Zdobycz): number => { const g = gatunek(z.gatunek)!; return g.cena + (z.cm > g.cm[0] + (g.cm[1] - g.cm[0]) * 0.7 ? Math.ceil(g.cena * 0.5) : 0); };
export const wartosc = (z: readonly Zdobycz[]): number => z.reduce((s, x) => s + cenaRyby(x), 0);

function poRybie(p: Polow, co: Zdarzenie[]) { p.ktora = null; p.napiecie = 0; p.przynety -= 1; if (p.przynety <= 0 || p.ryby.every((r) => r.nieMa)) { p.faza = 'koniec'; co.push('koniec'); } else p.faza = 'brzeg'; }
export function krokPolowu(p: Polow, dt: number, trzyma: boolean): Zdarzenie[] {
  const co: Zdarzenie[] = [], wcisnal = trzyma && !p.trzymal, puscil = !trzyma && p.trzymal; p.trzymal = trzyma; if (p.faza === 'koniec') return co; p.czas += dt;
  if (p.faza === 'brzeg') { if (wcisnal) { p.faza = 'zamach'; p.fazaZamachu = 0; p.zamach = 0; } return co; }
  if (p.faza === 'zamach') { p.fazaZamachu += dt * 0.75; const f = p.fazaZamachu % 2; p.zamach = f < 1 ? f : 2 - f; if (puscil) { p.splawik = BLISKO + p.zamach * (DALEKO - BLISKO); p.faza = 'czeka'; p.ktora = null; p.zegar = 0; co.push('zarzut'); } return co; }
  if (p.faza === 'czeka') {
    if (wcisnal) { const sploszona = p.ktora !== null; if (sploszona) p.ryby[p.ktora!].x0 += p.ryby[p.ktora!].x0 > p.splawik ? 2 : -2; p.ktora = null; p.faza = 'brzeg'; co.push(sploszona ? 'sploszona' : 'zwinieta'); return co; }
    if (p.ktora === null) { let naj = WIDZI; p.ryby.forEach((r, i) => { const d = Math.abs(gdzieRyba(r, p.czas) - p.splawik); if (!r.nieMa && d < naj) { naj = d; p.ktora = i; } }); if (p.ktora !== null) { p.zegar = 1 + kosc(p) * 1.8; co.push('podplywa'); } }
    else if ((p.zegar -= dt) <= 0) { p.faza = 'branie'; p.zegar = NA_ZACIECIE; co.push('branie'); } return co;
  }
  const r = p.ryby[p.ktora!], g = gatunek(r.gatunek)!;
  if (p.faza === 'branie') { if (wcisnal) { Object.assign(p, { faza: 'hol', napiecie: 0.35, odleglosc: p.splawik, zryw: false, doZmiany: 0.9, zmeczenie: 0, luz: 0 }); co.push('zaciecie'); } else if ((p.zegar -= dt) <= 0) { r.nieMa = true; co.push('uciekla'); poRybie(p, co); } return co; }
  // hol: trzymasz, więc żyłka się napina, a ryba idzie do Ciebie. Przy zrywie lepiej odpuścić.
  p.zmeczenie = Math.min(1, p.zmeczenie + dt / 14); const sila = g.sila * (1 - p.zmeczenie * 0.55);
  if ((p.doZmiany -= dt) <= 0) { p.zryw = !p.zryw; p.doZmiany = p.zryw ? 0.7 + kosc(p) * 0.8 * (0.5 + sila) : 1.1 + kosc(p) * 1.4 * (1.3 - sila * 0.6); }
  p.napiecie = Math.max(0, p.napiecie + (trzyma ? 0.24 + sila * 0.16 + (p.zryw ? 0.18 + sila * 0.38 : 0) : -0.8 + (p.zryw ? sila * 0.35 : 0)) * dt);
  p.odleglosc = Math.min(DALEKO + 1, p.odleglosc + (trzyma ? -(3 - sila - (p.zryw ? 1.3 : 0)) : 0.25 + (p.zryw ? 1.7 * sila : 0)) * dt); p.luz = p.napiecie < 0.04 ? p.luz + dt : 0;
  if (p.napiecie >= 1) { r.nieMa = true; co.push('zerwana'); poRybie(p, co); } else if (p.luz > NERWY) { r.nieMa = true; co.push('uciekla'); poRybie(p, co); }
  else if (p.odleglosc <= BLISKO) { r.nieMa = true; p.zlowione.push({ gatunek: r.gatunek, cm: r.cm }); co.push('zlowiona'); poRybie(p, co); }
  return co;
}
/** Ręka do testów: celuje w najcenniejszy cień, zacina od razu i odpuszcza przed zerwaniem. */
export function rekaPolowu(p: Polow): boolean {
  if (p.faza === 'brzeg') return !p.trzymal; if (p.faza === 'branie') return !p.trzymal; if (p.faza === 'czeka') return false;
  if (p.faza === 'zamach') { const r = p.ryby.filter((x) => !x.nieMa).sort((a, b) => gatunek(b.gatunek)!.cena - gatunek(a.gatunek)!.cena)[0], cel = (gdzieRyba(r, p.czas + 0.5) - BLISKO) / (DALEKO - BLISKO); return Math.abs(p.zamach - cel) > 0.03; }
  return p.napiecie < (p.zryw ? 0.35 : 0.65);
}

// ── 📖 Atlas Ryb: gatunek, ile razy, największa. Idzie do zapisu jako pole opcjonalne ──
export type WpisAtlasu = [string, number, number];
export function dopiszDoAtlasu(a: readonly WpisAtlasu[], z: readonly Zdobycz[]): { atlas: WpisAtlasu[]; nowe: string[]; komplet: boolean } {
  const m = new Map(a.map((w) => [w[0], w] as const)), nowe: string[] = []; for (const x of z) { const w = m.get(x.gatunek); if (!w) nowe.push(x.gatunek); m.set(x.gatunek, [x.gatunek, (w?.[1] ?? 0) + 1, Math.max(w?.[2] ?? 0, x.cm)]); }
  return { atlas: [...m.values()], nowe, komplet: nowe.length > 0 && m.size === GATUNKI.length };
}
export function oczyscAtlas(x: unknown): WpisAtlasu[] { const byly = new Set<string>(); return (Array.isArray(x) ? x : []).filter((w): w is WpisAtlasu => { const g = Array.isArray(w) && gatunek(String(w[0])); return !!g && !byly.has(g.id) && !!byly.add(g.id) && Number.isInteger(w[1]) && w[1] > 0 && w[1] < 1e6 && Number.isInteger(w[2]) && w[2] >= g.cm[0] && w[2] <= g.cm[1]; }); }
