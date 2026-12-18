import type { ShopConfig } from '../lib/types';

/**
 * Per-shop customisation lives HERE (and is editable at runtime from the admin panel).
 * To onboard a new barber shop: copy this object, change values, set a new `id`.
 * Empty image strings render the built-in generated artwork.
 */
export const defaultConfig: ShopConfig = {
  id: 'maison-noir',
  brand: { name: 'Maison Noir', tagline: 'Erkek Bakım Sanatı', est: '2012' },
  theme: { accent: '#c9a24b', bg: '#0a0a0a', fg: '#f3ead7' },
  hero: {
    eyebrow: 'Since 2012 · İstanbul',
    title: 'Keskinliğin\nZarif Hali',
    subtitle: 'Usta makaslar, sıcak havlu ve ritüel gibi bir bakım deneyimi. Kendinize ayrılmış bir saat.',
    cta: 'Randevu Al',
    image: '',
  },
  about: {
    title: 'Zanaat, sabır ve detay',
    text: 'Maison Noir, on yılı aşkın deneyimle geleneksel berber ustalığını modern lüksle buluşturur. Her kesim, ölçülü bir ritüeldir: sıcak havlu, el yapımı köpükle tıraş ve size özel şekillendirme. Randevulu çalışırız; çünkü zamanınız, bizim için de değerli.',
    image: '',
    stats: [
      { value: '12+', label: 'Yıllık Deneyim' },
      { value: '18K', label: 'Mutlu Müşteri' },
      { value: '4', label: 'Usta Berber' },
    ],
  },
  services: [
    { id: 'sac', name: 'Signature Saç Kesimi', desc: 'Yüz hattınıza göre analiz, makas kesim, yıkama ve şekillendirme.', price: 900, duration: 45 },
    { id: 'sakal', name: 'Sakal Tasarımı & Sıcak Havlu', desc: 'Sıcak havlu, ustura hattı ve bakım yağıyla sakal ritüeli.', price: 600, duration: 30 },
    { id: 'tiras', name: 'Klasik Ustura Tıraşı', desc: 'El yapımı köpük ve ustura ile geleneksel tıraş deneyimi.', price: 700, duration: 30 },
    { id: 'combo', name: 'Maison Paket', desc: 'Saç kesimi + sakal + sıcak havlu + cilt bakımı. Tam ritüel.', price: 1500, duration: 75 },
    { id: 'cocuk', name: 'Junior Kesim', desc: '12 yaş altı beyler için özenli ve sabırlı kesim.', price: 500, duration: 30 },
    { id: 'bakim', name: 'Cilt & Maske Bakımı', desc: 'Derin temizlik, siyah maske ve masaj ile yenilenme.', price: 800, duration: 30 },
  ],
  team: [
    { id: 'emre', name: 'Emre Kaya', title: 'Kurucu & Baş Berber', bio: '15 yıllık tecrübe. Klasik ve fade kesimlerin ustası.', photo: '' },
    { id: 'baris', name: 'Barış Demir', title: 'Sakal Uzmanı', bio: 'Ustura hattı ve sakal tasarımında detay takıntılı.', photo: '' },
    { id: 'kaan', name: 'Kaan Aydın', title: 'Stil Danışmanı', bio: 'Modern kesimler ve doku teknikleri üzerine uzman.', photo: '' },
    { id: 'selim', name: 'Selim Yurt', title: 'Usta Berber', bio: 'Sabırlı, sessiz ve kusursuz; Junior kesimlerin favorisi.', photo: '' },
  ],
  gallery: ['', '', '', '', '', ''],
  testimonials: [
    { name: 'Mert A.', text: 'Şehirdeki en iyi deneyim. Sıcak havlu ritüeli ve detaylara gösterilen özen eşsiz.', rating: 5 },
    { name: 'Can T.', text: 'Randevu sistemi çok pratik, saatinde içeri alıyorlar. Kesim tam istediğim gibi.', rating: 5 },
    { name: 'Deniz K.', text: 'Mekan bir kulüp gibi; viski eşliğinde kesim. Artık başka yere gitmem.', rating: 5 },
  ],
  contact: {
    address: 'Bağdat Caddesi No: 128, Kadıköy / İstanbul',
    phone: '+90 216 555 01 23',
    email: 'rezervasyon@maisonnoir.example',
    instagram: '@maisonnoir',
    mapUrl: 'https://maps.google.com/?q=Bagdat+Caddesi+Kadikoy',
  },
  hours: {
    0: null,
    1: { open: '10:00', close: '20:00' },
    2: { open: '10:00', close: '20:00' },
    3: { open: '10:00', close: '20:00' },
    4: { open: '10:00', close: '21:00' },
    5: { open: '10:00', close: '21:00' },
    6: { open: '09:30', close: '20:00' },
  },
  slotMinutes: 15,
  currency: '₺',
};
