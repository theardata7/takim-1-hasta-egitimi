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

Uygulamanın, sağlık bilgisine ihtiyaç duyduğu anda kısa ve anlaşılır eğitim içeriği arayan yetişkinler ve yakınları tarafından kullanılması hedefleniyor. Ücretsiz ve kolay erişilebilir olması, kişinin eğitim kartlarını ve günlük takip araçlarını tek yerde bulmasını sağlayabilir. Kullanıcılar profesyonel görüşün yerini tutmadığı, kişisel durumlarına özel tavsiye vermediği veya web sürümü ilaç bildirimi göndermediği için uygulamayı tercih etmeyebilir; bu nedenle içerik her zaman sağlık uzmanına danışma seçeneğini açıkça belirtir.

## Ekranlar ve özellikler

- Ana sayfa ve hızlı erişim
- Hasta eğitimi kartları ve kart detayları
- Tansiyon günlüğü
- Su takibi
- Beslenme günlüğü
- Kalori ve örnek makro hesaplayıcı
- Sunucu tarafı OpenAI API destekli “Yapay Zekâya Sor” (hesaba bağlı kullanım kotasıyla)
- İlaçlarım: ilaç adı/saat CRUD, günlük kullanım işareti, cihaz içi kalıcılık; yerel bildirimler yalnızca iOS/Android'de
- 60 Günde Zinde Kal: 60 farklı günlük başlangıç seviyesi planı, düşük yoğunluklu alternatifler, sayaç ve cihaz içi ilerleme takibi; sağlık uzmanı onayı bekleyen prototip
- Hesap oluşturma/giriş, kullanıcıya özel aktivite ilerlemesi, profil ve yönetici paneli
- Yönetici paneli: kullanıcı hesap durumu, anonim özetler, eğitim içerikleri, duyurular ve günlük program metinleri

Eğitim ekranında üç genel kart ve yerel Hipertansiyon kartı, sohbet asistanının bağlamında ise ayrıca `uygulama/src/data/veri.json` içindeki 10 kaynaklı sağlık kartı bulunur. İçerik ve test cevapları ürün sahibi tarafından sağlık kaynaklarıyla doğrulanmalıdır.

## Canlı bağlantılar

