// Hazır bilgi kartları: formüller, temel terimler, kronolojiler ve şematik Türkiye haritaları.
// Kartlar uygulama içinden düzenlenebilir ve silinebilir. Satır: [koleksiyon, ders, başlık, içerik].
(function (L) {
  const CARDS = [];
  const add = (collection, subjectId, list) => { for (const [title, text] of list) CARDS.push({ collection, subjectId, title, text }); };

  add('Matematik', 'tyt-matematik', [
    ['Üslü sayılar', 'aᵐ·aⁿ = aᵐ⁺ⁿ\naᵐ / aⁿ = aᵐ⁻ⁿ\n(aᵐ)ⁿ = aᵐⁿ\na⁰ = 1 (a≠0)\na⁻ⁿ = 1/aⁿ'],
    ['Köklü sayılar', '√(a·b) = √a·√b (a,b ≥ 0)\n√(a²) = |a|\nⁿ√(aᵐ) = a^(m/n)\nEşlenik: 1/(√a−√b) = (√a+√b)/(a−b)'],
    ['Özdeşlikler', '(a±b)² = a² ± 2ab + b²\na² − b² = (a−b)(a+b)\n(a±b)³ = a³ ± 3a²b + 3ab² ± b³\na³ ± b³ = (a±b)(a² ∓ ab + b²)'],
    ['Problem kalıpları', 'Yol = hız × zaman\nOrtalama hız = toplam yol / toplam zaman\nİşçi: 1/a + 1/b = 1/t\nKâr-zarar: satış = maliyet × (1 ± yüzde/100)\nKarışım: saf madde / toplam karışım'],
    ['EBOB – EKOK', 'EBOB(a,b) · EKOK(a,b) = a · b\nAralarında asal: EBOB = 1\nBölme: EBOB · Buluşma, birlikte tekrar: EKOK'],
    ['Sayma ve olasılık', 'P(n,r) = n!/(n−r)!\nC(n,r) = n!/(r!(n−r)!)\nDairesel dizilim: (n−1)!\nOlasılık = istenen / tüm durumlar'],
  ]);
  add('Matematik', 'ayt-matematik', [
    ['Logaritma', 'logₐ(xy) = logₐx + logₐy\nlogₐ(x/y) = logₐx − logₐy\nlogₐxⁿ = n·logₐx\nlogₐb = log b / log a\na^(logₐx) = x'],
    ['Trigonometri temel', 'sin²x + cos²x = 1\ntan x = sin x / cos x\nsin 2x = 2 sin x cos x\ncos 2x = cos²x − sin²x\nsin30=1/2, cos30=√3/2, tan45=1'],
    ['Toplam-fark formülleri', 'sin(a±b) = sin a cos b ± cos a sin b\ncos(a±b) = cos a cos b ∓ sin a sin b\ntan(a±b) = (tan a ± tan b)/(1 ∓ tan a tan b)'],
    ['Diziler', 'Aritmetik: aₙ = a₁ + (n−1)d\nSₙ = n(a₁+aₙ)/2\nGeometrik: aₙ = a₁·rⁿ⁻¹\nSₙ = a₁(rⁿ−1)/(r−1)'],
    ['2. derece ve parabol', 'x = (−b ± √Δ)/2a, Δ = b² − 4ac\nKökler toplamı −b/a, çarpımı c/a\nTepe noktası r = −b/2a, k = f(r)'],
    ['Türev kuralları', '(xⁿ)′ = n·xⁿ⁻¹\n(sin x)′ = cos x, (cos x)′ = −sin x\n(eˣ)′ = eˣ, (ln x)′ = 1/x\n(f·g)′ = f′g + fg′\n(f/g)′ = (f′g − fg′)/g²'],
    ['İntegral', '∫xⁿdx = xⁿ⁺¹/(n+1) + C (n≠−1)\n∫dx/x = ln|x| + C\n∫eˣdx = eˣ + C\n∫cos x = sin x, ∫sin x = −cos x\nBelirli: F(b) − F(a)'],
  ]);
  add('Geometri', 'tyt-geometri', [
    ['Özel üçgenler', '30-60-90: a, a√3, 2a\n45-45-90: a, a, a√2\nPisagor üçlüleri: 3-4-5, 5-12-13, 8-15-17, 7-24-25'],
    ['Üçgende alan', 'taban×yükseklik/2\n½·a·b·sin C\nHeron: √(u(u−a)(u−b)(u−c))\nEşkenar: a²√3/4\nİç teğet: u·r'],
    ['Açıortay ve kenarortay', 'İç açıortay: |AB|/|AC| = |BD|/|DC|\nAğırlık merkezi kenarortayı tepeden 2:1 böler\nDik üçgende hipotenüse ait kenarortay = hipotenüs/2'],
    ['Çember', 'Merkez açı = gördüğü yay\nÇevre açı = yayın yarısı\nÇapı gören çevre açı 90°\nTeğet yarıçapa diktir\nAlan πr², çevre 2πr'],
    ['Katı cisimler', 'Silindir: V = πr²h\nKoni: V = πr²h/3\nPiramit: V = taban alanı·h/3\nKüre: V = 4πr³/3, A = 4πr²'],
    ['Analitik geometri', 'Uzaklık √((x₂−x₁)² + (y₂−y₁)²)\nEğim m = Δy/Δx\nParalel: m₁ = m₂, Dik: m₁·m₂ = −1\nÇember: (x−a)² + (y−b)² = r²'],
  ]);
  add('Fizik', 'tyt-fizik', [
    ['Hareket ve kuvvet', 'v = x/t, a = Δv/t\nx = v₀t + ½at²\nv² = v₀² + 2ax\nF = m·a, G = m·g'],
    ['İş, güç, enerji', 'W = F·x·cosθ\nEk = ½mv², Ep = mgh\nEyay = ½kx²\nP = W/t\nVerim = alınan/verilen'],
    ['Basınç ve kaldırma', 'Katı: P = F/S\nSıvı: P = h·d·g\nKaldırma: F = V(batan)·d(sıvı)·g\nYüzen cisimde kaldırma = ağırlık'],
    ['Isı', 'Q = m·c·ΔT\nHâl değişimi: Q = m·L (sıcaklık sabit)\nK = °C + 273\nIsı: iletim, konveksiyon, ışıma'],
    ['Elektrik', 'V = I·R\nP = V·I = I²R\nSeri: R = R₁+R₂\nParalel: 1/R = 1/R₁ + 1/R₂\nCoulomb: F = k·q₁q₂/d²'],
    ['Dalga ve optik', 'v = λ·f\nKaynak frekansı, ortam hızı belirler\nYansıma: gelme = yansıma açısı\nDüz aynada görüntü sanal, simetrik, eşit boyda'],
  ]);
  add('Fizik', 'ayt-fizik', [
    ['Atışlar', 'Yatay: x = v₀t, h = ½gt²\nEğik: vx = v cosθ, vy = v sinθ − gt\nMenzil = v² sin2θ / g'],
    ['Momentum', 'p = m·v\nİtme I = F·Δt = Δp\nDış kuvvet yoksa toplam momentum korunur\nEsnek çarpışmada kinetik enerji de korunur'],
    ['Çembersel hareket', 'v = 2πr/T, ω = 2π/T\na = v²/r = ω²r\nF = mv²/r\nKepler 3: T²/r³ sabit'],
    ['Harmonik hareket', 'Yay: T = 2π√(m/k)\nSarkaç: T = 2π√(L/g)\nDengede hız en büyük, uçlarda ivme en büyük'],
    ['Modern fizik', 'E = h·f\nFotoelektrik: h·f = Eşik + Ek(max)\nE = mc²\nRadyoaktif: N = N₀/2^(t/T½)'],
  ]);
  add('Kimya', 'tyt-kimya', [
    ['Mol', 'n = m/MA = N/6,02·10²³\nNŞA (0 °C, 1 atm): n = V/22,4\nOda koşulu (25 °C): V/24,5'],
    ['Kimyasal bağlar', 'İyonik: metal + ametal (elektron aktarımı)\nKovalent: ametal + ametal (ortaklaşma)\nMetalik: elektron denizi\nZayıf: van der Waals, hidrojen bağı (F, O, N)'],
    ['Periyodik eğilimler', 'Soldan sağa: çap azalır; iyonlaşma enerjisi ve elektronegatiflik genelde artar\nYukarıdan aşağı: çap artar; ikisi azalır\nİE istisnası: 2A > 3A, 5A > 6A'],
    ['Asit, baz, tuz', 'Asit: suda H⁺ verir, pH < 7, mavi turnusol → kırmızı\nBaz: OH⁻ verir, pH > 7, kırmızı → mavi\nAsit + baz → tuz + su'],
    ['Temel kanunlar', 'Kütlenin korunumu (Lavoisier)\nSabit oranlar (Proust)\nKatlı oranlar (Dalton)'],
  ]);
  add('Kimya', 'ayt-kimya', [
    ['Gazlar', 'PV = nRT (R = 22,4/273)\nP₁V₁/(n₁T₁) = P₂V₂/(n₂T₂)\nGraham: v₁/v₂ = √(M₂/M₁)\nKısmi basınç = mol kesri × toplam basınç'],
    ['Çözeltiler', 'M = n/V(L)\nSeyreltme: M₁V₁ = M₂V₂\nKoligatif: tanecik artınca kaynama noktası yükselir, donma noktası düşer'],
    ['Denge', 'K = ürünler/girenler (katsayılar üs; katı ve saf sıvı yazılmaz)\nLe Chatelier: denge etkiyi azaltacak yöne kayar\nK yalnız sıcaklıkla değişir'],
    ['pH', 'pH = −log[H⁺]\n25 °C: pH + pOH = 14, Kw = 10⁻¹⁴'],
    ['Organik fonksiyonel gruplar', 'Alkol −OH\nEter R−O−R\nAldehit −CHO\nKeton C=O\nKarboksilik asit −COOH\nEster −COO−\nAmin −NH₂'],
  ]);
  add('Biyoloji', 'tyt-biyoloji', [
    ['Temel bileşenler', 'İnorganik: su, mineral, asit, baz, tuz\nOrganik: karbonhidrat, lipit, protein, enzim, vitamin, nükleik asit, ATP\nEnerji sırası: karbonhidrat → lipit → protein'],
    ['Organeller', 'Mitokondri: oksijenli solunum\nRibozom: protein sentezi (zarsız)\nGolgi: paketleme, salgı\nLizozom: hücre içi sindirim\nKloroplast: fotosentez\nSentrozom: hayvanda iğ iplikleri'],
    ['Mitoz – mayoz', 'Mitoz: 2 hücre, kromozom sayısı aynı, büyüme-onarım\nMayoz: 4 hücre, sayı yarıya iner, çeşitlilik (krossing over: profaz I)'],
    ['Madde geçişi', 'Difüzyon, ozmoz, kolaylaştırılmış difüzyon: ATP yok\nAktif taşıma, endositoz, ekzositoz: ATP var'],
    ['Kalıtım', 'Aa × Aa → genotip 1:2:1, fenotip 3:1\nKan grubu: A ve B eş baskın, 0 çekinik\nX’e bağlı çekinik: renk körlüğü, hemofili'],
  ]);
  add('Biyoloji', 'ayt-biyoloji', [
    ['Protein sentezi', 'DNA → (transkripsiyon) mRNA → (translasyon) protein\nBaşlama kodonu AUG; durdurma UAA, UAG, UGA'],
    ['Fotosentez – solunum', 'Fotosentez: ışığa bağımlı (tilakoit), Calvin (stroma)\nSolunum: glikoliz (sitoplazma), Krebs (matriks), ETS (iç zar)'],
    ['Hormonlar', 'Hipofiz: STH, TSH, ACTH, FSH, LH\nPankreas: insülin düşürür, glukagon yükseltir\nTiroit: tiroksin, kalsitonin\nBöbrek üstü: adrenalin, kortizol, aldosteron'],
    ['Nefron', 'Süzülme (glomerulus) → geri emilim → salgılama\nSağlıklı idrarda glikoz ve protein bulunmaz\nADH su geri emilimini artırır'],
  ]);
  add('Türkçe', 'tyt-turkce', [
    ['Ses olayları', 'Ünsüz yumuşaması: kitap → kitabı\nÜnsüz benzeşmesi: sınıf-ta\nÜnlü düşmesi: ağız → ağzı\nÜnlü daralması: bekle → bekliyor\nKaynaştırma: y, ş, s, n'],
    ['Yazım tuzakları', 'Bağlaç “de/da” ve “ki” ayrı yazılır\nSoru eki “mi” ayrı yazılır\n“her şey, bir şey, hiçbir, birkaç, herhangi bir”\n“yalnız, yanlış”'],
    ['Cümlenin ögeleri', 'Önce yüklem, sonra özne\nBelirtili nesne: -i eki\nDolaylı tümleç: -e, -de, -den\nZarf tümleci: ne zaman, nasıl, ne kadar'],
    ['Fiilimsiler', 'İsim-fiil: -ma, -ış, -mak\nSıfat-fiil: -an, -ası, -mez, -ar, -dik, -ecek, -miş\nZarf-fiil: -ip, -arak, -ken, -ince, -madan'],
    ['Paragraf taktiği', 'Önce soru kökünü oku\nAna düşünce çoğunlukla giriş veya sonuçta\n“Çıkarılamaz” sorularında seçenekleri metinde tek tek ara'],
  ]);
  add('Tarih kronolojisi', 'tyt-tarih', [
    ['İlk Türk devletleri ve İslam', 'MÖ 209 Mete Han (Asya Hun) tahta çıkar\n552 I. Kök Türk Devleti\n744 Uygur Devleti\n622 Hicret\n751 Talas Savaşı'],
    ['Selçuklu dönemi', '1040 Dandanakan\n1071 Malazgirt\n1176 Miryokefalon\n1243 Kösedağ'],
    ['Osmanlı kuruluş', '1299 kuruluş\n1326 Bursa’nın alınışı\n1363 Sazlıdere\n1389 I. Kosova\n1396 Niğbolu\n1402 Ankara Savaşı'],
    ['Osmanlı yükselme', '1453 İstanbul’un fethi\n1514 Çaldıran\n1516 Mercidabık, 1517 Ridaniye\n1526 Mohaç\n1538 Preveze\n1571 Kıbrıs’ın alınışı ve İnebahtı'],
    ['Antlaşmalar (17–18. yy)', '1639 Kasr-ı Şirin (İran)\n1699 Karlofça (ilk büyük toprak kaybı)\n1718 Pasarofça\n1739 Belgrad\n1774 Küçük Kaynarca'],
    ['Yenileşme', '1808 Sened-i İttifak\n1826 Yeniçeri Ocağı kaldırıldı\n1839 Tanzimat\n1856 Islahat\n1876 I. Meşrutiyet\n1908 II. Meşrutiyet'],
    ['20. yy başı', '1911 Trablusgarp\n1912–13 Balkan Savaşları\n1914–18 I. Dünya Savaşı\n1915 Çanakkale\n1918 Mondros'],
    ['Millî Mücadele', '19 Mayıs 1919 Samsun\nAmasya Genelgesi → Erzurum → Sivas\n23 Nisan 1920 TBMM\n1921 I.–II. İnönü, Sakarya\n1922 Büyük Taarruz, Mudanya\n24 Temmuz 1923 Lozan'],
    ['İnkılaplar', '1922 saltanat kaldırıldı\n1923 Cumhuriyet\n1924 halifelik kaldırıldı, Tevhid-i Tedrisat\n1925 Şapka Kanunu\n1926 Medeni Kanun\n1928 Harf İnkılabı\n1934 kadınlara milletvekili seçme-seçilme, Soyadı Kanunu'],
    ['Atatürk ilkeleri', 'Cumhuriyetçilik, Milliyetçilik, Halkçılık, Devletçilik, Laiklik, İnkılapçılık'],
  ]);
  add('Coğrafya', 'tyt-cografya', [
    ['Dünya’nın hareketleri', 'Günlük: gece-gündüz, yerel saat farkı, sapma (Coriolis)\nYıllık + eksen eğikliği: mevsimler\n21 Haziran: KYK’da en uzun gündüz\n21 Aralık: KYK’da en kısa gündüz\n21 Mart, 23 Eylül: gece-gündüz eşit'],
    ['Koordinat', 'Türkiye: 36°–42° K paralelleri, 26°–45° D meridyenleri\nİki meridyen arası 4 dakika\nİki paralel arası ≈ 111 km'],
    ['Harita', 'Büyük ölçek: ayrıntı çok, alan dar, payda küçük\nGerçek uzunluk = harita uzunluğu × ölçek paydası\nİzohipsler sıklaşırsa eğim artar'],
    ['İklim elemanları', 'Sıcaklık, basınç, rüzgâr, nem, yağış\nYağış türleri: yamaç (orografik), yükselim (konveksiyonel), cephe (frontal)'],
    ['Nüfus', 'Aritmetik yoğunluk = nüfus/yüz ölçümü\nTarımsal = tarım nüfusu/tarım alanı\nFizyolojik = toplam nüfus/tarım alanı'],
    ['Türkiye’de toprak', 'Zonal: terra rossa (Akdeniz), kahverengi orman (Karadeniz), çernezyom (Erzurum-Kars), bozkır (İç Anadolu)\nAzonal: alüvyal, kolüvyal'],
  ]);
  add('Felsefe ve Din', 'tyt-felsefe', [
    ['Felsefe alanları', 'Epistemoloji: bilgi\nOntoloji: varlık\nEtik: ahlak\nEstetik: sanat ve güzellik\nSiyaset, din, bilim felsefesi'],
    ['Bilgi kaynağı görüşleri', 'Rasyonalizm: akıl (Descartes)\nEmpirizm: deney (Locke, Hume)\nKritisizm: ikisi birlikte (Kant)\nPragmatizm: yarar (James)\nSezgicilik (Bergson)'],
  ]);

  // Şematik haritalar: yaklaşık koordinatlardan çizilir, ölçekli değildir.
  const OUTLINE = '26.3,41.9 28,42 29.1,41.2 31.4,41.3 33.3,42 35.2,42.1 36.4,41.3 38.4,40.9 40.5,41 41.5,41.5 43.5,41.1 43.7,40.1 44.8,39.7 44,38.4 44.8,37.2 42.4,37.1 40.7,37.1 38.8,36.7 36.7,36.8 36.2,35.9 35.9,36.3 35.6,36.6 34.6,36.8 33.9,36.3 32.8,36 32,36.5 30.7,36.9 30.4,36.3 29.1,36.4 28.2,36.7 27.4,37 27.2,37.9 26.3,38.3 26.9,38.6 26.1,39.5 26.2,40 27.3,40.4 29,40.4 29.9,40.7 29,41 28,41 26.7,40.4 26.1,40.7';
  const x = lon => Math.round((lon - 25.6) * 40), y = lat => Math.round((42.5 - lat) * 52);
  const pts = s => s.split(' ').map(p => { const [a, b] = p.split(',').map(Number); return `${x(a)},${y(b)}`; }).join(' ');
  const label = (lon, lat, text, color = '#111827', size = 17) => `<text x="${x(lon)}" y="${y(lat)}" font-size="${size}" font-weight="700" fill="${color}" text-anchor="middle" stroke="#fff" stroke-width="3" paint-order="stroke">${text}</text>`;
  const map = body => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 370" width="780" height="370" font-family="sans-serif"><rect width="780" height="370" fill="#dbeafe"/><polygon points="${pts(OUTLINE)}" fill="#fef9c3" stroke="#475569" stroke-width="2"/>${body}</svg>`);
  const line = (coords, color, width = 3) => `<polyline points="${pts(coords)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const peak = (lon, lat, name) => `<path d="M${x(lon) - 8} ${y(lat) + 6}l8-15 8 15z" fill="#b91c1c"/>${label(lon, lat - 0.45, name, '#7f1d1d', 14)}`;
  const lake = (lon, lat, name, rx = 9, ry = 7) => `<ellipse cx="${x(lon)}" cy="${y(lat)}" rx="${rx}" ry="${ry}" fill="#2563eb"/>${label(lon, lat - 0.4, name, '#1e3a8a', 13)}`;

  const MAPS = [
    ['Harita: dağlar', map(line('29,40.8 31,40.8 34,41.4 36.5,40.8 39,40.5 41.5,40.8 43,40.4', '#92400e', 9) + line('29,36.8 30.5,37.3 32,36.8 34,37.1 35.5,37.8 37,38.2 39,38.4 41,38.3 43.8,37.6', '#92400e', 9)
      + label(34, 41.6, 'Kuzey Anadolu Dağları') + label(33.6, 36.55, 'Toroslar')
      + peak(44.3, 39.7, 'Ağrı') + peak(42.8, 38.95, 'Süphan') + peak(42.2, 38.55, 'Nemrut') + peak(35.45, 38.55, 'Erciyes') + peak(34.15, 38.1, 'Hasan') + peak(39.8, 37.75, 'Karacadağ') + peak(28.65, 38.6, 'Kula')
      + label(27.9, 39.55, 'Kaz D.', '#92400e', 13) + label(27.9, 37.9, 'Ege: horst-graben', '#92400e', 13)),
      'Kuzey Anadolu ve Toroslar: Alp-Himalaya kıvrım sistemi, kıyıya paralel.\nEge: kırık dağlar (horst), kıyıya dik uzanır.\nKırmızı üçgenler: volkanik dağlar. Şematik harita.'],
    ['Harita: akarsu ve göller', map(line('37.6,39.8 36,39.6 34.8,38.7 33.6,39.3 33.5,40.2 34.8,41 36,41.7', '#dc2626') + line('37.9,40.2 36.5,40.3 35.9,40.7 36.7,41.3', '#2563eb') + line('30.9,39.2 31.6,39.8 30.6,40.1 30.7,41.1', '#2563eb')
      + line('40.8,39.8 39.2,39.6 38.7,38.6 38.3,37.6 38,36.8', '#2563eb', 4) + line('39.4,38.5 40.2,37.9 41.3,37.7 42.3,37.3', '#2563eb') + line('29.4,39 28.3,38.5 26.9,38.6', '#2563eb') + line('29.9,38.1 28.3,37.9 27.2,37.6', '#2563eb')
      + line('40.2,40.2 41,40.5 41.6,41.3', '#2563eb') + line('36.2,38.2 35.3,37 35,36.7', '#2563eb') + line('37.1,38.2 36,37.2 35.5,36.6', '#2563eb')
      + label(33.7, 39.75, 'Kızılırmak', '#b91c1c', 14) + label(36, 40.05, 'Yeşilırmak', '#1e3a8a', 13) + label(31, 40.3, 'Sakarya', '#1e3a8a', 13) + label(39.3, 37.4, 'Fırat', '#1e3a8a', 14) + label(41.3, 37.95, 'Dicle', '#1e3a8a', 14)
      + label(28.2, 38.75, 'Gediz', '#1e3a8a', 12) + label(28.6, 37.6, 'B. Menderes', '#1e3a8a', 12) + label(41.2, 40.95, 'Çoruh', '#1e3a8a', 12) + label(34.7, 37.3, 'Seyhan', '#1e3a8a', 12) + label(36.6, 37.3, 'Ceyhan', '#1e3a8a', 12)
      + lake(43, 38.65, 'Van', 20, 13) + lake(33.4, 38.75, 'Tuz', 9, 15) + lake(31.5, 37.75, 'Beyşehir') + lake(30.85, 38.1, 'Eğirdir', 5, 9) + lake(29.55, 40.45, 'İznik')),
      'Kızılırmak: Türkiye sınırları içindeki en uzun akarsu.\nVan: en büyük göl (sodalı). Tuz: ikinci büyük.\nBeyşehir: en büyük tatlı su gölü. Şematik harita.'],
    ['Harita: iklim tipleri', map(label(35.5, 40.95, 'Karadeniz: her mevsim yağışlı', '#065f46') + label(28.3, 40.95, 'Marmara: geçiş', '#6d28d9', 13) + label(29, 38.3, 'Akdeniz', '#c2410c') + label(32.6, 36.6, 'Akdeniz: yaz kurak', '#c2410c')
      + label(33.5, 39, 'Karasal (İç Anadolu)', '#92400e') + label(42, 39.3, 'Sert karasal', '#1e40af') + label(40, 37.6, 'Güneydoğu: yazı çok sıcak', '#b91c1c', 14)),
      'Akdeniz: yazlar sıcak-kurak, kışlar ılık-yağışlı; maki.\nKaradeniz: her mevsim yağışlı; orman.\nKarasal: yazlar sıcak-kurak, kışlar soğuk; bozkır. Şematik harita.'],
    ['Harita: coğrafi bölgeler', map(label(28, 40.6, 'Marmara', '#111827', 19) + label(28.4, 38.7, 'Ege', '#111827', 19) + label(31.8, 37, 'Akdeniz', '#111827', 19) + label(33.5, 39.3, 'İç Anadolu', '#111827', 19)
      + label(36.5, 40.8, 'Karadeniz', '#111827', 19) + label(41.8, 39.3, 'Doğu Anadolu', '#111827', 19) + label(40, 37.6, 'Güneydoğu', '#111827', 19)),
      'Yedi bölge: 1941 Birinci Coğrafya Kongresi.\nEn büyük: Doğu Anadolu. En küçük: Güneydoğu Anadolu.\nEn kalabalık: Marmara. Şematik harita.'],
  ];

  // Aynı kimlikler: tekrar çağrılırsa kopya oluşmaz.
  L.knowledgeCards = today => {
    const base = { type: 'info', color: '#ffffff', fontSize: 14, review: false, interval: 0, streak: 0, due: today, createdAt: today + 'T00:00:00.000Z' };
    return [
      ...CARDS.map((c, i) => ({ ...base, id: `k-${String(i).padStart(3, '0')}`, subjectId: c.subjectId, collection: c.collection, front: `${c.title}\n\n${c.text}` })),
      ...MAPS.map(([title, image, text], i) => ({ ...base, id: `k-map-${i}`, subjectId: 'tyt-cografya', collection: 'Haritalar', image, front: `${title}\n${text}` })),
    ];
  };
})(globalThis.L);
