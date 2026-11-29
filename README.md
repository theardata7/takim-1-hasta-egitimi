# İyi Yaşam — Hasta Eğitimi Asistanı

Klinik ve eczaneler için tasarlanan, sağlık eğitimini ve günlük takip araçlarını bir araya getiren ders projesi. Uygulama tanı koymaz ve tedavi ya da ilaç dozu önermez.

## Takım ve roller

| Rol | Sorumlu | Çıktılar |
|---|---|---|
| Ürün sahibi | Şevval Utku (Hemşirelik) | Sağlık içeriği, test vakaları, alan doğruluğu ve kullanıcı testi |
| İçerik ve yayın sorumlusu | Hasan Ege Yaşar (İşletme) | YouTube videoları, tanıtım metinleri, benimseme planı ve sunum |
| Teknik lider | Şehid Şemma (BP) | Mimari, repo düzeni, PR incelemesi, web ve APK yayını |
| Uygulama geliştiricisi | Arda Ataseven (BP) | Uygulama ekranları, API route ve Gemini bağlantısı |
| AI ve ölçüm sorumlusu | Ekin Erekin (BP) | Agent Skill, benzer kayıtlar, model karşılaştırması ve AI kullanım kaydı |
| Web sayfası sorumlusu | Oğulcan Ahmet Özgüven (BP) | GitHub Pages tanıtım sitesi ve medya bağlantıları |

## Problem ve hedef kullanıcı

Kronik hastalığı olan yetişkinler ve yakınları sağlık eğitimini sade biçimde bulmak, günlük ölçümlerini takip etmek ve temel sağlık sorularını anlamak isteyebilir. Küçük klinik ve eczaneler de tekrarlayan hasta eğitimini destekleyecek anlaşılır materyallerden yararlanabilir.

Uygulama; eğitim kartları, tansiyon, su ve beslenme takibi ile genel sağlık soruları için araçlar sunar. İlaçlarım ekranı, kullanıcının kendi belirlediği ilaç adını ve saatlerini cihazda saklar; iOS/Android'de yerel hatırlatmalar kurabilir. Web'de bildirim desteği yoktur. Aktivite ve egzersiz içerikleri eğitim/prototip niteliğindedir; sağlık uzmanı değerlendirmesi yerine geçmez.

## Benimseme

Uygulamanın, sağlık bilgisine ihtiyaç duyduğu anda kısa ve anlaşılır eğitim içeriği arayan yetişkinler ve yakınları tarafından kullanılması hedefleniyor. Ücretsiz ve kolay erişilebilir olması, kişinin eğitim kartlarını ve günlük takip araçlarını tek yerde bulmasını sağlayabilir. Kullanıcılar profesyonel görüşün yerini tutmadığı, kişisel durumlarına özel tavsiye vermediği veya henüz ilaç hatırlatma özelliği sunmadığı için uygulamayı tercih etmeyebilir; bu nedenle içerik her zaman sağlık uzmanına danışma seçeneğini açıkça belirtir.

## Ekranlar ve özellikler

- Ana sayfa ve hızlı erişim
- Hasta eğitimi kartları ve kart detayları
- Tansiyon günlüğü
- Su takibi
- Beslenme günlüğü
- Kalori ve örnek makro hesaplayıcı
- Gemini destekli “Yapay Zekâya Sor”
- İlaçlarım: ilaç adı/saat CRUD, günlük kullanım işareti, cihaz içi kalıcılık; yerel bildirimler yalnızca iOS/Android'de
- 60 Günde Zinde Kal: 60 farklı günlük başlangıç seviyesi planı, düşük yoğunluklu alternatifler, sayaç ve cihaz içi ilerleme takibi; sağlık uzmanı onayı bekleyen prototip

Eğitim verisi şu an üç kart içeriyor. İçerik ve test cevapları ürün sahibi tarafından sağlık kaynaklarıyla doğrulanmalıdır.

## Canlı bağlantılar

- GitHub deposu: https://github.com/theardata7/takim-1-hasta-egitimi
- Web uygulaması: 11. hafta EAS Hosting yayını bekleniyor
- Android APK / iPhone PWA: 12.–13. hafta teslimi
- Tanıtım sayfası ve YouTube: ilgili ekip üyelerinin yayını bekleniyor

## Kurulum ve yerel çalıştırma

Gereksinimler: Node.js ve npm. API anahtarını hiçbir zaman kaynak koduna veya `EXPO_PUBLIC_` değişkenine koymayın.

1. `uygulama/.env.example` dosyasını `uygulama/.env` olarak kopyalayın. Google AI Studio'dan aldığınız anahtarı yalnızca `GEMINI_API_KEY` değişkenine yerel olarak ekleyin.
2. Web uygulamasını ve API route'u başlatmak için:

   ```powershell
   cd uygulama
   npm install
   npx expo start --web
   ```

3. Fiziksel telefonda yerel API sunucusuyla test etmek için `.env` içindeki `EXPO_PUBLIC_API_URL` değerini bilgisayarınızın yerel IP adresine ayarlayın. İki cihaz aynı Wi-Fi ağında olmalı. Ardından ayrı terminalde:

   ```powershell
   cd uygulama\sunucu
   npm install
   npm start
   ```

   Gemini model bağlantı testi `npm run test:gemini` ile elle çalıştırılabilir. Bu komut gerçek bir Gemini isteği göndererek kota/ücret kullanabilir; açık onay olmadan çalıştırmayın. Web istemcisi aynı-origin Expo Router `/api/sor` route'unu kullanır; mobil istemci geliştirme sırasında yerel Express sunucusuna gider.

