# Faz 8: Gelir-gider, grafikler ve belgeler

**Durum:** Kod hazır, canlı onay bekliyor

## 1. Faz numarası ve adı

Faz 8 — Gelir-gider, grafikler ve belgeler.

## 2. Amaç

Admin’in şantiye gelir ve giderini izlemesi, özet grafiklerin görünmesi, fotoğraf ve PDF belgenin ilgili şantiyeye bağlanması.

## 3. Kapsam

Gelir-gider formu ve listesi, üç grafik, özel kovaya dosya yükleme. Muhasebe fişi, KDV hesabı ve e-fatura yoktur. Grafikler mevcut kayıtlardan üretilir; yeni analiz motoru kurulmaz.

## 4. Ön koşullar

Faz 6 ve Faz 7 onaylı. `finance_entries` yalnız admin RLS’ine sahiptir. `site-files` kovası özeldir.

## 5. Kullanılacak teknolojiler

Recharts 3.11.3, Supabase Storage, Faz 2 bileşenleri. Grafik sayfası `React.lazy` ile yüklenir.

## 6. Yapılacak görevler

- [ ] Admin gelir veya gider ekler: tür, tutar, kategori, tarih, şantiye, not.
- [ ] Liste şantiye ve tarih aralığıyla süzülür. Sayfa boyutu 20’dir.
- [ ] Tutar sıfırdan büyük olur. Para `1.250,00 TL` biçiminde görünür.
- [ ] Şef ve çalışan menüsünde Gelir-Gider yoktur. Doğrudan adres ve tablo sorgusu da veri döndürmez.
- [ ] Admin özetinde üç grafik: görev durum dağılımı, stoktaki malzeme miktarları, son 6 ay gelir-gider.
- [ ] Grafik verisi üç dar sorgudan gelir.
- [ ] JPEG, PNG, WebP veya PDF yüklenir. Üst sınır 5 MB. Diğer türler reddedilir.
- [ ] Dosya yolu `{site_id}/{uuid}` olur. İndirme imzalı ve süreli adrestir.
- [ ] Çalışan kendi şantiyesinin dosya adlarını görür. Başka şantiyenin dosyasını açamaz.

## 7. Oluşturulacak dosyalar

`src/features/finance/FinanceList.tsx`, `FinanceForm.tsx`, `src/features/dashboard/ChartsPage.tsx`, `src/features/files/FileList.tsx`, `FileUpload.tsx`, ilgili `api.ts`.

## 8. Düzenlenecek dosyalar

`src/app/router.tsx`, admin menüsü, `supabase/rls.sql` dosya politikası eksikse.

## 9. Veritabanı işlemleri

Yeni tablo yok. `finance_entries.amount > 0` kontrolü durur. `documents` satırı, Storage yüklemesi başarılı olduktan sonra yazılır. Yükleme başarısızsa belge satırı yazılmaz.

## 10. Güvenlik gereksinimleri

Finans politikası admin dışını reddeder. Kova herkese açık yapılmaz. İmzalı adres kısa sürelidir. Hata metni dosya yolu ve anahtar basmaz. MIME türü hem seçicide hem kayıt öncesi kontrol edilir.

## 11. Performans gereksinimleri

Recharts yalnız grafik sayfasında yüklenir. Grafik sorguları son 6 ay ve ilgili şantiye ile sınırlıdır. Önizleme için görsel uzun kenarı 1600 px üstünü indirmez; listede ad ve boyut yeterlidir.

## 12. UX gereksinimleri

Gelir yeşil rozet, gider kırmızı rozet; ikisinde de yazı vardır. Grafikte veri yoksa “Bu aralıkta kayıt yok.” gösterilir, boş eksen bırakılmaz. Yükleme sırasında yüzde veya kilitli düğme görünür.

## 13. Front-end tasarım gereksinimleri

Grafik renkleri mevcut palettedir: gelir `#3f6212`, gider `#9f1239`, nötr `#5c564c`. Yeni palet açılmaz. Telefon genişliğinde grafik yatay kayar, sayfa gövdesi taşmaz.

## 14. Test ve kontrol listesi

- [ ] Admin gelir ve gider ekler, toplamlar doğrudur.
- [ ] Şef finans tablosundan sıfır satır alır.
- [ ] Çalışan `/admin/finans` adresine giremez.
- [ ] Üç grafik ilgili veriyle çizilir.
- [ ] 5 MB üstü dosya reddedilir.
- [ ] PDF ve JPEG yüklenir, imzalı adresle açılır.
- [ ] Üye olunmayan şantiyenin dosyası açılmaz.

## 15. Tamamlanma kriterleri

Yedi test geçmiştir. Kullanıcı fazı onaylar.

## 16. Faz sonunda elde edilecek sonuç

Finans, özet grafik ve belgeli kayıt admin yetkisiyle çalışır. İş güvenliği kayıtları Faz 9’dadır. Yayın ve güvenlik taraması Faz 10’dadır.

## 17. Sonraki faza geçiş koşulları

Testler geçmiştir. Kullanıcı Faz 9’u başlatır.
