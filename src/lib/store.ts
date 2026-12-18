import { useSyncExternalStore } from 'react';
import { defaultConfig } from '../config/shop';
import type { Appointment, BlockedSlot, ShopConfig } from './types';
import { ymd } from './slots';

/**
 * Data layer. Demo: localStorage. Swap this module's internals for a real backend
 * (Supabase/Firebase/REST) later — the exported API is the contract.
 */
interface State { config: ShopConfig; appointments: Appointment[]; blocked: BlockedSlot[]; admin: { email: string; password: string }; session: boolean }
const KEY = `brs:${defaultConfig.id}:v1`;
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

function seed(): State {
  const d = (n: number) => { const x = new Date(); x.setDate(x.getDate() + n); return ymd(x); };
  const mk = (n: number, time: string, serviceId: string, barberId: string, name: string, status: Appointment['status']): Appointment => ({
    id: uid(), serviceId, barberId, date: d(n), time, name, phone: '0532 000 00 00', note: '', status, createdAt: Date.now(),
  });
  return {
    config: defaultConfig,
    appointments: [
      mk(0, '14:00', 'sac', 'emre', 'Ahmet Yılmaz', 'confirmed'),
      mk(1, '11:00', 'combo', 'baris', 'Burak Öz', 'pending'),
      mk(1, '16:30', 'sakal', 'kaan', 'Oğuz Tan', 'confirmed'),
      mk(2, '12:15', 'tiras', 'selim', 'Tolga Er', 'pending'),
    ],
    blocked: [],
    admin: { email: 'admin@brs.demo', password: 'brs2026' }, // demo only — client-side auth is NOT secure
    session: false,
  };
}

function load(): State {
  try { const raw = localStorage.getItem(KEY); if (raw) return { ...seed(), ...JSON.parse(raw) }; } catch { /* corrupted: reseed */ }
  return seed();
}

let state = load();
const subs = new Set<() => void>();
const commit = (next: State) => {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { alert('Depolama dolu: görseller çok büyük olabilir.'); }
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => { subs.add(f); return () => subs.delete(f); };
window.addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); subs.forEach((f) => f()); } });

export const useStore = () => useSyncExternalStore(subscribe, () => state);
export const getState = () => state;

export const actions = {
  saveConfig: (config: ShopConfig) => commit({ ...state, config }),
  resetConfig: () => commit({ ...state, config: defaultConfig }),
  addAppointment: (a: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => {
    const full: Appointment = { ...a, id: uid(), createdAt: Date.now(), status: 'pending' };
    commit({ ...state, appointments: [...state.appointments, full] });
    return full;
  },
  updateAppointment: (id: string, patch: Partial<Appointment>) =>
    commit({ ...state, appointments: state.appointments.map((a) => (a.id === id ? { ...a, ...patch } : a)) }),
  deleteAppointment: (id: string) => commit({ ...state, appointments: state.appointments.filter((a) => a.id !== id) }),
  addBlocked: (b: Omit<BlockedSlot, 'id'>) => commit({ ...state, blocked: [...state.blocked, { ...b, id: uid() }] }),
  removeBlocked: (id: string) => commit({ ...state, blocked: state.blocked.filter((b) => b.id !== id) }),
  login: (email: string, password: string) => {
    const ok = email.trim().toLowerCase() === state.admin.email && password === state.admin.password;
    if (ok) commit({ ...state, session: true });
    return ok;
  },
  logout: () => commit({ ...state, session: false }),
  setAdmin: (email: string, password: string) => commit({ ...state, admin: { email: email.trim().toLowerCase(), password } }),
};

/** Resize an uploaded image to a compact JPEG data URL (keeps localStorage small). */
export function fileToDataUrl(file: File, max = 1400): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const r = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => reject(new Error('Görsel okunamadı'));
    img.src = url;
  });
}
