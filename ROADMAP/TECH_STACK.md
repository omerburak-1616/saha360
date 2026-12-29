# Saha360 – Teknoloji Yığını

**Doğrulama tarihi:** 15 Aralık 2026  
**Kaynak:** npm kayıt defteri (`npm view`) ve resmi sürüm notları  
**Kurulum durumu:** Bu depoda `package.json` ve kilit dosyası yoktur. Aşağıdaki sürümler kurulu paket değil, birbiriyle uyumlu hedeflenen kararlı sürümlerdir. Kesin kilit, Faz 1’de `package-lock.json` oluşunca doğrulanır.

Geliştirme makinesinde görülen çalışma zamanı: Node.js **24.21.0**, npm **11.19.0**. Bu sürüm, Vite 8 ve `@supabase/supabase-js` 2.120.0 motor koşullarını karşılar.

## Sürüm tablosu

| Teknoloji | Hedef sürüm | Projedeki görevi | Neden seçildi |
|---|---|---|---|
| Node.js | 24.21.0 (makinede mevcut). Minimum: 22.12.0 | Paketleri çalıştırır, Vite sunucusunu açar | Vite 8 motoru `^20.19.0 \|\| >=22.12.0`. Supabase JS `node >= 22` ister. 20.19 Vite için yeterlidir; Supabase JS 2.120.0 için 22 ve üzeri gerekir |
| npm | 11.19.0 | Bağımlılık kurulumu | Makinede kurulu paket yöneticisi |
| create-vite | 9.4.1 | React + TypeScript şablonunu üretir | 14 Aralık 2026 sürümü. Resmi `react-ts` şablonu aşağıdaki Vite, React ve TypeScript aralıklarını kullanır |
| React | 19.3.1 | Arayüz | Güncel kararlı sürüm. React Router 7.18.7, React `>=19.2.7` ister; 19.3.1 bu koşulu karşılar |
| react-dom | 19.3.1 | React’i tarayıcıya bağlar | React ile aynı ana ve yama sürümü |
| TypeScript | 7.0.2 | Tür kontrolü (`tsc -b`) | `create-vite@9.4.1` şablonu `typescript ~7.0.2` kullanır. Vite 8 derlemeyi Oxc ile yapar; `tsc` ayrı tür denetimidir |
| Vite | 8.4.4 | Geliştirme sunucusu ve üretim derlemesi | Güncel kararlı sürüm. Şablon aralığı `^8.4.3` bu sürüme çözülür. `@vitejs/plugin-react` 6.3.1, Vite `^8.0.0` ister |
| @vitejs/plugin-react | 6.3.1 | React dönüşümü | Vite 8 ile eşleşen resmi eklenti |
| Tailwind CSS | 4.3.5 | Arayüz stilleri | Güncel kararlı 4.x. Vite eklentisiyle kullanılır. Eski `npx tailwindcss init` ve `@tailwind` satırları 4.x kurulumunda kullanılmaz |
| @tailwindcss/vite | 4.3.5 | Tailwind’i Vite’a bağlar | Aynı 4.3.5 sürümü. Eş bağımlılık: Vite `^5.2.0 \|\| ^6 \|\| ^7 \|\| ^8`. Vite 8.4.4 bu aralıktadır |
| Oxlint | 1.98.0 | Hızlı kod denetimi | Şablon `oxlint ^1.97.0` ister; 15 Aralık 2026’da bu aralığın güncel kararlı sürümü 1.98.0. TypeScript 7 derleyici API’si sunmadığı için ESLint + typescript-eslint bu yığında seçilmedi |
| @supabase/supabase-js | 2.120.0 | Kimlik, veri ve dosya istemcisi | Güncel kararlı 2.x. Tarayıcıdan Auth, PostgREST ve Storage çağrıları |
| PostgreSQL | 17 | İlişkisel veritabanı | Supabase, 18 Mayıs 2026 değişiklik notunda platformdaki yeni projelerin varsayılanının PostgreSQL 17 olduğunu belirtir. Yama sürümü (örneğin 17.12) proje açılınca panelden okunur. Bu depoda henüz Supabase projesi yoktur; yama sürümü doğrulanmış gibi yazılmamıştır |
| react-router-dom | 7.18.7 | Sayfa yönlendirme | Güncel kararlı 7.x. İç bağımlılığı `react-router@7.18.7`. React 19.3.1 ile uyumludur |
| Recharts | 3.11.3 | Grafikler | Güncel kararlı 3.x. Eş bağımlılık React `>=18`; React 19.3.1 uyumludur |
| Git | Mevcut depo | Sürüm takibi | Uzak depo bağlıdır. Ayrıntı `ROADMAP.md` içindedir |
| GitHub | omerburak543-arch/saha360 | Uzak kaynak deposu | `origin`: `https://github.com/omerburak543-arch/saha360.git` |
| Vercel | Barındırma platformu | Üretim yayını | Uygulama paketi değildir. Sürüm numarası yoktur. Faz 10’da GitHub bağlantısıyla yayın hazırlığı yapılır |

Tür paketleri, Faz 1’de şablonun çözdüğü sürümlerle kurulur. 15 Aralık 2026 npm kaydı: `@types/react` 19.3.4, `@types/react-dom` 19.3.0. React Router 7.18.7, `@types/react >=19.2.0` ister.

## Uyumluluk sonucu

Bu küme birlikte kullanılabilir:

- Vite 8.4.4, plugin-react 6.3.1 ve Tailwind Vite eklentisi 4.3.5 aynı Vite ana sürümünde kesişir.
- React 19.3.1, React Router 7.18.7 ve Recharts 3.11.3 eş bağımlılıklarını karşılar.
- TypeScript 7.0.2, resmi Vite React-TypeScript şablonunun seçtiği derleyicidir.
- Supabase JS 2.120.0, PostgreSQL 17 üzerindeki Auth, tablo ve Storage özellikleriyle kullanılır. Satır düzeyi güvenlik PostgreSQL politikasıdır; istemci sürümünden bağımsız olarak veritabanında açık olmalıdır.
- Node 24.21.0 hem Vite hem Supabase JS koşulunu sağlar.

## Bilinçli olarak eklenmeyenler

Redux, ayrı bir CSS çerçevesi, açık kayıt formu için ek kimlik sağlayıcı, gerçek zamanlı abonelik ve muhasebe entegrasyonu bu sürümde yoktur. Tek Edge Function `invite-user` davet içindir; hizmet rolü anahtarı istemcide yoktur.

## Kurulumda sapma olursa

Faz 1’de `npm install` farklı bir yama sürümü kilitlerse `TECH_STACK.md` o kilit dosyasına göre güncellenir. Ana sürüm değiştirilmez. Değişiklik kullanıcıya Türkçe bildirilir.
