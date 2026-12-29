# Saha360 Kullanım Kılavuzu

Bu kılavuz, Saha360 web uygulamasını günlük işte kullanan kişiler içindir. Programlama bilgisi gerekmez. Anlatılan ekranlar, menüler ve düğmeler uygulamanın mevcut haline göredir.

Kılavuzda geçen örnek adlar uydurmadır. Gerçek e-posta, parola veya hesap bilgisi yazılmaz.

---

## İçindekiler

1. [Saha360 nedir?](#1-saha360-nedir)
2. [Sisteme giriş ve şifre yenileme](#2-sisteme-giriş-ve-şifre-yenileme)
3. [Admin panelinin kullanımı](#3-admin-panelinin-kullanımı)
4. [Şantiye şefi panelinin kullanımı](#4-şantiye-şefi-panelinin-kullanımı)
5. [Çalışan panelinin kullanımı](#5-çalışan-panelinin-kullanımı)
6. [Şantiye ve personel yönetimi](#6-şantiye-ve-personel-yönetimi)
7. [Personel davet etme ve hesap oluşturma](#7-personel-davet-etme-ve-hesap-oluşturma)
8. [Malzeme, stok ve stok hareketleri](#8-malzeme-stok-ve-stok-hareketleri)
9. [Malzeme talepleri ve onay süreçleri](#9-malzeme-talepleri-ve-onay-süreçleri)
10. [İSG ve diğer mevcut modüller](#10-isg-ve-diğer-mevcut-modüller)
11. [Kayıt ekleme, görüntüleme, düzenleme ve silme](#11-kayıt-ekleme-görüntüleme-düzenleme-ve-silme)
12. [Dosya yükleme ve görüntüleme](#12-dosya-yükleme-ve-görüntüleme)
13. [Yetkilendirme ve güvenlik kuralları](#13-yetkilendirme-ve-güvenlik-kuralları)
14. [Sık karşılaşılan sorunlar ve çözümleri](#14-sık-karşılaşılan-sorunlar-ve-çözümleri)

---

## 1. Saha360 nedir?

Saha360, şantiyelerin dijital yönetim merkezidir. Tarayıcıda açılan bir web uygulamasıdır. Şantiye, personel, görev, günlük faaliyet, malzeme, stok, gelir-gider, belge ve iş güvenliği kayıtları tek yerde tutulur.

Uygulama üç role göre ayrı panel açar:

| Rol | Uygulamadaki adı | Ne görür |
|---|---|---|
| Yönetici | **Admin** | Tüm şantiyeler |
| Şantiye sorumlusu | **Şantiye şefi** | Yalnızca bağlı olduğu şantiyeler |
| Saha personeli | **Çalışan** | Kendi görevleri, kendi talepleri ve bağlı şantiyesinin duyuru, faaliyet, belge ve iş güvenliği kayıtları |

### Temel özellikler

- Şantiye kaydı, konum, durum ve başlangıç tarihi
- Personel daveti, rol ve şantiye bağlantısı
- Duyuru yazma ve okuma
- Görev atama ve durum takibi
- Günlük faaliyet raporu
- Malzeme kartı, stok girişi ve düzeltme hareketi
- Çalışanın malzeme talebi; şef veya adminin onay / red kararı
- Gelir-gider kaydı ve özet (yalnızca Admin)
- Admin **Özet** ekranında grafikler
- Fotoğraf ve belge yükleme
- İş güvenliği: kontrol listesi, tehlike, kaza / ramak kala, düzeltici iş

### Uygulamada olmayanlar

Aşağıdakiler bu sürümde yoktur. Kılavuz bunları varmış gibi anlatmaz:

- Herkese açık kayıt (kendi kendine hesap açma)
- Bordro, resmî muhasebe, e-fatura
- Native mobil uygulama ve çevrimdışı çalışma
- Anlık bildirim (kayıtlar sayfa yenilenince veya liste yeniden yüklenince görünür)

İş güvenliği ekranları kayıt ve takip içindir. **Bu ekran resmî denetim veya yasal uygunluk belgesi değildir.**

### Ortak ekran düzeni

Girişten sonra her rol kendi paneline düşer. Düzen aynıdır:

- Solda (telefonda üstte **Menü** ile açılan) ana menü
- Üstte sayfa adı, tarih, tema düğmesi ve hesap menüsü
- Ortada liste, form veya özet
- Telefonda altta sık kullanılan kısayollar

Hesap menüsünde adınız ve rolünüz görünür. Buradan **Tema** seçilir (**Açık**, **Koyu**, **Cihaz**), **Ana sayfa** açılır veya **Çıkış** yapılır.

Listelerde genellikle **Önceki** / **Sonraki** ile sayfa değişir. Bir sayfada en fazla 20 kayıt vardır. Şantiye süzgecinde ilk 100 şantiye listelenir.

Tarihler `15.12.2026` biçimindedir. Para `1.250,00 TL` biçimindedir.

Zorunlu alanlar formda işaretlidir. **Kaydet** veya ilgili gönder düğmesi işlem bitene kadar yeniden basılamaz. Silme ve onay işlemleri **Emin misiniz?** penceresi ister.

---

## 2. Sisteme giriş ve şifre yenileme

Hesabı Admin oluşturur veya davet eder. Giriş ekranında **Hesap oluşturma kapalıdır.** yazar.

### Giriş yapmak

1. Uygulamanın adresini tarayıcıda açın.
2. Ana sayfada **Saha360’a hoş geldiniz** görünür. **Admin paneli**, **Şef paneli** veya **Çalışan paneli** bağlantısına tıklayabilirsiniz. Giriş yapmadan bu paneller açılmaz; sizi giriş ekranına götürür.
3. **Hesabınıza erişin** başlığı altındaki **Giriş** kartında **E-posta** ve **Parola** yazın.
4. **Giriş yap** düğmesine basın.
5. Başarılı girişte rolünüze ait panel açılır:
   - Admin → **Özet**
   - Şantiye şefi → **Şantiyeler**
   - Çalışan → **Görevlerim**

Yanlış e-posta veya parola yazılırsa **E-posta veya parola hatalı.** görünür. Hesap pasifse **Hesabınız pasif.** görünür ve giriş tamamlanmaz.

### Parolayı unuttum

1. Giriş kartında **Parolamı unuttum** bağlantısına tıklayın.
2. **Parola sıfırlama** kartı açılır.
3. Hesabınıza ait **E-posta** adresini yazın. Altında **Bağlantı bu adrese gönderilir.** yazar.
4. **Sıfırlama bağlantısı gönder** düğmesine basın.
5. **Parola sıfırlama bağlantısı e-posta adresinize gönderildi.** yazısı çıkarsa gelen kutunuzu (ve gereksiz klasörünü) kontrol edin.
6. E-postadaki bağlantı sizi **Yeni parola** ekranına götürür.
7. **Yeni parola** ve **Yeni parola tekrar** yazın. Parola en az 6 karakter olmalıdır. İki alan aynı olmalıdır.
8. **Parolayı kaydet** düğmesine basın.

Bağlantı geçersiz veya süresi dolmuşsa şu yazı çıkar: **Parola sıfırlama bağlantısı geçersiz. Giriş sayfasından yeni bağlantı isteyin.** **Giriş sayfası** bağlantısıyla yeniden deneyin.

**Girişe dön** ile sıfırlama kartından giriş kartına dönülür.

### Davet bağlantısıyla ilk parola

Davet e-postasındaki bağlantı da **Yeni parola** ekranını açar. İlk giriş için parolanızı burada belirlersiniz. Ayrıntı [bölüm 7](#7-personel-davet-etme-ve-hesap-oluşturma) içindedir.

### Çıkış

1. Sağ üstteki adınıza tıklayın.
2. **Çıkış** düğmesine basın.
3. Giriş ekranına dönersiniz.

Ortak kullanılan bir bilgisayarda işiniz bitince çıkış yapın.

---

## 3. Admin panelinin kullanımı

Admin girince **Özet** açılır. Sol menüdeki gerçek adlar şunlardır:

**Genel bakış:** Özet, Şantiyeler, Personel  
**Saha:** Duyurular, Görevler, Faaliyet  
**Kaynaklar:** Malzeme, Talepler, Stok, Gelir-Gider  
**Kayıt ve güvenlik:** Belgeler, İş Güvenliği  

**İş Güvenliği** altında: Kontrol listesi, Tehlike, Olay, Düzeltici iş  

Sol altta **Admin** ve **Tüm şantiyeleri görür** yazar.

### Özet ekranı

Karşılama alanında **Yeni görev**, **Duyuru yaz** ve **Gelir-gider ekle** kısayolları vardır.

Dört kart:

| Kart | Anlamı | Tıklanınca |
|---|---|---|
| **Şantiye** | Kayıtlı tüm şantiyeler | Şantiyeler |
| **Aktif personel** | Şef ve çalışan hesapları | Personel |
| **Bekleyen talep** | Onay bekleyen malzeme talepleri | Talepler |
| **Açık duyuru** | Şantiyelerde yayında olan duyurular | Duyurular |

Altında **Son malzeme talepleri** ve **Son stok hareketleri** durur. **Tümünü gör** ilgili listeyi açar.

En altta **Grafikler** vardır. **Şantiye** seçilir. Seçili şantiyenin son 6 aylık görünümü gelir:

- **Görev durumları**
- **Stoktaki malzeme**
- **Son 6 ay gelir-gider**

Şantiye yoksa **Henüz şantiye yok.** ve **Grafik için önce şantiye ekleyin.** görünür. Grafik, ilk 1000 görev veya gelir-gider kaydını sayabilir; stok grafiğinde miktarı en yüksek 20 malzeme yer alır. Bu sınırlar ekranda ayrıca yazılır.

### Admin’in yapabildiği işler

- Şantiye eklemek, düzenlemek, silmek
- Şef ve çalışan davet etmek; personeli düzenlemek; şantiye bağını kurmak veya kaldırmak
- Tüm şantiyelerde duyuru, görev, faaliyet, malzeme, stok, belge ve iş güvenliği yönetmek
- Malzeme taleplerini onaylamak veya reddetmek
- Gelir-gider kaydı eklemek, düzenlemek, silmek

Admin malzeme talebi **oluşturmaz**. Talep yalnızca çalışan panelinden açılır. Admin **Talepler** ekranında karar verir.

Ayrıntılı adımlar sonraki bölümlerdedir.

---

## 4. Şantiye şefi panelinin kullanımı

Şef girince **Şantiyeler** açılır. Sol menü:

**Genel bakış:** Şantiyeler, Personel  
**Saha:** Duyurular, Görevler, Faaliyet  
**Kaynaklar:** Malzeme, Talepler, Stok  
**Kayıt ve güvenlik:** Belgeler, İş Güvenliği  

**İş Güvenliği** altında: Kontrol listesi, Tehlike, Olay, Düzeltici iş  

Sol altta **Şantiye şefi** ve **Bağlı şantiyeleri görür** yazar.

Şef menüsünde **Özet** ve **Gelir-Gider** yoktur. Şef yeni şantiye ekleyemez, şantiye silemez, personel kaydını **Düzenle** ile değiştiremez.

### Şantiyelerim

Karşılama alanında **Yeni görev**, **Rapor yaz** ve **Duyuru yaz** kısayolları vardır.

Her şantiye kartında ad, durum, konum ve başlangıç görünür. Kartın altındaki kısayollar o şantiyenin kayıtlarını açar: **Görevler**, **Faaliyet**, **Talepler**, **Stok**.

Bağlı şantiye yoksa **Henüz şantiye yok.** ve **Size bağlı şantiye burada görünür.** yazar. Bu durumda Admin’in sizi şantiyeye bağlaması gerekir.

Birden fazla şantiyeniz varsa listelerde **Şantiye** süzgeci çıkar. Tek şantiye varsa adı üstte yazılır.

### Şefin yapabildiği işler

- Bağlı şantiyenin personelini görmek
- Kendi şantiyesine **Çalışan davet et**
- Duyuru, görev, faaliyet raporu yazmak, düzenlemek, silmek
- Malzeme kartı eklemek ve düzenlemek
- Stok girişi ve düzeltme hareketi yazmak
- Malzeme taleplerini onaylamak veya reddetmek
- Belge yüklemek ve silmek
- Kontrol listesi ve düzeltici iş açmak; tehlike ve olay durumunu güncellemek

Şef de malzeme talebi oluşturmaz. Talep çalışan tarafından açılır.

---

## 5. Çalışan panelinin kullanımı

Çalışan girince **Görevlerim** açılır. Sol menü:

**İşlerim:** Görevlerim, Taleplerim  
**Şantiyem:** Duyurular, Faaliyet, Belgeler  
**Güvenlik:** İş Güvenliği (Kontrol listesi, Tehlike, Olay, Düzeltici iş)

Sol altta **Çalışan** ve **Kendi görev ve talepleri** yazar.

Çalışan menüsünde Şantiyeler, Personel, Malzeme, Stok ve Gelir-Gider yoktur.

### Görevlerim

Karşılama alanında **Malzeme iste** ve **Tehlike bildir** kısayolları vardır.

Listede size atanan görevler durur. **Durum** kutusundan **Bekliyor**, **Devam ediyor** veya **Tamamlandı** seçilir. Kayıt olunca **Durum güncellendi.** yazar.

**Şantiye** (birden fazla şantiye varsa) ve **Durum** ile süzebilirsiniz. **Görev dağılımı** o sayfadaki durum sayılarını gösterir.

Görev yoksa **Size görev atanınca burada görünür.** yazar. Çalışan yeni görev açamaz, görevi silemez, başkasının görevini göremez.

### Diğer çalışan ekranları

- **Duyurular:** bağlı şantiyenin duyurularını okur. **Yeni duyuru** yoktur.
- **Faaliyet:** günlük raporları okur. **Rapor yaz** yoktur.
- **Taleplerim:** kendi taleplerini görür, **Yeni talep** açar. Onay düğmesi yoktur.
- **Belgeler:** bağlı şantiyenin belgelerini görür, yükleyebilir, **Aç** ile açar. Silme düğmesi yoktur.
- **İş Güvenliği:** kontrol listesini görür ve maddeyi **Tamamla** ile işaretleyebilir. Yeni liste açamaz. Tehlike ve olay **Yeni bildirim** / **Yeni kayıt** ile bildirir. Durumu değiştiremez. **Düzeltici iş** listesinde yalnızca kendisine atanan işleri görür ve kendi işinin durumunu günceller. Yeni iş açamaz.

---

## 6. Şantiye ve personel yönetimi

### Şantiye eklemek (yalnızca Admin)

1. Sol menüden **Şantiyeler**’e girin.
2. **Yeni şantiye** düğmesine basın.
3. Formda doldurun:
   - **Ad** (zorunlu)
   - **Konum**
   - **Durum** (zorunlu): Planlı, Devam ediyor, Tamamlandı
   - **Başlangıç**
   - **Açıklama**
4. **Kaydet** düğmesine basın. **Şantiye kaydedildi.** yazısı çıkar.

Formdaki ipuçları: ad ve durum zorunludur; şantiye kaydedilince personel, görev ve stok ona bağlanabilir; ilişkili kaydı olan şantiye silinemez.

### Şantiyeyi düzenlemek (yalnızca Admin)

1. **Şantiyeler** listesinde ilgili satırda **Düzenle** düğmesine basın.
2. Alanları değiştirin.
3. **Kaydet** düğmesine basın.

Şef, şantiye listesini kart olarak görür; düzenleme ve silme düğmesi yoktur.

### Şantiye silmek (yalnızca Admin)

1. Satırda **Sil** düğmesine basın.
2. **Emin misiniz?** penceresinde şu soru çıkar: **“…” şantiyesi silinsin mi? İlişkili kayıt varsa silinmez.**
3. Onaylamak için yeniden **Sil**, vazgeçmek için **Vazgeç** seçin.

Şantiyeye bağlı personel, görev, stok veya başka kayıt varsa silme tamamlanmaz.

### Personel listesi

**Admin:** **Personel** menüsü. Süzgeçte **Tüm personel** veya tek şantiye seçilir. Sütunlar: Ad soyad, Rol, Aktiflik, Bağlı şantiye, İşlem.

**Şef:** **Personel** menüsü. Yalnızca bağlı şantiyenin kişileri görünür. **Düzenle** yoktur.

Rol adları listede **Admin**, **Şantiye şefi**, **Çalışan** olarak yazılır. Aktiflik **Aktif** veya **Pasif** rozetidir.

### Personeli düzenlemek (yalnızca Admin)

1. **Personel** listesinde **Düzenle** düğmesine basın.
2. **Personeli düzenle** ekranında **Ad soyad**, **Rol** ve **Aktif** kutusunu güncelleyin.
3. **Kaydet** düğmesine basın.

**Aktif** işaretinin anlamı formda yazılıdır: işaret kalkınca hesap pasif olur ve giriş yapamaz. Hesap silinmez. Geçmiş kayıtlar durur.

Aynı ekranın altında **Şantiye üyeliği** kartı vardır:

- Bağlı şantiyeler listelenir.
- **Bağı kaldır** ile üyelik kalkar. Onay metni: **“…” bağı kaldırılsın mı? Hesap ve geçmiş kayıtlar durur.**
- Yeni bağ için **Şantiye** seçilir, **Şantiyeye bağla** düğmesine basılır.
- Aynı kişi aynı şantiyeye ikinci kez bağlanamaz.

Şef bu düzenleme ekranını açamaz.

### Örnek senaryo: yeni şantiye ve ekip

1. Admin **Yeni şantiye** ile “Kuzey Konut” kaydını açar. Durum: Devam ediyor.
2. Admin **Personel** → **Davet gönder** ile bir şantiye şefi davet eder ve “Kuzey Konut” seçer.
3. Şef daveti kabul edip giriş yapınca **Şantiyelerim** içinde “Kuzey Konut” görünür.
4. Şef **Çalışan davet et** ile saha çalışanını aynı şantiyeye davet eder.
5. Admin gerekirse **Personeli düzenle** ekranından kişiyi ikinci bir şantiyeye de bağlar.

---

## 7. Personel davet etme ve hesap oluşturma

Hesap oluşturmanın olağan yolu e-posta davetidir. Davet bağlantısı gider; alıcı kendi parolasını belirler.

### Admin daveti

1. **Personel** ekranında **Davet gönder** düğmesine basın.
2. **E-posta**, **Ad soyad**, **Rol** ve **Şantiye** doldurun.
3. Rol olarak **Şantiye şefi** veya **Çalışan** seçilir. Admin rolü davetle verilmez.
4. **Davet gönder** düğmesine basın.
5. **Davet e-postası gönderildi.** yazısı çıkar.

Bu e-posta zaten kayıtlıysa **Bu e-posta zaten kayıtlı.** görünebilir.

### Şef daveti

1. **Personel** ekranında **Çalışan davet et** düğmesine basın.
2. **Rol** alanı **Çalışan** olarak sabittir; değiştirilemez.
3. Yalnızca kendi bağlı olduğunuz şantiyeyi seçebilirsiniz.
4. **Davet gönder** düğmesine basın.

Şef, şantiye şefi davet edemez.

### Daveti alan kişi

1. E-postadaki bağlantıya tıklayın.
2. **Yeni parola** ekranında parolanızı iki kez yazın.
3. **Parolayı kaydet** düğmesine basın.
4. Ardından rolünüze ait panel açılır.

Bağlantı çalışmazsa Admin veya şeften yeni davet isteyin. Giriş ekranındaki **Parolamı unuttum** yolu, hesabı zaten açılmış kişiler içindir.

### Kayıtlı hesabı kimlik ile bağlamak (yalnızca Admin)

Davet formunun altında **Kayıtlı hesabı kimlik ile bağla** bağlantısı vardır. Bu yol, giriş hesabı daha önce ayrıca açılmışsa kullanılır.

1. Bağlantıya tıklayın. Başlık **Hesap bağla** olur.
2. **Hesap kimliği** alanına, o kullanıcının kimliği yazılır. Formdaki not: **Bu kimlik, Supabase panelinde açtığınız kullanıcının kimliğidir. Uygulama yeni giriş hesabı açmaz.**
3. **Ad soyad**, **Rol**, **Aktif** ve isteğe bağlı **Şantiye** doldurulur.
4. **Kaydet** düğmesine basın.

Günlük kullanımda önce e-posta davetini deneyin. Kimlik ile bağlama, hesabın ayrıca açıldığı durumlar içindir. **E-posta ile davet et** bağlantısı sizi davet formuna geri götürür.

Şef bu kimlik yolunu kullanamaz.

---

## 8. Malzeme, stok ve stok hareketleri

Bu bölüm Admin ve şantiye şefi içindir. Çalışan **Malzeme** ve **Stok** menüsünü görmez.

### Malzeme kartı açmak

Her malzeme için şantiyede bir kart açılır. Başlangıç miktarı yalnızca ilk kayıtta yazılır. Sonraki artış ve azalışlar **Stok** ekranından girilir.

1. **Malzeme** menüsüne girin.
2. **Yeni malzeme** düğmesine basın.
3. **Şantiye**, **Ad**, **Başlangıç miktarı** ve **Birim** yazın. Örnek birim: `çuval`, `kg`, `adet`.
4. **Kaydet** düğmesine basın. **Malzeme kartı kaydedildi.** yazar.

Listede **Miktar** ve **Stok** sütunu vardır. Miktar sıfırdan büyükse **Stokta**, değilse **Tükendi** görünür.

### Malzeme kartını düzenlemek

1. Satırda **Düzenle** düğmesine basın.
2. **Ad** ve **Birim** değişebilir.
3. Miktar salt okunur gösterilir. Ekrandaki not: **Miktar stok hareketiyle değişir. Kart üzerinden yazılmaz.**
4. Kaydedilen kartın şantiyesi değişmez.
5. **Kaydet** düğmesine basın.

### Malzeme kartını silmek

**Sil** sonrası soru: **“…” kartı silinsin mi? Stok geçmişi varsa silinmez.** Stok hareketi olan kart silinmez.

### Stok ekranı

**Stok** menüsünün başlığı **Stok hareketleri**dir.

Admin birden fazla şantiye varken **Tüm şantiyeler** seçiliyse şu uyarı çıkar: **Tüm şantiyelerin hareketleri listeleniyor. Mevcut stoku görmek ve hareket yazmak için filtreden tek bir şantiye seçin.**

Tek şantiye seçilince:

1. **Mevcut stok** kartında güncel miktarlar görünür. Sıfır veya altı miktarda **Tükendi** yazar.
2. **Stok girişi** kartında **Malzeme**, **Miktar** ve isteğe bağlı **Açıklama** yazılır. **Giriş yaz** ile kayıt düşer. **Stok girişi kaydedildi.** yazar.
3. **Düzeltme hareketi** kartında yanlış kayıt silinmez. Fark, yeni **Giriş** veya **Çıkış** olarak yazılır. **Açıklama** bu formda zorunludur. **Düzeltme yaz** düğmesine basılır.

Altta **Hareket geçmişi** vardır. Sütunlar: Malzeme, Hareket (**Giriş** / **Çıkış**), Miktar, Tarih, Şantiye, Açıklama.

Onaylanan malzeme talebi stoktan **Çıkış** yazar. Bu çıkış geçmişte görünür.

Malzeme kartı yoksa **Malzeme kartı yok.** ve **Stok girişi için önce malzeme kartı ekleyin.** çıkar. **Yeni malzeme** kısayolu forma gider.

### Örnek senaryo: çimento girişi

1. Şef **Malzeme** → **Yeni malzeme** ile “Çimento”, başlangıç `0`, birim `çuval` kaydeder.
2. **Stok** ekranında şantiyeyi seçer.
3. **Stok girişi**nde Çimento, miktar `40`, açıklama “Sabah teslimatı” yazar ve **Giriş yaz** der.
4. **Mevcut stok** artık 40 çuval gösterir. Geçmişte **Giriş** satırı durur.
5. Sayımda 38 çuval çıkarsa karttaki miktar elle değiştirilmez. **Düzeltme hareketi**nde **Çıkış**, miktar `2`, açıklama “Sayım farkı” yazılır.

---

## 9. Malzeme talepleri ve onay süreçleri

Akış üç adımdır: çalışan talep açar, talep **Beklemede** durur, şef veya admin **Onayla** ya da **Reddet** der.

Admin ve şef talep oluşturamaz. Çalışan talep onaylayamaz.

### Çalışan: talep açmak

1. **Taleplerim** menüsüne girin veya **Görevlerim** üzerindeki **Malzeme iste** kısayolunu kullanın.
2. **Yeni talep** düğmesine basın.
3. Formu doldurun:
   - **Şantiye** (zorunlu)
   - **Ad** (zorunlu) — malzemeyi depodaki adıyla yazın
   - **Miktar** ve **Birim** (zorunlu)
   - **Açıklama**
4. **Kaydet** düğmesine basın. **Talep kaydedildi.** yazar.

Form ipuçları: talep önce **Beklemede** görünür; şef veya admin karar verir; onaylanan miktar şantiye stoğundan düşer.

**Taleplerim** listesinde yalnızca sizin talepleriniz durur. **Talep dağılımı** Beklemede, Onaylandı, Reddedildi sayılarını gösterir.

### Şef veya Admin: karar vermek

1. **Talepler** menüsüne girin.
2. Gerekirse **Şantiye** süzgecini kullanın.
3. Durumu **Beklemede** olan satırda **Onayla** veya **Reddet** görünür.
4. **Onayla** sorusu şunu söyler: talep onaylansın mı; **Onay, stoktan çıkış yazar.**
5. **Reddet** sorusu reddi onaylatır.
6. Karar sonrası satırda **Karar verildi** yazar. Durum **Onaylandı** veya **Reddedildi** olur.

Onay, stokta yeterli miktar yoksa tamamlanmayabilir. Bu durumda hata bildirimi çıkar; talep beklemede kalabilir. Önce **Stok** ekranından girişi kontrol edin.

Karar verilmiş talep yeniden onaylanamaz veya reddedilemez. Uygulamada talebi düzenleme veya silme düğmesi yoktur.

### Örnek senaryo: demir talebi

1. Çalışan **Yeni talep** ile “İnşaat demiri”, `12`, birim `boy`, açıklama “3. kat kolon” kaydeder.
2. Şef **Talepler** listesinde satırı görür. **Bekleyen talep** sayısı Admin özetinde de artar.
3. Depoda yeterli demir varsa şef **Onayla** der. Stokta **Çıkış** oluşur. Çalışan **Taleplerim**de **Onaylandı** görür.
4. Yanlış malzeme yazıldıysa şef **Reddet** der. Stok değişmez. Çalışan gerekirse yeni talep açar.

---

## 10. İSG ve diğer mevcut modüller

### Duyurular

**Admin ve şef**

1. **Duyurular** → **Yeni duyuru**
2. **Şantiye**, **Başlık**, **Metin** yazın. Üçü de zorunludur.
3. **Kaydet**

Duyuruyu seçilen şantiyeye bağlı herkes görür. Kaydedilen duyurunun şantiyesi değişmez. Listede **Düzenle** ve **Sil** vardır.

**Çalışan** aynı listedeki duyuruları okur; yazamaz, silemez.

Şantiye yoksa duyuru formu açılmaz. Admin’e **Yeni şantiye** kısayolu çıkar.

### Görevler

**Admin ve şef**

1. **Görevler** → **Yeni görev**
2. **Şantiye**, **Başlık**, **Açıklama**, **Son tarih**, **Atanan kişi** doldurun. Şantiye, başlık, son tarih ve atanan kişi zorunludur.
3. Kişi listesi, seçilen şantiyenin üyelerinden oluşur.
4. **Kaydet**

Görev, atanan çalışanın **Görevlerim** ekranında görünür. Kaydedilen görevin şantiyesi değişmez.

Listede **Durum** kutusu, **Düzenle** ve **Sil** vardır. Süzgeçler: **Şantiye**, **Durum**, **Kişi**.

**Çalışan** yalnızca kendi görevinin durumunu değiştirir.

### Faaliyet (günlük rapor)

Her şantiye için günde bir rapor tutulur. Aynı güne yeniden yazılırsa önceki özet değişir.

**Admin ve şef**

1. **Faaliyet** → **Rapor yaz**
2. **Şantiye**, **Tarih**, **Özet** yazın.
3. **Kaydet**

Listede **Düzenle**, aynı formu o şantiye ve tarihle açar. **Sil** raporu kaldırır.

Tek şantiye seçiliyken bugünün raporu yoksa **Bugün için faaliyet raporu yok.** uyarısı çıkar.

**Çalışan** raporları okur; yazamaz.

### Gelir-Gider (yalnızca Admin)

Şef ve çalışan bu menüyü görmez. Adres çubuğuna yazılsa bile kendi panellerine yönlendirilirler.

1. **Gelir-Gider** → **Yeni kayıt**
2. **Şantiye**, **Tür** (Gelir / Gider), **Tutar**, **Tarih**, **Kategori** zorunludur. **Not** isteğe bağlıdır.
3. Tutarı virgülle yazabilirsiniz: `1250,50`
4. **Kaydet**

Listede **Gelir toplamı**, **Gider toplamı** ve **Net** kartları vardır. **Şantiye**, **Başlangıç** ve **Bitiş** ile süzülür. Toplam, ilk 1000 kaydı kapsayabilir; bu durumda ekranda yazılır.

Satırda **Düzenle** ve **Sil** vardır.

### İş Güvenliği

Üç rol de **İş Güvenliği** menüsünü görür. Ekranın üstünde dört bölüm vardır: **Kontrol listesi**, **Tehlike**, **Olay**, **Düzeltici iş**. Altında uyarı durur: **Bu ekran resmî denetim veya yasal uygunluk belgesi değildir.**

#### Kontrol listesi

**Admin ve şef:** **Yeni liste** ile başlık ve maddeler yazılır. **Madde ekle** ile en fazla 30 madde olur. Her madde tek bir kontrolü anlatmalıdır. Kayıttan sonra yeni madde eklenmez; mevcut maddenin metni düzeltilir. Listede **Düzenle**, **Sil** ve durum (**Açık** / **Tamamlandı**) vardır. Tamamlanan madde varsa liste silinmez.

**Tüm roller:** listedeki madde için **Tamamla** düğmesine basabilir. Madde **Tamamlandı** olur.

**Çalışan** yeni liste açamaz, liste durumunu değiştiremez, silemez.

#### Tehlike

**Tüm roller** **Yeni bildirim** açabilir. Alanlar: **Şantiye**, **Başlık**, **Açıklama**, **Yer**, **Düzey** (Düşük, Orta, Yüksek). Düzey yalnızca izleme etiketidir. Kayıt **Açık** durumunda oluşur.

Durumu (**Açık**, **İnceleniyor**, **Kapatıldı**) yalnızca şef veya admin günceller. Çalışan durumu rozet olarak görür.

Tehlike kaydını düzenleme veya silme düğmesi yoktur.

#### Olay (kaza ve ramak kala)

**Tüm roller** **Yeni kayıt** açabilir. **Tür**: Kaza veya Ramak kala. Ramak kala, zarar doğmadan atlatılan olaydır. **Olay tarihi** bugünden ileri olamaz.

Durumu yalnızca şef veya admin günceller. Düzenleme ve silme düğmesi yoktur.

#### Düzeltici iş

**Admin ve şef** **Yeni iş** açar. İş bir tehlike veya kaza / ramak kala kaydına bağlanır. **Başlık**, **Atanan kişi** zorunludur. **Son tarih** isteğe bağlıdır.

Atanan kişi işin durumunu kendisi güncelleyebilir: **Bekliyor**, **Devam ediyor**, **Tamamlandı**.

**Çalışan** yalnızca kendisine atanan işleri görür ve kendi işinin durumunu değiştirir. Yeni iş açamaz.

Düzeltici iş, görev listesine yazılmaz. Düzenleme ve silme düğmesi yoktur.

### Örnek senaryo: tehlike ve düzeltici iş

1. Çalışan iskele yanında korkuluk olmadığını görür. **İş Güvenliği** → **Tehlike** → **Yeni bildirim** ile yeri ve düzeyi yazar.
2. Şef kaydı **İnceleniyor** yapar.
3. Şef **Düzeltici iş** → **Yeni iş** ile aynı tehlikeyi seçer, işi bir çalışana atar, son tarih verir.
4. Atanan çalışan **Düzeltici iş** listesinde kendi satırını görür ve durumu **Tamamlandı** yapar.
5. Şef tehlike kaydını **Kapatıldı** yapar.

---

## 11. Kayıt ekleme, görüntüleme, düzenleme ve silme

Aşağıdaki tablo yalnızca uygulamada gerçekten bulunan işlemleri gösterir. “Yok” yazan işlem için ekranda düğme yoktur.

| Kayıt | Görüntüle | Ekle | Düzenle | Sil / kaldır |
|---|---|---|---|---|
| Şantiye | Admin: tümü. Şef: bağlı olanlar. Çalışan: menü yok | Yalnızca Admin | Yalnızca Admin | Yalnızca Admin; ilişkili kayıt varsa silinmez |
| Personel | Admin: tümü. Şef: bağlı şantiye | Davet: Admin (şef veya çalışan), Şef (yalnızca çalışan). Admin ayrıca kimlik ile bağlayabilir | Yalnızca Admin | Hesap silinmez. Admin **Aktif** işaretini kaldırarak pasife alır. Şantiye bağı **Bağı kaldır** ile kalkar |
| Duyuru | Üç rol; çalışan yalnızca okur | Admin, şef | Admin, şef | Admin, şef |
| Görev | Admin ve şef: yetkili şantiye. Çalışan: kendi görevleri | Admin, şef | Admin, şef (içerik). Durum: Admin, şef ve görevin sahibi çalışan | Admin, şef |
| Faaliyet raporu | Üç rol; çalışan yalnızca okur | Admin, şef | Admin, şef (aynı gün üzerine yazılır) | Admin, şef |
| Malzeme kartı | Admin, şef | Admin, şef | Admin, şef (ad ve birim) | Admin, şef; stok geçmişi varsa silinmez |
| Stok hareketi | Admin, şef | Giriş ve düzeltme: Admin, şef. Onaylanan talep de çıkış yazar | Hareket silinmez; düzeltme yeni satırdır | Yok |
| Malzeme talebi | Admin ve şef: yetkili şantiye. Çalışan: kendi talepleri | Yalnızca çalışan | Yok | Yok. Karar: Admin veya şef onaylar / reddeder |
| Gelir-gider | Yalnızca Admin | Yalnızca Admin | Yalnızca Admin | Yalnızca Admin |
| Belge | Üç rol (bağlı şantiye) | Üç rol (şantiye seçiliyken) | Yok | Admin, şef |
| Kontrol listesi | Üç rol | Admin, şef | Admin, şef (başlık ve madde metni). Madde tamamlama: üç rol | Admin, şef; tamamlanan madde varsa silinmez |
| Tehlike | Üç rol | Üç rol | Durum: Admin, şef. İçerik düzenleme yok | Yok |
| Olay | Üç rol | Üç rol | Durum: Admin, şef. İçerik düzenleme yok | Yok |
| Düzeltici iş | Admin ve şef: yetkili şantiye. Çalışan: kendisine atananlar | Admin, şef | Durum: Admin, şef ve işin sahibi çalışan. İçerik düzenleme yok | Yok |

### Ortak kayıt adımları

**Eklemek**

1. İlgili menüyü açın.
2. **Yeni …**, **Rapor yaz**, **Davet gönder** veya **Çalışan davet et** düğmesine basın.
3. Zorunlu alanları doldurun.
4. **Kaydet** veya ilgili gönder düğmesine basın.
5. Başarı yazısı çıkar ve genellikle listeye dönülür.

**Görüntülemek**

Listeler tablo halindedir. Şantiye, durum veya kişi süzgeci varsa kullanın. Boş listede ne yapılacağı yazar. Örnek: **Bu şantiyede görev yok. Yeni görev ekleyin.**

**Düzenlemek**

Satırdaki **Düzenle** düğmesi formu açar. **Vazgeç** kaydetmeden listeye döner.

**Silmek**

1. Satırdaki **Sil** düğmesine basın.
2. **Emin misiniz?** penceresini okuyun.
3. Onay için yeniden **Sil**, vazgeçmek için **Vazgeç** seçin.

Bazı silmeler bilinçli olarak engellenir: ilişkili kaydı olan şantiye, stok geçmişi olan malzeme kartı, tamamlanan maddesi olan kontrol listesi.

---

## 12. Dosya yükleme ve görüntüleme

Üç rol de **Belgeler** menüsünü kullanır. Başlık **Belgeler**, açıklama **Şantiye fotoğrafları ve belgeleri.**dir.

### Yüklemek

1. **Belgeler** menüsüne girin.
2. Admin birden fazla şantiye görüyorsa ve **Tüm şantiyeler** seçiliyse şu uyarı çıkar: **Tüm şantiyelerin belgeleri listeleniyor. Belge yüklemek için filtreden tek bir şantiye seçin.**
3. Şantiye seçilince **Belge yükle** kartı açılır.
4. **Dosya** alanına tıklayın veya dosyayı bırakın. İpucu: **JPEG, PNG, WebP veya PDF. Üst sınır 20 MB.**
5. **Yükle** düğmesine basın.
6. **Belge yüklendi.** yazısı çıkar. Listede ad ve boyut görünür.

Kabul edilmeyen tür veya 20 MB üzeri dosya seçilirse yükleme başlamaz; alanın yanında hata yazılır.

Şantiye yoksa Admin **Henüz şantiye yok. Belge yüklemek için önce şantiye ekleyin.** görür. Şef veya çalışan bağlı değilse **Bağlı şantiye yok.** görür.

### Açmak

1. Listede ilgili satırda **Aç** düğmesine basın.
2. Dosya yeni sekmede açılır. Düğme kısa süre **Açılıyor** yazar.
3. Tarayıcı açılır pencereyi engellerse **Dosya açılamadı.** görünebilir. Açılır pencereye izin verip yeniden deneyin.

Dosyalar herkese açık bağlantıyla durmaz. **Aç** kısa süreli bir görüntüleme adresi üretir. Bu adresi kopyalayıp saklamak güvenilir bir paylaşım yolu değildir; süre dolunca çalışmaz.

### Silmek

Yalnızca Admin ve şantiye şefi satırda **Sil** görür. Soru: **“…” belgesi silinsin mi?** Çalışan silemez.

### Örnek senaryo: günlük fotoğraf

1. Şef **Belgeler**de “Kuzey Konut” şantiyesini seçer.
2. Sahadan çekilmiş bir JPEG seçer ve **Yükle** der.
3. Aynı şantiyedeki çalışan **Belgeler** listesinde dosyayı görür ve **Aç** ile bakar.
4. Yanlış dosya yüklendiyse şef **Sil** ile kaldırır. Çalışan yanlış dosyayı kendisi silemez; şefe veya Admin’e söyler.

---

## 13. Yetkilendirme ve güvenlik kuralları

Menüde bir işin görünmemesi tek başına güvenlik değildir. Asıl kural sunucudadır: her rol yalnızca yetkili olduğu kaydı okur veya yazar. Yine de ekranlar bu kurala göre düzenlenmiştir.

### Rol sınırları

- **Admin** tüm şantiyeleri görür. Gelir-gider yalnızca Admin’dedir.
- **Şantiye şefi** yalnızca bağlı olduğu şantiyeleri görür. Başka şantiyenin kaydı listelenmez.
- **Çalışan** görevde yalnızca kendi satırını görür ve yalnızca kendi görevinin durumunu günceller. Başkasının görevi, personel yönetimi ve finans kaydı ona kapalıdır.
- Yanlış panele gitmeye çalışırsanız uygulama sizi kendi rolünüzün paneline yönlendirir. Giriş yoksa giriş ekranına düşersiniz.

### Hesap kuralları

- Giriş e-posta ve parola iledir.
- Herkese açık kayıt kapalıdır.
- Hesabı Admin oluşturur veya davet eder. Şef yalnızca kendi şantiyesine çalışan davet eder.
- Pasif hesap giriş yapamaz.
- Parola düz metin olarak saklanmaz. Parola sıfırlama e-posta bağlantısıyladır.
- Parolanızı kimseyle paylaşmayın. Ekran görüntüsünde parola göstermeyin.

### Veri ve dosya kuralları

- Gelir-gider kayıtlarını şef ve çalışan okuyamaz.
- Dosya kovası özeldir. İndirme / açma kısa süreli adresledir.
- Kabul edilen dosyalar: JPEG, PNG, WebP, PDF. Üst sınır 20 MB.
- Üye olmadığınız şantiyenin dosyası açılmaz.

### Kullanıcıya dönen yetki mesajları

Yetkisiz bir işlemde genellikle şu yazılar çıkar:

- **Bu işlem için yetkiniz yok.**
- **Kayıt bulunamadı.**

Bu mesajlar bilerek kısadır. Tablo adı veya teknik ayrıntı göstermez.

### İyi kullanım

- İşiniz bitince **Çıkış** yapın.
- Davet e-postasını yalnızca ilgili kişiye iletin.
- Yanlış stok kaydını silmeye çalışmayın; **Düzeltme hareketi** kullanın.
- İş güvenliği kaydını resmî tutanak yerine koymayın. Ekrandaki uyarıyı dikkate alın.

---

## 14. Sık karşılaşılan sorunlar ve çözümleri

### Giriş yapılamıyor

**Belirti:** **E-posta veya parola hatalı.**  
**Ne yapın:** E-postayı ve parolayı kontrol edin. Caps Lock açık olmasın. Gerekirse **Parolamı unuttum** kullanın.

**Belirti:** **Hesabınız pasif.**  
**Ne yapın:** Admin’den hesabın yeniden **Aktif** yapılmasını isteyin. Şef bu işlemi yapamaz.

**Belirti:** **Giriş yapılamadı. Bağlantınızı kontrol edin.**  
**Ne yapın:** İnternet bağlantısını kontrol edip yeniden deneyin.

**Belirti:** Girişten sonra sürekli giriş ekranına dönülüyor.  
**Ne yapın:** Tarayıcıda çerezlerin açık olduğundan emin olun. Gizli pencerede deneyin. Sorun sürerse Admin’e bildirin.

### Parola bağlantısı gelmiyor veya çalışmıyor

**Belirti:** Sıfırlama istendi ama e-posta yok.  
**Ne yapın:** Adresi doğru yazdığınızdan emin olun. Gereksiz klasörüne bakın. Birkaç dakika bekleyin. Hâlâ yoksa Admin’e hesabın kayıtlı olup olmadığını sorun. Bu kılavuz gerçek bir e-posta adresi vermez.

**Belirti:** **Parola sıfırlama bağlantısı geçersiz.**  
**Ne yapın:** Giriş sayfasından yeni bağlantı isteyin. Eski e-postadaki bağlantıyı kullanmayın.

**Belirti:** **Parola en az 6 karakter olmalıdır.** veya **Parolalar aynı değil.**  
**Ne yapın:** İki alana aynı, en az 6 karakterlik parolayı yazın.

### Davet gelmedi veya kabul edilemiyor

**Belirti:** **Davet gönderilemedi.**  
**Ne yapın:** E-posta, ad, rol ve şantiyenin dolu olduğunu kontrol edin. Şef yalnızca çalışan davet edebilir ve yalnızca kendi şantiyesini seçebilir.

**Belirti:** **Bu e-posta zaten kayıtlı.**  
**Ne yapın:** Kişiye giriş yapmasını söyleyin. Gerekirse **Parolamı unuttum** kullansın. Admin, mevcut hesabı **Personeli düzenle** ile şantiyeye bağlayabilir.

**Belirti:** Davet bağlantısı parola ekranını açmıyor.  
**Ne yapın:** Bağlantının güncel davete ait olduğundan emin olun. Admin veya şeften yeni davet isteyin.

### Liste boş görünüyor

**Belirti:** **Bağlı şantiye yok.**  
**Ne yapın:** Şef veya çalışan iseniz Admin’in sizi şantiyeye bağlaması gerekir. Bağ kurulmadan görev, duyuru, stok ve belge görünmez.

**Belirti:** **Henüz şantiye yok.**  
**Ne yapın:** Admin iseniz önce **Yeni şantiye** ekleyin. Diğer kayıtlar şantiye olmadan açılamaz.

**Belirti:** Süzgeç açıkken kayıt yok.  
**Ne yapın:** **Şantiye**, **Durum** veya **Kişi** süzgecini temizleyin. **Tüm şantiyeler** / **Tüm durumlar** / **Tüm kişiler** seçin.

### Kayıt kaydedilmiyor

**Belirti:** Alanın altında kırmızı uyarı.  
**Ne yapın:** Zorunlu alanları doldurun. Miktar ve tutar sıfırdan büyük olmalıdır. Olay tarihi bugünden ileri olamaz.

**Belirti:** **Bu işlem için yetkiniz yok.**  
**Ne yapın:** Bu iş sizin rolünüze kapalıdır. Örnek: çalışan görev silemez, şef gelir-gider göremez, şef personel düzenleyemez.

**Belirti:** **Kayıt bulunamadı.**  
**Ne yapın:** Kayıt silinmiş veya sizin şantiye kapsamınızın dışında olabilir. Listeye dönüp yenileyin.

### Silinemiyor

**Belirti:** Şantiye, malzeme kartı veya kontrol listesi silinmiyor.  
**Ne yapın:** Bu beklenen bir korumadır. İlişkili kayıt, stok geçmişi veya tamamlanmış madde varsa silme durur. Kaydı silmek yerine durumu güncelleyin veya Admin’e danışın.

### Stok ve talep

**Belirti:** Stok formları görünmüyor.  
**Ne yapın:** **Stok** ekranında tek bir şantiye seçin. Önce malzeme kartı açın.

**Belirti:** Malzeme miktarını karttan değiştiremiyorum.  
**Ne yapın:** Bu bilinçlidir. **Stok** ekranından **Giriş yaz** veya **Düzeltme yaz** kullanın.

**Belirti:** Talep onaylanmıyor.  
**Ne yapın:** Stokta yeterli miktar olduğundan emin olun. Gerekirse önce stok girişi yazın. Karar verilmiş talep yeniden işlenmez.

**Belirti:** Çalışan olarak talep açamıyorum.  
**Ne yapın:** **Taleplerim** → **Yeni talep** kullanın. Bağlı şantiye yoksa Admin’e bildirin. Şef ve Admin talep oluşturmaz; onaylar.

### Belge açılmıyor veya yüklenmiyor

**Belirti:** **Dosya açılamadı.**  
**Ne yapın:** Açılır pencere iznini kontrol edin. **Aç** düğmesine yeniden basın.

**Belirti:** Dosya seçilince hata.  
**Ne yapın:** Yalnızca JPEG, PNG, WebP veya PDF kullanın. Boyut 20 MB’ı geçmesin.

**Belirti:** **Belge yükle** kartı yok.  
**Ne yapın:** Filtreden tek bir şantiye seçin.

### Yanlış panele düşüyorum

Ana sayfadaki panel bağlantısı sizi girişe götürür. Girişten sonra uygulama rolünüze göre yönlendirir. Çalışan hesabıyla Admin paneli açılmaz. Yanlış hesapla girdiyseniz **Çıkış** yapıp doğru hesapla girin.

### Yardım isterken

Admin’e veya şefe şunları söyleyin: hangi menüde olduğunuz, ekranda yazan kısa hata cümlesi, hangi şantiyede çalıştığınız. Parolanızı mesaja yazmayın.

---

*Bu kılavuz Saha360 uygulamasının mevcut ekranlarına göre yazılmıştır. Menü adı veya düğme metni değişirse kılavuz da güncellenmelidir.*
