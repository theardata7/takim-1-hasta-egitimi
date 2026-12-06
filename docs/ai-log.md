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

## Kalite ve özellik tamamlama (29 Kasım 2026)

### Yapılan çalışmalar

- Sohbet geçmişindeki eski `role`/`parts` ve mevcut `rol`/`metin` biçimleri ortak Interactions adımlarına dönüştürüldü. Sistem talimatı, kullanıcı metninden ayrı tutuldu ve sohbet saklama kapatıldı.
- Sunucu doğrulaması, CORS allowlist'i, 50 KB istek sınırı, sabit pencere rate limit'i, hata eşlemesi ve anahtar yapılandırma durumu ortak web/mobil servis mantığına bağlandı.
- Ağ/API bağlantısı olmadığında acil belirtiler için yerel 112 yanıtı eklendi; bu yol API çağrısı yapmaz.
- İlaç kayıtları için CRUD, düzenleme/silme onayı, günlük kullanım işareti ve AsyncStorage kalıcılığı eklendi. Yerel bildirimler iOS/Android'e özeldir; web desteği varmış gibi gösterilmez.
- Tansiyon, su ve beslenme ekranlarındaki saklama verileri için doğrulama/yükleme hata durumları eklendi. Kalori hesabında tam sayı yaş kontrolü ve sonuç değişiminde güncelleme yapıldı.
- Kullanılmayan Expo Explore örnek ekranı kaldırıldı; Expo SDK bağımlılıkları uyumlu sürümlere getirildi.

### Bu çalışmada gerçekten yapılan doğrulamalar

- `npm test`: 17/17 test başarılı. Mock'lar sohbet geçmişi, sistem talimatı ayrımı, acil yanıt, API hata/fallback davranışı, ilaç verisi, kelime başlangıcına göre besin araması, rate limit, CORS ve istek boyutu sınırlarını kapsadı.
- `npm run typecheck`, `npm run lint`, `npx expo-doctor`, `node --check` ve `git diff --check` başarılı oldu.
- `npx expo export --platform web` başarılı oldu ve Expo Router `/api/sor` API route'unu dışa aktardı.
- Tarayıcıda eğitim → detay → kalori geçişi, kalori formu, geçersiz tansiyon ölçümünün reddi, ilaç ekleme/boş isim reddi/silme/yeniden yüklemede kalıcılık, besin araması, öğün ekleme/silme/yeniden yüklemede kalıcılık ve Enter ile sohbet gönderimi kontrol edildi. Chat yanıtı testte tarayıcı mock'u ile sağlandı; gerçek model çağrısı yapılmadı.
- Resmî Gemini model listesi kontrolü inference üretimi olmadan yapıldı. Bu QA turunda gerçek Gemini çağrısı/kota/ücret kullanılmadı; bu nedenle modelin canlı yanıt üretimi ve fallback'in sağlayıcı tarafında başarıyla dönmesi yeniden doğrulanmadı.

### Sınırlılıklar ve takip

- Yerel iOS/Android bildirimleri fiziksel cihaz/izin ekranında; APK derlemesi Expo hesabı, uygulama kimliği ve imzalama ayarlarıyla doğrulanmalı.
- EAS Hosting'in canlı yayını, production API anahtarının hesaba gizli değişken olarak eklenmesi ve herkese açık endpoint testi teknik liderin hesabı/onayını bekliyor.
- Expo Hosting API route'unda rate limit bellekte tutulur; farklı worker'lar arasında merkezi kota değildir.
- `npm audit` Expo fingerprint/minimatch zincirinde 3 orta seviye uyarı bildirdi. `npm audit fix --dry-run` bunu güvenli uyumlu güncellemeyle çözemedi ve `--force` Expo SDK'yı 52'ye düşürmeyi önerdiğinden zorla düşürme yapılmadı.
- Sağlık eğitim kartları, kalori formülü ve beslenme bilgileri ürün sahibi/sağlık uzmanı incelemesi bekliyor.

