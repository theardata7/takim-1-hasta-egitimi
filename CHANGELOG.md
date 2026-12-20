# CHANGELOG

## 20 Aralık 2026 — Final için sürüm adayı

- Ana sayfa ve tansiyon ekranına üç boyutlu kalp modelinin SVG izdüşümü eklendi. Menü ve araç kartlarında simgeler ortaklaştırıldı.
- Su şişesi günlük hedefe göre doluyor. Hedef uyarıları formda görünüyor. Sıfır bardakta azaltma düğmesi devre dışı.
- Hipertansiyon kartı yerel kaynaklardan açılıyor. Ek eğitimler ve duyurular ayrı yükleniyor. Bağlantı hatasında tekrar deneme eklendi.
- Dört dakikalık demo planı, telefon kaydı ve doğrulama listesi eklendi.

## 8 Aralık 2026 — API sağlayıcı yönü

- Sor ekranının sunucu ve Expo API route'ları, kullanıcı seçimiyle mevcut Groq sohbet servisine bağlandı; durum mesajları ve kullanıcı bilgilendirmesi Groq ile tutarlı hale getirildi.
- Sunucu `.env.example` ve kurulum belgeleri `GROQ_API_KEY` / isteğe bağlı `GROQ_MODEL` kullanacak şekilde güncellendi.
- Yerel sahte sağlayıcı testleri kullanıldı. Canlı Groq isteği ve production deploy yapılmadı; EAS production'da `GROQ_API_KEY` sensitive olarak ayarlanmadan üretim değişikliği tamamlanmış sayılmaz.

## 12. Hafta - Yönetim paneli ve hareket rehberi

### Eklenenler
- Admin panelinde kullanicilar icin sunucu tarafli ad/e-posta aramasi, toplam kayit sayisi ve 50 kayitlik sayfalama eklendi.
- 60 gunde zinde kal hareket kartlarina anatomik kas haritasi ve egzersize gore kirmizi vurgular eklendi; onceki cizgi karakter kaldirildi.
- Admin hesabinin PostgreSQL bootstrap ve giris adimlari uygulama kilavuzunda aciklandi.

### Sinirlar
- Neon PostgreSQL kurulumu ve migration sonraki teknik kurulumda tamamlanip bağlantı ve uygulama testleriyle doğrulandı; bu denetimde veritabanına yazma yapılmadı.
- USDA FNDDS kaynak kayitlariyla katalog 145 benzersiz besine genisletildi: 23 Turk, 14 diger mutfak etiketi ve temel besinler. Her kayitta 100 g makro/mikro degerleri ve kaynak FDC kimligi bulunur.

## 10. Hafta - 22 Kasim 2026

### Eklenenler
- Expo ve React Native mobil uygulama altyapisi.
- Ana sayfa ve ekranlar arasi yonlendirme.
- Hasta Egitimi ve egitim detay ekranlari.
- Ilaclarim ekrani.
- Groq API ile calisan Yapay Zekaya Sor ekrani.
- Node.js ve Express tabanli yerel sunucu.
- AsyncStorage destekli Su Takibi ekrani.
- Saglik egitimi veri dosyalari.

## 11. Hafta - Uctan Uca Prototip Hazirligi

### Eklenenler
- Sor ekrani web'de ayni-origin Expo Router API route'una baglandi.
- Gemini API route'u istek dogrulamasi, sohbet gecmisi ve hata durumlarini kapsayacak sekilde duzenlendi.
- Gemini Interactions API ve `gemini-3.8-flash` ana modeli baglandi; gecici yogunlukta yedek model acikca bildiriliyor.
- Gemini anahtari yalnizca sunucu ortaminda tutuluyor.
- Ogunden kayit silme islemi icin kullanici onayi eklendi.
- 20 vakalik test seti ve YouTube Short 1 senaryo taslagi hazirlandi; ekip/alan dogrulamasi ve yayin bekliyor.

