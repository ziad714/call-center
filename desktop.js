/* CALL CENTER TYCOON — the computer on the desk (stage 2) */
window.CCT = window.CCT || {};
(function (C) {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  // lazy proxy: this file loads before game.js defines C.Game
  var G = new Proxy({}, {
    get: function (t, k) {
      var g = C.Game || {};
      var v = g[k];
      return (typeof v === 'function') ? v.bind(g) : v;
    }
  });
  var D = C.Desk = { openApp: 'crm' };

  function S() { return G.S || {}; }

  D.open = function (app) {
    D.openApp = app || D.openApp || 'crm';
    $('desktop').classList.add('show');
    D.render();
  };
  D.close = function () { $('desktop').classList.remove('show'); };

  D.render = function () {
    var apps = [
      { id: 'crm', name: 'بطاقة العميل', icon: '👤' },
      { id: 'log', name: 'سجل المكالمات', icon: '🗂️' },
      { id: 'targets', name: 'الأهداف', icon: '🎯' },
      { id: 'kb', name: 'قاعدة المعرفة', icon: '📚' },
      { id: 'tickets', name: 'التذاكر', icon: '🎫' },
      { id: 'bill', name: 'الفواتير', icon: '🧾' },
      { id: 'services', name: 'الخدمات', icon: '🛠️' },
      { id: 'transfer', name: 'التحويل', icon: '🔀' }
    ];
    $('desk-icons').innerHTML = apps.map(function (a) {
      return '<button class="dicon' + (a.id === D.openApp ? ' on' : '') + '" data-app="' + a.id + '">' +
        '<span>' + a.icon + '</span>' + G.esc(a.name) + '</button>';
    }).join('');
    var ic = $('desk-icons').querySelectorAll('[data-app]');
    for (var i = 0; i < ic.length; i++) {
      ic[i].onclick = (function (b) {
        return function () { D.openApp = b.getAttribute('data-app'); D.render(); };
      })(ic[i]);
    }
    $('desk-title').textContent = (apps.filter(function (a) { return a.id === D.openApp; })[0] || {}).name || '';
    $('desk-body').innerHTML = D.app(D.openApp);
    if (D.openApp === 'kb') wireKB();
    if (D.openApp === 'crm') wireCRM();
    if (D.openApp === 'bill') wireBill();
    if (D.openApp === 'services') wireServices();
    if (D.openApp === 'transfer') wireTransfer();
  };

  D.app = function (id) {
    var st = S();
    if (id === 'crm') return crmApp();
    if (id === 'log') return logApp();
    if (id === 'targets') return targetsApp();
    if (id === 'kb') return kbApp();
    if (id === 'tickets') return ticketsApp();
    if (id === 'bill') return billApp();
    if (id === 'services') return servicesApp();
    if (id === 'transfer') return transferApp();
    return '';
  };

  function crmApp() {
    var call = C.Call && C.Call.current ? C.Call.current() : null;
    if (!call) return '<div class="dempty">مفيش مكالمة شغالة.<br><small>لما ترد على عميل، بياناته هتظهر هنا.</small></div>';
    var c = call.cust;
    var d = call.data || {};
    return '<div class="dgrid">' +
      row('الاسم', c.name, d.name) +
      row('رقم الخط', c.landline, d.line) +
      row('آخر ٤ من البطاقة', c.nid4, d.nid) +
      row('الباقة', c.plan, d.plan) +
      '</div>' +
      '<div class="dsec"><b>الشكوى</b><div class="sub">' + G.esc(c.issue.ar) + '</div></div>' +
      '<div class="dsec"><b>حالة التحقق</b><div class="sub">' + (c.st.verified ? 'متأكد من العميل' : 'لسه ما اتأكدش') + ' · ' + (c.st.dataComplete ? 'البيانات مسجلة' : 'البيانات ناقصة') + '</div></div>' +
      '<div class="sub" style="margin-top:8px">لو محتاج تكتب البيانات، اكتبها في شاشة المكالمة نفسها — هي نفس السيستم.</div>';
  }

  function row(k, v, ok) {
    return '<div class="drow"><span>' + G.esc(k) + '</span><b class="' + (ok ? 'ok' : '') + '">' + G.esc(v) + '</b></div>';
  }

  function logApp() {
    var st = S();
    var h = (st.history || []);
    if (!h.length) return '<div class="dempty">لسه ما عملتش مكالمات.<br><small>كل مكالمة بتتسجل هنا بتقييمها.</small></div>';
    return h.slice(0, 12).map(function (x) {
      var d = new Date(x.t);
      return '<div class="ditem"><div><b>' + G.esc(x.issue) + '</b><div class="sub">' + G.esc(x.persona) + ' · ' + G.mmss(x.aht) + ' · ' + d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) + '</div></div>' +
        '<span class="badge ' + (x.qa >= 80 ? 'ok' : x.qa >= 60 ? 'warn' : 'bad') + '">' + x.qa + '</span></div>';
    }).join('');
  }

  function targetsApp() {
    var st = S();
    var co = G.company();
    if (!co) return '<div class="dempty">مفيش شركة.</div>';
    var sh = st.shift || { calls: 0, csatSum: 0, qaSum: 0, ahtSum: 0, resolved: 0 };
    var csat = sh.calls ? Math.round(sh.csatSum / sh.calls) : 0;
    var qa = sh.calls ? Math.round(sh.qaSum / sh.calls) : 0;
    var aht = sh.calls ? Math.round(sh.ahtSum / sh.calls) : 0;
    var t = co.targets;
    return '<div class="dgrid">' +
      row('مكالمات', sh.calls + ' / ' + t.calls, sh.calls >= t.calls) +
      row('رضا العملاء', csat + '% (هدف ' + t.csat + '%)', csat >= t.csat) +
      row('تقييم الجودة', qa + '% (هدف ' + t.qa + '%)', qa >= t.qa) +
      row('مدة المكالمة', G.mmss(aht) + ' (هدف ' + G.mmss(t.aht) + ')', aht > 0 && aht <= t.aht) +
      row('نسبة الحل', (sh.calls ? Math.round(sh.resolved / sh.calls * 100) : 0) + '% (هدف ' + t.res + '%)', false) +
      '</div>';
  }

  function kbApp() {
    var ids = Object.keys(C.ISSUES);
    var opts = ids.map(function (k) {
      return '<option value="' + k + '">' + G.esc(C.ISSUES[k].ar) + '</option>';
    }).join('');
    var first = ids[0];
    return '<div class="dfield"><label>اختار نوع الشكوى</label><select id="kb-sel">' + opts + '</select></div>' +
      '<div id="kb-out" class="dsec">' + kbBody(first) + '</div>';
  }

  function kbBody(id) {
    var it = C.ISSUES[id];
    if (!it) return '';
    return '<b>' + G.esc(it.ar) + '</b>' +
      '<div class="sub" style="margin-top:6px">السؤال اللي لازم تسأله: ' + G.esc(it.diagQ) + '</div>' +
      '<div class="sub" style="margin-top:6px">الحل المعتمد: ' + G.esc(it.fix.label) + '</div>' +
      '<div class="sub" style="margin-top:6px">متقولش: ' + G.esc(it.wrong.join(' / ')) + '</div>';
  }

  function wireKB() {
    var sel = $('kb-sel');
    if (!sel) return;
    sel.onchange = function () { $('kb-out').innerHTML = kbBody(sel.value); };
  }

  function wireCRM() { /* read-only view */ }

  function noCall() {
    return '<div class="dempty">مفيش مكالمة شغالة.<br><small>افتح الشاشة دي وانت في مكالمة عشان تشتغل على حساب العميل.</small></div>';
  }

  function billApp() {
    var c = C.Call && C.Call.current ? C.Call.current() : null;
    if (!c) return noCall();
    var b = C.Call.bill();
    var rows = b.addons.map(function (a) { return row(a.ar, G.fmt(a.v) + ' ج.م'); }).join('');
    var h = '<div class="dgrid">' +
      row('الباقة', c.cust.plan) +
      row('قيمة الاشتراك', G.fmt(b.base) + ' ج.م') +
      rows +
      '<div class="drow"><span>المطلوب</span><b class="' + (b.overdue ? 'bad' : 'ok') + '" dir="ltr">' +
      (b.overdue ? G.fmt(b.overdue) + ' ج.م' : 'مسددة') + '</b></div>' +
      '</div>';
    if (b.paid) return h + '<div class="dsec"><b>الحالة</b><div class="sub">' + G.esc(b.paid) + '</div></div>';
    h += '<div class="dacts">' +
      '<button class="btn primary" data-bill="pay">سداد كامل</button>' +
      '<button class="btn" data-bill="install">تقسيط ٣ شهور</button>' +
      '<button class="btn ghost" data-bill="notify">إرسال إشعار</button>' +
      '</div><div class="sub" id="bill-msg" style="margin-top:8px"></div>';
    return h;
  }

  function wireBill() {
    var bs = document.querySelectorAll('[data-bill]');
    for (var i = 0; i < bs.length; i++) {
      bs[i].onclick = (function (b) {
        return function () {
          var r = C.Call.payBill(b.getAttribute('data-bill'));
          var m = $('bill-msg');
          if (m) m.textContent = r.msg || '';
          D.render();
        };
      })(bs[i]);
    }
  }

  function servicesApp() {
    var c = C.Call && C.Call.current ? C.Call.current() : null;
    if (!c) return noCall();
    var list = C.Call.services();
    return '<div class="dsec"><b>خدمات الخط</b><div class="sub">اللي مش شغال بيبان هنا. لو المشكلة في خدمة، فعّلها أو أعد تشغيلها.</div></div>' +
      list.map(function (x) {
        return '<div class="ditem"><div><b>' + G.esc(x.ar) + '</b><div class="sub">' + (x.on ? 'شغالة' : 'مش شغالة') + '</div></div>' +
          '<button class="btn ' + (x.on ? 'ghost' : 'primary') + '" data-svc="' + x.id + '" data-act="' + (x.on ? 'restart' : 'on') + '">' +
          (x.on ? 'إعادة تشغيل' : 'تفعيل') + '</button></div>';
      }).join('') + '<div class="sub" id="svc-msg" style="margin-top:8px"></div>';
  }

  function wireServices() {
    var bs = document.querySelectorAll('[data-svc]');
    for (var i = 0; i < bs.length; i++) {
      bs[i].onclick = (function (b) {
        return function () {
          var r = C.Call.serviceAct(b.getAttribute('data-svc'), b.getAttribute('data-act'));
          D.render();
          var m = $('svc-msg');
          if (m) m.textContent = r.msg || '';
        };
      })(bs[i]);
    }
  }

  var DEPTS = ['الدعم الفني', 'الفواتير', 'المبيعات', 'المشرف'];
  function transferApp() {
    var c = C.Call && C.Call.current ? C.Call.current() : null;
    if (!c) return noCall();
    return '<div class="dsec"><b>تحويل المكالمة</b><div class="sub">لو المشكلة مش في تخصصك، حوّلها للقسم الصح. التحويل بيقفل المكالمة عندك.</div></div>' +
      DEPTS.map(function (d) {
        return '<button class="btn" data-dept="' + G.esc(d) + '" style="width:100%;margin-top:8px">تحويل إلى ' + G.esc(d) + '</button>';
      }).join('') +
      '<div class="sub" style="margin-top:10px">متستخدمهاش كحل سريع — التحويل بيعمّم المكالمة على قسم تاني ومابيتحسبش حل.</div>';
  }

  function wireTransfer() {
    var bs = document.querySelectorAll('[data-dept]');
    for (var i = 0; i < bs.length; i++) {
      bs[i].onclick = (function (b) {
        return function () {
          D.close();
          C.Call.transferTo(b.getAttribute('data-dept'));
        };
      })(bs[i]);
    }
  }

  function ticketsApp() {
    var st = S();
    var tk = st.tickets || [];
    if (!tk.length) return '<div class="dempty">مفيش تذاكر.<br><small>لما تحل مكالمة بيتولد رقم تذكرة بيتسجل هنا.</small></div>';
    return tk.slice(0, 15).map(function (t) {
      return '<div class="ditem"><div><b dir="ltr">' + G.esc(t.id) + '</b><div class="sub">' + G.esc(t.issue) + ' · ' + G.esc(t.name) + '</div></div>' +
        '<span class="badge ok">مقفولة</span></div>';
    }).join('');
  }
})(window.CCT);
