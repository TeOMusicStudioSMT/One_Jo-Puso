/**
 * 💰 ŁADOWNIA GRV, SKARB NA DNIE I MAPY SKARBÓW (Suweren 2026-12-27: „przewożony ładunek GRV nie znika, tylko dzieli się na dwie pule”).
 *
 * Czysty moduł: bez three.js, bez DOM-u, bez losowania i bez zegara. Liczby losowe i czas podaje ten, kto woła, więc Skarbiec i gra
 * policzą to samo. Każda funkcja oddaje nowy obiekt albo powód odmowy; nic nie zmienia w miejscu.
 *
 *   ładownia ──zatonięcie──▶ połowa: WRAK na dnie, do wyłowienia mini-grą
 *                        └─▶ połowa: PULA, czyli ukryte skarby, do których prowadzą mapy
 *   wrak ──wyławianie──▶ tyle procent, ile wyszło w mini-grze, wraca do kapitana, a reszta spływa do puli
 *
 * ⚠️ ZASADA ZACHOWANIA: suma GRV w ładowni, wrakach, skarbach i wypłatach jest stała (`sumaMorza`). Nic nie powstaje i nic nie znika.
 * ⚠️ To model liczb, a nie księga. Prawdziwe GRV ruszy dopiero, gdy Skarbiec w moście poprowadzi te konta (docs/LADOWNIA-GRV.md).
 */
export const POJEMNOSC = [50, 120, 250, 500], CZESC_PULI = 0.5, NAJMNIEJSZY_SKARB = 5, NAJWIEKSZY_SKARB = 250, KAWALKI = 3, ZASIEG_MORZA = 64, ZASIEG_KOPANIA = 16;
/** Skąd bierze się mapa i ile kawałków daje naraz. */
export const ZRODLA_MAP = { wrak: 1, loch: 1, widmo: 2, wyzwanie: 1, /** Wygrane wyzwanie za opłatą z ładowni. */ proba: 2 } as const;
export type ZrodloMapy = keyof typeof ZRODLA_MAP;
export const OPLATA_WYZWANIA = 10;
/** Opłata za wejście na morze: płynie na pokładzie i schodzi dopiero po udanej przeprawie. Pierwsze morze jest zawsze darmowe. */
export const OPLATA_MORZA: Record<number, number> = { 1: 0, 2: 20, 3: 60 };

export interface Ladownia { wersja: 1; grv: number; /** Najwięcej, ile uniesie kadłub (poziom modułu 0–3). */ pojemnosc: number }
export interface Punkt { morze: string; x: number; z: number }
export interface WrakSkarbu extends Punkt { id: string; statek: string; nazwa: string; grv: number; stan: 'na-dnie' | 'wylowiony'; odzyskane: number; od: string }
/** Miejsce skarbu zna tylko Skarbiec. Gra dostaje je dopiero z całą mapą (`widokMapy`). */
export interface Skarb extends Punkt { id: string; grv: number; stan: 'ukryty' | 'wykopany'; kawalki: number; od: string; zeStatku: string; znalazca?: string; /** Katedra, której użyczono mapy. Dopóki jest, u nas nikt tego skarbu nie znajdzie. */ dla?: string }
export interface Morze { wersja: 1; wraki: WrakSkarbu[]; skarby: Skarb[] }
export type Wynik<T> = { ok: true } & T | { ok: false; powod: string };

const nie = (powod: string): { ok: false; powod: string } => ({ ok: false, powod }), calkowita = (n: unknown): n is number => Number.isInteger(n) && (n as number) > 0;
export const pusteMorze = (): Morze => ({ wersja: 1, wraki: [], skarby: [] });
export const pustaLadownia = (poziomKadluba: number): Ladownia => ({ wersja: 1, grv: 0, pojemnosc: POJEMNOSC[Math.max(0, Math.min(3, Math.floor(poziomKadluba) || 0))] });

