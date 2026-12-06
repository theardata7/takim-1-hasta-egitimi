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
- Sunucu tarafı Gemini API destekli “Yapay Zekâya Sor” (ücretsiz kullanım kotasıyla)
- İlaçlarım: ilaç adı/saat CRUD, günlük kullanım işareti, cihaz içi kalıcılık; yerel bildirimler yalnızca iOS/Android'de
- 60 Günde Zinde Kal: 60 farklı günlük başlangıç seviyesi planı, düşük yoğunluklu alternatifler, sayaç ve cihaz içi ilerleme takibi; sağlık uzmanı onayı bekleyen prototip
- Hesap oluşturma/giriş, kullanıcıya özel aktivite ilerlemesi, profil ve yönetici paneli
- Yönetici paneli: kullanıcı hesap durumu, anonim özetler, eğitim içerikleri, duyurular ve günlük program metinleri

Eğitim ekranında üç genel kart, sohbet asistanının bağlamında ise ayrıca `uygulama/src/data/veri.json` içindeki 10 kaynaklı sağlık kartı bulunur. İçerik ve test cevapları ürün sahibi tarafından sağlık kaynaklarıyla doğrulanmalıdır.

## Canlı bağlantılar

- GitHub deposu: https://github.com/theardata7/takim-1-hasta-egitimi
- Web uygulaması: [EAS Hosting production](https://theardatas-team-uygulama--iyi-yasam.expo.app); 6 Aralık 2026 tarihli denetimde ana sayfa ve yalnızca yapılandırma kontrolü yapan `GET /api/sor` HTTP 200 döndürdü. Bu GET kontrolü model yanıtı üretmez.
- Android APK: EAS `production` profiliyle derleme tamamlandı ve Git dışında kalıcı yedek alındı. Kullanıcı Android APK'yı telefonuna kurup uygulamanın hatasız çalıştığını doğruladığını bildirdi; bu kullanıcı doğrulamasıdır, bağımsız cihaz testi değildir.
- Short 2 ve tanıtım sayfası güncellemesi: içerik/yayın sorumlusunun çalışması bekleniyor

## Kurulum ve yerel çalıştırma

Gereksinimler: Node.js ve npm. API anahtarını hiçbir zaman kaynak koduna veya `EXPO_PUBLIC_` değişkenine koymayın.

1. `uygulama/sunucu/.env.example` dosyasını `uygulama/sunucu/.env` olarak kopyalayın. Gemini ücretsiz katmanından alınan `GEMINI_API_KEY` ile isteğe bağlı `GEMINI_MODEL` değerini ve yerel API/ilk yönetici ayarlarını yalnızca sunucu ortamında tanımlayın. API anahtarını [Google AI Studio](https://aistudio.google.com/apikey) üzerinden alın; ücretli plana veya faturalandırmaya geçmeyin. Anahtar yoksa sohbet özelliği açıkça kapalı kalır.
2. `uygulama/.env.example` dosyasını `uygulama/.env` olarak kopyalayın. `EXPO_PUBLIC_API_URL` mobil, `EXPO_PUBLIC_WEB_API_URL` yerel web geliştirmesi içindir; bu dosyaya Gemini/DB/ilk yönetici parolası koymayın.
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

   Yerel API için `EXPO_PUBLIC_API_URL` değerini bilgisayarın yerel IP adresine ayarlayın ve iki cihazı aynı Wi-Fi ağına bağlayın. EAS Hosting'de Expo Router API route'ları PostgreSQL'e doğrudan bağlanır; ayrı `API_SERVER_URL` proxy'si gerekmez. `GEMINI_API_KEY`, `GEMINI_MODEL`, `DATABASE_URL` ve yönetici bootstrap değişkenlerini yalnızca sunucu tarafı ortamında tutun. Gemini kotası ve kullanılabilirliği ücretsiz katmanda garanti edilmez.

   Otomatik testler sağlayıcıyı mock'lar. Kota yenilenene kadar canlı Gemini isteği göndermeyin. UTF-8 test betiği ve kota sonrası kontrollü test talimatları [karar tablosundadır](./docs/karar-tablosu.md).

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
- `uygulama/src/ai/gemini-chat-service.cjs`: Gemini istek/geçmiş/hata yönetimi
- `uygulama/src/data/veri.json`: uygulamanın eğitim kartları
- `uygulama/src/data/benzerler.json`: detay sayfalarındaki benzer eğitim önerileri
- `skills/hasta-egitimi-asistani/SKILL.md`: AI yanıt kuralları
- `uygulama/sunucu/server.js`: mobil geliştirme için yerel Express API'si
- `GEMINI_API_KEY`: yalnızca sunucu ortamında tutulur; Expo istemci bundle'ına konulmaz
- `uygulama/src/ai/auth-service.cjs`: parola hash'i, oturum ve kullanıcı/yönetici iş mantığı
- `uygulama/sunucu/migrations/001_init.sql`: PostgreSQL şeması

Web yayını `web.output: "server"` ile API route'larını içerir. Production ana sayfası ve Gemini anahtarının yapılandırma durumu GET ile kontrol edilmiştir; bu kontrol inference çalıştırmaz. EAS production APK derlemesi tamamlandı ve belirtilen yerel klasöre kalıcı yedek alındı. Bu yedek Git'e eklenmemiştir. APK'nın telefonda hatasız çalıştığı kullanıcı tarafından bildirilmiştir; dağıtım linki sonraki teknik teslim adımlarındandır.

## AI bileşeni ve sınırlılıklar

Sor route'u Gemini REST API'sini kullanır. Sağlayıcı erişim hataları, ücretsiz plan kotaları ve zaman aşımı Türkçe hata yanıtlarına dönüştürülür; otomatik ücretli sağlayıcıya geçiş yapılmaz. Yanıt, eğitim kartları ve sistem talimatıyla sınırlandırılır. Gemini ücretsiz API erişimi kota/hesap koşullarına bağlıdır ve kesintisiz erişim garantisi vermez. Gerçek hasta veya kişisel sağlık verisi API'ye gönderilmemelidir.

Beslenme günlüğü, 5.432 USDA FNDDS kaydı ve 32 tahmini temel besin/Türk yemeği kaydı olmak üzere 5.464 Türkçe adlandırılmış kayıt içerir. USDA açıklamaları, kategorileri, besin adları ve porsiyonları otomatik çevrilmiştir; uzman tarafından doğrulanmamıştır. 5.431 USDA kaydında 65 besin alanının kaynağa ait değerleri saklanır; kaynakta besin değeri olmayan tek kayıt açıkça işaretlenip günlüğe eklenemez. 32 tahmini kayıt doğrulanmış ölçüm olarak sunulmaz. Değerler 100 g içindir; tarif farkları sonucu değiştirir. Günlük kayıtlar cihazda saklanır ve sağlık uzmanı önerisi değildir.

İlk 20 vaka 11. hafta teslimi olarak yazıldı; test seti sonradan 40 senaryoya genişletildi. Tıbbi içerik ve kabul ölçütleri ürün sahibi tarafından gözden geçirilmeden doğrulanmış sonuç sayılmamalıdır. Model karşılaştırması ve Skill öncesi/sonrası ölçümü tamamlanmadı.

12. haftadaki ilk entegrasyon Groq'a geçirilmişti; mevcut çalışma ağacında kullanıcı talebiyle Gemini servis rotası yeniden etkinleştirilmiştir. 6 Aralık denetiminde kota nedeniyle canlı inference testi yapılmadı. Sağlayıcı testlerinin ve çalışma ağacı değişikliklerinin GitHub `main` dalına alındığı varsayılmamalıdır; PR durumu ve kanıtlar [AI kullanım kaydında](./docs/ai-log.md) açıklanır.

Çalıştırılmış Colab notebook'u `google/embeddinggemma-2` ve `cuda` aygıtını kaydediyor; kullanıcı GPU'nun T4 olduğunu bildirdi (notebook GPU ürün adını göstermiyor). Çalıştırılmış notebook ve ekran görüntüsü, Şevval'e sunulacak eşleşmelerle [Colab sonuç kaydında](./docs/embeddinggemma-colab-sonucu.md) bulunuyor. JSON mevcut uygulama eşlemesiyle aynı; uygulama dosyası değiştirilmedi. [Temiz kaynak defter](./notebooks/embeddinggemma.ipynb). Claude Skill karşılaştırma yönergesi hazırdır; gerçek yanıtlar/puanlar henüz yoktur: [Claude test rehberi](./docs/claude-skill-karsilastirma.md).

Hafta hafta yapılanlar, tamamlanmayan ekip işleri ve sunum özeti [AI kullanım ve haftalık çalışma kaydında](./docs/ai-log.md) yer alır.

## Ölçüm ve model karşılaştırması

- 11. hafta: 20 vaka ve kabul ölçütü taslağı — `docs/test-seti.csv`
- 12. hafta: SKILL ve benzer kayıt önerisi hazırlandı. Çalıştırılmış notebook ve ekran görüntüsü sıralama/skorları içeriyor; T4 GPU türü kullanıcı bildirimi olarak kaydedildi. Sonuç uygulamadaki haritayla aynı. Ürün sahibi incelemesi bekliyor. [Sonuç ve Şevval incelemesi](./docs/embeddinggemma-colab-sonucu.md). [Short 2 çekim taslağı](./docs/short-2-taslak.md) hazır; yayın bekliyor.
- 13. hafta hedefi: toplam 25 vaka, kenar durumlar ve kullanıcı testi
- Model karşılaştırma sonuçları: henüz yok

## Sınırlılıklar ve güvenlik

- Tanı, tedavi veya kişiye özel ilaç/doz önerisi vermez.
- Acil belirtilerde uygulama yerine 112 aranmalıdır.
- Yalnızca sentetik test verileri kullanılmalıdır; gerçek hasta bilgisi girilmemelidir.
- İlaç kayıtları web'de kullanılabilir; web tarayıcısı yerel hatırlatma bildirimi desteklemez. iOS/Android bildirimleri fiziksel cihazda doğrulanmalıdır.
- Production web ve Android APK derlemesi doğrulandı. Kullanıcı, APK'nın telefona kurulduğunu ve hatasız çalıştığını bildirdi; fiziksel cihaz doğrulaması burada bağımsız olarak yapılmadı.
- API rate limit'i bellek içi sabit pencerelidir; çoklu sunucu/worker arasında ortak kota sağlamaz.
- Tansiyon, ilaç, su ve beslenme günlükleri cihazda kullanıcı hesabına göre ayrılır ancak sunucular arasında eşitlenmez; aktivite ilerlemesi hesapla PostgreSQL'e eşitlenir. Yönetici uç noktaları sağlık takip kayıtlarını açığa çıkarmaz.
- Neon PostgreSQL bağlantısı ve migration önceki teknik kurulumda doğrulandı. Bu denetim turunda veritabanına yazma veya canlı hesap işlemi yapılmadı.
- Ücretsiz kullanım kotası ve model kullanılabilirliği sağlayıcıya bağlıdır; kota veya geçici yoğunluk durumunda servis yanıt vermeyebilir.

## Katkı ve proje notları

Değişiklikleri küçük ve gözden geçirilebilir pull request'lerle gönderin. API anahtarlarını, kişisel bilgileri veya gerçek hasta verilerini commit etmeyin. Bu proje bir ders çalışmasıdır; sağlık profesyonelinin değerlendirmesinin yerine geçmez.
