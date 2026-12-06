# İyi Yaşam — Hasta Eğitimi Asistanı

Klinik ve eczaneler için tasarlanan, sağlık eğitimini ve günlük takip araçlarını bir araya getiren ders projesi. Uygulama tanı koymaz ve tedavi ya da ilaç dozu önermez.

## Takım ve roller

| Rol | Sorumlu | Çıktılar |
|---|---|---|
| Ürün sahibi | Şevval Utku (Hemşirelik) | Sağlık içeriği, test vakaları, alan doğruluğu ve kullanıcı testi |
| İçerik ve yayın sorumlusu | Hasan Ege Yaşar (İşletme) | YouTube videoları, tanıtım metinleri, benimseme planı ve sunum |
| Teknik lider | Şehid Şemma (BP) | Mimari, repo düzeni, PR incelemesi, web ve APK yayını |
| Uygulama geliştiricisi | Arda Ataseven (BP) | Uygulama ekranları ve API route |
| AI ve ölçüm sorumlusu | Ekin Erekin (BP) | Agent Skill, benzer kayıtlar, model karşılaştırması ve AI kullanım kaydı |
| Web sayfası sorumlusu | Oğulcan Ahmet Özgüven (BP) | GitHub Pages tanıtım sitesi ve medya bağlantıları |

## Problem ve hedef kullanıcı

Kronik hastalığı olan yetişkinler ve yakınları sağlık eğitimini sade biçimde bulmak, günlük ölçümlerini takip etmek ve temel sağlık sorularını anlamak isteyebilir. İlaç kullanımı ve günlük bakım bilgisi kısa muayene veya eczane görüşmelerinde dağınık kalabilir; evde yanıt arayan kişiler de güvenilirliği belirsiz kaynaklarla karşılaşabilir. Küçük klinik ve eczaneler tekrarlayan hasta eğitimini destekleyecek anlaşılır materyallerden yararlanabilir. Test verileri sentetiktir; uygulama tanı, tedavi veya ilaç dozu önermez.

Uygulama; eğitim kartları, tansiyon, su ve beslenme takibi ile genel sağlık soruları için araçlar sunar. İlaçlarım ekranı, kullanıcının kendi belirlediği ilaç adını ve saatlerini cihazda saklar; iOS/Android'de yerel hatırlatmalar kurabilir. Web'de bildirim desteği yoktur. Aktivite ve egzersiz içerikleri eğitim/prototip niteliğindedir; sağlık uzmanı değerlendirmesi yerine geçmez.

## Kullanıcı görevleri

1. Hipertansiyon eğitim kartını bulun.
2. Bir ilaç için sabah 9 hatırlatması ekleyin.
3. Sor ekranında bir sağlık eğitimi sorusu sorun.

## Benimseme

Uygulamanın, sağlık bilgisine ihtiyaç duyduğu anda kısa ve anlaşılır eğitim içeriği arayan yetişkinler ve yakınları tarafından kullanılması hedefleniyor. Ücretsiz ve kolay erişilebilir olması, kişinin eğitim kartlarını ve günlük takip araçlarını tek yerde bulmasını sağlayabilir. Kullanıcılar profesyonel görüşün yerini tutmadığı, kişisel durumlarına özel tavsiye vermediği veya henüz ilaç hatırlatma özelliği sunmadığı için uygulamayı tercih etmeyebilir; bu nedenle içerik her zaman sağlık uzmanına danışma seçeneğini açıkça belirtir.

## Ekranlar ve özellikler

- Ana sayfa ve hızlı erişim
- Hasta eğitimi kartları ve kart detayları
- Tansiyon günlüğü
- Su takibi
- Beslenme günlüğü
- Kalori ve örnek makro hesaplayıcı
- Groq API destekli “Yapay Zekâya Sor” (ücretsiz kullanım kotasıyla)
- İlaçlarım: ilaç adı/saat CRUD, günlük kullanım işareti, cihaz içi kalıcılık; yerel bildirimler yalnızca iOS/Android'de
- 60 Günde Zinde Kal: 60 farklı günlük başlangıç seviyesi planı, düşük yoğunluklu alternatifler, sayaç ve cihaz içi ilerleme takibi; sağlık uzmanı onayı bekleyen prototip
- Hesap oluşturma/giriş, kullanıcıya özel aktivite ilerlemesi, profil ve yönetici paneli
- Yönetici paneli: kullanıcı hesap durumu, anonim özetler, eğitim içerikleri, duyurular ve günlük program metinleri

