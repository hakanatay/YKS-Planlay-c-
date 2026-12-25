// Çıkmış sorular: yıl yıl ÖSYM kitapçıkları ve çözüm aramaları. Soru metinleri telifli olduğu için uygulamaya kopyalanmaz.
(function (L) {
  const YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018];
  const OSYM = 'https://www.osym.gov.tr/';
  const BOOKLETS = {
    2018: OSYM + '2018yks-tyt-ayt-ydt-temel-soru-kitapciklari-ve-cevap-anahtarlari',
    2024: OSYM + '2024-yuksekogretim-kurumlari-sinavi-2024yks-temel-soru-kitapciklari-ve-cevap-anahtarlari-yayimlandi',
    2026: OSYM + '2026-yuksekogretim-kurumlari-sinavi-2026yks-temel-soru-kitapciklari-ve-cevap-anahtarlari-yayimlandi',
  };
  const search = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
  function pastPaper(year) {
    return {
      booklet: BOOKLETS[year] || OSYM + 'SinavGrubu/Index/2',
      direct: !!BOOKLETS[year],
      tyt: search(`${year} TYT çıkmış soru çözümleri`),
      ayt: search(`${year} AYT çıkmış soru çözümleri`),
    };
  }
  Object.assign(L, { pastPaper, PAST: { YEARS } });
})(globalThis.L);

if (typeof document !== 'undefined') {
  const link = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`;
  Pages.past = () => `<p class="muted small">Sorular ve cevap anahtarı ÖSYM’nin kitapçığındadır (telifli olduğu için buraya kopyalanmadı). YouTube bağlantıları arama sonucu açar; internet gerekir.</p>
    <section>${L.PAST.YEARS.map(y => {
      const p = L.pastPaper(y);
      return `<div class="leaf past"><b>${y}</b> ${link(p.booklet, p.direct ? 'ÖSYM kitapçığı' : 'ÖSYM YKS sayfası')} ${link(p.tyt, 'TYT çözümleri')} ${link(p.ayt, 'AYT çözümleri')}</div>`;
    }).join('')}</section>`;
}
