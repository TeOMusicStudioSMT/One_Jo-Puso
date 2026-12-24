/**
 * 🌀 Kwantowy Tunel na ekranie — wybór drugiego końca.
 *
 * ⚠️ TUNEL NIE ODKRYWA MGŁY PO DRODZE. Wychodzisz tam, nie płyniesz tam: kafelki między wyspami
 * zostają zamglone. To jest cena skrótu i gracz czyta ją na tym oknie, zanim kliknie.
 *
 * ⚠️ UI NICZEGO NIE ROZSTRZYGA. Okno pokazuje odkryte wyspy i oddaje wybór — przenosi statek `main.ts`.
 */
export interface CelTunelu {
  nr: number;
  nazwa: string;
  /** Ile jednostek stąd — żeby gracz widział, co mu ten skrót oszczędza. */
  dystans: number;
}

export interface OknoTunelu {
  element: HTMLDivElement;
  otwarty(): boolean;
  /** `ile` to liczba przejść, które jeszcze zostały — pokazujemy ją, bo tunel nie jest darmowy. */
  otworz(skad: string, cele: CelTunelu[], ile: number, wybierz: (nr: number) => void): void;
  zamknij(): void;
}

export function utworzOknoTunelu(): OknoTunelu {
  const element = document.createElement('div');
  element.id = 'tunel';
  element.className = 'okno';
  element.hidden = true;
  document.body.appendChild(element);

  function zamknij() {
    element.hidden = true;
    element.replaceChildren();
  }

  return {
    element,
    otwarty: () => !element.hidden,
    zamknij,
    otworz(skad, cele, ile, wybierz) {
      element.replaceChildren();

      const h = document.createElement('h2');
      h.textContent = 'Kwantowy Tunel';
      element.appendChild(h);

      const skadP = document.createElement('p');
      skadP.className = 'skad';
      skadP.textContent = `Ten koniec: ${skad}. Zostało przejść: ${ile}.`;
      element.appendChild(skadP);

      const cena = document.createElement('p');
      cena.className = 'cena';
      cena.textContent = 'Mgła po drodze zostaje. Wychodzisz po drugiej stronie, nie płyniesz tam.';
      element.appendChild(cena);

      const lista = document.createElement('div');
      lista.className = 'wybory';
      for (const c of cele) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'wybor tunelCel';
        b.textContent = `${c.nazwa}, ${c.dystans} stąd`;
        b.addEventListener('click', () => { zamknij(); wybierz(c.nr); });
        lista.appendChild(b);
      }
      element.appendChild(lista);

      const nie = document.createElement('button');
      nie.type = 'button';
      nie.className = 'glowny';
      nie.textContent = 'Zostaję i płynę sam';
      nie.addEventListener('click', zamknij);
      element.appendChild(nie);

      element.hidden = false;
    },
  };
}
