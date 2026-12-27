/**
 * 🚦 Brama aren dla mostu Katedry, uruchamiana jako osobny proces: `node --experimental-strip-types proba.mjs [pomysl.json]`.
 * Bez pliku wypisuje kształty, z których wybiera Stado. Z plikiem składa arenę, sprawdza ją i mówi, jak często wygrywa bot.
 * Dzięki temu most nie ma własnej kopii zasad, a kilkaset partii bota nie zatrzymuje mostu.
 */
import { readFileSync } from 'node:fs';
import { KSZTALTY, sprawdzArene, SZANSE, szansa, zlozArene } from './arena.ts';

const plik = process.argv[2]; let wynik;
if (!plik) wynik = { ksztalty: Object.fromEntries(Object.entries(KSZTALTY).map(([k, v]) => [k, v.opis])) };
else try { const arena = zlozArene(JSON.parse(readFileSync(plik, 'utf8'))), bledy = sprawdzArene(arena), s = szansa(arena); if (s < SZANSE[0] || s > SZANSE[1]) bledy.push(`szansa: bot wygrywa ${Math.round(s * 100)}% partii, a ma od ${SZANSE[0] * 100}% do ${SZANSE[1] * 100}%`); wynik = { arena, bledy, szansa: s }; } catch (e) { wynik = { arena: null, bledy: [e.message], szansa: 0 }; }
console.log(JSON.stringify(wynik));
