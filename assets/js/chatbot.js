/* ============================================================
   مُنجزة — الشات بوت وحاسبة السعر
   بيشتغل بالكامل من content.js ، من غير ذكاء اصطناعي ولا API
   (مش محتاجة تعدّلي هنا)
   ============================================================ */
(function () {
  'use strict';
  if (!window.SITE || !window.Munjaza) return;

  var S = window.SITE, U = window.Munjaza;
  var C = S.chatbot || {}, NODES = C.nodes || {}, CALC = C.calculator || {};
  var P = S.pricing || {}, R = P.research || {}, M = P.monthly || {}, SL = P.slides || {};
  var cur = P.currency || 'درهم';
  var esc = U.escapeHtml, icon = U.icon, fmt = U.fmt, list = U.list;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var root = document.getElementById('chat');
  var bubble = document.getElementById('chatBubble');
  var panel = document.getElementById('chatPanel');
  var body = document.getElementById('chatBody');
  var teaser = document.getElementById('chatTeaser');
  var queue = Promise.resolve();
  var started = false;

  document.getElementById('chatTitle').textContent = C.name || 'المساعد';
  document.getElementById('chatStatus').textContent = C.status || '';

  /* ---------- فتح وإغلاق ---------- */
  var mqMobile = window.matchMedia('(max-width: 639px)');
  var backdrop = document.createElement('div');
  backdrop.style.cssText = 'position:fixed;inset:0;background:rgba(42,40,39,.35);z-index:59;display:none';
  document.body.appendChild(backdrop);
  backdrop.addEventListener('click', close);

  function open(startAt) {
    var wasOpen = !panel.hidden;
    panel.hidden = false;
    root.classList.add('is-open', 'seen');
    bubble.setAttribute('aria-expanded', 'true');
    teaser.hidden = true;
    try { sessionStorage.setItem('mj-teased', '1'); } catch (e) {}
    if (mqMobile.matches) { backdrop.style.display = 'block'; document.documentElement.style.overflow = 'hidden'; }
    if (!started) { started = true; showNode('main', true); }
    if (startAt) {
      var label = (NODES.main && list(NODES.main.options).filter(function (o) { return o.goto === startAt; })[0] || {}).label;
      choose(label || 'احسب سعرك', startAt);
    }
    if (!wasOpen) setTimeout(function () { panel.focus({ preventScroll: true }); }, 30);
  }
  function close() {
    panel.hidden = true;
    root.classList.remove('is-open');
    bubble.setAttribute('aria-expanded', 'false');
    backdrop.style.display = 'none';
    document.documentElement.style.overflow = '';
    bubble.focus({ preventScroll: true });
  }
  panel.tabIndex = -1;
  bubble.addEventListener('click', function () { panel.hidden ? open() : close(); });
  document.getElementById('chatClose').addEventListener('click', close);
  document.getElementById('chatRestart').addEventListener('click', function () {
    body.innerHTML = ''; queue = Promise.resolve(); showNode('main', true);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(); });
  [].forEach.call(document.querySelectorAll('.js-open-calc'), function (b) {
    b.addEventListener('click', function () { open('calculator'); });
  });

  // رسالة صغيرة فوق الفقاعة بعد شوية
  if (C.teaser) {
    teaser.textContent = C.teaser;
    teaser.addEventListener('click', function () { open(); });
    var teased = false;
    try { teased = sessionStorage.getItem('mj-teased') === '1'; } catch (e) {}
    if (!teased) setTimeout(function () { if (panel.hidden) teaser.hidden = false; }, 4500);
  }

  /* ---------- رسائل ---------- */
  function scrollDown() { body.scrollTop = body.scrollHeight; }
  function add(html, cls, tag) {
    var el = document.createElement(tag || 'div');
    if (cls) el.className = cls;
    el.innerHTML = html;
    body.appendChild(el);
    scrollDown();
    return el;
  }
  /** يضيف رسالة البوت بعد "بيكتب..." صغيرة */
  function bot(fn, instant) {
    queue = queue.then(function () {
      return new Promise(function (resolve) {
        if (instant || reduced) { fn(); return resolve(); }
        var t = add('<i></i><i></i><i></i>', 'typing');
        t.setAttribute('aria-label', 'بيكتب');
        setTimeout(function () { t.remove(); fn(); resolve(); }, 520);
      });
    });
  }
  function clearChoices() {
    [].forEach.call(body.querySelectorAll('.choices, .wa-cta'), function (el) { el.remove(); });
  }
  function choicesHtml(opts) {
    return opts.map(function (o, i) {
      return '<button type="button" class="choice' + (o.muted ? ' choice--muted' : '') + '" data-i="' + i + '">' + esc(o.label) + '</button>';
    }).join('');
  }
  function showChoices(opts) {
    if (!opts.length) return;
    var box = add(choicesHtml(opts), 'choices');
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.choice');
      if (!b) return;
      var o = opts[+b.dataset.i];
      if (o.run) o.run(); else choose(o.label, o.goto);
    });
  }
  function waCta(message) {
    var box = add('<a class="btn btn--primary" href="' + U.waLink(message) + '" target="_blank" rel="noopener">' + icon('whatsapp') +
      '<span>' + esc(C.whatsappButton || 'كمّل على واتساب') + '</span></a>', 'wa-cta');
    return box;
  }
  function intro() { return C.whatsappIntro || 'مرحبًا، حابب أستفسر عن'; }
  function back() { return { label: C.backButton || 'سؤال تاني', goto: 'main', muted: true }; }

  /** رسالة من الطالب (الزرار اللي اختاره) */
  function say(label) {
    queue = queue.then(function () { clearChoices(); add(esc(label), 'msg msg--me'); });
  }
  function choose(label, goto) {
    say(label);
    showNode(goto);
  }

  /* ---------- عرض رد ---------- */
  function showNode(id, instant) {
    var n = NODES[id];
    if (!n && id !== 'calculator') n = NODES.main;
    n = n || {};
    if (id === 'calculator') return showCalculator(n);
    if (id === 'services') return showServices(n);

    bot(function () {
      var html = esc(n.text || '');
      if (id === 'prices') html += pricesSummary();
      add(html, 'msg msg--bot');
      var opts = list(n.options).slice();
      if (id !== 'main') {
        waCta(intro() + ' ' + (n.topic || ''));
        opts.push(back());
      }
      showChoices(opts);
    }, instant);
  }

  function pricesSummary() {
    var items = [];
    var r = U.startingPrice('research'), g = U.startingPrice('group'), s = U.startingPrice('slides');
    var T = CALC.types || {};
    if (r) items.push([R.title || 'الأبحاث والواجبات', 'من ' + fmt(r)]);
    if (g) items.push([(T.group && T.group.label) || 'المشاريع الجماعية', 'من ' + fmt(g)]);
    if (s) items.push([SL.title || 'العروض التقديمية', 'من ' + fmt(s)]);
    if (M.price) items.push([M.packageName || 'المتابعة الشهرية', fmt(M.price) + ' / ' + (M.per || 'للمادة')]);
    list(M.extras).forEach(function (e) { items.push([e.title, fmt(e.price) + ' / للحصة']); });
    var rush = list(R.rush).map(function (x) { return x.percent; });
    return '<ul class="msg-list">' + items.map(function (it) {
      return '<li><span>' + esc(it[0]) + '</span><b>' + esc(it[1]) + '</b></li>';
    }).join('') + '</ul>' +
    (rush.length ? '<div style="margin-top:8px;font-size:.85rem;color:var(--ink-3)">التسليم المستعجل: +' + Math.min.apply(null, rush) + '% إلى +' + Math.max.apply(null, rush) + '% على السعر.</div>' : '');
  }

  function showServices(n) {
    bot(function () {
      add(esc(n.text || ''), 'msg msg--bot');
      var opts = list(S.services).map(function (s) {
        return { label: s.title, run: function () {
          say(s.title);
          bot(function () {
            var from = s.startingFrom ? U.startingPrice(s.startingFrom) : null;
            add(esc(s.text) + (from ? '\n<b style="color:var(--copper)">يبدأ من ' + fmt(from) + ' ' + esc(cur) + '</b>' : ''), 'msg msg--bot');
            waCta(intro() + ' خدمة ' + s.title);
            showChoices([{ label: 'احسب سعرك', goto: 'calculator' }, back()]);
          });
        } };
      });
      opts.push(back());
      showChoices(opts);
    });
  }

  /* ============================================================
     حاسبة السعر
     ============================================================ */
  var uid = 0;
  function roundTo(x) { var r = CALC.roundTo || 5; return Math.round(x / r) * r; }

  function showCalculator(n) {
    bot(function () {
      add(esc(n.text || ''), 'msg msg--bot');
      var T = CALC.types || {};
      var types = [];
      if (list(R.rows).length) { if (T.research) types.push('research'); if (T.group) types.push('group'); }
      if (list(SL.items).length && T.slides) types.push('slides');
      if (M.price && T.monthly) types.push('monthly');
      if (T.other) types.push('other');

      var k = ++uid;
      var form = add(
        field('type', CALC.typeLabel, '<select id="c' + k + '-type">' + types.map(function (t) {
          return '<option value="' + t + '">' + esc(T[t].label) + '</option>';
        }).join('') + '</select>') +
        '<div class="calc__dyn"></div>' +
        '<div class="calc__result" aria-live="polite"><div><small>' + esc(CALC.resultLabel || 'السعر التقريبي') + '</small></div><div class="amount"></div></div>' +
        '<p class="calc__note">' + esc(CALC.note || '') + '</p>',
        'calc', 'form');
      form.setAttribute('novalidate', '');
      form.addEventListener('submit', function (e) { e.preventDefault(); });

      var typeSel = form.querySelector('select');
      var dyn = form.querySelector('.calc__dyn');
      var amount = form.querySelector('.amount');
      var cta = waCta('');
      var link = cta.querySelector('a');
      showChoices([back()]);

      function field(name, label, inner) {
        return '<div class="calc__field"><label class="calc__label" for="c' + k + '-' + name + '">' + esc(label) + '</label>' + inner + '</div>';
      }
      function seg(name, label, opts, checked) {
        return '<fieldset class="calc__field" style="border:0;margin:0;padding:0;min-width:0"><legend class="calc__label" style="padding:0;margin-bottom:6px">' + esc(label) + '</legend><div class="seg">' +
          opts.map(function (o, i) {
            return '<label><input type="radio" name="c' + k + '-' + name + '" value="' + i + '"' + (i === (checked || 0) ? ' checked' : '') + '><span>' + o + '</span></label>';
          }).join('') + '</div></fieldset>';
      }
      function val(name) {
        var el = form.querySelector('[name="c' + k + '-' + name + '"]:checked') || form.querySelector('#c' + k + '-' + name);
        return el ? el.value : null;
      }

      function build() {
        var t = typeSel.value, html = '';
        if (t === 'research' || t === 'group') {
          html += field('words', CALC.wordsLabel, '<select id="c' + k + '-words">' + list(R.rows).map(function (r, i) {
            return '<option value="' + i + '"' + (r.badge ? ' selected' : '') + '>' + esc(r.words) + ' · ' + esc(r.pages) + '</option>';
          }).join('') + '</select>');
          html += '<div class="calc__delivery"></div>';
          if (list(P.levels).length > 1) html += seg('level', CALC.levelLabel, list(P.levels).map(function (l) {
            return esc(l.label) + (l.percent ? ' <em>+' + l.percent + '%</em>' : '');
          }));
        } else if (t === 'slides') {
          html += field('slides', CALC.slidesLabel, '<select id="c' + k + '-slides">' + list(SL.items).map(function (s, i) {
            return '<option value="' + i + '"' + (s.badge ? ' selected' : '') + '>' + esc(s.count) + ' ' + esc(s.label) + '</option>';
          }).join('') + '</select>');
          html += '<div class="calc__count"></div>';
        } else if (t === 'monthly') {
          var o = '';
          for (var i = 1; i <= 6; i++) o += '<option value="' + i + '">' + i + (i === 1 ? ' مادة' : i === 2 ? ' مادتين' : ' مواد') + '</option>';
          html += field('subjects', CALC.subjectsLabel, '<select id="c' + k + '-subjects">' + o + '</select>');
        }
        dyn.innerHTML = html;
        buildDelivery();
        buildCount();
        update();
      }
      // خيارات التسليم بتتغير حسب عدد الكلمات
      function buildDelivery() {
        var box = form.querySelector('.calc__delivery');
        if (!box) return;
        var keep = val('delivery') || 0;
        var row = list(R.rows)[+val('words')] || {};
        var opts = [esc(CALC.normalDelivery || 'عادي') + (row.duration ? ' <em style="color:inherit;font-weight:400">(' + esc(row.duration) + ')</em>' : '')]
          .concat(list(R.rush).map(function (x) { return esc(x.label) + ' <em>+' + x.percent + '%</em>'; }));
        box.innerHTML = seg('delivery', CALC.deliveryLabel, opts, +keep);
      }
      function buildCount() {
        var box = form.querySelector('.calc__count');
        if (!box) return;
        var item = list(SL.items)[+val('slides')] || {};
        box.innerHTML = item.perSlide ? field('count', CALC.slidesCountLabel,
          '<input id="c' + k + '-count" type="number" inputmode="numeric" min="' + (item.minSlides || 1) + '" value="' + (item.minSlides || 30) + '">') : '';
      }

      function update() {
        var t = typeSel.value, price = null, from = false, msg = '';
        var short = (T[t] && T[t].short) || '';
        if (t === 'research' || t === 'group') {
          var row = list(R.rows)[+val('words')] || {};
          var d = +(val('delivery') || 0);
          var rush = d > 0 ? list(R.rush)[d - 1] : null;
          var lvl = list(P.levels)[+(val('level') || 0)] || { percent: 0 };
          var base = t === 'group' ? row.group : row.individual;
          price = roundTo(base * (1 + (rush ? rush.percent : 0) / 100) * (1 + (lvl.percent || 0) / 100));
          if (!rush && !lvl.percent) price = base;
          from = !!row.startingFrom;
          var when = rush ? 'تسليم ' + rush.label : (row.duration && !/حسب/.test(row.duration) ? 'تسليم ' + row.duration : 'مدة التسليم حسب الاتفاق');
          msg = short + ' ' + row.words + '، ' + when + (lvl.percent ? '، مستوى ' + lvl.label : '');
        } else if (t === 'slides') {
          var it = list(SL.items)[+val('slides')] || {};
          if (it.perSlide) {
            var inp = form.querySelector('#c' + k + '-count');
            var cnt = Math.max(+(inp && inp.value) || 0, it.minSlides || 1);
            price = it.price * cnt;
            msg = short + ' ' + cnt + ' ' + it.label;
          } else {
            price = it.price;
            msg = short + ' ' + it.count + ' ' + it.label;
          }
        } else if (t === 'monthly') {
          var n = +(val('subjects') || 1);
          price = M.price * n;
          msg = short + (n === 1 ? ' لمادة واحدة' : n === 2 ? ' لمادتين' : ' لـ ' + n + ' مواد');
        } else {
          msg = short;
        }

        if (price == null) {
          amount.className = 'amount quote';
          amount.textContent = CALC.quoteText || 'حسب المطلوب';
        } else {
          amount.className = 'amount';
          amount.innerHTML = (from ? '<span style="margin:0 0 0 4px">من</span>' : '') + fmt(price) + '<span>' + esc(cur) + '</span>';
          if (!reduced) { void amount.offsetWidth; amount.classList.add('bump'); setTimeout(function () { amount.classList.remove('bump'); }, 220); }
        }
        var text = intro() + ' ' + msg + (price != null ? ' (السعر التقريبي ' + (from ? 'من ' : '') + fmt(price) + ' ' + cur + ')' : '');
        link.href = U.waLink(text);
      }

      form.addEventListener('change', function (e) {
        if (e.target === typeSel) return build();
        if (e.target.id === 'c' + k + '-words') buildDelivery();
        if (e.target.id === 'c' + k + '-slides') buildCount();
        update();
      });
      form.addEventListener('input', function (e) { if (e.target.type === 'number') update(); });
      build();
      scrollDown();
    });
  }
})();
