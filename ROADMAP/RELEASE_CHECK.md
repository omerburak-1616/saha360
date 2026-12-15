# Saha360 yayın kontrol tutanağı

**Tarih:** 15 Aralık 2026  
**Faz:** 10  
**Yayın:** Yapılmadı. Vercel adresi yok.

Bu tutanak yalnız bu oturumda çalıştırılan kontrollerin sonucudur. Canlı veritabanı turu, bu makinede `.env` olmadığı için çalıştırılmadı.

## Geçen kontroller

### Üretim derlemesi

Komut: `npm run build` (`tsc -b` ardından Vite derlemesi).  
Sonuç: başarılı, yaklaşık 333 ms. Vite 8.4.4.

Çıktı:

- `dist/index.html` ilk betik olarak yalnız `assets/index-9bQfd8Dt.js` yükler.
- Grafik kodu ayrı dosyadadır: `assets/ChartsPage-DguwOZLQ.js` (430 kB, gzip 122 kB).
- Ana paket `assets/index-9bQfd8Dt.js` (700 kB, gzip 188 kB). Vite, 500 kB üstü paket için uyarı yazdı. Yeni paket eklenmedi.

`index.html` içinde grafik dosyasına ön yükleme yoktur. Grafik parçası, özet sayfasındaki `React.lazy` ile istenir. Üretim önizlemesinde kabuğun grafik paketinden önce çizildiği bu oturumda görülemedi: uygulama açılmadan durdu.

### Gizli dosya

- `.env` ve `.env.local` diskte yok.
- `.gitignore` `.env` satırını yok sayıyor. `git ls-files` bu iki dosyayı izlemiyor.
- `git log --all` içinde `.env` yoluna ait kayıt yok.
- `service_role` ve `SUPABASE_SERVICE_ROLE` dizelerini ekleyen commit sayısı: 0.
- Kaynak dosyalarda `service_role` geçmiyor.
- `.env.example` yalnız `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` adlarını taşır; değerler boştur.

Hizmet rolü anahtarı bu depoya yazılmamalıdır. Vercel’e de yazılmaz.

## Görülen ekran

Komut: `npm run preview -- --host 127.0.0.1 --port 4173`  
Adres: `http://127.0.0.1:4173/giris`

Sayfa başlığı Saha360. Gövde boş, zemin rengi duruyor. Giriş formu, liste ve form çizilmedi. Ortam değişkeni olmadığı için Supabase istemcisi modül yüklenirken duruyor. 375 px, 768 px ve 1280 px turu bu yüzden yapılmadı. Taşma, örtüşen menü ve amber metin bu turda aranmadı.

## Yapılmayan canlı tur

Aşağıdakiler çalıştırılmadı. Geçti diye yazılmaz.

- Her tabloda RLS’nin açık olduğuna dair canlı SQL listesi. `isg_` tabloları dahil.
- İki şantiye arasında görev, rapor, malzeme, dosya ve İSG sızıntı turu.
- Şef ve çalışanın gelir-gider sorgusunda sıfır satır görmesi.
- Pasif hesabın giriş yapamaması.
- Yükleniyor, boş kayıt ve hata durumlarının giriş, şantiye, görev, talep, finans ve İSG listelerinde yeniden görülmesi.
- Konsolda tekrarlayan isteğin olup olmadığı.
- Herkese açık Storage kovasının canlı kontrolü.

Kaynak SQL’de şu tablolarda `enable row level security` satırı vardır: `profiles`, `sites`, `site_members`, `announcements`, `tasks`, `daily_reports`, `materials`, `material_requests`, `stock_movements`, `finance_entries`, `documents`, `isg_checklists`, `isg_checklist_items`, `isg_hazards`, `isg_incidents`, `isg_actions`. `site-files` kovası kaynakta `public = false` yazar. Bu, canlı veritabanının aynı durumda olduğunu göstermez.

Gelir-gider politikası kaynakta yalnız `is_admin()` ile seçer, ekler, günceller ve siler. İSG seçme politikası `is_admin()` veya `is_site_member(site_id)` ister. Uygulamada `signUp` çağrısı yoktur. Pasif profil kodu oturumu kapatıp “Hesabınız pasif.” yazar. Bunlar da canlı deneme değildir.

Listeler kodda 20 satır gösterir. Sonraki sayfayı anlamak için sorgu bir satır fazla ister. Canlı istek boyutu ölçülmedi.

## Yayın hazırlığı

Kullanıcı yayın istemedi. GitHub `main` dalı Vercel’e bağlanmadı.

İstenirse:

1. Vercel’de projeyi GitHub deposuna bağla. Dal: `main`. Çatı: Vite. Derleme: `npm run build`. Çıktı klasörü: `dist`.
2. Ortam değişkeni olarak yalnız `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` tanımla.
3. Hizmet rolü anahtarını Vercel’e ekleme.
4. Bu tutanaktaki canlı turlar geçmeden yayına basma.

## Kalan iş

`.env` içine Supabase adresi ve anon anahtar yazıldıktan sonra RLS listesi, çapraz şantiye, finans, pasif hesap ve üç genişlik turu tekrarlanır. Sonuçlar bu dosyaya işlenir. Altı kontrolün hepsi geçmeden faz kapanmaz.
