# Bereket Çiftliği — Arayüz tasarımını uygulama (Faz 2 ve Faz 3)

*Cursor Agent için talimat dosyası*

> **Cursor'a not:** Bu dosyayı ve `docs/design/` altındaki her şeyi oku. Önce yalnızca **Faz 2**'yi yap, raporla ve "devam" yazmamı bekle. `AGENTS.md` ve `docs/GDD.md` geçerli. Bu dosya Faz 2 ve 3'ün görsel ve etkileşim ayrıntılarını sabitler. Çelişki olursa `AGENTS.md`'deki değişmez kurallar kazanır.

## 0. Bağlam

- Faz 0 ve Faz 1 tamam. Ekranlar şu an sade ve Faz 1 paritesinde.
- Arayüz tasarımı Claude'un tasarım tuvalinde hazırlandı (https://claude.ai/artifact/28uJ6JbG1uHEjdstEzoB2f). Bu bağlantıyı yalnızca kullanıcı açabilir. Sen bu klasördeki dosyalardan çalışırsın.
- Paket içeriği:

| Yol | Ne |
| --- | --- |
| `docs/design/ekranlar/*.dc.html` | 13 ekran + 5 karakter/sahne bileşeni. Tasarımın kesin ölçüleri |
| `docs/design/tokens.css` | Renk, yazı, boşluk, köşe, gölge ve hareket token'ları |
| `docs/design/varliklar/karakterler/` | `koyun.svg`, `tavuk.svg`, `dana.svg`, `bilge.svg`. Ruh hâli ve pozlar id'li gruplarda |
| `docs/design/varliklar/sahneler/` | Çiftlik, ana sayfa, meydan ve gece arka planları; madalyon, ağaç, değer kartı, kişiler, paket, sepet |
| `docs/design/varliklar/ikonlar/` | 24 ikon. 24 px viewBox, `currentColor`, 2 px çizgi, yuvarlak uç |

## 1. Paketi okuma kuralları

- `ekranlar/*.dc.html` dosyaları **referanstır**. Onları uygulamaya kopyalama ve build'e dahil etme; React bileşenlerine çevir.
- Bu dosyalardaki özel etiketler şunlardır:
  - `<x-dc>`: sarmalayıcı.
  - `<helmet>`: font ve sayfa stili.
  - `<dc-import name="Koyun" size="152" mood="neutral" dirty="true">`: ilgili bileşenin o prop'larla kullanımı.
  - `{{ad}}`: veri bağlama. `<sc-for>` döngü, `<sc-if>` koşul.
- Inline style'lardaki px değerleri 390×844 çerçevedeki kesin ölçülerdir. Konumlar sabit örnek değildir: düzeni flex/grid ile kur, ölçüleri koru.
- Ekran eşlemesi:

| Tasarım dosyası | Uygulamadaki karşılığı |
| --- | --- |
| `Main.dc.html` | `MenuScene` (Ana sayfa) |
| `Ciftlik.dc.html` | `FarmScene` |
| `HayvanKarti.dc.html` | `FarmScene` içinde açılan `AnimalSheet` |
| `Gorevler.dc.html` | `QuestsScene` (yeni) |
| `Album.dc.html` | `AlbumScene` (yeni) |
| `Meydan1Niyet` … `Meydan5Paylasim` | `EventScene` adımları 1–5 |
| `Sonuc.dc.html` | `ResultsScene` |
| `EbeveynKapisi.dc.html` | `ParentGate` diyaloğu |
| `StilKilavuzu.dc.html` | `#/styleguide` |
| `Bilge`, `Koyun`, `Tavuk`, `Dana`, `MeydanArka` | Karakter ve sahne bileşenleri |

## 2. Faz 2 — Tasarım sistemi

