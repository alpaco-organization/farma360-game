# Farma360

Çocuklara merhameti, sorumluluğu ve paylaşmayı oynayarak öğreten bir çiftlik oyunu. Oyunun eski adı Bereket Çiftliği'ydi; çiftliğin adı artık Farma360. Kullanılan teknolojiler React 19, TypeScript, Vite, Zustand ve i18next.

## Çalıştırma

Node.js 20.19 ya da üstü, veya 22.12 ya da üstü gerekir.

```bash
npm install
npm run dev
```

Ardından tarayıcıda http://127.0.0.1:8787 adresini açın.

Port sabittir (`--strictPort`). 8787'de başka bir sunucu çalışıyorsa önce onu kapatın.

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusunu 127.0.0.1:8787 adresinde açar |
| `npm run build` | Önce tipleri denetler, sonra üretim derlemesini `dist/` klasörüne yazar |
| `npm run preview` | `dist/` derlemesini 8787 portunda sunar |
| `npm test` | Kural motoru testlerini çalıştırır (Vitest) |
| `npm run typecheck` | Yalnızca TypeScript denetimi yapar |

`dist/` tamamen statiktir (`base: './'`). Bu yüzden herhangi bir alt klasörde ya da statik barındırmada çalışır.

### GitHub Pages ile yayınlama

Depoda `.github/workflows/deploy.yml` hazırdır. `main` dalına yapılan her gönderimde testleri çalıştırır, oyunu derler ve GitHub Pages'e yayınlar.

İlk kurulum için depoda **Settings → Pages → Source** alanında "GitHub Actions" seçilmelidir. Yayın adresi `https://<kuruluş-adı>.github.io/<depo-adı>/` olur. Ücretsiz GitHub planında Pages yalnızca herkese açık (public) depolarda çalışır.

### Hata ayıklama kipi

Adresin sonuna `?debug=1` ya da `#debug` ekleyin. Bu kipte:

- bakım işlemleri ve yürüyüşler 10 kat hızlı akar,
- niyet tutma süresi kısalır,
- içerik incelemesi bekleyen metinlerin yer tutucuları görünür.

## Sahneler

Alt menüdeki her başlık ayrı bir sahnedir; sahne değişince yenisi yumuşak bir geçişle gelir, alt menü yerinde kalır.

- **Ana ekran:** Bilge Leylek karşılar. Profil seçilir (en fazla 4 çocuk); ses düğmesi ve ebeveyn kilidi buradadır.
- **Çiftlik:** Ahırın tabelasında çiftliğin adı yazar. Önde üç bakım noktası durur: yemlik, suluk ve yıkama teknesi.
  - Bir araç seçip hayvana dokunun ya da aracı hayvanın üstüne sürükleyin.
  - Hayvan ilgili noktaya yürür, işini orada yapar ve yerine döner. Sevgi, hayvanın durduğu yerde yapılır.
  - Üstteki durum kartı o an ne olduğunu yazar ve geri sayar: "Koyun yemleniyor · 3". İşlem yokken sıradaki görevi gösterir.
  - Geri sayım, işlemin yapıldığı bakım noktasının üstünde de görünür.
  - "Hayvan ekle" düğmesi çiftliğe yeni hayvan katar (en fazla 6 hayvan).
  - Hayvana uzun basmak ya da isim etiketine dokunmak hayvan kartını açar.
- **Görevler (Görev Panosu):** Günün üç görevi ve günün bonusu. "Göster" düğmesi ilgili hayvanı ve aracı işaret eder.
- **Albüm (Bereket Bahçesi):** Bereket Ağacı ile açılan ve kilitli değer kartları.
- **Bayram (Bayram Yeri):** Bayram etkinliğinin giriş sahnesi. Etkinliğin beş adımını ve hangi hayvanın hazır olduğunu gösterir. Hazır hayvan varsa etkinlik buradan başlar:
  1. Niyet
  2. Seçim ve kontrol
  3. Merhamet (soru ve sakinleştirme)
  4. Sembolik an
  5. Et paylaşımı (1/3 fakir, 1/3 komşu, 1/3 aile; dokunarak ya da sürükleyerek)
