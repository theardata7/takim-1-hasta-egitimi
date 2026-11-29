# CHANGELOG

## 10. Hafta - 22 Kasim 2026

### Eklenenler
- Expo ve React Native mobil uygulama altyapisi.
- Ana sayfa ve ekranlar arasi yonlendirme.
- Hasta Egitimi ve egitim detay ekranlari.
- Ilaclarim ekrani.
- Groq API ile calisan Yapay Zekaya Sor ekrani.
- Node.js ve Express tabanli yerel sunucu.
- AsyncStorage destekli Su Takibi ekrani.
- Saglik egitimi veri dosyalari.

## 11. Hafta - Uctan Uca Prototip Hazirligi

### Eklenenler
- Sor ekrani web'de ayni-origin Expo Router API route'una baglandi.
- Gemini API route'u istek dogrulamasi, sohbet gecmisi ve hata durumlarini kapsayacak sekilde duzenlendi.
- Gemini Interactions API ve `gemini-3.8-flash` ana modeli baglandi; gecici yogunlukta yedek model acikca bildiriliyor.
- Gemini anahtari yalnizca sunucu ortaminda tutuluyor.
- Ogunden kayit silme islemi icin kullanici onayi eklendi.
- 20 vakalik test seti ve YouTube Short 1 senaryo taslagi hazirlandi; ekip/alan dogrulamasi ve yayin bekliyor.

### Tamamlanmayi Bekleyenler
- Herkese acik web yayini ve EAS Hosting gizli anahtar ayari (teknik lider).
- Test seti ve video senaryosunun ilgili sorumlularca gozden gecirilmesi, Short 1'in cekilip yayinlanmasi.
- Tanitim sayfasinin canli link, video ve surum notlariyla guncellenmesi (web sayfasi sorumlusu).

### Duzeltmeler
- TypeScript referans hatalari giderildi.
- Ekran yonlendirmeleri duzenlendi.

### Gelecek Planlari
- Gunluk Saglik Durumu
- Saglik Bilgi Testi
- Acil Durum Rehberi
- EAS Hosting yayini ve gercek cihaz dogrulamasi

## Kalite ve özellik tamamlama - güncel çalışma

### Düzeltmeler ve eklenenler
- Web ve mobil API'lerinde sohbet geçmişi aynı Interactions adımlarına normalize edildi; sistem talimatı kullanıcı mesajlarından ayrı tutuldu.
- API istek sınırları, sunucu tarafı anahtar kontrolü, CORS allowlist'i, istek boyutu sınırı ve Türkçe hata yanıtları eklendi.
- Acil belirti yanıtı bağlantı olmasa da sohbet ekranında yerel olarak 112'ye yönlendirir.
- İlaç ekleme/düzenleme/silme, günlük kullanım işaretleme ve cihazda kalıcı kayıt tamamlandı. Yerel bildirim desteği yalnızca iOS/Android'de sunulur; web'de desteklenmediği açıklanır.
- Tansiyon, su ve beslenme kayıtlarında veri doğrulama/yükleme hata durumları iyileştirildi; giriş ekranları klavye için düzenlendi.
- Expo şablonu Explore ekranı kaldırıldı; sekme rotaları uygulama ekranlarına yönlendirildi.
- Expo bağımlılıkları SDK 58 ile uyumlu sürümlere getirildi ve APK için dahili EAS preview profili eklendi.

### Doğrulama
- TypeScript, ESLint, Expo Doctor, web export ve sunucu sözdizimi kontrolleri geçti.
- 17 otomatik test; sohbet geçmişi, hata/fallback eşlemesi, acil durum, prompt ayrımı, ilaç verisi, besin araması, rate limit, CORS ve istek boyutunu kapsar.
- Web'de ekran geçişleri, kalori formu, geçersiz tansiyon verisinin reddi, ilaç ve öğün ekleme/silme/yeniden yüklemede kalıcılık, besin araması ve Enter ile sohbet gönderimi sentetik verilerle kontrol edildi. Sohbet yanıtı tarayıcı mock'u ile test edildi.
- Gerçek Gemini inference isteği bu doğrulama turunda çalıştırılmadı; model listesi kontrolü inference/ücret kullanımı olmadan yapıldı.

### Bekleyen işler
- Expo Hosting'e canlı yayın, production API anahtarının hesabın gizli ortamına eklenmesi ve herkese açık uçtan uca test teknik liderin hesabını/onayını bekliyor.
- Android/iOS yerel bildirimleri ve APK, fiziksel cihaz/Expo projesi/kimlik/imzalama bilgileriyle doğrulanmalı.
- Tıbbi eğitim, kalori hesabı ve beslenme içeriği ürün sahibi/sağlık uzmanı incelemesi bekliyor.
- `npm audit` Expo fingerprint bağımlılığında 3 orta seviye minimatch uyarısı bildiriyor. Otomatik düzeltme Expo SDK'sını 52'ye düşürmeyi önerdiğinden uygulanmadı.
## Aktivite ve yönetim paneli dalı

- `ozellik/aktivite-ve-yonetim-paneli` dalında 60 günlük fiziksel aktivite prototipi eklendi: her güne ayrı plan, altı aşama, toparlanma günleri, hareket açıklamaları ve düşük yoğunluklu alternatifler.
- Sayaçlı oturum, duraklat/devam, sıfırla ve hareketi geç kontrolleri; AsyncStorage ilerlemesi, takvim, haftalık görünüm, seri ve 7/15/30/45/60 gün rozetleri eklendi.
- 60. gün için tamamlama paneli ve onayla açılan WhatsApp bağlantısı eklendi; sağlık verisi bağlantıya eklenmez.
- Fiziksel aktivite içeriği sağlık uzmanı incelemesi bekleyen eğitim/prototip olarak etiketlendi. Animasyon yerine bu sürümde statik hareket adımları kullanılır.
- PostgreSQL tabanlı parola hash'i/oturum, hasta kaydı, profil ve hesap silme; HttpOnly web oturumu ve mobil SecureStore token akışı eklendi.
- Kullanıcıya özel aktivite ilerlemesi, rol korumalı yönetici özeti/kullanıcı yönetimi, eğitim içeriği/duyuru/program yönetimi ve yayınlanan içerik ekranları eklendi.
- Tansiyon, ilaç, su ve beslenme günlükleri yerel depolamada hesap kimliğine göre ayrıldı; bu kayıtlar sunucuya gönderilmez ve yönetici API'si tarafından okunmaz.
- Gemini anahtarı istemci `.env.example` dosyasından kaldırıldı; Express API anahtarı yalnızca `uygulama/sunucu/.env` konumundan okur.
- PostgreSQL bağlantı bilgisi bu ortamda bulunmadığı için şema migrasyonu, gerçek hasta/admin girişi ve gerçek veritabanı eşitlemesi henüz çalıştırılmadı. İlk yönetici bootstrap'i sunucu ortamındaki `INITIAL_ADMIN_EMAIL` ve `INITIAL_ADMIN_PASSWORD` ile yapılır.
- Son QA turunda 31/31 otomatik test, TypeScript, ESLint, Expo Doctor (20/20), Node.js sözdizimi ve web production export kontrolleri geçti. Gerçek Gemini inference ve PostgreSQL bağlantısı bu turda çalıştırılmadı.
