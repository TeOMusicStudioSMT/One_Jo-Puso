/**
 * 📻 Lista Radia Latarni — czysta logika: co jest utworem i który gra następny. Plik `muzyka/lista.json` dopisuje most
 * (services/RadioGier.js): stado dorzuca jeden utwór dziennie, a gra dowiaduje się o nim przy następnym starcie.
 */
export const NASTROJE = ['rejs', 'stol', 'wyspa'] as const;
export type Nastroj = (typeof NASTROJE)[number];
export interface Utwor { plik: string; tytul: string; nastroj: Nastroj; album?: string; data?: string; autor?: string }

/** ⚠️ Tylko nazwa pliku obok gry: adres z obcej strony ani `../` nie przejdzie. Zły wpis odpada, reszta gra dalej. */
export function czytajListe(x: unknown): Utwor[] {
  const l = (x as { utwory?: unknown[] } | null)?.utwory; if (!Array.isArray(l)) return [];
  const widziane = new Set<string>(), wynik: Utwor[] = [];
  for (const u of l as Record<string, unknown>[]) {
    if (!u || typeof u.plik !== 'string' || !/^[a-z0-9][a-z0-9-]{0,80}\.(mp3|ogg|m4a)$/.test(u.plik) || widziane.has(u.plik)) continue;
    if (!NASTROJE.includes(u.nastroj as Nastroj) || typeof u.tytul !== 'string' || !u.tytul.trim()) continue;
    widziane.add(u.plik);
    const t = (v: unknown, n: number) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, n) : undefined);
    wynik.push({ plik: u.plik, tytul: u.tytul.trim().slice(0, 80), nastroj: u.nastroj as Nastroj, ...(t(u.album, 60) ? { album: t(u.album, 60) } : {}), ...(/^\d{4}-\d{2}-\d{2}$/.test(String(u.data)) ? { data: String(u.data) } : {}), ...(t(u.autor, 60) ? { autor: t(u.autor, 60) } : {}) });
  }
  return wynik;
}

/** Kolejka nastroju: najpierw utwory, których gracz jeszcze nie słyszał (od najnowszego), potem reszta w losowym porządku. */
export function kolejka(lista: Utwor[], n: Nastroj, znane: ReadonlySet<string>, los: () => number = Math.random): Utwor[] {
  const moje = lista.filter((u) => u.nastroj === n);
  const nowe = moje.filter((u) => u.data && !znane.has(u.plik)).sort((a, b) => b.data!.localeCompare(a.data!));
  const reszta = moje.filter((u) => !nowe.includes(u)).map((u) => ({ u, k: los() })).sort((a, b) => a.k - b.k).map((x) => x.u);
  return [...nowe, ...reszta];
}
