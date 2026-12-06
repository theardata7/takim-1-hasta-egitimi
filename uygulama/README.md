# İyi Yaşam — uygulama

Expo Router ile geliştirilmiş, sağlık eğitimi ve günlük takip araçları sunan bir React Native uygulaması. Tanı, tedavi veya ilaç/doz önerisi vermez.

## Özellikler

- Hasta eğitimi ve detay sayfaları
- Tansiyon, su ve beslenme takibi
- 69 Türkçe adlandırılmış kayıtla Türk ve 12 dünya mutfağından besin günlüğü; kalori, protein, karbonhidrat, yağ, lif, şeker, sodyum, potasyum, kalsiyum ve demir takibi
- Yetişkinler için yaklaşık kalori/makro hesaplayıcı
- Groq API destekli genel sağlık sohbeti (ücretsiz plan kotasıyla)
- Eğitim detaylarında benzer öneriler
- Kullanıcının kendi belirlediği ilaç adı/saatleri için cihaz içi kayıt ve kullanım işaretleme
- iOS/Android yerel ilaç hatırlatmaları; web bildirimleri desteklenmez
- Hesap oluşturma/giriş ve kullanıcıya özel cihaz oturumu
- Yönetici paneli: hesap özetleri, kullanıcı durumu, eğitim/duyuru ve aktivite metinleri
- 60 farklı günlük plan içeren başlangıç seviyesi fiziksel aktivite prototipi; ilerleme hesapla PostgreSQL'e eşitlenebilir
- Egzersiz adımları, mola sayacı, günlük ilerleme ve başarı rozetleri

Tansiyon, ilaç, su ve beslenme günlükleri AsyncStorage'da kullanıcı hesabına göre yerel olarak ayrılır; bu kayıtlar sunucuya yüklenmez ve cihazlar arasında eşitlenmez. Aktivite ilerlemesi oturum açıldığında PostgreSQL'e eşitlenir. Yönetici uç noktaları kişisel sağlık günlüklerini okumaz. Gerçek hasta verileri geliştirme/test için kullanılmamalıdır. Sağlık içerikleri ve hesaplamalar sağlık uzmanı değerlendirmesini bekler.

Beslenme kataloğu `src/data/yemek-katalogu.json` içinde Türkçe adlandırılmış, mutfak/kategori etiketli ve USDA FNDDS kaynak kimliği taşıyan seçilmiş kayıtlardır. Değerler 100 g içindir; geleneksel yemeklerde eşdeğer genel kayıt referans alınmış olabilir. İngilizce ham kaynak veritabanı uygulama deposunda tutulmaz. Besin değerleri yaklaşık eğitim amaçlıdır, tarif/marka/pişirme farkları gerçek sonucu değiştirir.

### Fiziksel aktivite prototipi

`/aktivite` ekranındaki 60 günlük içerik genel eğitim/prototip niteliğindedir; tıbbi rehabilitasyon, tanı, tedavi veya sağlık sonucu garantisi değildir ve sağlık uzmanı incelemesinden geçmemiştir. Egzersiz gösterimleri bu sürümde statik yönergelerdir; sayaç ve seçenekler düşük yoğunluklu alternatifi, dinlenmeyi ve hareketi atlamayı destekler. Ağrı, baş dönmesi, göğüs ağrısı veya ciddi nefes darlığında hareket durdurulmalı; acil belirtilerde 112 aranmalıdır.

Aktivite ilerlemesi AsyncStorage'da hesap kimliğine göre ayrılır ve oturum açıldığında kullanıcıya özel API kaydıyla eşitlenir. iOS/Android günlük hatırlatması isteğe bağlıdır. Web üzerinde yerel bildirim desteklenmez. 60. gün tamamlanınca WhatsApp bağlantısı, kullanıcının onayıyla hazır mesajı açar; sağlık verisi eklenmez.

## Kurulum

Node.js ve npm gerekir.

Komutları depo kökünden çalıştırın.

