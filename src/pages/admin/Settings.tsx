import { useState } from 'react';
import { defaultConfig } from '../../config/shop';
import { actions, getState } from '../../lib/store';
import { F, SaveBar, useDraft } from './ui';

const DAYS: [number, string][] = [[1, 'Pazartesi'], [2, 'Salı'], [3, 'Çarşamba'], [4, 'Perşembe'], [5, 'Cuma'], [6, 'Cumartesi'], [0, 'Pazar']];

export default function Settings() {
  const { d, setD, up, save, ok } = useDraft();
  const [email, setEmail] = useState(getState().admin.email);
  const [pw, setPw] = useState('');
  const [acc, setAcc] = useState('');
  const theme = (k: 'accent' | 'bg' | 'fg', v: string) => { const n = structuredClone(d); n.theme[k] = v; save(n); }; // saved at once: live preview
  const setAcct = () => {
    if (!email.includes('@') || pw.length < 6) { setAcc('Geçerli e-posta ve en az 6 karakterli şifre girin.'); return; }
    actions.setAdmin(email, pw); setPw(''); setAcc('Yönetici bilgileri güncellendi.');
  };
  return (
    <>
      <header className="ad-head"><h1>Ayarlar</h1></header>
      <section className="card ad-sec"><h2>Marka</h2>
        <div className="ad-form">
          <F label="Dükkan adı"><input className="input" value={d.brand.name} onChange={(e) => up((c) => { c.brand.name = e.target.value; })} /></F>
          <F label="Slogan"><input className="input" value={d.brand.tagline} onChange={(e) => up((c) => { c.brand.tagline = e.target.value; })} /></F>
          <F label="Kuruluş yılı"><input className="input" value={d.brand.est} onChange={(e) => up((c) => { c.brand.est = e.target.value; })} /></F>
          <F label="Para birimi"><input className="input" value={d.currency} maxLength={4} onChange={(e) => up((c) => { c.currency = e.target.value; })} /></F>
        </div></section>

      <section className="card ad-sec"><h2>Tema renkleri <small className="muted">(anında uygulanır)</small></h2>
        <div className="ad-form">
          {([['accent', 'Vurgu'], ['bg', 'Arka plan'], ['fg', 'Yazı']] as const).map(([k, l]) => (
            <F key={k} label={l}><input className="input ad-color" type="color" value={d.theme[k]} onChange={(e) => theme(k, e.target.value)} /></F>
          ))}
        </div></section>

      <section className="card ad-sec"><h2>Çalışma saatleri</h2>
        <F label="Randevu aralığı (dk)">
          <select className="input" value={d.slotMinutes} onChange={(e) => up((c) => { c.slotMinutes = Number(e.target.value); })}>
            {[10, 15, 20, 30, 45, 60].map((m) => <option key={m} value={m}>{m}</option>)}
          </select></F>
        {DAYS.map(([n, name]) => {
          const h = d.hours[n];
          return (
            <div className="ad-row ad-hours" key={n}>
              <strong>{name}</strong>
              <label className="ad-check"><input type="checkbox" checked={!h} onChange={(e) => up((c) => { c.hours[n] = e.target.checked ? null : { open: '10:00', close: '20:00' }; })} />Kapalı</label>
              {h && <>
                <input className="input" type="time" aria-label={`${name} açılış`} value={h.open} onChange={(e) => up((c) => { c.hours[n]!.open = e.target.value; })} />
                <input className="input" type="time" aria-label={`${name} kapanış`} value={h.close} onChange={(e) => up((c) => { c.hours[n]!.close = e.target.value; })} />
              </>}
            </div>
          );
        })}</section>

      <section className="card ad-sec"><h2>Yönetici hesabı</h2>
        <div className="ad-form">
          <F label="E-posta"><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></F>
          <F label="Yeni şifre"><input className="input" type="password" value={pw} autoComplete="new-password" onChange={(e) => setPw(e.target.value)} /></F>
        </div>
        <div className="ad-row"><button className="btn sm" onClick={setAcct}>Hesabı güncelle</button>{acc && <span className={acc.startsWith('Yönetici') ? 'ad-saved' : 'err'} role="status">{acc}</span>}</div></section>

      <section className="card ad-sec"><h2>Varsayılana sıfırla</h2>
        <p className="muted">Tüm içerik, hizmet, ekip ve ayarlar demo değerlerine döner. Randevular korunur.</p>
        <div><button className="btn sm danger" onClick={() => { if (window.confirm('Tüm içerik ve ayarlar varsayılana dönsün mü?')) { actions.resetConfig(); setD(defaultConfig); } }}>Varsayılana sıfırla</button></div></section>
      <SaveBar ok={ok} onSave={() => save()} />
    </>
  );
}
