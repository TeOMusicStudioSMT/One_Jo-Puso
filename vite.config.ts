import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { przyjmijKarty } from './src/karty/model.ts';
import { katalogPrzedmiotow } from './src/karty/przedmiot.ts';

/** 🔏 Karty dla Mostu (`dist/grv/przedmioty.json`): z tego pliku Katedra bierze treść, którą pieczętuje. Lista plików = ta, którą wczytuje main.ts. */
const katalogGrv = (): Plugin => ({ name: 'katalog-grv', apply: 'build', generateBundle() {
  const dane = (n: string) => JSON.parse(readFileSync(new URL(`./src/dane/${n}.json`, import.meta.url), 'utf8'));
  const karty = ['karty-start', 'karty-rada7', 'karty-statki', 'karty-budynki', 'karty-obce', 'karty-relikty'].flatMap((n) => { const d = dane(n), { karty, odrzucone } = przyjmijKarty(d.karty, d.pakiet); if (odrzucone.length) throw new Error(`${n}: ${odrzucone.map((o) => o.id).join(', ')}`); return karty; });
  const paczki = readdirSync(new URL('./src/dane/', import.meta.url)).filter((p) => /^pakiet-.+\.json$/.test(p)).sort().map((p) => dane(p.slice(0, -5)));
  this.emitFile({ type: 'asset', fileName: 'grv/przedmioty.json', source: JSON.stringify(katalogPrzedmiotow(karty, paczki, dane('przedmioty-en')), null, 1) });
} });
// base './' — gra działa pod /apki/<id>/ na moście i z USB.
export default defineConfig({ base: './', plugins: [katalogGrv()] });
