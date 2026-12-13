# 13. hafta teknik yayın

13 Aralık 2026 tarihinde PR #4 main dalına birleştirildi. Birleştirme commit'i `4a108efd774f536f86d599d09b3e00cb42f93032`. Ekip üyelerinin main üzerinde eklediği üç dosyanın değişiklikleri korundu.

- 60 otomatik test, lint ve TypeScript kontrolü geçti.
- Expo web derlemesi ve production yayını tamamlandı.
- [Canlı uygulama](https://theardatas-team-uygulama--iyi-yasam.expo.app) HTTP 200 verdi.
- Canlı /api/sor kontrolü ve sentetik el hijyeni sorusu HTTP 200 verdi. Model gpt-6-luna, yanıt en az 20 saniye ve El Hijyeni kaynağını içeriyordu.
- Daha sonra yayınlanan AI API'si Playwright ile 25 soruluk test setinde üç kurgusal profil ve ayrı boş oturumlarla yeniden test edildi: 75 yanıtın 60'ı kabul ölçütlerini karşıladı, 15'i karşılamadı. Geçici 429 yanıtları bekleme ve yeniden denemeyle çözüldü; bekleyen test kalmadı. Tam yöntem ve sonuçlar [raporda](./kullanici-test-raporu.md) ve [CSV'de](./test-sonuclari.csv).
- Eksik yanıt davranışları için eğitim kartları ve AI talimatları güncellendi. EAS deployment `hprspetexg` production'a alındı; kullanıcıların paylaştığı `iyi-yasam` alias'ı da bu sürüme bağlandı.
- Önce başarısız olan 15 senaryo güncel alias üzerinden tekrar test edildi: 15/15 kabul ölçütünü karşıladı, hepsi HTTP 200 verdi. Yanıt ve süre kayıtları [düzeltme sonrası CSV'de](./test-sonuclari-duzeltme-sonrasi-2026-12-13.csv); deploy öncesi tekrar [ayrı CSV'de](./test-sonuclari-tekrar-2026-12-13.csv).
- OpenAI anahtarı production sunucu ortamına sensitive olarak eklendi. Anahtar Git'e eklenmedi.
- [Yeni APK derlemesi](https://expo.dev/accounts/theardatas-team/projects/uygulama/builds/1161dec0-a304-4eee-9277-76e9eadc9333) FINISHED durumuyla tamamlandı. [APK indir](https://expo.dev/artifacts/eas/87_GpNLORtR3pk_3YoLMDB9LL-DQKO9mbmcs-nkoatw.apk).
- Web istemcisinin 39 dosyası gerçek OpenAI anahtarının bulunmadığı doğrulanarak kontrol edildi.

**APK telefonda kurulum/çalışma kontrolü: tamamlandı.** Kullanıcı 13 Aralık 2026 tarihinde APK'nın Android telefona kurulduğunu ve denendiğini, sorun çıkmadığını bildirdi. Cihaz modeli ve ayrıntılı test adımları paylaşılmadı. Kullanıcı ayrıca üç katılımcılı görev bazlı testin ve test sonrası en az iki düzeltmenin tamamlandığını bildirdi; görev sonuçları ve düzeltme ayrıntıları rapora henüz eklenmedi.

Gerçek katılımcı kullanılabilirlik testi ile Playwright otomatik API testi ayrı çalışmalardır; otomatik testteki kurgusal profiller gerçek katılımcı değildir.

Canlıya alınan sağlık içeriği eklerinin ürün sahibi/sağlık uzmanı tarafından gözden geçirilmesi önerilir.