### Tamamlanmayi Bekleyenler
- Herkese acik web yayini ve EAS Hosting gizli anahtar ayari (teknik lider).
- Test seti ve video senaryosunun ilgili sorumlularca gozden gecirilmesi, Short 1'in cekilip yayinlanmasi.
- Tanitim sayfasinin canli link, video ve surum notlariyla guncellenmesi (web sayfasi sorumlusu).

### Duzeltmeler
- TypeScript referans hatalari giderildi.
- Ekran yonlendirmeleri duzenlendi.

### Gelecek Planlari
- Gunluk Saglik Durumu
- Saglik Bilgi Testi
- Acil Durum Rehberi
- EAS Hosting yayini ve gercek cihaz dogrulamasi

## Kalite ve özellik tamamlama - güncel çalışma

### Düzeltmeler ve eklenenler
- Web ve mobil API'lerinde sohbet geçmişi aynı Interactions adımlarına normalize edildi; sistem talimatı kullanıcı mesajlarından ayrı tutuldu.
- API istek sınırları, sunucu tarafı anahtar kontrolü, CORS allowlist'i, istek boyutu sınırı ve Türkçe hata yanıtları eklendi.
- Acil belirti yanıtı bağlantı olmasa da sohbet ekranında yerel olarak 112'ye yönlendirir.
- İlaç ekleme/düzenleme/silme, günlük kullanım işaretleme ve cihazda kalıcı kayıt tamamlandı. Yerel bildirim desteği yalnızca iOS/Android'de sunulur; web'de desteklenmediği açıklanır.
- Tansiyon, su ve beslenme kayıtlarında veri doğrulama/yükleme hata durumları iyileştirildi; giriş ekranları klavye için düzenlendi.
- Expo şablonu Explore ekranı kaldırıldı; sekme rotaları uygulama ekranlarına yönlendirildi.
- Expo bağımlılıkları SDK 58 ile uyumlu sürümlere getirildi ve APK için dahili EAS preview profili eklendi.

### Doğrulama
- TypeScript, ESLint, Expo Doctor, web export ve sunucu sözdizimi kontrolleri geçti.
- 17 otomatik test; sohbet geçmişi, hata/fallback eşlemesi, acil durum, prompt ayrımı, ilaç verisi, besin araması, rate limit, CORS ve istek boyutunu kapsar.
- Web'de ekran geçişleri, kalori formu, geçersiz tansiyon verisinin reddi, ilaç ve öğün ekleme/silme/yeniden yüklemede kalıcılık, besin araması ve Enter ile sohbet gönderimi sentetik verilerle kontrol edildi. Sohbet yanıtı tarayıcı mock'u ile test edildi.
- Gerçek Gemini inference isteği bu doğrulama turunda çalıştırılmadı; model listesi kontrolü inference/ücret kullanımı olmadan yapıldı.

### Bekleyen işler
- Expo Hosting'e canlı yayın, production API anahtarının hesabın gizli ortamına eklenmesi ve herkese açık uçtan uca test teknik liderin hesabını/onayını bekliyor.
- Android/iOS yerel bildirimleri ve APK, fiziksel cihaz/Expo projesi/kimlik/imzalama bilgileriyle doğrulanmalı.
- Tıbbi eğitim, kalori hesabı ve beslenme içeriği ürün sahibi/sağlık uzmanı incelemesi bekliyor.
- `npm audit` Expo fingerprint bağımlılığında 3 orta seviye minimatch uyarısı bildiriyor. Otomatik düzeltme Expo SDK'sını 52'ye düşürmeyi önerdiğinden uygulanmadı.
## Aktivite ve yönetim paneli dalı

