# Saha360 – Yol Haritası

**Proje:** Saha360 — Şantiyenizin Dijital Yönetim Merkezi  
**Öğrenci:** Ömer Burak Duru  
**Program:** Yapay Zekâ Operatörlüğü  
**Danışman:** Öğr. Gör. Celal DEMİR  
**Belge tarihi:** 15 Aralık 2026  
**Durum:** Planlama tamam, geliştirme başlamadı

## Kısa tanım

Saha360, şantiye bilgisi, personel, görev, günlük faaliyet, malzeme, stok, gelir-gider ve iş güvenliği kayıtlarını tek web uygulamasında toplayan responsive bir yönetim sistemidir. Üç rol vardır: Admin, Şantiye Şefi, Çalışan. Her rol yalnızca kendi yetkisindeki veriyi görür. Bu kural hem arayüzde hem PostgreSQL satır düzeyi güvenlikte uygulanır.

## Teknik hedef

Tarayıcıda çalışan, TypeScript ile yazılmış bir React uygulaması. Veri, kimlik ve dosyalar Supabase üzerindeki PostgreSQL 17 ve Storage ile tutulur. Üretim hedefi Vercel’dir. Sürümler ve gerekçeler: [TECH_STACK.md](TECH_STACK.md).

## Nasıl kullanılır

Geliştirme sohbetinde yalnızca sıradaki faz dosyası açılır. Bu dosya genel sırayı verir; görev listesini tekrarlamaz. Sürüm bakılacaksa `TECH_STACK.md` yeterlidir. İlgisiz faz dosyaları okunmaz.

## Faz sırası

| Faz | Dosya | Amaç | Bağımlılık | Durum |
|---|---|---|---|---|
| 1 | [PHASE_01.md](PHASE_01.md) | Vite projesi, klasör mimarisi, ortam değişkeni iskeleti | Yok | Başlanmadı |
| 2 | [PHASE_02.md](PHASE_02.md) | Tasarım sistemi, ortak bileşenler, üç rolün kabuğu, responsive düzen | Faz 1 | Başlanmadı |
| 3 | [PHASE_03.md](PHASE_03.md) | Supabase bağlantısı, PostgreSQL şeması, satır düzeyi güvenlik | Faz 2 | Başlanmadı |
| 4 | [PHASE_04.md](PHASE_04.md) | Giriş, oturum, rol yönlendirmesi, korumalı sayfalar | Faz 2, Faz 3 | Başlanmadı |
| 5 | [PHASE_05.md](PHASE_05.md) | Admin paneli, şantiye, personel hesapları, duyuru | Faz 4 | Başlanmadı |
| 6 | [PHASE_06.md](PHASE_06.md) | Görev takibi ve günlük faaliyet raporu | Faz 5 | Başlanmadı |
| 7 | [PHASE_07.md](PHASE_07.md) | Malzeme talebi ve stok | Faz 6 | Başlanmadı |
| 8 | [PHASE_08.md](PHASE_08.md) | Gelir-gider, grafikler, fotoğraf ve belge | Faz 6, Faz 7 | Başlanmadı |
| 9 | [PHASE_09.md](PHASE_09.md) | İSG kontrol listesi, tehlike, kaza, ramak kala, düzeltici iş | Faz 4, Faz 5; sıra olarak Faz 8 | Başlanmadı |
| 10 | [PHASE_10.md](PHASE_10.md) | Güvenlik kontrolü, test, yayın hazırlığı | Faz 1–9 | Başlanmadı |

```text
Faz 1 Kurulum
  → Faz 2 Arayüz kabuğu
  → Faz 3 Veritabanı ve RLS
  → Faz 4 Kimlik ve roller
  → Faz 5 Admin, şantiye, personel
  → Faz 6 Görev ve faaliyet
  → Faz 7 Malzeme ve stok
  → Faz 8 Finans, grafik, belge
  → Faz 9 İş güvenliği kayıtları
  → Faz 10 Güvenlik, test, yayın
```

Fazlar tek sıra halinde yürür. Faz 7, Faz 6’nın verisine bağlı değildir; yine de Faz 6 kapanmadan açılmaz. Faz 8 görev, stok ve finans kayıtlarını birlikte kullandığı için Faz 7’den sonra gelir. Faz 9 malzeme ve gelire bağlı değildir; şantiye, üyelik ve rol (Faz 4 ve Faz 5) yeter. Düzeltici iş, Faz 6’daki görev tablosuna yazılmaz. Tek sıra bozulmasın diye Faz 8 kapanınca açılır. Faz 10 önceki modüllerin yetkisini tarar; yeni özellik eklemez.

## Genel ilerleme

Tamamlanan faz: 0 / 10. Uygulama kodu yok. Uzak depoda şu an tanıtım belgeleri vardır; bu yol haritası henüz gönderilmemiştir.

## Tamamlanma kriterleri

Proje şu koşullar birlikte sağlandığında geliştirme planı açısından tamamdır:

