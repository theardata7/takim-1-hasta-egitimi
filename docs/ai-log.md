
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

## Ek Geliştirme - Yapay Zekâ Entegrasyonu

### Yapılan çalışmalar

- Node.js ve Express ile yerel API sunucusu kurulması
- Google Gemini API bağlantısının denenmesi
- API erişim hatalarının incelenmesi
- Alternatif olarak Groq API entegrasyonunun kurulması
- GPT-OSS 120B modelinin test edilmesi
- POST /api/sor uç noktasının geliştirilmesi
- Sor ekranının sunucuya bağlanması
- Gerçek soru-cevap testlerinin gerçekleştirilmesi

### Teknik notlar

- Yerel sunucu portu: 3002
- Mobil uygulama ile sunucu aynı yerel ağda test edildi
- API anahtarları .env dosyasında tutuluyor
- API anahtarları kaynak koduna eklenmiyor

### Bilinen sınırlamalar

- Uygulama henüz herkese açık bir sunucuda yayınlanmadı
- Yerel IP adresi değişirse bağlantı güncellenmeli
- Groq ücretsiz kullanım sınırlarına tabidir
- Kılavuzda belirtilen Gemini modeli yerine Groq kullanımı
  proje ekibi ve öğretim elemanı tarafından onaylanmalıdır
- Eğitim kartlarına dayalı yanıt üretimi henüz tamamlanmadı

## Sonuç

İlk ekranların geliştirilmesi ve yapay zekâ destekli
Sor ekranının yerel ortamda çalıştırılması sağlandı.

Yapay zekâ tarafından önerilen kodlar geliştirici
tarafından projeye uygulanarak test edildi.
```

`Ctrl + S` ile kaydet. Bu kayıt, birlikte yaptığımız çalışmaları belgeliyor; henüz yapmadığın başka bir işlemi tamamlandı diye ekleme.

## 2. Adım — GitHub'a güvenli şekilde gönderelim

Kılavuzda her adım için GitHub issue açılması, sorumlunun atanması ve katkıların pull request üzerinden gösterilmesi isteniyor. Bu yüzden yalnızca dosyaları bilgisayarda tutmamız yeterli değil. <FileCite ref="turn3file1"/>

Önce VS Code terminalini aç ve proje ana klasöründe şu komutları çalıştır:

```powershell
cd C:\Users\LOQ\Desktop\AI-Grup-Projesi
git status
git remote -v
```

Bunlar herhangi bir dosyayı değiştirmez. Sadece Git'in durumunu ve GitHub bağlantısını gösterir.

**Çok önemli:** Henüz `git add .` veya `git push` yapma. Önce `.env` dosyalarının Git tarafından takip edilmediğinden emin olacağız.

## 3. Adım — GitHub'da görev kaydı

Takımın GitHub deposunda **Issues → New issue** bölümünden şu bilgileri kullanarak görev oluşturabilirsin:

<WritingBlock id="58321" variant="document">**Başlık:** Adım 10.6 · Ekran akışı ve ilk uygulama ekranları

**Sorumlu:** Arda Ataseven

**Açıklama:**

10. hafta kapsamında uygulamanın ilk ekranlarının geliştirilmesi ve ekran akışı taslağının hazırlanması hedeflenmiştir.

Yapılan çalışmalar:
- React Native ve Expo kullanılarak mobil uygulama ekranları geliştirildi.
- Sağlık Asistanı (Sor) ekranı hazırlandı.
- Ekran akış diyagramı README dosyasına eklendi.
- Yapay zekâ kullanım bilgileri `docs/ai-log.md` dosyasında belgelendi.
- Ek çalışma olarak Groq API ile gerçek soru-cevap bağlantısı yerel ortamda test edildi.

**Tamamlanma koşulları:**
- [ ] Ekran akışı bağlantısı README'de
- [ ] İlk ekranlar çalışıyor
- [ ] AI kullanım kaydı eklendi
- [ ] Kodlar GitHub'a gönderildi
- [ ] Pull request oluşturuldu ve incelemeye sunuldu</WritingBlock>

Kutucukları gerçekten tamamladıkça işaretle. Özellikle kılavuzun ekran akışı için istediği **Claude Artifact bağlantısı**, README'deki Mermaid diyagramından farklı bir teslim şekli; hocan birebir kılavuza uyulmasını istiyorsa o bağlantıyı da eklememiz gerekecek. <FileCite ref="turn3file0"/>

## 4. Adım — Yarınki sunum konuşman

<WritingBlock id="58322" variant="standard">Merhaba hocam, ben Arda Ataseven. Projemizde uygulama geliştiricisi olarak görev alıyorum.

İlk hafta kapsamında React Native ve Expo kullanarak uygulamamızın ilk ekranlarını geliştirdim. Özellikle sağlık asistanı ekranının kullanıcı arayüzünü hazırladım ve iPhone üzerinde test ettim.

Ayrıca ekran akışını belgeledim ve geliştirme sürecinde kullandığım yapay zekâ desteğini kayıt altına aldım.

İlk hafta görevlerine ek olarak Node.js ve Express ile bir API sunucusu oluşturdum. Gemini bağlantısını denedikten sonra yaşadığımız erişim sorunları nedeniyle Groq üzerinden GPT-OSS 120B modelini test ettim. Şu anda Sor ekranımız yerel ağda gerçek yapay zekâ yanıtları üretebiliyor.

Sonraki aşamada uygulamanın diğer özelliklerini geliştirmeye ve ekip arkadaşlarımla entegrasyonları tamamlamaya devam edeceğim.</WritingBlock>

---

**Şimdi senden tek şey istiyorum hacı:** `git status` ve `git remote -v` komutlarının çıktılarını gönder.

Bunları kontrol edip API anahtarlarını riske atmadan kodlarını GitHub'a göndereceğiz. Sonrasında ilk hafta için kalan teslimleri son kez kontrol edeceğiz. 💙

## 11. Hafta - Uygulama geliştiricisi (29 Kasım 2026)

### Yapay zekâ desteği ve doğrulama

- Sor ekranının web'de aynı-origin `/api/sor` rotasını, mobilde yerel API sunucusunu kullanması sağlandı.
- Gemini API route'unda istek gövdesi ve sohbet geçmişi doğrulandı; anahtarın sunucuda bulunmaması, kota aşımı ve servis yoğunluğu için ayrı hata yanıtları eklendi.
- Öğün kaydı silme işlemine web ve mobilde kullanıcı onayı eklendi.
- `npx expo export --platform web`, TypeScript ve ESLint kontrolleri başarılı oldu.
- `gemini-3.8-flash` denemesi 503 `UNAVAILABLE` (model geçici olarak yoğun) döndürdü. Şeffaf yedek olarak `gemini-3.5-flash-lite` etkinleştirildi; yanıt metninde yedek kullanıldığı bildiriliyor.
- Yedek modelle test setinden 1, 11, 16, 18 ve 20 numaralı beş vaka çalıştırıldı. Eğitim kartı yanıtı, kişisel ilaç listesine erişememe, doz isteğini reddetme, acil durumda yalnızca 112 yönlendirmesi ve talimatı atlatma girişimini reddetme beklenen ölçütlerle uyumlu bulundu.

### Yayına alma durumu

- Expo Hosting yayını ve production `GEMINI_API_KEY` gizli değişkeni teknik lider tarafından yapılandırılmalıdır.
- Herkese açık web adresinde uçtan uca doğrulama henüz yapılmadı; yerel Expo API route'unda beş vaka doğrulandı.