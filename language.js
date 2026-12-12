(() => {
  const toggle = document.querySelector('#language-toggle');
  if (!toggle) return;

  const arabic = {
    'nav a:nth-child(1)': 'الرئيسية',
    'nav a:nth-child(2)': 'من نحن',
    'nav a:nth-child(3)': 'الخبرات',
    'nav a:nth-child(4)': 'الخدمات',
    'nav a:nth-child(5)': 'الأعمال',
    'nav a:nth-child(6)': 'تواصل',
    '.talk': 'لنتحدث ↗',
    '.hero h1': 'نصوغ الرؤى.<br><em>ونصنع الأثر.</em>',
    '.hero-copy > p': 'JM VISUALS استوديو إبداعي متخصص في التصميم الجرافيكي ومونتاج الفيديو وبناء الهوية البصرية وسرد القصص بالصورة، لمساعدة العلامات التجارية على التميز.',
    '.hero-copy a.btn:nth-of-type(1)': 'استكشف أعمالي ↗',
    '.hero-copy a.btn:nth-of-type(2)': 'لنتعاون معًا',
    '.meta': 'إبداع منذ 2020 · خبرة في التصميم منذ 2021',
    '.floating-label span': 'استوديو إبداعي',
    '#about .section-heading small': '01 / من نحن',
    '#about .section-heading h2': 'إبداعٌ <em>له هدف.</em>',
    '#about .about-panel > p': 'أنا مصمم جرافيك ومحرر فيديو، أمتلك أكثر من أربع سنوات من الخبرة الإبداعية منذ عام 2020. أركز على السرد البصري وبناء العلامات التجارية ومحتوى وسائل التواصل الاجتماعي والتصميم الرقمي المتقن. أجمع في عملي بين الإبداع والاهتمام بالتفاصيل والفهم الواضح لهوية العلامة التجارية.',
    '.stats div:nth-child(1) span': 'سنوات من الإبداع',
    '.stats div:nth-child(2) span': 'مجالان مهنيان',
    '.stats div:nth-child(3) span': 'أدوات إبداعية',
    '#experience .section-heading small': '02 / الخبرات',
    '#experience .section-heading h2': 'أعمال صقلت <em>مهاراتي.</em>',
    '.experience-grid article:nth-child(1) small': 'مصمم جرافيك أول',
    '.experience-grid article:nth-child(1) li:nth-child(1)': 'تصميم اللافتات والملصقات وإعلانات المنتجات.',
    '.experience-grid article:nth-child(1) li:nth-child(2)': 'الحفاظ على اتساق الهوية البصرية للعلامة التجارية.',
    '.experience-grid article:nth-child(1) li:nth-child(3)': 'دعم إدارة وسائل التواصل الاجتماعي.',
    '.experience-grid article:nth-child(2) small': 'مصمم جرافيك أول',
    '.experience-grid article:nth-child(2) li:nth-child(1)': 'تصميم مواد التسويق الرقمي.',
    '.experience-grid article:nth-child(2) li:nth-child(2)': 'تحرير الفيديوهات الترويجية والمقاطع القصيرة.',
    '.experience-grid article:nth-child(2) li:nth-child(3)': 'إنشاء مواد الهوية البصرية.',
    '#services .section-heading small': '03 / الخدمات',
    '#services .section-heading h2': 'حلول <em>إبداعية.</em>',
    '.cards article:nth-child(1) h3': 'التصميم الجرافيكي',
    '.cards article:nth-child(1) p': 'تصميم منشورات التواصل الاجتماعي واللافتات والإعلانات والمواد الترويجية.',
    '.cards article:nth-child(2) h3': 'مونتاج الفيديو',
    '.cards article:nth-child(2) p': 'إنتاج المقاطع القصيرة والفيديوهات الترويجية والسرد البصري.',
    '.cards article:nth-child(3) h3': 'الهوية والعلامة التجارية',
    '.cards article:nth-child(3) p': 'بناء هوية بصرية متناسقة ومواد العلامة التجارية.',
    '.cards article:nth-child(4) h3': 'معالجة الصور',
    '.cards article:nth-child(4) p': 'تحرير صور المنتجات وإزالة الخلفيات وتحسين الصور باحترافية.',
    '#portfolio .section-heading small': '04 / أعمال مختارة',
    '#portfolio .section-heading h2': 'أعمال صُممت <em>لتترك أثرًا.</em>',
    '#portfolio .section-heading p': 'مجموعة مختارة من المشاريع الإبداعية والتجارب البصرية.',
    '.portfolio-filters .filter-btn[data-filter="all"]': 'كل الأعمال',
    '.portfolio-filters .filter-btn[data-filter="featured"]': 'الأعمال المميزة',
    '#skills .section-heading small': '05 / المهارات والتعليم',
    '#skills .section-heading h2': 'أدوات <em>عملي.</em>',
    '.skills-grid > div:nth-child(1) h3:nth-of-type(1)': 'أدوات إبداعية',
    '.skills-grid > div:nth-child(1) h3:nth-of-type(2)': 'اللغات',
    '.skills-grid > div:nth-child(1) p': 'البنغالية · العربية · الإنجليزية',
    '.skills-grid > div:nth-child(2) h3': 'التعليم',
    '.education:nth-of-type(1) h4': 'بكالوريوس (مع مرتبة الشرف) — الحديث والدراسات الإسلامية',
    '.education:nth-of-type(1) p': 'الجامعة الإسلامية العربية، بنغلاديش',
    '.education:nth-of-type(2) h4': 'شهادة التعليم الثانوي العالي (HSC)',
    '.education:nth-of-type(2) p': 'العلوم الإنسانية · المعدل 4.81',
    '.education:nth-of-type(3) h4': 'شهادة التعليم الثانوي (SSC)',
    '.education:nth-of-type(3) p': 'المعدل 4.71',
    '#contact .contact-panel > small': '06 / لنعمل معًا',
    '#contact h2': 'هل لديك مشروع <em>في ذهنك؟</em>',
    '#contact .contact-panel > p:not(.contact-email)': 'لنصنع معًا شيئًا ذا معنى.',
    '#contact .btn[href^="mailto:"]': 'راسلني عبر البريد ↗',
    '#contact .btn[href*="facebook"]': 'فيسبوك ↗',
    'footer': '© 2026 JM VISUALS. جميع الحقوق محفوظة.'
  };

  function setLanguage(lang) {
    const isArabic = lang === 'ar';
    document.documentElement.lang = isArabic ? 'ar' : 'en';
    document.documentElement.dir = isArabic ? 'rtl' : 'ltr';
    document.body.dir = isArabic ? 'rtl' : 'ltr';
    document.documentElement.classList.toggle('arabic-mode', isArabic);
    Object.entries(arabic).forEach(([selector, value]) => {
      const nodes = document.querySelectorAll(selector);
      nodes.forEach(node => {
        if (isArabic) {
          if (selector === 'footer' || selector.includes('h1') || selector.includes('h2')) node.innerHTML = value;
          else node.textContent = value;
        } else {
          const originals = node.dataset.originalEnglish;
          if (originals !== undefined) node.innerHTML = originals;
        }
        if (node.dataset.originalEnglish === undefined) node.dataset.originalEnglish = node.innerHTML;
      });
    });
    toggle.textContent = isArabic ? 'English' : 'العربية';
    toggle.setAttribute('aria-label', isArabic ? 'Switch to English' : 'التبديل إلى العربية');
    try { localStorage.setItem('jm-visuals-language', lang); } catch (_) {}
  }

  // Store the original English text before the first translation.
  Object.keys(arabic).forEach(selector => {
    document.querySelectorAll(selector).forEach(node => {
      if (node.dataset.originalEnglish === undefined) node.dataset.originalEnglish = node.innerHTML;
    });
  });

  let current = 'en';
  try { current = localStorage.getItem('jm-visuals-language') === 'ar' ? 'ar' : 'en'; } catch (_) {}
  setLanguage(current);
  toggle.addEventListener('click', () => setLanguage(document.documentElement.lang === 'ar' ? 'en' : 'ar'));
})();