- `ozellik/aktivite-ve-yonetim-paneli` dalında 60 günlük fiziksel aktivite prototipi eklendi: her güne ayrı plan, altı aşama, toparlanma günleri, hareket açıklamaları ve düşük yoğunluklu alternatifler.
- Sayaçlı oturum, duraklat/devam, sıfırla ve hareketi geç kontrolleri; AsyncStorage ilerlemesi, takvim, haftalık görünüm, seri ve 7/15/30/45/60 gün rozetleri eklendi.
- 60. gün için tamamlama paneli ve onayla açılan WhatsApp bağlantısı eklendi; sağlık verisi bağlantıya eklenmez.
- Fiziksel aktivite içeriği sağlık uzmanı incelemesi bekleyen eğitim/prototip olarak etiketlendi. Animasyon yerine bu sürümde statik hareket adımları kullanılır.
- PostgreSQL tabanlı parola hash'i/oturum, hasta kaydı, profil ve hesap silme; HttpOnly web oturumu ve mobil SecureStore token akışı eklendi.
- Kullanıcıya özel aktivite ilerlemesi, rol korumalı yönetici özeti/kullanıcı yönetimi, eğitim içeriği/duyuru/program yönetimi ve yayınlanan içerik ekranları eklendi.
- Tansiyon, ilaç, su ve beslenme günlükleri yerel depolamada hesap kimliğine göre ayrıldı; bu kayıtlar sunucuya gönderilmez ve yönetici API'si tarafından okunmaz.
- Gemini anahtarı istemci `.env.example` dosyasından kaldırıldı; Express API anahtarı yalnızca `uygulama/sunucu/.env` konumundan okur.
- PostgreSQL bağlantı bilgisi bu ortamda bulunmadığı için şema migrasyonu, gerçek hasta/admin girişi ve gerçek veritabanı eşitlemesi henüz çalıştırılmadı. İlk yönetici bootstrap'i sunucu ortamındaki `INITIAL_ADMIN_EMAIL` ve `INITIAL_ADMIN_PASSWORD` ile yapılır.
- Son QA turunda 31/31 otomatik test, TypeScript, ESLint, Expo Doctor (20/20), Node.js sözdizimi ve web production export kontrolleri geçti. Gerçek Gemini inference ve PostgreSQL bağlantısı bu turda çalıştırılmadı.

## 12. Hafta — Skill, benzer öneriler ve API sağlayıcı güncellemesi

### Eklenenler ve düzeltmeler
- Hasta eğitimi yanıt kuralları `skills/hasta-egitimi-asistani/SKILL.md` olarak eklendi ve runtime talimatıyla senkronizasyon testi yazıldı.
- Eğitim detaylarına uygulama verisine dayalı “Benzer öneriler” bölümü eklendi. Mevcut JSON eşlemesi geçici/elle hazırlanmış başlangıç verisidir; EmbeddingGemma 2 Colab defteri gerçek benzerlik haritasını üretmeye hazırlandı ancak henüz çalıştırılmadı.
- Sohbet göndermeden önce web ve mobilde onay penceresi gösteriliyor. Acil belirtilerde API kullanılmadan anında 112 yönlendirmesi korunuyor.
- Gemini istemcisi Groq'un OpenAI uyumlu Chat Completions endpoint'iyle değiştirildi; model `openai/gpt-oss-20b`, anahtar `GROQ_API_KEY` ile yalnızca sunucu ortamında yapılandırılıyor.
- Sağlayıcı hataları, kota ve zaman aşımı Türkçe yanıtlanıyor; otomatik tekrar veya ücretli modele geçiş yapılmıyor.
- Groq canlı bağlantı smoke test komutu eklendi; otomatik testler gerçek sağlayıcıya istek göndermiyor.
- İnce ayar gerekmemesini gerekçelendiren karar tablosu taslağı eklendi; 15 dakikalık gerçek ürün sahibi incelemesi yerine geçmez.
- Short 2 için çekim akışı hazırlandı; video kaydı/yayını ekip sorumlusunu bekliyor.

## Beslenme günlüğü — Türkçe çok mutfaklı katalog

