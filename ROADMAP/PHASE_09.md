# Faz 9: İş sağlığı ve güvenliği takip kayıtları

**Durum:** Kod hazır, onay bekliyor

## 1. Faz numarası ve adı

Faz 9 — İş sağlığı ve güvenliği (İSG) takip kayıtları.

## 2. Amaç

Şantiyedeki kontrol listesi, tehlike bildirimi, iş kazası, ramak kala olayı ve bunlara bağlı düzeltici işin üç rolün yetkisiyle kaydedilip izlenmesi.

## 3. Kapsam

Kontrol listesi ve maddeleri, tehlike bildirimi, kaza ve ramak kala kaydı, düzeltici iş, durum takibi. Kayıt ve takip desteğidir. Resmî İSG denetimi, yasal uygunluk beyanı, mevzuat danışmanlığı, tıbbi rapor ve SGK bildirimi yoktur. Düzey alanı (düşük, orta, yüksek) yalnızca izleme etiketidir; yasal risk değerlendirmesi değildir.

## 4. Ön koşullar

Faz 8 onaylı. Faz 5’teki şantiye ve `site_members` üyeliği duruyor. En az bir şantiye, bir şef ve bir çalışan vardır.

Veri bağımlılığı Faz 5 ve rollerdedir (Faz 4). Malzeme, stok ve gelire bağlı değildir. Faz 6’daki `tasks` tablosu kullanılmaz; düzeltici iş ayrı kayıttır. Tek sıra bozulmasın diye Faz 8 kapanmadan açılmaz.

## 5. Kullanılacak teknolojiler

Faz 2 bileşenleri, `@supabase/supabase-js` 2.120.0, PostgreSQL RLS. Yeni paket yok. Realtime ve Edge Functions yok.

## 6. Yapılacak görevler

- [ ] Admin ve şef, yetkili olduğu şantiye için kontrol listesi oluşturur: başlık ve maddeler.
- [ ] Şef ve çalışan, üye olduğu listenin maddesini tamamlandı işaretler.
- [ ] Çalışan liste başlığını, madde metnini ve şantiyeyi değiştiremez. Listeyi silemez.
- [ ] Üye tehlike bildirir: başlık, açıklama, yer, düzey (`dusuk`, `orta`, `yuksek`).
- [ ] Tehlike ve olay durumu: `acik`, `inceleniyor`, `kapatildi`. Durumu admin ve şef günceller.
- [ ] Üye kaza veya ramak kala bildirir: tür, başlık, açıklama, olay tarihi. Şef ve admin de kayıt açar.
- [ ] Admin ve şef, bir tehlike veya olay için düzeltici iş açar ve o şantiyenin üyesine atar.
- [ ] Atanan kişi yalnız kendi işinin durumunu günceller: `bekliyor`, `devam`, `tamamlandi`.
- [ ] Dört liste durumla süzülür. Sayfa boyutu 20’dir.
- [ ] Admin bütün şantiyeleri okur. Şef ve çalışan yalnız üye olduğu şantiyeyi görür.

## 7. Oluşturulacak dosyalar

`src/features/isg/ChecklistList.tsx`, `ChecklistForm.tsx`, `HazardList.tsx`, `HazardForm.tsx`, `IncidentList.tsx`, `IncidentForm.tsx`, `ActionList.tsx`, `ActionForm.tsx`, `src/features/isg/api.ts`, `supabase/isg.sql`.

## 8. Düzenlenecek dosyalar

`src/app/router.tsx`, üç rolün menüsü. Menü etiketi: İş Güvenliği. Faz 3 ve Faz 6 dosyaları değiştirilmez.

## 9. Veritabanı işlemleri

Yeni tablolar `supabase/isg.sql` içindedir. Her birinde `id`, `created_at`, `site_id`. RLS bu dosyada açılır; politikasız tablo bırakılmaz.

- `isg_checklists`: `title`, `status` (`acik`, `tamamlandi`), `created_by`.
- `isg_checklist_items`: `checklist_id`, `label`, `is_done`, `done_by`, `sort_order`.
- `isg_hazards`: `title`, `description`, `place`, `level`, `status`, `reported_by`.
- `isg_incidents`: `kind` (`kaza`, `ramak_kala`), `title`, `description`, `happened_on`, `status`, `reported_by`.
- `isg_actions`: `hazard_id` veya `incident_id` (tam biri dolu), `title`, `assignee_id`, `status`, `due_date`, `created_by`.

Yazılan metin boş olamaz. Olay tarihi gelecek olamaz. Atanan kişi o şantiyenin üyesidir.

## 10. Güvenlik gereksinimleri

Arayüzde menü gizlemek yetki sayılmaz. Politika `site_members` ile sınırlar. Admin tüm satırları okur ve yazar.

Şef yalnız kendi şantiyesinde liste, bildirim ve düzeltici iş açar; durum günceller. Çalışan kendi şantiyesinde bildirim açar ve liste maddesini tamamlar. Başkasının bildirim durumunu değiştiremez. Düzeltici işte yalnız `assignee_id = auth.uid()` satırının `status` alanını günceller.

Kimlik elle değiştirilerek başka şantiye veya başka kişi yazılamaz. Hata metni “Bu işlem için yetkiniz yok.” veya “Kayıt bulunamadı.” olur. Tablo adı, SQL ve anahtar gösterilmez.

## 11. Performans gereksinimleri

Her liste sorgusu `site_id` taşır. Dört liste tek istekte birleştirilmez. Sayfa 20 satırdır. Seçim kutuları yalnız ilgili şantiyenin üyelerini çeker.

## 12. UX gereksinimleri

Boş listede “Bu şantiyede kayıt yok.” yazar. Kayıt düşünce kısa bildirim çıkar. Tarih `15.12.2026` biçimindedir. Ekranda “Bu ekran resmî denetim veya yasal uygunluk belgesi değildir.” cümlesi durur.

## 13. Front-end tasarım gereksinimleri

Mevcut palet ve Faz 2 bileşenleri kullanılır. Yeni renk açılmaz. Durum ve düzey rozetlerinde renk yanında metin vardır: Açık, İnceleniyor, Kapatıldı; Düşük, Orta, Yüksek; Bekliyor, Devam ediyor, Tamamlandı. Formlar tek sütun, telefon genişliğinde tam boy düğmedir.

## 14. Test ve kontrol listesi

- [ ] Şef kontrol listesi açar, çalışan maddeyi tamamlar.
- [ ] Çalışan liste başlığını değiştiremez.
- [ ] Çalışan tehlike bildirir. Şef durumu kapatıldı yapar.
- [ ] Çalışan başkasının bildirim durumunu değiştiremez.
- [ ] İkinci şantiyenin kaydı listede yoktur.
- [ ] Şef ramak kala kaydı açar ve düzeltici iş atar.
- [ ] Atanan çalışan yalnız durumu günceller.
- [ ] Admin diğer şantiyenin kayıtlarını okur.

## 15. Tamamlanma kriterleri

Sekiz test geçmiştir. Kullanıcı fazı onaylar. Onay metninde modülün denetim ve yasal uygunluk iddiası taşımadığı yazılır.

## 16. Faz sonunda elde edilecek sonuç

Kontrol listesi, tehlike, kaza, ramak kala ve düzeltici iş üç rolün yetkisiyle izlenir. Kayıtlar operasyon notudur.

## 17. Sonraki faza geçiş koşulları

Testler geçmiştir. Kullanıcı Faz 10’u başlatır.
