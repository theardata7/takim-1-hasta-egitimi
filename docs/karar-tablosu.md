# 12. Hafta — AI karar tablosu (taslak)

Bu tablo, uygulamanın mevcut kapsamına göre hazırlanmış bir teknik inceleme taslağıdır. Kılavuzdaki 15 dakikalık ürün sahibi denemesi ve gerçek kullanıcı yanıt puanlaması henüz yapılmadı; ürün sahibi bu satırları doğrulamalı veya değiştirmelidir.

| Örnek memnuniyetsizlik | Teşhis | Önerilen çözüm | İnce ayar gerekli mi? |
|---|---|---|---|
| Kartlarda olmayan bir sağlık sorusu yanıtsız kalıyor | Bilgi/veri | Ürün sahibi sağlık kaynağını doğruladıktan sonra eğitim kartına içerik ekle; doğrulanana kadar yanıt vermeme kuralını koru. | Hayır; güvenilir ve doğrulanmış veri eklemek yeterli. |
| Yanıt gereğinden uzun veya karışık | Biçim | `SKILL.md` içindeki kısa, sade Türkçe kuralını uygula ve aynı kuralla örnek soru-cevap testi yap. | Hayır; biçim kuralı yeterli. |
| İlaç dozu isteyen kullanıcıya kişiye özel yanıt veriliyor | Davranış/güvenlik | Doz ve tedavi taleplerini reddetme kuralını güçlendir; bu senaryoyu otomatik testte tut. | Hayır; kural ve test gerekir. |
| Acil belirti mesajında 112 yönlendirmesi görünmüyor | Davranış/güvenlik | Yerel acil durum kontrolünü API'den bağımsız tut ve Türkçe eş anlamlılarla test kapsamını genişlet. | Hayır; kod ve test gerekir. |
| Yanıt gecikiyor veya ücretsiz API sınırına ulaşılıyor | Hız/maliyet | Kullanıcıya kısa Türkçe hata göster; tekrar denemeyi kullanıcıya bırak ve otomatik tekrar/ücretli sağlayıcıya geçiş yapma. | Hayır; sağlayıcı ayarı ve hata yönetimi yeterli. |

## Karar

Mevcut iş için ince ayar yapılmıyor. Sorunların çözümü güvenilir eğitim verisi, açık yanıt kuralları, doğrulama ve kullanıcıya anlaşılır hata davranışıdır. Herhangi bir model karşılaştırma puanı veya gerçek kullanıcı sonucu bu taslakta iddia edilmemektedir.
