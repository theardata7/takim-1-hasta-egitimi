# Esenivo 1.0.8 — sürüm adayı

Son doğrulanmış yayın: e7d7ccf (1.0.7). Kullanıcıya görünen yeni ad Esenivo; eski Android paket kimliği, Expo proje kimliği, yayın alias'ı, oturum çerezi ve yerel depolama namespace'leri uyumluluk için korunur.

- Yeni özgün sağlık/yaşam ikonu, giriş ve ana sayfa marka kimliği.
- Ana ekran ilk kullanım kartı, doğrudan eğitim/beslenme/tarif/eczane erişimi, daha okunaklı kartlar.
- Gövde haritası ve egzersiz eğitim modelinde daha sık yüzey, yatay sürükleme, yakınlaştırma ve masaüstünde iki sütun. Klinik anatomi veya gerçekçilik iddiası yoktur.
- Şifre kurtarma kodu: yalnızca sunucu ortamında doğrulanmış e-posta göndericisi etkinleştirildiğinde çalışır. Kod 15 dakika geçerli, yalnızca hash'i saklanır, tek kullanımlıktır; işlemi tamamlayınca önceki oturumlar iptal edilir.
- Üretimde şifre kurtarmayı açmadan önce sunucu şema migrasyonunu çalıştırıp RESEND_API_KEY ve PASSWORD_RESET_FROM değerlerini güvenli sunucu ortamına ekleyin. Bunlar olmadan endpoint 503 döndürür; gerçek e-posta gönderimi test edilmedi.
- Sağlık günlükleri yerel depolamada kalır; bu sürüm şifreli tıbbi arşiv veya tam cihazlar arası eşitleme sunmaz.
- Final öncesinde fiziksel Android kurulumu, mikrofon, konum, bildirim, sentetik tahlil ve gerçek AI API yanıtı, yönetici hesabı, gerçek katılımcı testi ve ekip provası ayrıca doğrulanmalıdır.
