/** ✒️ Znaki gry rysowane jedną kreską (SVG w kodzie). Emoji wygląda inaczej na każdym systemie, a żywioł na karcie ma być zawsze ten sam. */
const S = (d: string, w = 1.7) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
export const IKONY = {
  woda: S('<path d="M12 3c3.6 4.6 6 7.6 6 11a6 6 0 0 1-12 0c0-3.400 2.400-6.400 6-11z"/><path d="M9 14.500c.2 1.700 1.300 2.700 3 2.900"/>'),
  ogien: S('<path d="M12 3c.8 3.600 5.600 5.500 5.600 11.200A5.600 5.600 0 0 1 12 20.500a5.600 5.600 0 0 1-5.600-6.100c0-2.300 1.200-3.700 2.300-5 .3 1.500 1 2.300 1.900 2.600C10.200 8.800 10.600 5.800 12 3z"/>'),
  powietrze: S('<path d="M3 9h10.500a2.700 2.700 0 1 0-2.600-3.500M3 13h15a2.700 2.700 0 1 1-2.600 3.500M3 17h7.500a2 2 0 1 1-1.900 2.600"/>'),
  ziemia: S('<path d="M2.500 19 9 7l4 7 2.500-4 6 9z"/><path d="m7.300 10.200 1.900 1.500 1.700-1.300"/>'),
  cisza: S('<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500a4.500 4.500 0 1 0 4.500 4.500A3 3 0 0 1 12 9"/>'),
  dublony: S('<ellipse cx="12" cy="7" rx="7" ry="3.200"/><path d="M5 7v5c0 1.800 3.100 3.200 7 3.200s7-1.400 7-3.200V7M5 12v5c0 1.800 3.100 3.200 7 3.200s7-1.400 7-3.200v-5"/>'),
  swiatlo: S('<circle cx="12" cy="12" r="3.600"/><path d="M12 3v2.600M12 18.400V21M3 12h2.600M18.400 12H21M5.600 5.600l1.900 1.900M16.500 16.500l1.900 1.900M5.600 18.400l1.900-1.900M16.500 7.500l1.900-1.900"/>'),
  wyspa: S('<path d="M3 18c2-2.600 5-4 9-4s7 1.400 9 4zM12 14c-.2-3 .3-5.400 1.300-7.400M13.300 6.600C11 4.700 8.400 4.900 6.800 6.800c2.400-.6 4.500-.5 6.500-.2zM13.300 6.600c2.700-1.500 5-1 6.400 1.200-2.300-1-4.300-1.200-6.400-1.200z"/>'),
  zaloga: S('<path d="M6 21V3.500M6 4.500c4-2 7 2 12 0v8.500c-5 2-8-2-12 0"/>'),
  predkosc: S('<path d="M4 18h16l-2.500 3h-11zM11 15.500V3c-3.500 3.500-5 7.500-5 12.500zM13.500 15.500V6c3 2.800 4.300 5.800 4.500 9.500z"/>'),
  zlamane: S('<path d="M13 3 6 13h5l-1 8 7.500-11h-5z"/>'),
  mapa: S('<path d="m3 6 6-2.500 6 2.500 6-2.500v14.500L15 20.500 9 18l-6 2.500zM9 3.500V18M15 6v14.500"/>'),
  tunel: S('<path d="M12 12a2 2 0 1 0 2 2c0-3-6-3-6 1 0 5 9 5 9-2 0-7-12-7-12 2"/>'),
  owoc: S('<path d="M12 8c-2-2-7-1.400-7 4 0 4.500 3.500 8.500 7 8.500s7-4 7-8.500c0-5.400-5-6-7-4zM12 8c0-2 .8-3.700 3-4.500"/><path d="M9 13a3 3 0 0 0 5.500 1.500A2 2 0 0 0 11.500 13"/>'),
  karty: S('<rect x="8.500" y="4" width="10" height="14.500" rx="1.600" transform="rotate(9 13.500 11)"/><path d="M7 6.800 4.800 7.500a1.500 1.500 0 0 0-1 1.900l3 9.300a1.500 1.500 0 0 0 1.900 1l1.500-.5"/>'),
  plecak: S('<path d="M6 10a6 6 0 0 1 12 0v9a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 6 19zM9 4.500V3h6v1.500M9 14h6M9 14v3h6v-3"/>'),
  kosc: S('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" stroke-width="2.600"/>'),
  kotwica: S('<circle cx="12" cy="5" r="2.200"/><path d="M12 7.200V21M8 10.500h8M4 14c.5 4.500 4 7 8 7s7.500-2.500 8-7M4 14l-1.500 2.500M4 14l2.500 1.500M20 14l1.500 2.500M20 14l-2.500 1.500"/>'),
  sztorm: S('<path d="M4 6h16M6 10h13M9 14h8M11 18h4M12 21.500h1.500"/>', 2),
  targ: S('<path d="M4 10v10.500h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM10 20.500V15h4v5.500"/>'),
  spotkanie: S('<circle cx="8" cy="8" r="3"/><circle cx="16.500" cy="9" r="2.600"/><path d="M2.500 19.500c.4-4 2.500-6 5.500-6s5 2 5.500 6M14.500 14c3.500-.8 6.300 1.200 7 5"/>'),
  zapis: S('<path d="M5 4h11l3.500 3.500V20H5zM8 4v5h7V4M8 20v-6.500h8.500V20"/>'),
  nuta: S('<path d="M9 18V5l10-2v13"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>'),
  bezNuty: S('<path d="M9 18V9M9 5.500 19 3v13M4 3l17 18"/><circle cx="6.500" cy="18" r="2.500"/>'),
  dalej: S('<path d="M5 5.500v13l9-6.500zM18.500 5.500v13"/>'),
  zamow: S('<path d="M8 17V5l7-1.500v6M18 14v7M14.500 17.500h7"/><circle cx="5.500" cy="17" r="2.500"/>'),
  towarzysz: S('<circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/><circle cx="12" cy="12" r="8.500"/>'),
  loch: S('<path d="M4 21V11a8 8 0 0 1 16 0v10M2.500 21h19M8.500 21v-9.500a3.500 3.500 0 0 1 7 0V21M12 8.500V21M8.500 15h7"/>'),
  baza: S('<path d="M7 21V3M7 4c4-1.800 6.500 1.800 11 0v7.500c-4.500 1.800-7-1.800-11 0M3.500 21h17"/>'),
  gwiazda: S('<path d="m12 3.200 2.600 5.700 6.200.700-4.600 4.200 1.300 6.100-5.500-3.100-5.500 3.100 1.300-6.100-4.600-4.200 6.200-.700z"/>'),
  okret: S('<path d="M3 16.500h18c-1 2.800-2.600 4.500-5 4.500H8c-2.400 0-4-1.700-5-4.500zM9 16.500V4M15 16.500V6M5.500 13c1-3 2-5.500 3.500-8M9.500 6c1.800 2 2.500 4.500 2.500 7.500H9M15.500 8c1.800 1.600 2.700 3.500 3 5.500h-3"/>'),
  widmo: S('<path d="M5 20.500V11a7 7 0 0 1 14 0v9.500l-2.300-1.800-2.400 1.800-2.300-1.800-2.300 1.800-2.400-1.800zM9.500 11h.01M14.500 11h.01"/>', 1.9),
  wrak: S('<path d="m3 13 8 7.500 9.500-5.500M3 13l3.500 7.500h4.500M10 12 15.500 3M15.500 3l4 4.500-7 1M2 21.500h20"/>'),
  naprawa: S('<path d="M14.500 6.500a4 4 0 0 1 5-3.200l-2.600 2.800 1 1.900 2 .800 1.200-1.200a4 4 0 0 1-5.600 4.300L8 19.500a2 2 0 0 1-3-3l7.700-7.300a4 4 0 0 1 1.800-2.700z"/>'),
  kula: S('<circle cx="12" cy="13" r="7"/><path d="M9 10.500a4 4 0 0 1 3-1.500M16.500 7l2-2M19 3.500v.01M21 6v.01"/>'),
  lancuch: S('<circle cx="5.500" cy="17" r="3.200"/><circle cx="18.500" cy="7" r="3.200"/><path d="m8.500 14.500 1.500-1.200M11.500 12.200l1.500-1.200M14.500 10l1.200-.900"/>'),
  dalejStatek: S('<path d="M2.500 16h14l-2 4h-9zM9 16V5l5 8H9M17 10h5M19.500 7.500 22 10l-2.500 2.500"/>'),
  wsteczStatek: S('<path d="M7.500 16h14l-3 4h-9zM14 16V5l5 8h-5M7 10H2M4.500 7.500 2 10l2.500 2.500"/>'),
  ryba: S('<path d="M3 12c3.500-5 9.500-6.500 14-1.500L21.500 7v10L17 13.500c-4.500 5-10.500 3.500-14-1.500z"/><path d="M7.500 11h.01" stroke-width="2.400"/><path d="M12 9.500c1 1.600 1 3.400 0 5"/>'),
  hak: S('<path d="M12 2.500v9M12 11.500c0 6-8 6-8 .5M4 12l-1.500 2.500M4 12l2.500 1.500M12 11.500c0 6 8 6 8 .5M20 12l1.500 2.500M20 12l-2.500 1.500M12 16v5.500"/>'),
  arena: S('<path d="M12 2.500 14 7l4.800.500-3.600 3.200 1 4.700L12 13l-4.200 2.400 1-4.700L5.200 7.500 10 7zM4 21h16M7 18h10"/>'),
  bosman: S('<circle cx="12" cy="6" r="3"/><path d="M6 21c0-6 2-10 6-10s6 4 6 10M5 15c5 3 9-2 14 1"/>'),
  kucharz: S('<path d="M5 11h14l-1.500 8.500h-11zM3 11h18M8.500 8c0-2 1.500-1.500 1.500-3.500M13 8c0-2 1.500-1.500 1.500-3.500"/>'),
  oko: S('<path d="m3 15 12-7 2.500 4.300-12 7zM15 8l3.500-2 3.500 6-4.500 2.300M9 17l-1.500 4.500M11 16l3 5.500"/>'),
  kapitan: S('<path d="M3 14c2-6 5-8.500 9-8.500s7 2.500 9 8.500c-5-2-13-2-18 0zM6 16.500c3-1 9-1 12 0M12 8v3M10.500 9.500h3"/>'),
  kroki: S('<path d="M8 3.500c2 0 2.800 2 2.400 4.500-.3 1.800-.4 3-2.400 3s-2.700-1.200-2.900-3C4.700 5.500 6 3.500 8 3.500zM5.800 13.500h4.200M16 10.500c-2 0-2.800 2-2.400 4.500.3 1.800.400 3 2.400 3s2.700-1.200 2.900-3c.4-2.500-.9-4.500-2.900-4.500zM14 20.500h4.200"/>'),
  drewno: S('<path d="M4 15.500 15.500 4l4.500 4.500L8.500 20zM8 11.500l4.500 4.500M12 7.500l4.500 4.500"/><path d="M15.500 4c2-.5 5 2.500 4.500 4.500"/>'),
  plotno: S('<path d="M6.500 2v20M6.500 3.500h12c-2.500 4-2.500 9 0 13.500h-12M10 3.500c-1.500 4-1.500 9 0 13.500M8.500 10.200h8.300"/>'),
  zelazo: S('<path d="M3 18.500 6 11h12l3 7.500zM8 11l1.500-4.500h5L16 11"/>'),
  krysztal: S('<path d="M12 2.500 17.500 9 12 21.500 6.500 9zM6.500 9h11M12 2.500 9.500 9 12 21.500 14.500 9z"/>'),
  wrota: S('<path d="M4 21 5.500 6 8 3l1.500 18M20 21 18.500 8 16 5l-1.500 16"/><path d="M12 19c-1.500-1-1.500-3 0-4s1.500-3 0-4"/>'),
  przystan: S('<path d="M3 13h13M5 13v8M10 13v8M15 13v8M2 21c2-1.500 4 1 6 0s4 1 6 0 4 1 8 0M19 13V4l-4 3 4 2"/>'),
  warsztat: S('<path d="M3 11 12 4l9 7M5 10v10h14V10M9 20v-6h6v6"/>'),
  wieza: S('<path d="M8 21 9 9h6l1 12zM7.500 9h9V5.500h-2V7h-1.500V5.500h-2V7H9.500V5.500h-2zM12 13v3"/>'),
  skarbiec: S('<path d="M4 8.500h16V20H4zM4 8.500 6 4h12l2 4.500M4 13h16"/><circle cx="12" cy="13" r="2"/>'),
  // ── postacie rodzajów: ilustracja karty bez obrazu ──
  postac: S('<circle cx="12" cy="8" r="4"/><path d="M4.500 21c.6-4.600 3.500-7 7.500-7s6.900 2.400 7.500 7"/>', 1.1),
  ekwipunek: S('<circle cx="12" cy="13" r="8"/><path d="M10.500 5V3h3v2M15.500 9.500 13.500 14.500 8.500 16.500 10.500 11.500zM12 5.800v1M12 19.200v1M4.800 13h1M18.200 13h1"/>', 1.1),
  statek: S('<path d="M3 16.500h18c-1 2.800-2.600 4.500-5 4.500H8c-2.400 0-4-1.700-5-4.500zM12 16.500V2.500M12 4c4 1.500 6 5 6.300 10H12M12 6.500C9.300 8 7.500 10.500 7 14h5"/>', 1.1),
  budynek: S('<path d="M8.500 21 10 9h4l1.500 12M6 21h12M9 9V5.500h6V9M12 5.500V3M10.500 3h3M9.400 14h5.200M4 6l2.500 1M20 6l-2.500 1"/>', 1.1),
  skarb: S('<path d="M3.500 11h17v8.500h-17zM3.500 11V9.500a5 5 0 0 1 5-5h7a5 5 0 0 1 5 5V11M10 11v3h4v-3M7 4.900V19.500M17 4.900V19.500"/>', 1.1),
  mapaDuza: S('<path d="m3 6 6-2.500 6 2.500 6-2.500v14.500L15 20.500 9 18l-6 2.500zM9 3.500V18M15 6v14.500M5 13l2 2M7 13l-2 2M11 9.500c1.500 0 1.500 3 3 3s1-3 4-3.500" />', 1.1),
  owocDuzy: S('<path d="M12 8c-2-2-7-1.400-7 4 0 4.500 3.500 8.500 7 8.500s7-4 7-8.500c0-5.400-5-6-7-4zM12 8c0-2 .8-3.700 3-4.500M9 13a3 3 0 0 0 5.500 1.500A2 2 0 0 0 11.500 13M7.500 16.500c1.500 1.600 4 2 6 .8"/>', 1.1),
} as const;
export type Ikona = keyof typeof IKONY;
/** Rysuje znak w nowym `<span>`. Treść pochodzi TYLKO z tej tablicy, nigdy z karty. */
export function ikona(n: Ikona, klasa = 'ik'): HTMLSpanElement { const s = document.createElement('span'); s.className = klasa; s.innerHTML = IKONY[n]; return s; }
export const IKONA_RODZAJU: Record<string, Ikona> = { postac: 'postac', ekwipunek: 'ekwipunek', statek: 'statek', budynek: 'budynek', skarb: 'skarb', mapa: 'mapaDuza', owoc: 'owocDuzy' };
export const NAZWA_ZYWIOLU: Record<string, string> = { woda: 'woda', ogien: 'ogień', powietrze: 'powietrze', ziemia: 'ziemia', cisza: 'cisza' };

/** Tekst z rejestrów i danych nosi emoji na początku słów; na pulpicie zastępują je własne znaki, więc emoji zdejmujemy. */
export const bezEmoji = (t: string): string => t.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/gu, '').replace(/\s{2,}/g, ' ').trim();
/** 🎲 Kostka z oczkami (1–6). */
export function kostka(n: number): HTMLSpanElement { const s = document.createElement('span'); s.className = 'kostka'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', String(n)); const p: Record<number, number[]> = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }; for (let i = 0; i < 9; i++) { const o = document.createElement('i'); if (p[n]?.includes(i)) o.className = 'oczko'; s.appendChild(o); } return s; }
