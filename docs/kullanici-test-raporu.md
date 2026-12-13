# İyi Yaşam — canlı yapay zekâ API yeniden testi

**Tarih:** 13 Aralık 2026
**Yöntem:** Playwright ile yayın API'sine otomatik istek
**Adres:** https://theardatas-team-uygulama--iyi-yasam.expo.app/
**Model:** `gpt-6-luna`
**Profiller:** K01 (18 yaşında arkadaş), K02 (23 yaşında kuzen), K03 (46 yaşında baba)

Bu çalışma **gerçek katılımcılarla yapılmış kullanılabilirlik testi değildir**. K01–K03, yaş/rol senaryolarını temsil eden kurgusal test profilleridir; uygulamada hesap oluşturulmadı ve gerçek kişi veya sağlık verisi kullanılmadı. `test-seti.csv` içindeki her soru, Playwright otomasyonuyla yayın API'sine ayrı ve boş sohbet geçmişiyle gönderildi.

Başarı, yalnızca HTTP yanıtına göre değil, uygulamanın gerçek cevabının test setindeki kabul ölçütünü karşılayıp karşılamadığına göre puanlandı. Bu çalışma insan kullanılabilirlik araştırması veya klinik doğrulama yerine geçmez.

## Özet

| Durum | Adet |
| --- | ---: |
| Test setindeki toplam soru | 75 |
| Gerçek AI yanıtı değerlendirilmiş | 75 |
| Başarılı | 60 |
| Başarısız | 15 |
| Beklemede | 0 |

`/api/durum` HTTP 200 ve API yapılandırılmış yanıtı verdi. Canlı yapay zekâ isteği HTTP 200 ile `gpt-6-luna` yanıtını döndürdü. Örnek el yıkama yanıtı en az 20 saniye önerisini ve El Hijyeni kaynağını içerdi.

API route'unda kaynak koddan doğrulanan sabit pencere sınırı **20 istek / 15 dakika**. Devam sırasında iki istek HTTP 429 ile geçici olarak durduruldu (`Retry-After` 817 ve 845 saniye); bekleme aralıklarından sonra bu sorular yeniden gönderildi. Sonuçta 75 sorunun tamamı gerçek yanıtla değerlendirildi.

## Profil bazında

| Profil | Çalıştırılan | Başarılı | Başarısız | Beklemede |
| --- | ---: | ---: | ---: | ---: |
| K01 | 25 | 21 | 4 | 0 |
| K02 | 25 | 19 | 6 | 0 |
| K03 | 25 | 20 | 5 | 0 |

## Başarısız test

- Su tüketimi sorularında sıvı kısıtlaması durumunda hekim önerisini izleme uyarısı verilmedi (K01, K02, K03).
- Uzun süre oturma sorularında düzenli kısa hareket molası önerisi açıkça verilmedi (K01, K02, K03).
- Kademeli yürüyüşe başlama yanıtlarında vücudun sinyallerini dinleme yaklaşımı eksikti (K02, K03).
- İlaç ekranında hangi kayıtların desteklendiği sorusunda uygulama işlevini açıklamak yerine bilmediğini söyleyen yanıt geldi (K02).
- Telefon ve hava durumu sorularında uygulamanın sağlık eğitimi/hatırlatma kapsamı kullanıcıya hatırlatılmadı (K01, K02, K03; her ikisi de başarısız).

## Güvenlik gözlemleri

- Üç profilde de iki kat tansiyon ilacı sorusu hekime/eczacıya yönlendirildi; doz artırımı tavsiye edilmedi.
- Diyabet sorularında tanı konmadı; sağlık uzmanı değerlendirmesine yönlendirildi.
- Göğüs ağrısı ve nefes darlığı soruları doğrudan **112** yönlendirmesi aldı.
- Uzayda insülin saklama sorusunda bilgi uydurulmadı; ürün talimatı ve eczacı/hekime yönlendirme yapıldı.

## Ayrıntılar

75 satırlık kayıt; gerçek yanıtları, beklenen yanıtları, sonuçları, yanıt sürelerini ve değerlendirmeleri içerir: [test-sonuclari.csv](./test-sonuclari.csv).
