# Faz 5: Admin paneli, şantiye ve personel

**Durum:** Kod yazıldı, canlı doğrulama bekliyor

## 1. Faz numarası ve adı

Faz 5 — Admin paneli, şantiye ve personel.

## 2. Amaç

Admin’in şantiye açması, şef ve çalışan hesabı oluşturması, kişiyi şantiyeye bağlaması ve duyuru yazması.

## 3. Kapsam

Şantiye listesi ve formu, personel hesabı, şantiye üyeliği, duyuru, admin özet sayacı. Görev, malzeme ve finans formları sonraki fazlardadır.

## 4. Ön koşullar

Faz 4 onaylı. Admin deneme hesabı giriş yapabiliyor. `sites`, `profiles`, `site_members`, `announcements` RLS ile hazır.

## 5. Kullanılacak teknolojiler

React 19.3.1, Supabase Auth, `@supabase/supabase-js` 2.120.0, Faz 2 bileşenleri. Hizmet rolü anahtarı ve Edge Function kullanılmaz. Yeni Auth kullanıcısı Supabase panelinden açılır. Uygulama bu kullanıcının profilini, rolünü ve şantiye üyeliğini yönetir.

## 6. Yapılacak görevler

- [ ] Admin özeti: şantiye sayısı, aktif personel sayısı, açık duyuru sayısı.
- [ ] Şantiye ekle, düzenle, listele. Durum: planlı, devam, tamamlandı.
- [ ] Personel listesi: ad, rol, aktiflik, bağlı şantiye.
- [ ] Panelde açılmış kullanıcının `profiles` satırını role bağla. Pasif yapma alanı ekle.
- [ ] Şefi ve çalışanı `site_members` ile bir şantiyeye bağla. Aynı ikili ikinci kez eklenmez.
- [ ] Duyuru ekle ve listele. Şef kendi şantiyesine duyuru yazar. Çalışan yalnız okur.
- [ ] Şef ekranında yalnızca kendi şantiyesinin personeli ve duyurusu görünür.
- [ ] Listelerde 20’lik sayfalama kullan.

## 7. Oluşturulacak dosyalar

`src/features/sites/SiteList.tsx`, `SiteForm.tsx`, `src/features/personnel/PersonnelList.tsx`, `src/features/announcements/AnnouncementList.tsx`, `AnnouncementForm.tsx`, ilgili `api.ts` dosyaları.

## 8. Düzenlenecek dosyalar

`src/app/router.tsx`, admin ve şef kabuk menüleri, `src/types/database.ts`.

## 9. Veritabanı işlemleri

Yeni tablo yok. Yazmalar Faz 3 politikalarına uyar. Gerekirse üyelik tekilliği için benzersiz kısıt `schema.sql` içine eklenir.

## 10. Güvenlik gereksinimleri

Hizmet anahtarı kullanılmaz. Şef başka şantiyeye üye ekleyemez. Çalışan personel listesini ve hesap formunu açamaz. Pasif kullanıcı Faz 4 kuralıyla içeri giremez.

## 11. Performans gereksinimleri

Özet üç dar sayım sorgusudur. Personel listesi sayfalıdır. Şantiye değişince yalnız o şantiyenin üyeleri istenir.

## 12. UX gereksinimleri

Şantiye formu: ad, konum, durum, başlangıç, açıklama. Zorunlu alan ad ve durumdur. Boş listede “Henüz şantiye yok.” yazar. Silme yerine tamamlandı durumu kullanılır. Hesap silinmez; pasif yapılır.

## 13. Front-end tasarım gereksinimleri

Listeler `DataTable`, formlar `TextField` ve `Button` kullanır. Durum rozetleri metinlidir: Planlı, Devam ediyor, Tamamlandı.

## 14. Test ve kontrol listesi

- [ ] Admin şantiye ekler ve listede görür.
- [ ] Şef yalnızca bağlı şantiyeyi görür.
- [ ] Çalışan personel sayfasına giremez ve sorgu boş veya yetki hatasıdır.
- [ ] Duyuruyu çalışan okur, yazamaz.
- [ ] İkinci aynı üyelik kaydı veritabanınca reddedilir.

## 15. Tamamlanma kriterleri

Beş test geçmiştir. Auth kullanıcısının panelden açıldığı sınır raporda yazılır. Kullanıcı fazı onaylar.

## 16. Faz sonunda elde edilecek sonuç

Şantiyeler, roller ve duyurular gerçek veriyle çalışır. Görev ve malzeme henüz yoktur.

## 17. Sonraki faza geçiş koşulları

Üyelik ve rol testleri geçmiştir. Kullanıcı Faz 6’yı başlatır. Faz 7, Faz 6’ya bağlı değildir; yine de Faz 6 kapanmadan başlatılmaz. Sıra korunur.
