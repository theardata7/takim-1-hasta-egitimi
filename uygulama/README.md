# Esenivo — uygulama

Expo Router ile geliştirilmiş, sağlık eğitimi ve günlük takip araçları sunan bir React Native uygulaması. Tanı, tedavi veya ilaç/doz önerisi vermez.

## Özellikler

- Hasta eğitimi ve detay sayfaları
- Tansiyon, su ve beslenme takibi
- 5.464 Türkçe besin/yemek kaydıyla besin günlüğü: 5.432 USDA FNDDS kaydı ve 32 tahmini temel besin/Türk yemeği kaydı; makro, mikro ve 65 kaynak besin alanı
- Yetişkinler için yaklaşık kalori/makro hesaplayıcı
- OpenAI API destekli genel sağlık sohbeti (kullanım ücretli olabilir)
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

1. `sunucu/.env.example` dosyasını `sunucu/.env` olarak kopyalayın. Yerel API için `OPENAI_API_KEY` ve isteğe bağlı `OPENAI_MODEL` değerlerini, PostgreSQL için `DATABASE_URL`/`DATABASE_SSL`, ilk yönetici için `INITIAL_ADMIN_EMAIL`/`INITIAL_ADMIN_PASSWORD` değerlerini girin. API kullanımı ücretli olabilir. `.env` dosyasını commit etmeyin. Gerçek kişiye ait sağlık bilgilerini AI API'sine göndermeyin.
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

   Telefonda `EXPO_PUBLIC_API_URL`, web geliştirmede `EXPO_PUBLIC_WEB_API_URL` değerini bilgisayarın yerel IP adresine ayarlayın (ör. `http://192.168.1.100:3002`) ve API `.env` içindeki `CORS_ORIGINS` listesini web origin'inize göre düzenleyin. PostgreSQL veya OpenAI anahtarı yapılandırılmamışsa ilgili API uç noktaları açıkça hata verir. EAS Hosting'de hesap/içerik API'leri Expo Router API route'ları üzerinden doğrudan PostgreSQL'e bağlanır; ayrı Express sunucusu veya `API_SERVER_URL` gerekmez.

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

Otomatik OpenAI servis testleri sağlayıcıyı mock'lar ve gerçek kota tüketmez. `sunucu/openai-test.js` ayrı bir deneme aracıdır; otomatik testlerden bağımsızdır.

## API ve yayın

