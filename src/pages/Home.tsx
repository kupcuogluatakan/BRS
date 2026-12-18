import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform, useMotionValue } from 'framer-motion';
import { useStore } from '../lib/store';
import SiteNav from '../components/SiteNav';
import { Scissors, Razor, Comb, Img } from '../components/art';
import './home.css';

const DAYS = [[1, 'Pazartesi'], [2, 'Salı'], [3, 'Çarşamba'], [4, 'Perşembe'], [5, 'Cuma'], [6, 'Cumartesi'], [0, 'Pazar']] as const;

/** Drifts + rotates with page scroll at its own speed; static under reduced motion. */
function Float({ speed = 0.1, rot = 0, className, children }: { speed?: number; rot?: number; className?: string; children: ReactNode }) {
  const { scrollY } = useScroll();
  const reduce = useReducedMotion();
  const y = useTransform(scrollY, (v) => (reduce ? 0 : v * speed));
  const r = useTransform(scrollY, (v) => (reduce ? 0 : v * rot));
  return <motion.div className={className} style={{ y, rotate: r }} aria-hidden="true">{children}</motion.div>;
}

/** Scissors whose blades open/close as the page scrolls. */
function ScrollScissors({ speed, rot, className, base = 8, amp = 22 }: { speed?: number; rot?: number; className?: string; base?: number; amp?: number }) {
  const { scrollY } = useScroll();
  const reduce = useReducedMotion();
  const open = useTransform(scrollY, (v) => (reduce ? base + amp / 2 : base + amp * (0.5 + 0.5 * Math.sin(v / 180))));
  return <Float speed={speed} rot={rot} className={className}><Scissors open={open} /></Float>;
}

function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 48 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

function CountUp({ value }: { value: string }) {
  const m = value.match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/);
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  const target = m ? parseFloat(m[2].replace(',', '.')) : 0;
  useEffect(() => {
    if (!seen || !m) return;
    if (reduce) { setN(target); return; }
    const c = animate(0, target, { duration: 1.8, ease: 'easeOut', onUpdate: (v) => setN(v) });
    return () => c.stop();
  }, [seen]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!m) return <span>{value}</span>;
  return <span ref={ref}>{m[1]}{Math.round(n)}{m[3]}</span>;
}

/** Gold line that is "cut" by a scissor pair travelling along it as the divider scrolls through. */
function CutDivider() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end 55%'] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const line = useTransform(p, (v) => (reduce ? 1 : v));
  const shift = useTransform(p, (v) => (reduce ? '0%' : `${(v - 1) * 100}%`));
  const open = useTransform(p, (v) => (reduce ? 10 : 6 + 20 * Math.abs(Math.sin(v * 22))));
  return (
    <div className="cut" ref={ref} aria-hidden="true">
      <motion.span className="cut-line" style={{ scaleX: line }} />
      {!reduce && (
        <motion.div className="cut-track" style={{ x: shift }}>
          <div className="cut-sc"><Scissors open={open} /></div>
        </motion.div>
      )}
    </div>
  );
}

function Lightbox({ items, index, onClose, setIndex }: { items: string[]; index: number; onClose: () => void; setIndex: (i: number) => void }) {
  const n = items.length;
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setIndex((index + 1) % n);
      if (e.key === 'ArrowLeft') setIndex((index - 1 + n) % n);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [index, n, onClose, setIndex]);
  return (
    <div className="lb" role="dialog" aria-modal="true" aria-label="Galeri görüntüleyici" onClick={onClose}>
      <div className="lb-img" onClick={(e) => e.stopPropagation()}><Img src={items[index]} seed={index} alt={`Galeri ${index + 1}`} /></div>
      <button className="lb-btn lb-x" aria-label="Kapat" autoFocus onClick={onClose}>×</button>
      <button className="lb-btn lb-p" aria-label="Önceki" onClick={(e) => { e.stopPropagation(); setIndex((index - 1 + n) % n); }}>‹</button>
      <button className="lb-btn lb-n" aria-label="Sonraki" onClick={(e) => { e.stopPropagation(); setIndex((index + 1) % n); }}>›</button>
    </div>
  );
}

