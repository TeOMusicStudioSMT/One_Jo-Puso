/**
 * 🤖 Towarzysz: jedna decyzja naraz i dziennik w kształcie events.json (czytają go nakładki vork i Studio Zebrra).
 * Gdy model milczy albo dwa razy odpowie źle, ruch wybiera taktyka gry i dziennik mówi to wprost (`zrodlo: 'zapas'`).
 */
import { BEZ_MODELU, zapytaj, type Odpowiedz, type Silnik } from './silnik.ts';
import { odczytajWybor, taktyka, type Prosba } from './wybor.ts';

/** „Przybij do wyspy 5 (12 m na wschód): kości, Port” → „Przybij do wyspy 5”; nazwa karty zostaje. */
export const skrotRuchu = (o: string) => { const [a, b] = o.replace(/ \([^()]*(\([^()]*\)[^()]*)*\)/g, '').split(': '); return (b && /^(Zagraj|Weź|Postaw|Oddaj)/.test(a) ? `${a}: ${b}` : a).trim().slice(0, 160); };
export interface Decyzja { nr: number; t: number; gdzie: string; mysl: string; ruch: string; zrodlo: 'ai' | 'zapas' | 'taktyka' | 'los'; model: string; ms: number; prob: number; zuzycie: { wejscie: number; wyjscie: number } | null; powod?: string }
export class Towarzysz {
  silnik: Silnik; los: () => number; readonly dziennik: Decyzja[] = []; readonly odkrycia: { t: number; tekst: string }[] = []; readonly start = performance.now(); readonly poczatek = new Date().toISOString(); private stop?: AbortController; readonly mecz = `ojp-${Date.now().toString(36)}`;
  constructor(silnik: Silnik, los: () => number) { this.silnik = silnik; this.los = los; }
  przerwij() { this.stop?.abort(); }
  odkrycie(tekst: string) { if (this.dziennik.length) this.odkrycia.push({ t: Math.round(performance.now() - this.start), tekst }); }
  /** `null` = człowiek przejął ster w trakcie myślenia. */
  async zdecyduj<T>(p: Prosba<T>): Promise<{ co: T; d: Decyzja } | null> {
    const t0 = performance.now(), s = this.stop = new AbortController(), zu = { wejscie: 0, wyjscie: 0 }; let znane = false, o: Odpowiedz | undefined, w: ReturnType<typeof odczytajWybor<T>> | undefined, powod = '', prob = 0; const bez = BEZ_MODELU.includes(this.silnik.tryb);
    while (!bez && !w && prob < 2) { prob++; try { o = await zapytaj(this.silnik, p.system, prob > 1 ? `${p.prompt}\n\nPoprzednia odpowiedź odpadła: ${powod}. Podaj sam JSON z numerem z listy.` : p.prompt, this.mecz, s.signal); if (o.zuzycie) { znane = true; zu.wejscie += o.zuzycie.wejscie; zu.wyjscie += o.zuzycie.wyjscie; } w = odczytajWybor(o.tekst, p.mozliwosci); } catch (e) { if (s.signal.aborted) return null; powod = (e as Error).name === 'TimeoutError' ? 'model nie odpowiedział na czas' : String((e as Error).message).slice(0, 200); } }
    if (s.signal.aborted) return null;
    const m = w?.wybor ?? (this.silnik.tryb === 'los' ? p.mozliwosci[Math.floor(this.los() * p.mozliwosci.length)] : taktyka(p.mozliwosci));
    const d: Decyzja = { nr: this.dziennik.length + 1, t: Math.round(t0 - this.start), gdzie: p.gdzie, mysl: w?.mysl ?? '', ruch: skrotRuchu(m.opis), zrodlo: w ? 'ai' : bez ? (this.silnik.tryb as 'taktyka' | 'los') : 'zapas', model: w ? o!.model : '', ms: Math.round(performance.now() - t0), prob, zuzycie: znane ? zu : null, ...(w || bez ? {} : { powod }) };
    this.dziennik.push(d); return { co: m.co, d };
  }
  zdarzenia(powod: 'koniec' | 'limit' | 'stop', opis: string) {
    const z = [...this.dziennik.map((d) => ({ t: d.t, typ: 'ruch', krok: d.nr, ruch: d.ruch, ...(d.mysl ? { mysl: d.mysl } : {}), ...(d.zuzycie ? { zuzycie: d.zuzycie } : {}) })), ...this.odkrycia.map((o) => ({ t: o.t, typ: 'odkrycie', tekst: o.tekst }))].sort((a, b) => a.t - b.t);
    return { wersja: 1, bieg: { swiat: 'one-jo-puso', pokoj: 'archipelag', nazwaPokoju: 'One Jo-Puso: Piraci Latarni', silnik: this.silnik.tryb, model: [...this.dziennik].reverse().find((d) => d.model)?.model ?? this.silnik.model, cialo: 'lodz', jezyk: 'pl', start: this.poczatek }, zdarzenia: z, wynik: { powod, kroki: this.dziennik.length, odkrycia: this.odkrycia.length, dlugoscMs: Math.round(performance.now() - this.start), opis } };
  }
}
