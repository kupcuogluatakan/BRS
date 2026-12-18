import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { actions, useStore } from '../lib/store';
import './login.css';

export default function Login() {
  const { session, config } = useStore();
  const nav = useNavigate();
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState('');
  if (session) return <Navigate to="/admin" replace />;
  return (
    <main className="lg">
      <form className="card lg-card" onSubmit={(e) => { e.preventDefault(); if (actions.login(email, pw)) nav('/admin'); else setErr('E-posta veya şifre hatalı.'); }}>
        <span className="eyebrow">Yönetim Paneli</span>
        <h1>{config.brand.name}</h1>
        <label className="field"><span>E-posta</span><input className="input" type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="field"><span>Şifre</span><input className="input" type="password" required autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} /></label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn solid" type="submit">Giriş Yap</button>
        <p className="muted lg-hint">Demo: admin@brs.demo / brs2026</p>
        <Link className="gold lg-back" to="/">← Siteye dön</Link>
      </form>
    </main>
  );
}
