# SAHA360

## Şantiyenizin Dijital Yönetim Merkezi

**Proje Makalesi**\
**Proje Adı:** Saha360\
**Proje Türü:** Web Tabanlı Şantiye Yönetim Sistemi\
**Program:** Yapay Zekâ Operatörlüğü\
**Danışman Öğretim Elemanı:** Öğr. Gör. Celal DEMİR

------------------------------------------------------------------------

## 1. Proje Özeti

Saha360, şantiyelerde yürütülen yönetim, takip ve koordinasyon
süreçlerini tek bir dijital platform üzerinden gerçekleştirmeyi
amaçlayan web tabanlı bir şantiye yönetim sistemidir. Proje; şantiye
yöneticilerinin, şantiye şeflerinin ve çalışanların kendi görev ve
yetkilerine uygun işlemleri aynı sistem üzerinden yürütebilmesini
hedeflemektedir.

Şantiyelerde personel, görev, malzeme, stok, günlük faaliyet ve maliyet
gibi bilgilerin farklı yöntemlerle takip edilmesi bilgi dağınıklığına ve
koordinasyon güçlüklerine neden olabilmektedir. Saha360, bu süreçleri
ortak bir platformda bir araya getirerek bilgilere daha düzenli
erişilmesini, işlemlerin takip edilebilmesini ve yöneticilerin daha
sağlıklı kararlar alabilmesini amaçlar.

Sistem bilgisayar, tablet ve telefon gibi farklı cihazlardan web
tarayıcısı aracılığıyla kullanılabilecek şekilde tasarlanacaktır.
Kullanıcılar sisteme hesaplarıyla giriş yapacak ve rollerine tanımlanan
yetkiler kapsamında işlem gerçekleştirecektir.

## 2. Problem Tanımı

Şantiye yönetimi; farklı görevlerin, çalışanların, malzemelerin, iş
programlarının ve günlük faaliyetlerin eş zamanlı olarak takip
edilmesini gerektiren kapsamlı bir süreçtir. Bu süreçlerde bilgilerin
defter, kâğıt belge, tablo veya birbirinden bağımsız dijital araçlar
üzerinden tutulması bazı sorunlara yol açabilir.

Saha360 projesinin ele aldığı temel problemler şunlardır:

-   **Bilgi dağınıklığı:** Şantiyeye ait kayıtların farklı yerlerde
    tutulması, gerekli bilgiye ulaşmayı zorlaştırabilir.
-   **Takip güçlüğü:** Çalışanlara verilen görevlerin durumu ve günlük
    faaliyetlerin düzenli izlenmesi zorlaşabilir.
-   **İletişim ve koordinasyon sorunları:** Yönetici, şantiye şefi ve
    çalışanlar arasındaki bilgi akışı düzenli yürümeyebilir.
-   **Malzeme ve stok kontrolü:** Malzeme ihtiyaçlarının, taleplerin ve
    stok bilgilerinin takip edilmesi zaman alabilir.
-   **Maliyet takibi:** Gelir ve gider bilgilerinin düzenli
    kaydedilmemesi bütçe durumunun izlenmesini güçleştirebilir.
-   **Raporlama ihtiyacı:** Günlük çalışmaların ve proje ilerlemesinin
    geçmiş kayıtlarla birlikte değerlendirilmesi zorlaşabilir.

Bu problemlerin tamamının her şantiyede aynı ölçüde yaşandığı
varsayılmamaktadır. Saha360, söz konusu süreçleri dijital ortamda
düzenleyerek bu tür güçlükleri azaltmaya yönelik bir çözüm olarak
tasarlanmıştır.

## 3. Projenin Amacı ve Hedefleri

Saha360'ın temel amacı, şantiye yönetiminde ihtiyaç duyulan temel takip
ve koordinasyon işlemlerini tek bir web uygulamasında toplamaktır.

Projenin hedefleri şunlardır:

1.  Şantiye bilgilerinin merkezi ve düzenli bir sistemde tutulmasını
    sağlamak.
2.  Kullanıcıların görev ve sorumluluklarına göre farklı yetkilerle
    sisteme erişmesini sağlamak.
