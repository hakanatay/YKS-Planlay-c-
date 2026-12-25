// Örnek soru tipleri (sorular bu uygulama için yazıldı, ÖSYM sorusu değildir).
// Satır: konu adı § soru tipi § nasıl yaklaşılır § soru § çözüm adımları (¦ ile)
(globalThis.L.EXAMPLE_TEXT ||= []).push(`
Temel Kavramlar§En büyük / en küçük değer§Koşulları yaz (tam sayı mı, pozitif mi, farklı mı). Toplam sabitse çarpım, sayılar birbirine yakınken en büyüktür.§a ve b pozitif tam sayı, a + b = 11 ise a·b en çok kaçtır?§Sayılar birbirine yakın seçilir: 5 ve 6 ¦ 5·6 = 30
Temel Kavramlar§Tek–çift yorumu§Harflere değer vermek yerine "tek + tek = çift" kurallarını kullan.§a tam sayı ise 4a + 3 tek midir, çift midir?§4a her zaman çifttir ¦ çift + tek = tek
Sayı Basamakları§Çözümleme§Harfli sayıyı hemen 10a + b biçiminde aç.§İki basamaklı ab sayısı ile ters çevrilmişi ba arasındaki fark 36 ise a − b kaçtır?§ab − ba = (10a + b) − (10b + a) = 9a − 9b ¦ 9(a − b) = 36 ¦ a − b = 4
Bölme ve Bölünebilme§Bilinmeyen rakam§Bölünebilme kuralını yaz, rakamın 0–9 arasında olduğunu unutma.§Dört basamaklı 52a4 sayısı 9 ile tam bölünüyorsa a kaçtır?§Rakamlar toplamı 5 + 2 + a + 4 = 11 + a ¦ 9'un katı olmalı: 11 + a = 18 ¦ a = 7
EBOB – EKOK§Birlikte tekrar§"Yine aynı anda" görürsen EKOK al.§Bir zil 12, diğeri 18 dakikada bir çalıyor. Birlikte çaldıktan kaç dakika sonra yine birlikte çalarlar?§12 = 2²·3, 18 = 2·3² ¦ EKOK = 2²·3² = 36 dakika
EBOB – EKOK§Eşit parçalara bölme§"En büyük eş parça / en az sayıda" görürsen EBOB al.§24 m ve 36 m'lik iki ip, hiç artmadan eşit ve olabildiğince uzun parçalara kesilirse kaç parça olur?§EBOB(24, 36) = 12 m ¦ 24/12 + 36/12 = 2 + 3 = 5 parça
Rasyonel Sayılar§İşlem sırası§İçten dışa çöz: önce parantez, sonra bölme-çarpma.§(1/2 + 1/3) ÷ 5/12 kaçtır?§1/2 + 1/3 = 3/6 + 2/6 = 5/6 ¦ 5/6 ÷ 5/12 = 5/6 · 12/5 = 2
Basit Eşitsizlikler§Negatifle bölme§x'i yalnız bırak; negatif sayıya böldüğün anda işareti çevir.§−3x + 4 > 19 eşitsizliğini sağlayan en büyük tam sayı kaçtır?§−3x > 15 ¦ −3'e böl, yön döner: x < −5 ¦ En büyük tam sayı −6
Mutlak Değer§Mutlak değerli denklem§İçi hem artı hem eksi sonuca eşitle; iki çözüm çıkar.§|2x − 1| = 7 denkleminin çözümlerinin toplamı kaçtır?§2x − 1 = 7 ise x = 4 ¦ 2x − 1 = −7 ise x = −3 ¦ Toplam 1
Üslü Sayılar§Tabanları eşitleme§Her sayıyı aynı tabanın kuvveti olarak yaz, sonra üsleri eşitle.§4^(x+1) = 8^x ise x kaçtır?§4 = 2², 8 = 2³ ¦ 2^(2x+2) = 2^(3x) ¦ 2x + 2 = 3x, x = 2
Köklü Sayılar§Kök dışına çıkarma§Kök içini "tam kare × sayı" diye ayır.§√75 − √27 + √12 kaçtır?§√75 = 5√3, √27 = 3√3, √12 = 2√3 ¦ 5√3 − 3√3 + 2√3 = 4√3
Çarpanlara Ayırma§Sadeleştirme§Pay ve paydayı ayrı ayrı çarpanlarına ayır; yalnız çarpanlar sadeleşir, toplanan terimler sadeleşmez.§(x² − 9) / (x² + 5x + 6) ifadesinin sade hali nedir?§x² − 9 = (x − 3)(x + 3) ¦ x² + 5x + 6 = (x + 2)(x + 3) ¦ (x + 3) sadeleşir: (x − 3)/(x + 2)
Oran Orantı§k yöntemi§Oranı a = 2k gibi yaz, verilen bilgiyle k'yı bul.§a/b = 3/5 ve a + b = 40 ise b kaçtır?§a = 3k, b = 5k ¦ 8k = 40, k = 5 ¦ b = 25
Denklem Çözme§Kesirli denklem§Paydaların EKOK'u ile her terimi çarpıp kesirlerden kurtul.§x/3 + x/4 = 14 ise x kaçtır?§Her terimi 12 ile çarp: 4x + 3x = 168 ¦ 7x = 168, x = 24
Problemler§Genel problem§İsteneni x yap, cümleyi sırayla denkleme çevir, bulduğunu soruya geri koyup kontrol et.§Bir sınıfta kızlar erkeklerden 6 fazla, toplam 34 öğrenci var. Kaç kız vardır?§Erkek x, kız x + 6 ¦ 2x + 6 = 34, x = 14 ¦ Kız 20
Sayı Problemleri§Cümleyi çevirme§"Fazlasının katı" ile "katının fazlası"nı ayır.§Bir sayının 3 fazlasının 2 katı 20 ise sayı kaçtır?§2(x + 3) = 20 ¦ x + 3 = 10, x = 7
Kesir Problemleri§Kalanın kesri§"Kalanın" dendiğinde ikinci kesri ilk harcamadan sonra kalana uygula. Bütüne paydaların katı bir değer ver.§Parasının 1/3'ünü, sonra kalanın 1/4'ünü harcayan Ali'nin 60 lirası kaldı. Başta kaç lirası vardı?§Başta 6x olsun; 2x harcanır, 4x kalır ¦ 4x'in 1/4'ü x harcanır, 3x kalır ¦ 3x = 60, x = 20, başta 120 lira
Yaş Problemleri§Yıllar geçince§n yıl sonra herkesin yaşı n artar; yaş farkı değişmez.§Anne 36, kızı 8 yaşında. Kaç yıl sonra annenin yaşı kızınınkinin 3 katı olur?§36 + n = 3(8 + n) ¦ 36 + n = 24 + 3n ¦ n = 6
Yüzde Problemleri§Art arda artış / indirim§Başlangıca 100 de; yüzdeler her seferinde o anki değer üzerinden alınır.§Bir ürüne %20 zam, sonra %20 indirim yapılırsa fiyat nasıl değişir?§100 → 120 ¦ 120'nin %20'si 24, fiyat 96 ¦ %4 azalır
Kar Zarar Problemleri§Maliyetten satışa§Kâr ve zarar yüzdesi aksi söylenmedikçe maliyet üzerindendir; maliyete 100x de.§%25 kârla 250 liraya satılan malın maliyeti kaçtır?§Maliyet 100x, satış 125x ¦ 125x = 250, x = 2 ¦ Maliyet 200 lira
Karışım Problemleri§Karışım yüzdesi§Yalnız saf maddeyi topla, toplam karışıma böl.§%20'lik 300 g tuzlu su ile %40'lık 100 g tuzlu su karışırsa yeni yüzde kaç olur?§Tuz: 60 g + 40 g = 100 g ¦ Toplam 400 g ¦ 100/400 = %25
Hareket Problemleri§Karşılıklı hareket§Zıt yönde hızlar toplanır, aynı yönde farkı alınır.§Aralarında 300 km olan iki araç 60 ve 90 km/sa hızla birbirine doğru yola çıkıyor. Kaç saatte karşılaşırlar?§Yaklaşma hızı 60 + 90 = 150 km/sa ¦ 300 / 150 = 2 saat
İşçi Problemleri§Birlikte çalışma§Herkesin 1 günde yaptığı kısmı kesir olarak yazıp topla.§Ayşe bir işi 6 günde, Can 12 günde yapıyor. Birlikte kaç günde bitirirler?§1/6 + 1/12 = 3/12 = 1/4 ¦ Günde dörtte biri biter: 4 gün
Tablo-Grafik Problemleri§Grafikten oran§Önce eksenlerin ve dilimlerin neyi ölçtüğünü oku; daire grafiğinde 360° bütündür.§Daire grafiğinde matematik dilimi 90°, toplam 80 öğrenci. Matematik seçen kaç kişi?§90/360 = 1/4 ¦ 80 · 1/4 = 20
Rutin Olmayan Problemleri§Örüntü bulma§Küçük durumları yaz, tekrar eden düzeni bul, bölümden kalanı kullan.§Kırmızı, mavi, sarı diye tekrar eden dizide 50. boncuk ne renktir?§Düzen 3'te bir tekrar eder ¦ 50 = 3·16 + 2 ¦ 2. renk: mavi
Kümeler§İki küme§Venn şeması çiz, ortadaki bölgeden başlayarak doldur.§30 kişilik sınıfta 18 kişi futbol, 15 kişi basketbol oynuyor, 7 kişi ikisini de. Hiçbirini oynamayan kaç kişi?§En az birini oynayan 18 + 15 − 7 = 26 ¦ 30 − 26 = 4
Mantık§Bileşik önerme§Önce küçük parçaların doğruluk değerini bul, sonra bağlaç kuralını uygula.§p doğru, q yanlış ise (p ⇒ q) veya p önermesinin değeri nedir?§p ⇒ q: doğrudan yanlışa gidilmiş, yanlış (0) ¦ 0 veya 1 = 1 (doğru)
Fonksiyonlar§Değer bulma ve bileşke§İçteki fonksiyondan başla.§f(x) = 2x + 1, g(x) = x² ise f(g(3)) kaçtır?§g(3) = 9 ¦ f(9) = 19
Fonksiyonlar§Kaydırılmış girdi§f(2x − 1) gibi ifadede parantezin içini istenen sayıya eşitleyip x'i bul.§f(2x − 1) = 3x + 4 ise f(5) kaçtır?§2x − 1 = 5, x = 3 ¦ f(5) = 3·3 + 4 = 13
Polinomlar§Kalan bulma§Böleni sıfır yapan x'i P(x)'te yerine yaz.§P(x) = x³ − 2x + 5 polinomunun x − 2 ile bölümünden kalan kaçtır?§x = 2 ¦ P(2) = 8 − 4 + 5 = 9
2.Dereceden Denklemler§Kök toplamı ve çarpımı§Kökleri tek tek bulmadan −b/a ve c/a kullan.§x² − 6x + 4 = 0 denkleminin kökleri m ve n ise 1/m + 1/n kaçtır?§m + n = 6, m·n = 4 ¦ 1/m + 1/n = (m + n)/(mn) = 3/2
Binom§Belirli terim§Genel terimi yaz, x'in üssünü istenene eşitle.§(x + 2)⁵ açılımında x³'lü terimin katsayısı kaçtır?§x³ için r = 2: C(5,2)·x³·2² ¦ 10·4 = 40
Permütasyon ve Kombinasyon§Seçme mi sıralama mı§"Seçilenlerin yeri/görevi farklı mı?" diye sor. Farklı değilse kombinasyon.§5 kişiden 2 kişilik ekip kaç farklı şekilde seçilir? Biri başkan biri yardımcı olsaydı?§Ekip: C(5,2) = 10 ¦ Görevli: P(5,2) = 5·4 = 20
Olasılık§En az bir§"En az bir" sorularında "hiç olmaması"nı hesaplayıp 1'den çıkar.§İki zar atılıyor. En az birinin 6 gelme olasılığı nedir?§Hiç 6 gelmemesi 5/6 · 5/6 = 25/36 ¦ 1 − 25/36 = 11/36
Veri – İstatistik§Medyan ve ortalama§Medyan için önce mutlaka sırala.§7, 3, 9, 3, 8 verilerinin medyanı ve ortalaması nedir?§Sıralı: 3, 3, 7, 8, 9; medyan 7 ¦ Toplam 30, ortalama 6
Karmaşık Sayılar§i'nin kuvveti§Üssü 4'e böl, kalana bak.§i²³ kaçtır?§23 = 4·5 + 3 ¦ i³ = −i
2.Dereceden Eşitsizlikler§İşaret tablosu§Kökleri bul; baş katsayı pozitifse iki kökün arası negatiftir.§x² − 5x + 6 < 0 eşitsizliğinin çözümü nedir?§(x − 2)(x − 3) = 0, kökler 2 ve 3 ¦ Kökler arası negatif: 2 < x < 3
Parabol§Tepe noktası§r = −b/2a bulup fonksiyonda yerine koy.§f(x) = x² − 4x + 7 en küçük değerini kaçta alır ve kaçtır?§r = 4/2 = 2 ¦ f(2) = 4 − 8 + 7 = 3
Trigonometri§Oranlardan diğerini bulma§Dik üçgen çiz, verilen oranı kenarlara yaz, üçüncü kenarı Pisagor'la bul.§x dar açı ve sin x = 5/13 ise tan x kaçtır?§Karşı 5, hipotenüs 13 ¦ Komşu √(169 − 25) = 12 ¦ tan x = 5/12
Trigonometri§Toplam formülü§Açıyı 30, 45, 60'ın toplamı/farkı olarak yaz.§sin75° kaçtır?§75 = 45 + 30 ¦ sin45·cos30 + cos45·sin30 ¦ (√6 + √2)/4
Logaritma§Logaritmalı denklem§Tanıma çevir ve logaritması alınan sayının pozitif olduğunu kontrol et.§log₂(x − 1) = 3 ise x kaçtır?§x − 1 = 2³ = 8 ¦ x = 9 (x − 1 > 0 sağlanır)
Diziler§Aritmetik dizide terim§İki terim verilince aradaki fark kadar d eklenmiştir.§Aritmetik dizide a₃ = 10, a₇ = 26 ise a₁₀ kaçtır?§a₇ − a₃ = 4d = 16, d = 4 ¦ a₁₀ = a₇ + 3d = 38
Limit§0/0 belirsizliği§Çarpanlara ayırıp sıfır yapan çarpanı sadeleştir.§lim (x→3) (x² − 9)/(x − 3) kaçtır?§(x − 3)(x + 3)/(x − 3) = x + 3 ¦ 6
Türev§En büyük / en küçük§Türevi sıfıra eşitle, işaretine bakıp tepe mi dip mi olduğuna karar ver.§f(x) = x³ − 3x fonksiyonunun yerel en küçük değeri kaçtır?§f'(x) = 3x² − 3 = 0, x = ±1 ¦ x = 1'de türev − 'den + 'ya geçer ¦ f(1) = −2
İntegral§Belirli integral§Ters türevi al, üst sınır değerinden alt sınır değerini çıkar.§∫ (0'dan 2'ye) (3x² + 1) dx kaçtır?§F(x) = x³ + x ¦ F(2) − F(0) = 10 − 0 = 10
Doğruda Açı§Zikzak§Köşeden paralel çiz; açı iki parçaya ayrılır ve her parça bir paralelle iç ters olur.§Paralel iki doğru arasında kırık çizginin doğrularla yaptığı açılar 35° ve 45° ise köşedeki açı kaçtır?§Köşeden paralel çiz ¦ Parçalar 35° ve 45° ¦ Toplam 80°
Üçgende Açı§Dış açı§Dış açıyı görünce karşıdaki iki iç açıyı topla.§Üçgenin bir dış açısı 110°, komşu olmayan iç açılardan biri 45° ise diğeri kaçtır?§110 = 45 + x ¦ x = 65°
Ek Çizimler§Dik indirme§30°, 45°, 60° varsa o açının köşesinden değil, karşısından dik indirip açıyı koru.§AB = 8, AC = 5 ve aradaki açı 30° ise üçgenin alanı kaçtır?§B'den AC'ye dik indir ¦ 30° karşısı: h = 8/2 = 4 ¦ Alan = 5·4/2 = 10
Özel Üçgenler§30-60-90§Önce 30°'nin karşısındaki kenarı bul; diğerleri ona bağlıdır.§30-60-90 üçgeninde hipotenüs 10 ise uzun dik kenar kaçtır?§30° karşısı 10/2 = 5 ¦ 60° karşısı 5√3
Dik Üçgen§Öklid§Dik köşeden yükseklik inmişse h² = p·k dene.§Hipotenüse ait yükseklik hipotenüsü 4 ve 9'a ayırıyorsa yükseklik kaçtır?§h² = 4·9 = 36 ¦ h = 6
İkizkenar Üçgen§Tabana dikme§Tepeden dik indir; taban ikiye bölünür ve Pisagor kullanılır.§Kenarları 13, 13, 10 olan üçgenin alanı kaçtır?§Taban yarısı 5 ¦ h = √(169 − 25) = 12 ¦ Alan 10·12/2 = 60
Eşkenar Üçgen§Alan§a²√3/4 formülü ya da yükseklikten git.§Yüksekliği 3√3 olan eşkenar üçgenin alanı kaçtır?§a√3/2 = 3√3, a = 6 ¦ Alan 36√3/4 = 9√3
Açıortay§Açıortay teoremi§Komşu kenar oranını karşı kenardaki parçalara aktar.§AB = 6, AC = 9, BC = 10 ve AD açıortay ise BD kaçtır?§BD/DC = 6/9 = 2/3 ¦ BD = 10·2/5 = 4
Kenarortay§2 : 1 oranı§Ağırlık merkezi geçiyorsa kenarortayı 3 eş parça gibi yaz.§Kenarortay uzunluğu 12 ise ağırlık merkezinin köşeye uzaklığı kaçtır?§Köşeden merkeze 2 parça, merkezden kenara 1 parça ¦ 12·2/3 = 8
Üçgende Eşlik – Benzerlik§Paralel doğru§Küçük ve büyük üçgeni ayrı çiz, karşılıklı kenarları eşleştir. Küçüğün kenarı büyüğün tamamına oranlanır.§ABC'de DE ∥ BC, AD = 2, DB = 4, DE = 3 ise BC kaçtır?§AD/AB = 2/6 = 1/3 ¦ DE/BC = 1/3 ¦ BC = 9
Açı – Kenar Bağıntıları§Üçgen eşitsizliği§Bilinmeyen kenarı diğer ikisinin farkı ile toplamı arasına yaz.§Kenarları 4, 9 ve x olan üçgende x kaç farklı tam sayı olabilir?§9 − 4 < x < 9 + 4, yani 5 < x < 13 ¦ 6…12: 7 değer
Üçgende Alan§Alan oranı§Tepe noktası ortaksa alanları taban oranıyla paylaştır.§ABC'nin alanı 30, BC üzerindeki D için BD = 2, DC = 3. ABD'nin alanı kaçtır?§Yükseklik ortak ¦ 30·2/5 = 12
Üçgende Merkezler§İç teğet yarıçapı§Alan = u·r; alanı başka yoldan bulup r'yi çek.§Kenarları 6, 8, 10 olan üçgenin iç teğet çember yarıçapı kaçtır?§Dik üçgen, alan 24 ¦ u = 12 ¦ r = 24/12 = 2
Çokgenler§Düzgün çokgen§Dış açıdan gitmek kısadır: dış açı = 360/n.§Bir iç açısı 156° olan düzgün çokgen kaç kenarlıdır?§Dış açı 24° ¦ 360/24 = 15
Dörtgenler§Dik köşegenler§Köşegenler dikse karşı kenarların kareleri toplamı eşittir.§Köşegenleri dik dörtgende ardışık kenarlar 3, 4, 6 ise dördüncü kenar d nedir?§3² + 6² = 4² + d² ¦ d² = 29, d = √29
Özel Dörtgenler§Tanıma§Verilen köşegen özelliklerinden şekli belirle, sonra formülünü uygula.§Köşegenleri eşit, dik ve birbirini ortalayan dörtgenin köşegeni 8 ise alanı kaçtır?§Bu bir karedir ¦ Alan = köşegen²/2 = 32
Deltoid§Alan§Köşegen çarpımının yarısı.§Köşegenleri 10 ve 6 olan deltoidin alanı kaçtır?§10·6/2 = 30
Paralelkenar§İki yükseklik§Alan tektir: a·hₐ = b·h_b.§Kenarları 10 ve 8 olan paralelkenarda uzun kenara ait yükseklik 4 ise diğer yükseklik kaçtır?§Alan 10·4 = 40 ¦ 40/8 = 5
Eşkenar Dörtgen§Köşegenden kenar§Köşegenlerin yarıları dik kenar olur.§Köşegenleri 6 ve 8 olan eşkenar dörtgenin çevresi kaçtır?§Yarılar 3 ve 4, kenar 5 ¦ Çevre 20
Dikdörtgen§Köşegen§Pisagor uygula.§Kenarı 8, köşegeni 10 olan dikdörtgenin alanı kaçtır?§Diğer kenar 6 ¦ Alan 48
Kare§Köşegenden alan§Alan = köşegen²/2.§Köşegeni 6√2 olan karenin çevresi kaçtır?§a√2 = 6√2, a = 6 ¦ Çevre 24
İkizkenar§İkizkenar yamuk§İki yükseklik indir; yanlarda eş iki dik üçgen oluşur.§Tabanları 4 ve 10, yan kenarları 5 olan ikizkenar yamuğun alanı kaçtır?§Yanlardaki taban (10 − 4)/2 = 3 ¦ h = 4 ¦ Alan (10 + 4)·4/2 = 28
Yamuk§Paralel çizme§Yan kenara paralel çizince yamuk bir paralelkenar ve bir üçgene ayrılır.§Tabanları 5 ve 11, yüksekliği 6 olan yamuğun alanı ve orta tabanı nedir?§Orta taban (5 + 11)/2 = 8 ¦ Alan 8·6 = 48
Çember ve Daire§Kiriş uzaklığı§Merkezden kirişe dik indir, yarıçapı çiz, Pisagor uygula.§Yarıçapı 5 olan çemberde 8 uzunluğundaki kiriş merkeze kaç birim uzaktır?§Dikme kirişi 4 + 4 böler ¦ √(25 − 16) = 3
Çemberde Açı§Çevre açı§Açının gördüğü yayı işaretle; merkez açının yarısı olduğunu kullan.§Bir yayı gören merkez açı 100° ise aynı yayı gören çevre açı kaçtır?§100/2 = 50°
Çemberde Uzunluk§Kesişen kirişler§Parçaları çarpraz değil, aynı kiriş üzerindekileri çarp.§İki kiriş P'de kesişiyor. PA = 3, PB = 8, PC = 4 ise PD kaçtır?§3·8 = 4·PD ¦ PD = 6
Dairede Alan§Daire dilimi§Açının 360'a oranını al.§Yarıçapı 6 olan dairede 60°'lik dilimin alanı kaçtır?§36π·60/360 = 6π
Analitik Geometri§Uzaklık§Farkları al, kare topla, kök al.§A(−1, 2) ile B(5, 10) arası kaç birimdir?§Δx = 6, Δy = 8 ¦ √(36 + 64) = 10
Noktanın Analitiği§Orta nokta§Koordinatları ayrı ayrı ortala.§A(2, −3), B(8, 7) için AB'nin orta noktası nedir?§((2+8)/2, (−3+7)/2) = (5, 2)
Doğrunun Analitiği§Dik doğru§Verilen doğrunun eğimini bul; dik eğim onun ters işaretli tersidir.§y = 2x + 1'e dik olup (4, 3)'ten geçen doğrunun denklemi nedir?§Eğim −1/2 ¦ y − 3 = −(x − 4)/2 ¦ y = −x/2 + 5
Dönüşüm Geometrisi§Art arda dönüşüm§Kuralları sırayla uygula.§(3, −2) noktası x eksenine göre yansıtılıp 4 birim sola ötelenirse nereye gider?§Yansıma: (3, 2) ¦ Öteleme: (−1, 2)
Çemberin Analitiği§Merkez ve yarıçap§x'li ve y'li terimleri tam kareye tamamla.§x² + y² − 6x + 4y − 12 = 0 çemberinin yarıçapı kaçtır?§(x − 3)² + (y + 2)² = 12 + 9 + 4 = 25 ¦ r = 5
Katı Cisimler§Hacim oranı§Boyut k katına çıkarsa hacim k³ katına çıkar.§Bir kürenin yarıçapı 2 katına çıkarsa hacmi kaç katına çıkar?§2³ = 8 kat
Katı Cisimler (Uzay Geometri)§En kısa yol§Yüzeyleri açıp iki noktayı düz çizgiyle birleştir.§Ayrıtı 2 olan küpte bir köşeden karşı köşeye yüzeyden en kısa yol kaçtır?§İki yüzü aç: 4'e 2 dikdörtgen ¦ √(16 + 4) = 2√5
Prizmalar§Kutu hacmi§Taban alanı × yükseklik.§3×4×5'lik dikdörtgen prizmanın hacmi ve yüzey alanı nedir?§Hacim 60 ¦ Alan 2(12 + 15 + 20) = 94
Küp§Köşegenden hacim§Önce a'yı bul.§Cisim köşegeni 4√3 olan küpün hacmi kaçtır?§a√3 = 4√3, a = 4 ¦ Hacim 64
Silindir§Hacim§πr²h; çap verildiyse yarıya indir.§Taban çapı 6, yüksekliği 10 olan silindirin hacmi kaçtır?§r = 3 ¦ π·9·10 = 90π
Piramit§Kare piramit§Taban alanı × yükseklik / 3.§Taban kenarı 6, yüksekliği 7 olan kare piramidin hacmi kaçtır?§36·7/3 = 84
Koni§Ana doğru§r, h, l dik üçgen oluşturur.§r = 6, h = 8 olan koninin yanal alanı kaçtır?§l = 10 ¦ π·6·10 = 60π
Küre§Kesit§Küre yarıçapı, uzaklık ve kesit yarıçapı dik üçgendir.§Yarıçapı 10 olan küre merkezden 8 uzaklıkta kesilirse kesit alanı kaçtır?§Kesit yarıçapı √(100 − 64) = 6 ¦ Alan 36π
`);