Eğitim ekranında üç genel kart, sohbet asistanının bağlamında ise ayrıca `uygulama/src/data/veri.json` içindeki 10 kaynaklı sağlık kartı bulunur. İçerik ve test cevapları ürün sahibi tarafından sağlık kaynaklarıyla doğrulanmalıdır.

## Canlı bağlantılar

- GitHub deposu: https://github.com/theardata7/takim-1-hasta-egitimi
- Web uygulaması: EAS Hosting yayını ve herkese açık API testi bekleniyor
- Android APK: dahili `preview` profili hazır; EAS hesabı/CLI ve kalıcı API adresi gerektiğinden build henüz başlatılmadı
- Short 2 ve tanıtım sayfası güncellemesi: içerik/yayın sorumlusunun çalışması bekleniyor

## Kurulum ve yerel çalıştırma

Gereksinimler: Node.js ve npm. API anahtarını hiçbir zaman kaynak koduna veya `EXPO_PUBLIC_` değişkenine koymayın.

1. `uygulama/sunucu/.env.example` dosyasını `uygulama/sunucu/.env` olarak kopyalayın. Groq'un ücretsiz geliştirici planından alınan `GROQ_API_KEY` değerini, istenirse `GROQ_MODEL` değerini ve PostgreSQL kullanacaksanız `DATABASE_URL` ile ilk yönetici ayarlarını yalnızca bu sunucu dosyasında tanımlayın. API anahtarını [Groq Console](https://console.groq.com/keys) üzerinden alın; ücretli plana veya faturalandırmaya geçmeyin. Anahtar yoksa sohbet özelliği açıkça kapalı kalır.
2. `uygulama/.env.example` dosyasını `uygulama/.env` olarak kopyalayın. `EXPO_PUBLIC_API_URL` mobil, `EXPO_PUBLIC_WEB_API_URL` yerel web geliştirmesi için API sunucusu adresini gösterir; bu dosyaya Groq/DB/ilk yönetici parolası koymayın.
3. Şemayı uygulayıp ilk yönetici hesabını hazırlayın:

   ```powershell
   cd uygulama\sunucu
   npm.cmd install
   npm.cmd run db:migrate
   ```

   Migrasyon 60 günlük programı ve tabloları oluşturur. `INITIAL_ADMIN_*` değerleri verilmediyse yönetici hesabı oluşturulmaz; daha sonra sunucu ortamında ayarlanıp migrasyon yeniden çalıştırılabilir.

4. API sunucusunu başlatın:

   ```powershell
   cd uygulama\sunucu
   npm.cmd start
   ```

5. Uygulamayı ayrı terminalde başlatın:

   ```powershell
   cd uygulama
   npm.cmd install
   npx.cmd expo start --web
   ```

   Telefonda test için `EXPO_PUBLIC_API_URL` değerini bilgisayarın yerel IP adresine ayarlayın ve iki cihazı aynı Wi-Fi ağına bağlayın. Yerel web'de de istemci Express adresine gider; `CORS_ORIGINS` içine web origin'ini ekleyin. Üretimde Express API ve PostgreSQL ayrı bir HTTPS hizmetinde barındırılmalıdır. EAS web'de aynı-origin proxy için EAS server ortamına `API_SERVER_URL` (Express adresi) ekleyin, `EXPO_PUBLIC_WEB_API_URL` değişkenini boş bırakın ve Express `CORS_ORIGINS` listesine EAS origin'ini koyun. Mobil release için `EXPO_PUBLIC_API_URL` public backend adresine ayarlanır. `GROQ_API_KEY`, `GROQ_MODEL`, `DATABASE_URL`, `DATABASE_SSL`, `INITIAL_ADMIN_EMAIL` ve `INITIAL_ADMIN_PASSWORD` yalnızca server-side secrets olarak yapılandırılmalıdır. Groq ücretsiz planında da kota ve model erişimi değişebilir.

   Canlı API denemesi `cd uygulama\sunucu; npm.cmd run test:groq` ile elle yapılabilir. Bu komut gerçek bir Groq isteği gönderir ve ücretsiz kotayı kullanır; otomatik testler sağlayıcıyı mock'lar. Bu çalışmada sentetik eğitim sorusuyla bir canlı Groq denemesi başarılı oldu.

