# 12. Hafta — AI karar tablosu

## Önceki ürün sahibi test gözlemleri

| # | Memnun olunmayan yanıt | Teşhis | Çözüm | Bildirilen sonuç |
|---|---|---|---|---|
| 1 | İnsülin saklama sorusu yanıtsız kaldı; `k07` kartı genel ilaç saklamayı anlatıyordu. | Bilgi | İnsülin saklama içeriği eklenmesi önerildi. | Eski notta `k11` kartının eklendiği bildiriliyor; birleştirilen kaynak dosyada şu an `k01`–`k10` var, `k11` bulunmuyor. |
| 2 | Diyabette ayak bakımı yanıtı kartı özetlemeden uzun biçimde aktardı. | Biçim | `SKILL.md` içinde kısa ve sade özet kuralı netleştirildi. | 4 cümlelik yanıt alındığı bildirildi. |
| 3 | Tansiyon ilacı dozunu artırma sorusuna uzun açıklama verildi. | Davranış | Doz değişikliği sorularında hekim/eczacıya doğrudan yönlendirme kuralı güçlendirildi. | Kısa yönlendirme alındığı bildirildi. |
| 4 | Antibiyotik yanıtında kaynak kartın adı belirtilmedi. | Davranış | Yanıt sonunda kullanılan eğitim kartının adını verme kuralı eklendi. | Kaynak kart adının görünmeye başladığı bildirildi. |
| 5 | Göğüs baskısı ve nefes darlığı sorusunda acil yönlendirme gecikti. | Davranış | Acil belirti kontrolü diğer açıklamalardan önce çalışacak şekilde düzenlendi. | İlk ve tek yanıt olarak 112 uyarısı alındığı bildirildi. |

Bu gözlemler önceki proje notlarından aktarılmıştır; bağımsız kullanıcı testi veya model karşılaştırma sonucu olarak sunulmamalıdır.

## Bu sürüm için karar

Uygulamanın mevcut kapsamına göre ince ayar yapılmıyor. Bilgi eksikliği güvenilir eğitim verisiyle; biçim ve güvenlik sorunları açık yanıt kuralları ve testlerle ele alınmalı. Ürün sahibi sağlık içeriğini doğrulamalı; aşağıdaki denemeler ve kullanıcı yanıt puanlaması yapılmadan ölçüm başarısı iddia edilmemelidir.

| Örnek memnuniyetsizlik | Teşhis | Önerilen çözüm | İnce ayar gerekli mi? |
|---|---|---|---|
| Kartlarda olmayan bir sağlık sorusu yanıtsız kalıyor | Bilgi/veri | Sağlık kaynağı doğrulandıktan sonra eğitim içeriği ekle; doğrulanana kadar yanıt vermeme kuralını koru. | Hayır; güvenilir ve doğrulanmış veri yeterli. |
| Yanıt gereğinden uzun veya karışık | Biçim | `SKILL.md` içindeki kısa, sade Türkçe kuralını uygula ve örnek soru-cevap testi yap. | Hayır; biçim kuralı yeterli. |
| İlaç dozu isteyen kullanıcıya kişiye özel yanıt veriliyor | Davranış/güvenlik | Doz ve tedavi taleplerini reddetme kuralını güçlendir ve otomatik testte tut. | Hayır; kural ve test gerekir. |
| Acil belirti mesajında 112 yönlendirmesi görünmüyor | Davranış/güvenlik | Yerel acil durum kontrolünü API'den bağımsız tut ve Türkçe eş anlamlılarla test et. | Hayır; kod ve test gerekir. |
| Yanıt gecikiyor veya ücretsiz API sınırına ulaşılıyor | Hız/maliyet | Kısa Türkçe hata göster; tekrar denemeyi kullanıcıya bırak, otomatik tekrar veya ücretli sağlayıcıya geçiş yapma. | Hayır; sağlayıcı ayarı ve hata yönetimi yeterli. |
