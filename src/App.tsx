import type React from 'react';
import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useStore } from './lib/store';
import Home from './pages/Home';
import Book from './pages/Book';
import Login from './pages/Login';
import Admin from './pages/admin/Admin';

function RequireAuth({ children }: { children: React.ReactElement }) {
  const { session } = useStore();
  return session ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { config } = useStore();
  const { pathname } = useLocation();
  useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty('--accent', config.theme.accent);
    r.setProperty('--bg', config.theme.bg);
    r.setProperty('--fg', config.theme.fg);
    document.title = `${config.brand.name} · ${config.brand.tagline}`;
  }, [config]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/book" element={<Book />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin/*" element={<RequireAuth><Admin /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
