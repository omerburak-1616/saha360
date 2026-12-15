# Faz 6: Görev takibi ve günlük faaliyet

**Durum:** Kod hazır, rol denemesi ve onay bekliyor

## 1. Faz numarası ve adı

Faz 6 — Görev takibi ve günlük faaliyet.

## 2. Amaç

Şefin görev ataması, çalışanın görev durumunu güncellemesi ve şefin günlük faaliyet raporu yazması.

## 3. Kapsam

Görev listesi, atama, durum akışı, faaliyet formu ve listesi. Malzeme ve finans yoktur.

## 4. Ön koşullar

Faz 5 onaylı. En az bir şantiye, bir şef ve bir çalışan üyeliği vardır.

## 5. Kullanılacak teknolojiler

Faz 2 bileşenleri, Faz 3 `tasks` ve `daily_reports` tabloları, Supabase JS 2.120.0.

## 6. Yapılacak görevler

- [ ] Şef görev oluşturur: başlık, açıklama, son tarih, atanan çalışan.
- [ ] Atanan kişi yalnız o şantiyenin üyeleri arasından seçilir.
- [ ] Çalışan kendi görevlerini görür. Durumu bekliyor, devam ve tamamlandı arasında günceller.
- [ ] Çalışan başlık, atanan kişi ve şantiyeyi değiştiremez.
- [ ] Şef şantiyedeki bütün görevleri süzebilir: durum ve kişi.
- [ ] Şef günlük rapor yazar: tarih ve özet. Aynı şantiye ve tarih ikinci kez yazılırsa mevcut kayıt güncellenir.
- [ ] Admin bütün şantiyelerin görev ve raporlarını okur.
- [ ] Listeler 20 satırla sayfalanır.

## 7. Oluşturulacak dosyalar

`src/features/tasks/TaskList.tsx`, `TaskForm.tsx`, `src/features/reports/DailyReportList.tsx`, `DailyReportForm.tsx`, ilgili `api.ts`.

## 8. Düzenlenecek dosyalar

`src/app/router.tsx`, üç rolün menüsü, gerekirse `supabase/rls.sql`.

## 9. Veritabanı işlemleri

Yeni tablo yok. Çalışan güncellemesi RLS ile yalnız `assignee_id = auth.uid()` satırında ve yalnız `status` alanında kalır. Başka sütun değişimi politika veya kısıtla reddedilir.

## 10. Güvenlik gereksinimleri

Görev kimliği elle değiştirilerek başka çalışanın kaydı güncellenemez. Rapor yazma admin ve şefdedir. Çalışan raporları okur, yazamaz.

## 11. Performans gereksinimleri

Görev sorgusu `site_id` ve gerekiyorsa `assignee_id` süzgeci taşır. İki listenin verisi tek istekte birleştirilmez.

## 12. UX gereksinimleri

Çalışan ana sayfası “Görevlerim” listesidir. Durum değişince kısa bildirim çıkar. Boş günde “Bugün için faaliyet raporu yok.” yazar. Tarih `15.12.2026` biçimindedir.

## 13. Front-end tasarım gereksinimleri

Durum rozetleri: Bekliyor, Devam ediyor, Tamamlandı. Renk yanında metin vardır. Formlar tek sütun, telefon genişliğinde tam boy düğme kullanır.

## 14. Test ve kontrol listesi

- [ ] Şef görev atar, çalışan görür.
- [ ] Çalışan durum günceller.
- [ ] Çalışan başkasının görevinde durumu değiştiremez.
- [ ] İkinci şantiyenin görevi listede yoktur.
- [ ] Günlük rapor yazılır ve listelenir.
- [ ] Çalışan rapor yazamaz.

## 15. Tamamlanma kriterleri

Altı test geçmiştir. Kullanıcı fazı onaylar.

## 16. Faz sonunda elde edilecek sonuç

Görev ve günlük faaliyet üç rolün yetkisine uygun çalışır.

## 17. Sonraki faza geçiş koşulları

Testler geçmiştir. Kullanıcı Faz 7’yi başlatır.