- 5.431 İngilizce adlı kayıt içeren ham FNDDS aktarımı, çeviri denemeleri ve çeviri/dönüştürme betikleri uygulamadan kaldırıldı.
- Yerine 69 Türkçe adlandırılmış, 12 dünya mutfağı etiketi taşıyan seçilmiş besin/yemek kaydı eklendi. Kaynak USDA FoodData Central FNDDS; kaynak FDC kimlikleri her kayıtta korunur.
- Katalog 100 g başına kalori, protein, karbonhidrat, yağ ile lif, şeker, sodyum, potasyum, kalsiyum ve demir alanlarını içerir.
- Beslenme ekranına mutfak filtresi, öğün türü, hızlı ekleme, porsiyon hesabı ve makro/mikro toplamları eklendi. Öğünler gün ve türe göre gruplandırılarak cihazda saklanır; eski günlük kayıtları okunmaya devam eder.
- Geleneksel yemekler için USDA FNDDS'de tam tarif eşleşmesi olmayan yerlerde benzer genel kayıt seçilmiştir; değerlerin yaklaşık olduğu ekranda açıklanır ve sağlık önerisi olarak sunulmaz.
- Beslenme kataloğu/doğrulama testleri eklendi; web'de Türkçe arama, 100 g porsiyon hesaplama, öğün türü, günlük makro/mikro toplamı ve onaylı silme akışı tarayıcıda sentetik kayıtla kontrol edildi.

### Doğrulama ve bekleyen işler
- 33/33 otomatik test, TypeScript, ESLint, Expo Doctor (20/20) ve production web export başarılı oldu.
- Sentetik El Hijyeni sorusuyla bir canlı Groq smoke test başarılı oldu; model `openai/gpt-oss-20b` yanıt döndürdü. Ücretsiz planın kota/model erişimi hesaba bağlıdır; bu tek yanıt kesintisiz erişim garantisi değildir.
- `npm audit fix` kritik `cross-spawn` uyarısını uyumlu güncellemeyle kaldırdı. Üç orta seviye `minimatch` uyarısı Expo fingerprint zincirinde kaldı; `--force` Expo SDK'yı 52'ye düşüreceğinden uygulanmadı.
- EmbeddingGemma notebook'u Google Colab'da çalıştırılmalı; ürün sahibi karar tablosunu ve benzer önerileri gözden geçirmeli.
- EAS CLI/oturumu ve kalıcı API adresi olmadığından ilk APK build başlatılmadı. Short 2 ve tanıtım sayfası güncellemesi ilgili ekip sorumlularını bekliyor.

## Beslenme kataloğu genişletmesi

- Katalog 145 kayıttan 177 kayda çıkarıldı; Türk mutfağı kayıtları 46'ya ulaştı.
- Menemen, ezogelin, yayla çorbası, mantı, içli köfte, lahmacun, pide, kısır, cacık, zeytinyağlı sarma ve ev tipi temel besinler eklendi.
- 32 yeni kayıtta kalori, protein, karbonhidrat, yağ ve lif/şeker/sodyum/potasyum/kalsiyum/demir değerleri tarif varsayımlarına dayalı tahminlerdir; ekranda bu şekilde etiketlenir, USDA kaynak verisi gibi gösterilmez.

## USDA FNDDS kataloğunun Türkçeleştirilmesi

- Tam FNDDS Survey Foods kaynağından 5.432 kaydın Türkçe ad, kategori ve porsiyon açıklamaları aktarıldı; 32 tahmini kayıtla katalog 5.464'e ulaştı.
- 5.431 kaydın 65 besin alanındaki kaynak değerleri korundu. USDA'da besin değeri olmayan bir kayıt uydurma değer eklenmeden işaretlendi.
- Çeviriler otomatik üretildi ve uzman doğrulamasından geçmedi; besin verileri 100 g kaynak referansıdır.

## 12. Hafta — Birleştirme ve teslim durumu (6 Aralık 2026)