### 2.1 Token'lar
- `docs/design/tokens.css` dosyasını değiştirmeden `src/design/tokens.css` olarak al ve `app.css`'te ilk sırada içe aktar.
- Bileşenlerde hex yazma; yalnızca `var(--…)` kullan. İstisna: SVG illüstrasyonlarının kendi renkleri.
- Token çiftleri için WCAG kontrast birim testi yaz: metin 4.5:1, UI 3:1. `tokens.css` yorumlarındaki oranları doğrula.

### 2.2 Fontlar
- `@fontsource/baloo-2` (600, 700, 800) ve `@fontsource/andika` (400, 700).
- `@fontsource/baloo-bhaijaan-2` (600, 700) yalnızca dil Arapça iken lazy yüklensin.
- `@fontsource/amiri` (400) yalnızca 4. adımda lazy yüklensin.
- Andika, OFL lisansında "Reserved Font Name" taşır. Fontsource dosyalarını değiştirmeden kullan; kendi alt kümeni üretip aynı adla dağıtma.
- `font-display: swap` kullan. İ ı Ğ ğ Ş ş Ç ç Ö ö Ü ü karakterleri için görsel test ekle.

### 2.3 Varlıklar ve karakterler
- `docs/design/varliklar/` içeriğini `src/assets/` altına taşı ve hepsini `src/assets/registry.ts` üzerinden çağır. Bir çizer final görselleri kod değiştirmeden takabilmeli.
- Karakterler React SVG bileşeni olacak:
  - `<Koyun size mood="neutral|happy|sleepy" dirty />`
  - `<Tavuk size mood />`
  - `<Dana size mood dirty />`
  - `<Bilge size pose="stand|wave" mood="neutral|happy" />`
- SVG'deki id'li gruplar prop'larla görünür olur: `eyes-neutral`, `eyes-happy`, `eyes-sleepy`, `mud`, `mouth-calm`, `mouth-happy`, `wing-folded`, `wing-wave`. Aynı sayfada birden çok örnek olacağı için id'leri bileşende `data-part`'a çevir.
- Karakterler `aria-hidden` olur. Erişilebilir ad üst kapsayıcıda verilir, ör. "Koyun, temizlik bekliyor".
- Bekleme animasyonları:
  - Göz kırpma: göz grubu `scaleY 1 → 0.1 → 1`, 120 ms, 3–6 sn'de bir, tohumlu RNG ile.
  - Kulak/kuyruk: ±3°, 2,4 sn salınım.
  - Nefes: gövde `scale 1 → 1.015`, 3 sn.
  - `prefers-reduced-motion` açıkken bekleme animasyonu yok.
- İkonlar: `varliklar/ikonlar/*.svg` → `src/ui/icons/` altında React bileşenleri. Lucide yalnızca bu sette olmayan genel ikonlar için; aynı 2 px çizgi ve yuvarlak uçla.

### 2.4 Bileşenler (`src/ui`)

