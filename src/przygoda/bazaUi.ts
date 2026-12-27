/** 🏗️ Okno „Baza i statek” (klawisz B): cztery budynki, cztery moduły, ładownia i historia. Liczy `baza.ts` i `statekGrv.ts`; tu są tylko przyciski. */
import { ikona, type Ikona } from '../ui/ikony.ts';
import { MATERIALY, MIEJSCA, modul, NAZWA, nastepny, nazwaMaterialu, type Miejsce, type StatekGrv, type Statystyki, type Zapas } from '../statek/statekGrv.ts';
import { BUDYNKI, czegoBrak, kosztBudynku, MAKS_POZIOM, OPISY, type Budynek, type Budynki, type Koszt } from './baza.ts';

export interface StanBazy { statek: StatekGrv; zapas: Zapas; dublony: number; budynki: Budynki; /** Nazwa wyspy z bazą albo `null`, gdy flaga jeszcze nie stoi. */ gdzie: string | null; /** Czy statek cumuje teraz przy bazie. Tylko wtedy da się budować. */ przy: boolean }
const EL = (t: string, k = '', x = '') => { const n = document.createElement(t); if (k) n.className = k; n.textContent = x; return n; };
const M_IK: Record<Miejsce, Ikona> = { kadlub: 'statek', zagle: 'plotno', armaty: 'kula', galion: 'widmo' };
const pr = (v: number) => `${Math.round(v * 100)}%`;
/** Co daje moduł, liczbami, które gra naprawdę bierze pod uwagę. */
export function coDaje(d: Partial<Statystyki>): string {
  return [d.kadlub && `kadłub w pojedynku +${d.kadlub}`, d.wytrzymalosc && `przeprawa +${d.wytrzymalosc} do kadłuba`, d.predkosc && `prędkość +${String(d.predkosc).replace('.', ',')}`, d.zwrotnosc && `ster żwawszy o ${pr(d.zwrotnosc)}`, d.dziala && `kula mocniejsza o ${d.dziala}`, d.cisza && `kręgi wzroku mniejsze o ${pr(d.cisza)}`].filter(Boolean).join(', ') || 'nic ponad to, co ma każdy';
}
function koszt(k: Koszt, s: StanBazy): HTMLElement {
  const e = EL('span', 'koszt'); const x = (ik: Ikona, n: number, mam: number, nazwa: string) => { const q = EL('i', mam < n ? 'brak' : ''); q.title = `${nazwa}: ${n}, masz ${mam}`; q.append(ikona(ik), String(n)); e.appendChild(q); }; for (const m of MATERIALY) if (k.materialy[m]) x(m as Ikona, k.materialy[m]!, s.zapas[m], nazwaMaterialu(m)); if (k.dublony) x('dublony', k.dublony, s.dublony, 'Dublony'); return e;
}
export function utworzOknoBazy(o: { stan: () => StanBazy; buduj: (b: Budynek) => string; wymien: (id: string) => string; nazwij: (t: string) => void }) {
  const e = document.createElement('section'); e.id = 'baza'; e.className = 'okno'; e.hidden = true; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Baza i statek'); document.body.appendChild(e); let wiesc = '', po: (() => void) | null = null;
  const kropki = (p: number) => { const k = EL('span', 'poziom'); k.title = `Poziom ${p} z ${MAKS_POZIOM}`; for (let i = 0; i < MAKS_POZIOM; i++) k.appendChild(EL('i', i < p ? 'jest' : '')); return k; };
  const wiersz = (ik: Ikona, nazwa: string, p: number, opis: string, k: Koszt | null, brak: string | null, napis: string, rob: () => string, s: StanBazy) => {
    const w = EL('div', 'wiersz'), t = EL('div', 'tresc'), g = EL('div', 'nazwa'); g.append(EL('b', '', nazwa), kropki(p)); t.append(g, EL('small', '', opis)); w.append(ikona(ik), t);
    if (!k) { w.appendChild(EL('span', 'gotowe', 'Najlepsze')); return w; } const b = EL('button', 'wybor') as HTMLButtonElement; b.type = 'button'; b.disabled = !!brak; if (brak) b.title = brak; b.append(EL('b', '', napis), koszt(k, s)); if (brak) b.appendChild(EL('small', '', brak)); b.onclick = () => { const gdzie = e.scrollTop; wiesc = rob(); rysuj(); e.scrollTop = gdzie; }; w.appendChild(b); return w;
  };
  function rysuj() {
    const s = o.stan(), g = EL('header'), lad = EL('div', 'pasek ladownia'), kol = EL('div', 'kolumny'), A = EL('section'), B = EL('section'), nie = s.gdzie === null ? 'Najpierw zatknij flagę na wyspie do zabudowy.' : s.przy ? null : 'Tylko przy bazie.';
    g.append(EL('h2', '', s.gdzie ?? 'Statek i ładownia'), EL('p', 'za-co', s.gdzie === null ? 'Nie masz jeszcze bazy. Zatknij flagę na wyspie do zabudowy, a zaczniesz budować.' : s.przy ? 'Twoja wyspa. Buduj i ulepszaj statek.' : 'Tyle masz. Budować i ulepszać można tylko na miejscu.'));
    for (const m of MATERIALY) { const x = EL('span'); x.append(ikona(m as Ikona), `${nazwaMaterialu(m)} ${s.zapas[m]}`); lad.appendChild(x); } const d = EL('span'); d.append(ikona('dublony'), `Dublony ${s.dublony}`); lad.appendChild(d);
    A.appendChild(EL('h3', '', 'Budynki')); for (const b of BUDYNKI) { const p = s.budynki[b], k = kosztBudynku(p); A.appendChild(wiersz(b as Ikona, OPISY[b].nazwa, p, OPISY[b].poziomy[Math.min(p, MAKS_POZIOM - 1)], k, k && (nie ?? czegoBrak(k, s.zapas, s.dublony)), p ? 'Rozbuduj' : 'Zbuduj', () => o.buduj(b), s)); }
    const st = s.statek, naz = EL('label', 'nazwa-statku'), pole = document.createElement('input'); pole.value = st.nazwa; pole.maxLength = 32; pole.setAttribute('aria-label', 'Nazwa statku'); pole.spellcheck = false; pole.dataset.bezTlumaczenia = '1'; pole.onchange = () => { const t = pole.value.trim(); if (NAZWA.test(t)) { o.nazwij(t); wiesc = `Statek nosi teraz imię ${t}.`; } else wiesc = 'Nazwa: od 2 do 32 znaków, litery i cyfry.'; rysuj(); }; for (const z of ['keydown', 'keyup'] as const) pole.addEventListener(z, (ev) => { if (ev.key === 'Enter') pole.blur(); ev.stopPropagation(); });
    const wyc = EL('span', 'wycena'); wyc.append(EL('b', '', `${st.wycena_grv} GRV`), EL('small', '', 'wycena statku')); wyc.title = 'Rośnie z modułami i z historią. To wycena, nie pieniądze: niczego za nią nie kupisz w tej grze.'; naz.append(pole, wyc); B.append(EL('h3', '', 'Statek'), naz);
    for (const m of MIEJSCA) { const teraz = modul(st.moduly[m])!, n = nastepny(st, m), k = n && { materialy: n.koszt, dublony: n.dublony }; B.appendChild(wiersz(M_IK[m], teraz.nazwa.pl, teraz.poziom, n ? `${n.nazwa.pl}: ${coDaje(n.daje)}.` : `${coDaje(teraz.daje).replace(/^./, (x) => x.toUpperCase())}.`, k, k && (nie ?? (n.poziom > s.budynki.warsztat ? `Potrzebny warsztat, poziom ${n.poziom}.` : czegoBrak(k, s.zapas, s.dublony))), 'Wymień', () => o.wymien(n!.id), s)); }
    const h = document.createElement('details'), l = document.createElement('ol'), w = st.historia.dorobek; h.append(EL('summary', '', `Historia statku: bitwy ${w.bitwy}, abordaże ${w.abordaze}, okręty ${w.okrety}, wraki ${w.wraki}, widma ${w.widma}, przeprawy ${w.przeprawy}, morza ${st.historia.morza.length}`)); for (const x of [...st.historia.wpisy].reverse().slice(0, 30)) { const li = EL('li'); li.append(EL('time', '', new Date(x.kiedy).toLocaleDateString('pl-PL')), ` ${x.opis}`); l.appendChild(li); } h.appendChild(l);
    const plik = EL('button', 'cichy', 'Pobierz kartę statku (JSON)') as HTMLButtonElement; plik.type = 'button'; plik.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(st, null, 2)], { type: 'application/json' })); a.download = `${st.id}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }; h.appendChild(plik); B.appendChild(h);
    const z = EL('button', 'glowny', po ? 'Wróć na brzeg' : 'Zamknij') as HTMLButtonElement; z.type = 'button'; z.onclick = zamknij; kol.append(A, B); const byl = e.querySelector('details')?.open; h.open = !!byl; const wie = EL('p', 'wiadomosc', wiesc); wie.setAttribute('role', 'status'); wie.hidden = !wiesc; e.replaceChildren(g, lad, wie, kol, z);
  }
  function zamknij() { if (e.hidden) return; e.hidden = true; e.replaceChildren(); const f = po; po = null; f?.(); }
  addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !e.hidden) zamknij(); });
  return { otwarty: () => !e.hidden, zamknij, otworz(potem?: () => void) { wiesc = ''; po = potem ?? null; rysuj(); e.hidden = false; e.scrollTop = 0; e.querySelector<HTMLButtonElement>('.glowny')?.focus({ preventScroll: true }); } };
}
