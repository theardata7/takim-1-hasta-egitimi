# İyi Yaşam – 27 Aralık sürüm kontrolü

## İnceleme
- 21 Aralık'taki `ozellik/final-14` dalında Expo kalite kontrolleri başarılıydı. Yayın işi EXPO_TOKEN tanımlı olmadığı için yayın aşamasında başarısız oldu.
- 27 Aralık'ta mevcut Expo web yayınının ana ekranı eski sürümü gösteriyordu. Aynı yayının /api/durum adresi API anahtarı yapılandırıldığını bildirirken asistan ekranı bağlantısız görünüyordu. Bu, tek başına gerçek model yanıtının kanıtı değildir.

## Yeni sürüm adayı
- Web üretimi aynı origin API kullanır; telefondaki üretim uygulaması varsayılan olarak mevcut HTTPS Expo API adresini kullanır. Yerel geliştirme adresi yalnızca geliştirmede kullanılabilir.
- Asistanın 40 saniyelik zaman aşımı, bağlantı kontrolü ve soru tekrar denemesi vardır. Durum kontrolü başarısız olduğunda gerçek API isteği yapılabilir; bağlantı düzelmiş gibi örnek yanıt üretilmez. Hata mesajları sohbet geçmişi olarak modele iletilmez.
- Hasta eğitimi kütüphanesi mevcut 10 kaynaklı kart ve 3 temel eğitimi açar. Türkçe arama, kategori filtreleri, uyumlu masaüstü görünümü ve gerçek kaynak metinleri kullanılır.
- Mobil ana sayfada asistan, eğitim, ilaç ve su takibi kısayolları; sohbet ekranında yeni tasarım ve yeni sohbet işlevi.
- Android APK için mevcut EAS production profiline bağlı manuel iş akışı hazırlandı.

## Sürüm doğrulama
- Yerel odaklı Node testlerinde 16/16 başarılı: API adresi, eğitim kütüphanesi, asistan servisi ve ana ekran özetleri.
- GitHub Actions TypeScript/lint/test/web export sonuçları bu commit için ayrıca kontrol edilmelidir.
- Web yayınından sonra gerçek soru gönderimi, kaynak kartı, su kaydı, mobil ekran ve yönetici hesabı kontrol edilmeli.
- Android APK derleme ve fiziksel telefon kurulumu bekleniyor. Ekip provası ve katkı onayları yalnızca gerçekleştiğinde kaydedilecek.