## 12. Hafta — Skill, benzer kayıtlar ve Groq API

### Yapılan çalışmalar

- Kılavuzdaki yanıt kuralları `skills/hasta-egitimi-asistani/SKILL.md` dosyasına aktarıldı; runtime talimatıyla aynı kalmasını denetleyen otomatik test eklendi.
- Gemini istemcisi, Groq'un OpenAI uyumlu Chat Completions API'sine geçirildi. Varsayılan model `openai/gpt-oss-20b`; anahtar yalnızca sunucu tarafındaki `GROQ_API_KEY` değişkeninden okunur.
- Türkçe API hata eşlemesi, ücretsiz kota aşımı ve zaman aşımı davranışı ile sahte sağlayıcı üzerinden çok turlu sohbet testleri eklendi.
- Soruyu dış API'ye göndermeden önce web ve mobil onayı eklendi; acil belirtilerde API'den bağımsız 112 yanıtı korundu.
- Eğitim detayına benzer eğitim önerileri eklendi. Başlangıç JSON eşlemesi elle hazırlanmış geçici veridir; Colab'daki EmbeddingGemma 2 defteri gerçek eşlemenin üretilmesi için hazırlandı.
- İnce ayar gerekmemesini gerekçelendiren karar tablosu taslağı oluşturuldu.

### Gerçek doğrulama durumu

- Otomatik testler provider çağrılarını mock'lar. Buna ek olarak, mevcut sunucu sırrı kullanılarak sentetik “El Hijyeni” sorusuyla bir canlı API denemesi yapıldı ve `openai/gpt-oss-20b` yanıt döndürdü. Anahtar değeri loglanmadı veya repoya eklenmedi.
- Groq ücretsiz planı kota ve model erişimine tabidir; ücretsiz kullanım kesintisiz erişim garantisi değildir. Ücretli plana geçiş yapılmadı.
- EmbeddingGemma defteri Colab'da çalıştırılmadı; model tabanlı öneri sonuçları ölçülmüş veya doğrulanmış değildir.
- Karar tablosu teknik taslaktır; kılavuzdaki 15 dakikalık ürün sahibi değerlendirmesi ve alan onayı yapılmamıştır.
- EAS CLI/oturumu ve production API adresi bu ortamda olmadığı için APK derlemesi başlatılmadı. Short 2 ve tanıtım sitesi yayınları içerik/web sorumlularınca yapılmalıdır.

### AI desteği ve kaynaklar

