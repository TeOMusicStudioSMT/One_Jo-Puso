/**
 * 🌅 Ekran startowy: Twój statek kołysze się na świcie, a obok stoi menu. To nie jest osobna scena — to ten sam świat,
 * tylko kamera zeszła do wody. „Wypływam” unosi ją nad planszę. ⚠️ Klawisz steru też zaczyna grę: kto zna drogę, nie musi klikać.
 */
import { jezyk, poZmianieJezyka, zmienJezyk } from '../jezyk/jezyk.ts';

export interface EkranStartu { widoczny(): boolean; wyplyn(): void }

export function utworzEkranStartu(o: { zapis: { kiedy: () => string; wyspy: number; wysp: number; dublony: number; morze: string } | null; naStart: () => void; odNowa: () => void }): EkranStartu {
  const e = document.createElement('main'); e.id = 'start'; document.body.classList.add('na-starcie'); document.body.appendChild(e); let widac = true;
  const el = (t: string, k = '', x = '') => { const n = document.createElement(t); if (k) n.className = k; n.textContent = x; return n; };
  function wyplyn() { if (!widac) return; widac = false; removeEventListener('keydown', klawisz, true); e.classList.add('znika'); document.body.classList.remove('na-starcie'); setTimeout(() => e.remove(), 900); o.naStart(); }
  const klawisz = (ev: KeyboardEvent) => { const k = ev.key.toLowerCase(); if ((ev.target as HTMLElement).tagName === 'BUTTON' && k === 'enter') return; if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'enter'].includes(k)) wyplyn(); else if (['f', 't', 'q'].includes(k)) ev.stopImmediatePropagation(); };
  addEventListener('keydown', klawisz, true);

  function menu() {
    const m = document.createElement('nav'), b = (t: string, f: () => void, k = '') => { const x = el('button', k, t) as HTMLButtonElement; x.type = 'button'; x.onclick = f; m.appendChild(x); return x; };
    const g = b(o.zapis ? 'Płynę dalej' : 'Wypływam', wyplyn, 'glowny'); b('Jak się w to gra', jakGrac); const j = b(jezyk() === 'pl' ? 'English' : 'Polski', () => { zmienJezyk(jezyk() === 'pl' ? 'en' : 'pl'); }, 'jezyk'); j.lang = jezyk() === 'pl' ? 'en' : 'pl';
    if (o.zapis) { let pewny = false; const n = b('Zacznij od nowa', () => { if (!pewny) { pewny = true; n.textContent = 'Na pewno? Stracisz całą wyprawę'; n.classList.add('pewny'); setTimeout(() => { pewny = false; n.textContent = 'Zacznij od nowa'; n.classList.remove('pewny'); }, 5000); return; } o.odNowa(); }); }
    e.replaceChildren(el('h1', '', 'One Jo-Puso'), el('p', 'podtytul', 'Piraci Latarni'), el('p', 'opis', 'Archipelag śpi pod mgłą. Płyń z latarnią, zbierz Radę 7 i zamień każde starcie w ciszę.'), m);
    if (o.zapis) e.appendChild(el('p', 'zapis-startu', `${o.zapis.morze}, ostatnio ${o.zapis.kiedy()}. Wyspy ${o.zapis.wyspy} z ${o.zapis.wysp}, dublony ${o.zapis.dublony}.`)); setTimeout(() => g.focus({ preventScroll: true }), 60);
  }
  function jakGrac() {
    const l = document.createElement('dl'); for (const [a, c] of [['Żegluga', 'Kliknij morze, a statek tam popłynie. Ster ręczny: W, A, S, D albo strzałki. Kółkiem przybliżasz.'], ['Mgła i wyspy', 'Dopłyń do brzegu, żeby zejść na ląd. Za każdą nową wyspę dostajesz paczkę kart.'], ['Żywe morze', 'Krąg na wodzie to wzrok załogi. Wpłyniesz w niego, a rusza za Tobą. Płyń powoli, żeby zmalał, albo odpłyń, a straci Cię z oczu. K otwiera kartę morza, G list gończy: im więcej gwiazdek, tym szybciej szuka Cię Marynarka.'], ['Armaty i abordaż', 'W pojedynku przeciągasz po morzu, żeby ustawić kąt i siłę, a spacja strzela. Patrz na wiatr i falę. Przy abordażu szukasz czterech ludzi, a liczba na pustej desce mówi, ile pól załogi jest obok. O otwiera areny.'], ['Trzy typy wysp', 'Handlowe naprawiają i kupują, w lochach czeka łup za strażnikami, a na pustej możesz zatknąć flagę i mieć bazę.'], ['Baza i statek', 'Z wysp, wraków i wygranych starć zbierasz drewno, płótno, żelazo i kryształy. Przy swojej bazie stawiasz budynki i wymieniasz moduły statku. B pokazuje ładownię.'], ['Trzy próby', 'Każda przegrana walka i każde rozbicie robi dziurę w kadłubie. Po trzeciej statek idzie na dno i zaczynasz nową łodzią, a baza zostaje. Legendarne przedmioty na pokładzie dają dodatkowe próby. Kadłub załatasz przy bazie albo na wyspie handlowej, a kapitana zatopionego statku możesz wyłowić.'], ['Wrota', 'Na skraju karty morza świecą Wrota. Za nimi jest cieśnina: skręcaj A i D, omijaj rafy i wiry, zbieraj skrzynie. Po drugiej stronie czeka inne morze.'], ['Obce załogi', 'Owoc (F) sprawia, że starcie przestaje być starciem, a zostaje po nim Światło. Do stołu (T) siadacie do kart.'], ['Muzyka i Towarzysz', 'M wycisza radio, N gra następny utwór. We własnej Katedrze P oddaje ster Towarzyszowi AI i zabiera go z powrotem.'], ['Karty', 'Karta na pokładzie działa na morzu. Karta w plecaku czeka na stół albo na Targ.']]) l.append(el('dt', '', a), el('dd', '', c));
    const w = el('button', 'glowny', 'Rozumiem') as HTMLButtonElement; w.type = 'button'; w.onclick = menu; e.replaceChildren(el('h2', '', 'Jak się w to gra'), l, w); w.focus();
  }
  menu(); poZmianieJezyka(() => { if (widac) menu(); }); return { widoczny: () => widac, wyplyn };
}
