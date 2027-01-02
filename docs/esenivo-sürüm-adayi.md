# Esenivo 1.0.9 — sürüm adayı

Önceki doğrulanmış web yayını: f7852db (1.0.8). Kullanıcıya görünen yeni ad Esenivo; eski Android paket kimliği, Expo proje kimliği, yayın alias'ı, oturum çerezi ve yerel depolama namespace'leri uyumluluk için korunur.

- Yeni özgün sağlık/yaşam ikonu, giriş ve ana sayfa marka kimliği.
- Ana ekran ilk kullanım kartı, doğrudan eğitim/beslenme/tarif/eczane erişimi, daha okunaklı kartlar.
- Gövde haritası ve egzersiz eğitim modelinde daha sık yüzey, yatay sürükleme, yakınlaştırma ve masaüstünde iki sütun. Klinik anatomi veya gerçekçilik iddiası yoktur.
- Şifre kurtarma kodu: yalnızca sunucu ortamında doğrulanmış e-posta göndericisi etkinleştirildiğinde çalışır. Kod 15 dakika geçerli, yalnızca hash'i saklanır, tek kullanımlıktır; işlemi tamamlayınca önceki oturumlar iptal edilir.
- Üretimde şifre kurtarmayı açmadan önce sunucu şema migrasyonunu çalıştırıp RESEND_API_KEY ve PASSWORD_RESET_FROM değerlerini güvenli sunucu ortamına ekleyin. Bunlar olmadan endpoint 503 döndürür; gerçek e-posta gönderimi test edilmedi.
- Sağlık günlükleri yerel depolamada kalır; bu sürüm şifreli tıbbi arşiv veya tam cihazlar arası eşitleme sunmaz.
- Final öncesinde fiziksel Android kurulumu, mikrofon, konum, bildirim, sentetik tahlil ve gerçek AI API yanıtı, yönetici hesabı, gerçek katılımcı testi ve ekip provası ayrıca doğrulanmalıdır.

## 1.0.9

- Android sürüm kodu 10. Üretim API varsayılanı ana production adresine taşındı; web aynı origin kullanır.
- Eğitim mankeninde daha sık ve yumuşak kesit interpolasyonu, yüz ve gövde konturları; 24 açı testi.
- Tahlil ve ses dosyaları için sunucuda dosya imzası ve boyut denetimi, yanlış biçim sağlayıcıya gönderilmez. Bu denetim tam zararlı yazılım taraması değildir.
- Yerel TypeScript, lint ve 100 otomatik test başarılı. Fiziksel Android cihazı ve klinik doğrulama yapılmadı.

## 1.1.0
- Android sürüm kodu 11; mevcut uygulama kimliği ve yerel veri uyumluluğu korunur.
- WebGL üçgen gövde yüzeyi, derinlik tamponu ve yumuşak tepe normalleri ile ışıklandırma; WebGL kullanılamazsa ve Android/iOS'ta aynı geometriyi kullanan yerel vektör sahnesi. Eğitim amaçlı model, klinik anatomi değildir.
- Ortak ekran kartları, ana sayfa hızlı erişimi, daha büyük gezinme hedefleri ve geri dönüş davranışı yenilendi.
- TypeScript, lint, 103 otomatik test ve Expo Doctor 20/20 başarılı; web dışa aktarımı tamamlandı.
- Tahlil ve ses yükleme rotalarında yapay sağlayıcı ile sentetik doğrulama testleri eklendi. Gerçek sağlayıcı dosya yükleme testi, fiziksel cihaz kurulumu, gerçek yönetici oturumu ve e-posta gönderimi ayrıca doğrulanmalıdır.

## 1.2.0
- Android sürüm kodu 12; Esenivo marka kimliği ve önceki kayıt uyumluluğu devam eder.
- Görsel karşılama alanı, 3B gövde önizlemesi ve yapay zekâ kartı; mobil öncelikli gezinme, 44 dp dokunma hedefleri, etkin sekme eşleşmesi ve erişilebilir kontroller.
- Egzersiz 3B model varsayılanı, model ve atlas için ayrı yakınlaştırma sınırları, atlas için görüş alanı kırpması, vücut haritasında seçim temizleme ve daha geniş mobil sahne.
- Parola kurtarma e-posta yapılandırması yoksa açık hata mesajı; güvenlik denetimleri korunur.
- Önceki 1.1.0 üretiminde sentetik tahlil PDF ve WAV ses isteği başarıyla yanıtlandı. Bu sürümde yeni ücretli API isteği yapılmadı.
- Fiziksel Android cihazı, gerçek yönetici oturumu, doğrulanmış e-posta göndericisi ve gerçek katılımcı testi ayrıca gereklidir.

## 1.3.0 — Soft Indigo
- Açık (varsayılan), koyu ve sistem görünümü; tercih cihazda saklanır. Ana sayfa kısayolu ve Profil > Görünüm seçimleri.
- Ortak tema sağlayıcısı ve renk rolleri tüm ekranlarda, gezinmede, kartlarda, metinlerde ve giriş alanlarında uygulanır. Anatomik çizimler, fotoğraflar ve güvenlik uyarılarının anlamları korunur.
- Tema başlıkları, ana sayfa, marka simgesi ve alt menü Soft Indigo kimliğine uyarlanmıştır. Önceki Android paket kimliği ve kayıtlar korunur.
- Sağlık bilgisi göndermeden tema renk karşıtlığı ve önceki işlev testleri çalıştırılır.
- Sunum için ön yüz: `uygulama/src/app/` (ekranlar, API dosyaları hariç), `uygulama/src/components/` (ortak UI), `uygulama/src/constants/indigo-palette.cjs` ve `uygulama/src/components/indigo-theme.tsx` (tema).
- Üretim sunucu tarafı: `uygulama/src/app/api/` (Expo Router sunucu API rotaları), `uygulama/src/ai/` (sunucu iş mantığı, yetki ve sağlayıcı bağlantıları), `uygulama/sunucu/` (ayrı Node sunucusu, veri ve şema). İstemci API çağrıları: `uygulama/src/services/`. Gizli anahtarlar kodda gösterilmemelidir.

## 1.4.0 — Final hazırlığı
- Günlük takip kartları ana sayfanın üstüne taşındı; arama her zaman erişilebilir, tanıtım kartları daha kısa.
- Yönetim verileri başarıyla doğrulanmadıkça yönetim paneli ve editör açılmaz. HTTP 429 ve geçersiz API yanıtları için anlaşılır hata mesajı.
- 3B eğitim sahnesi ve uygulama simgeleri Soft Indigo ile eşleştirildi. Model eğitim amaçlıdır, klinik doğruluk iddiası yoktur.
- Fiziksel cihaz, gerçek yönetici oturumu ve doğrulanmış e-posta göndericisi ayrı doğrulama gerektirir.