- Expo API ve yerel Express OpenAI servisi: `src/ai/chat-service.cjs`
- Yanıt kuralları: `../skills/hasta-egitimi-asistani/SKILL.md` (runtime kuralı `src/ai/skill.cjs`)
- Benzer öneriler: `src/data/benzerler.json`; EmbeddingGemma 2 Colab defteri `../notebooks/embeddinggemma.ipynb`
- Web API route'u: `src/app/api/sor+api.ts`
- Yerel mobil API: `sunucu/server.js`
- `OPENAI_API_KEY` yalnızca sunucu tarafında tutulmalıdır. Expo Hosting `secret` türü değişkenleri desteklemez; Expo proje ortamında `sensitive` görünürlük kullanın. Bu değer API route'larının sunucu ortamında kalır, istemci bundle'ına konmaz; Expo hesabındaki yetkili ekip üyelerinin erişebileceğini unutmayın.
- PostgreSQL migration dosyası: `sunucu/migrations/001_init.sql`; migration 60 günlük içerikleri de ilk kez ekler.
- Expo Hosting API route'ları Cloudflare Workers üzerinde çalışır. Neon `Pool` her API isteğinde oluşturulup istek bitince kapatılır; bu, Worker WebSocket bağlantılarının istek ömrünü aşmamasını sağlar. `DATABASE_URL` ve `OPENAI_API_KEY` yalnızca sunucu tarafında kullanılır. `node sunucu/migrate.js` önce kök `.env.local`, sonra `sunucu/.env` dosyasını yükler; önceden tanımlı process değişkenleri ve ilk dosyadaki değerler önceliklidir. Migration `DATABASE_URL_UNPOOLED` kullanır ve TLS doğrulamasını `verify-full` olarak zorunlu tutar.
- EAS Hosting ve OpenAI kullanımında kota/limitler hesaba bağlıdır; sıfır kesinti veya sürekli ücretsiz kullanılabilirlik garantisi yoktur.
- `eas.json` içindeki `production` profili `com.theardata7.iyiyasam` kimliğiyle dahili APK üretir. Expo projesi/hesap yetkisi, production ortam değişkenleri ve EAS imzalama ayarları gereklidir.
- EAS projesi `theardatas-team` hesabına bağlıdır. Güncel üretim sitesi [ana production adresinde](https://theardatas-team-uygulama.expo.app) yayındadır. Eski iyi-yasam alias'ı geriye uyumluluk için korunur. OpenAI yayını 13 Aralık 2026 tarihinde tamamlandı; canlı soru GPT-6 Luna yanıtı verdi.
- YouTube Short 2 ve tanıtım sayfası yayınları içerik/web sorumlularının hesap ve incelemesini bekliyor.
- iPhone/PWA, fiziksel cihaz bildirimleri ve herkese açık API testleri henüz tamamlanmamıştır.

### Ücretsiz production yayını

1. Neon'daki mevcut production projesini kullanın; bağlantı bilgilerini sohbete göndermeyin. Neon CLI'nin çektiği kök `.env.local` içindeki `DATABASE_URL` ve `DATABASE_URL_UNPOOLED` değerlerini Git'e eklemeyin. İlk yönetici için `sunucu/.env` dosyasına benzersiz `INITIAL_ADMIN_EMAIL` ve en az 12 karakterli `INITIAL_ADMIN_PASSWORD` ekleyip `uygulama` klasöründe `node sunucu/migrate.js` çalıştırın. Migration şemayı ve 60 günlük programı hazırlar; yalnızca başarılı bootstrap sonrasında parolayı güvenli bir parola yöneticisine aktardıysanız `.env` içinden kaldırın. Eksik/uyumsuz bootstrap değişkenleri varsa migration veritabanına yazmadan durur.
2. EAS projesi zaten `theardatas-team` hesabına bağlıdır. Expo CLI girişini `npx.cmd eas-cli@latest whoami` ile doğrulayın; `web.output: "server"` ayarını koruyun.
3. EAS `production` environment'ında `DATABASE_URL` ve `OPENAI_API_KEY` **sensitive**; `EXPO_PUBLIC_API_URL` ve `EXPO_PUBLIC_WEB_API_URL` ise **plaintext** olmalıdır. `OPENAI_MODEL` isteğe bağlı sunucu değişkenidir. Hosting değişken türleri ve sınırları için [Expo ortam değişkenleri belgesine](https://docs.expo.dev/eas/environment-variables/usage/#using-environment-variables-with-expo-hosting) bakın. Anahtar değerini Git'e veya sohbete koymayın.
4. `uygulama` klasöründe web export ve yayını yapın. Production web istemcisi API isteklerini her zaman kendi origin adresine gönderir; geliştirme için tanımlanan yerel adresler production web isteklerinde kullanılmaz:

   ```powershell
   $env:EXPO_PUBLIC_WEB_API_URL = ""
   $env:EXPO_PUBLIC_API_URL = "https://theardatas-team-uygulama.expo.app"
   npx.cmd expo export --platform web
   Remove-Item Env:EXPO_PUBLIC_WEB_API_URL
   Remove-Item Env:EXPO_PUBLIC_API_URL
   npx.cmd eas-cli@latest deploy --environment production --prod --alias iyi-yasam
   ```

   Ardından aynı `production` environment ile `npx.cmd eas-cli@latest build --profile production --platform android` APK'sini alın. `EXPO_PUBLIC_API_URL` değişirse APK'yi yeniden oluşturun.

**Ücretsiz katman uyarısı:** EAS Hosting, Neon ve OpenAI kullanımında kota/limit veya geçici 429/503 yanıtları olabilir; OpenAI limitleri hesaba göre değişebilir. Ücretli plan/faturalandırma açmayın. Hasta adı, iletişim bilgisi veya gerçek sağlık verisi göndermeyin. Hiçbir sır değerini sohbete yazmayın.

### Premium arayüz ve yayın kontrolü

- Aktivite ekranında kas atlası, döndürülebilir şematik 3B model ve başlangıç/bitiş hareket kılavuzu bulunur. Model klinik düzeyde bir anatomi simülasyonu değildir.
- Yemek stüdyosunda dokuz görselli tarif, porsiyon ölçekleme, malzeme ve yapılış kontrol listeleri bulunur. Görseller yapay zekâ ile üretilmiş temsili sunumlardır. Doğrulanmamış besin değerleri yerine süre, malzeme ve hazırlık adımları gösterilir.
- EAS GitHub bağlantısı ve yayın yetkisi varsa `.eas/workflows/publish-web.yml` elle çalıştırılabilir; otomatik production yayını yapmaz. Mevcut `iyi-yasam` alias'ını günceller. Yayın öncesinde production environment ayarlarını yetkili hesapta doğrulayın.
- Yayın sonrasında `/api/durum` ve `/sor` ekranını kontrol edin. Durum uç noktasının anahtar bildirimi gerçek AI yanıtının kanıtı değildir; kişisel veri içermeyen bir eğitim sorusuyla yanıtı ayrıca doğrulayın. Anahtarın kendisini istemciye göndermeyin.