| Bileşen | Ölçü ve durumlar |
| --- | --- |
| `Button` primary | 64 px yükseklik, köşe 22, `--grass-700` zemin, krem Baloo 2 700 22–24 px, `--lip-primary`. Basılı: 4 px iner, dudak 2 px. Kapalı: `--parchment-400` zemin, `--ink-600` metin, dudak yok. Odak: `--focus-ring` + 3 px boşluk |
| `Button` secondary | Krem zemin, 2–3 px `--grass-700` kenar ve metin, dudak `--grass-200` |
| `IconButton` | 48 px daire. Varyantlar: açık zeminde krem + `--lip-soft`, bilgi `--sky-100`/`--sky-700`, gece `rgba(255,249,238,.14)` + krem. İkon düğmesinde `aria-label` zorunlu |
| `HudChip` | 44 px hap, 32 px ikon dairesi, değer Baloo 2 800 20 px, `role="img"` + `aria-label` ("Başak: 35") |
| `Chip` | 28–34 px. Tonlar: başarı (`--grass-200`/`--grass-700`), dikkat (`--wheat-200`/`--wheat-800`), bilgi (`--sky-100`/`--sky-700`). Kırmızı ton yok |
| `ToolButton` | 76×68, köşe 20, ikon 30 + etiket 15 px kalın. Tonlar: yem `--wheat-100`/`--wheat-700`, su `--sky-100`/`--sky-700`, temizlik `--grass-200`/`--grass-700`, sevgi `--rose-100`/`--rose-700`. Seçili: `--wheat-500` zemin, mürekkep, `--lip-wheat`, 5 px yukarı, `aria-pressed="true"` |
| `ToolDock` | 358×84, köşe 28, krem, `role="toolbar"`, ok tuşlarıyla gezilen roving tabindex |
| `NeedBubble` | 52×52, köşe 18, beyaz, alt kuyruk. İpucu durumunda `--ring-hint` + salınım |
| `GuideBubble` | 64 px Bilge avatarı + köşe 22 balon, 17 px kalın metin, en fazla 2 satır, 40 px dinle düğmesi |
| `BottomSheet` | Üst köşeler 32, 44×5 tutamaç, 48 px kapat, aşağı sürükleyerek ve Esc ile kapanır, odak tuzağı, %52 mürekkep örtü |
| `Stepper` | 5 parça (14×10; etkin 28×10 `--wheat-500`; biten `--grass-500`; bekleyen `--parchment-400`) + "n / 5". Gece varyantı da var |
| `NeedRing` | 64 px, 7 px iz `--parchment-300`, ihtiyaca göre renkli yay, ortada 26 px ikon. Eşik altında "!" rozeti. Sayı ve yüzde yok |
| `QuestCard` | 92 px, köşe 24, 2 px `--parchment-200` kenar. Tamam varyantı `--grass-100`/`--grass-200` |
| `HoldButton` | 156 px halka (10 px), içte 120 px daire. 3 sn dolar, bırakınca 300 ms geri sarar. Klavyede Space/Enter basılı tutulur |
| `ParentGate` + `Keypad` | Diyalog, 3×4 tuş (56 px), fiziksel klavye desteği |
| `BottomNav` | 4 öğe, etkin öğede 60×32 `--grass-200` hap, `aria-current="page"` |

### 2.5 Stil kılavuzu
- `#/styleguide`, `StilKilavuzu.dc.html`'i ve tüm bileşen durumlarını gösterir.
- TR/EN/AR geçişi ve RTL önizlemesi bulunur.

### Faz 2 kabul ölçütleri
- Stil kılavuzunun ekran görüntüsü tasarımla eşleşir.
- axe'te ciddi veya kritik ihlal yok.
- Tüm bileşenler klavyeyle kullanılabilir.
- Kontrast testleri geçer.
- `tokens.css` ve SVG varlıkları dışında hex yok.
- Lint, typecheck, test ve build yeşil. Sonra dur.

## 3. Faz 3 — Ekranlar

Uygulama sırası: Çiftlik + Hayvan kartı → Ana sayfa → Görevler → Albüm → Meydan 1–5 → Sonuç → Ebeveyn kapısı. 2–3 ekranda bir commit at.

### 3.1 Ana sayfa (`Main.dc.html`)
- Sahne arka planı, sekiz köşeli yıldız madalyonu ve logo ("Bereket" / "Çiftliği").
- Bilge el sallar; konuşma balonu `guide.welcome`. Önde küçük bir koyun ve tavuk.
- Üst köşeler:
  - Ses aç/kapat (`aria-pressed`).
  - "Büyükler için ayarlar": ebeveyn kapısını açar.
- Alt panel:
  - "Kim oynuyor?"
  - Profil avatarları: Kuzu, Civciv, Buzağı ve Ekle. `MAX_PROFILES` 4, gerçek isim yok. Seçilende altın halka ve onay rozeti.
  - "Oyuna başla".