Uygulama testleri ve yerel üretim web dışa aktarımı:

```powershell
cd uygulama
npm test
npm run typecheck
npm run lint
npx expo export --platform web
```

## Mimari

- Expo SDK 58, Expo Router, React Native ve TypeScript
- `uygulama/src/app/api/sor+api.ts`: sunucu tarafı `POST /api/sor` route'u
- `uygulama/src/app/sor.tsx`: sohbet arayüzü
- `uygulama/src/ai/skill.cjs`: ortak sağlık asistanı yanıt kuralları
- `uygulama/src/ai/chat-service.cjs`: web ve mobil için ortak Gemini istek/geçmiş/hata yönetimi
- `uygulama/src/data/veri.json`: uygulamanın eğitim kartları
- `uygulama/sunucu/server.js`: mobil geliştirme için yerel Express API'si
- `GEMINI_API_KEY`: yalnızca yerel `.env` veya üretimde EAS gizli ortam değişkeninde tutulur

Web yayını `web.output: "server"` ile API route'u da içerecek şekilde yapılandırılmıştır; yerel web export'u `/api/sor` route'unu üretecek şekilde doğrulanmıştır. EAS Hosting yayını ve production anahtarının eklenmesi henüz tamamlanmamıştır; bu işlem teknik liderin Expo hesabıyla yapılmalıdır. APK için `eas.json` içinde dahili `preview` APK profili bulunur; gerçek build için Expo projesi/hesabı, Android uygulama kimliği ve imzalama ayarları gerekir.

## AI bileşeni ve sınırlılıklar

Sor route'u öncelikle `gemini-3.8-flash` modelini kullanır. Sağlayıcı geçici yoğunluk veya zaman aşımı döndürürse, uygulama bunu yanıtta belirterek `gemini-3.5-flash-lite` yedek modelini dener. Yanıt, eğitim kartları ve sistem talimatıyla sınırlandırılır. Kullanılan model adları resmî model listesinde doğrulanmıştır; bu QA turunda kota/ücret kullanabilecek gerçek bir model üretim isteği yapılmamıştır. Gemini model adları ve API kullanımı için [Google Gemini API model dokümantasyonu](https://ai.google.dev/gemini-api/docs/models) temel alınmıştır.

11. hafta için [20 vakalık test seti taslağı](./docs/test-seti.csv) hazırlandı: 10 eğitim, 5 ilaç listesi ve 5 kenar durum vakası. Tıbbi içerik ve kabul ölçütleri ürün sahibi tarafından gözden geçirilmeden doğrulanmış sonuç sayılmamalıdır. [Short 1 senaryo taslağı](./docs/short-1-taslak.md) da çekim öncesi ekip incelemesi için eklendi. Model karşılaştırması ve kullanıcı testi henüz tamamlanmadı.

29 Kasım 2026'da `gemini-3.8-flash` yoğunluk nedeniyle 503 döndürdü; `gemini-3.5-flash-lite` bağlantı testi başarılı oldu. Uygulama geçici yoğunlukta yedek modele geçişi kullanıcıya bildirir. Yerel web derlemesi API route'u başarıyla üretiyor; herkese açık uçtan uca test henüz yapılmadı. AI denemeleri [AI kullanım kaydında](./docs/ai-log.md) tutulur.

## Ölçüm ve model karşılaştırması

- 11. hafta: 20 vaka ve kabul ölçütü taslağı — `docs/test-seti.csv`
- 13. hafta hedefi: toplam 25 vaka, kenar durumlar ve kullanıcı testi
- Model karşılaştırma sonuçları: henüz yok

## Sınırlılıklar ve güvenlik

- Tanı, tedavi veya kişiye özel ilaç/doz önerisi vermez.
- Acil belirtilerde uygulama yerine 112 aranmalıdır.
- Yalnızca sentetik test verileri kullanılmalıdır; gerçek hasta bilgisi girilmemelidir.
- İlaç kayıtları web'de kullanılabilir; web tarayıcısı yerel hatırlatma bildirimi desteklemez. iOS/Android bildirimleri fiziksel cihazda doğrulanmalıdır.
- Herkese açık web yayını, gerçek iOS/Android derlemesi ve kurulum/PWA doğrulaması tamamlanmamıştır.
- API rate limit'i bellek içi sabit pencerelidir; çoklu sunucu/worker arasında ortak kota sağlamaz.
- Ücretsiz kullanım kotası ve model kullanılabilirliği sağlayıcıya bağlıdır; kota veya geçici yoğunluk durumunda servis yanıt vermeyebilir.

## Katkı ve proje notları

Değişiklikleri küçük ve gözden geçirilebilir pull request'lerle gönderin. API anahtarlarını, kişisel bilgileri veya gerçek hasta verilerini commit etmeyin. Bu proje bir ders çalışmasıdır; sağlık profesyonelinin değerlendirmesinin yerine geçmez.
