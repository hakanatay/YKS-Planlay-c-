// Fizik örnek soru tipleri. Biçim examples-math.js ile aynı; sorular bu uygulama için yazıldı. g = 10 m/s².
(globalThis.L.EXAMPLE_TEXT ||= []).push(`
Fizik Bilimine Giriş§Büyüklük sınıflama§"Yönü söylenmeden anlamlı mı?" ve "başka büyüklükten mi hesaplanıyor?" diye sor.§Kütle, hız, sıcaklık, kuvvet büyüklüklerinden hangileri hem temel hem skalerdir?§Temel olanlar: kütle, sıcaklık ¦ İkisinin de yönü yok: kütle ve sıcaklık
Madde ve Özellikleri§Özkütle§Birimleri aynı yap, d = m/V yaz.§Kütlesi 240 g, hacmi 80 cm³ olan cismin özkütlesi kaçtır?§d = 240/80 = 3 g/cm³
Hareket ve Kuvvet§İvme ve kuvvet§Önce ivmeyi bul, sonra F = ma.§2 kg'lık cisim 4 saniyede duruştan 12 m/s hıza çıkıyor. Net kuvvet kaç N'dur?§a = 12/4 = 3 m/s² ¦ F = 2·3 = 6 N
İş, Güç ve Enerji§Enerji korunumu§Sürtünme yoksa üstteki potansiyel = alttaki kinetik.§5 m yükseklikten bırakılan cisim yere hangi hızla çarpar?§mgh = ½mv², kütle sadeleşir ¦ v² = 2·10·5 = 100 ¦ v = 10 m/s
Isı, Sıcaklık ve Genleşme§Isı alışverişi§Alınan ısı = verilen ısı. Sıcak soğur, soğuk ısınır.§80 °C'ta 100 g su ile 20 °C'ta 200 g su karışırsa son sıcaklık kaç olur? (ısı kaybı yok)§100·(80 − T) = 200·(T − 20) ¦ 80 − T = 2T − 40 ¦ T = 40 °C
Basınç§Sıvı basıncı§Yalnız derinlik ve özkütleye bak; kabın şekli önemsiz.§Özkütlesi 1000 kg/m³ olan suda 2 m derinlikte sıvı basıncı kaç Pa'dır?§P = hdg = 2·1000·10 = 20000 Pa
Kaldırma Kuvveti§Yüzen cisim§Yüzen cisimde kaldırma = ağırlık; batan oran = cismin özkütlesi / sıvınınki.§Özkütlesi 0,6 g/cm³ olan tahta suda yüzerken hacminin yüzde kaçı batar?§V(batan)·1 = V·0,6 ¦ %60
Elektrostatik§Dokunmayla yük paylaşımı§Özdeş iletken küreler dokunursa toplam yük eşit bölünür.§Özdeş küreler +10q ve −4q yüklü. Dokundurulup ayrılınca her birinin yükü ne olur?§Toplam +6q ¦ Her biri +3q
Elektrik ve Manyetizma§Basit devre§Önce eşdeğer direnci bul, sonra ana kol akımı I = V/R.§12 V'luk üretece 3 Ω ve 6 Ω paralel bağlı. Ana koldan kaç amper geçer?§1/R = 1/3 + 1/6 = 1/2, R = 2 Ω ¦ I = 12/2 = 6 A
Dalgalar§v = λf§Ortam aynıysa hız sabittir; frekans artarsa dalga boyu küçülür.§Frekansı 5 Hz, dalga boyu 40 cm olan dalganın hızı kaç m/s'dir?§λ = 0,4 m ¦ v = 0,4·5 = 2 m/s
Optik§Düz ayna§Görüntü aynanın arkasında, cisimle aynı uzaklıktadır.§Aynaya 3 m uzaklıktaki kişi aynaya 1 m yaklaşırsa görüntüsüyle arası kaç m olur?§Aynaya uzaklık 2 m, görüntü de 2 m arkada ¦ Toplam 4 m
Vektörler§Dik bileşke§Aynı doğrultudakileri önce topla, kalan dik ikisine Pisagor uygula.§Doğuya 6 N, batıya 2 N, kuzeye 3 N kuvvet uygulanıyor. Bileşke kaç N'dur?§Doğu–batı: 6 − 2 = 4 N ¦ √(4² + 3²) = 5 N
Kuvvet, Tork ve Denge§Tahterevalli§Desteğe göre iki yanın torklarını eşitle.§Destekten 2 m uzakta 30 kg'lık çocuk var. 40 kg'lık çocuk dengede olmak için kaç m uzağa oturmalı?§30·2 = 40·x ¦ x = 1,5 m
Kütle Merkezi§İki kütle§Bir ucu 0 kabul edip ağırlıklı ortalama al.§6 m'lik hafif çubuğun uçlarında 1 kg ve 2 kg var. Kütle merkezi 1 kg'lık uçtan kaç m'dedir?§x = (1·0 + 2·6)/3 = 4 m
Basit Makineler§Kaldıraç§Destek yerini işaretle, kuvvet ve yükün desteğe uzaklığını yaz.§Destekten 20 cm uzaktaki 100 N'luk yük, 80 cm uzaktan kaç N ile dengelenir?§100·20 = F·80 ¦ F = 25 N
Hareket§v–t grafiği§Alan = yer değiştirme, eğim = ivme.§Duran araç 5 saniyede düzgün hızlanarak 20 m/s'ye çıkıyor. Kaç metre yol alır?§v–t grafiği üçgendir ¦ Alan = 5·20/2 = 50 m
Newton’un Hareket Yasaları§İple bağlı cisimler§İvme için tüm sisteme, ip gerilmesi için tek cisme F = ma yaz.§Sürtünmesiz yüzeyde iple bağlı 2 kg ve 3 kg'lık cisimlerden 3 kg'lık 20 N ile çekiliyor. İpteki gerilme kaçtır?§a = 20/5 = 4 m/s² ¦ Arkadaki 2 kg için T = 2·4 = 8 N
Atışlar§Yatay atış§Süreyi düşeyden bul, o süreyi yatayda kullan.§20 m yükseklikten 15 m/s hızla yatay atılan cisim kaç metre uzağa düşer?§20 = ½·10·t², t = 2 s ¦ x = 15·2 = 30 m
İtme ve Momentum§Yapışarak çarpışma§Çarpışmadan önceki toplam momentum = sonraki.§4 m/s hızlı 3 kg'lık araba duran 1 kg'lık arabaya çarpıp yapışıyor. Ortak hız kaçtır?§3·4 = (3 + 1)·v ¦ v = 3 m/s
Elektrik Alan ve Potansiyel§Uzaklık değişimi§Alan 1/d², potansiyel 1/d ile değişir.§Bir yükten d uzaklıkta alan E, potansiyel V ise 2d uzaklıkta kaç olurlar?§Alan E/4 ¦ Potansiyel V/2
Paralel Levhalar ve Sığa§Sığayı değiştirme§Önce neyin sabit olduğuna bak: üretece bağlıysa V, bağlantı kesildiyse q sabittir.§Üretece bağlı kondansatörde levha aralığı yarıya inerse yük nasıl değişir?§C = εA/d iki katına çıkar ¦ V sabit, q = CV iki katına çıkar
Manyetik Alan ve Manyetik Kuvvet§Tele etkiyen kuvvet§Açıya bak: tel alana paralelse kuvvet yoktur.§0,5 T alana dik, 2 m'lik telden 3 A geçiyor. Kuvvet kaç N'dur?§F = BIL = 0,5·3·2 = 3 N
İndüksiyon, Alternatif Akım ve Transformatörler§Transformatör§Gerilim oranı sarım oranına eşittir.§Birincilde 100, ikincilde 500 sarım var. Giriş 20 V ise çıkış kaç V'tur?§20/V₂ = 100/500 ¦ V₂ = 100 V
Düzgün Çembersel Hareket§Merkezcil kuvvet§Merkeze doğru olan kuvvetleri mv²/r'ye eşitle.§0,5 kg'lık cisim 2 m yarıçaplı çemberde 4 m/s ile dönüyor. Merkezcil kuvvet kaç N'dur?§F = 0,5·16/2 = 4 N
Dönme, Yuvarlanma ve Açısal Momentum§Momentum korunumu§Dış tork yoksa I₁ω₁ = I₂ω₂.§Kollarını toplayan patencinin eylemsizlik momenti yarıya inerse açısal hızı ne olur?§I·ω = (I/2)·ω' ¦ ω' = 2ω
Kütle Çekim ve Kepler Yasaları§Kepler 3§T²/r³ oranını iki cisim için eşitle.§Bir uydunun yörünge yarıçapı diğerinin 4 katıysa periyodu kaç katıdır?§T² ∝ r³ → 4³ = 64 ¦ T = 8 katı
Basit Harmonik Hareket§Periyot§Formülde hangi büyüklüğün kök içinde olduğuna bak; genlik periyodu değiştirmez.§Yaydaki kütle 4 katına çıkarılırsa periyot kaç katı olur?§T = 2π√(m/k) ¦ √4 = 2 katı
Dalga Mekaniği§Çift yarık§Δx = λL/d'de istenen değişikliği yerine koy.§Yarıklar arası uzaklık yarıya inerse saçak aralığı ne olur?§d paydada ¦ Δx iki katına çıkar
Atom Fiziğine Giriş ve Radyoaktivite§Yarı ömür§Her yarı ömürde miktarı ikiye böl.§Yarı ömrü 5 gün olan 80 g maddeden 15 gün sonra kaç g kalır?§15/5 = 3 yarılanma ¦ 80 → 40 → 20 → 10 g
Modern Fizik§Fotoelektrik§Foton enerjisi eşiği geçmiyorsa ışık ne kadar şiddetli olursa olsun elektron kopmaz.§Eşik enerjisi 2 eV olan metale 5 eV'luk foton düşerse elektronun en büyük kinetik enerjisi kaçtır?§Ek = 5 − 2 = 3 eV
Modern Fiziğin Teknolojideki Uygulamaları§Eşleştirme§Cihazın hangi dalga ya da etkiyi kullandığını hatırla.§Röntgen, MR ve güneş pili sırasıyla neye dayanır?§Röntgen: X ışını ¦ MR: manyetik alan ve radyo dalgası ¦ Güneş pili: fotoelektrik etki
`);
