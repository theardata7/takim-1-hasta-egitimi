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
