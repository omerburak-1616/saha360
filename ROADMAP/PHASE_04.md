# Faz 4: Giriş, oturum ve rol yönlendirmesi

**Durum:** Kod yazıldı, canlı doğrulama bekliyor

## 1. Faz numarası ve adı

Faz 4 — Giriş, oturum ve rol yönlendirmesi.

## 2. Amaç

Kullanıcının e-posta ve parola ile girip rolüne uygun kabuğa ulaşması. Oturumu olmayan kişi veri sayfalarını açamaz.

## 3. Kapsam

Giriş, çıkış, parola sıfırlama isteği, oturum bağlamı, korumalı yönlendirme. Hesap oluşturma ekranı Faz 5’tedir ve yalnız Admin’dedir. Açık kayıt sayfası yoktur.

## 4. Ön koşullar

Faz 2 kabukları ve Faz 3 `profiles` tablosu hazır. Supabase Auth’ta e-posta/parola açıktır. Herkese açık kayıt Supabase panelinde kapalıdır. Deneme için bir admin kullanıcısı panelden elle oluşturulur ve `profiles` satırı yazılır.

## 5. Kullanılacak teknolojiler

Supabase Auth, `@supabase/supabase-js` 2.120.0, react-router-dom 7.18.7, Faz 2 form bileşenleri.

## 6. Yapılacak görevler

- [ ] `src/features/auth/LoginPage.tsx` yaz. Alanlar: e-posta, parola.
- [ ] `src/features/auth/session.tsx` oturumu ve `profiles.role` değerini tutar.
- [ ] `RequireAuth` yönlendirmesi: oturum yoksa `/giris`.
- [ ] Rol yönlendirmesi: admin `/admin`, şef `/sef`, çalışan `/calisan`.
- [ ] Yanlış rol, başkasının kabuğuna gidemez; kendi kabuğuna döner.
- [ ] Çıkış oturumu kapatır ve `/giris` sayfasına alır.
- [ ] Parola sıfırlama e-postası Supabase üzerinden istenir. Yeni parola formu, Supabase’in gönderdiği bağlantıya bağlanır.
- [ ] Panelde açık kaydın kapalı olduğunu kontrol et.

## 7. Oluşturulacak dosyalar

`src/features/auth/LoginPage.tsx`, `src/features/auth/ResetPasswordPage.tsx`, `src/features/auth/session.tsx`, `src/features/auth/RequireAuth.tsx`.

## 8. Düzenlenecek dosyalar

`src/app/router.tsx`, `src/components/layout/AppShell.tsx` (çıkış düğmesi).

## 9. Veritabanı işlemleri

Yeni tablo yok. Girişte `profiles` satırı `id = auth.uid()` ile okunur. `is_active = false` ise oturum kapatılır ve “Hesabınız pasif.” mesajı gösterilir.

## 10. Güvenlik gereksinimleri

Parola state dışında loglanmaz. Hatalı girişte “E-posta veya parola hatalı.” denir; hangi alanın doğru olduğu söylenmez. Korumasız `/admin` yolu kalmaz. RLS, bu fazdaki yönlendirmenin yerini tutmaz; Faz 3 politikaları durur.

## 11. Performans gereksinimleri

Profil sorgusu oturum açılışında bir kez çalışır. Her menü tıklamasında tekrarlanmaz.

## 12. UX gereksinimleri

Giriş formu ortada, tek sütun ve Türkçedir. Gönderilirken düğme kilitlenir. Yükleniyor durumunda kabuk boş beyaz ekranda kalmaz.

## 13. Front-end tasarım gereksinimleri

Giriş kartı Faz 2 `Card` ve `TextField` bileşenleridir. Yeni renk tanımlanmaz. Telefon genişliğinde kart kenar boşluğu 16px kalır.

## 14. Test ve kontrol listesi

- [ ] Doğru parola ilgili kabuğu açar.
- [ ] Yanlış parola genel hata gösterir.
- [ ] Oturumsuz `/admin` adresi `/giris` olur.
- [ ] Çalışan `/admin` adresine gidemez.
- [ ] Çıkıştan sonra geri tuşu veri sayfasını açmaz.
- [ ] Pasif profil içeri giremez.

## 15. Tamamlanma kriterleri

Altı test geçmiştir. Açık kayıt yoktur. Kullanıcı fazı onaylar.

## 16. Faz sonunda elde edilecek sonuç

Üç rol güvenli kabuğuna girer. Kabuklar hâlâ örnek içerik gösterebilir. Asıl kayıtlar Faz 5’te başlar.

## 17. Sonraki faza geçiş koşulları

Koruma testleri geçmiştir. Kullanıcı Faz 5’i başlatır.
