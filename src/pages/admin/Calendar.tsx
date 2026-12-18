import { useMemo, useState } from 'react';
import { actions, useStore } from '../../lib/store';
import { availableSlots, fromMin, parseYmd, toMin, ymd } from '../../lib/slots';
import type { Appointment, AppointmentStatus } from '../../lib/types';
import { F, Icon } from './ui';

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const DOW = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const DAYN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const ST: Record<AppointmentStatus, string> = { pending: 'Bekliyor', confirmed: 'Onaylı', cancelled: 'İptal' };
const label = (s: string) => { const d = parseYmd(s); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${DAYN[d.getDay()]}`; };
const weekStart = (s: string) => { const d = parseYmd(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };

export default function Calendar() {
  const { config: cfg, appointments, blocked } = useStore();
  const today = ymd(new Date());
  const [sel, setSel] = useState(today);
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [view, setView] = useState<'day' | 'week'>('day');
  const [barber, setBarber] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [modal, setModal] = useState<'new' | 'block' | null>(null);

  const list = useMemo(() => appointments.filter((a) => !barber || a.barberId === barber), [appointments, barber]);
  const svc = (id: string) => cfg.services.find((s) => s.id === id);
  const bar = (id: string) => cfg.team.find((b) => b.id === id)?.name ?? '—';
  const on = (date: string) => list.filter((a) => a.date === date).sort((a, b) => a.time.localeCompare(b.time));

  const ws = weekStart(today); const we = new Date(ws); we.setDate(we.getDate() + 6);
  const revenue = appointments.filter((a) => a.status === 'confirmed' && a.date >= ymd(ws) && a.date <= ymd(we)).reduce((n, a) => n + (svc(a.serviceId)?.price ?? 0), 0);
  const stats: [string, string | number][] = [
    ['Bugün', appointments.filter((a) => a.date === today && a.status !== 'cancelled').length],
    ['Bekleyen', appointments.filter((a) => a.status === 'pending').length],
    ['Haftalık tahmini ciro', `${revenue.toLocaleString('tr-TR')} ${cfg.currency}`],
  ];

  const first = (month.getDay() + 6) % 7;
  const cells = Array.from({ length: 42 }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i - first + 1));
  const days = view === 'day' ? [sel] : Array.from({ length: 7 }, (_, i) => { const d = weekStart(sel); d.setDate(d.getDate() + i); return ymd(d); });
  const cur = appointments.find((a) => a.id === openId);

  return (
    <>
      <header className="ad-head"><h1>Takvim</h1>
        <div className="ad-row">
          <button className="btn sm solid" onClick={() => setModal('new')}><Icon n="plus" s={14} />Yeni randevu</button>
          <button className="btn sm" onClick={() => setModal('block')}>Boş saat kapat</button>
        </div></header>

      <div className="ad-stats">{stats.map(([l, v]) => <div className="card" key={l}><span className="eyebrow">{l}</span><strong>{v}</strong></div>)}</div>

      <div className="ad-cal">
        <div className="card">
          <div className="ad-row ad-between">
            <button className="btn sm" aria-label="Önceki ay" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><Icon n="left" s={14} /></button>
            <strong className="ad-serif">{MONTHS[month.getMonth()]} {month.getFullYear()}</strong>
            <button className="btn sm" aria-label="Sonraki ay" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><Icon n="right" s={14} /></button>
          </div>
          <div className="ad-grid" role="grid">
            {DOW.map((d) => <span className="ad-dow" key={d}>{d}</span>)}
            {cells.map((d) => {
              const k = ymd(d); const n = on(k).filter((a) => a.status !== 'cancelled').length;
              const cls = ['ad-day', d.getMonth() !== month.getMonth() && 'out', k === today && 'today', k === sel && 'sel'].filter(Boolean).join(' ');
              return <button key={k} className={cls} onClick={() => setSel(k)} aria-label={`${label(k)}, ${n} randevu`} aria-pressed={k === sel}>{d.getDate()}{n > 0 && <i>{n}</i>}</button>;
            })}
          </div>
        </div>

        <div className="card">
          <div className="ad-row ad-between ad-filters">
            <div className="ad-tabs" role="tablist">
              {(['day', 'week'] as const).map((v) => <button key={v} role="tab" aria-selected={view === v} className={view === v ? 'on' : ''} onClick={() => setView(v)}>{v === 'day' ? 'Gün' : 'Hafta'}</button>)}
            </div>
            <select className="input ad-sel" aria-label="Berber filtresi" value={barber} onChange={(e) => setBarber(e.target.value)}>
              <option value="">Tüm berberler</option>{cfg.team.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          {days.map((k) => (
            <div key={k} className="ad-agenda">
              <h3>{label(k)}{blocked.some((b) => b.date === k && b.time === null) && <small className="err"> · Kapalı</small>}</h3>
              {on(k).length === 0 && <p className="muted ad-empty">Randevu yok.</p>}
              {on(k).map((a) => (
                <button key={a.id} className={`ad-appt ${a.status}`} onClick={() => setOpenId(a.id)}>
                  <b>{a.time}</b><span>{a.name}<small className="muted"> · {svc(a.serviceId)?.name ?? '—'} · {bar(a.barberId)}</small></span><em>{ST[a.status]}</em>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="card ad-sec"><h2>Kapatılan saatler</h2>
        {blocked.length === 0 && <p className="muted">Kapatılmış saat yok.</p>}
        {[...blocked].sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? '')).map((b) => (
          <div className="ad-row ad-between ad-box" key={b.id}>
            <span>{label(b.date)} · {b.time ?? 'Tüm gün'} · {b.barberId ? bar(b.barberId) : 'Tüm berberler'}{b.reason && <small className="muted"> · {b.reason}</small>}</span>
            <button className="btn sm danger" onClick={() => actions.removeBlocked(b.id)}>Kaldır</button>
          </div>
        ))}</section>

      {cur && <Detail a={cur} onClose={() => setOpenId(null)} />}
      {modal === 'new' && <NewAppt date={sel} onClose={() => setModal(null)} />}
      {modal === 'block' && <Block date={sel} onClose={() => setModal(null)} />}
    </>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="ad-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="card ad-dialog" role="dialog" aria-modal="true" aria-label={title}>
        <div className="ad-row ad-between"><h2>{title}</h2><button className="btn sm" aria-label="Kapat" onClick={onClose}><Icon n="x" s={14} /></button></div>
        {children}
      </div>
    </div>
  );
}

function Detail({ a, onClose }: { a: Appointment; onClose: () => void }) {
  const { config: cfg, appointments, blocked } = useStore();
  const [edit, setEdit] = useState(false);
  const [date, setDate] = useState(a.date); const [bid, setBid] = useState(a.barberId); const [time, setTime] = useState(a.time);
  const s = cfg.services.find((x) => x.id === a.serviceId);
  const slots = availableSlots(cfg, appointments.filter((x) => x.id !== a.id), blocked, date, bid, s?.duration ?? cfg.slotMinutes);
  const opts = date === a.date && bid === a.barberId && !slots.includes(a.time) ? [a.time, ...slots] : slots;
  const set = (st: AppointmentStatus) => { actions.updateAppointment(a.id, { status: st }); onClose(); };
  return (
    <Modal title="Randevu" onClose={onClose}>
      <p><strong>{a.name}</strong> · <a className="gold" href={`tel:${a.phone}`}>{a.phone}</a><br />
        <span className="muted">{s?.name} ({s?.price} {cfg.currency}, {s?.duration} dk) · {cfg.team.find((b) => b.id === a.barberId)?.name}<br />{label(a.date)} {a.time} · {ST[a.status]}{a.note && <><br />Not: {a.note}</>}</span></p>
      {edit ? (
        <div className="ad-form">
          <F label="Tarih"><input className="input" type="date" value={date} onChange={(e) => { setDate(e.target.value); setTime(''); }} /></F>
          <F label="Berber"><select className="input" value={bid} onChange={(e) => { setBid(e.target.value); setTime(''); }}>{cfg.team.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></F>
          <F label="Saat"><select className="input" value={time} onChange={(e) => setTime(e.target.value)}><option value="">Seçin</option>{opts.map((t) => <option key={t}>{t}</option>)}</select></F>
          {opts.length === 0 && <span className="err ad-wide">Bu gün/berber için boş saat yok.</span>}
          <div className="ad-wide ad-row"><button className="btn sm solid" disabled={!time || !date} onClick={() => { actions.updateAppointment(a.id, { date, barberId: bid, time }); onClose(); }}>Kaydet</button><button className="btn sm" onClick={() => setEdit(false)}>Vazgeç</button></div>
        </div>
      ) : (
        <div className="ad-row">
          {a.status !== 'confirmed' && <button className="btn sm solid" onClick={() => set('confirmed')}>Onayla</button>}
          {a.status !== 'cancelled' && <button className="btn sm" onClick={() => set('cancelled')}>İptal Et</button>}
          <button className="btn sm" onClick={() => setEdit(true)}>Düzenle</button>
          <button className="btn sm danger" onClick={() => { if (window.confirm('Randevu silinsin mi? Bu işlem geri alınamaz.')) { actions.deleteAppointment(a.id); onClose(); } }}>Sil</button>
        </div>
      )}
    </Modal>
  );
}

function NewAppt({ date: d0, onClose }: { date: string; onClose: () => void }) {
  const { config: cfg, appointments, blocked } = useStore();
  const [f, setF] = useState({ serviceId: cfg.services[0]?.id ?? '', barberId: cfg.team[0]?.id ?? '', date: d0, time: '', name: '', phone: '', note: '' });
  const p = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v, ...(k === 'time' || k === 'name' || k === 'phone' || k === 'note' ? {} : { time: '' }) }));
  const dur = cfg.services.find((s) => s.id === f.serviceId)?.duration ?? cfg.slotMinutes;
  const slots = availableSlots(cfg, appointments, blocked, f.date, f.barberId, dur);
  return (
    <Modal title="Yeni randevu (telefonla)" onClose={onClose}>
      <form className="ad-form" onSubmit={(e) => { e.preventDefault(); const a = actions.addAppointment(f); actions.updateAppointment(a.id, { status: 'confirmed' }); onClose(); }}>
        <F label="Hizmet"><select className="input" value={f.serviceId} onChange={(e) => p('serviceId', e.target.value)}>{cfg.services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></F>
        <F label="Berber"><select className="input" value={f.barberId} onChange={(e) => p('barberId', e.target.value)}>{cfg.team.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></F>
        <F label="Tarih"><input className="input" type="date" required value={f.date} onChange={(e) => p('date', e.target.value)} /></F>
        <F label="Saat"><select className="input" required value={f.time} onChange={(e) => p('time', e.target.value)}><option value="">Seçin</option>{slots.map((t) => <option key={t}>{t}</option>)}</select></F>
        <F label="Ad Soyad"><input className="input" required value={f.name} onChange={(e) => p('name', e.target.value)} /></F>
        <F label="Telefon"><input className="input" type="tel" required value={f.phone} onChange={(e) => p('phone', e.target.value)} /></F>
        <div className="ad-wide"><F label="Not"><input className="input" value={f.note} onChange={(e) => p('note', e.target.value)} /></F></div>
        {slots.length === 0 && <span className="err ad-wide">Bu gün/berber için boş saat yok.</span>}
        <div className="ad-wide ad-row"><button className="btn solid" type="submit">Randevuyu ekle</button></div>
      </form>
    </Modal>
  );
}

function Block({ date: d0, onClose }: { date: string; onClose: () => void }) {
  const { config: cfg } = useStore();
  const [date, setDate] = useState(d0); const [barberId, setB] = useState(''); const [time, setTime] = useState(''); const [reason, setR] = useState('');
  const h = cfg.hours[parseYmd(date).getDay()];
  const times: string[] = []; if (h) for (let t = toMin(h.open); t < toMin(h.close); t += cfg.slotMinutes) times.push(fromMin(t));
  return (
    <Modal title="Boş saat kapat" onClose={onClose}>
      <form className="ad-form" onSubmit={(e) => { e.preventDefault(); actions.addBlocked({ date, time: time || null, barberId: barberId || null, reason }); onClose(); }}>
        <F label="Tarih"><input className="input" type="date" required value={date} onChange={(e) => { setDate(e.target.value); setTime(''); }} /></F>
        <F label="Berber"><select className="input" value={barberId} onChange={(e) => setB(e.target.value)}><option value="">Tüm berberler</option>{cfg.team.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></F>
        <F label="Saat"><select className="input" value={time} onChange={(e) => setTime(e.target.value)}><option value="">Tüm gün</option>{times.map((t) => <option key={t}>{t}</option>)}</select></F>
        <F label="Sebep (isteğe bağlı)"><input className="input" value={reason} onChange={(e) => setR(e.target.value)} /></F>
        <div className="ad-wide ad-row"><button className="btn solid" type="submit">Kapat</button></div>
      </form>
    </Modal>
  );
}