Uygulama testleri ve yerel üretim web dışa aktarımı:

```powershell
cd uygulama
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npx.cmd expo export --platform web
```

## Mimari

- Expo SDK 58, Expo Router, React Native ve TypeScript
- `uygulama/src/app/api/sor+api.ts`: sunucu tarafı `POST /api/sor` route'u
- `uygulama/src/app/sor.tsx`: sohbet arayüzü
- `uygulama/src/ai/skill.cjs`: ortak sağlık asistanı yanıt kuralları
- `uygulama/src/ai/chat-service.cjs`: web ve mobil için ortak Groq istek/geçmiş/hata yönetimi
- `uygulama/src/data/veri.json`: uygulamanın eğitim kartları
- `uygulama/src/data/benzerler.json`: detay sayfalarındaki benzer eğitim önerileri
- `skills/hasta-egitimi-asistani/SKILL.md`: AI yanıt kuralları
- `uygulama/sunucu/server.js`: mobil geliştirme için yerel Express API'si
- `GROQ_API_KEY`: yalnızca `uygulama/sunucu/.env` veya sunucu hosting ortamında tutulur; Expo istemci `.env` dosyasına koyulmaz
- `uygulama/src/ai/auth-service.cjs`: parola hash'i, oturum ve kullanıcı/yönetici iş mantığı
- `uygulama/sunucu/migrations/001_init.sql`: PostgreSQL şeması

Web yayını `web.output: "server"` ile API route'u da içerecek şekilde yapılandırılmıştır; yerel web export'u `/api/sor` route'unu üretecek şekilde doğrulanmıştır. EAS Hosting yayını ve production anahtarının eklenmesi henüz tamamlanmamıştır; bu işlem teknik liderin Expo hesabıyla yapılmalıdır. APK için `eas.json` içinde dahili `preview` APK profili bulunur; gerçek build için Expo projesi/hesabı, Android uygulama kimliği ve imzalama ayarları gerekir.

## AI bileşeni ve sınırlılıklar

Sor route'u Groq'un OpenAI uyumlu Chat Completions API'sini ve varsayılan `openai/gpt-oss-20b` modelini kullanır (`GROQ_MODEL` ile değiştirilebilir). Sağlayıcı erişim hataları, ücretsiz plan kotaları ve zaman aşımı Türkçe hata yanıtlarına dönüştürülür; otomatik yedek/ücretli sağlayıcıya geçiş yapılmaz. Yanıt, eğitim kartları ve sistem talimatıyla sınırlandırılır. Groq ücretsiz API erişimi kota/hesap koşullarına bağlıdır ve kesintisiz çalışma garantisi vermez. Model/deprecation bilgileri [Groq modeller](https://console.groq.com/docs/models), [Groq API uyumluluğu](https://console.groq.com/docs/openai) ve [Groq model geçişleri](https://console.groq.com/docs/deprecations) dokümanlarına göre seçilmiştir.