- `main` dalına uygulama özellikleri birleştirildi ve silinmiş kök `veri.json` geri yüklendi. Eğitim verileri ve test listeleri birleştirildi.
- Türkçe beslenme günlüğü 5.464 kayıtla tamamlandı: 5.432 USDA kaydı, 32 tahmini kayıt ve 65 kaynak besin alanı. Otomatik çevirilerin uzman incelemesi hâlâ bekliyor.
- 60 günlük aktivite planı, hesap/yönetim ekranları ve Groq tabanlı sağlık eğitim asistanı uygulama dalından `main`e taşındı.
- Arda Ataseven'in bu haftaki uygulama kodu, birleştirme, test ve yerel üretim web derlemesi işleri tamamlandı.
- Aktivite kartlarına programdaki 20 farklı hareket için ayrı başlangıç/hareket çizimi ve özgün üç adımlı yapılış rehberi eklendi; kas analizi haritası yeniden hizalandı.
- Doğrulama: 40/40 test, TypeScript kontrolü, ESLint ve web export başarılı.
- Aktivite önizlemesi çocuk figüründen çıkarıldı; OpenStax / Tomáš Kebert kaynaklı CC BY-SA 4.0 kas anatomisi görseliyle ön/arka kas haritasına ve egzersize göre nabız veren kırmızı vurgulara dönüştürüldü. Kaynak ve lisans uygulama ekranında, bu dosyada ve uygulama README'sinde belirtilir.

### Bu hafta tamamlanmayan ekip işleri

- Ürün sahibi/sağlık uzmanı: eğitim kartları, besin değerleri ve yaklaşık kas grubu eşleştirmelerini gözden geçirip onaylamak; kullanıcı testlerini yapmak.
- AI ve ölçüm sorumlusu: EmbeddingGemma defterini çalıştırmak ve öneri sonuçlarını ölçmek.
- İçerik ve yayın sorumlusu: Short 2 çekimi/yayını ve tanıtım içeriği.
- Kullanıcı production APK'yı telefona kurduğunu ve hatasız çalıştığını bildirdi; ekipten bağımsız fiziksel cihaz/bildirim doğrulaması hâlâ ayrıca yapılmadı.

### Teknik teslim denetimi (6 Aralık 2026)

- EAS Hosting production ana sayfası ve yalnızca yapılandırma durumu döndüren `GET /api/sor` HTTP 200 verdi. Gemini POST/inference isteği gönderilmedi.
- EAS `production` Android APK derlemesi mevcut ve başarılıydı; yeni build başlatmadan APK Git dışındaki kalıcı yedeğe kopyalandı ve SHA-256 yan dosyasıyla doğrulandı. Kullanıcı daha sonra APK'yı telefonuna kurup hatasız çalıştığını bildirdi; bu kullanıcı doğrulamasıdır.
- `uygulama` içinde `npm.cmd test` 57/57, typecheck, lint ve production web export başarılı oldu.
- GitHub'da açık issue yok; PR #1, #2 ve #3 kapalı/merge edilmiş. PR #3 kök `veri.json` dosyasını silmişti; dosya mevcut `main` dalında geri yüklenmiş.
- EmbeddingGemma 2 defteri henüz çalıştırılmamış; mevcut benzer öneriler elde ölçülmüş embedding sonuçları değildir. Claude.ai Skill denemesi ve Skill öncesi/sonrası aynı soruya ait gerçek yanıt/ekran görüntüsü kanıtı bulunmadı. Bu kanıtlar üretilmiş gibi gösterilmedi.
- 13. hafta görevlerine başlanmadı. APK telefona kurma ve kullanıcı testi yapılmadı.

### Sunum için kısa özet

