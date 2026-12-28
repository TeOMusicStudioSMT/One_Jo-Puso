/**
 * ⛵ Statek ze Skarbca GRV (most: `services/StatkiGrv.js`). Gdy ze Stoczni w Teterhii wypłynął statek, to nim się tutaj płynie, a rejs odsyła
 * do Skarbca historię, dziury w kadłubie i rozbicie. Bez mostu, u gościa i w trybie dewelopera wszystko milczy i gra używa statku z zapisu.
 */
import type { StatekGrv } from './statekGrv.ts';

export const TA_GRA = 'one-jo-puso', PORT = 'teterhia-wieczna-saga';
async function most(sciezka: string, cialo?: unknown, dzial = 'statki'): Promise<Record<string, unknown> | null> {
  try { const r = await fetch(`/api/grv/${dzial}${sciezka}`, { ...(cialo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cialo) } : {}), signal: AbortSignal.timeout(8000) }); if (!(r.headers.get('content-type') ?? '').includes('json')) return null; const j = await r.json(); return r.ok && j?.success ? j : null; } catch { return null; }
}
/** `undefined` = Skarbiec nie odpowiada (nic nie zmieniamy), `null` = odpowiada, ale żaden statek tu nie pływa. */
export async function statekNaMorzu(): Promise<StatekGrv | null | undefined> { const j = await most(`?w=${TA_GRA}`); return j ? ((j.statki as { statek: StatekGrv }[])[0]?.statek ?? null) : undefined; }
const paczka = (s: StatekGrv) => ({ id: s.id, nazwa: s.nazwa, moduly: s.moduly, uszkodzenia: s.uszkodzenia, wpisy: s.historia.wpisy.slice(-20).filter((w) => w.nr > 1) });
export const wyslijDziennik = async (s: StatekGrv): Promise<boolean> => !!(await most('/dziennik', paczka(s)));
export const zglosRozbicie = async (s: StatekGrv, morze: string, gdzie: { x: number; z: number }): Promise<boolean> => !!(await most('/rozbicie', { ...paczka(s), morze, x: gdzie.x, z: gdzie.z }));
export const zglosRatunek = async (id: string): Promise<boolean> => !!(await most('/ratunek', { id }));
export const doPortu = async (id: string): Promise<boolean> => !!(await most('/portal', { id, z: TA_GRA, do: PORT }));

/** Statki, których kapitana wyłowiła inna Katedra: id statku i kto go uratował. */
export async function uratowaniGdzieIndziej(): Promise<Map<string, string>> { const j = await most(''); return new Map(((j?.statki ?? []) as { wlasciciel: string; kapitan: { stan: string; przez?: string } | null; statek: { id: string } }[]).flatMap((n) => (n.kapitan?.stan === 'uratowany' && n.kapitan.przez && n.kapitan.przez !== n.wlasciciel ? [[n.statek.id, n.kapitan.przez] as [string, string]] : []))); }
/** 🌍 Kapitan z innej Katedry, który dryfuje na naszym morzu (most: `services/CudziKapitanowie.js`). */
export interface CudzyKapitan { id: string; od: string; nazwa: string; morze: string }
export const cudzyKapitan = async (morze: string): Promise<CudzyKapitan | null> => ((await most(`?morze=${encodeURIComponent(morze)}`, undefined, 'kapitanowie'))?.gosc ?? null) as CudzyKapitan | null;
/** `null` = Skarbiec nie odpowiada, `false` = Katedra kapitana śpi i meldunek pójdzie później. */
export const wylowCudzego = async (k: CudzyKapitan): Promise<boolean | null> => { const j = await most('/wylow', { id: k.id, od: k.od }, 'kapitanowie'); return j ? !!j.zameldowane : null; };
