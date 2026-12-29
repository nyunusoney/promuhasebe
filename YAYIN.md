# Yayın adımları

Android uygulaması, https://pro-muhasebe-86452.firebaseapp.com adresindeki siteyi tam ekran açar (Trusted Web Activity). Site yayında değilse uygulama boş açılır.

1. `gizlilik.html` ve `hesap-silme.html` içindeki köşeli parantezli yerleri doldurun.
2. Firebase projesini Blaze planına geçirin ve bir bütçe uyarısı kurun. Firestore > Rules bölümündeki mevcut kuralların bir kopyasını alın, sonraki adım onları `firestore.rules` ile değiştirir.
3. Siteyi yayınlayın: `npx firebase-tools login`, ardından `npx firebase-tools deploy`. Bu komut siteyi, sunucu kodunu ve Firestore kurallarını birlikte yayınlar. Öncesinde `functions/` içinde `npm install` çalıştırın.
4. AAB dosyasını Play Console'da test kanalına yükleyin.
5. Play Console'daki Play uygulama imzalama sayfasından **uygulama imzalama anahtarının** SHA-256 değerini alın, `.well-known/assetlinks.json` içindeki listeye ikinci değer olarak ekleyin ve 3. adımı tekrarlayın. Eklenmezse Play'den inen uygulamada adres çubuğu görünür ve Google girişi sorun çıkarabilir.

Play'e girilecek adresler:
- Gizlilik politikası: https://pro-muhasebe-86452.firebaseapp.com/gizlilik.html
- Hesap silme: https://pro-muhasebe-86452.firebaseapp.com/hesap-silme.html

## Pro abonelik

Satın alma özelliği yalnızca Google Play'den yüklenen uygulamada çalışır.

1. Play Console'da ödeme profilini açın.
2. AAB'yi iç test kanalına yükledikten sonra Para kazanma > Abonelikler bölümünde iki abonelik oluşturun. Ürün kimlikleri birebir aynı olmalı, her birinde tek bir otomatik yenilenen temel plan olmalı:
   - `pro_aylik`: aylık
   - `pro_yillik`: yıllık
3. Fiyatları orada belirleyip planları etkinleştirin. Uygulama fiyatı Play'den okur, koda fiyat yazılmaz.
4. Google Cloud Console'da (proje: pro-muhasebe-86452) **Google Play Android Developer API** hizmetini açın.
5. Cloud Run'da `abonelikdogrula` hizmetinin kullandığı hizmet hesabının e-postasını bulun. Play Console > Kullanıcılar ve izinler bölümünden davet edip bu uygulama için finansal verileri görme ve sipariş/abonelik yönetme izinlerini verin.
6. Play Console'da lisans test kullanıcısı ekleyip satın almayı gerçek ücret ödemeden deneyin.

Ücretsiz sınır (50 ürün, 20 cari) iki yerde yazılıdır: `index.html` içindeki `SINIR` ve `firestore.rules`.

## Yeni sürüm

Yalnızca web dosyaları değiştiyse ilk bölümdeki 3. adım yeterlidir. Android tarafı değiştiyse `android/app/build.gradle` içinde `versionCode` değerini artırın, `upload.jks` ve `keystore.properties` dosyalarını `android/` klasörüne koyun, `android/` içinde `gradle bundleRelease` çalıştırın (Gradle 8.13+, JDK 17+, Android SDK 36).

Tailwind sınıfı eklenirse `vendor/tailwind.css` Tailwind 3.4 ile yeniden üretilmelidir.
