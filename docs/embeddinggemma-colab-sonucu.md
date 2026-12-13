# EmbeddingGemma 2 — Colab sonucu ve ürün sahibi incelemesi

## Çalışma kaydı

- Tarih: 7 Aralık 2026 (kullanıcının bildirdiği çalıştırma tarihi)
- Ortam: çalıştırılmış notebook çıktısı `device=cuda` gösteriyor; kullanıcı ortamın Colab T4 olduğunu bildirdi. Notebook çıktısında GPU ürün adı yazmadığından T4 modeli ayrıca doğrulanamadı.
- Model kimliği: çalıştırılmış notebook hücre kaynağında `MODEL_NAME = "google/embeddinggemma-2"` tanımlı ve aynı hücrenin çıktısı `Model: google/embeddinggemma-2; çalışma aygıtı: cuda` olarak kaydedilmiş. Bu, çalıştırılmış defterdeki model/aygıt çıktısını doğruluyor.
- Girdi: uygulamadaki `egitimler` eğitim kartları; kart ID'leri `el-hijyeni`, `saglikli-beslenme`, `fiziksel-aktivite`
- Kullanıcı tarafından sağlanan çıktı: [Colab öneri JSON'u](../notebooks/embeddinggemma-colab-sonuc-2026-12-07.json)
- Ekran görüntüsü: [EmbeddingGemma Colab çıktı hücresi](./kanitlar/embeddinggemma-sonuc.png). Ekranda üç kart için sıralı öneriler, kosinüs değerleri ve JSON haritası görülüyor.
- Çalıştırılmış notebook: [Colab execution outputs içeren notebook](./kanitlar/embeddinggemma.ipynb). 5 kod hücresinin tamamında execution count; model hücresinde model adı ve `cuda`; sonuç hücresinde skorlar ve JSON çıktısı bulundu.

## Çıktı doğrulaması ve mevcut uygulama ile fark

JSON geçerli biçimde parse edildi. Kök nesnenin anahtarları mevcut üç eğitim kartının ID'leriyle birebir aynı. Her değer, mevcut kartlardan 2 farklı ID içeren bir listedir; öneri kendisini içermez ve kart kimlikleri dışında ID bulunmaz.

| Eğitim kartı | Model çıktısındaki sıralama | Görünen kart adları |
|---|---|---|
| `el-hijyeni` | `saglikli-beslenme` (0.8249), `fiziksel-aktivite` (0.7857) | Sağlıklı Beslenme; Fiziksel Aktivite |
| `saglikli-beslenme` | `fiziksel-aktivite` (0.8555), `el-hijyeni` (0.8249) | Fiziksel Aktivite; El Hijyeni |
| `fiziksel-aktivite` | `saglikli-beslenme` (0.8555), `el-hijyeni` (0.7857) | Sağlıklı Beslenme; El Hijyeni |

Karşılaştırmada gönderilen JSON, mevcut `uygulama/src/data/benzerler.json` ile tamamen aynı çıktı. Dolayısıyla şu anki uygulama öneri eşlemesini değiştirmek, kullanıcıya gösterilen önerileri değiştirmez. JSON dosyasında benzerlik skorları bulunmadığından sayısal cosine skorları bu dosyadan doğrulanamaz.

## Şevval Utku için onay

Lütfen aşağıdaki kart eşleşmelerinin eğitim içeriği ve kullanıcı deneyimi bakımından uygun olup olmadığını değerlendirin:

1. El Hijyeni → Sağlıklı Beslenme (0.8249), Fiziksel Aktivite (0.7857)
2. Sağlıklı Beslenme → Fiziksel Aktivite (0.8555), El Hijyeni (0.8249)
3. Fiziksel Aktivite → Sağlıklı Beslenme (0.8555), El Hijyeni (0.7857)

**Onay durumu: Bekliyor.** Bu kayıt ürün sahibi onayı değildir. Onay gelmeden uygulama verisi değiştirilmemelidir. Öneriler onaylanırsa mevcut JSON yedeklenmeli; ancak yeni sonuç mevcut dosyayla aynı olduğu için entegrasyon içerik değişikliği üretmeyecektir. Farklı/iyileştirilmiş eşleşmeler istenirse, sonuç sıralaması ve sayısal cosine skorlarıyla birlikte yeni Colab çıktısı alınmalı ve tekrar incelenmelidir.

## Notebook ve test durumu

- [Kaynak notebook](../notebooks/embeddinggemma.ipynb) Colab'a hazır kaynak sürümüdür; bu çalışma alanındaki kopya çalıştırılmamış ve hücre çıktısı içermemektedir.
- Repo içindeki [çalıştırılmış notebook](./kanitlar/embeddinggemma.ipynb), kaynak notebook'tan ayrı tutulur; `notebooks/embeddinggemma.ipynb` yeniden çalıştırma için temiz şablondur.
- Uygulama testleri mevcut öneri şemasını, ID'leri ve kendine/olmayan kayda öneri verilmemesini denetler. Model çıktısı uygulamaya alınmadığından ekranda yeni bir davranış değişikliği yoktur.
- Ekran görüntüsü ve çalıştırılmış notebook aynı sıralama/skorları gösteriyor. T4 GPU ürün adı yalnızca kullanıcı bildirimiyle kaydedilmiştir.

![Colab'da gösterilen EmbeddingGemma 2 benzerlik sıralaması ve çıktı JSON'u](./kanitlar/embeddinggemma-sonuc.png)