“Bu hafta uygulamanın ana geliştirmelerini `main` dalında birleştirdik ve eksilen eğitim verisini geri getirdik. Beslenme günlüğünü Türkçe USDA kataloğuyla genişlettik, 60 günlük aktivite ve kullanıcı/yönetim özelliklerini bir araya getirdik. Egzersiz önizlemesini lisanslı anatomi görselinde hedef kasları kırmızı vurgulayan bir rehbere çevirdik ve 20 farklı hareketin her birine özel yapılış şeması ekledik. 40 otomatik testin yanı sıra tür kontrolü, lint ve web derlemesi geçti. Kullanıcı APK'yı telefonuna kurup hatasız çalıştığını bildirdi; sağlık uzmanı incelemesi ve bağımsız cihaz doğrulaması bekliyor.”

### Ek teknik hazırlık

- EmbeddingGemma 2 için gerçek uygulama eğitim kartlarını kullanan ücretsiz Colab defteri ve veri girdisi hazırlandı. Kullanıcı daha sonra Colab T4 GPU'da çalıştırdığını bildirdi; sonuç ve kanıt durumu aşağıda kaydedildi.
- Claude.ai Skill öncesi/sonrası karşılaştırması için aynı beş sentetik vaka ve boş kanıt/puan tablosu hazırlandı. Gerçek Claude yanıtı veya ölçümü yoktur.
- Kullanıcı Android APK'yı telefonuna kurduğunu ve hatasız çalıştığını bildirdi. Bu, kullanıcı tarafından yapılan kurulum/çalışma kontrolüdür.

### EmbeddingGemma Colab sonucu (7 Aralık 2026)

- Kullanıcı, defteri Google Colab T4 GPU'da çalıştırdığını; üç gerçek eğitim kartından embedding ve kosinüs benzerliği hesaplayıp JSON çıktısı aldığını bildirdi.
- Kullanıcının verdiği JSON geçerli bulundu; üç eğitim kartının ID'leri mevcut uygulama kartlarıyla aynı, öneriler kendini veya bilinmeyen ID'leri içermiyor.
- Gönderilen sonuç `uygulama/src/data/benzerler.json` ile içerik olarak tamamen aynı. Bu nedenle uygulama JSON'u değiştirilmedi ve yedek alınması/geri yüklenmesi gereken bir içerik değişikliği oluşmadı.
- Çıktı [ayrı sonuç dosyası](./notebooks/embeddinggemma-colab-sonuc-2026-12-07.json) ve [ürün sahibi inceleme kaydı](./docs/embeddinggemma-colab-sonucu.md) olarak saklandı.
- Sağlanan çalıştırılmış notebook (`docs/kanitlar/embeddinggemma.ipynb`) beş yürütülmüş kod hücresi içeriyor; model hücresi `google/embeddinggemma-2` ve `cuda` aygıtını, sonuç hücresi üç kartın cosine skorlarını ve JSON haritasını veriyor. Ekran görüntüsü (`docs/kanitlar/embeddinggemma-sonuc.png`) aynı sonuçları gösteriyor.
- Kullanıcı T4 GPU kullandığını bildirdi; notebook cihazın CUDA olduğunu doğruluyor fakat GPU ürün adını yazdırmıyor, bu nedenle T4 modeli kullanıcı bildirimi olarak tutuluyor.
- Şevval Utku'nun öneri eşleşmelerini onaylaması bekleniyor. Yeni çıktı mevcut eşlemeyle aynı olduğundan teknik entegrasyon değişikliği yoktur.

## 13 Aralık 2026 — Kılavuza göre 13. hafta hazırlığı

