/** 💰 Ładownia, wraki i Mapy Skarbów ze Skarbca (most: `services/LadowniaStatkow.js`). Bez mostu wszystko milczy, a gra działa bez GRV. */
import type { ZrodloMapy } from './ladownia.ts';

export interface WrakGrv { id: string; nazwa: string; grv: number; morze: string; x: number; z: number }
export interface MapaSkarbu { id: string; morze: string; kawalki: number; z: number; krag: { x: number; z: number; promien: number } | null; /** Katedra, z której wraku pochodzi skarb. Nasz ma tu null. */ od?: string | null }
export interface StanSkarbow { ladownie: { id: string; grv: number; pojemnosc: number }[]; wraki: WrakGrv[]; mapy: MapaSkarbu[]; pula: { skarbow: number; grv: number }; oplaty: Record<string, number>; oplacone: string[]; /** Wyzwanie na arenie za GRV z ładowni. Starszy most o nim nie wie. */ wyzwanie?: { oplata: number; zostalo: number } }
async function most<T>(s: string, cialo?: unknown): Promise<{ ok: true; d: T } | { ok: false; powod: string | null }> {
  try { const r = await fetch(`/api/grv/ladownia${s}`, { ...(cialo ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cialo) } : {}), signal: AbortSignal.timeout(8000) }); if (!(r.headers.get('content-type') ?? '').includes('json')) return { ok: false, powod: null }; const j = await r.json(); return r.ok && j?.success ? { ok: true, d: j as T } : { ok: false, powod: String(j?.message ?? 'Skarbiec odmówił.') }; } catch { return { ok: false, powod: null }; }
}
export const stanSkarbow = async (): Promise<StanSkarbow | null> => { const w = await most<StanSkarbow>(''); return w.ok && Array.isArray(w.d.wraki) && Array.isArray(w.d.mapy) ? w.d : null; };
export const zaplacWstep = (id: string, nr: number, morze: string) => most<{ oplata: number }>('/oplata', { id, nr, morze });
export const oplacWyzwanie = (id: string, morze: string) => most<{ oplata: number }>('/wyzwanie', { id, morze });
export const oddajWrak = (wrak: string, czesc: number) => most<{ odzyskane: number; doPuli: number }>('/wylow', { wrak, czesc });
export const znajdzMape = (zrodlo: ZrodloMapy) => most<{ mapa: MapaSkarbu }>('/mapa', { zrodlo });
export const wykopSkarb = (skarb: string, morze: string, x: number, z: number) => most<{ grv: number; zeStatku: string; od?: string; czeka?: undefined } | { czeka: true; od: string }>('/wykop', { skarb, morze, x, z });
