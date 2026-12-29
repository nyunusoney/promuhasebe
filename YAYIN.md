# Yayın adımları

Android uygulaması, https://pro-muhasebe-86452.firebaseapp.com adresindeki siteyi tam ekran açar (Trusted Web Activity). Site yayında değilse uygulama boş açılır.

1. `gizlilik.html` ve `hesap-silme.html` içindeki köşeli parantezli yerleri doldurun.
2. Firebase Console > Firestore > Rules bölümünde herkesin yalnızca kendi verisine eriştiğini doğrulayın:
   ```
   match /veriler/{uid} {
     allow read, write: if request.auth != null && request.auth.uid == uid;
   }
   ```
3. Siteyi yayınlayın: `npx firebase-tools login`, ardından `npx firebase-tools deploy --only hosting`.
4. AAB dosyasını Play Console'da test kanalına yükleyin.
5. Play Console'daki Play uygulama imzalama sayfasından **uygulama imzalama anahtarının** SHA-256 değerini alın, `.well-known/assetlinks.json` içindeki listeye ikinci değer olarak ekleyin ve 3. adımı tekrarlayın. Eklenmezse Play'den inen uygulamada adres çubuğu görünür ve Google girişi sorun çıkarabilir.

Play'e girilecek adresler:
- Gizlilik politikası: https://pro-muhasebe-86452.firebaseapp.com/gizlilik.html
- Hesap silme: https://pro-muhasebe-86452.firebaseapp.com/hesap-silme.html

## Yeni sürüm

Yalnızca web dosyaları değiştiyse 3. adım yeterlidir. Android tarafı değiştiyse `android/app/build.gradle` içinde `versionCode` değerini artırın, `upload.jks` ve `keystore.properties` dosyalarını `android/` klasörüne koyun, `android/` içinde `gradle bundleRelease` çalıştırın (Gradle 8.13+, JDK 17+, Android SDK 36).

Tailwind sınıfı eklenirse `vendor/tailwind.css` Tailwind 3.4 ile yeniden üretilmelidir.
