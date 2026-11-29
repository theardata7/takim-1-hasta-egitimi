# İyi Yaşam — uygulama

Expo Router ile geliştirilmiş, sağlık eğitimi ve günlük takip araçları sunan bir React Native uygulaması. Tanı, tedavi veya ilaç/doz önerisi vermez.

## Özellikler

- Hasta eğitimi ve detay sayfaları
- Tansiyon, su ve beslenme takibi
- Yetişkinler için yaklaşık kalori/makro hesaplayıcı
- Gemini destekli genel sağlık sohbeti
- Kullanıcının kendi belirlediği ilaç adı/saatleri için cihaz içi kayıt ve kullanım işaretleme
- iOS/Android yerel ilaç hatırlatmaları; web bildirimleri desteklenmez

Kayıtlar AsyncStorage ile yerel cihazda tutulur. Gerçek hasta verileri geliştirme/test için kullanılmamalıdır. Sağlık içerikleri ve hesaplamalar sağlık uzmanı değerlendirmesini bekler.

## Kurulum

Node.js ve npm gerekir.

1. `uygulama/.env.example` dosyasını `.env` olarak kopyalayın. Gemini anahtarını yalnızca `GEMINI_API_KEY` değişkenine ekleyin; `EXPO_PUBLIC_` öneki kullanmayın ve `.env` dosyasını commit etmeyin.
2. Web uygulamasını başlatın:

   ```powershell
   npm install
   npx expo start --web
   ```

   Web sohbeti aynı-origin Expo Router `/api/sor` route'unu kullanır.

3. iOS/Android geliştirme sırasında uygulama `.env` dosyasındaki `EXPO_PUBLIC_API_URL` değerini bilgisayarın yerel IP adresine ayarlayın (ör. `http://192.168.1.100:3002`). `uygulama/sunucu/.env.example` dosyasını `uygulama/sunucu/.env` olarak kopyalayın ve `GEMINI_API_KEY` değerini yalnızca orada tanımlayın. Sunucuyu ayrı terminalde çalıştırın:

   ```powershell
   cd sunucu
   npm install
   npm start
   ```

   Başka terminalde proje kökünde:

   ```powershell
   npx expo start
   ```

## Kontroller

Uygulama klasöründe:

```powershell
npm test
npm run typecheck
npm run lint
npx expo-doctor
npx expo export --platform web
```

`sunucu/npm run test:gemini` gerçek Gemini isteği gönderir ve sağlayıcı kotası/ücreti kullanabilir. Yalnızca açık onayla çalıştırın. Otomatik testler provider çağrılarını mock'lar.

## API ve yayın

- Ortak servis: `src/ai/chat-service.cjs`
- Web API route'u: `src/app/api/sor+api.ts`
- Yerel mobil API: `sunucu/server.js`
- API anahtarı yalnızca sunucu ortamında tutulmalıdır.
- EAS Hosting canlı yayını ve production gizli değişken ayarı teknik liderin Expo hesabını gerektirir; bu projede canlı yayın yapılmamıştır.
- `eas.json` içindeki `preview` profili dahili Android APK çıktısı içindir. Cloud build için Expo hesabı/projesi, Android uygulama kimliği ve imzalama ayarları gerekir.
- iPhone/PWA, fiziksel cihaz bildirimleri ve herkese açık API testleri henüz tamamlanmamıştır.