- GitHub deposu: https://github.com/theardata7/takim-1-hasta-egitimi
- [Canlı uygulama](https://theardatas-team-uygulama--iyi-yasam.expo.app) 13 Aralık 2026 tarihinde GPT-6 Luna ile yayımlandı. Ana sayfa ve sentetik soru isteği HTTP 200 verdi. [Yayın kaydı](./docs/yayin-13-hafta.md).
- Android APK: EAS `production` profiliyle derleme tamamlandı ve Git dışında kalıcı yedek alındı. Kullanıcı APK'yı Android telefona kurup denediğini ve sorun olmadığını bildirdi. Üç katılımcılı görev bazlı kullanıcı testi ile test sonrası düzeltmelerin de tamamlandığı kullanıcı tarafından bildirildi; ayrıntılar [test kaydında](./docs/kullanici-testi.md) yer alıyor.
- Short 2 ve tanıtım sayfası güncellemesi: içerik/yayın sorumlusunun çalışması bekleniyor

## Kurulum ve yerel çalıştırma

Gereksinimler: Node.js ve npm. API anahtarını hiçbir zaman kaynak koduna veya `EXPO_PUBLIC_` değişkenine koymayın.

1. `uygulama/sunucu/.env.example` dosyasını `uygulama/sunucu/.env` olarak kopyalayın. `OPENAI_API_KEY` ve isteğe bağlı `OPENAI_MODEL` değerini, yerel API/ilk yönetici ayarlarını yalnızca sunucu ortamında tanımlayın. API kullanımı ücretli olabilir. Anahtar yoksa sohbet özelliği açıkça kapalı kalır.
2. `uygulama/.env.example` dosyasını `uygulama/.env` olarak kopyalayın. `EXPO_PUBLIC_API_URL` mobil, `EXPO_PUBLIC_WEB_API_URL` yerel web geliştirmesi içindir; bu dosyaya OpenAI/DB/ilk yönetici parolası koymayın.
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

   Yerel API için `EXPO_PUBLIC_API_URL` değerini bilgisayarın yerel IP adresine ayarlayın ve iki cihazı aynı Wi-Fi ağına bağlayın. EAS Hosting'de Expo Router API route'ları PostgreSQL'e doğrudan bağlanır; ayrı `API_SERVER_URL` proxy'si gerekmez. `OPENAI_API_KEY`, `OPENAI_MODEL`, `DATABASE_URL` ve yönetici bootstrap değişkenlerini yalnızca sunucu tarafı ortamında tutun. OpenAI kotası ve kullanılabilirliği hesaba bağlıdır.

   Otomatik testler sahte yanıt kullanır. Anahtar tanımlandıktan sonra `uygulama/sunucu` dizininde `npm run test:openai` tek bir canlı istek gönderir.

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
- `uygulama/src/ai/chat-service.cjs`: OpenAI istek/geçmiş/hata yönetimi
- `uygulama/src/data/veri.json`: uygulamanın eğitim kartları
- `uygulama/src/data/benzerler.json`: detay sayfalarındaki benzer eğitim önerileri
- `skills/hasta-egitimi-asistani/SKILL.md`: AI yanıt kuralları
- `uygulama/sunucu/server.js`: mobil geliştirme için yerel Express API'si
- `OPENAI_API_KEY`: yalnızca sunucu ortamında tutulur; Expo istemci bundle'ına konulmaz
- `uygulama/src/ai/auth-service.cjs`: parola hash'i, oturum ve kullanıcı/yönetici iş mantığı
- `uygulama/sunucu/migrations/001_init.sql`: PostgreSQL şeması

Web yayını Expo API route içerir. OpenAI production ayarı ve canlı yanıt doğrulandı. Yeni APK derlemesi ve fiziksel kurulum durumu [yayın kaydında](./docs/yayin-13-hafta.md) takip edilir.

## AI bileşeni ve sınırlılıklar

Sor özelliği OpenAI Chat Completions API kullanır. Varsayılan model `gpt-6-luna`. Gerçek sağlık verisi göndermeyin.

Beslenme günlüğü, 5.432 USDA FNDDS kaydı ve 32 tahmini temel besin/Türk yemeği kaydı olmak üzere 5.464 Türkçe adlandırılmış kayıt içerir. USDA açıklamaları, kategorileri, besin adları ve porsiyonları otomatik çevrilmiştir; uzman tarafından doğrulanmamıştır. 5.431 USDA kaydında 65 besin alanının kaynağa ait değerleri saklanır; kaynakta besin değeri olmayan tek kayıt açıkça işaretlenip günlüğe eklenemez. 32 tahmini kayıt doğrulanmış ölçüm olarak sunulmaz. Değerler 100 g içindir; tarif farkları sonucu değiştirir. Günlük kayıtlar cihazda saklanır ve sağlık uzmanı önerisi değildir.

İlk 20 vaka 11. hafta teslimi olarak yazıldı; test seti sonradan 40 senaryoya genişletildi. Tıbbi içerik ve kabul ölçütleri ürün sahibi tarafından gözden geçirilmeden doğrulanmış sonuç sayılmamalıdır. Model karşılaştırması ve Skill öncesi/sonrası ölçümü tamamlanmadı.

Önceki sağlayıcı denemeleri [AI kullanım kaydında](./docs/ai-log.md) yer alır.

Çalıştırılmış Colab notebook'u `google/embeddinggemma-2` ve `cuda` aygıtını kaydediyor; kullanıcı GPU'nun T4 olduğunu bildirdi (notebook GPU ürün adını göstermiyor). Çalıştırılmış notebook ve ekran görüntüsü, Şevval'e sunulacak eşleşmelerle [Colab sonuç kaydında](./docs/embeddinggemma-colab-sonucu.md) bulunuyor. JSON mevcut uygulama eşlemesiyle aynı; uygulama dosyası değiştirilmedi. [Temiz kaynak defter](./notebooks/embeddinggemma.ipynb). Claude Skill karşılaştırma yönergesi hazırdır; gerçek yanıtlar/puanlar henüz yoktur: [Claude test rehberi](./docs/claude-skill-karsilastirma.md).

Hafta hafta yapılanlar, tamamlanmayan ekip işleri ve sunum özeti [AI kullanım ve haftalık çalışma kaydında](./docs/ai-log.md) yer alır.

## Ölçüm ve model karşılaştırması

- 11. hafta: 20 vaka ve kabul ölçütü taslağı — `docs/test-seti.csv`
- 12. hafta: SKILL ve benzer kayıt önerisi hazırlandı. Çalıştırılmış notebook ve ekran görüntüsü sıralama/skorları içeriyor; T4 GPU türü kullanıcı bildirimi olarak kaydedildi. Sonuç uygulamadaki haritayla aynı. Ürün sahibi incelemesi bekliyor. [Sonuç ve Şevval incelemesi](./docs/embeddinggemma-colab-sonucu.md). [Short 2 çekim taslağı](./docs/short-2-taslak.md) hazır; yayın bekliyor.
- 13. hafta için [25 vakalık değerlendirme ve kullanıcı testi planı](./docs/hafta-13.md) hazır. Mevcut 40 vakalık havuz korunuyor. GPT-6 Luna ile 25 vaka çalıştırıldı; Şevval cevapları ve puanları doğruladı (1,68/2 genel, 1,80/2 kenar durum). Ekip GPT'yi yeterli bulup Gemini/Claude karşılaştırmasını kapsam dışında bıraktı; süre ölçülmedi. Kullanıcı üç katılımcılı kullanıcı testi ve en az iki test kaynaklı düzeltmenin tamamlandığını bildirdi; anonim görev sonuçları ve düzeltme ayrıntıları henüz paylaşılmadı.
- Yayınlanan AI API'si ayrıca Playwright ile 25 soruluk test seti üzerinden üç kurgusal profilde test edildi: 75 testin 60'ı başarılı, 15'i başarısız. Eksikler giderilip production deployment güncellendikten sonra bu 15 senaryonun hedefli tekrarında 15/15 başarılı oldu. Bu otomatik test gerçek katılımcı kullanılabilirlik testi değildir; [ilk rapor](./docs/kullanici-test-raporu.md), [75 test CSV'si](./docs/test-sonuclari.csv) ve [düzeltme sonrası tekrar CSV'si](./docs/test-sonuclari-duzeltme-sonrasi-2026-12-13.csv) ayrı tutulur.

## Sınırlılıklar ve güvenlik

- Tanı, tedavi veya kişiye özel ilaç/doz önerisi vermez.
- Acil belirtilerde uygulama yerine 112 aranmalıdır.
- Yalnızca sentetik test verileri kullanılmalıdır; gerçek hasta bilgisi girilmemelidir.
- İlaç kayıtları web'de kullanılabilir; web tarayıcısı yerel hatırlatma bildirimi desteklemez. iOS/Android bildirimleri fiziksel cihazda doğrulanmalıdır.
- Production web ve Android APK derlemesi doğrulandı. Kullanıcı, APK'yı telefona kurup denediğini ve sorun olmadığını; ayrıca üç katılımcılı görev bazlı kullanıcı testi ile test sonrası düzeltmelerin tamamlandığını bildirdi.
- API rate limit'i bellek içi sabit pencerelidir; çoklu sunucu/worker arasında ortak kota sağlamaz.
- Tansiyon, ilaç, su ve beslenme günlükleri cihazda kullanıcı hesabına göre ayrılır ancak sunucular arasında eşitlenmez; aktivite ilerlemesi hesapla PostgreSQL'e eşitlenir. Yönetici uç noktaları sağlık takip kayıtlarını açığa çıkarmaz.
- Neon PostgreSQL bağlantısı ve migration önceki teknik kurulumda doğrulandı. Bu denetim turunda veritabanına yazma veya canlı hesap işlemi yapılmadı.
- Ücretsiz kullanım kotası ve model kullanılabilirliği sağlayıcıya bağlıdır; kota veya geçici yoğunluk durumunda servis yanıt vermeyebilir.

## Katkı ve proje notları

**Arda Ataseven · Uygulama geliştiricisi** — Hasta eğitimi, ilaç takibi ve soru ekranlarını geliştirdim. API bağlantısı ve kullanıcı onayı akışları üzerinde çalıştım. Final hazırlığında ana sayfa ve tansiyon günlüğü için üç boyutlu kalp görseli, su takibi için hedefe bağlı şişe göstergesi ve web'de görünür hedef geri bildirimi ekledim. [İlk uygulama çalışmaları](https://github.com/theardata7/takim-1-hasta-egitimi/pull/2) · [Final demosu ve kontroller](./docs/hafta-14.md)

Katkı beyanları tüm ekip tarafından gözden geçirilecek.

Değişiklikleri küçük ve gözden geçirilebilir pull request'lerle gönderin. API anahtarlarını, kişisel bilgileri veya gerçek hasta verilerini commit etmeyin. Bu proje bir ders çalışmasıdır; sağlık profesyonelinin değerlendirmesinin yerine geçmez.

Güncel Android APK (13 Aralık 2026): [İndir](https://expo.dev/artifacts/eas/87_GpNLORtR3pk_3YoLMDB9LL-DQKO9mbmcs-nkoatw.apk). Derleme tamamlandı; kullanıcı telefona kurup denediğini ve sorun olmadığını bildirdi. Cihaz modeli ve ayrıntılı adımlar paylaşılmadı.

## 13 Aralık 2026 doğrulama güncellemesi

Şevval GPT yanıtlarının puanlarını doğruladı; sonuçlar değişmedi. Kullanıcı APK'yı telefona kurup denediğini ve sorun olmadığını bildirdi. GPT ekip tarafından yeterli bulundu; Gemini/Claude karşılaştırması yapılmayacak. Kullanıcı, üç katılımcılı görev bazlı kullanıcı testi ve test sonrası düzeltmelerin tamamlandığını bildirdi. Katılımcı sonuçları ve düzeltme ayrıntıları henüz paylaşılmadı. Production Playwright API ilk 75 testte 60 başarılı, 15 başarısız sonuç verdi; düzeltme ve deployment sonrasında bu 15 senaryonun tekrarında 15/15 başarılı oldu. Otomatik test gerçek katılımcı testi değildir. Ayrıntılar [ilk raporda](./docs/kullanici-test-raporu.md) ve [tekrar CSV'sinde](./docs/test-sonuclari-duzeltme-sonrasi-2026-12-13.csv).


## 27 Aralık sürüm adayı

[Final kontrolü, yeni özellikler ve yayın durumu](docs/final-kontrol-2026-12-27.md).
