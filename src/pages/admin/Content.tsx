import { F, Icon, ImageField, SaveBar, useDraft } from './ui';

export default function Content() {
  const { d, up, save, ok } = useDraft();
  return (
    <>
      <header className="ad-head"><h1>Görseller &amp; İçerik</h1></header>
      <section className="card ad-sec"><h2>Ana görsel (Hero)</h2>
        <ImageField label="Hero görseli" value={d.hero.image} onChange={(v) => up((c) => { c.hero.image = v; })} />
        <div className="ad-form">
          <F label="Üst başlık"><input className="input" value={d.hero.eyebrow} onChange={(e) => up((c) => { c.hero.eyebrow = e.target.value; })} /></F>
          <F label="Buton yazısı"><input className="input" value={d.hero.cta} onChange={(e) => up((c) => { c.hero.cta = e.target.value; })} /></F>
          <div className="ad-wide"><F label="Başlık (satır sonu = yeni satır)"><textarea className="input" value={d.hero.title} onChange={(e) => up((c) => { c.hero.title = e.target.value; })} /></F></div>
          <div className="ad-wide"><F label="Alt metin"><textarea className="input" value={d.hero.subtitle} onChange={(e) => up((c) => { c.hero.subtitle = e.target.value; })} /></F></div>
        </div></section>

      <section className="card ad-sec"><h2>Hakkımızda</h2>
        <ImageField label="Hakkımızda görseli" value={d.about.image} onChange={(v) => up((c) => { c.about.image = v; })} />
        <div className="ad-form">
          <div className="ad-wide"><F label="Başlık"><input className="input" value={d.about.title} onChange={(e) => up((c) => { c.about.title = e.target.value; })} /></F></div>
          <div className="ad-wide"><F label="Metin"><textarea className="input" value={d.about.text} onChange={(e) => up((c) => { c.about.text = e.target.value; })} /></F></div>
        </div>
        <h3>İstatistikler</h3>
        {d.about.stats.map((s, i) => (
          <div className="ad-row ad-stat" key={i}>
            <F label="Değer"><input className="input" value={s.value} onChange={(e) => up((c) => { c.about.stats[i].value = e.target.value; })} /></F>
            <F label="Etiket"><input className="input" value={s.label} onChange={(e) => up((c) => { c.about.stats[i].label = e.target.value; })} /></F>
            <button className="btn sm danger" aria-label="İstatistiği sil" onClick={() => up((c) => { c.about.stats.splice(i, 1); })}><Icon n="trash" s={14} /></button>
          </div>
        ))}
        <div><button className="btn sm" onClick={() => up((c) => { c.about.stats.push({ value: '0', label: 'Etiket' }); })}><Icon n="plus" s={14} />İstatistik ekle</button></div></section>

      <section className="card ad-sec"><h2>Galeri</h2>
        {d.gallery.map((g, i) => (
          <ImageField key={i} label={`Galeri ${i + 1}`} value={g} onChange={(v) => up((c) => { c.gallery[i] = v; })} onRemove={() => up((c) => { c.gallery.splice(i, 1); })} />
        ))}
        <div><button className="btn sm" onClick={() => up((c) => { c.gallery.push(''); })}><Icon n="plus" s={14} />Görsel ekle</button></div></section>

      <section className="card ad-sec"><h2>Müşteri yorumları</h2>
        {d.testimonials.map((t, i) => (
          <div className="ad-form ad-box" key={i}>
            <F label="İsim"><input className="input" value={t.name} onChange={(e) => up((c) => { c.testimonials[i].name = e.target.value; })} /></F>
            <F label="Puan (1-5)"><input className="input" type="number" min={1} max={5} value={t.rating} onChange={(e) => up((c) => { c.testimonials[i].rating = Math.min(5, Math.max(1, Number(e.target.value))); })} /></F>
            <div className="ad-wide"><F label="Yorum"><textarea className="input" value={t.text} onChange={(e) => up((c) => { c.testimonials[i].text = e.target.value; })} /></F></div>
            <div className="ad-wide"><button className="btn sm danger" onClick={() => up((c) => { c.testimonials.splice(i, 1); })}><Icon n="trash" s={14} />Yorumu sil</button></div>
          </div>
        ))}
        <div><button className="btn sm" onClick={() => up((c) => { c.testimonials.push({ name: '', text: '', rating: 5 }); })}><Icon n="plus" s={14} />Yorum ekle</button></div></section>

      <section className="card ad-sec"><h2>İletişim</h2>
        <div className="ad-form">
          {([['address', 'Adres'], ['phone', 'Telefon'], ['email', 'E-posta'], ['instagram', 'Instagram'], ['mapUrl', 'Harita bağlantısı']] as const).map(([k, l]) => (
            <F key={k} label={l}><input className="input" value={d.contact[k]} onChange={(e) => up((c) => { c.contact[k] = e.target.value; })} /></F>
          ))}
        </div></section>
      <SaveBar ok={ok} onSave={() => save()} />
    </>
  );
}