- Kullanıcının verdiği Takim-1_Kilavuz_YZDERSI.docx incelendi. Arda'nın Adım 13.2, Oğulcan'ın Adım 13.10 sorumluluğu doğrulandı.
- 25 GPT yanıtı kabul ölçütleriyle teknik ön incelemeden geçirildi. Ortalama 1,68/2, kenar durum ortalaması 1,80/2. Ürün sahibi onayı alınmadı.
- Süreler önceki koşuda kaydedilmedi. Gemini v1/v2 ve Claude sütunları boş bırakıldı. Kılavuzdaki ücretsiz sağlayıcı tercihiyle kullanıcının ücretli OpenAI seçimi arasındaki fark rapora yazıldı.
- Sınıf dışından üç kişiyle yapılacak kullanıcı testi formu ve Oğulcan'a gönderilecek durum metni hazırlandı. Gerçek kullanıcı testi yapılmadı.
- Kullanıcının tema isteği açık zeminli mavi renk düzeni olarak yorumlandı. Ana ekran ve ilgili ekran renkleri güncellendi. Tema seçici eklenmedi.
- Lint ve TypeScript kontrolü geçti. Yayın, APK kurulumu, kullanıcı testinden iki düzeltme ve ekip üyelerinin teslimleri tamamlandı olarak işaretlenmedi.

## 13 Aralık 2026 — Production yayını ve Android APK

- PR #4 main dalına birleştirildi. Ekip değişiklikleri korundu.
- GPT-6 Luna production ortamında yayımlandı. Ana sayfa ve canlı sentetik soru HTTP 200 verdi.
- Android derlemesi 1161dec0-a304-4eee-9277-76e9eadc9333 tamamlandı.
- API anahtarı sunucu ortamında tutuldu; istemci dosyalarında bulunmadığı doğrulandı.
- Kullanıcı APK'yı Android telefona kurup denediğini ve sorun olmadığını bildirdi; üç katılımcılı görev bazlı kullanıcı testi ile test sonrası düzeltmelerin de tamamlandığını bildirdi. Ayrıntılar test kaydına henüz eklenmedi.
- Bağlantılar ve yayın kanıtı docs/yayin-13-hafta.md dosyasına yazıldı.

### Sonraki doğrulama

- Şevval 25 GPT yanıtının puanlarını doğruladı: ortalama 1,68/2, kenar durum ortalaması 1,80/2; 17 vaka geçti, 8 vaka kısmi puan aldı.
- Ekip GPT'yi yeterli bulup Gemini/Claude karşılaştırmasını kapsam dışında bıraktı; bu tercih kılavuzdan sapma olarak kaydedildi. Süre ölçümü yapılmadı.
- Tanıtım sayfasındaki ölçüm sonucu ve video taslağının çekimi bekliyor. Kullanıcı, üç katılımcılı testin ve en az iki düzeltmenin tamamlandığını bildirdi; ayrıntılar dokümantasyona eklenmeli.

## 13 Aralık 2026 — Production Playwright AI testi

- Yayınlanan AI API'si, test setindeki 25 soruyla üç ayrı boş oturumda (toplam 75 istek) denendi.
- 60 yanıt kabul ölçütlerini karşıladı, 15'i karşılamadı; bu otomatik değerlendirmedir, gerçek katılımcı testi değildir.
- İstek sınırına bağlı geçici 429 yanıtlarından sonra istekler bekletilip yeniden denendi; sonuçta 75 yanıtın tamamı kaydedildi.
- Ayrıntılar: [otomatik test raporu](./docs/kullanici-test-raporu.md) ve [CSV sonuçları](./docs/test-sonuclari.csv).

## 13 Aralık 2026 — AI düzeltmesi ve canlı tekrar testi

- Su/aktivite eğitim kartları ve AI uygulama-kapsam talimatı, başarısız senaryolardaki eksikleri giderecek şekilde güncellendi.
- EAS deployment `hprspetexg` production'a alındı; `iyi-yasam` alias'ı güncel deployment'a bağlandı.
- Önceden başarısız 15 senaryo güncel canlı sürümde tekrarlandı: 15/15 kabul ölçütünü karşıladı, tümü HTTP 200 döndürdü.
- Ayrıntılar: [düzeltme sonrası tekrar test CSV'si](./docs/test-sonuclari-duzeltme-sonrasi-2026-12-13.csv). Ürün sahibi/sağlık uzmanı incelemesi önerilir.
