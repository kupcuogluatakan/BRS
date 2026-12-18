import type { Appointment, BlockedSlot, ShopConfig } from './types';

export const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const fromMin = (n: number) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseYmd = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

/** Free start times for a barber on a date for a service of `duration` minutes. */
export function availableSlots(
  cfg: ShopConfig, appts: Appointment[], blocked: BlockedSlot[],
  date: string, barberId: string, duration: number, now = new Date(),
): string[] {
  const hrs = cfg.hours[parseYmd(date).getDay()];
  if (!hrs) return [];
  const mine = (b: BlockedSlot) => b.date === date && (b.barberId === null || b.barberId === barberId);
  if (blocked.some((b) => mine(b) && b.time === null)) return [];
  const busy: [number, number][] = [];
  for (const a of appts) {
    if (a.date !== date || a.barberId !== barberId || a.status === 'cancelled') continue;
    const dur = cfg.services.find((s) => s.id === a.serviceId)?.duration ?? cfg.slotMinutes;
    busy.push([toMin(a.time), toMin(a.time) + dur]);
  }
  for (const b of blocked) if (mine(b) && b.time) busy.push([toMin(b.time), toMin(b.time) + cfg.slotMinutes]);
  const isToday = date === ymd(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const out: string[] = [];
  const close = toMin(hrs.close);
  for (let t = toMin(hrs.open); t + duration <= close; t += cfg.slotMinutes) {
    if (isToday && t <= nowMin) continue;
    if (busy.some(([s, e]) => t < e && t + duration > s)) continue;
    out.push(fromMin(t));
  }
  return out;
}
