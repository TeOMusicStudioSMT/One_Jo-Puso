/**
 * 🌍 Słownik gry: polskie zdanie na wejściu, angielskie na wyjściu. Czysta logika, bez DOM-u.
 *
 * Gra jest pisana po polsku. `en.json` ma gotowe zdania i wzory z `{}` w miejscach, gdzie gra wstawia liczbę, nazwę albo kolejne zdanie.
 * Wstawiony kawałek tłumaczy się tak samo, więc „Kup: drewno 4 (6 dublonów)” wychodzi z jednego wzoru i jednego słowa.
 * Czego słownik nie zna (imię statku, nick Katedry, zdanie modelu), zostaje bez zmian. Braki łapie test, nie gracz.
 */
export type Tlumacz = (tekst: string) => string;
interface Wzor { re: RegExp; na: string; kotwica: string }
const LITERA = /\p{L}/u, ZDANIA = /(?<=[.!?…])\s+(?=[\p{Lu}„“"+−\d{])/u, ILE = /^([\d.,\s]+) (z|do) ([\d.,\s]+)$/, OBOK = /\{\}(?:\s*\{\})+/g, Z_LICZBA = /^(.*?\p{L})([\s:]*[+\-−×x]?\s?\d[\d.,]*%?\)?)$/u, LISTA = /(, | — |; |: | \()/;
const zMalej = (t: string) => t.charAt(0).toLowerCase() + t.slice(1), zWielkiej = (t: string) => t.charAt(0).toUpperCase() + t.slice(1), wzorem = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function utworzTlumacza(slownik: Record<string, string>): Tlumacz {
  const gotowe = new Map<string, string>(), wzory: Wzor[] = [], pamiec = new Map<string, string>();
  for (let [pl, en] of Object.entries(slownik)) {
    // dwa miejsca obok siebie („{} {}”) to dla wzoru jedno: nie zgadujemy, gdzie kończy się nazwa, a zaczyna liczba
    const a = pl.match(OBOK) ?? [], b = en.match(OBOK) ?? []; if (a.length && a.length === b.length && a.every((x, i) => x.split('{}').length === b[i].split('{}').length)) { pl = pl.replace(OBOK, '{}'); en = en.replace(OBOK, '{}'); }
    if (!pl.includes('{}')) { gotowe.set(pl, en); if (pl.startsWith(', ')) gotowe.set(pl.slice(2), en.slice(2)); continue; }
    const czesci = pl.split('{}'), kotwica = czesci.reduce((a, b) => (b.trim().length > a.length ? b.trim() : a), ''); if (LITERA.test(kotwica)) wzory.push({ re: new RegExp(`^${czesci.map(wzorem).join('(.*?)').replace(/ \(\.\*\?\)$/, '(?: (.*?))?').replace(/^\(\.\*\?\) /, '(?:(.*?) )?')}$`, 'su'), na: en, kotwica }); // skrajne „{}” bywa puste
  }
  // najpierw wzory, które wiedzą najwięcej: im dłuższy stały tekst, tym mniej zostaje do zgadywania
  const waga = (w: Wzor) => w.re.source.replace(/\(\.\*\?\)|\(\?:|\)\?/g, '').length; wzory.sort((a, b) => waga(b) - waga(a));
  function slowo(t: string): string | null { const a = gotowe.get(t); if (a !== undefined) return a; const b = gotowe.get(zWielkiej(t)); if (b !== undefined) return zMalej(b); const c = gotowe.get(zMalej(t)); return c !== undefined ? zWielkiej(c) : null; }
  /** Dzieli na zdania, ale opis, który słownik zna w całości, zostaje w jednym kawałku: tłumaczenie bywa krótsze o zdanie. */
  function naZdania(t: string, gl: number): { pl: string; po: string; en: string | null }[] {
    const cz: { pl: string; po: string }[] = []; let od = 0; for (const m of t.matchAll(new RegExp(ZDANIA, 'gu'))) { cz.push({ pl: t.slice(od, m.index), po: m[0] }); od = m.index + m[0].length; } if (!cz.length) return []; cz.push({ pl: t.slice(od), po: '' });
    const w: { pl: string; po: string; en: string | null }[] = []; for (let i = 0; i < cz.length;) { let k = Math.min(cz.length, i + 6), en: string | null = null; for (; k > i + 1 && en === null; k--) en = slowo(cz.slice(i, k).map((x) => x.pl).join(' ')); if (en !== null) k++; else { k = i + 1; en = zdanie(cz[i].pl, gl + 1); } w.push({ pl: cz.slice(i, k).map((x) => x.pl).join(' '), po: cz[k - 1].po, en }); i = k; } return w;
  }
  /** `null` = nie znam tego zdania. */
  function zdanie(t: string, gl: number): string | null {
    if (!LITERA.test(t)) return t; const s = slowo(t); if (s !== null) return s; const ile = ILE.exec(t); if (ile) return `${ile[1]} ${ile[2] === 'z' ? 'of' : 'to'} ${ile[3]}`; if (gl > 5) return null;
    const zd = naZdania(t, gl); if (zd.length > 1 && zd.every((x) => x.en !== null)) return zd.map((x) => x.en + x.po).join('');
    for (const w of wzory) { if (!t.includes(w.kotwica)) continue; const m = w.re.exec(t); if (!m) continue; let i = 0; return w.na.replace(/\{\}/g, () => calosc(m[++i] ?? '', gl + 1)).trim(); } return null;
  }
  function calosc(t: string, gl = 0): string {
    const s = t.trim(); if (!s || !LITERA.test(s)) return t; const oprawa = (x: string) => t.replace(s, () => x), z = zdanie(s, gl); if (z !== null) return oprawa(z); if (gl > 5) return t;
    if (s.includes('\n')) return oprawa(s.split('\n').map((x) => calosc(x, gl + 1)).join('\n')); if (s.includes(' · ')) return oprawa(s.split(' · ').map((x) => calosc(x, gl + 1)).join(' · '));
    const zd = naZdania(s, gl); if (zd.length > 1) return oprawa(zd.map((x) => (x.en ?? calosc(x.pl, gl + 1)) + x.po).join(''));
    const kropka = /^(.*[^.!?…])([.!?…]+)$/su.exec(s); if (kropka) { const x = calosc(kropka[1], gl + 1); if (x !== kropka[1]) return oprawa(x + kropka[2]); }
    const inaczej = /^\p{Lu}/u.test(s) ? zdanie(zMalej(s), gl + 1) : zdanie(zWielkiej(s), gl + 1); if (inaczej !== null && inaczej !== zMalej(s) && inaczej !== zWielkiej(s)) return oprawa(/^\p{Lu}/u.test(s) ? zWielkiej(inaczej) : zMalej(inaczej));
    const l = Z_LICZBA.exec(s); if (l) { const x = slowo(l[1]); if (x !== null) return oprawa(x + l[2]); }
    const p = /^(\d[\d.,]*\s)(.+)$/su.exec(s); if (p) { const x = slowo(p[2]); if (x !== null) return oprawa(p[1] + x); }
    const e = /^(\p{Extended_Pictographic}\uFE0F?\s+)(.+)$/su.exec(s); if (e) { const x = slowo(e[2]) ?? calosc(e[2], gl + 1); return oprawa(e[1] + x); }
    const cz = s.split(LISTA); if (cz.length > 1) return oprawa(cz.map((x, i) => (i % 2 ? x : calosc(x, gl + 1))).join('')); return t;
  }
  return (t) => { const byl = pamiec.get(t); if (byl !== undefined) return byl; const w = calosc(t); if (pamiec.size > 3000) pamiec.clear(); pamiec.set(t, w); return w; };
}
