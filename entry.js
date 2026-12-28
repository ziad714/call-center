/* CALL CENTER TYCOON — the workday: arrive → badge → desk → boot → CRM login */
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

  var E = C.Entry = { step: 0, booted: false, loggedIn: false };

  function S() { return C.Game.S || {}; }

  E.begin = function () {
    var st = S();
    if (st.clocked) { C.Call.startShift(); return; }
    E.step = 0; E.booted = false; E.loggedIn = false;
    G.show('scr-entry');
    E.render();
  };

  function stepsBar(n) {
    var h = '';
    for (var i = 0; i < 4; i++) h += '<i class="' + (i <= n ? 'on' : '') + '"></i>';
    return h;
  }


  /* ---------- the entrance: drawn building, gate, people going in ---------- */
  function buildingScene(name) {
    var wins = '';
    for (var r = 0; r < 4; r++) {
      for (var c2 = 0; c2 < 7; c2++) {
        var lit = ((r * 7 + c2) % 3 !== 0);
        wins += '<rect x="' + (26 + c2 * 44) + '" y="' + (34 + r * 30) + '" width="26" height="18" rx="3" class="' + (lit ? 'wlit' : 'wdark') + '"/>';
      }
    }
    var ppl = '';
    for (var i = 0; i < 3; i++) {
      ppl += '<g class="walker w' + i + '" transform="translate(' + (60 + i * 92) + ',196)">' +
        '<circle cx="0" cy="-26" r="6" class="ph"/>' +
        '<rect x="-6" y="-19" width="12" height="19" rx="5" class="pb"/>' +
        '<rect x="-5" y="0" width="4" height="10" rx="2" class="pl"/>' +
        '<rect x="1" y="0" width="4" height="10" rx="2" class="pl"/></g>';
    }
    return '<div class="bscene">' +
      '<svg viewBox="0 0 360 220" preserveAspectRatio="xMidYMax slice" class="bsvg">' +
        '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#16233c"/><stop offset="1" stop-color="#0a1220"/></linearGradient></defs>' +
        '<rect width="360" height="220" fill="url(#sky)"/>' +
        '<rect x="0" y="30" width="360" height="160" rx="8" class="bld"/>' +
        wins +
        '<rect x="120" y="150" width="120" height="42" rx="6" class="lobby"/>' +
        '<rect x="150" y="158" width="26" height="34" rx="3" class="doorl"/>' +
        '<rect x="184" y="158" width="26" height="34" rx="3" class="doorr"/>' +
        '<rect x="96" y="146" width="168" height="7" rx="3" class="canopy"/>' +
        '<text x="180" y="22" text-anchor="middle" class="bsign">' + G.esc(name) + '</text>' +
        '<rect x="0" y="196" width="360" height="24" class="pave"/>' +
        '<g class="gate"><rect x="246" y="176" width="60" height="5" rx="2" class="arm"/>' +
          '<rect x="242" y="168" width="7" height="28" rx="3" class="post"/></g>' +
        ppl +
      '</svg>' +
      '<div class="bcap">وصلت الشركة — الشيفت ٩:٠٠</div>' +
      '</div>';
  }

  E.render = function () {
    var st = S();
    $('entry-steps').innerHTML = stepsBar(E.step);
    var body = $('entry-body');

    if (E.step === 0) {
      $('entry-title').textContent = 'وصلت الشركة';
      body.innerHTML =
        buildingScene((C.COMPANY_BY_ID(st.job.companyId) || {}).name || '') +
        '<div class="qcard"><div class="q">انت واقف قدام باب الشركة</div>' +
        '<div class="sub">الشيفت بيبدأ ٩:٠٠. لازم تمرّر كارت الموظف عشان اليوم يتحسب.</div></div>' +
        '<button class="btn primary big" id="e-go">ادخل المبنى</button>';
      $('e-go').onclick = function () { C.Sound.click(); E.step = 1; E.render(); };
      return;
    }

    if (E.step === 1) {
      $('entry-title').textContent = 'تسجيل الحضور';
      var empId = st.empId || String(10000 + Math.floor(Math.random() * 89999));
      st.empId = empId;
      body.innerHTML =
        '<div class="badgecard"><div class="sub">كارت الموظف</div>' +
        '<div class="id">' + G.esc(String(empId).replace(/^EMP-?/, '')) + '</div>' +
        '<div class="nm">' + G.esc(st.name || '') + '</div>' +
        '<div class="sub">' + G.esc((C.COMPANY_BY_ID(st.job.companyId) || {}).name || '') + ' · ' + G.esc(G.rank().ar) + '</div></div>' +
        '<button class="reader" id="e-badge">▮▮ مرّر الكارت على القارئ</button>' +
        '<div class="sub" id="e-clock"></div>';
      $('e-badge').onclick = function () {
        C.Sound.answer();
        var d = new Date();
        st.attendance = { inAt: d.toISOString(), late: false, day: st.day, gameIn: '09:00' };
        st.clocked = true;
        G.save();
        $('e-clock').textContent = '✅ سجلت حضور — 09:00';
        setTimeout(function () { E.step = 2; E.render(); }, 900);
      };
      return;
    }

    if (E.step === 2) {
      $('entry-title').textContent = 'مكتبك';
      body.innerHTML =
        '<div class="qcard"><div class="q">قعدت على مكتبك</div>' +
        '<div class="sub">الكمبيوتر مقفول. دوس زرار التشغيل عشان تبدأ.</div></div>' +
        '<div class="scene" style="height:200px">' + G.sceneHTML(false, 'مقفول') + '</div>' +
        '<button class="btn primary big" id="e-boot">⏻ شغّل الكمبيوتر</button>';
      $('e-boot').onclick = function () {
        C.Sound.click();
        E.step = 3; E.render();
      };
      return;
    }

    // step 3: boot + CRM login
    $('entry-title').textContent = 'السيستم';
    body.innerHTML =
      '<div class="bootlog" id="e-log">' +
      '<div><b>نظام الشركة</b> — بدء التشغيل…</div>' +
      '<div id="e-l1">…</div><div id="e-l2">…</div><div id="e-l3">…</div></div>' +
      '<div id="e-login" style="display:none">' +
      '<div class="qcard"><div class="q">الدخول على السيستم</div>' +
      '<div class="sub">اسم المستخدم = رقم الموظف، والباسورد اللي الشركة ادتهولك.</div>' +
      '<div class="pcf" style="margin-top:10px"><label>المستخدم</label><input id="e-user" dir="ltr" autocomplete="off" value="' + G.esc(String(S().empId || '').replace(/^EMP-?/, '')) + '"></div>' +
      '<div class="pcf"><label>الباسورد</label><input id="e-pass" type="password" dir="ltr" autocomplete="off" placeholder="••••••"></div>' +
      '<div class="sub" id="e-err" style="color:#ff8b8b;margin-top:6px"></div>' +
      '<button class="btn primary" id="e-loginbtn" style="margin-top:10px">دخول</button></div></div>' +
      '<div id="e-ready" style="display:none"><div class="qcard"><div class="q">جاهز للمكالمات</div>' +
      '<div class="sub">السيستم شغال، والخطوط مفتوحة. ابدأ استقبال العملاء.</div></div>' +
      '<button class="btn primary big" id="e-start">ابدأ استقبال المكالمات</button></div>';

    var lines = ['تحميل تعريفات الشبكة…', 'الاتصال بسيرفر الشركة…', 'تحميل برنامج خدمة العملاء…', 'جاهز.'];
    var i = 0;
    var tick = setInterval(function () {
      var el = $('e-l' + Math.min(3, i + 1));
      if (el) el.textContent = lines[i];
      C.Sound.click();
      i++;
      if (i >= 3) {
        clearInterval(tick);
        setTimeout(function () {
          $('e-login').style.display = 'block';
          var ub = $('e-loginbtn');
          if (ub) ub.onclick = function () { doLogin(); };
        }, 500);
      }
    }, 700);

    function doLogin() {
      var u = ($('e-user').value || '').trim();
      var p = ($('e-pass').value || '').trim();
      var err = $('e-err');
      if (!u || !p) { err.textContent = 'اكتب المستخدم والباسورد'; return; }
      if (u.replace(/^EMP-?/i, '') !== String(S().empId).replace(/^EMP-?/i, '')) { C.Sound.error(); err.textContent = 'رقم الموظف مش مظبوط'; return; }
      if (p.length < 4) { C.Sound.error(); err.textContent = 'الباسورد قصير'; return; }
      C.Sound.success();
      S().crmLogged = true; G.save();
      $('e-login').style.display = 'none';
      $('e-ready').style.display = 'block';
      $('e-start').onclick = function () { C.Sound.click(); C.Call.startShift(); };
    }
  };
})(window.CCT);
