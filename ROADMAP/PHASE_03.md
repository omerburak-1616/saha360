# Faz 3: Supabase, PostgreSQL ve satır düzeyi güvenlik

**Durum:** Dosyalar hazır. Supabase projesi, SQL uygulaması ve deneme sorguları bekliyor.

## 1. Faz numarası ve adı

Faz 3 — Supabase, PostgreSQL ve satır düzeyi güvenlik.

## 2. Amaç

Veri modelini ve yetki sınırını, ekranlar yazılmadan kurmak. İstemci bağlanır. Tablolar RLS ile korunur.

## 3. Kapsam

Supabase projesi, SQL şema, indeksler, RLS, tarayıcı istemcisi, özel dosya kovası. Ekran formları Faz 4 ve sonrasındadır.

## 4. Ön koşullar

Faz 1 tamam. Faz 2 tamam ve onaylı. Kullanıcının Supabase hesabı vardır. URL ve anon anahtar `.env` içine elle konur; sohbete yapıştırılmaz.

## 5. Kullanılacak teknolojiler

`@supabase/supabase-js` 2.120.0. PostgreSQL 17 (Supabase yeni proje varsayılanı). Yama sürümü panelden okunup bu faz kapanırken not edilir.

## 6. Yapılacak görevler

- [ ] Supabase projesini oluştur. PostgreSQL sürümünü panelden not et.
- [ ] `.env` değerlerini doldur. `.env.example` gerçek değer almaz.
- [x] `src/lib/supabase.ts` içinde tek istemci oluştur. Eksik ortam değişkeninde anlaşılır Türkçe hata ver.
- [ ] `supabase/schema.sql` dosyasına tabloları yaz: `profiles`, `sites`, `site_members`, `announcements`, `tasks`, `daily_reports`, `materials`, `material_requests`, `stock_movements`, `finance_entries`, `documents`.
- [ ] Her tabloda RLS aç. Politika özeti aşağıdaki veri bölümündedir.
- [ ] İndeksleri ekle: `site_members(user_id)`, `tasks(site_id, assignee_id)`, `finance_entries(site_id, entry_date)`.
- [ ] `site-files` özel kovasını ve `documents` politikasıyla uyumlu Storage politikasını yaz.
- [ ] SQL’i Supabase SQL editöründe çalıştır. İki deneme sorgusuyla yabancı şantiye satırının görünmediğini kontrol et.

## 7. Oluşturulacak dosyalar

`src/lib/supabase.ts`, `src/types/database.ts`, `supabase/schema.sql`, `supabase/rls.sql`.

## 8. Düzenlenecek dosyalar

`.env.example` yalnız anahtar adları duruyorsa değişmez. `TECH_STACK.md` içine panelde görülen PostgreSQL yama sürümü işlenir.

## 9. Veritabanı işlemleri

Ortak sütunlar: `id uuid`, `created_at timestamptz`. Şantiye bağlı tablolarda `site_id`.

- `profiles`: `id` = `auth.users.id`, `full_name`, `role` (`admin`, `santiye_sefi`, `calisan`), `is_active`.
- `sites`: `name`, `location`, `status` (`planli`, `devam`, `tamamlandi`), `start_date`, `description`.
- `site_members`: `site_id`, `user_id`, benzersiz ikili.
- `announcements`: `site_id`, `title`, `body`, `created_by`.
- `tasks`: `site_id`, `title`, `description`, `assignee_id`, `status` (`bekliyor`, `devam`, `tamamlandi`), `due_date`, `created_by`.
- `daily_reports`: `site_id`, `report_date`, `summary`, `created_by`.
- `materials`: `site_id`, `name`, `unit`, `quantity`.
- `material_requests`: `site_id`, `material_name`, `quantity`, `unit`, `status` (`beklemede`, `onaylandi`, `reddedildi`), `requested_by`, `reviewed_by`.
- `stock_movements`: `site_id`, `material_id`, `direction` (`giris`, `cikis`), `quantity`, `note`, `created_by`.
- `finance_entries`: `site_id`, `kind` (`gelir`, `gider`), `amount`, `category`, `entry_date`, `note`, `created_by`.
- `documents`: `site_id`, `storage_path`, `file_name`, `mime`, `size_bytes`, `uploaded_by`.

RLS özeti:

- Admin tüm satırları okur ve yazar.
- Şef ve çalışan, `site_members` kaydı olan şantiyeyi okur.
- Çalışan görevin yalnızca kendi `assignee_id` satırında durumu günceller.
- Günlük faaliyet, stok ve duyuru yazımı admin ve şefdedir.
- Malzeme talebini üye oluşturur. Onayı admin ve şef verir.
- `finance_entries` yalnız admin.
- `documents` ve Storage, üye olunan `site_id` yolu ile sınırlıdır.

## 10. Güvenlik gereksinimleri

RLS’siz tablo bırakılmaz. Hizmet rolü anahtarı eklenmez. Politika denemesi iki kullanıcıyla yapılır: üye olduğu satır gelir, olmayan gelmez. `security definer` işlevi gerekmedikçe yazılmaz. Yazılırsa `search_path` sabitlenir.

## 11. Performans gereksinimleri

Liste sorgularında kullanılacak üç indeks bu fazda vardır. Şema, tüm tabloları tek görünümde birleştiren bir “her şey” sorgusu tanımlamaz.

## 12. UX gereksinimleri

Bu fazın kullanıcı ekranı yoktur. Bağlantı hatası geliştirici konsolunda anahtarı basmaz.

## 13. Front-end tasarım gereksinimleri

Görsel değişiklik yoktur. Faz 2 kabuğu aynı kalır.

## 14. Test ve kontrol listesi

- [ ] Anon anahtarla istemci oluşur.
- [ ] Üye olmayan şantiye sorgusu boş döner.
- [ ] Çalışan rolü finans tablosundan sıfır satır alır.
- [ ] Özel kovaya oturumsuz indirme linki açılmaz.
- [ ] `.env` hâlâ `git status` dışında kalır.

## 15. Tamamlanma kriterleri

Şema uygulanmıştır. Beş test maddesi geçmiştir. Paneldeki PostgreSQL sürümü nota yazılmıştır. Kullanıcı fazı onaylar.

## 16. Faz sonunda elde edilecek sonuç

Yetki kuralları veritabanında duran, istemcisi bağlanmış bir backend. Ekranlar henüz kayıt yazmaz.

## 17. Sonraki faza geçiş koşulları

RLS denemeleri geçmiştir. Kullanıcı Faz 4’ü başlatır.
