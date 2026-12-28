/* CALL CENTER TYCOON — career: shift summary, skills, record, board, settings */
window.CCT = window.CCT || {};
(function (C) {
  'use strict';
  var G = C.Game || {}, $ = G.$ || function (i) { return document.getElementById(i); }, Career = C.Career = {};
  function S() { return G.S; }

  /* ---------------- shift summary ---------------- */
  Career.shiftSummary = function (s) {
    var st = S();
    G.show('scr-shift');
    var html = '<div class="rep-top"><div class="rep-score">' + s.hits + '<small>/5</small></div>' +
      '<div class="rep-badge ' + (s.pass ? 'good' : 'bad') + '">' + (s.pass ? 'الشيفت عدى' : 'الشيفت فشل') + '</div></div>';

    html += '<div class="notes"><h4>الأهداف</h4><ul>' +
      s.checks.map(function (c) {
        return '<li>' + (c.ok ? '✅' : '❌') + ' ' + G.esc(c.k) + ' — ' + G.esc(c.v) + '</li>';
      }).join('') + '</ul></div>';

    html += '<div class="earn">' +
      '<div class="cell"><b>' + G.fmt(s.pay) + '</b><span>ج.م راتب اليوم</span></div>' +
      '<div class="cell"><b>' + s.calls + '</b><span>مكالمة</span></div>' +
      '<div class="cell"><b>' + s.resRate + '%</b><span>نسبة الحل</span></div>' +
      '</div>';

    // attendance / clock-out record
    var inT = '09:00';
    var outT = (C.shiftClock ? C.shiftClock((s.worked || 0) * 1000) : '09:00');
    html += '<div class="qcard"><div class="q">الحضور والانصراف</div>' +
      '<div class="dgrid">' +
      '<div class="drow"><span>دخلت</span><b dir="ltr">' + inT + (s.late ? ' (متأخر)' : '') + '</b></div>' +
      '<div class="drow"><span>خرجت</span><b dir="ltr">' + outT + '</b></div>' +
      '<div class="drow"><span>مدة الشغل</span><b dir="ltr">' + G.mmss(s.worked || 0) + '</b></div>' +
      '<div class="drow"><span>الاستراحات</span><b>' + (s.breakUsed ? 'استراحة واحدة' : 'ولا استراحة') + '</b></div>' +
      '<div class="drow"><span>مكالمات فايتة</span><b dir="ltr">' + (s.missed || 0) + '</b></div>' +
      '</div></div>';

    if (s.warnMsg) html += '<div class="qcard" style="border-color:rgba(239,68,68,.35)"><div class="q">⚠️ ' + G.esc(s.warnMsg) + '</div>' +
      '<div class="sub">' + (st.job.warnings >= 2 ? 'إنذار واحد كمان وهتتفصل.' : 'خلّي بالك، الأهداف مش اختيارية.') + '</div></div>';

    if (s.newRank) {
      html += '<div class="qcard" style="border-color:rgba(34,211,166,.4)"><div class="q">🎉 ترقية!</div>' +
        '<div class="sub">بقيت ' + G.esc(s.newRank.ar) + '. ' + G.esc(s.newRank.perk) + '</div></div>';
    }

    if (s.fired) {
      html += '<div class="qcard" style="border-color:rgba(239,68,68,.5)"><div class="q">🚪 تم إنهاء الخدمة</div>' +
        '<div class="sub">وصلت لـ 3 إنذارات. الشركة أنهت العقد. تقدر تقدم في شركة تانية وتبدأ من جديد.</div></div>';
      st.job = null;
    }

    html += '<button class="btn primary big" id="sh-next">تمام</button>';
    $('shift-body').innerHTML = html;
    $('sh-next').onclick = function () {
      if (s.fired) { G.save(); G.jobs(); return; }
      Career.maybeOffer(s);
      G.save();
      G.hub();
    };
    G.save();
  };

  Career.maybeOffer = function (s) {
    var st = S();
    if (!s.pass || st.rank < 1 || !st.job) return;
    if (Math.random() > 0.4) return;
    var cur = st.job.companyId;
    var pool = C.COMPANIES.filter(function (c) { return c.id !== cur; });
    var co = pool[Math.floor(Math.random() * pool.length)];
    var sal = Math.round(co.salary * G.rank().mult * 1.15);
    st.offers.push({
      companyId: co.id, companyName: co.name, salary: sal,
      text: 'شوفنا أرقامك وعايزينك معانا. راتب ' + G.fmt(sal) + ' ج.م، ونفس المنصب أو أعلى.'
    });
  };

  Career.acceptOffer = function (i) {
    var st = S();
    var o = st.offers[i];
    if (!o) return;
    st.job = {
      companyId: o.companyId, salary: o.salary, warnings: 0, shifts: 0,
      calls: 0, resolved: 0, csatSum: 0, qaSum: 0, since: Date.now()
    };
    st.offers.splice(i, 1);
    st.rep = G.clamp(st.rep + 5, 0, 100);
    G.save();
    G.toast('نقلت لـ ' + o.companyName);
    G.hub();
  };

  /* ---------------- skills ---------------- */
  Career.skills = function () {
    var st = S();
    G.show('scr-skills');
    var html = '<div class="qcard"><div class="q">نقاط المهارات: ' + st.skillPts + '</div>' +
      '<div class="sub">كل مستوى بيحسّن المكالمات فعلياً. الترقية بتديك نقطة، والمهارة بتتشترى بالفلوس.</div></div>';
    C.SKILLS.forEach(function (sk) {
      var lvl = st.skills[sk.id] || 1;
      var cost = Math.round(sk.cost * Math.pow(1.6, lvl - 1));
      var maxed = lvl >= 5;
      html += '<div class="item"><div class="body"><div class="ttl">' + sk.emoji + ' ' + G.esc(sk.ar) + ' <span class="sub">مستوى ' + lvl + '/5</span></div>' +
        '<div class="sub">' + G.esc(sk.desc) + '</div>' +
        '<div class="bar" style="margin-top:8px"><div class="track"><div class="fill" style="width:' + (lvl / 5 * 100) + '%"></div></div></div>' +
        '</div>' +
        (maxed ? '<span class="badge ok">ماكس</span>'
          : '<button class="btn primary" data-buy="' + sk.id + '" ' + (st.money < cost ? 'disabled' : '') + '>' + G.fmt(cost) + ' ج.م</button>') +
        '</div>';
    });
    $('skills-body').innerHTML = html;
    var btns = $('skills-body').querySelectorAll('[data-buy]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].onclick = (function (id) {
        return function () {
          var sk = C.SKILLS.filter(function (x) { return x.id === id; })[0];
          var lvl = st.skills[id] || 1;
          var cost = Math.round(sk.cost * Math.pow(1.6, lvl - 1));
          if (st.money < cost) { G.toast('مش معاك فلوس كفاية'); return; }
          st.money -= cost; st.skills[id] = lvl + 1;
          G.save(); G.toast(sk.ar + ' بقى مستوى ' + (lvl + 1)); Career.skills();
        };
      })(btns[i].getAttribute('data-buy'));
    }
  };

  /* ---------------- career record ---------------- */
  Career.career = function () {
    var st = S();
    G.show('scr-career');
    var rk = G.rank();
    var job = st.job ? C.COMPANY_BY_ID(st.job.companyId) : null;
    var avgQa = st.job && st.job.calls ? Math.round(st.job.qaSum / st.job.calls) : 0;
    var avgCsat = st.job && st.job.calls ? Math.round(st.job.csatSum / st.job.calls) : 0;

    var html = '<div class="qcard"><div class="row" style="display:flex;justify-content:space-between;align-items:center">' +
      '<div><div class="co" style="font-weight:800">' + G.esc(st.name) + '</div><div class="sub">' + G.esc(rk.ar) + '</div></div>' +
      '<div class="badge ok">XP ' + G.fmt(st.xp) + '</div></div>' +
      '<div class="hr"></div>' +
      '<div class="kv"><span>الشركة</span><b>' + (job ? G.esc(job.name) : '—') + '</b></div>' +
      '<div class="kv"><span>الراتب الشهري</span><b>' + (st.job ? G.fmt(st.job.salary) + ' ج.م' : '—') + '</b></div>' +
      '<div class="kv"><span>شيفتات اتعملت</span><b>' + (st.job ? st.job.shifts : 0) + '</b></div>' +
      '<div class="kv"><span>إجمالي المكالمات</span><b>' + st.total.calls + '</b></div>' +
      '<div class="kv"><span>متوسط الجودة</span><b>' + avgQa + '%</b></div>' +
      '<div class="kv"><span>متوسط الرضا</span><b>' + avgCsat + '%</b></div>' +
      '<div class="kv"><span>أعلى تقييم مكالمة</span><b>' + (st.total.best || 0) + '/100</b></div>' +
      '<div class="kv"><span>سمعة داخل الشركة</span><b>' + st.rep + '/100</b></div>' +
      '<div class="kv"><span>رقم الموظف</span><b dir="ltr">' + G.esc(String(st.empId || '—').replace(/^EMP-?/, '')) + '</b></div>' +
      '<div class="kv"><span>حضور النهاردة</span><b>' + (st.attendance ? (st.attendance.late ? 'متأخر' : 'في الميعاد') : 'لسه ما سجلتش') + '</b></div>' +
      '</div>';

    html += '<div class="grid2">' +
      '<button class="btn" id="cr-leave">🏖️ طلب إجازة (' + st.leaves + ')</button>' +
      '<button class="btn" id="cr-resign">🚪 استقالة</button>' +
      '</div>';

    if (st.history.length) {
      html += '<div class="qcard" style="margin-top:12px"><div class="q">آخر المكالمات</div>' +
        st.history.slice(0, 8).map(function (h) {
          return '<div class="kv"><span>' + G.esc(h.issue) + ' · ' + G.esc(h.persona) + '</span><b>' + h.qa + '</b></div>';
        }).join('') + '</div>';
    }
    $('career-body').innerHTML = html;

    $('cr-leave').onclick = function () {
      if (st.leaves <= 0) { G.toast('مفيش إجازات متبقية'); return; }
      st.leaves--; st.day++;
      G.save(); G.toast('إجازة مقبولة. رجعت بكرة'); G.hub();
    };
    $('cr-resign').onclick = function () {
      if (!st.job) { G.toast('انت مش شغال أصلاً'); return; }
      if (!confirm('استقالة نهائية من الشركة؟ هتخسر الوظيفة والراتب.')) return;
      st.job = null; st.rep = G.clamp(st.rep - 5, 0, 100);
      G.save(); G.toast('استقلت. سوق الوظائف مفتوح'); G.jobs();
    };
  };

  /* ---------------- team leaderboard ---------------- */
  var NAMES = ['منى ع.', 'كريم ش.', 'هبة م.', 'طارق ف.', 'نورهان س.', 'عمرو ح.', 'ياسمين ط.', 'شريف ق.'];

  Career.board = function () {
    var st = S();
    G.show('scr-board');
    if (!st.board) {
      st.board = NAMES.map(function (n) {
        return { name: n, base: 55 + Math.round(Math.random() * 30) };
      });
    }
    // drift
    st.board.forEach(function (b) {
      b.base = G.clamp(b.base + (Math.random() * 8 - 4), 45, 96);
    });
    var mine = st.job && st.job.calls ? Math.round(st.job.qaSum / st.job.calls) : 0;
    var rows = st.board.map(function (b) { return { name: b.name, qa: Math.round(b.base), me: false }; });
    rows.push({ name: (st.name || 'أنت') + ' (أنت)', qa: mine, me: true });
    rows.sort(function (a, b) { return b.qa - a.qa; });

    var html = '<div class="qcard"><div class="q">تقييم الفريق الشهر ده</div>' +
      '<div class="sub">ترتيبك بيتحسب من متوسط تقييم الجودة بتاعك.</div></div>';
    rows.forEach(function (r, i) {
      var medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i + 1) + '.';
      html += '<div class="item" ' + (r.me ? 'style="border-color:rgba(34,211,166,.45)"' : '') + '>' +
        '<div class="body"><div class="ttl">' + medal + ' ' + G.esc(r.name) + '</div></div>' +
        '<b style="color:' + (r.qa >= 80 ? 'var(--acc)' : r.qa >= 65 ? 'var(--acc2)' : 'var(--danger)') + '">' + r.qa + '%</b></div>';
    });
    $('board-body').innerHTML = html;
    G.save();
  };

  /* ---------------- settings ---------------- */
  Career.settings = function () {
    var st = S();
    G.show('scr-settings');
    var html = '<div class="qcard"><div class="q">الصوت</div>' +
      '<div class="kv"><span>صوت العملاء</span><button class="btn tiny" id="set-voice" style="width:auto;padding:6px 12px">' + (st.settings.voice ? 'شغال' : 'مقفول') + '</button></div>' +
      '<div class="sub" style="margin-top:8px">اقفله لو في مكان هادي وعايز تقرا المكالمة بس.</div></div>';

    var acc = C.Account || {};
    if (acc.session) {
      html += '<div class="qcard"><div class="q">حسابك</div>' +
        '<div class="kv"><span>مسجل ب</span><b dir="ltr">' + G.esc(acc.email) + '</b></div>' +
        '<div class="sub" style="margin-top:8px">تقدمك بيتحفظ على حسابك، ولو مسحت اللعبة ونزلتها تاني هتلاقيه.</div>' +
        '<button class="btn ghost" id="acc-out" style="margin-top:10px">خروج</button></div>';
    } else {
      html += '<div class="qcard"><div class="q">حسابك</div>' +
        '<div class="sub" style="margin-bottom:10px">اعمل حساب بإيميلك عشان تقدمك يفضل معاك لو مسحت اللعبة.</div>' +
        '<input id="acc-email" type="email" placeholder="الإيميل" dir="ltr" style="margin-bottom:8px">' +
        '<input id="acc-pass" type="password" placeholder="الباسورد" dir="ltr">' +
        '<div class="grid2" style="margin-top:10px"><button class="btn primary" id="acc-in">دخول</button>' +
        '<button class="btn" id="acc-up">حساب جديد</button></div>' +
        '<div class="sub" id="acc-msg" style="margin-top:8px"></div></div>';
    }

    html += '<div class="qcard"><div class="q">التقدم</div>' +
      '<div class="sub">شغلك محفوظ على جهازك، وبترجع تكمل من نفس المكان.</div>' +
      '<button class="btn ghost" id="set-reset" style="margin-top:10px;color:#ff8b8b">مسح التقدم والبدء من الأول</button></div>';

    html += '<div class="qcard"><div class="q">عن اللعبة</div>' +
      '<div class="sub">الكول سنتر — ابدأ موظف مبتدئ، عدّي المقابلة، واتعامل مع عملاء لهم مزاج وشخصية. أهداف الشركة بتقرر تكمل ولا تتفصل.</div></div>';

    $('settings-body').innerHTML = html;
    $('set-voice').onclick = function () {
      st.settings.voice = !st.settings.voice;
      G.save(); Career.settings();
    };
    $('set-reset').onclick = function () {
      if (confirm('هتمسح كل التقدم نهائي. متأكد؟')) G.hardReset();
    };
    if (C.Account && C.Account.session && $('acc-out')) {
      $('acc-out').onclick = function () { C.Account.signOut(); G.toast('خرجت من الحساب'); Career.settings(); };
    }
    if ($('acc-in')) {
      var doAuth = function (mode) {
        var em = ($('acc-email').value || '').trim();
        var pw = ($('acc-pass').value || '');
        var msg = $('acc-msg');
        if (!em || !pw) { msg.textContent = 'اكتب الإيميل والباسورد'; return; }
        if (pw.length < 6) { msg.textContent = 'الباسورد لازم ٦ حروف على الأقل'; return; }
        msg.textContent = 'لحظة...';
        var fn = mode === 'up' ? C.Account.signUp : C.Account.signIn;
        fn(em, pw).then(function (r) {
          if (!r.ok) { msg.textContent = r.msg || 'حصلت مشكلة'; return; }
          C.Account.pull().then(function (remote) {
            if (remote && remote.name) {
              G.S = remote; G.save(); G.toast('تقدمك رجع من حسابك');
            } else {
              C.Account.push();
              G.toast('اتسجلت، وتقدمك اتحفظ على حسابك');
            }
            Career.settings();
          });
        });
      };
      $('acc-in').onclick = function () { doAuth('in'); };
      $('acc-up').onclick = function () { doAuth('up'); };
    }
  };

  Career.tips = function () {
    G.modal('<h3>نصائح الشغل</h3><ul style="padding-inline-start:18px;color:#8fa2c0;font-size:13.5px;line-height:1.9">' +
      C.TIPS.map(function (t) { return '<li>' + G.esc(t) + '</li>'; }).join('') + '</ul>' +
      '<button class="btn primary" onclick="CCT.Game.closeModal()">تمام</button>');
  };
})(window.CCT);
