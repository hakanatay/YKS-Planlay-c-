// Matematik ve geometri konu çizimleri: küçük SVG'ler, konu adına göre. y ekseni ekranda aşağı doğrudur.
(function (L) {
  const BLUE = '#2563eb', RED = '#dc2626', FILL = '#dbeafe';
  const svg = (body, h = 150) => `<svg viewBox="0 0 320 ${h}" role="img" font-size="12" stroke="#1f2937" fill="none" stroke-width="1.6">${body}</svg>`;
  const line = (x1, y1, x2, y2, c, dash) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${c ? ` stroke="${c}"` : ''}${dash ? ' stroke-dasharray="4 3"' : ''}/>`;
  const poly = (pts, fill = 'none', c) => `<polygon points="${pts}" fill="${fill}"${c ? ` stroke="${c}"` : ''}/>`;
  const path = (d, c, fill = 'none', dash) => `<path d="${d}" fill="${fill}"${c ? ` stroke="${c}"` : ''}${dash ? ' stroke-dasharray="4 3"' : ''}/>`;
  const circle = (x, y, r, c, fill = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${c ? ` stroke="${c}"` : ''}/>`;
  const dot = (x, y, c = '#1f2937') => `<circle cx="${x}" cy="${y}" r="3" fill="${c}" stroke="none"/>`;
  const text = (x, y, s, c = '#1f2937') => `<text x="${x}" y="${y}" fill="${c}" stroke="none" text-anchor="middle">${s}</text>`;
  const right = (x, y, dx, dy) => path(`M${x + dx} ${y}v${dy}h${-dx}`);
  // Sayı doğrusu: from..to tam sayıları, marks = [değer, renk].
  const numline = (y, from, to, marks = [], extra = '') => {
    const X = v => 20 + (v - from) * 280 / (to - from);
    let out = line(8, y, 312, y) + path(`M306 ${y - 4}l6 4l-6 4`);
    for (let v = from; v <= to; v++) out += line(X(v), y - 4, X(v), y + 4) + text(X(v), y + 17, String(v).replace('-', '−'));
    return out + marks.map(([v, c]) => dot(X(v), y, c)).join('') + extra;
  };
  const axes = (ox, oy, h = 150) => line(10, oy, 310, oy, '#9ca3af') + line(ox, 8, ox, h - 8, '#9ca3af') + text(304, oy - 6, 'x') + text(ox + 10, 16, 'y');
  const plot = (f, a, b, ox, oy, k, c = BLUE) => {
    let d = '';
    for (let i = 0; i <= 60; i++) { const x = a + (b - a) * i / 60; d += `${i ? 'L' : 'M'}${(ox + x * k).toFixed(1)} ${(oy - f(x) * k).toFixed(1)}`; }
    return path(d, c);
  };
  const cylinder = (x, top, w, h) => `<ellipse cx="${x}" cy="${top}" rx="${w}" ry="12"/>` + line(x - w, top, x - w, top + h) + line(x + w, top, x + w, top + h) + path(`M${x - w} ${top + h}a${w} 12 0 0 0 ${2 * w} 0`);

  const F = L.FIGURES = {};
  const add = (names, caption, body, h) => names.split('|').forEach(n => (F[n] ||= []).push([caption, svg(body, h)]));

  add('Temel Kavramlar', 'Sayı doğrusu: sağa gittikçe sayı büyür. Negatiflerde 0’dan uzak olan daha küçüktür (−4 < −1).',
    numline(30, -5, 5, [[-4, RED], [-1, BLUE]]) + text(160, 72, '← küçülür        büyür →'), 85);
  add('Basit Eşitsizlikler', '2 < 5 iken iki sayıyı −1 ile çarparsan noktalar 0’ın öbür yanına yansır: sağda olan solda kalır. Bu yüzden −2 > −5 olur, işaret döner.',
    text(160, 18, 'Önce: 2 < 5') + numline(40, -6, 6, [[2, BLUE], [5, RED]]) + text(160, 90, '× (−1) sonrası: −2 > −5') + numline(112, -6, 6, [[-2, BLUE], [-5, RED]]), 140);
  add('Basit Eşitsizlikler', 'x ≥ −1 ve x < 3: dolu nokta dahil, boş nokta dahil değil.',
    numline(30, -4, 6, [], line(104, 30, 216, 30, BLUE) + line(104, 29, 216, 29, BLUE) + dot(104, 30, BLUE) + circle(216, 30, 4, BLUE, '#fff')), 55);
  add('Mutlak Değer', '|−3| = |3| = 3: ikisi de 0’a 3 birim uzaktadır.',
    numline(50, -5, 5, [[-3, RED], [0], [3, BLUE]]) + path('M76 42Q118 5 160 42', RED) + path('M160 42Q202 5 244 42', BLUE) + text(118, 18, '3 birim', RED) + text(202, 18, '3 birim', BLUE), 75);
  add('Rasyonel Sayılar', 'Aynı bütün 3’e bölününce parçalar, 4’e bölünce olandan büyüktür: 1/3 > 1/4.',
    [0, 1, 2].map(i => `<rect x="${20 + i * 90}" y="10" width="90" height="26" fill="${i ? 'none' : FILL}"/>`).join('') + [0, 1, 2, 3].map(i => `<rect x="${20 + i * 67.5}" y="52" width="67.5" height="26" fill="${i ? 'none' : FILL}"/>`).join('') + text(65, 28, '1/3') + text(53, 70, '1/4'), 90);
  add('EBOB – EKOK', '12 = 2·2·3 ve 18 = 2·3·3. Ortada ortak çarpanlar: EBOB = 2·3 = 6. Hepsinin çarpımı: EKOK = 2·2·3·3 = 36.',
    circle(125, 75, 62, BLUE) + circle(195, 75, 62, RED) + text(95, 80, '2') + text(160, 68, '2') + text(160, 92, '3') + text(225, 80, '3') + text(80, 20, '12', BLUE) + text(240, 20, '18', RED));
  add('Köklü Sayılar', 'Alanı 25 olan karenin bir kenarı √25 = 5’tir.',
    `<rect x="110" y="15" width="100" height="100" fill="${FILL}"/>` + text(160, 70, 'alan 25') + text(160, 132, 'kenar √25 = 5'), 140);
  add('Çarpanlara Ayırma', '(a + b)² karenin tamamıdır: a² + b² + iki tane ab. Yalnız a² + b² değildir.',
    `<rect x="90" y="10" width="90" height="90" fill="${FILL}"/><rect x="180" y="10" width="50" height="90"/><rect x="90" y="100" width="90" height="50"/><rect x="180" y="100" width="50" height="50" fill="#fee2e2"/>` + text(135, 60, 'a²') + text(205, 60, 'ab') + text(135, 130, 'ab') + text(205, 130, 'b²') + text(70, 60, 'a') + text(70, 130, 'b'), 160);
  add('Kümeler', 'Taralı orta bölge A∩B (ikisinde de). İki dairenin tamamı A∪B.',
    circle(125, 75, 62, BLUE) + circle(195, 75, 62, RED) + path('M160 24A62 62 0 0 1 160 126A62 62 0 0 1 160 24', null, FILL) + text(95, 78, 'yalnız A') + text(160, 78, 'A∩B') + text(228, 78, 'yalnız B'));
  add('Fonksiyonlar', 'Fonksiyon bir makinedir: 3 girer, kural uygulanır, 7 çıkar.',
    `<rect x="110" y="25" width="100" height="50" rx="8" fill="${FILL}"/>` + text(160, 55, 'f(x) = 2x + 1') + path('M40 50H108M100 45l8 5l-8 5') + path('M212 50H280M272 45l8 5l-8 5') + text(40, 40, 'x = 3') + text(280, 40, '7'), 95);
  add('Parabol', 'y = x² − 2x − 3: kökler −1 ve 3, tepe noktası (1, −4), y eksenini −3’te keser.',
    axes(120, 65, 160) + plot(x => (x * x - 2 * x - 3), -2.2, 4.2, 120, 65, 20) + dot(100, 65) + dot(180, 65) + dot(140, 145, RED) + dot(120, 125) + text(92, 80, '−1') + text(188, 80, '3') + text(175, 150, 'tepe (1, −4)', RED), 160);
  add('2.Dereceden Eşitsizlikler|2.Dereceden Denklemler', 'x² − 4 eğrisi x eksenini −2 ve 2’de keser. Eksenin üstü +, altı − bölgedir.',
    axes(160, 85) + plot(x => x * x - 4, -3, 3, 160, 85, 15) + dot(130, 85) + dot(190, 85) + text(122, 100, '−2') + text(198, 100, '2') + text(80, 40, '+', BLUE) + text(160, 115, '−', RED) + text(245, 40, '+', BLUE));
  add('Trigonometri', 'α açısına göre kenarlar. 3-4-5 üçgeninde sin α = 3/5, cos α = 4/5, tan α = 3/4.',
    poly('60,120 220,120 220,20') + right(220, 120, -10, -10) + path('M90 120A30 30 0 0 0 85 104', BLUE) + text(100, 112, 'α', BLUE) + text(140, 138, 'komşu = 4') + text(262, 74, 'karşı = 3') + text(115, 62, 'hipotenüs = 5'));
  add('Trigonometri', 'Birim çember (yarıçap 1): noktanın x’i cos α, y’si sin α’dır.',
    axes(160, 80, 160) + circle(160, 80, 60) + line(160, 80, 212, 50, BLUE) + line(212, 50, 212, 80, RED, true) + dot(212, 50, BLUE) + text(178, 76, 'α') + text(187, 94, 'cos α') + text(238, 68, 'sin α', RED), 160);
  add('Limit', 'x = 2’de delik var (fonksiyon orada tanımsız) ama iki yandan da aynı yüksekliğe yaklaşılıyor: limit vardır.',
    axes(60, 120) + plot(x => x / 2 + 1, -.5, 5, 60, 120, 30) + circle(120, 60, 5, RED, '#fff') + line(120, 120, 120, 65, RED, true) + text(120, 136, '2'));
  add('Türev', 'Kırmızı doğru teğettir; eğimi o noktadaki türevdir. Tepede ve dipte teğet yataydır (türev 0).',
    axes(40, 130) + plot(x => x * x / 4, 0, 5.2, 40, 130, 18) + line(90, 102, 136, 10, RED) + dot(112, 58, RED) + text(190, 70, 'eğim = türev', RED));
  add('İntegral', 'Belirli integral, a ile b arasında eğrinin altında kalan taralı alandır.',
    axes(40, 120) + path('M90 120L90 89C130 55 180 40 230 60L230 120Z', null, FILL) + path('M45 115C110 60 180 20 290 80', BLUE) + text(90, 136, 'a') + text(230, 136, 'b') + text(160, 95, '∫ f(x) dx'));
  add('Karmaşık Sayılar', '3 + 4i, düzlemde sağa 3 yukarı 4 noktasıdır; başlangıca uzaklığı 5’tir.',
    axes(100, 125) + line(100, 125, 160, 45, BLUE) + line(160, 45, 160, 125, null, true) + dot(160, 45, BLUE) + text(190, 40, '3 + 4i', BLUE) + text(130, 139, '3') + text(172, 90, '4') + text(118, 80, '5'));

  // Geometri
  add('Doğruda Açı', 'İki paralel doğruyu bir doğru keserse: aynı renkli açılar eşittir (yöndeş ve iç ters), mavi + kırmızı = 180°.',
    line(20, 45, 300, 45) + line(20, 110, 300, 110) + line(100, 140, 220, 15) + text(208, 39, 'α', BLUE) + text(178, 39, 'β', RED) + text(145, 104, 'α', BLUE) + text(114, 104, 'β', RED) + text(160, 62, 'α', BLUE) + text(282, 38, 'd₁') + text(282, 103, 'd₂'));
  add('Üçgende Açı', 'Dış açı = karşıdaki iki iç açının toplamı: x = a + b.',
    poly('50,120 200,120 120,20') + line(200, 120, 290, 120, null, true) + text(75, 113, 'a') + text(121, 48, 'b') + text(178, 113, 'c') + text(222, 108, 'x = a + b', RED));
  add('Ek Çizimler', '30° görünce karşı kenara dik indir (kesikli): 30-60-90 üçgeni oluşur, dikme eğik kenarın yarısıdır.',
    poly('40,120 270,120 170,45') + line(170, 45, 170, 120, RED, true) + right(170, 120, 10, -10) + text(72, 114, '30°') + text(92, 74, '8') + text(184, 90, '4', RED));
  add('Özel Üçgenler', '30-60-90 ve 45-45-90 üçgenlerinin kenar oranları.',
    poly('20,120 140,120 140,50') + right(140, 120, -9, -9) + text(48, 115, '30°') + text(128, 72, '60°') + text(152, 90, 'a') + text(80, 137, 'a√3') + text(68, 74, '2a') + poly('200,120 280,120 280,40') + right(280, 120, -9, -9) + text(223, 115, '45°') + text(265, 70, '45°') + text(292, 85, 'a') + text(240, 137, 'a') + text(222, 70, 'a√2'));
  add('Dik Üçgen', 'Dik köşeden inen yükseklik hipotenüsü p ve k parçalarına ayırır: h² = p·k.',
    poly('40,120 280,120 120,8') + right(120, 120, 10, -10) + line(120, 8, 120, 120, RED) + text(132, 80, 'h', RED) + text(80, 137, 'p') + text(200, 137, 'k') + text(68, 68, 'b') + text(210, 66, 'a'));
  add('İkizkenar Üçgen', 'Tepeden inen dikme tabanı ve tepe açısını ikiye böler. Eşit çentikler eşit kenar demektir.',
    poly('80,125 240,125 160,20') + line(160, 20, 160, 125, RED) + right(160, 125, 10, -10) + path('M114 68l12 9M206 68l-12 9M115 121v8M125 121v8M195 121v8M205 121v8') + text(120, 143, 'eşit') + text(200, 143, 'eşit'));
  add('Eşkenar Üçgen', 'Bir kenar a ise yükseklik a√3/2.',
    poly('90,125 230,125 160,4') + line(160, 4, 160, 125, RED) + right(160, 125, 10, -10) + text(110, 66, 'a') + text(210, 66, 'a') + text(125, 141, 'a/2') + text(195, 141, 'a/2') + text(182, 90, 'a√3/2', RED));
  add('Açıortay', 'Açıortay karşı kenarı komşu kenarların oranında böler: c/b = m/n.',
    poly('120,15 30,125 270,125') + line(120, 15, 134, 125, RED) + text(68, 70, 'c') + text(205, 68, 'b') + text(82, 141, 'm') + text(202, 141, 'n') + text(113, 46, 'α') + text(137, 46, 'α'));
  add('Kenarortay|Üçgende Merkezler', 'Üç kenarortay G ağırlık merkezinde kesişir; her biri köşeden itibaren 2’ye 1 bölünür.',
    poly('160,15 40,130 280,130') + line(160, 15, 160, 130, BLUE) + line(40, 130, 220, 73, BLUE) + line(280, 130, 100, 73, BLUE) + dot(160, 92, RED) + text(173, 90, 'G', RED) + text(150, 55, '2') + text(151, 118, '1'));
  add('Üçgende Eşlik – Benzerlik', 'Tabana paralel çizgi küçük bir benzer üçgen ayırır: kenar oranı 1/2 ise alan oranı 1/4.',
    poly('160,15 40,130 280,130') + poly('160,15 100,72.5 220,72.5', FILL) + text(118, 40, '3') + text(58, 105, '3') + text(160, 68, '4') + text(160, 146, '8'), 155);
  add('Açı – Kenar Bağıntıları', 'En büyük açının karşısındaki kenar en uzundur (kırmızı).',
    poly('30,120 290,120 90,50') + line(30, 120, 290, 120, RED) + text(90, 68, '100°', RED) + text(60, 115, '50°') + text(245, 115, '30°') + text(160, 138, 'en uzun kenar', RED));
  add('Üçgende Alan', 'Geniş açılı üçgende yükseklik şeklin dışında kalabilir; taban uzantısına dik inilir.',
    poly('110,120 220,120 270,25', FILL) + line(220, 120, 270, 120, null, true) + line(270, 25, 270, 120, RED, true) + right(270, 120, -9, -9) + text(165, 138, 'taban') + text(283, 75, 'h', RED));
  add('Çokgenler', 'Bir köşeden köşegen çizince beşgen 3 üçgene ayrılır: iç açılar toplamı 3 × 180° = 540°.',
    poly('160,10 250,62 215,140 105,140 70,62') + line(160, 10, 215, 140, RED, true) + line(160, 10, 105, 140, RED, true) + text(112, 80, '1') + text(160, 110, '2') + text(208, 80, '3'), 155);
  add('Dörtgenler|Özel Dörtgenler', 'Köşegenler karşılıklı köşeleri birleştirir ve dörtgeni üçgenlere ayırır.',
    poly('60,40 220,20 280,120 40,130') + line(60, 40, 280, 120, BLUE) + line(220, 20, 40, 130, BLUE) + text(150, 24, 'a') + text(262, 66, 'b') + text(165, 143, 'c') + text(38, 85, 'd'), 155);
  add('Deltoid', 'Aynı işaretli kenarlar eşittir; köşegenler dik kesişir.',
    poly('160,10 230,60 160,140 90,60') + line(160, 10, 160, 140, BLUE) + line(90, 60, 230, 60, BLUE) + right(160, 60, 9, -9) + text(115, 30, '●') + text(205, 30, '●') + text(112, 108, '■') + text(208, 108, '■'), 155);
  add('Paralelkenar', 'Yükseklik eğik kenar değil, tabana dik inen kırmızı çizgidir. Köşegenler birbirinin ortasından geçer.',
    poly('50,120 230,120 280,30 100,30') + line(100, 30, 100, 120, RED, true) + right(100, 120, 9, -9) + line(50, 120, 280, 30, BLUE) + line(100, 30, 230, 120, BLUE) + text(112, 100, 'h', RED) + text(140, 138, 'taban a'));
  add('Eşkenar Dörtgen', 'Dört kenar eşit; köşegenler dik kesişip birbirini ortalar.',
    poly('160,15 270,75 160,135 50,75') + line(160, 15, 160, 135, BLUE) + line(50, 75, 270, 75, BLUE) + right(160, 75, 9, -9) + text(95, 40, 'a') + text(225, 40, 'a') + text(95, 122, 'a') + text(225, 122, 'a'));
  add('Dikdörtgen', 'Köşegenler eşittir: a ve b dik kenarlı üçgenin hipotenüsü √(a² + b²).',
    `<rect x="60" y="25" width="200" height="95"/>` + line(60, 120, 260, 25, BLUE) + line(60, 25, 260, 120, BLUE) + text(160, 137, 'a') + text(272, 76, 'b'));
  add('Kare', 'Kenar a, köşegen a√2.',
    `<rect x="100" y="12" width="120" height="120"/>` + line(100, 132, 220, 12, BLUE) + line(100, 12, 220, 132, BLUE) + right(220, 132, -9, -9) + text(160, 148, 'a') + text(233, 76, 'a') + text(206, 46, 'a√2', BLUE), 155);
  add('Yamuk|İkizkenar', 'Alt ve üst taban paraleldir. Kesikli orta taban tabanların ortalamasıdır.',
    poly('40,120 280,120 220,30 100,30') + line(70, 75, 250, 75, BLUE, true) + line(100, 30, 100, 120, RED, true) + text(160, 22, 'c') + text(160, 138, 'a') + text(175, 70, '(a + c)/2', BLUE) + text(112, 100, 'h', RED));
  add('Çember ve Daire', 'Çemberin parçaları.',
    circle(150, 75, 60) + dot(150, 75) + line(150, 75, 192, 32, BLUE) + text(185, 62, 'yarıçap', BLUE) + line(98, 105, 202, 105, RED) + text(150, 100, 'kiriş', RED) + line(210, 10, 210, 140) + text(240, 75, 'teğet'));
  add('Çemberde Açı', 'Aynı yayı gören merkez açı (mavi), çevre açının (kırmızı) 2 katıdır.',
    circle(160, 75, 62) + line(106, 106, 160, 75, BLUE) + line(214, 106, 160, 75, BLUE) + line(106, 106, 160, 13, RED) + line(214, 106, 160, 13, RED) + dot(160, 75) + text(160, 95, '2α', BLUE) + text(160, 44, 'α', RED), 145);
  add('Çemberde Uzunluk', 'Dışarıdaki P noktasından çizilen iki teğet eşittir: PA = PB.',
    circle(210, 75, 50) + dot(210, 75) + line(40, 75, 193, 28, BLUE) + line(40, 75, 193, 122, BLUE) + line(210, 75, 193, 28, null, true) + line(210, 75, 193, 122, null, true) + text(28, 79, 'P') + text(192, 18, 'A') + text(192, 140, 'B'));
  add('Dairede Alan', 'Daire dilimi, dairenin α/360 kadarıdır (90° ise dörtte biri).',
    circle(160, 75, 60) + path('M160 75V15A60 60 0 0 1 220 75Z', BLUE, FILL) + right(160, 75, 10, -10) + text(185, 55, 'dilim') + text(150, 50, 'r'));
  add('Analitik Geometri|Noktanın Analitiği', 'A(1,1) ve B(5,4) arasında dik üçgen kur: yatay 4, dikey 3, uzaklık 5.',
    axes(50, 130) + line(80, 100, 200, 10, BLUE) + line(80, 100, 200, 100, null, true) + line(200, 100, 200, 10, null, true) + dot(80, 100) + dot(200, 10) + text(68, 96, 'A') + text(214, 14, 'B') + text(140, 116, 'Δx = 4') + text(228, 60, 'Δy = 3') + text(125, 50, '5', BLUE));
  add('Doğrunun Analitiği', 'Eğim = dikey değişim / yatay değişim. Sağa 2 gidince 1 çıkıyorsa eğim 1/2.',
    axes(60, 120) + line(20, 130, 280, 0, BLUE) + line(100, 90, 180, 90, null, true) + line(180, 90, 180, 50, RED, true) + text(140, 106, '2') + text(192, 74, '1', RED));
  add('Dönüşüm Geometrisi', 'y eksenine göre yansıma: (x, y) → (−x, y). Ayna görüntüsü eksene aynı uzaklıktadır.',
    axes(160, 120) + poly('185,100 260,100 185,40', FILL, BLUE) + poly('135,100 60,100 135,40', 'none', RED) + text(230, 60, 'şekil', BLUE) + text(85, 60, 'görüntü', RED));
  add('Çemberin Analitiği', 'Merkezi (a, b), yarıçapı r: çember üzerindeki her nokta merkeze r uzaklıktadır.',
    axes(50, 130) + circle(170, 70, 50, BLUE) + dot(170, 70) + line(170, 70, 213, 45, RED) + text(150, 85, '(a, b)') + text(187, 52, 'r', RED));
  add('Katı Cisimler|Katı Cisimler (Uzay Geometri)|Silindir', 'Silindirin yan yüzü açılınca dikdörtgen olur: eni taban çevresi 2πr, boyu h.',
    cylinder(70, 30, 35, 80) + line(70, 30, 105, 30, RED) + text(88, 26, 'r', RED) + text(118, 75, 'h') + `<rect x="150" y="30" width="150" height="80" fill="${FILL}"/>` + text(225, 75, 'yanal yüz') + text(225, 128, '2πr'));
  add('Prizmalar', 'Dikdörtgen prizma: hacim = taban alanı (a·b) × yükseklik c.',
    poly('70,50 210,50 210,130 70,130', FILL) + poly('70,50 110,20 250,20 210,50') + poly('210,50 250,20 250,100 210,130') + text(140, 146, 'a') + text(238, 124, 'b') + text(262, 62, 'c'), 155);
  add('Küp', 'Kırmızı: yüz köşegeni a√2. Mavi: cisim köşegeni a√3 (küpün içinden geçer).',
    poly('90,50 180,50 180,140 90,140') + poly('90,50 130,15 220,15 180,50') + poly('180,50 220,15 220,105 180,140') + line(90, 140, 180, 50, RED) + line(90, 140, 220, 15, BLUE, true) + text(135, 155, 'a'), 160);
  add('Piramit', 'h cisim yüksekliği (tepeden tabana dik); yan yükseklik yan yüzün üzerindedir.',
    poly('70,115 200,115 260,85 130,85') + line(165, 15, 70, 115) + line(165, 15, 200, 115) + line(165, 15, 260, 85) + line(165, 15, 130, 85, null, true) + line(165, 15, 165, 100, RED, true) + line(165, 15, 135, 115, BLUE) + text(177, 70, 'h', RED) + text(105, 60, 'yan yükseklik', BLUE), 130);
  add('Koni', 'h, r ve ana doğru l bir dik üçgen oluşturur: h² + r² = l².',
    `<ellipse cx="160" cy="115" rx="60" ry="15"/>` + line(100, 115, 160, 15) + line(220, 115, 160, 15) + line(160, 15, 160, 115, RED, true) + line(160, 115, 220, 115, BLUE) + text(148, 75, 'h', RED) + text(190, 110, 'r', BLUE) + text(202, 62, 'l'), 140);
  add('Küre', 'Merkezden d uzaklıktaki kesit bir dairedir: r² = d² + (kesit yarıçapı)².',
    circle(160, 75, 62) + `<ellipse cx="160" cy="40" rx="51" ry="10" stroke="${BLUE}"/>` + dot(160, 75) + line(160, 75, 160, 40, RED) + line(160, 40, 211, 40, BLUE) + line(160, 75, 211, 40) + text(150, 60, 'd', RED) + text(192, 65, 'r'), 145);
})(globalThis.L);
