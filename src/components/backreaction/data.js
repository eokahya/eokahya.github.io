/**
 * Verified scientific data and bilingual (TR/EN) content for:
 * "Quantum Gravitational Backreaction at One and Two Loops: A Reassessment"
 * Author: Emre O. Kahya (Istanbul Technical University)
 *
 * All exact rational values are independently checked against:
 * manuscript.tex, ward.tex, print-notes.tex, ERRATA.md,
 * checks/direct-output.txt, checks/flat-limit-output.txt,
 * checks/coverage-strict-output.txt, and antigravity/ward/verified-output.txt.
 */

export const companionData = {
  diagrams: [
    {
      id: '2a',
      code: '(2a)',
      role: 'changed',
      tw: { alpha: '-492', gamma: '1157/6', h: '4309/54', hVal: 4309 / 54, lam: '-838/9', lamVal: -838 / 9, A3: '7180/81', C2: '319/3', C2printed: '319/6' },
      direct: { alpha: '-576', gamma: '673/3', h: '2501/27', hVal: 2501 / 27, lam: '-964/9', lamVal: -964 / 9, A3: '8440/81', C2: '382/3' },
      unshifted: { alpha: '—', gamma: '—', h: '1970/27', hVal: 1970 / 27, lam: '-2437/36', lamVal: -2437 / 36 },
      volContact: '(-472, 1103/6) + (-104, 81/2) = (-576, 673/3)',
      logSplit: '≤1 log: (-1144/3, 845/3) · 2-log: (-584/3, -172/3)',
      tr: {
        name: 'Üçlü Graviton Döngüsü',
        badge: 'Değişimin Tek Kaynağı',
        short: 'İç graviton öz-enerjisi; Δh = +77/6 farkının tamamı buradan gelir.',
        desc: 'Sabit x düğümünden çıkan iki dış graviton çizgisi y ve z düğümlerinde iç graviton döngüsüne bağlanır. Yalnız bu grafikte önde gelen L² katsayısı (-492, 1157/6) yerine (-576, 673/3) olur; h katkısı 4309/54’ten 2501/27’ye (+77/6) çıkar.',
        note: 'İki bağımsız yeniden yapılandırılmış öz-enerji yerleştirme rotası (A ve B) da bu çifti tam olarak yeniden üretir; ancak ≤1 log sektörü doğrudan hesabın entegrasyon yazılımını paylaşır.'
      },
      en: {
        name: 'Cubic Graviton Loop',
        badge: 'Sole Source of Change',
        short: 'Inner graviton self-energy; accounts for the entire Δh = +77/6 shift.',
        desc: 'Two outer graviton lines from the fixed vertex x connect to an inner graviton loop between y and z. Only this topology changes its leading L² projection, from (-492, 1157/6) to (-576, 673/3), raising its h contribution from 4309/54 to 2501/27 (+77/6).',
        note: 'Both reconstructed self-energy insertion routes (A and B) reproduce this exact pair, though the ≤1-log sector shares the direct project’s integration library.'
      }
    },
    {
      id: '2b',
      code: '(2b)',
      role: 'control',
      tw: { alpha: '234', gamma: '-400/3', h: '-1649/27', hVal: -1649 / 27, lam: '898/9', lamVal: 898 / 9, A3: '-2416/81', C2: '98/3', C2printed: '49/3' },
      direct: { alpha: '234', gamma: '-400/3', h: '-1649/27', hVal: -1649 / 27, lam: '898/9', lamVal: 898 / 9, A3: '-2416/81', C2: '98/3' },
      unshifted: { alpha: '—', gamma: '—', h: '-22465/216', hVal: -22465 / 216, lam: '1552/9', lamVal: 1552 / 9 },
      volContact: '(246, -328/3) + (-12, -24) = (234, -400/3)',
      logSplit: 'YTW v1 basılı hayalet tanısı: (103, -551/6) (ortak ölçekle uyuşmaz)',
      tr: {
        name: 'İç Hayalet Döngüsü',
        badge: 'Kontrol Ölçütü',
        short: 'İşaret, simetri ağırlığı, kontur dalı ve türev kuralı için kalibrasyon kontrolü.',
        desc: 'Dış graviton bacakları aynıdır; iç döngüde kapalı yönlü hayalet (ghost) çizgileri dolaşır. Kesin türevli doğrudan 4B hesabı ve her iki öz-enerji yerleştirme rotası TW’nin (234, -400/3) değerini tam olarak yeniden üretir.',
        note: 'Türev paylarından ±iε kayması atıldığında (-22465/216) bu uyum hemen bozulur. Basılı YTW v1 hayalet katsayılarının doğrudan yerleştirilmesi (103, -551/6) verir ve tek bir ortak normalizasyonla (234/103 ≠ 800/551) TW ile eşleşemez.'
      },
      en: {
        name: 'Inner Ghost Loop',
        badge: 'Control Benchmark',
        short: 'Calibrates signs, symmetry weights, contour branches, and derivative rule.',
        desc: 'Shares the outer graviton legs of (2a) while an oriented closed ghost loop runs between y and z. Both the exact-derivative direct 4D calculation and the two insertion routes reproduce TW’s (234, -400/3) identically.',
        note: 'Dropping ±iε from differentiated numerators breaks this match immediately (-22465/216). Inserting literal printed YTW v1 ghost entries gives (103, -551/6), which cannot match TW by any single normalization (234/103 ≠ 800/551).'
      }
    },
    {
      id: '2c',
      code: '(2c)',
      role: 'matched',
      tw: { alpha: '216', gamma: '-56', h: '-172/9', hVal: -172 / 9, lam: '8/3', lamVal: 8 / 3, A3: '-1280/27', C2: '-104', C2printed: '-52' },
      direct: { alpha: '216', gamma: '-56', h: '-172/9', hVal: -172 / 9, lam: '8/3', lamVal: 8 / 3, A3: '-1280/27', C2: '-104' },
      unshifted: { alpha: '—', gamma: '—', h: '-787/36', hVal: -787 / 36, lam: '43/6', lamVal: 43 / 6 },
      volContact: 'TW ile kesin türevde tam eşleşme; kaydırılmamış payda bozulur.',
      logSplit: 'Yalnız doğrudan 4B rotasıyla hesaplanır.',
      tr: {
        name: 'Dış Hayalet Devresi',
        badge: 'TW ile Eşleşir',
        short: 'Hayalet döngüsü dış x düğümünden geçer; kesin türevde TW ile tam uyumlu.',
        desc: 'Bu üç-düğümlü grafikte hayalet devresi sabit x düğümünden geçerken y ve z arasında bir graviton çizgisi uzanır. Kesin türev kuralı TW’nin (216, -56) ve h = -172/9 değerini tam doğrular; kaydırılmamış pay (-787/36) uyumu kaybeder.',
        note: 'Öz-enerji yerleştirme rotaları yalnız (2a,b)’yi üretir; (2c–f) toplam h hesabına doğrudan 4B entegrasyonundan girer.'
      },
      en: {
        name: 'Outer Ghost Circuit',
        badge: 'Matches TW',
        short: 'Ghost circuit passes through x; matches TW under exact derivatives.',
        desc: 'In this three-cubic graph the ghost circuit passes through the fixed vertex x while a graviton bridges y and z. Exact derivatives reproduce TW’s (216, -56) and h = -172/9, whereas unshifted numerators lose agreement (-787/36).',
        note: 'The self-energy insertion routes compute only (2a,b); graphs (2c–f) enter the total from the direct 4D calculation.'
      }
    },
    {
      id: '2d',
      code: '(2d)',
      role: 'matched',
      tw: { alpha: '-30', gamma: '4', h: '5/9', hVal: 5 / 9, lam: '14/3', lamVal: 14 / 3, A3: '208/27', C2: '22', C2printed: '11' },
      direct: { alpha: '-30', gamma: '4', h: '5/9', hVal: 5 / 9, lam: '14/3', lamVal: 14 / 3, A3: '208/27', C2: '22' },
      unshifted: { alpha: '-30', gamma: '4', h: '5/9', hVal: 5 / 9, lam: '14/3', lamVal: 14 / 3 },
      volContact: 'TW Denk. (4.22): (a,c)=(-13/3, 2) [2⁶π⁴] → (α,γ)=(-30, 4) [2⁷π⁴]',
      logSplit: 'Her iki türev kuralında da değişmez (5/9).',
      tr: {
        name: 'Dörtlü–Üçlü Grafik',
        badge: 'TW ile Eşleşir',
        short: 'Tek entegre edilen iç düğüm (y); her iki türev kuralında da h = 5/9.',
        desc: 'Dörtlü x düğümü ile üçlü y düğümü üç graviton çizgisiyle bağlanır. TW Denk. (4.22) ortak birime dönüştürüldüğünde (-30, 4) verir. Hem kesin türev hem kaydırılmamış pay kuralları bu sonucu aynen verir.',
        note: 'Kesme polinomunda (-30, 0, 30) ve (4, 0, -4) ile saf L·E karışık terimi yoktur ve A+B+C = 0 sağlanır.'
      },
      en: {
        name: 'Quartic–Cubic Graph',
        badge: 'Matches TW',
        short: 'One integrated vertex (y); yields h = 5/9 under both derivative rules.',
        desc: 'Three graviton propagators join a quartic vertex x to a cubic vertex y. Converting TW Eq. (4.22) to the common unit yields (-30, 4). Both exact-derivative and unshifted-numerator prescriptions give the same value.',
        note: 'In the cutoff polynomial it gives (-30, 0, 30) and (4, 0, -4), with zero L·E cross term and A+B+C = 0.'
      }
    },
    {
      id: '2e',
      code: '(2e)',
      role: 'zero',
      tw: { alpha: '0', gamma: '0', h: '0', hVal: 0, lam: '0', lamVal: 0, A3: '0', C2: '0', C2printed: '0' },
      direct: { alpha: '0', gamma: '0', h: '0', hVal: 0, lam: '0', lamVal: 0, A3: '0', C2: '0' },
      unshifted: { alpha: '0', gamma: '0', h: '0', hVal: 0, lam: '0', lamVal: 0 },
      volContact: 'Saf L² terimi = 0; iç temaslarla birlikte LE ve E² yuvalarına girer.',
      logSplit: 'Tablo 4 (iç temas + 2e): α=(0,-1296,1296), γ=(0,553,-553)',
      tr: {
        name: 'İribaş (Tadpole)',
        badge: 'Saf L² = 0',
        short: 'y düğümünde öz-döngü; sabit kesmede saf L² katkısı sıfır.',
        desc: 'Üçlü x düğümü dörtlü y düğümüne iki çizgiyle bağlanır ve y’de kapalı bir öz-döngü bulunur. TW logaritma sayımı ve doğrudan 4B hesabı saf L² kanalında sıfır verir; ancak kesmeye bağlı LE ve E² terimlerinde yerel eklemelerle rol oynar.',
        note: 'Tam boyutsal düzenlileştirmede (D ≠ 4) çakışan A yayıcısı 2 ln a içerdiğinden (2e) yeniden hesaplanmalıdır.'
      },
      en: {
        name: 'Tadpole Graph',
        badge: 'Pure L² = 0',
        short: 'Self-loop at vertex y; zero pure L² contribution at fixed cutoff.',
        desc: 'Cubic vertex x connects twice to quartic vertex y, which carries a closed self-loop. Both TW log counting and the direct 4D evaluation give zero pure L², though retained local additions enter the cutoff-dependent LE and E² slots.',
        note: 'In full dimensional regularization (D ≠ 4), the coincident A propagator carries 2 ln a, so (2e) must be recomputed.'
      }
    },
    {
      id: '2f',
      code: '(2f)',
      role: 'zero',
      tw: { alpha: '0', gamma: '0', h: '0', hVal: 0, lam: '0', lamVal: 0, A3: '0', C2: '0', C2printed: '0' },
      direct: { alpha: '0', gamma: '0', h: '0', hVal: 0, lam: '0', lamVal: 0, A3: '0', C2: '0' },
      unshifted: { alpha: '0', gamma: '0', h: '0', hVal: 0, lam: '0', lamVal: 0 },
      volContact: 'Tek beşli düğüm (x); tüm (L², LE, E²) katsayıları sıfır.',
      logSplit: 'Tablo 4: α=(0,0,0), γ=(0,0,0)',
      tr: {
        name: 'Çift İribaş',
        badge: 'Saf L² = 0',
        short: 'Tek beşli x düğümünde iki kapalı döngü; 4B sabit kesmede sıfır.',
        desc: 'İki kapalı graviton döngüsü doğrudan tek bir beşli x düğümünde başlar ve biter. Doğrudan 4B sabit eş-hareketli kesme hesabında (L², LE, E²) yuvalarının tamamında sıfır verir.',
        note: 'Boyutsal düzenlileştirmede (2e,f) ve karşı-terim düğümlerinin yeniden değerlendirilmesi açık problemdir.'
      },
      en: {
        name: 'Two Tadpoles',
        badge: 'Pure L² = 0',
        short: 'Two closed loops at one quintic vertex x; zero in 4D fixed cutoff.',
        desc: 'Two closed graviton loops begin and end at a single quintic vertex x. In the 4D fixed comoving-cutoff calculation all three (L², LE, E²) slots vanish.',
        note: 'Re-evaluating (2e,f) and counterterm insertions in full dimensional regularization remains an open problem.'
      }
    }
  ],

  totals: {
    tw: { alpha: '-72', gamma: '15/2', ahat: '-43', chat: '15', A3: '172/9', C2: '57', h: '1/6', hVal: 1 / 6, lam: '14', lamVal: 14 },
    direct: { alpha: '-156', gamma: '39', ahat: '-78', chat: '78', A3: '104/3', C2: '78', h: '13', hVal: 13, lam: '0', lamVal: 0 },
    unshifted: { alpha: '181/4', gamma: '-395/4', ahat: '-107/3', chat: '-395/2', A3: '428/27', C2: '609/4', h: '-3769/72', hVal: -3769 / 72, lam: '1399/12', lamVal: 1399 / 12 }
  },

  // All 21 exact rows from antigravity/ward/verified-output.txt at x=(-1/2,1,0,0), x'=(-1,0,0,0), H=1, dx^2=3/4
  wardRows: [
    { i: 1, c0A: '-2070362/1215', c0B: '-2070362/1215', c0C: '-2070362/1215', c1A: '7408/81', c1C: '7408/81', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 2, c0A: '-175876/243', c0B: '-175876/243', c0C: '-175876/243', c1A: '-12388/81', c1C: '-12388/81', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 3, c0A: '48188/81', c0B: '48188/81', c0C: '48188/81', c1A: '-6824/81', c1C: '-6824/81', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 4, c0A: '-1196/9', c0B: '-1196/9', c0C: '-1196/9', c1A: '-2288/81', c1C: '-2288/81', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 5, c0A: '34520/27', c0B: '34520/27', c0C: '34520/27', c1A: '-6736/81', c1C: '-6736/81', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 6, c0A: '742204/243', c0B: '742204/243', c0C: '742204/243', c1A: '-31756/81', c1C: '-31756/81', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 7, c0A: '-33766/135', c0B: '-33766/135', c0C: '-33766/135', c1A: '-244/27', c1C: '-244/27', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 8, c0A: '-83464/243', c0B: '-83464/243', c0C: '-83464/243', c1A: '4592/27', c1C: '4592/27', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 9, c0A: '4112/9', c0B: '4112/9', c0C: '4112/9', c1A: '-3224/9', c1C: '-3224/9', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 10, c0A: '34024/243', c0B: '34024/243', c0C: '34024/243', c1A: '-27448/243', c1C: '-27448/243', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 11, c0A: '51028/243', c0B: '51028/243', c0C: '51028/243', c1A: '173312/243', c1C: '173312/243', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 12, c0A: '-975452/3645', c0B: '-975452/3645', c0C: '-975452/3645', c1A: '117652/243', c1C: '117652/243', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 13, c0A: '20240/27', c0B: '20240/27', c0C: '20240/27', c1A: '-1216/9', c1C: '-1216/9', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 14, c0A: '188612/243', c0B: '188612/243', c0C: '188612/243', c1A: '31760/81', c1C: '31760/81', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 15, c0A: '-406540/243', c0B: '-406540/243', c0C: '-406540/243', c1A: '27152/81', c1C: '27152/81', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 16, c0A: '-288532/243', c0B: '-288532/243', c0C: '-288532/243', c1A: '-5072/27', c1C: '-5072/27', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 17, c0A: '55532/243', c0B: '55532/243', c0C: '55532/243', c1A: '-9584/27', c1C: '-9584/27', dc0A: '0', dc0B: '0', dc1: '0', changed: false },
    { i: 18, c0A: '-2906588/2187', c0B: '-23273588/2187', c0C: '-1876336/729', c1A: '-81112/729', c1C: '76520/243', dc0A: '2722420/2187', dc0B: '-17644580/2187', dc1: '-310672/729', changed: true },
    { i: 19, c0A: '-145280/729', c0B: '-145280/729', c0C: '-249968/729', c1A: '47008/243', c1C: '47008/243', dc0A: '11632/81', dc0B: '11632/81', dc1: '0', changed: true },
    { i: 20, c0A: '126448/729', c0B: '126448/729', c0C: '493936/729', c1A: '-193376/243', c1C: '-193376/243', dc0A: '-40832/81', dc0B: '-40832/81', dc1: '0', changed: true },
    { i: 21, c0A: '1254400/243', c0B: '1254400/243', c0C: '250880/243', c1A: '0', c1C: '0', dc0A: '1003520/243', dc0B: '1003520/243', dc1: '0', changed: true }
  ],

  cutoffRows: [
    { labelTr: '(2a) Doğrudan', labelEn: '(2a) Direct', aL2: -576, aLE: 1984, aE2: -1408, gL2: '673/3', gLE: '-2555/3', gE2: '1882/3', sumZero: true },
    { labelTr: '(2b) Hayalet', labelEn: '(2b) Ghost', aL2: 234, aLE: -460, aE2: 226, gL2: '-400/3', gLE: '668/3', gE2: '-268/3', sumZero: true },
    { labelTr: '(2c) Dış hayalet', labelEn: '(2c) Outer ghost', aL2: 216, aLE: -204, aE2: -12, gL2: '-56', gLE: '70', gE2: '-14', sumZero: true },
    { labelTr: '(2d) Dörtlü–üçlü', labelEn: '(2d) Quartic–cubic', aL2: -30, aLE: 0, aE2: 30, gL2: '4', gLE: '0', gE2: '-4', sumZero: true },
    { labelTr: 'İç temaslar + (2e)', labelEn: 'Inner contacts + (2e)', aL2: 0, aLE: -1296, aE2: 1296, gL2: '0', gLE: '553', gE2: '-553', sumZero: true },
    { labelTr: '(2f) Çift iribaş', labelEn: '(2f) Two tadpoles', aL2: 0, aLE: 0, aE2: 0, gL2: '0', gLE: '0', gE2: '0', sumZero: true },
    { labelTr: 'Toplam (doğrudan)', labelEn: 'Total (direct)', aL2: -156, aLE: 24, aE2: 132, gL2: '39', gLE: '-6', gE2: '-33', sumZero: true, isTotal: true },
    { labelTr: '(2a) Yerel-olmayan yerleştirme (A & B)', labelEn: '(2a) Nonlocal insertion (A & B)', aL2: -576, aLE: 672, aE2: -640, gL2: '673/3', gLE: '-1394/3', gE2: '769/3', sumZero: false, isNote: true }
  ],

  i18n: {
    tr: {
      pageTitle: 'İki Döngüde Kuantum Kütleçekimsel Geri Tepki — Etkileşimli Görsel Eşlikçi',
      skipLink: 'Ana içeriğe atla',
      brandSub: 'Etkileşimli Bilimsel Eşlikçi',
      navLab: 'Diyagram Laboratuvarı',
      navProp: 'Propagasyon & (5.2b)',
      navWard: 'Ward Mikroskobu',
      navLimits: 'Kanıtın Sınırları',
      statusBadge: 'Yazar Önbaskısı · Physical Review D’ye gönderildi (henüz kabul edilmedi) · 25 Kasım 2026',
      heroTitle: 'Bir ve İki Döngüde Kuantum Kütleçekimsel Geri Tepki: Yeniden Değerlendirme',
      heroOrigTitle: 'Quantum Gravitational Backreaction at One and Two Loops: A Reassessment',
      heroAuthor: 'Emre O. Kahya · İstanbul Teknik Üniversitesi, Fizik Bölümü',
      heroLead: 'Tsamis ve Woodard’ın (TW) eşleştirilmiş 4B kurulumunda ortalama metrikten çıkarılan genişleme hızı iki döngüde yine yavaşlar; ancak yalnızca üçlü graviton diyagramı (2a)’nın yeniden türetilmesi önde gelen katsayıyı h = 1/6’dan h = 13’e (+77/6, eşit eşleşme ve zamanda 78 kat daha büyük pertürbatif düşüş) taşır. Ayrı bir tek döngülü testte, YTW v1 (arXiv:2611.02120v1) Tablo 6–7’nin basılı yerel-olmayan toplamı ayrık bir uzay-benzeri noktada Denk. (86) Ward özdeşliğini sağlamaz.',
      scopePrefix: 'h = 13 kapsamı:',
      scopeChips: [
        '4B (D = 4)',
        'TW Ayarı',
        'TW Başlangıç Durumu',
        'Ortalama Metrik ⟨g_μν⟩',
        'Sabit Eş-Hareketli Kesme',
        'Önde Gelen (Ht)² Terimi (13K(Ht)² ≪ 1)'
      ],
      kpiTwLabel: 'TW (1996/97) Toplamı',
      kpiDirectLabel: 'Doğrudan 4B (Kesin Türev)',
      kpiDiffLabel: 'Yalnız (2a) Kaynaklı Fark',
      kpiRatioLabel: 'Eşit K ve Ht’de Oran',
      kpiRatioSub: '13 / (1/6) · yalnız pertürbatif rejimde',
      kpiTwSub: 'h_TW = 4309/54 − 2150/27',
      kpiDirectSub: 'h = 2501/27 − 2150/27 · λ = 0',
      kpiDiffSub: 'Δ(2a) = (−84, +63/2) → Δh = +77/6',

      // Section 1
      sec1Tag: 'BÖLÜM 01 · İKİ DÖNGÜLÜ FEYNMAN MUHASEBESİ',
      sec1Title: 'Diyagram Laboratuvarı: Neredeyse Sıfırlanan İptalin Açılması',
      sec1Intro: 'Altı iki-döngülü tek-nokta topolojisini (TW Şek. 2’den özgün SVG çizimler) inceleyin. TW hesabında (2a)’nın pozitif katkısı (+79.80) ile diğer grafiklerin toplamı (−79.63) neredeyse birbirini götürür ve geriye yalnızca 1/6 bırakır. (2a) yeniden türetildiğinde diğer tüm diyagramlar sabit kalırken bu iptal açılır.',
      modeLabel: 'Hesaplama kuralı:',
      modeTW: 'TW (1996/97)',
      modeDirect: 'Doğrudan 4B (Kesin Türev)',
      modeUnshifted: 'Kaydırılmamış Pay (Kontrol)',
      morphLabel: '(2a) Geçişini Canlandır (TW → Doğrudan 4B):',
      morphTWBtn: 'TW: h = 1/6',
      morphDirectBtn: 'Doğrudan: h = 13',
      waterfallTitle: 'İşaretli Kümülatif Katkı Şelalesi — hᵢ = (αᵢ + 10γᵢ) / 18',
      waterfallSubtitle: 'Her diyagramın önde gelen L² katsayısına katkısı ve sıfırdan toplama doğru yürüyüşü',
      inspectorSelectHint: 'Bir diyagram seçin (tıklayın veya ok tuşlarıyla gezin)',
      controlTitle: '(2b) Hayalet Döngüsünün Kontrol Rolü',
      controlBody: '(2b) diyagramı (2a) ile aynı dış graviton bacaklarına ve kontur yapısına sahiptir; yalnızca iç döngüde graviton yerine hayaletler vardır. Kesin türevli doğrudan 4B hesabı ve her iki öz-enerji yerleştirme rotası (A ve B) TW’nin (234, −400/3) → h = −1649/27 değerini tam doğrular. Türev payından ±iε kayması çıkarıldığında (2b) hemen −22465/216’ya sapar ve (2c) ile birlikte TW uyumu kaybolur; bu kalibrasyon, kesin türev kuralının neden seçildiğini gösterir. Ayrıca basılı YTW v1 hayalet katsayılarını dış integrale koymak (103, −551/6) verir ve tek bir ortak normalizasyonla (234/103 ≠ 800/551) TW ile eşleşemez.',
      arithTitle: 'Adım Adım Kesin Rasyonel Hesap: 1/6 → 13',
      phaseTitle: 'Δ(2a) = (−84, +63/2) Farkının İki Dikgen Yöne Ayrışımı',
      phaseSubtitle: 'Hacim korunumu (λ = 0) farkın yalnız bir bileşenini sınar; h’yi +77/6 kaydıran bileşene karşı kördür.',
      phaseHint: 'Üzerine gelin veya odaklanın: (70, −7) yönü λ’yı 14→0 yapar (Δh=0); (−154, 77/2) yönü λ’yı değiştirmez (Δh=+77/6).',
      tableHeaderGraph: 'Grafik',
      tableHeaderAlGa: '(α, γ) [N u⁻⁴ birimi]',
      tableHeaderH: 'hᵢ',
      tableHeaderLam: 'λᵢ',
      tableHeaderRole: 'Durum',
      unshiftedWarn: 'Dikkat: Kaydırılmamış pay (türev paylarında ±iε atılır) işareti tersine çevirir (h = −3769/72 ≈ −52.35), λ = 1399/12 verir ve (2b) ile (2c)’de TW uyumunu bozar.',

      // Section 2
      sec2Tag: 'BÖLÜM 02 · KAYNAK → METRİK → H_eff ZİNCİRİ',
      sec2Title: 'Gecikmeli Propagasyon ve Denk. (5.2b)’deki Ayrı Yarım Katsayı Tutarsızlığı',
      sec2Intro: '(2a)’daki kaynak değişikliği ile TW Denk. (5.2b)’deki yarım katsayı baskı tutarsızlığı tamamen ayrı iki meseledir. TW’nin kendi ampute kaynağı (Denk. 5.1) gecikmeli ters operatörlerle (G_A, G_C) doğru taşındığında C₂ = 57 ve TW’nin Denk. (5.3)’teki h = 1/6 sonucu aynen elde edilir.',
      pipeTWGood: 'TW Kaynağı + Doğru Propagasyon',
      pipeTWHalf: 'TW Denk. (5.2b) Basılı Yarım Değerler',
      pipeDirect: 'Doğrudan 4B Kaynağı (Kesin Türev)',
      halfExplainTitle: 'Neden Ayrı Bir Baskı Tutarsızlığı?',
      halfExplainBody: 'TW Denk. (5.2b)’de basılı dört C₂ katsayısı (319/6, 49/3, −52, 11) tam olarak gecikmeli propagasyon değerlerinin (319/3, 98/3, −104, 22) yarısıdır ve toplamları 57 yerine 57/2 eder. Basılı C₂ = 57/2, A₃ = 172/9 ile birleştirilseydi h = 173/12 ≈ 14.42 çıkardı; oysa TW Denk. (5.3) ve eşlikçi mektup (Denk. 19b,c) doğru yayılmış h = 1/6 değerini verir. Ayrıca TW (5.2a,b)’deki fazla u⁻⁴ önbölümü boyutsuz olmalıydı (eşlikçi mektup 18b,c’de düzeltilmiştir). Bu nedenle (5.2b)’deki yarım çarpanı (2a)’daki −492 → −576 kaynak farkıyla ilişkili değildir.',
      curveTitle: 'Pertürbatif Görselleştirme (Şematik · Geç Zaman Öngörüsü Değildir)',
      curveBadge: 'ŞEMATİK PERTÜRBATİF EĞRİ · 13K(Ht)² ≪ 1 KOŞULUYLA SINIRLI',
      curveDesc: 'Aşağıdaki sürgüler yalnızca öncü pertürbatif terim 1 − K h (Ht)²’nin iki katsayı arasındaki 78 kat farkını görselleştirir. Taralı bölge (13K(Ht)² ≥ 0.1) pertürbatif açılımın geçerliliğini yitirdiği eşiği işaretler; enflasyonun sonunu veya geç-zaman evrimini hesaplamaz.',
      sliderK: 'Bağlaşım K = (κH / 4π)⁴',
      sliderHt: 'Üstel zaman Ht',
      validityOk: 'Pertürbatif koşul içinde: 13K(Ht)² < 0.1',
      validityWarn: 'Uyarı: 13K(Ht)² ≥ 0.1 — pertürbatif önde gelen terim geçerlilik sınırını aşıyor!',

      // Section 3
      sec3Tag: 'BÖLÜM 03 · AYRI MODÜL: TEK DÖNGÜLÜ WARD ÖZDEŞLİĞİ TESTİ',
      sec3Title: 'YTW v1 Tek Döngülü Öz-Enerji İçin Ayrık Nokta Ward Mikroskobu',
      sec3Intro: 'Bu modül iki döngülü h = 13 hesabından bağımsızdır ve Yeşilyurt–Tsamis–Woodard v1’in (arXiv:2611.02120v1, CC BY 4.0) yeniden normalleştirilmiş tek döngülü in-out yerel-olmayan toplamını (Tablo 6–7, hayalet döngüsünü içerir) kendi iki-bacaklı Ward özdeşliği Denk. (86) ile sınar.',
      wardGeoTitle: 'Ayrık Uzay-Benzeri Test Noktası ve Yerel Karşı-Terim İzolasyonu',
      wardGeoDesc: 'H = 1 biriminde x = (−1/2, 1, 0, 0) (a = 2) ve x′ = (−1, 0, 0, 0) (a′ = 1) seçildiğinde aralık Δx² = 1² − (1/2)² = +3/4 > 0 olur ve nokta çifti ışık konisinin kesinlikle dışında, uzay-benzeri açık bir komşulukta yer alır.',
      toggleLocalBtn: 'Yerel Karşı-Terimleri Etkinleştir (Tablo 8, 11 · δ⁴(x−x′))',
      localStatusOff: 'Yerel karşı-terimler kapalı. Yalnız Tablo 6 (ℓ²) ve Tablo 7 (ℓ) etkin.',
      localStatusOn: 'Yerel karşı-terimler (δ⁴(x−x′) ve tüm Ward türevleri) yalnız köşegen x = x′ (Δx² = 0) üzerinde desteklidir! Ayrık uzay-benzeri test noktasında (Δx² = 3/4) katkıları özdeş olarak 0’dır; hiçbir yerel katsayı seçimi bu kalıntıyı değiştiremez.',
      wardReadTitle: 'Tablo 7, Satır 18’deki Eşleşmemiş Köşeli Parantez ve İki Okuma',
      wardReadDesc: 'YTW v1 Tablo 7 satır 18’in ilk kesri açılış eşi olmadan bir kapanış köşeli parantezi (]) ile biter. U = (2a² − aa′ + 2a′²)□² ve V = aa′(a − a′)∂₀□ olmak üzere iki doğal okuma da Denk. (86)’da sıfırdan büyük sapma verir:',
      readABtn: 'Okuma A: 16 yalnız ilk terimde (16U + 31V)',
      readBBtn: 'Okuma B: 16 her iki terimde (16(U + 31V))',
      readCandBtn: 'Yeniden Yapılandırılmış Aday (1996 TW · Temsilci A)',
      wardRowSummaryTitle: 'Tablo 6 + Tablo 7 Satır Dökümü (21 Yapı · R⁰⁰ = c₀ + c₁ℓ)',
      wardRow117Note: 'Satır 1–17 alt toplamı üç durumda da özdeştir: 879728/729 + (69848/243)ℓ. Temsilci A’da fark yalnız satır 18, 19, 20 (19’un yansıması) ve 21’de ortaya çıkar.',
      toggleAll21Btn: 'Tüm 21 Satırın Kesin Rasyonel Dökümünü Göster / Gizle',
      wardExtraChecksTitle: 'Ek Doğrulamalar: İkinci Nokta, 32 Bileşen ve Düz-Uzay Satır 21',
      wardExtraList: [
        'İkinci denetim noktası x = (−1/3, 2, 1, 3), x′ = (−1/5, 0, 0, 0) (a = 3, a′ = 5): Okuma A = +33.502685, Okuma B = +27.951695, Aday = 0.',
        '32/32 bileşen testi: İki uzay-benzeri çiftte 16’şar Ward bileşeni (toplam 32) hesaplandı — 1996 TW toplamı 32/32 sıfır, YTW v1 her iki okumada 32/32 sıfırdan farklı.',
        'Düz-uzay Capper / Ward sınaması (Satır 21): Tablo 6’daki diğer dört düz katsayı (satır 1, 2, 7, 12) TW ile birebir uyuşurken, satır 21’de basılı 7/1024 yerine 7/5120 (1/5 çarpanı) gerekir. Tablo 7 satır 21 ise □²ℓ = 16π²i δ⁴(x−x′) ile çarptığından ayrık noktalarda görünmez.',
        'Transkripsiyon kontrolü: A ve iki B transkripsiyonu ortak okumada Tablo 6–7’nin 28 bağımsız hücresinin 28’inde de uyuşur.'
      ],
      candScopeTitle: 'Aday İfadenin Sınırlı Kapsamı',
      candScopeList: [
        'Aday, 1996 TW ayrık-nokta toplamını YTW tabanında kurgu gereği temsil eder; YTW’nin genel-D hesabının bağımsız yeni bir türetimi değildir.',
        'Temsil tekil (benzersiz) değildir: Temsilci A (satır 18, 19, 20, 21’i değiştirir) ile Temsilci B (ek olarak satır 13, 14, 16’yı da değiştirir) ayrık noktalarda 21 yapının tamamında cebirsel olarak özdeş tensörü verir.',
        'Çakışma (x = x′) dağılımlarını ve yerel temas terimlerini belirlemez; nedensel in-in çekirdeğinin uzay-benzeri destek yapısı farklıdır.',
        'YTW v1’deki uyumsuzluğun olası bir nedeni baskı veya transkripsiyon hatasıdır; yazarların amaçladığı katsayıları kesinleştirmek için revize edilmiş YTW tabloları gerekir.'
      ],

      // Section 4
      sec4Tag: 'BÖLÜM 04 · EPİSTEMİK SINIRLAR VE AÇIK SORULAR',
      sec4Title: 'Kanıtın Sınırları Atlası',
      sec4Intro: 'Bu çalışma neyi kesinleştirir ve neyi açık bırakır? Aşağıdaki iki etkileşimli panel ve altı sınır kartı, makalenin 5. Bölümü ile ERRATA.md’deki tüm çekinceleri şeffaf biçimde sunar.',
      cutoffTitle: 'Kesme Polinomu & A + B + C = 0 Toplam Kuralı (Tablo 4)',
      cutoffDesc: 'Doğrudan 4B hesabında her diyagram ve her izdüşüm A L² + B L E + C E² polinomunda A + B + C = 0 kuralına uyar. Yerel olarak tamamlanmış toplamda h yuvaları (L², LE, E²) = (13, −2, −11) verir.',
      cutoffComovingBtn: 'Sabit Eş-Hareketli Kesme (E sabit)',
      cutoffPhysicalBtn: 'Tekdüze Fiziksel Kesme Yerine Koyması (E = E_ph + L · Tanı)',
      cutoffComovingNote: 'Sabit E ile yalnız L² katsayısı (Ht)²’yi çarpar: hem TW’nin 1/6’sı hem bu çalışmanın 13’ü bu sözleşmeye aittir.',
      cutoffPhysicalNote: 'Tanısal yerine koyma: Bütünleşik polinomda E = E_ph + L yazılırsa L² katsayısı A+B+C = 0 nedeniyle kaybolur, geriye (288, −72) katsayılı L·E_ph karışık seküler terimi kalır. Bu, düğüm-düğüm tam fiziksel kesme hesabı değildir: iç dönüşüm δh = −2 (veya −24) verirken dış çizgi dönüşümü belirlenmemiştir.',
      coverageTitle: 'Bağımsızlık ve Sayısal Kapsama Sınırları (Tablo 5 & ERRATA)',
      coverageNote: 'Tek-log sektörü (−1144/3, 845/3) A ve B rotalarında ortak doğrudan entegrasyon kütüphanesini kullanır (entegrand kurulumunu doğrular; kör bağımsız entegrasyon değildir). B’nin tek-log sayısal kontrolleri alt-sınır paydaları (D_min) kullandığından yüzdeler üst sınırdır; sınanmamış kısım için sayısal hata sınırı yoktur (analitik katsayılar değişmez).',
      covFilterArch: 'Arşivlenmiş Filtre (11 α, 6 γ tipi)',
      covFilterStrict: 'Sıkı İki-Uyum-Tabanı Ölçütü (10 α, 6 γ tipi)',
      limitsCards: [
        {
          id: 'scope',
          tag: 'Geçerlilik Alanı',
          title: 'h = 13’ün Kesin Koşulları',
          body: '4B uzay-zaman, TW ayarı, TW başlangıç durumu, ortalama metrik ⟨g_μν⟩, sabit eş-hareketli kesme, kesin türev kuralı ve önde gelen (Ht)² terimi (13K(Ht)² ≪ 1). Bu çerçevenin dışında otomatik genelleme iddia edilmez.'
        },
        {
          id: 'gauge',
          tag: 'Ayar Bağımlılığı',
          title: 'Ayardan Bağımsız Gözlenebilir Değil',
          body: 'Ortalama metrikten tanımlanan H_eff ayar bağımlıdır; bu düzenlileştirmede κ² mertebesindeki genişleme-kıran alana bağlı ayar dönüşümleri H_eff’yi kaydırabilir. İlişkisel / ayardan bağımsız bir genişleme gözlenebiliri ayrı bir iki döngülü hesap gerektirir.'
        },
        {
          id: 'dimreg',
          tag: 'Tam D-Boyutlu Hesap',
          title: 'Boyutsal Düzenlileştirme Hâlâ Açık',
          body: 'Bu çalışma tam D-boyutlu bir iki döngü hesabı değildir. Boyutsal düzenlileştirmede iç döngünün O(D − 4) terimleri dış UV kutuplarla çarpılabilir, çakışan A yayıcısı 2 ln a kazanır ve (2e,f) ile üçlü karşı-terim düğümlerinin tümü yeniden hesaplanmalıdır.'
        },
        {
          id: 'blind',
          tag: 'Kör Tekrarlanabilirlik',
          title: 'Paylaşılan Kod ve Kör Olmayan Kurulum',
          body: 'Üç rota da aynı projenin parçasıdır; B’yi kuran ortam beklenen (2a) değerlerini biliyordu. Korunum (λ = 0) +77/6 kaymasını sınırlamadığından, bağımsız entegrasyon yazılımıyla her iki değere de kör bir doğrulama değerlidir.'
        },
        {
          id: 'ir',
          tag: 'IR, Çakışma ve Sınır',
          title: 'Kızılötesi Tamamlama ve Yerel Terimler',
          body: 'Sonlu-hacimli torus kip toplamının k < H katkısı, sonlu-ε üçlü çakışma bölgesi, u_y = H⁻¹ başlangıç yüzeyi terimleri ve yerel T* temasları / sonlu yeniden normalleştirme (119 log-ağırlıklı yerel eklemeden 51’i L² üretebilir) daha fazla çalışma gerektirir.'
        },
        {
          id: 'status',
          tag: 'Yayın Durumu',
          title: 'Hakem Sürecindeki Yazar Önbaskısı',
          body: 'Metin 25 Kasım 2026 tarihli yazar önbaskısıdır ve Physical Review D’ye gönderilmiştir; henüz kabul edilmemiştir. İki-log sayısal çapraz kontrolü (1.1×10⁻⁸ ve 4.9×10⁻⁸) ile doğrudan duyarlılık kestirimleri (|Δh| ≲ 1.36 / 0.84) istatistiksel güven aralığı değil tanısal ölçütlerdir.'
        }
      ],

      // Footer
      footerSourcesTitle: 'Kaynakça, Atıflar ve Görsel Provenansı',
      footerNote: 'Bu bağımsız etkileşimli görsel eşlikçi, yalnızca yerel salt-okunur kaynak dosyaların (manuscript.tex, ward.tex, print-notes.tex, ERRATA.md, figures/topologies.tex ve arşivlenmiş doğrulama çıktıları) incelenmesiyle üretilmiştir; ağır Wolfram veya iki döngülü sayısal entegrasyonlar yeniden çalıştırılmamıştır. Özel oturum kayıtları, kaynak git geçmişi veya taslak notlar dahil edilmemiştir.'
    },
    en: {
      pageTitle: 'Quantum Gravitational Backreaction at One and Two Loops — Interactive Visual Companion',
      skipLink: 'Skip to main content',
      brandSub: 'Interactive Scientific Companion',
      navLab: 'Diagram Lab',
      navProp: 'Propagation & (5.2b)',
      navWard: 'Ward Microscope',
      navLimits: 'Limits of Evidence',
      statusBadge: 'Author Preprint · Submitted to Physical Review D (not yet accepted) · 25 Nov 2026',
      heroTitle: 'Quantum Gravitational Backreaction at One and Two Loops: A Reassessment',
      heroOrigTitle: 'Emre O. Kahya · Interactive Visual Monograph',
      heroAuthor: 'Emre O. Kahya · Department of Physics, Istanbul Technical University',
      heroLead: 'In Tsamis and Woodard’s (TW) matched 4D setup, the expansion rate inferred from the mean metric still slows at two loops, but revising the cubic graviton diagram (2a) alone raises the leading coefficient from h = 1/6 to h = 13 (Δh = +77/6, a 78× larger perturbative decrease at equal coupling and time). In a separate one-loop test, the printed YTW v1 (arXiv:2611.02120v1) nonlocal total in Tables 6–7 fails its own Ward identity Eq. (86) at a separated spacelike point.',
      scopePrefix: 'Scope of h = 13:',
      scopeChips: [
        '4D (D = 4)',
        'TW Gauge',
        'TW Initial State',
        'Mean Metric ⟨g_μν⟩',
        'Fixed Comoving Cutoff',
        'Leading (Ht)² Term (13K(Ht)² ≪ 1)'
      ],
      kpiTwLabel: 'TW (1996/97) Sum',
      kpiDirectLabel: 'Direct 4D (Exact Derivative)',
      kpiDiffLabel: 'Shift from (2a) Alone',
      kpiRatioLabel: 'Magnitude Ratio at Equal K, Ht',
      kpiRatioSub: '13 / (1/6) · perturbative regime only',
      kpiTwSub: 'h_TW = 4309/54 − 2150/27',
      kpiDirectSub: 'h = 2501/27 − 2150/27 · λ = 0',
      kpiDiffSub: 'Δ(2a) = (−84, +63/2) → Δh = +77/6',

      sec1Tag: 'SECTION 01 · TWO-LOOP FEYNMAN ACCOUNTING',
      sec1Title: 'Diagram Laboratory: Opening a Near-Cancellation',
      sec1Intro: 'Explore all six two-loop one-point topologies (original SVG redrawings from TW Fig. 2). In TW’s sum, the positive (2a) contribution (+79.80) nearly cancels the remaining graphs (−79.63), leaving just 1/6. Revising (2a) alone opens this cancellation while every other diagram remains pinned.',
      modeLabel: 'Calculation prescription:',
      modeTW: 'TW (1996/97)',
      modeDirect: 'Direct 4D (Exact Derivative)',
      modeUnshifted: 'Unshifted Numerator (Control)',
      morphLabel: 'Animate (2a) Transition (TW → Direct 4D):',
      morphTWBtn: 'TW: h = 1/6',
      morphDirectBtn: 'Direct: h = 13',
      waterfallTitle: 'Signed Cumulative Contribution Waterfall — hᵢ = (αᵢ + 10γᵢ) / 18',
      waterfallSubtitle: 'Each diagram’s leading L² contribution and running sum from zero',
      inspectorSelectHint: 'Select any diagram (click or use arrow keys)',
      controlTitle: 'Control Role of the (2b) Ghost Loop',
      controlBody: 'Diagram (2b) shares the exact outer graviton legs and contour structure of (2a), replacing only the inner loop with ghosts. Both the exact-derivative direct 4D calculation and the two self-energy insertion routes (A and B) reproduce TW’s (234, −400/3) → h = −1649/27 identically. Dropping ±iε from differentiated numerators immediately breaks this match (−22465/216) along with (2c), establishing why exact derivatives are calibrated against TW. Moreover, inserting literal printed YTW v1 ghost coefficients gives (103, −551/6), which cannot match TW by any single normalization (234/103 ≠ 800/551).',
      arithTitle: 'Exact Rational Arithmetic: 1/6 → 13',
      phaseTitle: 'Orthogonal Decomposition of Δ(2a) = (−84, +63/2)',
      phaseSubtitle: 'Bulk conservation (λ = 0) checks only one component of the shift; it is blind to the +77/6 change in h.',
      phaseHint: 'Hover or focus: (70, −7) restores λ from 14→0 (Δh=0); (−154, 77/2) leaves λ unchanged (Δh=+77/6).',
      tableHeaderGraph: 'Graph',
      tableHeaderAlGa: '(α, γ) [unit N u⁻⁴]',
      tableHeaderH: 'hᵢ',
      tableHeaderLam: 'λᵢ',
      tableHeaderRole: 'Status',
      unshiftedWarn: 'Note: Dropping ±iε from differentiated numerators flips the sign (h = −3769/72 ≈ −52.35), yields λ = 1399/12, and loses agreement with TW in (2b) and (2c).',

      sec2Tag: 'SECTION 02 · SOURCE → METRIC → H_eff CHAIN',
      sec2Title: 'Retarded Propagation & the Separate Eq. (5.2b) Factor-of-Half Issue',
      sec2Intro: 'The (2a) source reassessment and the factor-of-two discrepancy printed in TW Eq. (5.2b) are completely separate issues. Propagating TW’s own amputated source (Eq. 5.1) through the retarded Green functions G_A, G_C gives C₂ = 57 and recovers TW’s Eq. (5.3) result h = 1/6.',
      pipeTWGood: 'TW Source + Correct Propagation',
      pipeTWHalf: 'TW Eq. (5.2b) Printed Halved Entries',
      pipeDirect: 'Direct 4D Source (Exact Derivative)',
      halfExplainTitle: 'Why This Is a Separate Printing Discrepancy',
      halfExplainBody: 'The four C₂ entries printed in TW Eq. (5.2b) — (319/6, 49/3, −52, 11) — are each exactly half of the propagated values (319/3, 98/3, −104, 22) and sum to 57/2 instead of 57. Combining the printed C₂ = 57/2 with A₃ = 172/9 would yield h = 173/12 ≈ 14.42, yet TW Eq. (5.3) and the companion letter (Eqs. 19b,c) report the properly propagated h = 1/6. In addition, TW (5.2a,b) prints an extraneous u⁻⁴ factor on dimensionless metric coefficients (fixed in the companion letter 18b,c). Thus the factor of two in (5.2b) is unrelated to the (2a) source revision.',
      curveTitle: 'Perturbative Illustration (Schematic · Not a Late-Time Prediction)',
      curveBadge: 'SCHEMATIC PERTURBATIVE CURVE · VALID ONLY FOR 13K(Ht)² ≪ 1',
      curveDesc: 'These sliders illustrate only the 78× ratio of the leading perturbative term 1 − K h (Ht)². The hatched region marks 13K(Ht)² ≥ 0.1 where the perturbative expansion breaks down; it does not predict late-time evolution or the end of inflation.',
      sliderK: 'Coupling K = (κH / 4π)⁴',
      sliderHt: 'Elapsed e-folds Ht',
      validityOk: 'Within perturbative regime: 13K(Ht)² < 0.1',
      validityWarn: 'Warning: 13K(Ht)² ≥ 0.1 — outside leading perturbative validity!',

      sec3Tag: 'SECTION 03 · DEDICATED MODULE: ONE-LOOP WARD IDENTITY TEST',
      sec3Title: 'Separated-Point Ward Microscope for the YTW v1 One-Loop Self-Energy',
      sec3Intro: 'This module is independent of the two-loop h = 13 calculation. It applies the two-leg Ward identity YTW Eq. (86) directly to the renormalized in-out nonlocal total printed in YTW v1 (arXiv:2611.02120v1, CC BY 4.0, Tables 6–7, which already include the ghost loop).',
      wardGeoTitle: 'Distinct Spacelike Test Point & Local Counterterm Isolation',
      wardGeoDesc: 'At H = 1, x = (−1/2, 1, 0, 0) (a = 2) and x′ = (−1, 0, 0, 0) (a′ = 1), the interval is Δx² = 1² − (1/2)² = +3/4 > 0, placing the pair strictly outside the light cone in a spacelike open neighborhood.',
      toggleLocalBtn: 'Toggle Local Counterterms (Tables 8, 11 · δ⁴(x−x′))',
      localStatusOff: 'Local counterterms hidden. Only Table 6 (ℓ²) and Table 7 (ℓ) act here.',
      localStatusOn: 'Local counterterms (δ⁴(x−x′) and all their Ward derivatives) are supported strictly on the diagonal x = x′ (Δx² = 0)! At this separated spacelike pair (Δx² = 3/4) their contribution is identically 0 — no choice of local coefficients can alter the residual.',
      wardReadTitle: 'Unmatched Bracket in Table 7, Row 18 & Both Readings',
      wardReadDesc: 'In YTW v1 Table 7, row 18, the first fraction closes with a square bracket (]) lacking an opening mate. With U = (2a² − aa′ + 2a′²)□² and V = aa′(a − a′)∂₀□, both natural groupings fail Eq. (86) with opposite signs:',
      readABtn: 'Reading A: factor 16 on first term (16U + 31V)',
      readBBtn: 'Reading B: factor 16 on both terms (16(U + 31V))',
      readCandBtn: 'Reconstructed Candidate (1996 TW · Representative A)',
      wardRowSummaryTitle: 'Tables 6 + 7 Row Breakdown (21 Structures · R⁰⁰ = c₀ + c₁ℓ)',
      wardRow117Note: 'The subtotal of rows 1–17 is identical across all three variants: 879728/729 + (69848/243)ℓ. For Representative A, the difference resides solely in rows 18, 19, 20 (reflected partner of 19), and 21.',
      toggleAll21Btn: 'Show / Hide All 21 Exact Rational Rows',
      wardExtraChecksTitle: 'Additional Cross-Checks: Second Point, 32 Components & Flat-Limit Row 21',
      wardExtraList: [
        'Second audit point x = (−1/3, 2, 1, 3), x′ = (−1/5, 0, 0, 0) (a = 3, a′ = 5): Reading A = +33.502685, Reading B = +27.951695, Candidate = 0.',
        '32/32 component test: All 16 two-leg Ward components at two spacelike pairs (32 evaluations) vanish for the 1996 TW total, while all 32 are nonzero for both YTW v1 readings.',
        'Flat-space Capper / Ward test (Row 21): Four flat-space rows in Table 6 (1, 2, 7, 12) match TW exactly, whereas row 21 prints 7/1024 instead of 7/5120 (a factor of 5). Table 7 row 21 multiplies □²ℓ = 16π²i δ⁴(x−x′), invisible at separation.',
        'Transcription cross-check: Implementation A and both B transcriptions agree on all 28 independent cells of Tables 6–7 under like readings.'
      ],
      candScopeTitle: 'Limited Scope of the Candidate Expression',
      candScopeList: [
        'The candidate represents the 1996 TW separated-point total in the YTW basis by construction; it is not an independent general-D derivation of YTW’s intended tables.',
        'The representation is non-unique: Representative A (editing rows 18, 19, 20, 21) and Representative B (also editing rows 13, 14, 16) produce the exact same separated-point tensor across all 21 structures.',
        'Separated-point tests leave distributional terms at coincidence (x = x′) unconstrained; the causal in-in kernel has different support and vanishes at spacelike separation.',
        'A printing or transcription error in YTW v1 is a plausible explanation; identifying the intended entries requires independently revised tables from the authors.'
      ],

      sec4Tag: 'SECTION 04 · EPISTEMIC BOUNDARIES & OPEN QUESTIONS',
      sec4Title: 'Atlas of Evidence Boundaries',
      sec4Intro: 'What does this reassessment establish, and what remains open? The two interactive panels and six boundary cards below surface every caveat from Manuscript Sec. V and ERRATA.md.',
      cutoffTitle: 'Cutoff Polynomial & A + B + C = 0 Sum Rule (Table 4)',
      cutoffDesc: 'In the direct 4D calculation, every graph and projection satisfies A + B + C = 0 for the polynomial A L² + B L E + C E². In the locally completed total, the h slots are (L², LE, E²) = (13, −2, −11).',
      cutoffComovingBtn: 'Fixed Comoving Cutoff (E fixed)',
      cutoffPhysicalBtn: 'Uniform Physical-Cutoff Substitution (E = E_ph + L · Diagnostic)',
      cutoffComovingNote: 'With E held fixed, only the L² coefficient multiplies (Ht)²: both TW’s 1/6 and the revised 13 refer strictly to this convention.',
      cutoffPhysicalNote: 'Diagnostic substitution: Uniformly setting E = E_ph + L in the integrated polynomial removes L² (since A+B+C = 0) and leaves a mixed L·E_ph term with coefficient (288, −72). This is a diagnostic, not a full vertex-by-vertex physical-cutoff calculation: inner conversion shifts h by −2 (or −24), while outer-line conversion remains undetermined.',
      coverageTitle: 'Independence & Numerical Coverage Limits (Table 5 & ERRATA)',
      coverageNote: 'The ≤1-log sector (−1144/3, 845/3) shares the direct integration library across routes A and B (testing integrand construction, not blind integration). B’s single-log checks divide by lower-bound denominators (D_min), so percentages are upper bounds; untested single-log terms carry no numerical error bound (analytic coefficients are unchanged).',
      covFilterArch: 'Archived Filter (11 α, 6 γ types)',
      covFilterStrict: 'Strict Two-Fit-Basis Criterion (10 α, 6 γ types)',
      limitsCards: [
        {
          id: 'scope',
          tag: 'Domain of Validity',
          title: 'Exact Conditions on h = 13',
          body: '4D spacetime, TW gauge, TW initial state, averaged mean metric ⟨g_μν⟩, fixed comoving cutoff, exact derivatives of regulated lines, and leading (Ht)² secular term (13K(Ht)² ≪ 1). No automatic generalization outside this scope is claimed.'
        },
        {
          id: 'gauge',
          tag: 'Gauge Dependence',
          title: 'Not a Gauge-Independent Observable',
          body: 'H_eff inferred from ⟨g_μν⟩ is gauge dependent; dilatation-breaking field-dependent gauge variations at order κ² can shift it in this regularization. A relational or gauge-independent expansion observable requires a separate two-loop calculation.'
        },
        {
          id: 'dimreg',
          tag: 'Full D-Dimensional Calculation',
          title: 'Dimensional Regularization Remains Open',
          body: 'This work is not a full D-dimensional two-loop calculation. In dimensional regularization, O(D − 4) inner-loop terms can multiply outer UV poles, the coincident A propagator acquires 2 ln a, and (2e,f) plus cubic counterterm vertices must be recomputed.'
        },
        {
          id: 'blind',
          tag: 'Blind Reproducibility',
          title: 'Shared Library & Non-Blind Setup',
          body: 'All three routes belong to one project, and B’s workspace knew the expected (2a) values. Because conservation (λ = 0) does not constrain the +77/6 component, a fully blind evaluation with independent integration software remains desirable.'
        },
        {
          id: 'ir',
          tag: 'IR, Coincidence & Boundary',
          title: 'Infrared Completion & Local Terms',
          body: 'The k < H infrared completion of the torus mode sum, finite-ε triple coincidence, initial-surface terms at u_y = H⁻¹, and local T* contacts / finite renormalization (51 of 119 log-weighted local insertions can produce L²) require further work.'
        },
        {
          id: 'status',
          tag: 'Publication Status',
          title: 'Preprint Under Submission',
          body: 'Author preprint dated 25 November 2026, submitted to Physical Review D and not yet accepted. The two-log numerical cross-checks (1.1×10⁻⁸ and 4.9×10⁻⁸) and direct sensitivity bounds (|Δh| ≲ 1.36 / 0.84) are diagnostics rather than statistical confidence intervals.'
        }
      ],

      footerSourcesTitle: 'References, Attributions & Visual Provenance',
      footerNote: 'This standalone interactive companion was constructed strictly from read-only inspection of the local manuscript sources (manuscript.tex, ward.tex, print-notes.tex, ERRATA.md, figures/topologies.tex, and archived verification outputs); no heavy Wolfram or two-loop numerical integrations were re-run. No private session logs, source git history, or private notes are included.'
    }
  }
};
