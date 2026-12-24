/**
 * 🎴 Stół na ekranie — karty na dole, dwa statki u góry, a między nimi pojedynek, w którym widać KAŻDĄ liczbę.
 *
 * ⚠️ UI NICZEGO NIE ROZSTRZYGA. Wszystko liczy `stol.ts`; tutaj są tylko karty, ruch i tekst.
 * Gdyby wynik powstawał w tym pliku, bot i człowiek graliby w dwie różne gry. Animacja pokazuje rundę,
 * która JUŻ się rozstrzygnęła — przerwana w połowie (ukryte okno, spokój w systemie) niczego nie zmienia.
 *
 * Gracz widzi siłę po przewadze, powód rundy i stawkę — bo przegrana, której nie da się przeliczyć,
 * wygląda jak oszustwo.
 */
import type { Karta } from '../karty/model.ts';
import { RUND, type Stol, type Runda, type WynikRundy } from './stol.ts';
import { zbudujKarte } from '../ui/CardComponent.ts';
import { iskryKarty } from '../ui/iskryKarty.ts';

type Koniec = (w: { zwyciezca: string | null; stawka: { od: string; karta: Karta } | null }) => void;
export interface OknoStolu {
  element: HTMLDivElement;
  otwarty(): boolean;
  /** Otwiera stół. `naKoniec` dostaje zwycięzcę i stawkę — dopiero wtedy karty zmieniają właściciela. `naRunde` = pokaz na morzu. */
  otworz(stol: Stol, przeciwnik: string, naKoniec: Koniec, naRunde?: (w: WynikRundy) => void): void;
  zamknij(): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(t: K, klasa = '', tekst?: string) => { const e = document.createElement(t); if (klasa) e.className = klasa; if (tekst !== undefined) e.textContent = tekst; return e; };
const spokojnie = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden;
/** Czeka na animację, ale nigdy dłużej niż jej czas + chwila: uśpiona karta przeglądarki nie zatrzyma stołu. */
const dokoncz = (a: Animation, ms: number) => Promise.race([a.finished.catch(() => {}), new Promise((r) => setTimeout(r, ms + 250))]);
const odczekaj = (ms: number) => new Promise((r) => setTimeout(r, spokojnie() ? Math.min(ms, 60) : ms));

export function utworzOknoStolu(naZamkniecie: () => void = () => {}): OknoStolu {
  const element = el('div'); element.id = 'stol'; element.hidden = true; element.setAttribute('role', 'dialog'); element.setAttribute('aria-label', 'Stół karciany'); document.body.appendChild(element);
  let biezacy: Stol | null = null, koniecWyslany = false, zajete = false, wymienia = false, odmowa = '';

  function zamknij() { element.hidden = true; biezacy = null; zajete = false; naZamkniecie(); }

  /** Wachlarz: kąt i łuk zależą od miejsca w ręce; `--i` od −1 do 1. */
  function wachlarz(karty: HTMLElement[], klasa: string) {
    const w = el('div', `wachlarz ${klasa}`), n = karty.length;
    karty.forEach((k, i) => { const m = el('div', 'miejsce'); m.style.setProperty('--i', String(n > 1 ? (i / (n - 1)) * 2 - 1 : 0)); m.style.setProperty('--n', String(n)); m.style.zIndex = String(i + 1); m.appendChild(k); w.appendChild(m); });
    return w;
  }
  const slot = (strona: string, r?: Runda) => { const s = el('div', `slot ${strona}`); if (r) { const z = strona === 'moj' ? r.gracz : r.przeciwnik; const k = zbudujKarte(z.karta, { sila: z.sila, przewaga: z.przewaga }); const wygral = r.wynik === (strona === 'moj' ? 'gracz' : 'przeciwnik'); k.classList.add(r.wynik === 'cisza' ? 'cichnie' : wygral ? 'bierze' : 'ustepuje'); s.appendChild(k); } return s; };

  function rysuj(przeciwnik: string, naKoniec: Koniec, naRunde: (w: WynikRundy) => void) {
    const stol = biezacy; if (!stol) return;
    const s = stol.stan(), p = stol.punkty(), ostatnia = s.rundy[s.rundy.length - 1]; element.replaceChildren(); element.classList.toggle('koniec-stolu', s.koniec);

    // ── góra: kto siedzi naprzeciw, wynik rund, zakryta ręka ──
    const gora = el('div', 'gora'), kto = el('div', 'kto'); kto.append(el('h2', '', przeciwnik.replace(/^załoga obca-/, 'Obca załoga ')), el('p', '', `${s.rekaPrzeciwnika.length} ${s.rekaPrzeciwnika.length === 1 ? 'karta' : s.rekaPrzeciwnika.length > 1 && s.rekaPrzeciwnika.length < 5 ? 'karty' : 'kart'} w ręce`));
    const widac = new Set([s.podejrzana, ...s.podejrzane3].filter(Boolean).map((k) => k!.id));
    const ich = wachlarz(s.rekaPrzeciwnika.map((k) => zbudujKarte(k, { mala: true, rewers: !widac.has(k.id) })), 'ich-reka');
    const wynik = el('div', 'wynik'); wynik.setAttribute('role', 'status'); wynik.append(el('span', 'pkt', String(p.gracz)));
    const rundy = el('span', 'rundy'); for (let i = 0; i < RUND; i++) { const r = s.rundy[i], k = el('i', r?.wynik ?? (i === s.rundy.length && !s.koniec ? 'teraz' : '')); if (r) k.title = `Runda ${r.nr}: ${r.gracz.karta.nazwa} ${r.gracz.sila} do ${r.przeciwnik.sila} ${r.przeciwnik.karta.nazwa}. ${r.powod}`; rundy.appendChild(k); }
    wynik.append(rundy, el('span', 'pkt', String(p.przeciwnik))); gora.append(kto, wynik, ich); element.appendChild(gora);

    // ── środek: ostatnie starcie zostaje na stole, dopóki nie zagrasz następnej karty ──
    const pole = el('div', 'pole'); pole.append(slot('moj', ostatnia)); const srodek = el('div', 'srodek');
    if (ostatnia) srodek.append(el('b', ostatnia.wynik, ostatnia.wynik === 'gracz' ? 'Bierzesz rundę' : ostatnia.wynik === 'przeciwnik' ? 'Oni biorą rundę' : 'Żywa cisza'), el('span', '', ostatnia.powod)); else srodek.append(el('b', '', 'Zagraj kartę'), el('span', '', 'Woda bije ogień, ogień powietrze, powietrze ziemię, ziemia wodę. Przewaga daje +2.'));
    pole.append(srodek, slot('jego', ostatnia)); element.appendChild(pole);

    // ⚠️ Co się stało W TEJ RUNDZIE, pokazujemy TAKŻE przy zamkniętym stole: ostatnia runda go kończy,
    // a zdjęty efekt i dobrana karta zdarzają się właśnie wtedy. Strata idzie PRZED zyskiem.
    const wiesci = el('div', 'wiesci'); for (const z of s.zdjete) wiesci.appendChild(el('p', 'zdjete', z)); for (const d of s.dobrane) wiesci.appendChild(el('p', 'dobrane', d));
    if (s.podejrzana && !s.koniec) wiesci.appendChild(el('p', '', `Luneta pokazuje u nich: ${s.podejrzana.nazwa}, siła ${s.podejrzana.przyStole?.sila ?? 0}.`));
    if (!s.koniec && (s.premiaReki || s.premiaNastepnej)) wiesci.appendChild(el('p', 'premia', s.premiaNastepnej ? `Następna karta: +${s.premiaReki + s.premiaNastepnej} do siły` : `Cała ręka: +${s.premiaReki} do siły`));
    if (odmowa) wiesci.appendChild(el('p', 'zdjete', odmowa)); odmowa = ''; element.appendChild(wiesci);

    if (!s.koniec) {
      const dol = el('div', 'dol'), stos = el('div', 'skladnica'); stos.title = 'Składnica: karty, które czekają poza ręką. Dobierasz z niej, gdy każe karta.'; for (let i = 0; i < Math.min(3, s.stos.length); i++) stos.appendChild(zbudujKarte(s.stos[i], { mala: true, rewers: true })); stos.appendChild(el('span', '', `Składnica: ${s.stos.length}`)); dol.appendChild(stos);
      const reka = wachlarz(s.rekaGracza.map((k) => { const kk = zbudujKarte(k, { podpis: wymienia ? 'wymień' : undefined, naKlik: () => { if (zajete) return; if (wymienia) { const r = stol.wymien(k.id); wymienia = false; if ('odmowa' in r) odmowa = r.odmowa; rysuj(przeciwnik, naKoniec, naRunde); return; } void zagraj(k, kk, przeciwnik, naKoniec, naRunde); } }); return kk; }), 'reka'); dol.appendChild(reka);
      // 🔄 Wymiana to osobny TRYB z podpisem na każdej karcie: klik ma znaczyć jedną rzecz naraz.
      if (s.doWymiany > 0) { const b = el('button', 'wymien', wymienia ? 'Jednak nie wymieniam' : 'Wymień jedną kartę ze Składnicą'); b.type = 'button'; b.onclick = () => { wymienia = !wymienia; rysuj(przeciwnik, naKoniec, naRunde); }; dol.appendChild(b); }
      if (!s.rekaGracza.length) wiesci.appendChild(el('p', 'zdjete', 'Nie masz czym grać przy stole.')); element.appendChild(dol); return;
    }

    // 🏁 Koniec: nazywamy rzecz po imieniu i dopiero teraz karty zmieniają właściciela.
    const stawka = stol.stawka(), fin = el('div', `final ${s.zwyciezca ?? 'cisza'}`);
    fin.append(el('h3', '', s.zwyciezca === 'gracz' ? 'Stół jest Twój' : s.zwyciezca === 'przeciwnik' ? 'Tym razem oni' : 'Żywa cisza'), el('p', '', stawka ? (stawka.od === 'przeciwnik' ? `Bierzesz ze stołu kartę ${stawka.karta.nazwa}.` : `Zostawiasz na stole kartę ${stawka.karta.nazwa}.`) : 'Nikt nic nie bierze i nikt nic nie traci.'));
    if (stawka) fin.appendChild(zbudujKarte(stawka.karta)); const zam = el('button', 'glowny', 'Wracam na morze'); zam.type = 'button'; zam.onclick = zamknij; fin.appendChild(zam); element.appendChild(fin);
    if (!koniecWyslany) { koniecWyslany = true; naKoniec({ zwyciezca: s.zwyciezca, stawka }); }
    zam.focus({ preventScroll: true });
  }

  /** Karta leci z ręki na stół, ich karta odkrywa się w locie, liczby wchodzą na koniec. */
  async function zagraj(k: Karta, zReki: HTMLElement, przeciwnik: string, naKoniec: Koniec, naRunde: (w: WynikRundy) => void) {
    const stol = biezacy; if (!stol) return; const skad = zReki.getBoundingClientRect(), ich = element.querySelectorAll<HTMLElement>('.ich-reka .jp-karta'), jegoIdx = [...stol.stan().rekaPrzeciwnika], jegoSkad = (n: number) => ich[n]?.getBoundingClientRect();
    const w = stol.zagraj(k.id); if ('odmowa' in w) { odmowa = w.odmowa; rysuj(przeciwnik, naKoniec, naRunde); return; }
    zajete = true; const { runda } = w, nr = jegoIdx.findIndex((x) => x.id === runda.przeciwnik.karta.id), skadJego = jegoSkad(nr);
    if (!spokojnie()) {
      const moj = element.querySelector<HTMLElement>('.slot.moj')!, jego = element.querySelector<HTMLElement>('.slot.jego')!, sr = element.querySelector<HTMLElement>('.srodek')!; sr.replaceChildren(); moj.replaceChildren(); jego.replaceChildren();
      const a = zbudujKarte(k), tyl = zbudujKarte(runda.przeciwnik.karta, { rewers: true }); moj.appendChild(a); jego.appendChild(tyl); zReki.parentElement!.classList.add('wyszla'); ich[nr]?.parentElement?.classList.add('wyszla');
      const lot = (e: HTMLElement, z: DOMRect | undefined, obrot: number, ms: number, zwloka = 0) => { const d = e.getBoundingClientRect(), dx = z ? z.left + z.width / 2 - d.left - d.width / 2 : 0, dy = z ? z.top + z.height / 2 - d.top - d.height / 2 : -80, sk = z ? z.width / d.width : 0.6; return dokoncz(e.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sk}) rotate(${obrot}deg)` }, { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 46}px) scale(1.16) rotate(${obrot * -0.4}deg)`, offset: 0.62 }, { transform: 'none' }], { duration: ms, delay: zwloka, easing: 'cubic-bezier(.3,.05,.2,1)', fill: 'backwards' }), ms + zwloka); };
      await Promise.all([lot(a, skad, -8, 460), lot(tyl, skadJego, 10, 420, 160)]); iskryKarty(a, k.rzadkosc, 16);
      await dokoncz(tyl.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(90deg)' }], { duration: 150, easing: 'ease-in' }), 150); const b = zbudujKarte(runda.przeciwnik.karta); tyl.replaceWith(b); await dokoncz(b.animate([{ transform: 'rotateY(-90deg)' }, { transform: 'none' }], { duration: 190, easing: 'ease-out' }), 190); await odczekaj(260);
      // liczby po przewadze i premii: najpierw je widać, dopiero potem ktoś wygrywa
      for (const [e, z] of [[a, runda.gracz], [b, runda.przeciwnik]] as const) { const l = e.querySelector<HTMLElement>('.jp-karta__sila')!; if (l.textContent !== String(z.sila) || z.przewaga) { l.textContent = String(z.sila); l.classList.toggle('wyzej', z.przewaga); void l.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' }); } }
      await odczekaj(380); naRunde(runda.wynik);
      const cofnij = (e: HTMLElement, x: number) => e.animate([{ transform: 'none' }, { transform: `translateX(${x}px) rotate(${x / 3}deg)`, offset: 0.25 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
      if (runda.wynik === 'gracz') { iskryKarty(b, 'swiatlo', 30); void cofnij(b, 26); a.classList.add('bierze'); } else if (runda.wynik === 'przeciwnik') { iskryKarty(a, 'zar', 30); void cofnij(a, -26); b.classList.add('bierze'); } else { iskryKarty(a, 'cisza', 18); iskryKarty(b, 'cisza', 18); }
      await odczekaj(stol.stan().koniec ? 1250 : 620);
    } else naRunde(runda.wynik);
    if (biezacy !== stol) return; zajete = false; rysuj(przeciwnik, naKoniec, naRunde);
  }

  return {
    element, otwarty: () => !element.hidden, zamknij,
    otworz(stol, przeciwnik, naKoniec, naRunde = () => {}) { biezacy = stol; koniecWyslany = zajete = wymienia = false; odmowa = ''; element.hidden = false; rysuj(przeciwnik, naKoniec, naRunde); if (!spokojnie()) element.querySelectorAll<HTMLElement>('.reka .miejsce').forEach((m, i) => m.animate([{ translate: '0 260px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 520, delay: 500 + i * 90, easing: 'cubic-bezier(.2,.9,.3,1.15)', fill: 'backwards' })); },
  };
}
