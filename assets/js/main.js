/* ============================================================
   مُنجزة — بناء الصفحة من content.js
   (مش محتاجة تعدّلي هنا)
   ============================================================ */
(function () {
  'use strict';

  /* ---------- لو في خطأ في content.js نعرض رسالة واضحة ---------- */
  if (typeof window.SITE !== 'object' || !window.SITE) {
    var err = window.__contentError;
    document.getElementById('main').innerHTML =
      '<div class="content-error"><h2>في مشكلة في ملف content.js</h2>' +
      (err ? '<p>المشكلة غالبًا في <b>السطر رقم ' + err.line + '</b> أو السطر اللي قبله مباشرة.</p>' +
             '<p>الرسالة التقنية: <code>' + escapeHtml(err.message) + '</code></p>'
           : '<p>الملف مش موجود أو فيه خطأ في الكتابة.</p>') +
      '<p>أشهر الأسباب: فاصلة <code>,</code> ناقصة في آخر السطر، أو علامة تنصيص <code>"</code> ناقصة أو زيادة، ' +
      'أو قوس <code>}</code> اتمسح بالغلط. راجعي آخر تعديل عملتيه.</p></div>';
    return;
  }

  var S = window.SITE;
  var P = S.pricing || {};

  /* ---------- أدوات مساعدة ---------- */
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function icon(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + escapeHtml(name) + '"/></svg>';
  }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function waLink(message) {
    var num = String((S.contact && S.contact.whatsapp) || '').replace(/\D/g, '');
    return 'https://wa.me/' + num + (message ? '?text=' + encodeURIComponent(message) : '');
  }
  function list(a) { return Array.isArray(a) ? a : []; }
  var SEC = S.sections || {};
  function numHead(n, key, center) {
    var x = SEC[key] || {};
    var eyebrow = x.eyebrow, title = x.title, sub = x.subtitle;
    return '<div class="sec-head' + (center ? ' sec-head--center' : '') + ' reveal">' +
      '<span class="sec-head__eyebrow"><span class="n">' + n + '</span>' + escapeHtml(eyebrow) + '</span>' +
      '<h2>' + escapeHtml(title) + '</h2>' + (sub ? '<p>' + escapeHtml(sub) + '</p>' : '') + '</div>';
  }

  /** أقل سعر لكل نوع (لـ "يبدأ من") */
  function startingPrice(key) {
    var r = list(P.research && P.research.rows);
    if (key === 'research') return Math.min.apply(null, r.map(function (x) { return x.individual; }));
    if (key === 'group') return Math.min.apply(null, r.map(function (x) { return x.group; }));
    if (key === 'monthly') return P.monthly && P.monthly.price;
    if (key === 'slides') {
      var s = list(P.slides && P.slides.items).filter(function (x) { return !x.perSlide; });
      return Math.min.apply(null, s.map(function (x) { return x.price; }));
    }
    return null;
  }

  var C = S.chatbot || {};
  var currency = P.currency || 'درهم';

  /* نخلي الأدوات متاحة للشات بوت */
  window.Munjaza = { escapeHtml: escapeHtml, icon: icon, fmt: fmt, waLink: waLink, list: list, startingPrice: startingPrice };

  /* ---------- 1) الهيرو ---------- */
  var H = S.hero || {};
  document.getElementById('top').innerHTML =
    '<div class="sky" aria-hidden="true">' + icon('star', 's1') + icon('star', 's2') + icon('star', 's3') + icon('star', 's4') + icon('star', 's5') + '</div>' +
    '<div class="container hero__inner">' +
      '<img class="hero__logo" src="assets/img/logo.svg" width="340" height="307" alt="مُنجزة - ' + escapeHtml(H.tagline) + '">' +
      '<h1 class="hero__title">' + escapeHtml(H.title) + '</h1>' +
      '<p class="hero__text">' + escapeHtml(H.text) + '</p>' +
      '<div class="hero__actions">' +
        '<a class="btn btn--primary btn--lg js-wa" href="#">' + icon('whatsapp') + '<span>' + escapeHtml(H.buttonText) + '</span></a>' +
        (H.secondaryButtonText ? '<button class="btn btn--ghost btn--lg js-open-calc" type="button">' + icon('calc') + '<span>' + escapeHtml(H.secondaryButtonText) + '</span></button>' : '') +
      '</div>' +
      '<ul class="hero__highlights">' + list(H.highlights).map(function (h) { return '<li>' + icon('star') + escapeHtml(h) + '</li>'; }).join('') + '</ul>' +
    '</div>';

  /* ---------- 2) نبذة ---------- */
  var A = S.about || {};
  document.getElementById('about').innerHTML =
    '<div class="container">' + numHead('01', 'about') +
      '<div class="about">' +
        '<div class="about__text reveal"><p class="about__lead">' + escapeHtml(A.lead) + '</p>' +
          list(A.paragraphs).map(function (p) { return '<p>' + escapeHtml(p) + '</p>'; }).join('') + '</div>' +
        '<ul class="about__points">' + list(A.points).map(function (pt) {
          return '<li class="reveal"><span class="mark">' + icon('star') + '</span><div><h3>' + escapeHtml(pt.title) + '</h3><p>' + escapeHtml(pt.text) + '</p></div></li>';
        }).join('') + '</ul>' +
      '</div></div>';

  /* ---------- 3) الخدمات ---------- */
  document.getElementById('services').innerHTML =
    '<div class="container">' + numHead('02', 'services') +
      '<div class="services">' + list(S.services).map(function (s) {
        var from = s.startingFrom ? startingPrice(s.startingFrom) : null;
        var msg = (C.whatsappIntro || 'مرحبًا، حابب أستفسر عن') + ' خدمة ' + s.title;
        return '<article class="svc reveal">' +
          '<div class="svc__icon">' + icon(s.icon || 'book') + '</div>' +
          '<h3>' + escapeHtml(s.title) + '</h3><p>' + escapeHtml(s.text) + '</p>' +
          '<div class="svc__foot">' +
            (from ? '<span class="svc__price">يبدأ من<b class="num">' + fmt(from) + '</b>' + escapeHtml(currency) + '</span>' : '<span class="svc__price">السعر حسب المطلوب</span>') +
            '<a class="svc__ask" href="' + waLink(msg) + '" target="_blank" rel="noopener">اسأل عنها' + icon('arrow') + '</a>' +
          '</div></article>';
      }).join('') + '</div></div>';

  /* ---------- 4) الأسعار ---------- */
  var R = P.research || {}, M = P.monthly || {}, SL = P.slides || {};
  var tabs = [
    { id: 'research', name: R.tabName, html: researchHtml() },
    { id: 'monthly', name: M.tabName, html: monthlyHtml() },
    { id: 'slides', name: SL.tabName, html: slidesHtml() },
  ].filter(function (t) { return t.name; });

  function researchHtml() {
    var COL = R.columns || {};
    var hasTime = list(R.rows).some(function (r) { return r.duration; });
    return '<div class="panel__head"><h3>' + escapeHtml(R.title) + '</h3><small>' + escapeHtml(R.subtitle) + '</small></div>' +
      '<div class="ptable' + (hasTime ? '' : ' no-time') + '" role="table" aria-label="' + escapeHtml(R.title) + '">' +
        '<div class="prow prow--head" role="row"><span role="columnheader">' + escapeHtml(COL.words) + '</span>' + (hasTime ? '<span class="c-time c-time--col" role="columnheader">' + escapeHtml(COL.duration) + '</span>' : '') +
        '<span class="c-price" role="columnheader">' + escapeHtml(COL.individual) + '<small>AED</small></span><span class="c-price" role="columnheader">' + escapeHtml(COL.group) + '<small>AED</small></span></div>' +
        list(R.rows).map(function (r) {
          var from = r.startingFrom ? '<span class="from">من</span>' : '';
          return '<div class="prow' + (r.badge ? ' is-featured' : '') + '" role="row">' +
            '<span class="c-what" role="cell"><b>' + escapeHtml(r.words) + (r.badge ? ' <span class="badge">' + escapeHtml(r.badge) + '</span>' : '') + '</b>' +
              '<small>' + escapeHtml(r.pages) + '</small>' + (hasTime ? '<span class="c-time">' + escapeHtml(r.duration) + '</span>' : '') + '</span>' +
            (hasTime ? '<span class="c-time c-time--col" role="cell">' + escapeHtml(r.duration) + '</span>' : '') +
            '<span class="c-price ind" role="cell">' + from + fmt(r.individual) + '</span>' +
            '<span class="c-price grp" role="cell">' + from + fmt(r.group) + '</span></div>';
        }).join('') +
      '</div>' +
      (list(R.rush).length ? '<div class="rush"><div><h4>' + icon('star') + escapeHtml(R.rushTitle) + '</h4><small>' + escapeHtml(R.rushSubtitle) + '</small></div>' +
        '<div class="rush__items">' + list(R.rush).map(function (x) {
          return '<div class="rush__item"><b>+' + x.percent + '%</b><span>' + escapeHtml(x.label) + '</span></div>';
        }).join('') + '</div></div>' : '') +
      '<ul class="notes">' + list(R.notes).map(function (n) { return '<li>' + icon('star') + '<span>' + escapeHtml(n) + '</span></li>'; }).join('') + '</ul>';
  }

  function monthlyHtml() {
    return '<div class="panel__head"><h3>' + escapeHtml(M.title) + '</h3><small>' + escapeHtml(M.subtitle) + '</small></div>' +
      '<div class="monthly">' +
        '<div class="monthly__info"><span class="eyebrow">' + escapeHtml(M.eyebrow) + '</span><h4>' + escapeHtml(M.packageName) + '</h4>' +
          '<p>' + escapeHtml(M.text) + '</p><ul>' + list(M.features).map(function (f) { return '<li>' + icon('star') + '<span>' + escapeHtml(f) + '</span></li>'; }).join('') + '</ul></div>' +
        '<div class="monthly__price"><span class="note">' + escapeHtml(M.note) + '</span><span class="big num">' + fmt(M.price) + '</span>' +
          '<span class="unit">' + escapeHtml(M.unit) + '</span><span class="per">' + escapeHtml(M.per) + '</span></div>' +
      '</div>' +
      '<div class="extras">' + list(M.extras).map(function (e) {
        return '<div class="extra"><div><h5>' + escapeHtml(e.title) + '</h5><p>' + escapeHtml(e.text) + '</p></div>' +
          '<div class="p"><b class="num">' + fmt(e.price) + '</b><span>' + escapeHtml(e.unit) + '</span></div></div>';
      }).join('') + '</div>';
  }

  function slidesHtml() {
    return '<div class="panel__head"><h3>' + escapeHtml(SL.title) + '</h3><small>' + escapeHtml(SL.subtitle) + '</small></div>' +
      '<div class="slides">' + list(SL.items).map(function (s) {
        return '<div class="slide' + (s.badge ? ' is-featured' : '') + '">' + (s.badge ? '<span class="badge">' + escapeHtml(s.badge) + '</span>' : '') +
          '<div class="slide__count"><span dir="ltr">' + escapeHtml(s.count) + '</span><small>' + escapeHtml(s.label) + '</small></div>' +
          '<p>' + escapeHtml(s.text) + '</p>' +
          '<div class="slide__price"><b class="num">' + fmt(s.price) + '</b>' + escapeHtml(currency) + (s.perSlide ? ' / للشريحة' : '') + '</div></div>';
      }).join('') + '</div>';
  }

  document.getElementById('pricing').innerHTML =
    '<div class="container">' + numHead('03', 'pricing', true) +
      '<span class="currency-pill">' + escapeHtml(P.currencyNote) + '</span>' +
      '<div class="tabs reveal" role="tablist" aria-label="أنواع الأسعار">' + tabs.map(function (t, i) {
        return '<button class="tab" role="tab" type="button" id="tab-' + t.id + '" aria-controls="panel-' + t.id + '" aria-selected="' + (i === 0) + '"' + (i ? ' tabindex="-1"' : '') + '>' + escapeHtml(t.name) + '</button>';
      }).join('') + '</div>' +
      tabs.map(function (t, i) {
        return '<div class="panel" role="tabpanel" id="panel-' + t.id + '" aria-labelledby="tab-' + t.id + '"' + (i ? ' hidden' : '') + '>' + t.html + '</div>';
      }).join('') +
      (list(P.rules).length ? '<div class="rules reveal"><h4>' + icon('star') + escapeHtml(P.rulesTitle) + '</h4><ul>' +
        list(P.rules).map(function (r) { return '<li>' + escapeHtml(r) + '</li>'; }).join('') + '</ul></div>' : '') +
      '<div class="pricing-cta reveal"><button class="btn btn--dark btn--lg js-open-calc" type="button">' + icon('calc') + '<span>' + escapeHtml(P.calcButton) + '</span></button>' +
        '<p>' + escapeHtml(P.calcNote) + '</p></div>' +
    '</div>';

  // التبويبات
  var tabBtns = [].slice.call(document.querySelectorAll('.tab'));
  function selectTab(btn, focus) {
    tabBtns.forEach(function (b) {
      var on = b === btn;
      b.setAttribute('aria-selected', on);
      b.tabIndex = on ? 0 : -1;
      document.getElementById(b.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) btn.focus();
  }
  tabBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { selectTab(b); });
    b.addEventListener('keydown', function (e) {
      // في العربي (RTL) السهم الشمال = التالي
      var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      selectTab(tabBtns[(i + d + tabBtns.length) % tabBtns.length], true);
    });
  });

  /* ---------- 5) إزاي بنشتغل ---------- */
  document.getElementById('how').innerHTML =
    '<div class="container">' + numHead('04', 'how', true) +
      '<ol class="steps">' + list(S.steps).map(function (s, i) {
        return '<li class="step reveal"><span class="step__n">' + (i + 1) + '</span><div><h3>' + escapeHtml(s.title) + '</h3><p>' + escapeHtml(s.text) + '</p></div>' +
          '<span class="step__arrow" aria-hidden="true">' + icon('arrow') + '</span></li>';
      }).join('') + '</ol></div>';

  /* ---------- 6) ضماناتنا ---------- */
  document.getElementById('guarantees').innerHTML =
    '<div class="container">' + numHead('05', 'guarantees', true) +
      '<div class="guarantees">' + list(S.guarantees).map(function (g) {
        return '<div class="g reveal"><span class="g__icon">' + icon(g.icon || 'check') + '</span><div><h3>' + escapeHtml(g.title) + '</h3><p>' + escapeHtml(g.text) + '</p></div></div>';
      }).join('') + '</div></div>';

  /* ---------- 7) الأسئلة الشائعة ---------- */
  document.getElementById('faq').innerHTML =
    '<div class="container">' + numHead('06', 'faq', true) +
      '<div class="faq">' + list(S.faq).map(function (f) {
        return '<details class="reveal"><summary>' + escapeHtml(f.q) + icon('plus') + '</summary><div class="a">' + escapeHtml(f.a) + '</div></details>';
      }).join('') + '</div></div>';

  /* ---------- 8) الدعوة الأخيرة ---------- */
  var F = S.finalCta || {};
  document.getElementById('contact').innerHTML =
    '<div class="container reveal">' + icon('star', 'big') + '<h2>' + escapeHtml(F.title) + '</h2><p>' + escapeHtml(F.text) + '</p>' +
      '<a class="btn btn--primary btn--lg js-wa" href="#">' + icon('whatsapp') + '<span>' + escapeHtml(F.buttonText) + '</span></a></div>';

  /* ---------- 9) الفوتر ---------- */
  var CT = S.contact || {}, FT = S.footer || {};
  var socialNames = { instagram: 'انستجرام', tiktok: 'تيك توك', snapchat: 'سناب شات', x: 'إكس', email: 'الإيميل' };
  document.getElementById('footer').innerHTML =
    '<div class="container"><div class="footer__grid">' +
      '<div><img class="footer__logo" src="assets/img/logo-light.svg" width="340" height="307" alt="مُنجزة"><p class="footer__about">' + escapeHtml(FT.about) + '</p></div>' +
      '<div><h4>تواصل معنا</h4><ul>' +
        '<li><a class="js-wa" href="#">' + icon('whatsapp') + '<span>واتساب</span></a></li>' +
        list(CT.phones).map(function (p) {
          return '<li><a href="tel:' + escapeHtml(String(p.number).replace(/[^\d+]/g, '')) + '">' + icon('phone') + '<span class="ltr">' + escapeHtml(p.number) + '</span></a></li>';
        }).join('') + '</ul></div>' +
      '<div><h4>تابعنا</h4><ul>' + list(CT.social).map(function (s) {
        return '<li><a href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener" aria-label="' + escapeHtml(socialNames[s.name] || s.name) + '">' + icon(s.name) +
          '<span>' + escapeHtml(socialNames[s.name] || s.name) + ' <span class="ltr">' + escapeHtml(s.handle || '') + '</span></span></a></li>';
      }).join('') + '</ul></div>' +
    '</div><div class="footer__bottom">' + icon('star') + '<span>' + escapeHtml(FT.copyright) + ' © ' + new Date().getFullYear() + '</span></div></div>';

  /* ---------- القائمة العلوية ---------- */
  document.getElementById('topnav').innerHTML = ['about', 'services', 'pricing', 'how', 'guarantees', 'faq']
    .filter(function (k) { return SEC[k] && SEC[k].nav; })
    .map(function (k) { return '<a href="#' + k + '">' + escapeHtml(SEC[k].nav) + '</a>'; }).join('');

  /* ---------- روابط الواتساب العامة ---------- */
  [].forEach.call(document.querySelectorAll('.js-wa'), function (a) {
    a.href = waLink(CT.whatsappMessage);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* ---------- الشريط العلوي عند النزول ---------- */
  var topbar = document.getElementById('topbar');
  function onScroll() { topbar.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- ظهور تدريجي ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    [].forEach.call(reveals, function (el) { io.observe(el); });
  } else {
    [].forEach.call(reveals, function (el) { el.classList.add('is-in'); });
  }

  /* تنبيه لو رقم الواتساب لسه مش متغير */
  if (/X/i.test(CT.whatsapp || '')) {
    console.warn('مُنجزة: رقم الواتساب في content.js لسه مكتوب فيه XXXX — غيّريه لرقمك الحقيقي.');
  }
})();