- **Sonuç:** Kazanılan Başak ve Yıldız, yeni değer kartı, ağacın büyümesi ve ebeveyn için bir sohbet önerisi.
- **Ebeveyn kapısı ve paneli:** Çarpma sorusu rakamla değil yazıyla sorulur; üç yanlıştan sonra kapı 60 saniye kilitlenir. Panelde istatistikler, ses, sesli okuma, hareketi azaltma, dil (TR/EN/AR), yazı boyu, profiller ve sıfırlama vardır.

## Oyun kuralları

Prototipteki kurallar aynen korunur (`src/core/rules.ts`):

- Her işlem 3 saniye sürer, ardından 4 saniye dinlenme gelir. Her işlem ilgili ihtiyacı 20 puan artırır.
- Su vermek için tokluk en az 45 olmalı. Temizlik için tokluk en az 60, su en az 50 olmalı.
- Temizlikten hemen sonra yem verilirse temizlik 18 puan düşer. Doğru sıra yem, su, temizliktir.
- Bir hayvanın bayram etkinliğine hazır sayılması için:
  - koyun ya da dana olmalı ve uygun işaretli olmalı,
  - tokluk en az 60, su en az 50, temizlik en az 55 olmalı,
  - bakım puanı en az 60 olmalı.

Sonradan eklenen kurallar:

- **Yürüme:** Yem, su ve temizlikte hayvan önce bakım noktasına yürür (0,9 saniye). Bu süre işlemin önüne eklenir; dönüş, dinlenme süresinin içinde olur.
- **Aynı noktada birden çok hayvan:** Hayvanlar noktadaki boş yerlere dizilir (`freeSpot`).
- **Hayvan ekleme:** Çiftlikte en fazla 6 hayvan olur. İlk eklenen hayvan hediyedir; sonrakiler Başak ister: tavuk 15, koyun 25, dana 35.
- **Adlar:** Aynı türden ikinci hayvan sıra numarası alır ("Koyun 2").
- İhtiyaçlar zamanla azalır, ama 25'in altına inmez; her yeni gün ihtiyaçlar 15 puan düşer.
- Sevgi ve bağ: her sevgi işlemi bağı artırır, hayvan kartındaki kalpler bağla dolar (en fazla 5).
- İpucu motoru (`hints.ts`) sıradaki en doğru adımı seçer.
- Soruların sırası Leitner kutularıyla belirlenir.
- Paylaşım zorluğu oyuncuya uyum sağlar: 3, 6, 9 ya da 12 paket.
- Değer kartları ve Bereket Ağacı ilerleme ile açılır (`progress.ts`).

## Klasörler

```
src/
  core/      saf TypeScript, testli:
             rules (kurallar, hayvan ekleme), farm (çiftlik yerleşimi, yürüme aşamaları),
             stage (sahneyi pencereye sığdırma), hints, progress, share, quiz, numberWords
  store/     Zustand: kalıcı oyun durumu (gameStore) ve ekran durumu (uiStore)
  scenes/    sahneler: Home, Farm, AdoptSheet (hayvan ekle), AnimalSheet (hayvan kartı), Quests, Album,
             Bayram (Bayram Yeri), event/ (etkinliğin 5 adımı), Results, ParentGate, ParentPanel
  ui/        Stage (390 px tasarımı ekrana ölçekler), ortak parçalar (üst bilgi, alt menü, durum kartı,
             geri sayım…) ve useSheet (alttan açılan pencere davranışı)
  assets/    karakterler, ikonlar, sahneler ve bakım noktaları (satır içi SVG bileşenleri)
  i18n/      tr, en, ar metinleri ve hayvan adları (names.ts)
  systems/   ses efektleri, titreşim, sesli okuma, hata ayıklama kipi
  styles/    tokens.css (tasarım jetonları) ve app.css
tests/       kural, yerleşim ve kayıt geçişi testleri
docs/design/ ilk tasarım paketi: ekranlar, varlıklar, jetonlar ve tasarım promptu
```