3.  Personel ve görev takibini kolaylaştırmak.
4.  Günlük faaliyetlerin kayıt altına alınmasını ve geçmiş kayıtların
    incelenebilmesini sağlamak.
5.  Malzeme talepleri ile stok bilgilerinin takip edilmesine yardımcı
    olmak.
6.  Gelir ve gider kayıtlarını düzenli biçimde yönetilebilir hâle
    getirmek.
7.  Proje ilerlemesini özetleyen rapor ve istatistikler sunmak.
8.  Bilgisayar ve mobil cihazlardan erişilebilen, anlaşılır bir
    kullanıcı arayüzü geliştirmek.

## 4. Çözüm Mimarisi

Saha360, istemci-sunucu yaklaşımına dayalı web uygulaması olarak
geliştirilecektir. Kullanıcı arayüzü React ve TypeScript ile
hazırlanacaktır. Arayüzün geliştirme ve derleme süreçlerinde Vite,
görsel düzeninde Tailwind CSS kullanılacaktır.

Kullanıcı hesapları, kimlik doğrulama ve uygulama verilerinin yönetimi
için Supabase altyapısından yararlanılacaktır. Supabase'in ilişkisel
veritabanı altyapısı olan PostgreSQL üzerinde kullanıcı, şantiye,
personel, görev, faaliyet, malzeme ve mali kayıtlarına yönelik veri
yapıları oluşturulacaktır. Grafik ve istatistiklerin sunulmasında
Recharts kütüphanesi kullanılacaktır.

Uygulama, kullanıcı girişinden sonra hesabın rolünü ve erişim
yetkilerini kontrol ederek ilgili panele yönlendirecektir. Yetkilendirme
yalnızca arayüzde menüleri gizlemekle sınırlı olmayacak; veritabanı
erişim kurallarıyla da desteklenecektir. Böylece kullanıcıların yalnızca
izin verilen verilere erişmesi hedeflenecektir.

### 4.1. Kullanıcı Rolleri

Sistemde üç temel kullanıcı rolü bulunacaktır:

**1. Yönetici (Admin)**

Yönetici, sistemin genel yönetiminden sorumlu kullanıcıdır. Yetkileri
kapsamında şantiyeleri ve kullanıcıları yönetebilir, şantiye şefleri ile
çalışan hesaplarını oluşturabilir veya düzenleyebilir, genel kayıtları
ve raporları inceleyebilir. Finansal kayıtlar gibi hassas alanlara
erişim yönetici yetkisiyle sınırlandırılacaktır.

**2. Şantiye Şefi**

Şantiye şefi, sorumlu olduğu şantiyenin günlük işleyişini takip eder.
Yetkisi dâhilinde çalışanları ve görevleri görüntüleyebilir, görev
atayabilir, günlük faaliyet kayıtları oluşturabilir, malzeme taleplerini
takip edebilir ve şantiyenin ilerleme durumunu inceleyebilir. Şantiye
şefinin erişimi yalnızca sorumlu olduğu şantiye ve kendisine verilen
yetkilerle sınırlandırılacaktır.

**3. Çalışan**

Çalışan, kendisine atanan görevleri görüntüleyebilir ve görev durumunu
güncelleyebilir. Ayrıca çalışma bilgilerini inceleyebilir, sistemde izin
verilen duyuruları görebilir ve malzeme talebi oluşturabilir. Çalışan
hesabı yönetim ve diğer çalışanların özel bilgilerine erişemeyecektir.

### 4.2. Temel Modüller

Sistemin geliştirilmesi planlanan temel modülleri aşağıdaki gibidir:

-   **Şantiye Yönetimi:** Şantiyelerin temel bilgilerinin ve proje
    durumlarının yönetilmesi.
-   **Personel Yönetimi:** Çalışan kayıtlarının ve görev dağılımlarının
    takip edilmesi.
-   **Görev Yönetimi:** Görev oluşturma, personele atama ve görev
    durumlarının izlenmesi.
-   **Günlük Faaliyet Takibi:** Şantiyede yapılan çalışmaların tarih ve
    açıklama bilgileriyle kaydedilmesi.
