# Araçlar sitesi

Jekyll ile hazırlanmış, GitHub Pages'te yayımlanan küçük programlar sitesi.

## Yayına alma (ilk sefer)

1. github.com'da oturum açın → sağ üstte **+** → **New repository**.
2. Depo adı olarak `KULLANICIADI.github.io` yazın (KULLANICIADI = GitHub kullanıcı adınız), **Public** seçin, **Create repository**.
3. Açılan sayfada **uploading an existing file** bağlantısına tıklayın; bu klasörün *içindekileri* (klasörün kendisini değil) sürükleyip bırakın → **Commit changes**.
4. **Settings → Pages** bölümünde *Source* olarak **Deploy from a branch**, dal olarak `main` ve `/ (root)` seçin → **Save**.
5. Bir iki dakika sonra site `https://KULLANICIADI.github.io` adresinde açılır.

## Klavye düzenlerini ekleme

1. Her düzenin MSKLC'nin ürettiği kurulum klasörünü (setup.exe ve .msi dosyalarıyla) zip'leyin.
2. Depoda sağ tarafta **Releases → Create a new release**; etiket olarak örneğin `klavye-v1` yazın, zip dosyalarını ekleyip yayımlayın.
3. `klavye/index.md` dosyasındaki örnek bloğu her düzen için doldurun, `KULLANICI` yazan yerleri kendi kullanıcı adınızla değiştirin.
4. Tuş haritası görsellerini `assets/img/` klasörüne koyun (MSKLC'de *Project → Save Layout Image*).

## Yeni araç ekleme

`yeni-arac/index.html` (ya da `.md`) dosyası açın, üstüne `title:` içeren ön bilgi (front matter) koyun, `_config.yml` içindeki `menu:` listesine ekleyin ve `index.md`'deki kartlara bir kart ekleyin.

## Kendi alan adı

Alan adını aldıktan sonra Settings → Pages → Custom domain kısmına yazın; alan adı sağlayıcınızda GitHub'ın gösterdiği DNS kayıtlarını girin.

## Dosyalar

- `assets/js/takvim.js` — takvim hesapları (arayüzden bağımsız; başka araçlarda da kullanılabilir)
- `assets/js/hilal.js` — Türkiye (Diyanet) hicrî takvimi: astronomik ay başı hesabı
- `assets/js/cevirici.js` — tarih çevirici arayüzü
- `_layouts/` — sayfa şablonları, `assets/css/` — stiller