- **Copilot SDK (VS Code):** Groq geçişinin, testlerin, SKILL eşitlemesinin ve uygulama değişikliklerinin hazırlanmasında kodlama/açıklama desteği.
- **Groq API:** Ücretsiz plan kapsamında, kullanıcı onayı sonrası uygulamadaki eğitim kartlarına dayalı metin yanıtı için yapılandırıldı. Bir canlı test isteği sentetik eğitim verisiyle çalıştırıldı.
- [Groq OpenAI uyumlu API](https://console.groq.com/docs/openai), [modeller](https://console.groq.com/docs/models) ve [model geçişleri](https://console.groq.com/docs/deprecations) dokümanları.
- [Sentence Transformers](https://www.sbert.net/) ve [EmbeddingGemma 2](https://huggingface.co/google/embeddinggemma-2) Colab defteri için kaynak olarak kullanıldı; defter henüz çalıştırılmadı.

## Kullanılan yapay zekâ araçları ve kaynakça

### Yapay zekâ araçları

- **ChatGPT (OpenAI):** 10. hafta kaydında belirtilen kod oluşturma, açıklama ve hata ayıklama desteği.
- **GitHub Copilot SDK (VS Code):** Bu çalışma oturumunda kod ve dokümantasyon düzenleme desteği.
- **Gemini API (Google):** 11. haftaya kadarki prototip ve denemelerde kullanıldı; 12. haftada uygulamanın aktif sağlayıcısı olmaktan çıkarıldı.
- **Groq API:** 10. haftada alternatif olarak denendi ve 12. haftada aktif sağlayıcı olarak yapılandırıldı. Ücretsiz kota ve erişim sağlayıcı hesabına bağlıdır.

Yapay zekâ araçları destek amacıyla kullanıldı. Üretilen içerik ve kodlar projeye eklenmeden önce geliştirici tarafından gözden geçirildi; sağlık içeriği ayrıca ürün sahibinin incelemesini beklemektedir.

### Kaynaklar

1. OpenAI, [ChatGPT](https://chatgpt.com/overview/).
2. GitHub, [Copilot SDK hızlı başlangıç kılavuzu](https://docs.github.com/en/copilot/get-started/sdk-quickstart).
3. Google AI for Developers, [Gemini API model dokümantasyonu](https://ai.google.dev/gemini-api/docs/models).
4. Google AI for Developers, [Gemini Interactions API dokümantasyonu](https://ai.google.dev/gemini-api/docs/interactions).
5. Groq, [GroqCloud model listesi](https://console.groq.com/docs/models).
6. Groq, [OpenAI uyumlu API kullanımı](https://console.groq.com/docs/openai).
7. Sentence Transformers, [EmbeddingGemma 2 model kartı](https://huggingface.co/google/embeddinggemma-2).

Erişim tarihi: 29 Kasım 2026.
## Aktivite ve yönetim paneli dalı - 30 Kasım 2026

- Kullanıcının verdiği tasarım örneklerinden marka/arayüz kopyalamadan turkuaz-yeşil sağlık tasarım diliyle aktivite ekranı oluşturuldu.
- 60 günlük plan, altı faz, toparlanma günleri, hareket dozları ve alternatifleri, statik görsel adım rehberi, geri sayım ve yerel ilerleme takibi eklendi.
- Otomatik testler tüm 60 günün ayrı başlık ve eksiksiz hareket içeriği olduğunu; ilerleme, kaçırılan gün sonrası kalıcılık, rozet, seri ve haftalık görünümü kontrol ediyor.
- Bu dalda kullanıcı PostgreSQL ve mevcut Express backend'i tercih etti. Sonraki uygulama aşamasında parola hash'i, server-side session, rol korumalı kullanıcı/icerik API'leri, istemci hesap ekranları ve migration kodu eklendi.
- Sağlık uzmanı incelemesi, gerçek cihaz bildirimleri ve animasyonlu hareket görselleri tamamlanmadı.

## Hesap ve yönetim özelliklerinin uygulanması

- Kod yazımı ve hata ayıklamada GitHub Copilot SDK (VS Code) desteği kullanıldı; Gemini API'ye yeni gerçek inference isteği gönderilmedi.
- PostgreSQL şeması ve Express route'ları; hasta kayıt/giriş/oturum, profil, hesap silme, kullanıcıya özel aktivite ilerlemesi, yönetici özet/kullanıcı kontrolü, eğitim içeriği, duyuru ve program güncellemesini içerir.
- Web'de HttpOnly cookie, mobilde Expo SecureStore kullanılır. Sağlık takip günlükleri cihazda hesap anahtarına göre ayrılır; DB'ye gönderilmez ve yönetici API'sinde yer almaz.
- `npm test`: 31/31 başarılı. Aktivite ilerlemesi birleştirme, parola hash'i, hasta/yönetici yetkileri, oturum cookie'si, hesap silme hatası, API girdileri ve Gemini hata/fallback davranışları kapsandı.
- `npm run typecheck`, `npm run lint`, `node --check`, `git diff --check` ve Expo Doctor (20/20) başarılı oldu. `npx expo export --platform web` `/api/sor` ve `/api/[...path]` route'larıyla tamamlandı.
- Tarayıcıda ana sayfa, giriş, eğitim, aktivite, ilaçlarım, tansiyon, su, beslenme ve kalori ekranları açıldı. Enter ile sentetik acil durum sorusu yerel olarak 112'ye yönlendirildi; ilaç formunda boş ad reddedildi. API proxy yapılandırılmadığında 503 hatası açıkça gösterildi.
- Gemini model adları Google'ın resmî model listesinde kontrol edildi. Bu turda gerçek inference isteği yapılmadı; canlı sağlayıcı erişimi, kota ve fallback yanıtı yeniden doğrulanmadı.
- PostgreSQL sunucusu/erişilebilir bağlantı olmadığı için migration, gerçek hesap oluşturma/giriş ve DB eşitleme çalıştırılmadı. Uygulama `.env` dosyasındaki Gemini anahtarı kaldırıldı; istemci `.env.example` anahtar içermez.
- API anahtarı Expo istemci `.env.example` dosyasından çıkarıldı; sunucu `.env` dosyası ayrıca kullanılmalıdır.

## 12. Hafta — Uygulama tamamlanma ve teslim kaydı (6 Aralık 2026)

### Arda Ataseven — uygulama geliştirme durumu

- Uygulama özellikleri, silinen kök eğitim verisi ve ekip belgeleri `main` dalında birleştirildi; eğitim kartları ile iki test kümesi veri kaybı olmadan korundu.
- USDA FNDDS verisinin Türkçe beslenme kataloğu, porsiyon ve 65 kaynak besin alanını koruyacak şekilde 5.464 kayda çıkarıldı. 32 tahmini kayıt kaynaklı veriden ayrı etiketlendi.
- 60 günlük aktivite planı, hesap ve yönetim ekranları, kullanıcıya özel ilerleme ve Groq tabanlı soru-cevap özellikleri ana uygulamaya alındı.
- Çocuk figürlü egzersiz önizlemesi kaldırıldı. Ön/arka anatomik kas görselinde hareket adına göre hedeflenen kaslar kırmızı vurguyla yanıp söner; kas adları ve lisans bilgisi ekranda gösterilir.
- Bu haftaki uygulama kodu, birleştirme, otomatik doğrulama ve yerel web derlemesi işleri tamamlandı.

### Doğrulama

- `npm test`: 40/40 test başarılı.
- `npm run typecheck` ve `npm run lint` başarılı.
- `npx expo export --platform web` başarılı.
- `main` GitHub'a gönderildi ve çalışma alanındaki `main` ile aynı commit'te.

### Ekipte bekleyen işler

- Ürün sahibi/sağlık uzmanı: eğitim kartları, otomatik çevrilmiş USDA etiketleri, tahmini değerler ve yaklaşık egzersiz-kas eşleştirmelerini gözden geçirmek; kullanıcı testi yapmak.
- AI ve ölçüm sorumlusu: EmbeddingGemma defterini çalıştırmak, benzer önerileri ve test kabul ölçütlerini değerlendirmek.
- İçerik ve yayın sorumlusu: Short 2 çekmek/yayınlamak ve tanıtım sayfasını güncellemek.
- Teknik lider: PostgreSQL'i yapılandırmak; EAS/gerçek cihaz ile APK, canlı API ve herkese açık web yayını testlerini tamamlamak.

### Sunumda kullanılabilecek kısa anlatım

“Bu hafta uygulamanın ana geliştirmelerini GitHub'daki `main` dalında birleştirdik ve eksilen eğitim verisini geri getirdik. Beslenme günlüğünü Türkçe USDA kataloğuyla genişlettik, 60 günlük aktivite planını, hesap ve yönetim ekranlarını bir araya getirdik. Egzersiz rehberini çocuk figürü yerine ön ve arka anatomik görünümde hedef kasları kırmızı vurgulayan bir gösterime dönüştürdük ve 20 farklı hareketin her birine özel yapılış şeması ekledik. 40 otomatik test, tür kontrolü, lint ve web derlemesi geçti. Sağlık uzmanı incelemesi, gerçek kullanıcı/cihaz testleri ve canlı yayın ise ekipte bekliyor.”
