# İyi Yaşam — uygulama

Expo Router ile geliştirilmiş, sağlık eğitimi ve günlük takip araçları sunan bir React Native uygulaması. Tanı, tedavi veya ilaç/doz önerisi vermez.

## Özellikler

- Hasta eğitimi ve detay sayfaları
- Tansiyon, su ve beslenme takibi
- 5.464 Türkçe besin/yemek kaydıyla besin günlüğü: 5.432 USDA FNDDS kaydı ve 32 tahmini temel besin/Türk yemeği kaydı; makro, mikro ve 65 kaynak besin alanı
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

Beslenme kataloğu `src/data/yemek-katalogu.json` içinde 5.464 Türkçe adlandırılmış kayıt içerir. USDA FNDDS 2021–2023 kaynağındaki 5.432 kaydın ad, kategori, besin adı ve porsiyon açıklamaları otomatik çevrilmiştir; çeviriler uzman tarafından doğrulanmamıştır. Besin değeri bulunan 5.431 kayıtta 65 kaynak besin alanının 100 g değerleri saklanır. Kaynağın değer sağlamadığı tek kayıt açıkça belirtilir ve günlüğe eklenemez. 32 temel besin/geleneksel yemek tahmini makro ve mikro değerleri taşır ve ekranda tahmini olarak işaretlenir. Tarif/marka/pişirme farkları sonucu değiştirir. İngilizce ham kaynak veritabanı uygulama deposunda tutulmaz; katalog sağlık önerisi değildir.

### Fiziksel aktivite prototipi

`/aktivite` ekranındaki 60 günlük içerik genel eğitim/prototip niteliğindedir; tıbbi rehabilitasyon, tanı, tedavi veya sağlık sonucu garantisi değildir ve sağlık uzmanı incelemesinden geçmemiştir. Her farklı hareket için başlangıç/hareket çizimi ve harekete özel üç adımlı yapılış rehberi bulunur. Egzersiz önizlemesi ön/arka kas anatomisi görselinde ilgili kas gruplarını kırmızı nabız vurgusuyla gösterir; bu eşleştirme yaklaşık ve şematiktir. Sayaç ve seçenekler düşük yoğunluklu alternatifi, dinlenmeyi ve hareketi atlamayı destekler. Ağrı, baş dönmesi, göğüs ağrısı veya ciddi nefes darlığında hareket durdurulmalı; acil belirtilerde 112 aranmalıdır.

Kas görseli, OpenStax / Tomáš Kebert / umimeto.org tarafından hazırlanan [Wikimedia Commons “Muscles front and back.svg”](https://commons.wikimedia.org/wiki/File:Muscles_front_and_back.svg) eserinden uyarlanmış, gri tonlamalı bir türevdir. Lisans: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Eserdeki kaynak ve değişiklik bilgisi uygulama içindeki kas analizi ekranında da gösterilir.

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

   İlk yönetici bilgileri `sunucu/.env` içindeki `INITIAL_ADMIN_EMAIL` ve
   `INITIAL_ADMIN_PASSWORD` değerleridir. En az 12 karakterli, benzersiz bir
   parola kullanın; bu bilgileri sohbete veya kaynak koduna yazmayın. İlk
   yönetici hesabı oluşturulduktan sonra uygulamadaki **Giriş yap** ekranından
   bu e-posta/parolayla giriş yapın; yönetici rolü sizi panele yönlendirir.
   Hasta hesapları aynı kayıt ekranından açılır. Hesaplar PostgreSQL'de tutulur;
   tansiyon, ilaç, su ve beslenme günlükleri bu sürümde cihazda kalır.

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

Yönetim paneli hesap özetlerini, kullanıcı aramasını/sayfalamayı ve içerik
yönetimini sunar. Sağlık takip verilerini veya kullanıcı parolalarını göstermez.
Gerçek veritabanı bağlantısı ve ilk yönetici hesabı olmadan admin girişi
yapılamaz; uygulama açılışta örnek/yapay admin hesabı oluşturmaz.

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
