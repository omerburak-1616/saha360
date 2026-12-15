# Faz 2: Tasarım sistemi ve responsive kabuk

**Durum:** Onay bekliyor

## 1. Faz numarası ve adı

Faz 2 — Tasarım sistemi ve responsive kabuk.

## 2. Amaç

Sonraki bütün ekranların kullanacağı renk, yazı tipi, ortak bileşen ve üç rol kabuğunu kurmak. Bu fazda veri çekilmez.

## 3. Kapsam

`@theme` belirteçleri, düğme, girdi, kart, tablo, rozet, boş durum, yükleniyor, bildirim. Admin, şef ve çalışan için ayrı kabuklar. Masaüstü, tablet ve telefon. Kimlik ve veritabanı yoktur.

## 4. Ön koşullar

Faz 1 tamam ve kullanıcı onaylı. `src/index.css` Tailwind 4 ile açılır.

## 5. Kullanılacak teknolojiler

React 19.3.1, Tailwind CSS 4.3.5, `@tailwindcss/vite` 4.3.5. Yazı tipi: Source Sans 3. Yeni UI çerçevesi kurulmaz.

## 6. Yapılacak görevler

- [x] Renk, yazı ve aralık belirteçlerini `src/index.css` içinde `@theme` ile tanımla. Kurallar `frontend-design.mdc` ile aynıdır.
- [x] `src/components/ui` altına Button, TextField, Card, DataTable, Badge, EmptyState, Spinner, Toast ekle.
- [x] `AppShell` yaz: masaüstünde 240px sol menü, 1024px altında açılır üst menü.
- [x] Üç örnek kabuk sayfası ekle: `/admin`, `/sef`, `/calisan`. Menü öğeleri role göre sabit metindir; henüz koruma yoktur.
- [x] Her kabukta bir boş durum örneği göster.
- [x] 375px, 768px ve 1280px genişlikte hizalamayı kontrol et.

## 7. Oluşturulacak dosyalar

`src/components/ui/*.tsx`, `src/components/layout/AppShell.tsx`, `src/features/shell/AdminShellPage.tsx`, `SefShellPage.tsx`, `CalisanShellPage.tsx`.

## 8. Düzenlenecek dosyalar

`src/index.css`, `src/app/router.tsx`, `src/features/home/HomePage.tsx`.

## 9. Veritabanı işlemleri

Yok.

## 10. Güvenlik gereksinimleri

Bu sayfalar örnek kabuktur. “Yetki kontrolü yapıldı” denmez. Gerçek koruma Faz 4’tedir.

## 11. Performans gereksinimleri

İkon paketi kurulmaz. Kabuk, ilk çizimde ağ isteği atmaz. Ortak bileşenler sayfa başına yeniden tanımlanmaz.

## 12. UX gereksinimleri

Menü Türkçedir: Şantiyeler, Personel, Görevler, Faaliyetler, Malzeme, Gelir-Gider, Duyurular. Gelir-Gider yalnızca admin kabuğunda durur. Odak halkası klavye ile görünür.

## 13. Front-end tasarım gereksinimleri

Zemin `#f4f1ea`, yüzey `#fffdf8`, metin `#1c1915`, vurgu `#b45309`. İç içe kart yoktur. Telefon formları tek sütundur. Birincil düğme tek amber stili kullanır.

## 14. Test ve kontrol listesi

- [x] Üç kabuk yolu açılır.
- [x] 375px genişlikte menü içeriğin üstüne binmez.
- [x] Tablo 768px genişlikte yatay kayar, sayfa taşmaz.
- [x] Girdiye etiket tıklanınca odak gelir.
- [x] `npm run build` başarılıdır.

## 15. Tamamlanma kriterleri

Ortak bileşenler ve üç kabuk, belirteç renkleriyle üç genişlikte düzgün durur. Kullanıcı fazı onaylar.

## 16. Faz sonunda elde edilecek sonuç

Verisiz, tutarlı bir arayüz iskeleti. Sonraki fazlar yeni düğme stili icat etmez.

## 17. Sonraki faza geçiş koşulları

Görsel kontrol listesi geçmiştir. Kullanıcı Faz 3’ü başlatır.