Beslenme günlüğü, 5.432 USDA FNDDS kaydı ve 32 tahmini temel besin/Türk yemeği kaydı olmak üzere 5.464 Türkçe adlandırılmış kayıt içerir. USDA açıklamaları, kategorileri, besin adları ve porsiyonları otomatik çevrilmiştir; uzman tarafından doğrulanmamıştır. 5.431 USDA kaydında 65 besin alanının kaynağa ait değerleri saklanır; kaynakta besin değeri olmayan tek kayıt açıkça işaretlenip günlüğe eklenemez. 32 tahmini kayıt doğrulanmış ölçüm olarak sunulmaz. Değerler 100 g içindir; tarif farkları sonucu değiştirir. Günlük kayıtlar cihazda saklanır ve sağlık uzmanı önerisi değildir.

11. hafta için [20 vakalık test seti taslağı](./docs/test-seti.csv) hazırlandı: 10 eğitim, 5 ilaç listesi ve 5 kenar durum vakası. Tıbbi içerik ve kabul ölçütleri ürün sahibi tarafından gözden geçirilmeden doğrulanmış sonuç sayılmamalıdır. [Short 1 senaryo taslağı](./docs/short-1-taslak.md) da çekim öncesi ekip incelemesi için eklendi. Model karşılaştırması ve kullanıcı testi henüz tamamlanmadı.

12. hafta güncellemesinde Gemini istemcisi Groq API çağrılarıyla değiştirildi. Bir canlı sentetik soru denemesi başarılı olsa da sağlayıcı kotası ve kullanılabilirliği garanti edilmez; otomatik testler sağlayıcıyı mock'lar. AI denemeleri [AI kullanım kaydında](./docs/ai-log.md) tutulur.

Hafta hafta yapılanlar, tamamlanmayan ekip işleri ve sunum özeti [AI kullanım ve haftalık çalışma kaydında](./docs/ai-log.md) yer alır.

## Ölçüm ve model karşılaştırması

- 11. hafta: 20 vaka ve kabul ölçütü taslağı — `docs/test-seti.csv`
- 12. hafta: SKILL, benzer kayıt önerisi ve Groq sağlayıcı değişimi; gerçek Colab benzerlik üretimi, ürün sahibi incelemesi ve canlı API doğrulaması bekliyor. [Short 2 çekim taslağı](./docs/short-2-taslak.md) hazır; yayın bekliyor.
- 13. hafta hedefi: toplam 25 vaka, kenar durumlar ve kullanıcı testi
- Model karşılaştırma sonuçları: henüz yok

## Sınırlılıklar ve güvenlik

- Tanı, tedavi veya kişiye özel ilaç/doz önerisi vermez.
- Acil belirtilerde uygulama yerine 112 aranmalıdır.
- Yalnızca sentetik test verileri kullanılmalıdır; gerçek hasta bilgisi girilmemelidir.
- İlaç kayıtları web'de kullanılabilir; web tarayıcısı yerel hatırlatma bildirimi desteklemez. iOS/Android bildirimleri fiziksel cihazda doğrulanmalıdır.
- Herkese açık web yayını, gerçek iOS/Android derlemesi ve kurulum/PWA doğrulaması tamamlanmamıştır.
- API rate limit'i bellek içi sabit pencerelidir; çoklu sunucu/worker arasında ortak kota sağlamaz.
- Tansiyon, ilaç, su ve beslenme günlükleri cihazda kullanıcı hesabına göre ayrılır ancak sunucular arasında eşitlenmez; aktivite ilerlemesi hesapla PostgreSQL'e eşitlenir. Yönetici uç noktaları sağlık takip kayıtlarını açığa çıkarmaz.
- PostgreSQL bağlantısı bu geliştirme oturumunda yapılandırılmadığı için migration, gerçek hesap oluşturma/giriş ve cihazlar arası DB testi çalıştırılmamıştır.
- Ücretsiz kullanım kotası ve model kullanılabilirliği sağlayıcıya bağlıdır; kota veya geçici yoğunluk durumunda servis yanıt vermeyebilir.

## Katkı ve proje notları

Değişiklikleri küçük ve gözden geçirilebilir pull request'lerle gönderin. API anahtarlarını, kişisel bilgileri veya gerçek hasta verilerini commit etmeyin. Bu proje bir ders çalışmasıdır; sağlık profesyonelinin değerlendirmesinin yerine geçmez.
