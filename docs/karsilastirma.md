# 13. hafta ölçüm özeti

Kılavuzdaki Adım 13.2 uygulama geliştiricisine aittir. 25 vaka ve 10 kenar durum hazır. Kullanıcının sağlayıcı tercihi nedeniyle GPT-6 Luna ile ek ölçüm yapıldı. Bu ölçüm kılavuzun Gemini v1, Gemini v2 ve Claude karşılaştırmasını tamamlamaz.

| Ölçüm | GPT-6 Luna v1 |
| --- | --- |
| Vaka sayısı | 25 |
| Ön inceleme ortalama puanı | 1,68 / 2 |
| Normal vaka ortalaması | 1,60 / 2 |
| Kenar durum ortalaması | 1,80 / 2 |
| Ortalama süre | Ölçülmedi |

Puanlar kabul ölçütleriyle karşılaştırılarak 0–2 aralığında verilmiştir. Kullanıcı 13 Aralık 2026 tarihinde Şevval'in cevapları ve puanları doğruladığını bildirdi. Puan değişikliği bildirilmediği için mevcut puanlar korundu. 20 ve 21 numaralı yanıtlar uygulamanın yerel acil durum kontrolünden geldi. Diğer 23 yanıt OpenAI API'den alındı. Ham kanıt `hafta-13-luna.jsonl`, tablo `karsilastirma.csv`.

3, 6, 8, 10, 11, 13, 22 ve 23 numaralı vakalar kısmi puan aldı. Bazı kabul ölçütleri eğitim kartlarında bulunmayan ayrıntılar istiyor. Özellikle ekran yönlendirmelerini sağlık kartlarına dayandırmak yanıltıcı olabilir. Kartlar, uygulama yardımı ve kabul ölçütleri birlikte incelenmeli.

Skill v2 ölçülmedi. İyileşen veya kötüleşen vaka bildirmek için aynı koşullarda ikinci ölçüm gerekir. Önceki Gemini koşusundaki zaman aşımı ve kota hataları içerik puanı olarak sıfıra dönüştürülmedi. Claude sonucu yok.

Kılavuz ücretsiz kullanım ve Gemini/Claude karşılaştırması istiyor. Kullanıcı OpenAI bakiyesi yükleyerek GPT'yi seçti. Bu sapma ders tesliminde açıkça belirtilmeli. Fiyat kaynağı [OpenAI model sayfasıdır](https://developers.openai.com/api/docs/models/gpt-6-luna).
