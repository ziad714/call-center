/* CALL CENTER TYCOON — core: state, router, hub, jobs, application */
window.CCT = window.CCT || {};
(function (C) {
  'use strict';
  var G = C.Game = {};
  var $ = G.$ = function (id) { return document.getElementById(id); };
  var SAVE = 'cct_save_v2';
  var S = null;
  Object.defineProperty(G, 'S', { get: function () { return S; }, set: function (v) { S = v; }, configurable: true });

  /* ---------------- helpers ---------------- */
  G.esc = function (s) {
    return (s == null ? '' : String(s)).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  };
  G.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  G.fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  G.mmss = function (sec) {
    sec = Math.max(0, Math.round(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  };
  G.toast = function (msg, ms) {
    var t = $('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(G._tt); G._tt = setTimeout(function () { t.classList.remove('show'); }, ms || 2600);
  };
  G.modal = function (html) { $('modal-box').innerHTML = html; $('modal').classList.add('show'); };
  G.closeModal = function () { $('modal').classList.remove('show'); };
  G.show = function (id) {
    var all = document.querySelectorAll('.screen');
    for (var i = 0; i < all.length; i++) all[i].classList.remove('active');
    var el = $(id); if (el) el.classList.add('active');
    G.fit(el);
  };

  // a game never scrolls the page: each screen owns its own height.
  // if a screen is taller than the viewport, it scales down a little, and if it still
  // does not fit, that one panel scrolls inside itself instead of losing content.
  G.fit = function (el) {
    el = el || document.querySelector('.screen.active');
    if (!el) return;
    el.style.zoom = ''; el.style.overflowY = '';
    var noZoom = el.id === 'scr-office' || el.id === 'scr-call';
    requestAnimationFrame(function () {
      var avail = el.clientHeight, need = el.scrollHeight;
      if (!noZoom && need > avail + 2 && avail > 0) {
        var z = avail / need;
        if (z >= 0.82) el.style.zoom = z.toFixed(3);
        requestAnimationFrame(function () {
          if (el.scrollHeight > el.clientHeight + 2) el.style.overflowY = 'auto';
        });
      }
    });
  };
  G.fitSoon = function () { setTimeout(function () { G.fit(); }, 60); };
  window.addEventListener('resize', function () { G.fit(); });
  document.addEventListener('DOMContentLoaded', function () {
    var app = document.getElementById('app');
    if (!app || !window.MutationObserver) return;
    var mo = new MutationObserver(function () { G.fitSoon(); });
    mo.observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  });

  G.company = function () { return S && S.job ? C.COMPANY_BY_ID(S.job.companyId) : null; };
  G.rank = function () { return C.RANKS[G.clamp(S.rank, 0, C.RANKS.length - 1)]; };
  G.nextRank = function () { return C.RANKS[G.clamp(S.rank + 1, 0, C.RANKS.length - 1)]; };

  /* ---------------- state ---------------- */
  function fresh() {
    return {
      v: 2, name: '', rank: 0, xp: 0, money: 0, rep: 50, skillPts: 1,
      skills: { empathy: 1, product: 1, speed: 1, lang: 1, calm: 1 },
      job: null, day: 1, shift: null,
      total: { calls: 0, resolved: 0, best: 0, earned: 0 },
      apps: {}, offers: [], leaves: 2,
      settings: { voice: true, autoListen: true },
      history: [], board: null, clocked: false
    };
  }
  G.fresh = fresh;
  G.load = function () {
    try {
      var raw = localStorage.getItem(SAVE);
      if (!raw) return null;
      var o = JSON.parse(raw);
      if (!o || o.v !== 2) return null;
      return o;
    } catch (e) { return null; }
  };
  G.save = function () {
    try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {}
    try { if (C.Account && C.Account.session) C.Account.autoPush(); } catch (e) {}
  };
  G.hardReset = function () {
    try { localStorage.removeItem(SAVE); } catch (e) {}
    location.reload();
  };

  /* ---------------- boot ---------------- */
  G.boot = function () {
    var existing = G.load();
    var resume = !!(existing && existing.name);
    if (resume) {
      S = existing;
      $('intro-name').value = S.name || '';
      var fld = $('intro-name').closest ? $('intro-name').closest('.field') : null;
      if (fld) fld.style.display = 'none';
      $('btn-continue').style.display = 'none';
      $('btn-start').textContent = 'كمّل من حيث ما وقفت';
      var lede = document.querySelector('#scr-intro .lede');
      if (lede) lede.textContent = 'أهلاً يا ' + S.name + ' — تقدمك محفوظ على الجهاز ده.';
      var fnote = document.querySelector('#scr-intro .footnote');
      if (fnote) {
        fnote.innerHTML = '<button class="btn ghost tiny" id="btn-restart">ابدأ من الأول (هيمسح التقدم)</button>';
        var rb = document.getElementById('btn-restart');
        if (rb) rb.onclick = function () {
          if (!confirm('هيمسح اسمك وتقدمك كله. متأكد؟')) return;
          try { localStorage.removeItem(SAVE); } catch (e) {}
          location.reload();
        };
      }
    }
    function startNew() {
      var nm = ($('intro-name').value || '').trim();
      if (!nm) { G.toast('اكتب اسمك على الكارت'); $('intro-name').focus(); return; }
      S = fresh(); S.name = nm;
      G.save(); G.hub();
    }
    $('btn-start').onclick = function () {
      C.Sound && C.Sound.click && C.Sound.click();
      if (resume) { S = existing; G.hub(); return; }
      var nc = $('name-card'), sb = document.querySelector('.startbar');
      if (nc) { nc.classList.add('show'); }
      if (sb) sb.classList.add('hidden');
      var fld = $('intro-name');
      if (fld) setTimeout(function () { try { fld.focus(); } catch (e) {} }, 260);
    };
    var ngo = $('btn-name-go');
    if (ngo) ngo.onclick = function () { C.Sound && C.Sound.click && C.Sound.click(); startNew(); };
    var nin = $('intro-name');
    if (nin) nin.addEventListener('keydown', function (e) { if (e.key === 'Enter') startNew(); });
    $('btn-continue').onclick = function () { S = existing; G.hub(); };
    // signed in but nothing on this device: pull the save from the account
    try {
      if (!resume && C.Account && C.Account.session && C.Account.pull) {
        C.Account.pull().then(function (remote) {
          if (remote && remote.name && !G.load()) {
            S = remote; G.save();
            G.toast('رجّعنا تقدمك من حسابك');
            G.boot();
          }
        });
      }
    } catch (e) {}

    $('btn-login').onclick = function () {
      G.modal('<h3>ادخل على حسابك</h3><p>تقدمك هيرجع من حسابك على أي جهاز.</p>' +
        '<input id="ml-email" type="email" placeholder="الإيميل" dir="ltr" style="margin-bottom:8px">' +
        '<input id="ml-pass" type="password" placeholder="الباسورد" dir="ltr">' +
        '<div class="sub" id="ml-msg" style="margin-top:8px"></div>' +
        '<button class="btn primary" id="ml-in" style="margin-top:10px">دخول</button>' +
        '<button class="btn ghost" onclick="CCT.Game.closeModal()">إلغاء</button>');
      $('ml-in').onclick = function () {
        var em = ($('ml-email').value || '').trim(), pw = ($('ml-pass').value || '');
        if (!em || !pw) { $('ml-msg').textContent = 'اكتب الإيميل والباسورد'; return; }
        $('ml-msg').textContent = 'لحظة...';
        C.Account.signIn(em, pw).then(function (r) {
          if (!r.ok) { $('ml-msg').textContent = r.msg || 'مش عارف أدخل'; return; }
          C.Account.pull().then(function (remote) {
            if (remote && remote.name) {
              S = remote; G.save(); G.closeModal(); G.toast('رجّعنا تقدمك'); G.hub();
            } else {
              G.closeModal(); G.toast('الحساب فاضي، ابدأ من الأول');
            }
          });
        });
      };
    };

    document.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-back]') : null;
      if (b) { G.hub(); }
    });

    if ($('desk-close')) $('desk-close').onclick = function () { C.Desk.close(); };

    if (existing && existing.name) {
      // returning player: keep them on intro, one tap away
    }
  };

  /* ---------------- hub ---------------- */
  G.hub = function () {
    G.show('scr-hub');
    S = S || G.load() || fresh();
    var rk = G.rank(), nx = G.nextRank();
    $('hub-name').textContent = S.name || 'موظف';
    $('hub-avatar').textContent = (S.name || 'ز').trim().charAt(0);
    $('hub-money').textContent = G.fmt(S.money);
    $('hub-rank').textContent = rk.ar + ' · ' + (S.job ? C.COMPANY_BY_ID(S.job.companyId).name : 'من غير شغل');

    var span = Math.max(1, nx.xp - rk.xp);
    var pct = S.rank >= C.RANKS.length - 1 ? 100 : G.clamp(((S.xp - rk.xp) / span) * 100, 0, 100);
    $('hub-xp').style.width = pct + '%';
    $('hub-xptext').textContent = S.rank >= C.RANKS.length - 1
      ? 'وصلت أعلى منصب: ' + rk.ar
      : G.fmt(S.xp) + ' خبرة · باقي ' + G.fmt(Math.max(0, nx.xp - S.xp)) + ' للترقية لـ' + nx.ar;

    $('scene-mini').innerHTML = G.sceneHTML(false, '');
    var job = S.job ? C.COMPANY_BY_ID(S.job.companyId) : null;
    var el = $('hub-job');
    if (job) {
      var warn = S.job.warnings || 0;
      el.innerHTML =
        '<div class="row"><div class="who"><div class="logo" style="background:' + job.color + '">' + job.short + '</div>' +
        '<div><div class="co">' + G.esc(job.name) + '</div><div class="sub">' + G.esc(rk.ar) + ' · يوم ' + S.day + '</div></div></div>' +
        '<div class="badge ' + (warn >= 2 ? 'bad' : warn ? 'warn' : 'ok') + '">' + (warn ? warn + ' إنذار' : 'سجل نضيف') + '</div></div>' +
        '<div class="meta"><span class="tagline">راتب <b>' + G.fmt(S.job.salary) + ' ج.م</b></span>' +
        '<span class="tagline">مكالمات <b>' + S.job.calls + '</b></span>' +
        '<span class="tagline">حل <b>' + (S.job.calls ? Math.round(S.job.resolved / S.job.calls * 100) : 0) + '%</b></span>' +
        '<span class="tagline">إجازات <b>' + S.leaves + '</b></span></div>';
    } else {
      el.innerHTML = '<div class="row"><div class="co">مفيش شغل لسه</div><div class="badge warn">باحث عن عمل</div></div>' +
        '<div class="meta"><span class="tagline">ابدأ من شركة صغيرة واترقى</span></div>';
    }

    // offers
    var off = $('hub-offers');
    if (S.offers && S.offers.length) {
      var o = S.offers[0];
      off.innerHTML = '<div class="jobcard" style="border-color:rgba(34,211,166,.35)">' +
        '<div class="row"><div class="co">عرض شغل من ' + G.esc(o.companyName) + '</div><div class="badge ok">جديد</div></div>' +
        '<div class="sub" style="margin:6px 0 10px">' + G.esc(o.text) + '</div>' +
        '<div class="grid2"><button class="btn primary" id="btn-accept-offer">اقبل</button>' +
        '<button class="btn ghost" id="btn-reject-offer">ارفض</button></div></div>';
      $('btn-accept-offer').onclick = function () { C.Career.acceptOffer(0); };
      $('btn-reject-offer').onclick = function () { S.offers.shift(); G.save(); G.hub(); };
    } else off.innerHTML = '';

    $('btn-shift').onclick = function () {
      if (!S.job) { G.toast('لازم تتقبل في شركة الأول'); G.jobs(); return; }
      if (C.Entry) C.Entry.begin(); else C.Call.startShift();
    };
    $('btn-jobs').onclick = function () { G.jobs(); };
    $('btn-skills').onclick = function () { C.Career.skills(); };
    $('btn-career').onclick = function () { C.Career.career(); };
    $('btn-board').onclick = function () { C.Career.board(); };
    $('btn-settings').onclick = function () { C.Career.settings(); };
    $('btn-tips').onclick = function () { C.Career.tips(); };
  };

  /* ---------------- office scene ---------------- */
  G.sceneHTML = function (ringing, monText) {
    return '' +
      '<div class="win"><div class="moon"></div><div class="city"></div></div>' +
      '<div class="lamp"></div>' +
      '<div class="wallboard"><i></i><i></i><i></i></div>' +
      '<div class="chair"></div>' +
      '<div class="tag">' + (ringing ? 'مكالمة واردة' : 'جاهز') + '</div>' +
      '<div class="clock"><i class="h"></i><i class="m"></i></div>' +
      '<div class="desk d1"></div><div class="desk d2"></div>' +
      '<div class="colleague c1"></div><div class="colleague c2"></div><div class="supervisor"></div>' +
      '<div class="monitor ' + (ringing ? 'ring' : 'on') + '"><div class="glow"></div><div class="mtxt">' + (monText || 'مركز الاتصال') + '</div></div>' +
      '<div class="stand"></div><div class="kb"></div>' +
      '<div class="phone ' + (ringing ? 'ringing' : '') + '"></div>' +
      '<div class="headset"></div><div class="plant"></div><div class="mug"></div>' +
      '<div class="cardobj" id="office-card"><span>كارت العميل</span><b>—</b></div>' +
      '<div class="desk"></div>';
  };

  /* ---------------- job market ---------------- */
  G.jobs = function () {
    G.show('scr-jobs');
    var body = $('jobs-body');
    var cur = S.job ? S.job.companyId : null;
    var html = '';
    for (var i = 0; i < C.COMPANIES.length; i++) {
      var co = C.COMPANIES[i];
      var isCur = co.id === cur;
      var app = S.apps[co.id];
      var stars = '';
      for (var s = 0; s < 5; s++) stars += s < co.diff ? '●' : '○';
      html += '<div class="item">' +
        '<div class="logo" style="background:' + co.color + ';width:42px;height:42px;border-radius:12px;display:grid;place-items:center;font-weight:900;font-size:12px">' + co.short + '</div>' +
        '<div class="body"><div class="ttl">' + G.esc(co.name) + ' <span class="sub">' + G.esc(co.ar) + '</span></div>' +
        '<div class="sub">' + G.esc(co.tagline) + '</div>' +
        '<div class="meta" style="display:flex;flex-wrap:wrap;gap:5px;margin-top:7px">' +
        '<span class="tagline">' + G.fmt(co.salary) + ' ج.م</span>' +
        '<span class="tagline">صعوبة ' + stars + '</span>' +
        '<span class="tagline">' + co.targets.calls + ' مكالمة/شيفت</span>' +
        (app ? '<span class="tagline">' + (app.hired ? 'قبلوك قبل كده' : 'تقديم سابق: ' + app.score + '%') + '</span>' : '') +
        '</div></div>' +
        '<button class="btn ' + (isCur ? 'ghost' : 'primary') + '" ' + (isCur ? 'disabled' : '') +
        ' data-apply="' + co.id + '">' + (isCur ? 'شغال هنا' : 'قدّم') + '</button></div>';
    }
    body.innerHTML = html;
    var btns = body.querySelectorAll('[data-apply]');
    for (var b = 0; b < btns.length; b++) {
      btns[b].onclick = (function (id) {
        return function () { G.applyStart(id); };
      })(btns[b].getAttribute('data-apply'));
    }
  };

  /* ---------------- application wizard ---------------- */
  var APP = null;

  G.applyStart = function (companyId) {
    var co = C.COMPANY_BY_ID(companyId);
    APP = {
      co: co, step: 0, answers: [], langAns: [], csAns: [],
      cv: (S.name || '') + ' — موظف خدمة عملاء، ' + G.rank().ar + '. خبرة ' + S.total.calls + ' مكالمة، نسبة حل ' +
        (S.total.calls ? Math.round(S.total.resolved / S.total.calls * 100) : 0) + '%.'
    };
    G.show('scr-apply');
    renderApply();
  };

  function stepsBar(n) {
    var h = '';
    for (var i = 0; i < 5; i++) h += '<i class="' + (i <= n ? 'on' : '') + '"></i>';
    return h;
  }

  function renderApply() {
    var co = APP.co;
    $('apply-title').textContent = 'التقديم في ' + co.name;
    $('apply-steps').innerHTML = stepsBar(APP.step);
    var b = $('apply-body');

    if (APP.step === 0) {
      b.innerHTML = '<div class="qcard"><div class="q">السيرة الذاتية</div>' +
        '<div class="sub" style="margin-bottom:10px">' + G.esc(co.style) + '</div>' +
        '<textarea id="cv-text">' + G.esc(APP.cv) + '</textarea>' +
        '<div class="sub" style="margin-top:8px">الحد الأدنى للموافقة في الشركة دي: ' + co.hireScore + '%</div></div>' +
        '<button class="btn primary" id="ap-next">التالي: اختبار اللغة</button>';
      $('ap-next').onclick = function () {
        APP.cv = $('cv-text').value.trim() || APP.cv;
        APP.step = 1; renderApply();
      };
      return;
    }

    if (APP.step === 1 || APP.step === 2) {
      var set = APP.step === 1 ? C.TESTS.lang : C.TESTS.cs;
      var ans = APP.step === 1 ? APP.langAns : APP.csAns;
      var h = '<div class="qcard"><div class="q">' + (APP.step === 1 ? 'اختبار اللغة والتواصل' : 'اختبار خدمة العملاء') + '</div>' +
        '<div class="sub">اختار الرد الأنسب في كل موقف.</div></div>';
      for (var i = 0; i < set.length; i++) {
        h += '<div class="qcard"><div class="q">' + (i + 1) + '. ' + G.esc(set[i].q) + '</div>';
        for (var j = 0; j < set[i].opts.length; j++) {
          h += '<button class="opt ' + (ans[i] === j ? 'sel' : '') + '" data-q="' + i + '" data-o="' + j + '">' + G.esc(set[i].opts[j]) + '</button>';
        }
        h += '</div>';
      }
      h += '<button class="btn primary" id="ap-next">' + (APP.step === 1 ? 'التالي: اختبار خدمة العملاء' : 'التالي: المقابلة') + '</button>';
      b.innerHTML = h;
      var opts = b.querySelectorAll('.opt');
      for (var k = 0; k < opts.length; k++) {
        opts[k].onclick = (function (el) {
          return function () {
            var q = +el.getAttribute('data-q'), o = +el.getAttribute('data-o');
            ans[q] = o; renderApply();
          };
        })(opts[k]);
      }
      $('ap-next').onclick = function () {
        for (var q = 0; q < set.length; q++) if (ans[q] == null) { G.toast('جاوب على كل الأسئلة'); return; }
        APP.step++; renderApply();
      };
      return;
    }

    if (APP.step === 3) {
      var h2 = '<div class="qcard"><div class="q">المقابلة</div><div class="sub">مدير التوظيف بيسأل. اكتب أو اتكلم — الإجابة الطبيعية بتاخد درجة أعلى من كلمة واحدة.</div></div>';
      for (var q2 = 0; q2 < C.INTERVIEW.length; q2++) {
        h2 += '<div class="qcard"><div class="q">' + (q2 + 1) + '. ' + G.esc(C.INTERVIEW[q2].q) + '</div>' +
          '<textarea id="ans-' + q2 + '" placeholder="إجابتك...">' + G.esc(APP.answers[q2] || '') + '</textarea>' +
          '<div class="qmic"><button class="mic" data-mic="' + q2 + '">🎙️</button><div class="sub" style="align-self:center">اتكلم وهنكتب إجابتك</div></div></div>';
      }
      h2 += '<button class="btn primary" id="ap-next">خلاص، ابعت التقديم</button>';
      b.innerHTML = h2;
      var mics = b.querySelectorAll('[data-mic]');
      for (var m = 0; m < mics.length; m++) {
        mics[m].onclick = (function (idx) {
          return function () {
            var ta = $('ans-' + idx);
            if (!C.Voice.stt) { G.toast('الميكروفون مش مدعوم هنا، اكتب إجابتك'); return; }
            G.toast('اتكلم...');
            C.Voice.listen('ar', function (txt) {
              ta.value = (ta.value ? ta.value + ' ' : '') + txt;
            }, null, function (err) { G.toast(C.Voice.errorText(err)); });
          };
        })(m);
      }
      $('ap-next').onclick = function () {
        for (var q3 = 0; q3 < C.INTERVIEW.length; q3++) {
          APP.answers[q3] = ($('ans-' + q3).value || '').trim();
        }
        APP.step = 4; renderApply();
      };
      return;
    }

    // step 4 — result
    var langScore = 0, csScore = 0;
    for (var l = 0; l < C.TESTS.lang.length; l++) if (APP.langAns[l] === C.TESTS.lang[l].a) langScore++;
    for (var c2 = 0; c2 < C.TESTS.cs.length; c2++) if (APP.csAns[c2] === C.TESTS.cs[c2].a) csScore++;
    langScore = langScore / C.TESTS.lang.length * 100;
    csScore = csScore / C.TESTS.cs.length * 100;
    var iv = C.Brain.interviewScore(APP.answers);
    var cvScore = G.clamp(35 + (APP.cv.length > 90 ? 25 : 10) + S.skills.lang * 5 + S.skills.empathy * 4 + S.rank * 6, 0, 100);
    var total = Math.round(langScore * 0.25 + csScore * 0.25 + iv.score * 0.3 + cvScore * 0.2);
    var hired = total >= APP.co.hireScore;

    var html = '<div class="rep-top"><div class="rep-score">' + total + '<small>%</small></div>' +
      '<div class="rep-badge ' + (hired ? 'good' : 'bad') + '">' + (hired ? 'قبلوك' : 'رفضوا التقديم') + '</div></div>' +
      '<div class="bars">' +
      bar('اختبار اللغة', langScore) + bar('خدمة العملاء', csScore) + bar('المقابلة', iv.score) + bar('السيرة الذاتية', cvScore) +
      '</div>' +
      '<div class="notes"><h4>ملاحظات المدير</h4><ul>' +
      (hired ? '<li>أداء كويس في ' + (iv.score > 65 ? 'المقابلة' : 'الاختبارات') + '.</li>' : '<li>محتاجين درجة أعلى من ' + APP.co.hireScore + '% للقبول في ' + G.esc(APP.co.name) + '.</li>') +
      (langScore < 60 ? '<li>الإنجليزي محتاج شغل. طوّر مهارة الإنجليزي.</li>' : '') +
      (csScore < 60 ? '<li>ردودك في مواقف العملاء محتاجة تحسين.</li>' : '') +
      (iv.score < 55 ? '<li>إجابات المقابلة قصيرة. اتكلم أكتر ووضّح موقفك.</li>' : '') +
      '</ul></div>';

    if (hired) {
      var sal = Math.round(APP.co.salary * G.rank().mult);
      html += '<div class="qcard"><div class="q">العرض</div><div class="kv"><span>الوظيفة</span><b>' + G.rank().ar + '</b></div>' +
        '<div class="kv"><span>الراتب اليومي</span><b>' + G.fmt(Math.round(sal / 26)) + ' ج.م</b></div>' +
        '<div class="kv"><span>هدف المكالمات</span><b>' + APP.co.targets.calls + ' / شيفت</b></div>' +
        '<div class="kv"><span>البداية</span><b>النهاردة</b></div></div>' +
        '<button class="btn primary big" id="ap-accept">اقبل وابدأ الشغل</button>';
    } else {
      html += '<button class="btn primary" id="ap-retry">قدّم تاني (بعد تطوير نفسك)</button>' +
        '<button class="btn ghost" style="margin-top:8px" id="ap-other">شوف شركة تانية</button>';
    }
    b.innerHTML = html;
    S.apps[APP.co.id] = { score: total, hired: hired, ts: Date.now() };

    if (hired) {
      $('ap-accept').onclick = function () {
        S.job = {
          companyId: APP.co.id, salary: Math.round(APP.co.salary * G.rank().mult),
          warnings: 0, shifts: 0, calls: 0, resolved: 0, csatSum: 0, qaSum: 0, since: Date.now()
        };
        S.day = 1; S.xp += 40; S.rep = G.clamp(S.rep + 4, 0, 100);
        G.save();
        G.toast('مبارك! اشتغلت في ' + APP.co.name);
        G.hub();
      };
    } else {
      $('ap-retry').onclick = function () { G.applyStart(APP.co.id); };
      $('ap-other').onclick = function () { G.jobs(); };
    }
  }

  function bar(label, val, warn) {
    var v = Math.round(val);
    return '<div class="bar"><div class="lbl"><span>' + label + '</span><b>' + v + '%</b></div>' +
      '<div class="track"><div class="fill ' + (warn || v < 55 ? 'warn' : '') + '" style="width:' + v + '%"></div></div></div>';
  }
  G.bar = bar;

  /* ---------------- start ---------------- */
  document.addEventListener('DOMContentLoaded', function () { try { C.Account.restore(); } catch (e) {} G.boot(); });
})(window.CCT);
