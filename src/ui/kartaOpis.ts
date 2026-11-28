/**
 * 🏷️ Co na karcie jest NAPISANE — bez DOM-u i bez CSS-u.
 *
 * ⚠️ Osobno od `CardComponent.ts`, bo ten wciąga swój arkusz stylów, a arkusza node nie wczyta.
 * Tu są czyste funkcje, więc `npm test` sprawdza nazwy rzadkości i dymek karty, zamiast zostawiać
 * je na „widziałem na ekranie". To ta sama zasada, co w całej grze: zasady osobno od pikseli.
 *
 * ⚠️ NAZWY RZADKOŚCI RADY BIERZEMY Z `pakiet.ts`. Druga lista „Materiał / Aether / HArCNe / 0.00G”
 * po stronie UI rozjechałaby się z paczkami przy pierwszej zmianie — a gracz czyta UI, nie kod.
 */
import type { Karta, Rodzaj, Rzadkosc } from '../karty/model.ts';
import { ODBICIA, EFEKTY } from '../karty/pakiet.ts';

export const ZNAKI_ZYWIOLU: Record<string, string> = {
  woda: '💧', ogien: '🔥', powietrze: '🌬️', ziemia: '⛰️', cisza: '🤫',
};

export const ZNAKI_RODZAJU: Record<Rodzaj, string> = {
  postac: '🧑', ekwipunek: '🎒', statek: '⛵', budynek: '🏛️', skarb: '💎', mapa: '🗺️', owoc: '🍈',
};

/** Polskie nazwy rzadkości. Nazwa Rady („Aether”, „HArCNe”, „0.00G”) dochodzi z `ODBICIA`. */
export const NAZWY_RZADKOSCI: Record<Rzadkosc, string> = {
  zwykla: 'Zwykła', szlachetna: 'Szlachetna', neonowa: 'Neonowa', suwerenna: 'Suwerenna',
};

/** „Neonowa · HArCNe” — jedna linijka, która mówi i po naszemu, i po Radzie. */
export function etykietaRzadkosci(r: Rzadkosc): string {
  const nasza = NAZWY_RZADKOSCI[r] ?? r;
  const rady = ODBICIA[r]?.nazwa;
  return rady && rady !== nasza ? `${nasza} · ${rady}` : nasza;
}

export const znakZywiolu = (k: Karta): string => ZNAKI_ZYWIOLU[k.przyStole?.zywiol ?? ''] ?? '·';
export const znakRodzaju = (k: Karta): string => ZNAKI_RODZAJU[k.rodzaj] ?? '🃏';

/** Pełny opis do dymka: to, co na karcie się nie zmieściło. */
export function tytulKarty(k: Karta): string {
  const e = k.efekt ? EFEKTY[k.efekt] : null;
  return [
    k.nazwa,
    `${etykietaRzadkosci(k.rzadkosc)} · ${k.rodzaj}`,
    k.przyStole ? `przy stole: siła ${k.przyStole.sila}${k.przyStole.zywiol ? `, żywioł ${k.przyStole.zywiol}` : ''}` : 'nie gra przy stole',
    k.opis,
    // ⚠️ Efekt spoza rejestru mówi o tym WPROST. Pusty dymek wyglądałby jak karta bez efektu.
    k.efekt ? (e ? `✨ ${e.opis}${e.dziala ? '' : ' (gra jeszcze tego nie wykonuje)'}` : `✨ ${k.efekt} — kod spoza rejestru`) : '',
  ].filter(Boolean).join('\n');
}

/** Co wpisać na pasku efektu karty — albo nic, gdy karta efektu nie nosi. */
export function opisEfektu(k: Karta): string | null {
  if (!k.efekt) return null;
  const e = EFEKTY[k.efekt];
  return `✨ ${e ? e.opis : k.efekt}`;
}