export default function Home() {
  const { config: c } = useStore();
  const reduce = useReducedMotion();
  const [lb, setLb] = useState<number | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const titleY = useTransform(scrollYProgress, (v) => (reduce ? 0 : v * 160));
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0]);
  const bgY = useTransform(scrollYProgress, (v) => (reduce ? 0 : v * 260));
  const heroOpen = useTransform(scrollYProgress, (v) => (reduce ? 14 : 6 + v * 50));
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 }), sy = useSpring(my, { stiffness: 60, damping: 18 });
  const tiltY = useTransform(sx, (v) => v * 8), tiltX = useTransform(sy, (v) => v * -6);
  const onMove = (e: React.MouseEvent) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const marquee = [c.brand.tagline, ...c.services.map((s) => s.name)];
  const gallery = c.gallery;

  return (
    <div className="home">
      <SiteNav />

      <section className="hero" ref={heroRef} onMouseMove={onMove}>
        <motion.div className="hero-bg" style={{ y: bgY }} aria-hidden="true">
          {c.hero.image && <Img src={c.hero.image} alt="" className="hero-photo" />}
          <div className="hero-vignette" />
        </motion.div>
        <motion.div className="hero-big" style={{ rotateX: tiltX, rotateY: tiltY, y: bgY }} aria-hidden="true">
          <Scissors open={heroOpen} />
        </motion.div>
        <Float speed={-0.18} rot={0.04} className="fl fl-razor"><Razor /></Float>
        <Float speed={0.22} rot={-0.05} className="fl fl-comb"><Comb /></Float>
        <ScrollScissors speed={0.35} rot={0.07} className="fl fl-sm" />
        <motion.div className="container hero-in" style={{ y: titleY, opacity: fade }}>
          <motion.p className="eyebrow" initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.1 }}>{c.hero.eyebrow}</motion.p>
          <motion.h1 className="display hero-title" initial={reduce ? false : { opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}>{c.hero.title}</motion.h1>
          <motion.p className="hero-sub muted" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.7 }}>{c.hero.subtitle}</motion.p>
          <motion.div className="hero-cta" initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.95 }}>
            <Link to="/book" className="btn solid">{c.hero.cta}</Link>
            <a href="#hizmetler" className="btn" onClick={(e) => { e.preventDefault(); document.getElementById('hizmetler')?.scrollIntoView({ behavior: 'smooth' }); }}>Hizmetler</a>
          </motion.div>
        </motion.div>
        <div className="scrollcue" aria-hidden="true"><span /></div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((k) => <div key={k} className="marquee-set">{marquee.map((m, i) => <span key={i}>{m}<i /></span>)}</div>)}
        </div>
      </div>

      <section className="sec about" id="hakkimizda">
        <ScrollScissors speed={-0.12} rot={0.03} className="fl fl-about" base={4} amp={26} />
        <div className="container about-grid">
          <Reveal className="about-img"><Float speed={0.05}><div className="frame"><Img src={c.about.image} fallbackKind="portrait" seed={1} alt={c.brand.name} /></div></Float></Reveal>
          <Reveal delay={0.15}>
            <p className="eyebrow">Est. {c.brand.est}</p>
            <h2 className="h2">{c.about.title}</h2>
            <p className="muted about-text">{c.about.text}</p>
            <dl className="stats">
              {c.about.stats.map((s) => <div key={s.label}><dt className="stat-v"><CountUp value={s.value} /></dt><dd className="stat-l">{s.label}</dd></div>)}
            </dl>
          </Reveal>
        </div>
      </section>

      <CutDivider />

      <section className="sec" id="hizmetler">
        <div className="container">
          <Reveal><p className="eyebrow">Hizmetler</p><h2 className="h2">Ritüelin parçaları</h2></Reveal>
          <ul className="services">
            {c.services.map((s, i) => (
              <li key={s.id}>
                <Reveal delay={(i % 3) * 0.08} className="svc">
                  <div className="svc-top"><h3 className="svc-name">{s.name}</h3><span className="svc-price">{s.price} {c.currency}</span></div>
                  <p className="muted svc-desc">{s.desc}</p>
                  <div className="svc-foot"><span className="eyebrow muted">{s.duration} dk</span><Link to={`/book?service=${s.id}`} className="btn sm">Randevu Al</Link></div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec team" id="ekip">
        <Float speed={0.1} rot={-0.03} className="fl fl-team"><Razor /></Float>
        <div className="container">
          <Reveal><p className="eyebrow">Ekip</p><h2 className="h2">Ellerindeki sanat</h2></Reveal>
          <ul className="barbers">
            {c.team.map((b, i) => (
              <li key={b.id}>
                <Reveal delay={(i % 4) * 0.08}>
                  <div className="b-photo"><Img src={b.photo} fallbackKind="portrait" seed={i + 2} alt={b.name} /></div>
                  <h3 className="b-name">{b.name}</h3>
                  <p className="eyebrow">{b.title}</p>
                  <p className="muted b-bio">{b.bio}</p>
                  <Link to={`/book?barber=${b.id}`} className="btn sm">{b.name.split(' ')[0]} ile Randevu</Link>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CutDivider />

      <section className="sec" id="galeri">
        <div className="container">
          <Reveal><p className="eyebrow">Galeri</p><h2 className="h2">Atölyeden kareler</h2></Reveal>
          <ul className="gallery">
            {gallery.map((g, i) => (
              <li key={i} className={i % 5 === 0 ? 'wide' : ''}>
                <Reveal delay={(i % 3) * 0.07}>
                  <button className="g-item" aria-label={`Görseli büyüt ${i + 1}`} onClick={() => setLb(i)}><Img src={g} seed={i} alt="" /></button>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec testi">
        <ScrollScissors speed={0.15} rot={-0.04} className="fl fl-testi" base={6} amp={20} />
        <div className="container">
          <Reveal><p className="eyebrow">Yorumlar</p><h2 className="h2">Misafirlerimiz anlatıyor</h2></Reveal>
          <ul className="quotes">
            {c.testimonials.map((t, i) => (
              <li key={i}>
                <Reveal delay={i * 0.1} className="quote">
                  <div className="stars" role="img" aria-label={`${t.rating} / 5 yıldız`}>{Array.from({ length: 5 }, (_, k) => <svg key={k} viewBox="0 0 20 20" className={k < t.rating ? 'on' : ''}><path d="M10 1.5l2.6 5.6 6 .7-4.5 4.1 1.2 6L10 15l-5.3 2.9 1.2-6L1.4 7.8l6-.7z" /></svg>)}</div>
                  <p className="q-text">“{t.text}”</p>
                  <p className="eyebrow">{t.name}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec contact" id="iletisim">
        <div className="container contact-grid">
          <Reveal>
            <p className="eyebrow">Çalışma Saatleri</p>
            <h2 className="h2">Sizi bekliyoruz</h2>
            <table className="hours"><tbody>
              {DAYS.map(([d, name]) => { const h = c.hours[d]; return <tr key={d}><th scope="row">{name}</th><td>{h ? `${h.open} – ${h.close}` : 'Kapalı'}</td></tr>; })}
            </tbody></table>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="eyebrow">İletişim</p>
            <address className="addr">
              <p>{c.contact.address}</p>
              <p><a href={`tel:${c.contact.phone.replace(/\s/g, '')}`}>{c.contact.phone}</a></p>
              <p><a href={`mailto:${c.contact.email}`}>{c.contact.email}</a></p>
              <p className="gold">{c.contact.instagram}</p>
            </address>
            <div className="hero-cta"><Link to="/book" className="btn solid">Randevu Al</Link><a href={c.contact.mapUrl} target="_blank" rel="noreferrer" className="btn">Yol Tarifi</a></div>
          </Reveal>
        </div>
      </section>

      <footer className="foot">
        <div className="container foot-in">
          <span className="snav-brand">{c.brand.name}</span>
          <span className="muted">© {new Date().getFullYear()} {c.brand.name} · {c.brand.tagline}</span>
          <Link to="/login" className="foot-admin">Yönetici girişi</Link>
        </div>
      </footer>

      {lb !== null && <Lightbox items={gallery} index={lb} setIndex={setLb} onClose={() => setLb(null)} />}
    </div>
  );
}
