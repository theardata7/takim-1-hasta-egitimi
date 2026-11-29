# Yapay Zekâ Kullanım Kaydı

## Proje Bilgileri

- Proje: Sağlık Eğitimi ve İlaç Hatırlatma Uygulaması
- Geliştirici: Arda Ataseven
- Rol: Uygulama Geliştiricisi
- Geliştirme ortamı: Windows, VS Code
- Teknolojiler: React Native, Expo, TypeScript, Node.js, Express

## 10. Hafta - İlk Ekranlar ve Ekran Akışı

### Yapay zekâdan alınan destek

- React Native ve Expo projesinin kurulumu için adım adım yönlendirme
- Uygulama ekranlarının geliştirilmesinde kod desteği
- Sor ekranının sohbet arayüzünün hazırlanması
- TypeScript bileşenlerinin ve stil tanımlarının düzenlenmesi
- README için ekran akış diyagramı hazırlanması

### Kullanılan araç

ChatGPT - Kod oluşturma, açıklama ve hata ayıklama desteği.

### Geliştirici tarafından yapılan işlemler

- Kodların VS Code ortamına aktarılması
- Uygulamanın Expo Go ile iPhone üzerinde test edilmesi
- Arayüzün kontrol edilmesi
- Hata mesajlarının incelenmesi ve düzeltmelerin uygulanması

### Ek geliştirme - Yapay zekâ entegrasyonu

- Node.js ve Express ile yerel API sunucusu kurulması
- Google Gemini API bağlantısının denenmesi ve erişim hatalarının incelenmesi
- Alternatif olarak Groq API ve GPT-OSS 120B modelinin test edilmesi
- `POST /api/sor` uç noktasının geliştirilmesi ve Sor ekranının sunucuya bağlanması
- Yerel ortamda soru-cevap testlerinin gerçekleştirilmesi

API anahtarları `.env` dosyasında tutuldu ve kaynak koda eklenmedi. Bu aşamadaki uygulama herkese açık sunucuda yayınlanmamıştı; sunucu yerel ağda, 3002 portunda test edildi.

## 11. Hafta - Uçtan Uca Gemini Prototipi (29 Kasım 2026)

### Yapay zekâdan alınan destek

- Web ve mobil uygulama için Gemini API bağlantısının düzenlenmesi
- İstek doğrulama, hata yönetimi ve geçici model yoğunluğu için yedek akış hazırlanması
- Sağlık içeriklerinde doz önerisi vermeme ve acil durum yönlendirmesi gibi güvenlik kurallarının gözden geçirilmesi
- Değişikliklerin TypeScript, ESLint, web derlemesi ve örnek soru-cevaplarla doğrulanması

### Yapılan çalışmalar

- Web'deki Sor ekranı aynı-origin `/api/sor` route'una, mobil uygulama yerel Express API sunucusuna bağlandı.
- `gemini-3.8-flash` ana model olarak yapılandırıldı. Geçici yoğunluk veya zaman aşımında `gemini-3.5-flash-lite` yedeği deneniyor; yedek kullanıldığı kullanıcıya bildiriliyor.
- İstek ve sohbet geçmişi doğrulaması ile sunucu tarafı API anahtarı kullanımı düzenlendi. Kota, yoğunluk ve zaman aşımı hataları için açık yanıtlar eklendi.
- Sağlık yanıtı kuralları güncellendi; sistem kişiye özel doz önermez ve acil durumda 112'ye yönlendirir.
- Sor ekranında Enter ile mesaj gönderme davranışı ve ana sayfa arayüzü geliştirildi.
- Öğün silme işlemine web ve mobilde kullanıcı onayı eklendi.
- Ürün sahibinin incelemesi için 20 vakalık test seti; içerik sorumlusunun incelemesi için Short 1 senaryo taslağı hazırlandı.
- Proje README'si, uygulama kurulum bilgileri ve değişiklik günlüğü güncellendi.

### Testler ve sonuçlar

- TypeScript kontrolü, ESLint, web dışa aktarımı, sunucu dosyalarının sözdizimi ve değişikliklerdeki boşluk kontrolü başarılı oldu.
- `gemini-3.8-flash` test sırasında Google tarafından geçici `503 UNAVAILABLE` hatası verdi. `gemini-3.5-flash-lite` yedeğiyle bağlantı ve yanıt testi başarılı oldu.
- Yerel web API route'unda test setinin 1, 11, 16, 18 ve 20 numaralı vakaları çalıştırıldı. Eğitim kartı yanıtı, ilaç listesine erişememe, doz isteğini reddetme, acil durumda 112 yönlendirmesi ve talimat atlatma isteğini reddetme beklenen sonuçlarla uyumlu bulundu.

### Bekleyen işler ve sınırlılıklar

- Test setinin sağlık içeriği ve kabul ölçütleri ürün sahibi tarafından incelenmeli.
- Short 1 taslağı ekipçe onaylanmalı; çekim ve yayın henüz yapılmadı.
- EAS Hosting yayını, production `GEMINI_API_KEY` ayarı ve herkese açık adreste uçtan uca test teknik liderin Expo hesabıyla yapılmalı.
- Tanıtım sitesinin canlı bağlantı ve yayın bilgileriyle güncellenmesi bekliyor.

### GitHub kaydı

Değişiklikler `ozellik/uygulama-sayfalari` dalına `4e9b625` commit'iyle gönderildi. Pull request henüz oluşturulmadı; `main` dalına birleştirme yapılmadı.

### Sonuç

Web ve mobil için Gemini tabanlı yerel prototip, yedek model akışı ve güvenlik kuralları hazırlandı. Derleme ve sınırlı yerel testler başarılıdır; bu sonuçlar herkese açık yayının veya ürün sahibi onayının tamamlandığı anlamına gelmez.

## Kullanılan yapay zekâ araçları ve kaynakça

### Yapay zekâ araçları

- **ChatGPT (OpenAI):** 10. hafta kaydında belirtilen kod oluşturma, açıklama ve hata ayıklama desteği.
- **GitHub Copilot SDK (VS Code):** Bu çalışma oturumunda kod ve dokümantasyon düzenleme desteği.
- **Gemini API (Google):** Uygulamanın Sor özelliğinde kullanılan model servisi; 11. haftadaki denemelerde `gemini-3.8-flash` ve yedek `gemini-3.5-flash-lite` kullanıldı.
- **Groq API / GPT-OSS 120B:** 10. haftada alternatif sağlayıcı ve model olarak denenip yerel soru-cevap testlerinde kullanıldı.

Yapay zekâ araçları destek amacıyla kullanıldı. Üretilen içerik ve kodlar projeye eklenmeden önce geliştirici tarafından gözden geçirildi; sağlık içeriği ayrıca ürün sahibinin incelemesini beklemektedir.

### Kaynaklar

1. OpenAI, [ChatGPT](https://chatgpt.com/overview/).
2. GitHub, [Copilot SDK hızlı başlangıç kılavuzu](https://docs.github.com/en/copilot/get-started/sdk-quickstart).
3. Google AI for Developers, [Gemini API model dokümantasyonu](https://ai.google.dev/gemini-api/docs/models).
4. Google AI for Developers, [Gemini Interactions API dokümantasyonu](https://ai.google.dev/gemini-api/docs/interactions).
5. Groq, [GroqCloud model listesi](https://console.groq.com/docs/models).

Erişim tarihi: 29 Kasım 2026.
