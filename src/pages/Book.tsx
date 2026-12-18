import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import SiteNav from '../components/SiteNav';
import { actions, useStore } from '../lib/store';
import { availableSlots, fromMin, parseYmd, toMin, ymd } from '../lib/slots';
import type { Appointment } from '../lib/types';
import './book.css';

const ANY = 'any';
const STEPS = ['Hizmet', 'Berber', 'Zaman', 'Bilgiler'];
const DAYS_TR = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const MONTHS_TR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

const fmtDate = (s: string) => {
  const d = parseYmd(s);
  return `${d.getDate()} ${MONTHS_TR[d.getMonth()]} ${d.getFullYear()}, ${DAYS_TR[d.getDay()]}`;
};

/** Accepts 05xx…, 5xx…, +90 5xx…; returns 10 digits or null. */
const normPhone = (p: string) => {
  const d = p.replace(/\D/g, '').replace(/^(90|0)/, '');
  return /^5\d{9}$/.test(d) ? d : null;
};

/** Floating local time (no TZ) so the event lands at the shop's wall-clock time. */
function icsBlob(a: { date: string; time: string; duration: number; title: string; where: string }) {
  const stamp = (date: string, min: number) => `${date.replace(/-/g, '')}T${fromMin(min).replace(':', '')}00`;
  const start = toMin(a.time);
  const esc = (s: string) => s.replace(/([,;\\])/g, '\\$1');
  const body = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BRS//TR', 'BEGIN:VEVENT',
    `UID:${Date.now()}@brs`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART:${stamp(a.date, start)}`, `DTEND:${stamp(a.date, start + a.duration)}`,
    `SUMMARY:${esc(a.title)}`, `LOCATION:${esc(a.where)}`, 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  return new Blob([body], { type: 'text/calendar;charset=utf-8' });
}

export default function Book() {
  const { config, appointments, blocked } = useStore();
  const [params] = useSearchParams();
  const reduce = useReducedMotion();

  const [serviceId, setServiceId] = useState(() => config.services.find((s) => s.id === params.get('service'))?.id ?? '');
  const [barberId, setBarberId] = useState(() => (config.team.some((b) => b.id === params.get('barber')) ? params.get('barber')! : ''));
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [errs, setErrs] = useState<{ name?: string; phone?: string }>({});
  const [step, setStep] = useState(() => {
    const hasS = config.services.some((s) => s.id === params.get('service'));
    const hasB = config.team.some((b) => b.id === params.get('barber'));
    return hasS ? (hasB ? 2 : 1) : 0;
  });
  const [dir, setDir] = useState(1);
  const [done, setDone] = useState<Appointment | null>(null);

  const service = config.services.find((s) => s.id === serviceId);
  const days = useMemo(() => Array.from({ length: 30 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; }), []);

  /** time -> first barber free at that time (honours the chosen barber, or any). */
  const slotMap = useMemo(() => {
    const m = new Map<string, string>();
    if (!service || !date || !barberId) return m;
    const ids = barberId === ANY ? config.team.map((b) => b.id) : [barberId];
    for (const id of ids) for (const t of availableSlots(config, appointments, blocked, date, id, service.duration)) if (!m.has(t)) m.set(t, id);
    return new Map([...m].sort(([a], [b]) => toMin(a) - toMin(b)));
  }, [config, appointments, blocked, service, date, barberId]);

  const resolvedBarber = config.team.find((b) => b.id === (barberId === ANY ? slotMap.get(time) : barberId));
  const canNext = [!!service, !!barberId, !!date && !!time && slotMap.has(time), true][step];

  const go = (n: number) => { setDir(n > step ? 1 : -1); setStep(n); };
  const next = () => {
    if (step < 3) return go(step + 1);
    const e: typeof errs = {};
    if (name.trim().length < 2) e.name = 'Lütfen adınızı ve soyadınızı yazın.';
    const p = normPhone(phone);
    if (!p) e.phone = 'Geçerli bir cep numarası girin (örn. 0532 123 45 67).';
    setErrs(e);
    if (e.name || e.phone || !service || !resolvedBarber) return;
    setDone(actions.addAppointment({ serviceId: service.id, barberId: resolvedBarber.id, date, time, name: name.trim(), phone: p!, note: note.trim() }));
  };

  const download = () => {
    if (!service || !done) return;
    const url = URL.createObjectURL(icsBlob({
      date: done.date, time: done.time, duration: service.duration,
      title: `${config.brand.name}: ${service.name}`, where: config.contact.address,
    }));
    const a = document.createElement('a');
    a.href = url; a.download = 'randevu.ics'; a.click();
    URL.revokeObjectURL(url);
  };

  const money = (n: number) => `${n.toLocaleString('tr-TR')} ${config.currency}`;
  const motionProps = reduce
    ? {}
    : { initial: { opacity: 0, x: 40 * dir }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -40 * dir }, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } };

  /* ---------- confirmation ---------- */
  if (done && service) {
    const b = config.team.find((t) => t.id === done.barberId);
    return (
      <>
        <SiteNav />
        <main className="book container">
          <motion.section className="book-done" {...(reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6 } })}>
            <span className="book-seal" aria-hidden="true" />
            <p className="eyebrow">Talebiniz alındı</p>
            <h1 className="h2">Görüşmek üzere, {done.name.split(' ')[0]}.</h1>
            <p className="muted">Randevunuz onay için {config.brand.name} ekibine iletildi. Hatırlatma için sizi arayabiliriz.</p>
            <dl className="book-rows">
              <div><dt>Hizmet</dt><dd>{service.name}</dd></div>
              <div><dt>Berber</dt><dd>{b?.name}</dd></div>
              <div><dt>Tarih</dt><dd>{fmtDate(done.date)}</dd></div>
              <div><dt>Saat</dt><dd>{done.time} · {service.duration} dk</dd></div>
              <div><dt>Tutar</dt><dd className="gold">{money(service.price)}</dd></div>
              <div><dt>Adres</dt><dd>{config.contact.address}</dd></div>
            </dl>
            <div className="book-actions">
              <button type="button" className="btn solid" onClick={download}>Takvime ekle</button>
              <Link to="/" className="btn">Ana sayfaya dön</Link>
            </div>
          </motion.section>
        </main>
      </>
    );
  }

  /* ---------- wizard ---------- */
  return (
    <>
      <SiteNav />
      <main className="book container">
        <header className="book-head">
          <p className="eyebrow">Randevu</p>
          <h1 className="h2">Size ayrılmış saati seçin</h1>
        </header>

        <ol className="book-steps" aria-label="Randevu adımları">
          {STEPS.map((s, i) => (
            <li key={s} className={i === step ? 'on' : i < step ? 'past' : ''} aria-current={i === step ? 'step' : undefined}>
              <span>{i + 1}</span>{s}
            </li>
          ))}
        </ol>
        <div className="book-bar" role="progressbar" aria-valuemin={1} aria-valuemax={4} aria-valuenow={step + 1}><i style={{ width: `${((step + 1) / 4) * 100}%` }} /></div>

        <div className="book-grid">
          <section className="book-main" aria-labelledby="book-step-title">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step} {...motionProps}>
                <h2 id="book-step-title" className="book-title">{['Hizmetinizi seçin', 'Berberinizi seçin', 'Gün ve saat seçin', 'İletişim bilgileriniz'][step]}</h2>

                {step === 0 && (
                  <div className="book-cards" role="radiogroup" aria-labelledby="book-step-title">
                    {config.services.map((s) => (
                      <button key={s.id} type="button" role="radio" aria-checked={serviceId === s.id} className={`book-card${serviceId === s.id ? ' sel' : ''}`}
                        onClick={() => { setServiceId(s.id); setTime(''); }}>
                        <strong>{s.name}</strong>
                        <span className="muted">{s.desc}</span>
                        <em>{money(s.price)} <small>· {s.duration} dk</small></em>
                      </button>
                    ))}
                  </div>
                )}

                {step === 1 && (
                  <div className="book-cards" role="radiogroup" aria-labelledby="book-step-title">
                    <button type="button" role="radio" aria-checked={barberId === ANY} className={`book-card${barberId === ANY ? ' sel' : ''}`} onClick={() => { setBarberId(ANY); setTime(''); }}>
                      <strong>Fark etmez</strong>
                      <span className="muted">Seçtiğiniz saatte müsait olan ilk berber ile.</span>
                    </button>
                    {config.team.map((b) => (
                      <button key={b.id} type="button" role="radio" aria-checked={barberId === b.id} className={`book-card${barberId === b.id ? ' sel' : ''}`} onClick={() => { setBarberId(b.id); setTime(''); }}>
                        <strong>{b.name}</strong>
                        <span className="gold book-sub">{b.title}</span>
                        <span className="muted">{b.bio}</span>
                      </button>
                    ))}
                  </div>
                )}

                {step === 2 && (
                  <>
                    <div className="book-days" role="radiogroup" aria-label="Gün seçin">
                      {days.map((d) => {
                        const v = ymd(d); const closed = !config.hours[d.getDay()];
                        return (
                          <button key={v} type="button" role="radio" aria-checked={date === v} disabled={closed} aria-label={closed ? `${fmtDate(v)}, kapalı` : fmtDate(v)}
                            className={`book-day${date === v ? ' sel' : ''}`} onClick={() => { setDate(v); setTime(''); }}>
                            <small>{DAYS_TR[d.getDay()]}</small><b>{d.getDate()}</b><small>{MONTHS_TR[d.getMonth()]}</small>
                          </button>
                        );
                      })}
                    </div>
                    <div aria-live="polite" className="book-slots-wrap">
                      {!date ? <p className="muted">Önce bir gün seçin.</p>
                        : slotMap.size === 0 ? <p className="book-empty">Bu gün dolu. Lütfen başka bir gün seçin.</p>
                        : (
                          <div className="book-slots" role="radiogroup" aria-label={`${fmtDate(date)} için saatler`}>
                            {[...slotMap.keys()].map((t) => (
                              <button key={t} type="button" role="radio" aria-checked={time === t} className={`book-slot${time === t ? ' sel' : ''}`} onClick={() => setTime(t)}>{t}</button>
                            ))}
                          </div>
                        )}
                    </div>
                  </>
                )}

                {step === 3 && (
                  <form className="book-form" noValidate onSubmit={(e) => { e.preventDefault(); next(); }}>
                    <label className="field"><span>Ad Soyad</span>
                      <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" aria-invalid={!!errs.name} aria-describedby={errs.name ? 'e-name' : undefined} />
                      {errs.name && <span id="e-name" className="err" role="alert">{errs.name}</span>}
                    </label>
                    <label className="field"><span>Telefon</span>
                      <input className="input" type="tel" inputMode="tel" placeholder="0532 123 45 67" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" aria-invalid={!!errs.phone} aria-describedby={errs.phone ? 'e-phone' : undefined} />
                      {errs.phone && <span id="e-phone" className="err" role="alert">{errs.phone}</span>}
                    </label>
                    <label className="field"><span>Not (isteğe bağlı)</span>
                      <textarea className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} />
                    </label>
                  </form>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="book-nav">
              <button type="button" className="btn" onClick={() => go(step - 1)} disabled={step === 0}>Geri</button>
              <button type="button" className="btn solid" onClick={next} disabled={!canNext}>{step === 3 ? 'Randevuyu Onayla' : 'Devam'}</button>
            </div>
          </section>

          <aside className="book-sum card" aria-label="Randevu özeti">
            <p className="eyebrow">Özet</p>
            <dl className="book-rows">
              <div><dt>Hizmet</dt><dd>{service?.name ?? '—'}</dd></div>
              <div><dt>Berber</dt><dd>{barberId === ANY ? (resolvedBarber?.name ?? 'Fark etmez') : (config.team.find((b) => b.id === barberId)?.name ?? '—')}</dd></div>
              <div><dt>Tarih</dt><dd>{date ? fmtDate(date) : '—'}</dd></div>
              <div><dt>Saat</dt><dd>{time || '—'}</dd></div>
            </dl>
            <div className="book-total"><span>Toplam</span><b>{service ? money(service.price) : '—'}</b></div>
          </aside>
        </div>
      </main>
    </>
  );
}
