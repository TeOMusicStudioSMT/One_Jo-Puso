/**
 * 🌍 Język gry na ekranie. Polski to oryginał, angielski jest wbudowany i działa bez mostu, modelu i sieci.
 *
 * Kolejność wyboru: `?jezyk=` albo `#jezyk=` w adresie → ostatni wybór (`otakos_tl_jezyk`, ten sam klucz co w całej Katedrze) → język
 * przeglądarki: polska dostaje polski, każda inna angielski. Hub Katedry może język zmienić wiadomością, jak każdej apce w Pierścieniu.
 * Podmieniamy tylko tekst istniejących węzłów i cztery atrybuty, zanim przeglądarka narysuje klatkę, więc polski nie mignie.
 * Inne języki (np. niemiecki) tłumaczy jak dotąd most Katedry: wtedy zdejmujemy z <body> znak `data-bez-tlumaczenia`.
 */
import en from './en.json';
import { utworzTlumacza } from './slownik.ts';

/** Karty z paczek niosą swój angielski same (`en: { name, opis }`), żeby nowa paczka nie musiała ruszać słownika gry. */
type ZeSlowami = { cards?: { name: string; opis?: string; en?: { name: string; opis: string } }[] };
const zPaczek = Object.fromEntries(Object.values(import.meta.glob<ZeSlowami>('../dane/pakiet-*.json', { eager: true, import: 'default' })).flatMap((p) => (p.cards ?? []).flatMap((k) => (k.en ? [[k.name, k.en.name], [k.opis ?? '', k.en.opis]] : []))).filter(([pl]) => pl));

const KLUCZ = 'otakos_tl_jezyk', ATRYBUTY = ['title', 'aria-label', 'placeholder', 'alt'], POMIN = 'script,style,textarea,input,code,pre,canvas,svg', tl = utworzTlumacza({ ...zPaczek, ...en });
const kod = (x: unknown): string | null => (typeof x === 'string' && /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(x.trim()) ? x.trim() : null);
function wybierz(): string { const q = kod(new URLSearchParams(location.search).get('jezyk')) ?? kod(new URLSearchParams(location.hash.slice(1)).get('jezyk')); if (q) return q; try { const z = kod(localStorage.getItem(KLUCZ)); if (z) return z; } catch { /* prywatne okno */ } return /^pl\b/i.test(navigator.language || 'pl') ? 'pl' : 'en'; }
let teraz = wybierz(); const oryg = new WeakMap<Text, { pl: string; dal: string }>(), atryb = new WeakMap<Element, Record<string, { pl: string; dal: string }>>(), sluchacze = new Set<() => void>();
export const jezyk = (): string => teraz;
/** Do dat i liczb. */
export const LOKALNY = (): string => (teraz === 'pl' ? 'pl-PL' : teraz === 'en' ? 'en-GB' : teraz);
const naEkran = (pl: string) => (teraz === 'en' ? tl(pl) : pl);

function tekst(n: Text) { const jest = n.nodeValue ?? ''; let o = oryg.get(n); if (!o || jest !== o.dal) { if (!/\p{L}/u.test(jest) || n.parentElement?.closest(POMIN)) return; o = { pl: jest, dal: jest }; oryg.set(n, o); } const w = naEkran(o.pl); if (w !== jest) { o.dal = w; n.nodeValue = w; } }
function atrybuty(e: Element) { const o = atryb.get(e) ?? {}; for (const a of ATRYBUTY) { const jest = e.getAttribute(a); if (!jest) continue; if (!o[a] || jest !== o[a].dal) o[a] = { pl: jest, dal: jest }; const w = naEkran(o[a].pl); if (w !== jest) { o[a].dal = w; e.setAttribute(a, w); } } atryb.set(e, o); }
function przejrzyj(k: Node) { if (k.nodeType === 3) { tekst(k as Text); return; } if (k.nodeType !== 1) return; const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT); for (let n = w.nextNode(); n; n = w.nextNode()) tekst(n as Text); atrybuty(k as Element); (k as Element).querySelectorAll('[title],[aria-label],[placeholder],[alt]').forEach(atrybuty); }

/** Tekst tak, jak napisała go gra. Kto czyta własny ekran (Towarzysz AI), nie może zależeć od języka gracza. */
export function poPolsku(e: Element | null | undefined): string { if (!e) return ''; let s = ''; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n = w.nextNode() as Text | null; n; n = w.nextNode() as Text | null) { const o = oryg.get(n); s += o && o.dal === n.nodeValue ? o.pl : n.nodeValue ?? ''; } return s; }
export function tytulPoPolsku(e: Element): string { const o = atryb.get(e)?.title, t = e.getAttribute('title') ?? ''; return o && o.dal === t ? o.pl : t; }

function ustaw() {
  document.documentElement.lang = teraz; const nasz = teraz === 'pl' || teraz === 'en'; document.body.toggleAttribute('data-bez-tlumaczenia', nasz); przejrzyj(document.body);
  if (!nasz) { const m = (window as unknown as { __otakosTlumacz?: { ustawJezyk(j: string): Promise<void> } }).__otakosTlumacz; void m?.ustawJezyk('pl').then(() => m.ustawJezyk(teraz)); } for (const f of sluchacze) f();
}
export function zmienJezyk(j: string) { const k = kod(j); if (!k) return; try { localStorage.setItem(KLUCZ, k); } catch { /* bez pamięci */ } if (k !== teraz) { teraz = k; ustaw(); } }
export const poZmianieJezyka = (f: () => void): void => { sluchacze.add(f); };

new MutationObserver((zm) => { if (teraz === 'pl') return; for (const z of zm) { if (z.type === 'characterData') tekst(z.target as Text); else if (z.type === 'attributes') atrybuty(z.target as Element); else z.addedNodes.forEach(przejrzyj); } }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRYBUTY });
addEventListener('message', (e) => { const d = e.data as { typ?: string; jezyk?: string } | null; if (d?.typ !== 'otakos-jezyk' || window.parent === window || e.source !== window.parent) return; let h = ''; try { h = new URL(e.origin).hostname; } catch { return; } if (e.origin === location.origin || ['localhost', '127.0.0.1', '[::1]'].includes(h)) zmienJezyk(d.jezyk ?? ''); });
if (window.parent !== window) window.parent.postMessage({ typ: 'otakos-jezyk?' }, '*');
ustaw();