-   **Malzeme ve Stok Yönetimi:** Malzeme kayıtlarının, stok
    bilgilerinin ve taleplerin takip edilmesi.
-   **Gelir-Gider Takibi:** Şantiyeye ait gelir ve gider kayıtlarının
    yetkili kullanıcılar tarafından yönetilmesi.
-   **Raporlama ve İstatistik:** Faaliyet, görev, stok ve mali
    kayıtların özetlenmesi ve grafiklerle gösterilmesi.
-   **Dosya ve Fotoğraf Yönetimi:** İhtiyaç duyulan belge ve saha
    fotoğraflarının ilgili kayıtlarla ilişkilendirilmesi.

Bu modüller proje kapsamındaki hedefleri ifade etmektedir. Modüllerin
uygulanma sırası ve ayrıntılı işlevleri geliştirme yol haritasında
netleştirilecektir.

### 4.3. Teknoloji Altyapısı

Projede kullanılması planlanan temel teknolojiler şunlardır:

  Teknoloji      Kullanım Amacı
  -------------- --------------------------------------------------------
  React          Web kullanıcı arayüzünün geliştirilmesi
  TypeScript     Tür güvenliği sağlayan uygulama geliştirme dili
  Vite           Geliştirme ve derleme ortamı
  Tailwind CSS   Arayüz tasarımı ve stillendirme
  Supabase       Kimlik doğrulama, veri ve dosya altyapısı
  PostgreSQL     İlişkisel veritabanı
  Recharts       Grafik ve istatistiklerin gösterilmesi
  GitHub         Kaynak kod yönetimi ve sürüm takibi
  Vercel         Web uygulamasının yayınlanması için planlanan platform

Kullanılacak paket ve araçların kesin sürüm numaraları, geliştirme
ortamı kurulurken yol haritası aşamasında belirlenecek ve proje
dokümantasyonuna kaydedilecektir.

## 5. Hedef Kitle

Saha360'ın hedef kitlesi, şantiye süreçlerinde görev alan ve bu
süreçlerin takibine ihtiyaç duyan kişi ve işletmelerdir.

-   **İnşaat firmaları:** Bir veya birden fazla şantiyedeki temel
    yönetim süreçlerini merkezi olarak takip etmek isteyen işletmeler.
-   **Şantiye yöneticileri:** Projelerin genel durumunu, kayıtlarını ve
    raporlarını incelemek isteyen yetkililer.
-   **Şantiye şefleri:** Günlük faaliyetleri, çalışanları, görevleri ve
    malzeme ihtiyaçlarını yönetmek isteyen saha sorumluları.
-   **Şantiye çalışanları:** Kendilerine atanan görevleri ve ilgili
    duyuruları takip etmek isteyen personel.

Sistemin kullanıcı arayüzü, farklı teknik bilgi seviyelerine sahip
kullanıcıların temel işlemleri kolayca gerçekleştirebilmesi hedefiyle
sade ve anlaşılır biçimde tasarlanacaktır.

## 6. Projeden Beklenen Kazanımlar

Saha360'ın geliştirilmesiyle aşağıdaki kazanımların elde edilmesi
beklenmektedir:

1.  **Merkezi bilgi yönetimi:** Şantiye kayıtlarının tek bir platformda
    düzenli tutulması.
2.  **Zaman tasarrufu:** Bilgi arama ve kayıt takibi için harcanan
    sürenin azaltılmasına yardımcı olunması.
3.  **Daha iyi koordinasyon:** Yönetici, şantiye şefi ve çalışan
    arasındaki görev ve bilgi akışının düzenlenmesi.
4.  **Görevlerin izlenebilirliği:** Görevlerin kimlere atandığının ve
    hangi durumda olduğunun takip edilebilmesi.
5.  **Stok kontrolünün kolaylaşması:** Malzeme kayıtları ve taleplerinin
    daha düzenli izlenmesi.
6.  **Mali görünürlük:** Yetkili kullanıcıların gelir ve gider
    kayıtlarını inceleyebilmesi.
7.  **Raporlama kolaylığı:** Günlük faaliyetlerin ve proje durumunun
    kayıtlar üzerinden değerlendirilebilmesi.