### 3.2 Çiftlik (`Ciftlik.dc.html`)
- **HUD:** Gün + gün dilimi (Sabah/Öğle/Akşam), Başak, Yıldız. Eski 💎 ve 💧 kaldırılır.
- **Sahne:** Konumlar referanstır (Koyun 152 px, Dana 170 px, Tavuk 104 px). Hayvan sayısı artınca derinliğe göre sıralanan bir dizilim kur; öndeki hayvan arkadakinin üstünde çizilir.
- **İhtiyaç balonu:** Kural motorunun izin verdiği ilk eylemi gösterir. `AUDIT.md` ek borç 1'i burada düzelt: balon, kuralın reddedeceği eylemi asla önermez. Rehberin önerdiği hayvanın balonunda L0 ipucu (altın halka + salınım).
- **Etkileşim:**
  - Araç seçiliyken hayvana dokunmak aracı uygular.
  - Araç seçili değilken, isim etiketine dokununca ya da 500 ms basılı tutunca Hayvan kartı açılır.
  - Araç hayvana Pointer Events ile sürüklenebilir; klavyede araç seç → hayvan seç → Enter.
- **İşlem sırasında:** Hayvanın üstünde 3 sn'lik halka, sonra 4 sn dinlenme halkası. Sayı gösterilmez. "İşlem sürüyor: 3 sn" gibi metinler yalnızca `aria-live="polite"` ile ekran okuyucuya gider.
- **Başarı:** Hayvan zıplar ve araca göre 8–12 parçacık çıkar (başak, damla, köpük, kalp). "+10" çipi 600 ms'de HUD'daki Başak'a uçar.
- **Rehber balonu:** İpucu motorundan gelir, dinle düğmesi var. Tasarımdaki örnek: "Koyunun yünü kirli. Temizleyelim mi?"
- **Araç rafı:** Yem, Su, Temizlik, Sevgi. Sevgi yeni araçtır ve `bond` değerini artırır.
- **Meydan hazır olduğunda:** Alt gezinmede Meydan sekmesine altın nokta gelir ve Bilge "{{name}} Meydan'a hazır!" der.

### 3.3 Hayvan kartı (`HayvanKarti.dc.html`)
- Büyük hayvan görseli ve ad.
- Durum rozeti:
  - "Bakım bekliyor" (dikkat).
  - "Kurbana uygun" (başarı).
  - Tavukta "Bakımı sürer" (bilgi).
- 4 halka: Tokluk, Su, Temizlik, Sevgi. **"Açlık" etiketi "Tokluk" oldu**, çünkü değer yem verildikçe artıyor.
- "Bağımız": 5 kalp.
- "Sıradaki adım" kartı ve birincil eylem (Temizle / Yem ver / Su ver / Sev).
- Alt not "Bakımı tamamlanınca Meydan'a hazır olur." yalnızca kurbanlık türlerde görünür.

### 3.4 Görevler (`Gorevler.dc.html`)
- Başlık ve alt metin.
- "Günün bonusu": +20 Başak, +1 Yıldız, 3 parçalı ilerleme ve "1 / 3 tamam".
- 3 görev kartı. Tamamlananlar yeşil, aktiflerde "Göster" düğmesi. "Göster" akıllı ipucudur: Çiftlik'e geçer, ilgili hayvanı vurgular ve L1 ipucu verir.
- Bilge'nin ipucu kartı en zayıf beceriye göre seçilir. Örnek: "Önce yem, sonra su, en son temizlik."

### 3.5 Albüm (`Album.dc.html`)
- Bereket Ağacı kartı: seviye, ilerleme ve "n yaprak daha".
- Açık Değer Kartları tam satır olarak listelenir.
- Kilitli kartlar 4'lü ızgarada; adları gizli, kilit ikonlu.
- Alt not.

### 3.6 Meydan 1 — Niyet
- Meydan arka planı ve ayakta Bilge.
- Metin kartı ve `HoldButton` ("Niyet ettim").
- "Hazır olunca 3 saniye basılı tut."

