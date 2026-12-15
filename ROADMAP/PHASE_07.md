# Faz 7: Malzeme talebi ve stok

**Durum:** Kod hazır, veritabanı betiği ve onay bekliyor

## 1. Faz numarası ve adı

Faz 7 — Malzeme talebi ve stok.

## 2. Amaç

Çalışanın malzeme talep etmesi, şefin talebi onaylaması veya reddetmesi ve stok miktarının hareketle güncellenmesi.

## 3. Kapsam

Malzeme kartı, stok miktarı, talep, onay, stok giriş ve çıkış. Satın alma, tedarikçi ve fatura yoktur.

## 4. Ön koşullar

Faz 6 onaylı. Şantiye üyeliği çalışıyor. `materials`, `material_requests`, `stock_movements` tabloları RLS ile duruyor.

## 5. Kullanılacak teknolojiler

Faz 2 bileşenleri, Supabase JS 2.120.0, PostgreSQL 17.

## 6. Yapılacak görevler

- [ ] Şef malzeme kartı açar: ad, birim, başlangıç miktarı.
- [ ] Çalışan talep oluşturur: ad, miktar, birim, açıklama. Miktar sıfırdan büyük olur.
- [ ] Şef talebi onaylar veya reddeder.
- [ ] Onay, ilgili malzeme varsa stok çıkışı yazar ve miktarı düşer. Stok negatife inmez.
- [ ] Şef ayrıca stok girişi yazar. Giriş miktarı stoğa eklenir.
- [ ] Hareket listesi tarih sırasıyla görünür.
- [ ] Admin bütün şantiyeleri görür. Başka şantiye sızmaz.
- [ ] Listeler 20 satırla sayfalanır.

## 7. Oluşturulacak dosyalar

`src/features/materials/MaterialList.tsx`, `MaterialForm.tsx`, `RequestList.tsx`, `RequestForm.tsx`, `StockMovementList.tsx`, `api.ts`.

## 8. Düzenlenecek dosyalar

`src/app/router.tsx`, şef ve çalışan menüsü, gerekirse `supabase/schema.sql` içinde miktar kontrolü.

## 9. Veritabanı işlemleri

Talep onayı ve stok düşümü aynı işlemde olur. Kısmi başarıda stok tek başına değişmez. Miktar `numeric` ve `> 0` kısıtına uyar. Negatif stok `check` ile engellenir.

## 10. Güvenlik gereksinimleri

Çalışan onay durumunu kendisi değiştiremez. Stok hareketini çalışan yazamaz. Şef yalnız kendi şantiyesinin malzeme satırını günceller.

## 11. Performans gereksinimleri

Stok listesi malzeme satırını getirir. Hareketler ayrı sayfadadır ve malzeme listesine gömülmez.

## 12. UX gereksinimleri

Talep durumları: Beklemede, Onaylandı, Reddedildi. Yetersiz stokta “Stok yeterli değil.” denir ve miktar değişmez. Boş stokta “Malzeme kartı yok.” yazar.

## 13. Front-end tasarım gereksinimleri

Miktar ve birim aynı satırda hizalanır. Onay ve ret düğmeleri ayrıdır; ret tehlikeli renk (`#9f1239`) ve onay metni kullanır.

## 14. Test ve kontrol listesi

- [ ] Çalışan talep açar.
- [ ] Şef onayı stoktan düşer.
- [ ] Yetersiz stok reddedilir, miktar aynı kalır.
- [ ] Çalışan stok hareketi yazamaz.
- [ ] Başka şantiyenin malzemesi görünmez.
- [ ] Stok girişi miktarı artırır.

## 15. Tamamlanma kriterleri

Altı test geçmiştir. Negatif stok oluşmamıştır. Kullanıcı fazı onaylar.

## 16. Faz sonunda elde edilecek sonuç

Talep ve stok, şantiye sınırının içinde çalışır.

## 17. Sonraki faza geçiş koşulları

Testler geçmiştir. Kullanıcı Faz 8’i başlatır.
