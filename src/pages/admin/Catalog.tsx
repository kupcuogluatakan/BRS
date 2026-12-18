import { uid } from '../../lib/store';
import { F, Icon, ImageField, SaveBar, confirmDel, useDraft } from './ui';

export function Services() {
  const { d, up, save, ok } = useDraft();
  return (
    <>
      <header className="ad-head"><h1>Hizmetler</h1>
        <button className="btn sm" onClick={() => up((c) => { c.services.push({ id: uid(), name: 'Yeni Hizmet', desc: '', price: 500, duration: 30 }); })}><Icon n="plus" s={14} />Hizmet ekle</button></header>
      <div className="ad-stack">
        {d.services.map((s, i) => (
          <div className="card ad-form" key={s.id}>
            <F label="Ad"><input className="input" value={s.name} onChange={(e) => up((c) => { c.services[i].name = e.target.value; })} /></F>
            <F label={`Fiyat (${d.currency})`}><input className="input" type="number" min={0} value={s.price} onChange={(e) => up((c) => { c.services[i].price = Number(e.target.value); })} /></F>
            <F label="Süre (dk)"><input className="input" type="number" min={5} step={5} value={s.duration} onChange={(e) => up((c) => { c.services[i].duration = Number(e.target.value); })} /></F>
            <div className="ad-wide"><F label="Açıklama"><textarea className="input" value={s.desc} onChange={(e) => up((c) => { c.services[i].desc = e.target.value; })} /></F></div>
            <div className="ad-wide ad-row"><button className="btn sm danger" onClick={() => confirmDel(`"${s.name}"`) && save({ ...d, services: d.services.filter((_, k) => k !== i) })}><Icon n="trash" s={14} />Sil</button></div>
          </div>
        ))}
      </div>
      <SaveBar ok={ok} onSave={() => save()} />
    </>
  );
}

export function Team() {
  const { d, up, save, ok } = useDraft();
  return (
    <>
      <header className="ad-head"><h1>Ekip</h1>
        <button className="btn sm" onClick={() => up((c) => { c.team.push({ id: uid(), name: 'Yeni Berber', title: 'Berber', bio: '', photo: '' }); })}><Icon n="plus" s={14} />Berber ekle</button></header>
      <div className="ad-stack">
        {d.team.map((b, i) => (
          <div className="card ad-form" key={b.id}>
            <div className="ad-wide"><ImageField label="Fotoğraf" value={b.photo} onChange={(v) => up((c) => { c.team[i].photo = v; })} /></div>
            <F label="Ad"><input className="input" value={b.name} onChange={(e) => up((c) => { c.team[i].name = e.target.value; })} /></F>
            <F label="Unvan"><input className="input" value={b.title} onChange={(e) => up((c) => { c.team[i].title = e.target.value; })} /></F>
            <div className="ad-wide"><F label="Kısa biyografi"><textarea className="input" value={b.bio} onChange={(e) => up((c) => { c.team[i].bio = e.target.value; })} /></F></div>
            <div className="ad-wide ad-row"><button className="btn sm danger" disabled={d.team.length <= 1} onClick={() => confirmDel(`"${b.name}"`) && save({ ...d, team: d.team.filter((_, k) => k !== i) })}><Icon n="trash" s={14} />Sil</button></div>
          </div>
        ))}
      </div>
      <SaveBar ok={ok} onSave={() => save()} />
    </>
  );
}
