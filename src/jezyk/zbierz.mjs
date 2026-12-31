/**
 * 🌍 Zbiera ze źródeł gry wszystkie polskie teksty, które mogą trafić na ekran. Zdanie z `${…}` staje się wzorem z `{}`.
 * Używa go test słownika: nowy napis bez angielskiego nie przejdzie `npm test`.
 * Uruchomione wprost (`node src/jezyk/zbierz.mjs`) wypisuje to, czego w słowniku brakuje.
 */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import ts from 'typescript';
const TU = path.dirname(fileURLToPath(import.meta.url)), SRC = path.dirname(TU);
/** Pola danych, które gracz czyta. Reszta JSON-ów to identyfikatory i liczby. */
const POLA = new Set(['nazwa', 'opis', 'podtytul', 'tytul', 'przyslowie', 'cytat', 'rola', 'tekst', 'efekt', 'name', 'description', 'lore', 'title', 'flavor', 'pl', 'packName', 'theme', 'imie', 'zdolnosc']);
const SLOWO = /\p{L}{2,}/u, TECHNICZNE = /^[\w#.\-/:%()[\]=,>*+~@&?'"\s]*$/;
const polskie = (t) => /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ„”]/.test(t);
/** Tekst dla ludzi: ma polską literę, wielką literę na początku albo wygląda jak zwykłe zdanie. */
function dlaLudzi(t) { const s = t.replace(/\{\}/g, ' ').trim(); if (!SLOWO.test(s)) return false; if (polskie(s)) return true; if (/^(https?:|\.{0,2}\/|#|data:|<)/.test(s) || /[{};]|=>|^\w+[-_.]\w/.test(s)) return false; if (/^\p{Lu}\p{L}+/u.test(s)) return true; return !TECHNICZNE.test(s) || /^\p{Ll}+( \p{Ll}+)*[:.,]? ?$/u.test(s) && s.includes(' ') || /\p{L}{2,}[,:]? \p{L}/u.test(s); }
/** Słowo wstawiane w zdanie (`${n === 1 ? 'pole' : 'pola'}`) też czyta gracz, choć samo wygląda jak identyfikator. */
const wZdaniu = (n) => { for (let q = n.parent, dz = n; q; dz = q, q = q.parent) { if (ts.isTemplateSpan(q)) { const t = q.parent; return dlaLudzi(t.head.text + t.templateSpans.map((s) => `{}${s.literal.text}`).join('')); } if (ts.isCallExpression(q) || ts.isArrowFunction(q) || ts.isBlock(q)) return false; void dz; } return false; };
const NIE_WOLAJ = /^(console\.\w+|querySelector(All)?|closest|matches|matchMedia|getElementById|createElement|addEventListener|removeEventListener|getContext|setAttribute|test|exec|startsWith|endsWith|includes|split|join|getItem|setItem|Error|TypeError|RegExp|toggle|S)$/;
function zPliku(plik) {
  const kod = fs.readFileSync(plik, 'utf8'), zr = ts.createSourceFile(plik, kod, ts.ScriptTarget.Latest, true), co = [];
  const dodaj = (t, n) => { if (/<\w+[ >]/.test(t)) { for (const m of t.matchAll(/>([^<>]*\p{L}{3,}[^<>]*)</gu)) if (!/<svg|<path/.test(t)) dodaj(m[1], n); return; } const s = t.replace(/\s+/g, ' ').trim(); if (/void main\(/.test(s)) return; if (dlaLudzi(s) || /(^|[^\w-])\{\}(%|x)? \p{L}{3,}/u.test(s) || (/^\p{L}{2,}$/u.test(s) && wZdaniu(n))) co.push({ t: s, gdzie: `${path.relative(SRC, plik)}:${zr.getLineAndCharacterOfPosition(n.getStart()).line + 1}` }); };
  (function idz(n) {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n) || ts.isTypeNode(n) || ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) return;
    if (ts.isCallExpression(n) || ts.isNewExpression(n)) { const f = n.expression.getText(), kr = ts.isPropertyAccessExpression(n.expression) ? n.expression.name.text : f; if (/^console\./.test(f)) return; if (NIE_WOLAJ.test(kr)) { idz(n.expression); if (kr === 'setAttribute' && /aria-label|title|placeholder|alt/.test(n.arguments[0]?.getText())) idz(n.arguments[1]); else if (!/^(Error|TypeError)$/.test(kr)) n.arguments?.forEach((a) => { if (!ts.isStringLiteralLike(a) && !ts.isTemplateExpression(a)) idz(a); }); return; } }
    if (ts.isBinaryExpression(n) && /^[=!]==?$/.test(n.operatorToken.getText())) { for (const q of [n.left, n.right]) if (!ts.isStringLiteralLike(q)) idz(q); return; }
    if (ts.isPropertyAssignment(n)) { idz(n.initializer); return; } if (ts.isCaseClause(n)) { n.statements.forEach(idz); return; } if (ts.isElementAccessExpression(n)) { idz(n.expression); if (!ts.isStringLiteralLike(n.argumentExpression)) idz(n.argumentExpression); return; }
    if (ts.isStringLiteralLike(n)) { dodaj(n.text, n); return; }
    if (ts.isTemplateExpression(n)) { dodaj(n.head.text + n.templateSpans.map((s) => `{}${s.literal.text}`).join(''), n); n.templateSpans.forEach((s) => idz(s.expression)); return; }
    n.forEachChild(idz);
  })(zr); return co;
}
function zJsona(plik) { const co = [], g = path.relative(SRC, plik); (function idz(v, k) { if (typeof v === 'string') { if (POLA.has(k) && SLOWO.test(v)) co.push({ t: v.trim(), gdzie: g }); } else if (Array.isArray(v)) v.forEach((x) => idz(x, k)); else if (v && typeof v === 'object') for (const [q, x] of Object.entries(v)) if (q !== 'en' && !(v.en && typeof v.en === 'object' && (q === 'name' || q === 'opis')) && !(v.packId && q === 'opis')) idz(x, q === 'pl' ? 'pl' : q); })(JSON.parse(fs.readFileSync(plik, 'utf8')), ''); return co; }
const pliki = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? pliki(path.join(d, e.name)) : [path.join(d, e.name)]));
export function zbierz() { const m = new Map(); for (const p of pliki(SRC)) { if (p.startsWith(TU) || /\.(test|d)\./.test(p) || /proba\.mjs$/.test(p)) continue; const co = p.endsWith('.ts') ? zPliku(p) : p.endsWith('.json') && !/przedmioty-en/.test(p) ? zJsona(p) : []; for (const { t, gdzie } of co) if (!m.has(t)) m.set(t, gdzie); } return m; }
if (process.argv[1] === fileURLToPath(import.meta.url)) { const j = (f) => { try { return JSON.parse(fs.readFileSync(path.join(TU, f), 'utf8')); } catch { return null; } }, en = j('en.json') ?? {}, pomin = new Set(j('pomin.json') ?? []); let n = 0; for (const [t, g] of zbierz()) if (!(t in en) && !pomin.has(t)) { n++; console.log(`${g}\t${t}`); } console.error(`brakuje: ${n}`); }
