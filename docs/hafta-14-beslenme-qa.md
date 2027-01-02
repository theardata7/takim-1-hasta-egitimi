# 14. hafta - Beslenme ve yemek hazırlama doğrulama planı

## Kapsam
Bu geliştirmeler `ozellik/final-14` dalındadır; canlı yayında olduğu varsayılmamalıdır.

## Yerel doğrulama
```bash
cd uygulama
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

## Manuel kontrol (web ve Android)
- [ ] Ana sayfadaki Yemek Hazırlama Stüdyosu kartı doğru ekrana gider.
- [ ] Beslenme günlüğündeki bağlantı doğru ekrana gider.
- [ ] Geri düğmesi beklenen sayfaya döner.
- [ ] Tarif arama Türkçe büyük/küçük harflerle çalışır.
- [ ] Kategori filtresi ve boş sonuç mesajı doğru görünür.
- [ ] Tarif değiştirildiğinde porsiyon ve kontrol listeleri sıfırlanır.
- [ ] Porsiyon sınırları 1–12 arasında kalır; malzemeler doğru ölçeklenir.
- [ ] Alışveriş listesi işaretleme/açma işlemi çalışır.
- [ ] Adım ilerlemesi %0 ile %100 arasında doğru hesaplanır.
- [ ] Mobil dar ekranlarda kartlar taşmaz.
- [ ] Ekran okuyucu etiketleri ve dokunma hedefleri kontrol edilir.
- [ ] Mevcut beslenme günlüğü kayıt/arama/silme akışları bozulmamıştır.

## Açık konular
- Tariflerin besin değerleri yaklaşık olup tıbbi diyet tavsiyesi değildir.
- Tarifler öğün günlüğüne otomatik eklenmez.
- Kalıcı alışveriş listesi ve favoriler henüz uygulanmadı.
- Derleme, cihaz testi, PR birleştirme ve canlı yayın tamamlandı olarak işaretlenmemelidir.