## Kayıt

İlerleme tarayıcının localStorage alanında `bereket-ciftligi` anahtarıyla tutulur. Anahtar oyunun eski adından kalmadır ve bilerek değiştirilmedi: değişirse oyuncuların kayıtları kaybolur.

Kayıt sürümü 2'dir. Sürüm 1 kayıtları (üç sabit hayvan) açılışta kendiliğinden yeni biçime geçer; Başak, yıldız, kartlar ve hayvanların değerleri korunur (`normalizeGame`).

Depolama kapalıysa oyun yine çalışır, yalnızca ilerleme kaydedilmez.

## 1. revizyonda değişenler

- Hayvanlar yemliğe, suluğa ve yıkama teknesine yürüyor; yeme, içme, yıkanma ve sevgi ayrı ayrı canlandırılıyor.
- Çiftliğe hayvan eklenebiliyor (en fazla 6). Başak artık yeni hayvan almak için harcanıyor.
- Üstteki durum kartı süren işlemi adıyla yazıyor ve geri sayıyor; işlem yokken sıradaki görevi sade biçimde gösteriyor.
- Çiftliğin adı Farma360 oldu.
- "Meydan" yerine "Bayram Yeri" geldi. Menüye dokununca her zaman bu sahne açılıyor; hazır hayvan yoksa ne yapılacağını anlatıyor.
- Görevler ve Albüm de kendi sahnelerine kavuştu; sahneler arasında geçiş var.
- Düzeltilen hatalar:
  - İşlem sırasında hayvanın üstündeki ikon ve ilerleme halkası sıkışıp bozuluyordu.
  - 390 pikselden dar telefonlarda ekranın sağ kenarı kesiliyordu.
  - Kısa pencerelerde alt menü ekranın dışında kalıyordu; sahne artık her boyutta tam sığıyor.
  - Yuvarlak köşeli paneller bazı ekranlarda köşeleri siyah çizebiliyordu.
  - Hayvan kartı açıkken odak her saniye ilk düğmeye sıçrıyordu.

`docs/design` klasörü ilk tasarımı anlatır; yukarıdaki değişiklikler orada yoktur.

## İçerik incelemesi bekleyenler

- **Arapça metinler** (`src/i18n/ar.ts`): Arapçayı ana dili olarak konuşan bir editörün gözden geçirmesi gerekiyor. Bu revizyonda eklenen metinler de buna dahil.
- **Tekbir metni:** Yazımı ve dayandığı kaynak henüz onaylanmadı. Yayımlanmış kaynak gelene kadar iki mevcut yazım ayrı tutuluyor (`TEKBIR_VARIANTS`, inceleme bayrağıyla). Soruda "Bismillah Allahu Ekber", etkinlikte "Bismillahi Allahu Ekber" kullanılıyor.
- **Değer kartı ve soru metinleri:** Yeni değer kartı cümleleri (merhamet, sorumluluk, temizlik, sabır, şükür) ile soru metinleri pedagojik ve dini içerik onayı bekliyor.
- **Bayram Yeri:** Sahnenin adı, tanıtım cümlesi ve uzaktaki cami silüeti içerik ekibinin onayına sunulmalı.
- **Yazı tipleri:** Baloo 2, Andika, Amiri ve Baloo Bhaijaan 2 OFL lisanslıdır. Andika "Reserved Font Name" taşıdığı için kendi alt kümesini (subset) üretmeyin.

## Henüz yapılmayanlar

- Başak yalnızca yeni hayvan almak için harcanıyor. Çiftlik dolunca Başak'ın başka bir kullanım yeri yok.
- Hayvanlar önden çizildiği için yürürken yana dönmüyor; yürüyüş, sallanarak ilerleme olarak canlandırılıyor.
- Çiftlikten hayvan çıkarılamıyor.
- Oyun henüz uygulama olarak kurulamıyor ve çevrimdışı çalışmıyor (PWA yok).
- Gerçek ses dosyaları yok; sesler Web Audio ile sentetik olarak üretiliyor.