### 3.7 Meydan 2 — Kurbanlık kontrolü
- Radyo grubu olarak 3 kart.
- Kart açılırken büyüteç 600 ms boyunca hayvanın üstünde gezinir, ardından rozet belirir.
- Rozetler:
  - Koyun: "Kurban olur" (başarı).
  - Tavuk: "Kurban olmaz" (bilgi) + "Tavuklar kurban edilmez. Bakımı sürer." **Asla kırmızı kullanma.**
  - Dana: "Henüz uygun değil" (dikkat) + "Bakım seviyesi düşük".
- "Seçimi onayla".

### 3.8 Meydan 3 — Tekbir ve merhamet
- Mevcut 3 soru şimdilik sırayla sorulur. Leitner ve BKT Faz 4'te gelir.
- Seçenekler 68 px.
- Doğru cevap: yeşil + kalp parçacıkları + bilgi cümlesi.
- Yanlış cevap: hafif sallanma (azaltılmış harekette yok), "Birlikte düşünelim" ve doğru cevabın vurgusu.
- Ardından "sakinleştir" mini oyunu: okşa, su ver, gölgeye al. Üç dokunuş, her birinde hayvan tepki verir, aynı kart diliyle.

### 3.9 Meydan 4 — Sembolik an
- Gece paleti ve sekiz köşeli yıldız deseni.
- ﷽ Amiri ile gösterilir; tekbir, ekranın eski varyantıyla gelir.
- Arapça metin ve Türkçe anlam için iki yer tutucu vardır. Bunlar yalnızca geliştirme ve `?debug=1` modunda görünür; üretimde gizlidir. Kaynak gelene kadar `needsReview: true`.
- "Bu işi ehli yapar." rozeti, dinle düğmesi ve `--wheat-500` zeminli "Paylaşım adımına geç".
- Hayvan, bıçak, kan ya da korku öğesi yok. Geçiş 600 ms karartma; parçacık yok.

### 3.10 Meydan 5 — Paylaşım (tasarımdaki etkileşimli prototip birebir)
- **Durum makinesi:** paket seç (`aria-pressed`) → sepete dokun → yerleşir.
  - Dolu sepete dokunulursa uyarı verilir.
  - Hiç paket seçilmeden sepete dokunulursa yönlendirme yapılır.
  - "Baştan al" düğmesi var.
  - "Tamamla" yalnızca üç sepet eşitken açılır ve Sonuç'a gider.
- **Bilge mesajları:** `event.share.*` anahtarları (bkz. bölüm 4).
- **Paket sayısı:** Zorluğa göre 3, 6, 9 ya da 12 paket. Sepet kapasitesi = paket sayısı / 3. Ödül kuralı değişmez.
- **Sürükle-bırak:** Pointer Events ile ek seçenek olarak çalışır. Klavyede Tab ile paket, Enter ile seç, Tab ile sepet, Enter ile bırak.
- **Sepet etiketleri:** "Fakir" etiketi içerik ekibi karar verene kadar aynen kalır ("İhtiyaç sahibi" önerisi beklemede).
- **Sepet kartları:** Üstte kişi illüstrasyonları: ihtiyaç sahibi aile, komşu, nine ve torun.

### 3.11 Sonuç (`Sonuc.dc.html`)
- "Maşallah!" ve "Etkinlik tamamlandı."
- Ödül çipleri; değerler kuraldan gelir.
- Değer Kartı -2° eğik ve 500 ms'de çevrilerek açılır.
- El sallayan Bilge.
- Bereket Ağacı ilerlemesi.
- "Ebeveyn için" kartı.
- İki düğme: "Albüme bak" ve "Çiftliğe dön".

### 3.12 Ebeveyn kapısı (`EbeveynKapisi.dc.html`)
- Soru her açılışta rastgele: iki basamaklı × tek basamaklı, sayılar seçili dilde yazıyla.
- Yazıya çevirme her dil için bir fonksiyondur. TR örneği: 17 → "on yedi".
- Sayı tuş takımı ve fiziksel klavye.
- 3 yanlıştan sonra 60 sn kilit ve geri sayım.
- Doğru cevap Ebeveyn Paneli'ni açar.

