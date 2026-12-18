import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../lib/store';
import './sitenav.css';

const links = [['#hizmetler', 'Hizmetler'], ['#ekip', 'Ekip'], ['#galeri', 'Galeri'], ['#iletisim', 'İletişim']];

export default function SiteNav() {
  const { config, session } = useStore();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 24);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  const close = () => setOpen(false);
  // HashRouter: plain "#x" would change the route, so scroll to the section manually.
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); close(); document.getElementById(id.slice(1))?.scrollIntoView({ behavior: 'smooth' }); };
  return (
    <header className={`snav${solid ? ' solid' : ''}${open ? ' open' : ''}`}>
      <div className="snav-in container">
        <Link to="/" className="snav-brand" onClick={close} aria-label={`${config.brand.name} ana sayfa`}>{config.brand.name}</Link>
        <nav className="snav-links" id="snav-menu" aria-label="Ana menü">
          {links.map(([h, l]) => <a key={h} href={h} onClick={go(h)}>{l}</a>)}
          <Link to="/book" className="btn solid sm" onClick={close}>Randevu Al</Link>
          {session ? <Link to="/admin" className="btn sm" onClick={close}>Yönetim</Link> : <Link to="/login" className="btn sm" onClick={close}>Giriş</Link>}
        </nav>
        <button className="snav-burger" aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={open} aria-controls="snav-menu" onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}