export function zaladuj(l: Ladownia, ile: number): Wynik<{ ladownia: Ladownia }> {
  if (!calkowita(ile)) return nie('Ładuje się całe GRV, co najmniej 1.'); if (l.grv + ile > l.pojemnosc) return nie(`Ładownia mieści ${l.pojemnosc} GRV. Wolne: ${l.pojemnosc - l.grv}.`); return { ok: true, ladownia: { ...l, grv: l.grv + ile } };
}
export function wyladuj(l: Ladownia, ile: number): Wynik<{ ladownia: Ladownia }> { if (!calkowita(ile)) return nie('Wyładowuje się całe GRV, co najmniej 1.'); if (ile > l.grv) return nie(`W ładowni jest ${l.grv} GRV.`); return { ok: true, ladownia: { ...l, grv: l.grv - ile } }; }
/** Czy z tym ładunkiem wolno ruszyć na morze o tym numerze. */
export function wstep(l: Ladownia, nr: number): Wynik<{ oplata: number }> { const oplata = OPLATA_MORZA[nr] ?? OPLATA_MORZA[3]; return l.grv >= oplata ? { ok: true, oplata } : nie(`Na to morze potrzeba ${oplata} GRV w ładowni. Masz ${l.grv}.`); }

/** Opłata schodzi z ładowni po udanej przeprawie i zasila pulę: ktoś kiedyś wyłowi ją jako skarb na tym morzu. */
export function oplac(l: Ladownia, m: Morze, nr: number, o: { id: string; od: string; miejsce: (i: number) => Punkt }): Wynik<{ ladownia: Ladownia; morze: Morze; oplata: number }> { const w = wstep(l, nr); return w.ok ? { ok: true, oplata: w.oplata, ladownia: { ...l, grv: l.grv - w.oplata }, morze: doPuli(m, w.oplata, { ...o, zeStatku: 'Opłata za Wrota' }) } : w; }

/** Wyzwanie na arenie: stała opłata z ładowni, też do puli. */
export function oplacWyzwanie(l: Ladownia, m: Morze, o: { id: string; od: string; miejsce: (i: number) => Punkt }): Wynik<{ ladownia: Ladownia; morze: Morze; oplata: number }> { return l.grv < OPLATA_WYZWANIA ? nie(`Wyzwanie kosztuje ${OPLATA_WYZWANIA} GRV z ładowni. Masz ${l.grv}.`) : { ok: true, oplata: OPLATA_WYZWANIA, ladownia: { ...l, grv: l.grv - OPLATA_WYZWANIA }, morze: doPuli(m, OPLATA_WYZWANIA, { ...o, zeStatku: 'Stawka z areny' }) }; }

/** Kwota spływająca do puli dzieli się na skarby. Resztka mniejsza niż najmniejszy skarb dolicza się do ostatniego. */
export function podzielNaSkarby(kwota: number): number[] { const l: number[] = []; let r = kwota; while (r > NAJWIEKSZY_SKARB + NAJMNIEJSZY_SKARB) { l.push(NAJWIEKSZY_SKARB); r -= NAJWIEKSZY_SKARB; } if (r > 0) l.push(r); return l; }
/** `miejsce(i)` daje punkt na wodzie dla i-tego skarbu; losuje je Skarbiec, nie gra. */
function doPuli(m: Morze, kwota: number, o: { id: string; zeStatku: string; od: string; miejsce: (i: number) => Punkt }): Morze {
  if (kwota <= 0) return m; const drobne = kwota < NAJMNIEJSZY_SKARB ? m.skarby.findIndex((s) => s.stan === 'ukryty' && !s.dla) : -1;
  if (drobne >= 0) return { ...m, skarby: m.skarby.map((s, i) => (i === drobne ? { ...s, grv: s.grv + kwota } : s)) };
  return { ...m, skarby: [...m.skarby, ...podzielNaSkarby(kwota).map((grv, i): Skarb => ({ ...o.miejsce(i), id: `skarb-${o.id}-${i}`, grv, stan: 'ukryty', kawalki: 0, od: o.od, zeStatku: o.zeStatku }))] };
}