### 3.13 Genel kurallar
- **Tablet ve masaüstü:** Bu turda oyun alanı en fazla 430 px'tir ve ortalanır. Dış alan üstte `--sky-200`, altta `--grass-field` ile dolar. Ayrı tablet düzeni sonraki tura kalır.
- **Kenar boşlukları:** `env(safe-area-inset-*)` uygulanır.
- **Arapça:** HUD sırası, araç rafı, balon kuyrukları ve ok yönleri aynalanır. İllüstrasyonlar aynalanmaz.
- **Sayılar:** Çocuğa hiçbir ekranda sayı ya da yüzde çubuğu gösterilmez. Sayılar yalnızca ebeveyn panelinde.

## 4. Yeni ve değişen metinler

Hepsini `tr.ts`'e ekle; `en.ts` ve `ar.ts`'te anahtarları oluştur. Arapça çeviriler `needsReview` listesine girer.

| Anahtar | TR |
| --- | --- |
| `guide.welcome` | Hoş geldin! Hayvanlar seni bekliyor. |
| `profile.title` / `.lamb` / `.chick` / `.calf` / `.add` | Kim oynuyor? / Kuzu / Civciv / Buzağı / Ekle |
| `menu.sound.off` / `menu.sound.on` / `menu.parents` | Sesi kapat / Sesi aç / Büyükler için ayarlar |
| `hud.time.morning` / `.noon` / `.evening` | Sabah / Öğle / Akşam |
| `stat.satiety` (eski Açlık) / `stat.clean` / `stat.love` | Tokluk / Temizlik / Sevgi |
| `tool.love` | Sevgi |
| `care.needsCare` / `care.ongoing` | Bakım bekliyor / Bakımı sürer |
| `care.nextStep` / `care.bond` | Sıradaki adım / Bağımız |
| `care.readyHint` | Bakımı tamamlanınca Meydan'a hazır olur. |
| `care.nextClean` | Yem ve su tamam. Şimdi temizlik zamanı. |
| `care.action.feed` / `.water` / `.clean` / `.love` | Yem ver / Su ver / Temizle / Sev |
| `guide.hint.feed` / `.water` / `.clean` / `.love` | {{name}} acıkmış. Yem verelim mi? / {{name}} susamış. Su verelim mi? / {{name}} temizlik istiyor. Temizleyelim mi? / {{name}} biraz sevgi istiyor. |
| `guide.hint.clean_sheep` | Koyunun yünü kirli. Temizleyelim mi? |
| `guide.eventReady` | {{name}} Meydan'a hazır! |
| `guide.tip.order` | Önce yem, sonra su, en son temizlik. |
| `task.subtitle` / `task.bonusTitle` / `task.progress` | Üçünü bitir, Bilge'den yıldız kazan! / Günün bonusu / {{done}} / {{total}} tamam |
| `task.done` / `task.show` | Tamamlandı / Göster |
| `album.title` / `album.subtitle` | Albüm / Öğrendiğin değerler burada. |
| `album.level` / `album.leavesLeft` / `album.cards` | Seviye {{n}} / {{count}} yaprak daha / Değer Kartları |
| `album.locked` / `album.unlockHint` | Kilitli kart / Yeni kartlar Meydan'da ve görevlerde açılır. |
| `valueCard.sharing.title` / `valueCard.mercy.title` | Paylaşma / Merhamet |
| `event.exit` / `event.listen` / `event.holdHint` | Etkinlikten çık / Dinle / Hazır olunca 3 saniye basılı tut. |
| `event.question` / `event.calmNext` / `event.ehil` | Soru {{n}} / {{total}} / Sıradaki: hayvanı sakinleştir / Bu işi ehli yapar. |
| `event.share.intro` | Her sepete eşit pay! Paketi seç, sonra sepete dokun. |
| `event.share.tapBasket` / `.pickFirst` | Şimdi bir sepete dokun. / Önce masadan bir paket seç. |
| `event.share.basketFull` / `.next` / `.done` | Bu sepet doldu. Başka bir sepete bırak. / Güzel! Sıradaki paketi seç. / Harika! Her sepete eşit pay düştü. |
| `event.share.reset` / `.dragHint` | Baştan al / Sürükleyerek de bırakabilirsin. |
| `results.newCard` / `results.treeGrew` / `results.album` | Yeni Değer Kartı / Bereket Ağacı büyüdü! / Albüme bak |
| `results.parentLabel` / `results.talkAtHome` | Ebeveyn için / Evde konuşun: Bugün kiminle neyi paylaştın? |
| `parent.title` / `parent.body` / `parent.answer` | Bu bölüm büyükler için / Devam etmek için soruyu yanıtlayın. / Cevap |
| `parent.question` | {{a}} çarpı {{b}} kaç eder? |
| `parent.delete` / `parent.ok` | Sil / Tamam |
| `parent.note` | Üç yanlış denemeden sonra 60 saniye beklenir. Soru her açılışta değişir. |

