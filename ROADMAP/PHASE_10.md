# Faz 10: Güvenlik kontrolü, test ve yayın hazırlığı

**Durum:** Derleme ve gizli dosya kontrolü geçti. Canlı yetki turu, ekran turu ve yayın bekliyor. Tamamlandı değil.

## 1. Faz numarası ve adı

Faz 10 — Güvenlik kontrolü, test ve yayın hazırlığı.

## 2. Amaç

Önceki fazların yetki, hız ve görünüm sözlerini üretim derlemesi öncesi tek listede doğrulamak. Vercel’e çıkış, kullanıcı onayından sonra yapılır.

## 3. Kapsam

RLS turu, form kontrolleri, responsive tur, üretim derlemesi, ortam değişkeni kontrolü, yayın adımlarının yazılması. Yeni modül eklenmez. İSG kayıtları bu turda diğer şantiye verisiyle birlikte denenir. Tur, resmî İSG denetimi değildir.

## 4. Ön koşullar

Faz 1–9 onaylı. Üç rolün deneme hesabı ve en az iki şantiye vardır.

## 5. Kullanılacak teknolojiler

Mevcut yığın. Vercel platformu. Yeni paket kurulmaz. Sürümler `TECH_STACK.md` ve `package-lock.json` ile aynı olmalıdır.

## 6. Yapılacak görevler

- [ ] Her tabloda RLS’nin açık olduğunu SQL ile listele. `isg_` tabloları dahildir.
- [ ] İki şantiye arasında sızıntı turu yap: görev, rapor, malzeme, dosya, İSG kaydı.
- [ ] Finans turu: şef ve çalışan sıfır satır.
- [ ] Pasif hesap giriş yapamaz.
- [x] `.env` ve hizmet anahtarının Git geçmişinde olmadığını kontrol et.
- [x] `npm run build` üretim çıktısını al.
- [ ] 375px, 768px ve 1280px genişlikte giriş, liste ve form turu yap.
- [ ] Vercel projesine yalnız `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` tanımla.
- [ ] Kullanıcı yayın isterse GitHub `main` dalını Vercel’e bağla. İstemezse hazırlık notuyla fazı bırak.

## 7. Oluşturulacak dosyalar

`ROADMAP/RELEASE_CHECK.md`: bu fazın test sonuçlarının kısa tutanağı. Yeni uygulama modülü dosyası açılmaz.

## 8. Düzenlenecek dosyalar

Yalnız tur sırasında bulunan hata için ilgili fazın dosyaları. Hata hangi fazın işiyse o fazın maddesi yeniden açılır.

## 9. Veritabanı işlemleri

Yeni tablo yok. Eksik politika bulunursa ilgili SQL tamamlanır ve tur tekrarlanır.

## 10. Güvenlik gereksinimleri

Tur bitmeden yayın yapılmaz. Herkese açık Storage kovası varsa kapatılır. Hata mesajları SQL ve anahtar içermez. Açık kayıt kapalı kalır. İSG politikası üye olunmayan şantiyeyi reddeder.

## 11. Performans gereksinimleri

Üretim önizlemesinde ilk kabuk, grafik paketi gelmeden çizilir. Liste istekleri 20 satırı aşmaz. Konsolda tekrarlayan aynı istek yoktur.

## 12. UX gereksinimleri

Yükleniyor, boş kayıt ve hata durumları giriş, şantiye, görev, talep, finans ve İSG listelerinde yeniden görülür. Eksik durum tamamlanır.

## 13. Front-end tasarım gereksinimleri

Üç genişlikte taşma, örtüşen menü ve okunmayan amber metin varsa düzeltilir. Yeni görsel dil eklenmez.

## 14. Test ve kontrol listesi

- [ ] RLS listesinde uygulamaya ait her tablo açıktır.
- [ ] Çapraz şantiye turu boş döner. İSG kayıtları da boş döner.
- [ ] Finans turu admin dışına kapalıdır.
- [x] Üretim derlemesi başarılıdır.
- [ ] Üç ekran genişliği turu not edilmiştir.
- [x] Gizli dosya depoya girmemiştir.

## 15. Tamamlanma kriterleri

Altı kontrol geçmiştir. `RELEASE_CHECK.md` gerçek sonuçları yazar. Yayın, kullanıcı isterse yapılır. Kullanıcı fazı onaylar.

## 16. Faz sonunda elde edilecek sonuç

Yetkisi denenmiş, derlenen ve yayınlanmaya hazır bir Saha360. Vercel adresi, ancak yayın yapılırsa rapora yazılır.

## 17. Sonraki faza geçiş koşulları

Başka faz yoktur. Kalan iş olursa yeni faza yayılmaz; ilgili faz dosyasına madde olarak döner.
