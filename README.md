# BRS — Berber Randevu Sistemi

Tek uygulamada: **lüks berber tanıtım sitesi + online randevu + yönetim paneli**.

- `/#/` — tanıtım sitesi (parallax makas animasyonları)
- `/#/book` — randevu sihirbazı (hizmet → berber → gün/saat → bilgiler)
- `/#/login` → `/#/admin` — takvim, hizmetler, ekip, görseller/içerik, ayarlar

## Çalıştırma

```bash
npm install
npm run dev      # geliştirme
npm test         # slot mantığı testleri
npm run build    # üretim
```

Demo yönetici girişi: `admin@brs.demo` / `brs2026`

## Her berber için özelleştirme

Tüm içerik (marka, metinler, hizmetler, ekip, çalışma saatleri, renkler, görseller) tek bir `ShopConfig` nesnesidir: [`src/config/shop.ts`](src/config/shop.ts).
Yeni dükkan = bu dosyayı kopyala, `id` ve değerleri değiştir. Yönetim paneli de aynı yapıyı canlı düzenler.

## Demo sınırları (önemli)

Demo sürümde veri **tarayıcının localStorage'ında** tutulur ve yönetici girişi **istemci tarafıdır**; güvenli değildir ve randevular cihazlar arası paylaşılmaz.
Gerçek kullanım için `src/lib/store.ts` içindeki veri katmanı bir backend ile (ör. Supabase: auth + `appointments`/`shop_config` tabloları) değiştirilmelidir; dışa açılan API (`useStore`, `actions`) aynı kalır.

## Yapı

```
src/config/shop.ts   dükkan konfigürasyonu
src/lib/             types, store (veri katmanı), slots (müsaitlik mantığı + test)
src/pages/           Home, Book, Login, admin/*
src/components/      SiteNav, art (SVG makas/tarak/ustura)
```
