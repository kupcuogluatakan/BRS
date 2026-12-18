import { useRef, useState } from 'react';
import { actions, fileToDataUrl, useStore } from '../../lib/store';
import type { ShopConfig } from '../../lib/types';

const P: Record<string, string> = {
  cal: 'M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z',
  scissors: 'M6 9a3 3 0 100-6 3 3 0 000 6zM6 21a3 3 0 100-6 3 3 0 000 6zM8 8l12 10M8 16L20 6',
  team: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-7 7-7s7 3 7 7M17 4a4 4 0 010 7M22 21c0-3-2-5-4-6',
  image: 'M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1zM3 16l5-5 5 5 3-3 5 5M15 9.5h.01',
  gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19 12a7 7 0 00-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 00-2-1.2L14.2 3h-4l-.4 2.6a7 7 0 00-2 1.2l-2.3-.9-2 3.4 2 1.5a7 7 0 000 2.4l-2 1.5 2 3.4 2.3-.9a7 7 0 002 1.2l.4 2.6h4l.4-2.6a7 7 0 002-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z',
  out: 'M10 4H5a1 1 0 00-1 1v14a1 1 0 001 1h5M15 8l4 4-4 4M19 12H9',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  x: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  up: 'M12 16V4M7 9l5-5 5 5M5 20h14',
};
export const Icon = ({ n, s = 18 }: { n: keyof typeof P | string; s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]} /></svg>
);

/** Editable copy of the config; mutate a clone inside `up`, persist with `save`. */
export function useDraft() {
  const { config } = useStore();
  const [d, setD] = useState<ShopConfig>(config);
  const [ok, setOk] = useState(false);
  const up = (fn: (c: ShopConfig) => void) => setD((c) => { const n = structuredClone(c); fn(n); return n; });
  const save = (next: ShopConfig = d) => { actions.saveConfig(next); setD(next); setOk(true); setTimeout(() => setOk(false), 2200); };
  return { d, setD, up, save, ok };
}

export const SaveBar = ({ ok, onSave }: { ok: boolean; onSave: () => void }) => (
  <div className="ad-savebar">
    <span className="ad-saved" role="status" aria-live="polite">{ok ? 'Kaydedildi' : ''}</span>
    <button className="btn solid" onClick={onSave}>Kaydet</button>
  </div>
);

export const confirmDel = (what: string) => window.confirm(`${what} silinsin mi? Bu işlem geri alınamaz.`);

export function ImageField({ label, value, onChange, onRemove }: { label: string; value: string; onChange: (v: string) => void; onRemove?: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [err, setErr] = useState('');
  const pick = async (f?: File) => {
    if (!f) return;
    try { onChange(await fileToDataUrl(f)); setErr(''); } catch (e) { setErr((e as Error).message); }
    if (ref.current) ref.current.value = '';
  };
  return (
    <div className="ad-img">
      <div className="ad-img-prev" style={value ? { backgroundImage: `url(${value})` } : undefined}>{!value && <span className="muted">Yerleşik görsel</span>}</div>
      <div className="ad-img-body">
        <strong>{label}</strong>
        <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} aria-label={`${label} dosyası`} />
        <div className="ad-row">
          <button className="btn sm" onClick={() => ref.current?.click()}><Icon n="up" s={14} />{value ? 'Değiştir' : 'Yükle'}</button>
          {value && <button className="btn sm danger" onClick={() => onChange('')}>Varsayılana dön</button>}
          {onRemove && <button className="btn sm danger" onClick={onRemove}>Kaldır</button>}
        </div>
        {err && <span className="err">{err}</span>}
      </div>
    </div>
  );
}

export const F = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="field"><span>{label}</span>{children}</label>
);
