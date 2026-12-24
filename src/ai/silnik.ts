/**
 * 🔌 Skąd Towarzysz bierze myśl. Klucze zostają w moście: gra zna tylko nazwę silnika.
 *   katedra — to, czego ta Katedra używa na co dzień (`/api/ollama/pisz` bez modelu; w trybie CLOUD most sam oddaje to chmurze),
 *   lokalny — wskazany model Ollamy, pula — darmowe chmury po kolei, reszta — chmura z kluczem ze Skarbca.
 *   taktyka i los — gracze porównawczy bez modelu: pierwszy gra regułami gry, drugi rzuca kością.
 */
export interface Silnik { tryb: string; model: string }
export interface Odpowiedz { tekst: string; silnik: string; model: string; zuzycie: { wejscie: number; wyjscie: number } | null }
export const BEZ_MODELU = ['taktyka', 'los'];
export const AI_DOSTEPNE = typeof location !== 'undefined' && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) && !new URLSearchParams(location.search).has('gosc');
const K = 'one-jo-puso:towarzysz', NAZWA = /^[a-z][a-z0-9-]{1,20}$/;

export function czytajSilnik(): Silnik {
  const q = new URLSearchParams(location.search); if (q.has('bieg') && NAZWA.test(q.get('silnik') ?? '')) return { tryb: q.get('silnik')!, model: (q.get('model') ?? '').slice(0, 160) };
  try { const j = JSON.parse(localStorage.getItem(K) ?? 'null'); if (j && NAZWA.test(j.tryb)) return { tryb: j.tryb, model: String(j.model ?? '').slice(0, 160) }; } catch { /* domyślny */ } return { tryb: 'katedra', model: '' };
}
export function zapiszSilnik(s: Silnik) { try { localStorage.setItem(K, JSON.stringify(s)); } catch { /* prywatne okno */ } }

/** Co jest do wyboru: lista z mostu, nie z głowy. Chmura bez klucza nie pojawia się wcale. */
export async function wybory(): Promise<{ tryb: string; nazwa: string; modele: () => Promise<string[]> }[]> {
  const j = async (u: string) => { try { const r = await fetch(u, { signal: AbortSignal.timeout(8000) }); return r.ok ? await r.json() : null; } catch { return null; } }, [o, s] = await Promise.all([j('/api/ollama/models'), j('/api/towarzysz/silniki')]);
  const w: { tryb: string; nazwa: string; modele: () => Promise<string[]> }[] = [{ tryb: 'katedra', nazwa: 'Ten, którego używa Katedra', modele: async () => [] }];
  if (o?.models?.length) w.push({ tryb: 'lokalny', nazwa: 'Lokalny model (Ollama)', modele: async () => (o.models as string[]).filter((m) => !/embed/i.test(m)) });
  const ch = Object.entries((s?.silniki ?? {}) as Record<string, { ma: boolean; nazwa: string }>).filter(([, x]) => x.ma); if (ch.length) w.push({ tryb: 'pula', nazwa: 'Darmowa Pula chmur', modele: async () => [] });
  for (const [id, x] of ch) w.push({ tryb: id, nazwa: `Chmura: ${x.nazwa}`, modele: async () => (await j(`/api/towarzysz/modele/${id}`))?.modele ?? [] });
  w.push({ tryb: 'taktyka', nazwa: 'Bez modelu: taktyka gry', modele: async () => [] }); return w;
}

let rozgrzany = false;
export async function zapytaj(s: Silnik, system: string, prompt: string, mecz: string, sygnal: AbortSignal): Promise<Odpowiedz> {
  const lokalnie = s.tryb === 'katedra' || s.tryb === 'lokalny', [trasa, dodatek] = lokalnie ? ['/api/ollama/pisz', s.model ? { model: s.model } : {}] : s.tryb === 'pula' ? ['/api/towarzysz/pula', {}] : ['/api/towarzysz/pisz', { silnik: s.tryb, ...(s.model ? { model: s.model } : { profil: 'szybki' }) }];
  // pierwsza odpowiedź lokalna czeka na wczytanie modelu do karty
  const limit = lokalnie ? (rozgrzany ? 90_000 : 240_000) : 40_000, r = await fetch(trasa as string, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ system, prompt, json: true, mecz, ...(dodatek as object) }), signal: AbortSignal.any([sygnal, AbortSignal.timeout(limit)]) });
  const j = await r.json().catch(() => null); if (!j?.success) throw new Error(String(j?.message ?? `most odpowiedział ${r.status}`).slice(0, 200)); rozgrzany = true;
  return { tekst: String(j.tekst ?? ''), silnik: String(j.silnik ?? s.tryb), model: String(j.model ?? s.model), zuzycie: j.zuzycie && j.zuzycie.znane !== false ? { wejscie: +j.zuzycie.wejscie || 0, wyjscie: +j.zuzycie.wyjscie || 0 } : null };
}