1. `sunucu/.env.example` dosyasını `sunucu/.env` olarak kopyalayın. Ücretsiz Groq planından alınan `GROQ_API_KEY`, isteğe bağlı `GROQ_MODEL`, `DATABASE_URL`, `DATABASE_SSL`, `INITIAL_ADMIN_EMAIL` ve (en az 12 karakterli) `INITIAL_ADMIN_PASSWORD` yalnızca bu sunucu dosyasında saklanır. Anahtarı [Groq Console](https://console.groq.com/keys) üzerinden alın; ücretli plana/faturalandırmaya geçmeyin. `.env` dosyasını commit etmeyin.
2. `uygulama/.env.example` dosyasını `uygulama/.env` olarak kopyalayın. Yerel mobil API için `EXPO_PUBLIC_API_URL`, web geliştirmede doğrudan Express API'ye bağlanmak için `EXPO_PUBLIC_WEB_API_URL` değerlerini yerel sunucu adresine ayarlayın. İkisi de herkese açık adreslerdir; API anahtarı veya veritabanı bilgisi koymayın.
3. PostgreSQL şemasını kurup yönetici bootstrap işlemini çalıştırın:

   ```powershell
   cd uygulama\sunucu
   npm.cmd install
   npm.cmd run db:migrate
   ```

4. API sunucusunu başlatın:

   ```powershell
   cd uygulama\sunucu
   npm.cmd start
   ```

5. Uygulamayı ayrı terminalden başlatın:

   ```powershell
   cd uygulama
   npm.cmd install
   npx.cmd expo start --web
   ```

   Telefonda `EXPO_PUBLIC_API_URL`, web geliştirmede `EXPO_PUBLIC_WEB_API_URL` değerini bilgisayarın yerel IP adresine ayarlayın (ör. `http://192.168.1.100:3002`) ve API `.env` içindeki `CORS_ORIGINS` listesini web origin'inize göre düzenleyin. PostgreSQL veya bootstrap yöneticisi yapılandırılmamışsa hesap uç noktaları açıkça hata verir. Web'de `EXPO_PUBLIC_WEB_API_URL` boş bırakılırsa Expo Router aynı-origin API route'ları kullanılır; Expo Hosting'de bu route'ların Express'e proxy yapması için server ortamında `API_SERVER_URL` gerekir. Canlı yayın için API ve PostgreSQL'in ayrıca HTTPS ile barındırılması gerekir.

## Kontroller

Uygulama klasöründe (`cd uygulama`):

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npx.cmd expo-doctor
npx.cmd expo export --platform web
```

`cd sunucu; npm.cmd run test:groq` gerçek Groq isteği gönderir ve ücretsiz kotayı tüketir. Otomatik testler sağlayıcıyı mock'lar. Bu çalışma sırasında sentetik eğitim sorusuyla bir canlı API denemesi başarılı oldu.

## API ve yayın

- Ortak servis: `src/ai/chat-service.cjs`
- Yanıt kuralları: `../skills/hasta-egitimi-asistani/SKILL.md` (runtime kuralı `src/ai/skill.cjs`)
- Benzer öneriler: `src/data/benzerler.json`; EmbeddingGemma 2 Colab defteri `../notebooks/embeddinggemma.ipynb`
- Web API route'u: `src/app/api/sor+api.ts`
- Yerel mobil API: `sunucu/server.js`
- `GROQ_API_KEY` yalnızca `sunucu/.env` veya üretimde server-side hosting secrets alanında tutulmalıdır.
- PostgreSQL migration dosyası: `sunucu/migrations/001_init.sql`; migration 60 günlük içerikleri de ilk kez ekler.
- Web'de üretimde `EXPO_PUBLIC_WEB_API_URL` boş bırakılıp Expo server ortamında `API_SERVER_URL` tanımlanmalıdır; Express `CORS_ORIGINS` içine EAS web origin'i eklenir. Bu oturumda canlı servis kurulmamış veya ücretli hizmet kullanılmamıştır.
- EAS Hosting canlı yayını ve production gizli değişken ayarı teknik liderin Expo hesabını gerektirir; bu projede canlı yayın yapılmamıştır.
- `eas.json` içindeki `preview` profili dahili Android APK çıktısı içindir. Cloud build için Expo hesabı/projesi, Android uygulama kimliği ve imzalama ayarları gerekir.
- Android APK derlemesi bu çalışma turunda başlatılmadı: EAS CLI/oturumu ve kalıcı production API adresi bu ortamda yok.
- YouTube Short 2 ve tanıtım sayfası yayınları içerik/web sorumlularının hesap ve incelemesini bekliyor.
- iPhone/PWA, fiziksel cihaz bildirimleri ve herkese açık API testleri henüz tamamlanmamıştır.
