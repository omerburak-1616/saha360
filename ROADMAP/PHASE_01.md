# Faz 1: Proje kurulumu ve temel mimari

**Durum:** Onay bekliyor

## 1. Faz numarası ve adı

Faz 1 — Proje kurulumu ve temel mimari.

## 2. Amaç

Mevcut Git deposunun içine çalışan bir React + TypeScript + Vite uygulaması kurmak. Klasörler, ortam değişkeni örneği ve `.gitignore` bu fazda yerleşir. İş kuralı ve veritabanı yoktur.

## 3. Kapsam

Vite `react-ts` şablonu, Tailwind 4 Vite eklentisi, React Router iskeleti, klasörler, `.env.example`, `.gitignore`, Oxlint. Supabase anahtarı, giriş ekranı ve tablo bu fazda yapılmaz.

## 4. Ön koşullar

Node.js 22.12 veya üzeri. Bu makinede Node.js 24.21.0 ve npm 11.19.0 vardır. Depo kökü `Saha360` klasörüdür; `origin` zaten tanımlıdır. `git init` ve `git remote add` çalıştırılmaz.

## 5. Kullanılacak teknolojiler

Sürümler `TECH_STACK.md` içindedir: create-vite 9.4.1, React 19.3.1, TypeScript 7.0.2, Vite 8.4.4, Tailwind CSS 4.3.5, `@tailwindcss/vite` 4.3.5, react-router-dom 7.18.7, Oxlint 1.98.0.

## 6. Yapılacak görevler

- [x] Şablonu depo köküne kur. Klasör dolu olduğu için Vite reddederse geçici klasör kullan; `README.md`, `ROADMAP/`, `.cursor/` ve makale dosyasını silme.
- [x] `npm install` sonrası `package-lock.json` içindeki React, TypeScript, Vite ve Tailwind sürümlerini `TECH_STACK.md` ile karşılaştır.
- [x] Tailwind 4’ü Vite eklentisiyle bağla. `src/index.css` içine `@import "tailwindcss";` yaz. `npx tailwindcss init` ve `@tailwind` satırlarını kullanma.
- [x] Klasörleri oluştur: `src/app`, `src/components/ui`, `src/components/layout`, `src/features`, `src/lib`, `src/types`, `supabase`.
- [x] `src/app/router.tsx` içinde `/` yolunu boş karşılama sayfasına bağla.
- [x] `.env.example` oluştur: `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` boş örnek değer taşısın.
- [x] `.gitignore` içine `node_modules/`, `dist/`, `.env`, `.env.local`, `.env.*.local` ekle.
- [x] `npm run dev` ve `npm run build` komutlarını çalıştır.

## 7. Oluşturulacak dosyalar

`vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `package.json`, `package-lock.json`, `index.html`, `src/main.tsx`, `src/index.css`, `src/app/router.tsx`, `src/features/home/HomePage.tsx`, `.env.example`, `.gitignore`, `supabase/.gitkeep`.

## 8. Düzenlenecek dosyalar

Kurulum `README.md` dosyasının mevcut tanımını silmez. Gerekirse kurulum komutu için kısa bir bölüm eklenir. `PROJE_MAKALESI` dosyası yeniden adlandırılmaz.

## 9. Veritabanı işlemleri

Yok.

## 10. Güvenlik gereksinimleri

`.env` yok sayılır. Örnek dosyada gerçek URL ve anahtar bulunmaz. Hizmet rolü anahtarı için değişken tanımlanmaz.

## 11. Performans gereksinimleri

Şablonun ürettiği sayaç ve gereksiz bağımlılıklar durmaz. Üretim derlemesi tamamlanır. Ek paket olarak yalnızca Tailwind ve React Router kurulur.

## 12. UX gereksinimleri

Karşılama sayfası Türkçe bir başlık gösterir: “Saha360”. Konsolda kırmızı hata yoktur.

## 13. Front-end tasarım gereksinimleri

Sayfa, Faz 2 paletinin zemin rengini (`#f4f1ea`) ve koyu metni kullanır. Ayrı bir bileşen kütüphanesi kurulmaz.

## 14. Test ve kontrol listesi

- [x] `npm run dev` sayfayı açar.
- [x] `npm run build` hatasız biter.
- [x] `git status` çıktısında `.env` görünmez.
- [x] Tarayıcıda başlık görünür ve konsol temizdir.

## 15. Tamamlanma kriterleri

Uygulama kökte derlenir. Kilit dosyası sürümleri `TECH_STACK.md` ile uyumludur. Gizli dosya Git’e girmez. Kullanıcı fazı onaylar.

## 16. Faz sonunda elde edilecek sonuç

Boş, stilli ve yönlendirmesi çalışan bir uygulama iskeleti. Henüz hesap, şantiye ve veri yoktur.

## 17. Sonraki faza geçiş koşulları

Dört test maddesi geçmiştir. Kullanıcı Faz 2’yi başlatır. Faz 3, Faz 2 bitmeden açılmaz.
