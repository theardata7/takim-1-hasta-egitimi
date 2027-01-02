# Esenivo — Final sunum rehberi

## Mimariyi göster
- Frontend: `uygulama/src/app/` (Expo Router ekranları; `api/` hariç), `uygulama/src/components/` (arayüz), `uygulama/src/constants/indigo-palette.cjs` (tema).
- Backend: `uygulama/src/app/api/` (HTTP rotaları), `uygulama/src/ai/` (yetkilendirme, veri işlemleri, AI sağlayıcısı, hız sınırı); `uygulama/sunucu/` ayrı Node/Express sunucusu ve Neon bağlantı katmanı.
- Veritabanı: `uygulama/sunucu/database.cjs`, `uygulama/sunucu/migrations/`. API anahtarlarını veya gerçek kullanıcı bilgilerini ekranda gösterme.
- İstemci-sunucu bağlantısı: `uygulama/src/services/auth-client.ts` ve diğer servisler.

## Gösterim sırası
1. Canlı web ana sayfası; açık/koyu görünümü değiştir ve Profil > Görünüm'ü göster.
2. Su takibi, örnek ölçüm/günlük kayıtları ve 60 günlük hareket eğitimi (gerçek sağlık verisi kullanma).
3. 3B vücut haritası: döndür, yakınlaştır, bölge seç ve temizle. Model eğitim amaçlıdır.
4. Tarif, malzeme hesabı ve beslenme günlüğü; tahlil açıklama ve sesli asistan. Sadece sentetik dosya ve genel eğitim sorusu kullan.
5. Yönetim paneli: sadece yetkili hesapla. Gerçek kullanıcı kayıtlarını sınıfta ifşa etme.
6. GitHub geçmişi, test komutları ve Expo APK sonucu. Android cihaz kurulumu ayrıca yapılmalıdır.

## Son doğrulama
`cd uygulama && npm ci && npm run typecheck && npm run lint && npm test`

Web derlemesi: `npx expo export --platform web`. EAS üretim iş akışları GitHub'daki commit'ten yayınlar. Sağlık kayıtları yerel depolamaya dayanır; tam cihazlar arası eşitleme yoktur.

Şifre kurtarma: `uygulama/sunucu/migrations/` şeması uygulanmalı; yalnızca sunucu tarafına `BREVO_API_KEY` ve doğrulanmış gönderici e-postası `BREVO_FROM_EMAIL` eklenmeli. Alternatif olarak Resend için `RESEND_API_KEY` ve `PASSWORD_RESET_FROM` kullanılabilir. Brevo değişkenleri kısmen ayarlıysa kurtarma kapalı kalır; gönderim başarısız olursa token silinir. Anahtarları GitHub’a veya `EXPO_PUBLIC_*` değişkenlerine eklemeyin. Canlı teslimat ve gerçek cihaz testleri ayrıca doğrulanmalıdır.
