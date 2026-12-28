# İyi Yaşam · 1.0.6 sağlık merkezi

## Veri kaynakları ve sınırlar
- Eczane ve sağlık kuruluşu konumları: OpenStreetMap (ODbL), Alanya'nın idari sınırı içinde Overpass sorgusu. Harita atfı görünür, uzaklık kuş uçuşu; kapsam eksik olabilir, çalışma saatleri doğrulanmalıdır. API geçici olarak başarısızsa ikinci Overpass sunucusu ve tarihli, kapsamı eksik 85 eczane/11 sağlık kurumu konum yedeği kullanılır. Her kayıt kaynak URL’siyle birlikte alanya-directory.json dosyasındadır. ODbL kaynak açıklaması ALANYA_DIRECTORY_LICENSE.md. 
- Resmi nöbet listesi: https://alanya.bel.tr/nobetci-eczaneler ve https://www.antalyaeo.org.tr/tr/nobetci-eczaneler. Kurumun yetkili XML API dokümanı: https://www.antalyaeo.org.tr/tr/m/antalya-eczacilar-odasi/antalya-eczaci-odasi-nobetci-eczane-api-bilgilendirme.html. Uygulama içi liste yalnızca bu uygulama için verilen API hesabıyla etkinleşir; sahte/eski görev kayıtları gösterilmez. Sunucuya ANTALYA_EO_USERNAME, ANTALYA_EO_PASSWORD ve DATABASE_URL tanımlanmalı. 08.00–08.00 Türkiye saati doğrulanır ve ortak Neon önbelleği gün başına en fazla 3 API denemesi yapar; kimlik bilgileri istemciye verilmez. Yetki yokken Alanya Belediyesi’nin herkese açık Pharmacy kartları ve yayımlanma tarihi ikinci kaynaktır; tarih eşleşmezse veya veri alınamazsa yalnızca resmi sayfalara bağlantı gösterilir.
- Randevu kayıtları kullanıcı tarafından girilir; MHRS'de randevu oluşturmaz. Mobil hatırlatmalar işletim sistemi iznine bağlıdır. Web takvim kayıtları görünür, yerel sistem bildirimi sağlamaz.
- Sağlık merkezi kayıtları hesap bazlı cihaz depolamasındadır; aile profilleri yeni merkezde ayrı tutulur, önceki ana uygulama kayıtları hesabın kendi profilindedir. Yerel veriler şifreli tıbbi kayıt arşivi değildir; sağlık verilerini ortak cihazlarda saklamayın. Çıkışta planlı sağlık bildirimleri iptal edilir.
- Tahlil açıklaması: OpenAI Responses API (gpt-6-luna, gerekirse OPENAI_LAB_MODEL), PDF/JPEG/PNG/WebP en fazla 5 MB. Yalnızca açık kullanıcı onayıyla transfer; uygulama tahlil dosyalarını arşivlemez. Belgede gösterilen açık sayısal aralıklarla karşılaştırma, okunamayan alan "belirsiz". Yapay zekâ okuma hataları olabileceği için kullanıcı belgeyi kontrol etmelidir. Genel eğitim, tanı/tedavi değildir. Kaynak: https://medlineplus.gov/lab-tests/how-to-understand-your-lab-results/
- Sesli asistan: expo-audio foreground kaydı, en fazla 45 saniye; onay ile OpenAI gpt-transcribe ve metin önizleme, ayrı onayla mevcut sağlık asistanı; expo-speech TTS. API modeli OPENAI_TRANSCRIBE_MODEL ile yapılandırılabilir. Gerçek cihazda mikrofon/konuşma/izin deneyimi kontrol edilmelidir.
- 3D manken özgün mevcut mesh üzerine seçilebilir eğitim bölgeleri ekler; tıbbi anatomik tarama değildir.
- Sağlık raporu: web yazdır/PDF olarak kaydet; Android/iOS expo-print ve paylaşım. Aile kayıtları karıştırılmaz.
- Tema: her route ve egzersiz modalı ortak AppScreen / AppBackdrop kullanır; büyük yazı, kontrast ve sesli tanıtım ayarları.

## Test
npm run typecheck, npm run lint, npm test, npm run build
Yeni testler pharmacies.test.cjs ve health-expansion.test.cjs.