8.  **Erişilebilirlik:** Sistemin internet bağlantısı bulunan farklı
    cihazlardan kullanılabilmesi.
9.  **Yetki kontrollü kullanım:** Kullanıcıların görevlerine uygun
    ekranlara ve verilere erişebilmesi.

Bu kazanımlar projenin hedeflediği sonuçlardır. Gerçekleşme düzeyleri,
geliştirme ve test aşamalarında uygulamanın işlevleri üzerinden
değerlendirilecektir.

## 7. Güvenlik ve Kullanıcı Deneyimi Yaklaşımı

Saha360'da kullanıcı hesaplarının güvenli yönetimi ve verilerin yetkisiz
erişime karşı korunması temel tasarım ilkelerindendir. Kullanıcılar
kimlik doğrulama ile sisteme giriş yapacak, rol ve şantiye bazlı
yetkilendirme kuralları uygulanacaktır. Veritabanında uygun erişim
politikaları oluşturulacak; hassas bilgilerin yalnızca yetkili
kullanıcılar tarafından görüntülenmesi sağlanacaktır.

Arayüzün bilgisayar, tablet ve telefon ekranlarına uyumlu olması
hedeflenmektedir. Menülerin ve işlem adımlarının anlaşılır olması,
kullanıcıların ihtiyaç duydukları bilgilere kolayca ulaşabilmesi ve
işlemler sırasında açık geri bildirimler alabilmesi gözetilecektir.

Performans açısından gereksiz veri yüklemelerinden kaçınılması, ihtiyaç
duyulan verilerin uygun şekilde sorgulanması ve uygulamanın farklı
kullanım senaryolarında test edilmesi planlanmaktadır.

## 8. Projenin Kapsamı ve Sınırları

Saha360, şantiye yönetiminin temel dijital takip ihtiyaçlarına odaklanan
bir web uygulaması olarak planlanmaktadır. Projenin kapsamı; kullanıcı
ve yetki yönetimi, şantiye kayıtları, personel ve görev takibi, günlük
faaliyetler, malzeme ve stok işlemleri, gelir-gider kayıtları ve
raporlama modülleridir.

Proje kapsamında geliştirilmeyen veya ayrıca planlanmayan profesyonel
muhasebe, bordro, resmî mevzuat işlemleri, gelişmiş satın alma
entegrasyonları ve üçüncü taraf kurumsal sistem bağlantıları varmış gibi
sunulmayacaktır. Bu tür özellikler, temel sistem tamamlandıktan sonra
ihtiyaç ve zaman durumuna göre değerlendirilebilir.

Saha360'ın amacı mevcut tüm şantiye yönetim yazılımlarının yerini
aldığını iddia etmek değil; belirlenen kapsam dâhilinde şantiye
süreçlerinin daha düzenli ve izlenebilir yürütülmesine yardımcı olan bir
çözüm geliştirmektir.

## 9. Sonuç

Saha360, şantiye yönetiminde karşılaşılabilen bilgi dağınıklığı, görev
takibi, malzeme kontrolü, iletişim ve raporlama güçlüklerini azaltmak
amacıyla tasarlanan web tabanlı bir yönetim sistemidir.

Yönetici, şantiye şefi ve çalışan rollerinin farklı yetkilerle aynı
platformda buluşması sayesinde şantiye süreçlerinin daha düzenli
yürütülmesi hedeflenmektedir. Personel, görev, günlük faaliyet, malzeme,
stok ve mali kayıtların tek sistemde toplanması; bilgiye erişimi ve
süreçlerin izlenmesini kolaylaştıracaktır.

Proje sonunda güvenli, anlaşılır, farklı cihazlardan erişilebilir ve
geliştirilmeye açık bir şantiye yönetim uygulaması ortaya çıkarılması
amaçlanmaktadır. Saha360, şantiye süreçlerini dijitalleştirerek yönetim
ve saha ekipleri arasındaki koordinasyonu güçlendirmeyi hedeflemektedir.

------------------------------------------------------------------------

**Proje Adı:** Saha360 -- Şantiyenizin Dijital Yönetim Merkezi\
**Belge:** PROJE_MAKALESI.md\
**Belge Durumu:** Proje tasarım ve planlama aşaması
