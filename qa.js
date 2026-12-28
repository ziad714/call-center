/* CALL CENTER TYCOON — QA review: what the company actually scores you on */
window.CCT = window.CCT || {};
(function (C) {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var G = new Proxy({}, {
    get: function (t, k) {
      var g = C.Game || {};
      var v = g[k];
      return (typeof v === 'function') ? v.bind(g) : v;
    }
  });
  function S() { return G.S || {}; }

  var Q = C.QA = { sel: null };

  var CRIT = [
    { k: 'empathy', ar: 'التعاطف', w: 20, tip: 'ابدأ بالتعاطف قبل أي بيانات: «أنا فاهم إن ده مضايقك».' },
    { k: 'understanding', ar: 'فهم المشكلة', w: 22, tip: 'اتأكد من الهوية، واسأل سؤال تشخيص واحد، وسجّل البيانات في السيستم.' },
    { k: 'solution', ar: 'الحل', w: 30, tip: 'الحل لازم يطابق الشكوى نفسها — متدّيش حل عام.' },
    { k: 'professional', ar: 'الاحترافية', w: 18, tip: 'قلّل الانتظار والتحويل، ومتستخدمش كلام غير لائق.' },
    { k: 'csat', ar: 'رضا العميل', w: 10, tip: 'اقفل بسؤال «في حاجة تانية أقدر أساعدك فيها؟» واتأكد إنه راضي.' }
  ];

  Q.open = function (i) {
    Q.sel = (typeof i === 'number') ? i : null;
    G.show('scr-qa');
    Q.render();
  };

  function cls(v) { return v >= 80 ? 'good' : v >= 60 ? 'mid' : 'bad'; }
  function badge(v) { return '<span class="badge ' + (v >= 80 ? 'ok' : v >= 60 ? 'warn' : 'bad') + '">' + v + '</span>'; }

  Q.render = function () {
    var st = S();
    var h = st.history || [];
    var body = $('qa-body');
    if (!h.length) {
      body.innerHTML = '<div class="dempty">لسه ما عملتش مكالمات.<br><small>بعد أول مكالمة، الشركة هتقيّمها هنا بالتفصيل.</small></div>' +
        '<button class="btn" id="qa-back">رجوع</button>';
      $('qa-back').onclick = function () { G.hub ? G.hub() : G.show('scr-office'); };
      return;
    }

    if (Q.sel === null) {
      var sh = st.shift;
      var co = G.company();
      var shQa = (sh && sh.calls) ? Math.round(sh.qaSum / sh.calls) : 0;
      var tgt = co ? co.targets.qa : 80;
      var html = '<div class="qcard"><div class="q">تقييم الجودة في الشيفت</div>' +
        '<div class="qa-big ' + cls(shQa) + '">' + shQa + '<small>/100</small></div>' +
        '<div class="sub">هدف الشركة ' + tgt + '% — ' + (shQa >= tgt ? 'أنت فوق الهدف.' : 'تحت الهدف بـ ' + (tgt - shQa) + ' نقطة.') + '</div></div>';

      html += '<div class="qcard"><div class="q">المعايير اللي بيتحاسب عليها</div>' +
        CRIT.map(function (c) {
          return '<div class="qa-crit"><b>' + c.ar + '</b><i>' + c.w + '%</i><span>' + c.tip + '</span></div>';
        }).join('') + '</div>';

      html += '<div class="qcard"><div class="q">مكالمات النهاردة — دوس على أي مكالمة تشوف تقييمها</div>' +
        h.slice(0, 12).map(function (x, i) {
          var d = new Date(x.t);
          return '<button class="qa-row" data-i="' + i + '">' +
            '<div><b>' + G.esc(x.issue) + '</b><div class="sub">' + G.esc(x.persona) + ' · ' +
            d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) + ' · ' + G.mmss(x.aht) + '</div></div>' +
            badge(x.qa) + '</button>';
        }).join('') + '</div>';

      body.innerHTML = html;
      var rows = body.querySelectorAll('[data-i]');
      for (var i = 0; i < rows.length; i++) {
        rows[i].onclick = (function (n) { return function () { Q.sel = n; Q.render(); }; })(parseInt(rows[i].getAttribute('data-i'), 10));
      }
      return;
    }

    // detail
    var x = h[Q.sel];
    if (!x) { Q.sel = null; Q.render(); return; }
    var weakest = null;
    CRIT.forEach(function (c) {
      if (x[c.k] == null) return;
      if (!weakest || x[c.k] < x[weakest.k]) weakest = c;
    });
    var html2 = '<div class="rep-top"><div class="rep-score">' + x.qa + '<small>/100</small></div>' +
      '<div class="rep-badge ' + cls(x.qa) + '">' + (x.qa >= 85 ? 'مكالمة ممتازة' : x.qa >= 70 ? 'مقبولة' : x.qa >= 50 ? 'محتاجة تحسين' : 'سيئة') + '</div>' +
      '<div class="sub" style="margin-top:8px">' + G.esc(x.issue) + ' · ' + G.esc(x.persona) + '</div>' +
      (x.ticket ? '<div class="badge ok" style="margin-top:8px">تذكرة ' + G.esc(x.ticket) + '</div>' : '') + '</div>';

    html2 += '<div class="bars">' + CRIT.map(function (c) {
      var v = x[c.k] == null ? 0 : x[c.k];
      return '<div class="qabar"><div class="qal"><span>' + c.ar + ' <i>(' + c.w + '%)</i></span><b class="' + cls(v) + '">' + v + '</b></div>' +
        '<div class="qat"><i class="' + cls(v) + '" style="width:' + v + '%"></i></div></div>';
    }).join('') + '</div>';

    html2 += '<div class="notes"><h4>كلام المشرف</h4><ul>' +
      (x.strengths && x.strengths.length ? x.strengths.map(function (s) { return '<li>✅ ' + G.esc(s) + '</li>'; }).join('') : '<li>مفيش نقط قوة اتسجلت في المكالمة دي.</li>') +
      (x.errors && x.errors.length ? x.errors.map(function (s) { return '<li>❌ ' + G.esc(s) + '</li>'; }).join('') : '') +
      '</ul></div>';

    if (weakest) {
      html2 += '<div class="qcard" style="border-color:rgba(245,158,11,.35)"><div class="q">📝 ملاحظة المشرف</div>' +
        '<div class="sub">أضعف حاجة عندك في المكالمة دي: <b>' + weakest.ar + '</b> (' + x[weakest.k] + '/100). ' + weakest.tip + '</div></div>';
    }

    html2 += '<button class="btn primary big" id="qa-list">رجوع لقائمة المكالمات</button>';
    body.innerHTML = html2;
    $('qa-list').onclick = function () { Q.sel = null; Q.render(); };
  };
})(window.CCT);