- On fazın görevleri yapılmış ve ilgili faz dosyasında işaretlenmiştir.
- Her faz, kullanıcı onayıyla kapanmıştır.
- Admin, şantiye şefi ve çalışan hesaplarıyla yetki testleri geçmiştir.
- Gelir-gider kayıtlarını şef ve çalışan okuyamaz. Başka şantiyenin kaydı görünmez.
- `.env` Git’te yoktur.
- Üretim derlemesi alınır ve Vercel hazırlığı Faz 10’daki listeye göre doğrulanır.
- İSG ekranları kayıt ve takip içindir. Resmî denetim veya yasal uygunluk iddiası yoktur.
- Test edilmeyen iş, tamamlanmış diye yazılmaz.

## Çalışma düzeni

- Her faz ayrı bir sohbette yürütülür.
- Sohbetin girdisi, o fazın dosyasıdır.
- Bir fazın testleri başarısızken sonraki faz açılmaz.
- Faz kapanışı kullanıcı onayına bağlıdır.
- Kullanıcı istemeden başka modüle geçilmez.
- Raporlar Türkçe yazılır. Öğrenci başlangıç düzeyindedir; komutların ne işe yaradığı kısaca söylenir.
- Bu belge D aşaması değerlendirmesini uygulamaz. İleride her faz sonunda çalışan özellik, test sonucu ve onay beklenir.

## GitHub ve sürüm takibi

İnceleme (15 Aralık 2026):

- Git deposu var. Dal: `main`.
- Uzak depo: `https://github.com/omerburak543-arch/saha360.git` (`origin`).
- `main`, `origin/main` ile güncel.
- Kayıtlı commit’ler: `first commit`, `Add project article`.
- `package.json` ve `.gitignore` yok.
- `ROADMAP/` izlenmeyen dosyadır. GitHub’a yüklenmiş sayılmaz.
- Çalışma kopyasında makale `PROJE_MAKALESI (1).md` adındadır. Git, `PROJE_MAKALESI.md` dosyasını silinmiş gösterir. Bu adlandırma bu belgede değiştirilmez.

Commit ve push bu planlama görevinde yapılmaz. Sonraki fazlarda da ancak kullanıcı açıkça isterse yapılır. `origin` adresi değiştirilmez.

### Commit biçimi

Mevcut commit’ler kısa İngilizce başlık kullanır. Bundan sonra aynı biçim sürer:

```text
feat: add site list for admin
fix: hide finance rows from worker role
docs: mark phase 4 tasks after approval
```

Başlık 72 karakteri geçmez. Gövde gerekirse Türkçe olabilir ve nedeni anlatır. Bir commit tek amacı taşır.

### Hangi anda kayıt alınır

- Faz 1: ilk çalışan iskelet, `.gitignore` yerindeyken.
- Faz 3: şema SQL dosyası eklendikten sonra.
- Faz 4, 5, 6, 7, 8, 9: o fazın ekranı rol testinden geçince.
- Faz 10: güvenlik listesi kapanınca.

`.env`, hizmet anahtarı ve erişim belirteci commit edilmez. Paylaşılan örnek dosya `.env.example` olur; içinde gerçek değer bulunmaz.

### .gitignore planı

Faz 1’de depo köküne eklenir: `node_modules/`, `dist/`, `.env`, `.env.local`, `.env.*.local`, log dosyaları, işletim sistemi artık dosyaları. `.env.example` yok sayılmaz.

## Kapsam

Uygulama şunları yapar: giriş, rol, şantiye, personel hesabı, duyuru, görev, günlük faaliyet, malzeme talebi, stok, admin gelir-gideri, özet grafik, fotoğraf ve belge, iş güvenliği kontrol listesi, tehlike bildirimi, iş kazası ve ramak kala kaydı, düzeltici iş takibi.

Uygulama şunları yapmaz: herkese açık kendi kendine kayıt, bordro, resmî muhasebe, e-fatura, ihale, tedarikçi portalı, native mobil uygulama, çevrimdışı mod, çoklu dil, resmî İSG denetimi, yasal uygunluk beyanı, mevzuat danışmanlığı, tıbbi rapor ve SGK bildirimi. İSG modülü yalnızca kayıt ve takip desteğidir. Supabase Realtime ve Edge Functions kullanılmaz.

Hesap oluşturma Admin’e aittir. Şantiye şefi ve çalışan giriş yapar; açık kayıt sayfası yoktur. Auth kullanıcısı Supabase panelinden açılır. Uygulama profil, rol ve şantiye bağını tutar. Tarayıcıda hizmet anahtarı kullanılmaz.

## Dört uygulama ilkesi

Ayrıntı `.cursor/rules/` altındadır. Kısa hali:

1. **Güvenlik.** Arayüzde düğme gizlemek yetki sayılmaz. PostgreSQL RLS ve sunucu tarafı oturum kontrolü asıl sınırdır.
2. **Hız.** Sayfalı listeler, dar sorgular, gereksiz yeniden çizimi azaltan bileşenler.
3. **Kullanım.** Türkçe etiket, yükleniyor, boş kayıt ve anlaşılır hata.
4. **Görünüm.** Tek palet, tek yazı tipi ölçeği, masaüstü, tablet ve telefon.