Mevcut dini metinler ve quiz içeriği değişmez.

## 5. Hareket ve ses

| An | Davranış |
| --- | --- |
| Sheet | Açılış 280 ms `--ease-out`, kapanış 200 ms |
| Araç seçimi | 150 ms yay, 5 px yükselme |
| İhtiyaç balonu | 2 px, 1,6 sn salınım. L0 ipucunda altın halka 1,2 sn nabız |
| Bakım | 3 sn halka, bitişte 300 ms ezilip esneyerek zıplama ve parçacıklar |
| Başak kazanımı | 600 ms eğri yolla HUD'a uçuş, sayaç 300 ms'de sayar |
| Basılı tutma | 3 sn doğrusal dolum, bırakınca 300 ms geri sarma, bitişte 120 ms titreşim (destek varsa) |
| Kart ve ağaç | Değer Kartı 500 ms'de çevrilir, Bereket Ağacı 800 ms'de büyür |
| Sembolik an | 600 ms karartma, parçacık yok, yumuşak ses |
| Azaltılmış hareket | Yalnızca opaklık geçişleri. Parçacık ve salınım yok |
| Ses | Dokunma, doğru, başarı ve ortam sesleri manifestten gelir. Yanlış için sert ses yok. Faz 2'de Web Audio ile yer tutucu |

## 6. Faz 3 kabul ölçütleri

- **Görsel:** Her ekran 390×844'te tasarımla ±4 px içinde. Playwright ekran görüntüsü testleri `tests/visual/` altında; referans görüntüler kullanıcı onayından sonra kaydedilir.
- **Erişim:** Tüm akış dokunarak ve yalnızca klavyeyle tamamlanır. axe'te ciddi veya kritik ihlal yok. Sheet ve diyaloglarda odak tuzağı var, odak sırası mantıklı.
- **Ölçüler:** Çocuk metni ≥ 16 px, talimat ≥ 17 px. Dokunma alanı ≥ 48 px, ana eylemde ≥ 64 px.
- **Yasaklar:** Çocuğa sayı ya da yüzde yok. `alert`, `confirm`, `prompt` yok. Arayüzde emoji yok; yalnızca SVG.
- **İçerik:** `needsReview` yer tutucuları üretim build'inde görünmez. TR metinler eksiksiz, AR düzeni doğru aynalanmış.
- **Teslim:** Lint, typecheck, test ve build yeşil. Kısa rapor ve ekran görüntüleriyle dur.

## 7. Çalışma şekli

- Tasarımı kendi başına değiştirme. Bir şey uygulanamıyorsa (ör. performans), seçenekleri yaz ve sor.
- Yeni bağımlılık gerekirse `AGENTS.md`'deki onaylı listeye bak; listede yoksa sor.
- Her fazın sonunda dur ve "devam" bekle.
