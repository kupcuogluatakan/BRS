import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { actions, useStore } from '../../lib/store';
import Calendar from './Calendar';
import { Services, Team } from './Catalog';
import Content from './Content';
import Settings from './Settings';
import { Icon } from './ui';
import './admin.css';

const NAV = [['/admin', 'Takvim', 'cal'], ['/admin/services', 'Hizmetler', 'scissors'], ['/admin/team', 'Ekip', 'team'], ['/admin/content', 'Görseller & İçerik', 'image'], ['/admin/settings', 'Ayarlar', 'gear']] as const;

export default function Admin() {
  const { config } = useStore();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  return (
    <div className="ad">
      <div className="ad-top">
        <button className="btn sm" aria-label="Menü" aria-expanded={open} onClick={() => setOpen(!open)}><Icon n={open ? 'x' : 'menu'} /></button>
        <strong className="ad-serif">{config.brand.name}</strong>
      </div>
      <aside className={`ad-side${open ? ' open' : ''}`}>
        <div className="ad-brand"><span className="eyebrow">Yönetim</span><strong className="ad-serif">{config.brand.name}</strong></div>
        <nav aria-label="Yönetim menüsü">
          {NAV.map(([to, l, i]) => <NavLink key={to} to={to} end={to === '/admin'}><Icon n={i} />{l}</NavLink>)}
        </nav>
        <div className="ad-side-foot">
          <Link to="/"><Icon n="eye" />Siteyi Gör</Link>
          <button onClick={() => { actions.logout(); nav('/login'); }}><Icon n="out" />Çıkış</button>
        </div>
      </aside>
      <main className="ad-main">
        <Routes>
          <Route index element={<Calendar />} />
          <Route path="services" element={<Services />} />
          <Route path="team" element={<Team />} />
          <Route path="content" element={<Content />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}
