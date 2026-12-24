/**
 * 📻 Radio Latarni: muzyka idzie za tym, co się dzieje (rejs, stół, wyspa), a po powrocie na morze utwór gra dalej od miejsca,
 * w którym ucichł. M wycisza, N przeskakuje. Listę dosypuje stado (`services/RadioGier.js` w moście), jeden utwór dziennie.
 *
 * ⚠️ Przeglądarka nie zagra bez gestu, więc radio rusza dopiero przy „Wypływam”. Brak listy = cisza bez błędu na ekranie.
 */
import { ikona } from '../ui/ikony.ts';
import { czytajListe, kolejka, type Nastroj, type Utwor } from './lista.ts';

const K_CISZA = 'one-jo-puso:cisza', K_ZNANE = 'one-jo-puso:slyszane', GLOSNO = 0.42;
const U_SIEBIE = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && !new URLSearchParams(location.search).has('gosc');
const czytaj = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const pisz = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* prywatne okno: radio gra, tylko nie pamięta */ } };

export interface Radio { start(): void; nastroj(n: Nastroj): void; teraz(): Utwor | null; przelacz(): void; nastepny(): void; element: HTMLElement }

export function utworzRadio(powiedz: (t: string) => void): Radio {
  let lista: Utwor[] = [], ruszylo = false, cicho = czytaj(K_CISZA) === '1', chce: Nastroj = 'rejs', gra: { u: Utwor; a: HTMLAudioElement } | null = null;
  const znane = new Set<string>((czytaj(K_ZNANE) ?? '').split(',').filter(Boolean)), kolejki = new Map<Nastroj, Utwor[]>(), miejsca = new Map<Nastroj, { u: Utwor; t: number }>();
  const wczytana = fetch('muzyka/lista.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => { lista = czytajListe(j); rysuj(); }).catch(() => {});

  const e = document.createElement('div'); e.id = 'radio'; e.hidden = true; document.body.appendChild(e);
  const przycisk = (znak: 'nuta' | 'bezNuty' | 'dalej' | 'zamow', opis: string, f: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.title = opis; b.setAttribute('aria-label', opis); b.append(ikona(znak)); b.addEventListener('click', (ev) => { ev.stopPropagation(); f(); b.blur(); }); return b; };
  function rysuj() {
    e.hidden = !lista.length; const t = document.createElement('p'), n = document.createElement('b'), s = document.createElement('small');
    n.textContent = cicho ? 'Radio milczy' : gra?.u.tytul ?? 'Radio Latarni'; const nowy = gra?.u.data && gra.u.data === new Date().toISOString().slice(0, 10);
    s.textContent = cicho ? 'M włącza muzykę' : gra ? (gra.u.autor ? `${nowy ? 'Dzisiejszy utwór. ' : ''}Zagrało stado: ${gra.u.autor}` : `Album ${gra.u.album ?? 'Katedry'}`) : `${lista.length} utworów`; t.append(n, s);
    e.replaceChildren(przycisk(cicho ? 'bezNuty' : 'nuta', cicho ? 'Włącz muzykę (M)' : 'Wycisz (M)', przelacz), t, przycisk('dalej', 'Następny utwór (N)', nastepny), ...(U_SIEBIE && mozeZamowic ? [przycisk('zamow', 'Poproś stado o nowy utwór', () => void zamow())] : []));
  }

  /** Płynne przejście. Zegar, nie klatki: w schowanym oknie `requestAnimationFrame` stoi, a muzyka gra. */
  function sciemniaj(a: HTMLAudioElement, do_: number, ms: number, potem?: () => void) { const od = a.volume, t0 = performance.now(), h = setInterval(() => { const q = Math.min(1, (performance.now() - t0) / ms); a.volume = Math.max(0, Math.min(1, od + (do_ - od) * q)); if (q >= 1) { clearInterval(h); potem?.(); } }, 60); }
  function zagraj(u: Utwor, od = 0) {
    const stary = gra; if (stary) { miejsca.set(stary.u.nastroj, { u: stary.u, t: stary.a.currentTime }); sciemniaj(stary.a, 0, 1300, () => { stary.a.pause(); stary.a.src = ''; }); }
    const a = new Audio(`muzyka/${u.plik}`); a.volume = 0; if (od) a.currentTime = od; const ja = gra = { u, a };
    a.addEventListener('ended', () => { if (gra === ja) { miejsca.delete(u.nastroj); nastepny(); } }); a.addEventListener('error', () => { if (gra !== ja) return; lista = lista.filter((x) => x !== u); kolejki.delete(u.nastroj); gra = null; if (lista.some((x) => x.nastroj === chce)) nastepny(); else rysuj(); });
    if (!cicho) { a.play().then(() => sciemniaj(a, GLOSNO, 1600)).catch(() => {}); if (u.data && !znane.has(u.plik)) powiedz(`Radio Latarni gra nowy utwór: ${u.tytul}`); znane.add(u.plik); pisz(K_ZNANE, [...znane].slice(-200).join(',')); } rysuj();
  }
  function nastepny() { if (!ruszylo) return; const n = lista.some((u) => u.nastroj === chce) ? chce : gra?.u.nastroj ?? 'rejs'; let k = kolejki.get(n) ?? []; if (!k.length) { k = kolejka(lista, n, znane); if (k.length > 1 && k[0] === gra?.u) k.push(k.shift()!); } const u = k.shift(); kolejki.set(n, k); if (u) zagraj(u); }
  function przelacz() { cicho = !cicho; pisz(K_CISZA, cicho ? '1' : '0'); if (gra) { if (cicho) gra.a.pause(); else { gra.a.volume = GLOSNO; gra.a.play().catch(() => {}); } } else if (!cicho) nastepny(); rysuj(); }

  // 🎼 Zamówienie u stada: tylko przy Katedrze gospodarza i tylko, gdy most zna Radio Gier.
  let mozeZamowic = false; if (U_SIEBIE) void fetch('/api/radio-gier').then((r) => (r.ok ? r.json() : null)).then((j) => { mozeZamowic = !!j?.success; rysuj(); }).catch(() => {});
  async function zamow() { try { const r = await fetch('/api/radio-gier/one-jo-puso/utwor', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }), j = await r.json(); powiedz(j.success ? 'Stado siada do nowego utworu. Potrwa to kilkanaście minut i zajmie kartę.' : j.message); } catch { powiedz('Most Katedry nie odpowiada.'); } }

  addEventListener('keydown', (ev) => { if (ev.ctrlKey || ev.metaKey || ev.altKey || (ev.target as HTMLElement).closest?.('input, select')) return; const k = ev.key.toLowerCase(); if (k === 'm') przelacz(); else if (k === 'n') nastepny(); });
  document.addEventListener('visibilitychange', () => { if (!gra || cicho) return; if (document.hidden && !new URLSearchParams(location.search).has('bieg')) gra.a.pause(); else void gra.a.play().catch(() => {}); });
  return {
    element: e, teraz: () => gra?.u ?? null, przelacz, nastepny,
    start() { if (ruszylo) return; void wczytana.then(() => { ruszylo = true; nastepny(); }); },
    nastroj(n) { if (n === chce) return; chce = n; if (!ruszylo || !lista.some((u) => u.nastroj === n) || gra?.u.nastroj === n) return; const m = miejsca.get(n); if (m) zagraj(m.u, m.t); else nastepny(); },
  };
}