/** 🌊 Statek idzie na dno. Nieparzyste GRV trafia do puli, więc wrak nigdy nie ma więcej niż połowę. */
export function zatop(l: Ladownia, m: Morze, o: { id: string; statek: string; nazwa: string; gdzie: Punkt; kiedy: string; miejsce: (i: number) => Punkt }): { ladownia: Ladownia; morze: Morze; wrak: number; pula: number } {
  const wrak = Math.floor(l.grv * (1 - CZESC_PULI)), pula = l.grv - wrak; if (!l.grv || m.wraki.some((w) => w.id === `wrak-${o.id}`)) return { ladownia: { ...l, grv: 0 }, morze: m, wrak: 0, pula: 0 };
  const z = wrak ? { ...m, wraki: [...m.wraki, { ...o.gdzie, id: `wrak-${o.id}`, statek: o.statek, nazwa: o.nazwa, grv: wrak, stan: 'na-dnie' as const, odzyskane: 0, od: o.kiedy }] } : m;
  return { ladownia: { ...l, grv: 0 }, morze: doPuli(z, pula, { id: o.id, zeStatku: o.nazwa, od: o.kiedy, miejsce: o.miejsce }), wrak, pula };
}
/** 🪝 Koniec wyławiania. `czesc` 0–1 to wynik mini-gry. Wrak wyławia się raz: czego hak nie złapał, to prąd niesie do puli. */
export function wylow(m: Morze, id: string, czesc: number, o: { kiedy: string; miejsce: (i: number) => Punkt }): Wynik<{ morze: Morze; odzyskane: number; doPuli: number }> {
  const w = m.wraki.find((x) => x.id === id); if (!w) return nie('Tego wraku nie ma na dnie.'); if (w.stan !== 'na-dnie') return nie('Ten wrak jest już pusty.'); if (!(czesc >= 0 && czesc <= 1)) return nie('Wynik wyławiania jest spoza skali.');
  const odzyskane = Math.floor(w.grv * czesc), reszta = w.grv - odzyskane; return { ok: true, odzyskane, doPuli: reszta, morze: doPuli({ ...m, wraki: m.wraki.map((x) => (x.id === id ? { ...x, stan: 'wylowiony', odzyskane } : x)) }, reszta, { id: `${id.slice(5)}r`, zeStatku: w.nazwa, od: o.kiedy, miejsce: o.miejsce }) };
}

/** 🗺️ Zdobycz z wraku, lochu, widma albo wyzwania. `los` 0–1 wybiera skarb; zaczęta mapa ma pierwszeństwo, żeby dało się ją skończyć. */
export function znajdzKawalek(m: Morze, zrodlo: ZrodloMapy, los: number): Wynik<{ morze: Morze; skarb: string; kawalki: number }> {
  const l = m.skarby.filter((s) => s.stan === 'ukryty' && !s.dla && s.kawalki < KAWALKI), zaczete = l.filter((s) => s.kawalki), z = zaczete.length ? zaczete : l; if (!z.length) return nie('W puli nie ma teraz skarbu bez mapy.');
  const s = z[Math.min(z.length - 1, Math.floor(Math.max(0, los) * z.length))], kawalki = Math.min(KAWALKI, s.kawalki + ZRODLA_MAP[zrodlo]); return { ok: true, skarb: s.id, kawalki, morze: { ...m, skarby: m.skarby.map((x) => (x.id === s.id ? { ...x, kawalki } : x)) } };
}
/** Co gracz widzi: niepełna mapa zdradza tylko morze, dwa kawałki szeroki krąg, a cała mapa dokładne miejsce. Kwota zostaje tajemnicą. */
export function widokMapy(s: Skarb): { id: string; morze: string; kawalki: number; z: number; krag: { x: number; z: number; promien: number } | null } {
  const promien = s.kawalki >= KAWALKI ? 2 : 22, siatka = (n: number) => (s.kawalki >= KAWALKI ? n : Math.round(n / 16) * 16); return { id: s.id, morze: s.morze, kawalki: s.kawalki, z: KAWALKI, krag: s.kawalki >= 2 ? { x: siatka(s.x), z: siatka(s.z), promien } : null };
}
/** ⛏️ Wydobycie: cała mapa i statek nad skarbem. */
export function wykop(m: Morze, id: string, o: { gdzie: Punkt; znalazca: string }): Wynik<{ morze: Morze; grv: number }> {
  const s = m.skarby.find((x) => x.id === id); if (!s || s.stan !== 'ukryty') return nie('Tego skarbu już tu nie ma.'); if (s.kawalki < KAWALKI) return nie(`Mapa ma ${s.kawalki} z ${KAWALKI} kawałków.`); if (o.gdzie.morze !== s.morze || Math.hypot(o.gdzie.x - s.x, o.gdzie.z - s.z) > ZASIEG_KOPANIA) return nie('Skarb leży gdzie indziej.');
  return { ok: true, grv: s.grv, morze: { ...m, skarby: m.skarby.map((x) => (x.id === id ? { ...x, stan: 'wykopany', znalazca: o.znalazca } : x)) } };
}
/** Ile GRV leży teraz na morzu: we wrakach i w puli. */
export const sumaMorza = (m: Morze): number => m.wraki.reduce((s, w) => s + (w.stan === 'na-dnie' ? w.grv : 0), 0) + m.skarby.reduce((s, x) => s + (x.stan === 'ukryty' ? x.grv : 0), 0);
