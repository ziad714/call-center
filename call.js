/* CALL CENTER TYCOON — office, live call, report, shift */
window.CCT = window.CCT || {};
(function (C) {
  'use strict';
  var G = C.Game || {}, $ = G.$ || function (i) { return document.getElementById(i); }, S = null;
  var Call = C.Call = {};
  var CALL = null;

  function st() { S = G.S; return S; }

  /* ---------------- shift ---------------- */
  Call.startShift = function () {
    st();
    if (!S.shift) {
      S.shift = { startedAt: Date.now(), calls: 0, resolved: 0, csatSum: 0, qaSum: 0, ahtSum: 0, earned: 0 };
    }
    Call.office();
  };

  var TICK = null;
  function stopTick() { if (TICK) { clearInterval(TICK); TICK = null; } }

  /* ---------------- break ---------------- */
  var BREAK_MS = 45000;
  Call.breakStart = function () {
    st();
    var sh = S.shift; if (!sh) return;
    if (sh.onBreak) return;
    if (sh.breakUsed) {
      supMsg('استراحة واحدة بس في الشيفت. اقفل الشيفت لو خلصت.', 'bad');
      renderOfficeLive();
      return;
    }
    var waiting = (sh.queue || []).length;
    sh.breakUsed = true; sh.onBreak = true; sh.breakEndsAt = Date.now() + BREAK_MS;
    supMsg(waiting >= 3
      ? 'في ' + waiting + ' مستنيين وانت رايح تستريح؟ خدها سريعة.'
      : 'تمام، خد استراحتك. الطابور واقف لحد ما ترجع.', waiting >= 3 ? 'bad' : '');
    C.Sound.click();
    G.save();
    Call.office();
  };

  Call.breakEnd = function () {
    st();
    var sh = S.shift; if (!sh || !sh.onBreak) return;
    sh.onBreak = false; sh.breakEndsAt = 0;
    supMsg('رجعت؟ الخطوط رجعتلك، الطابور هيكمل من جديد.', '');
    C.Sound.success();
    G.save();
    Call.office();
  };

  function supMsg(text, kind) {
    var st = S;
    st.supMsgs = st.supMsgs || [];
    st.supMsgs.unshift({ t: Date.now(), text: text, kind: kind || '' });
    if (st.supMsgs.length > 8) st.supMsgs.length = 8;
    C.Sound.tone(880, 0, 0.08, 'sine', 0.08);
  }
  C.supMsg = supMsg;

  function ensureQueue() {
    var st = S;
    st.shift = st.shift || {};
    if (!st.shift.queue) st.shift.queue = [];
    if (!st.shift.missed) st.shift.missed = 0;
    return st.shift.queue;
  }

  function startTick() {
    stopTick();
    TICK = setInterval(function () {
      if (!S || !S.shift || !S.shift.queue) return;
      var q = S.shift.queue;
      if (S.shift.onBreak) {
        if (Date.now() >= (S.shift.breakEndsAt || 0)) {
          S.shift.onBreak = false; S.shift.breakEndsAt = 0;
          supMsg('خلصت الاستراحة، رجعت على الخط تاني.', '');
        }
        if (document.getElementById('scr-office') && document.getElementById('scr-office').classList.contains('active')) renderOfficeLive();
        return;
      }
      // waiting customers lose patience
      for (var i = q.length - 1; i >= 0; i--) {
        q[i].patience -= 4;
        if (q[i].patience <= 0) {
          q.splice(i, 1);
          S.shift.missed++;
          S.rep = G.clamp(S.rep - 1, 0, 100);
          supMsg('عميل ساب الطابور وقفل قبل ما ترد عليه. (' + S.shift.missed + ' مكالمة فايتة)', 'bad');
          if (S.shift.missed === 3) {
            S.job.warnings++;
            supMsg('تلات مكالمات فايتة في شيفت واحد — ده إنذار رسمي. (عندك ' + S.job.warnings + ')', 'bad');
          }
          G.save();
        }
      }
      // new callers arrive
      var target = G.company() ? G.company().targets.calls : 5;
      var done = (S.shift.calls || 0);
      if (q.length < 6 && Math.random() < 0.55 && done + q.length < target + 3) {
        q.push({ patience: 100, since: Date.now(), name: C.rnd(C.NAMES.m.concat(C.NAMES.f)) });
      }
      if (document.getElementById('scr-office') && document.getElementById('scr-office').classList.contains('active')) {
        renderOfficeLive();
      }
    }, 5000);
  }

  function renderOfficeLive() {
    var q = S.shift.queue || [];
    var el = $('office-queue');
    if (el) {
      if (!q.length) el.innerHTML = '<div class="qempty">مفيش حد في الانتظار</div>';
      else {
        el.innerHTML = q.map(function (x) {
          var p = Math.max(0, Math.round(x.patience));
          return '<div class="qrow"><span>' + G.esc(x.name) + '</span><i class="' + (p < 40 ? 'low' : '') + '" style="width:' + p + '%"></i><b>' + Math.round((Date.now() - x.since) / 1000) + 'ث</b></div>';
        }).join('');
      }
    }
    var bp = $('office-break');
    var qc = $('office-queue') ? $('office-queue').closest('.qcard') : null;
    var sc = $('office-sup') ? $('office-sup').closest('.qcard') : null;
    if (bp) {
      var sh = S.shift || {};
      if (qc) qc.style.display = sh.onBreak ? 'none' : '';
      if (sc) sc.style.display = sh.onBreak ? 'none' : '';
      var tg = $('office-targets');
      if (tg) tg.style.display = sh.onBreak ? 'none' : '';
      var oright = bp.parentElement;
      if (sh.onBreak && oright && oright.firstElementChild !== bp) oright.insertBefore(bp, oright.firstElementChild);
      if (sh.onBreak) {
        var left = Math.max(0, Math.ceil(((sh.breakEndsAt || 0) - Date.now()) / 1000));
        bp.style.display = 'block';
        bp.innerHTML = '<div class="q">☕ انت في استراحة</div>' +
          '<div class="sub">الطابور واقف ومفيش مكالمات داخلة. فاضل ' + left + ' ثانية.</div>' +
          '<button class="btn primary" id="btn-break-back" style="margin-top:8px">رجعت من الاستراحة</button>';
        var bb = $('btn-break-back');
        if (bb) bb.onclick = function () { Call.breakEnd(); };
      } else bp.style.display = 'none';
    }
    var tk = $('btn-take-call');
    if (tk) {
      var onB = (S.shift || {}).onBreak;
      tk.disabled = !!onB;
      tk.style.opacity = onB ? '.45' : '';
    }
    var mon = document.querySelector('#office-scene .mtxt');
    if (mon) {
      var q2 = (S.shift || {}).queue || [];
      mon.innerHTML = 'CRM<div class="msub">' + (S.shift && S.shift.calls ? S.shift.calls + ' مكالمة النهاردة' : 'جاهز') +
        ' · طابور ' + q2.length + '</div>';
    }
    var card = $('office-card');
    if (card) {
      var q3 = (S.shift || {}).queue || [];
      var who = q3.length ? q3[0].name : ((S.history && S.history[0]) ? 'آخر عميل' : '—');
      var b = card.querySelector('b');
      if (b) b.textContent = who;
    }
    var sp = $('office-sup');
    if (sp) {
      var msgs = S.supMsgs || [];
      sp.innerHTML = msgs.length
        ? msgs.map(function (m) { return '<div class="suprow ' + (m.kind || '') + '">' + G.esc(m.text) + '</div>'; }).join('')
        : '<div class="qempty">المشرف لسه ما بعتش حاجة</div>';
    }
  }
  C.renderOfficeLive = renderOfficeLive;


  // everything drawn in the room does something (delegated, so overlays can't swallow the tap)
  function wireScene() {
    var sc = $('office-scene');
    if (!sc) return;
    sc.onclick = function (e) {
      var t = e.target;
      var hit = t.closest ? t.closest('.monitor,.phone,.colleague,.supervisor,#office-card,.wallboard,.kb,.mug,.headset,.plant,.chair,.lamp') : null;
      if (!hit) return;
      var k = hit.id === 'office-card' ? 'card'
        : hit.classList.contains('monitor') ? 'monitor'
        : hit.classList.contains('phone') ? 'phone'
        : hit.classList.contains('colleague') ? 'colleague'
        : hit.classList.contains('supervisor') ? 'supervisor'
        : hit.classList.contains('wallboard') ? 'wallboard'
        : hit.classList.contains('kb') ? 'kb'
        : hit.classList.contains('headset') ? 'headset'
        : hit.classList.contains('mug') ? 'mug'
        : hit.classList.contains('chair') ? 'chair'
        : hit.classList.contains('lamp') ? 'lamp'
        : hit.classList.contains('plant') ? 'plant' : '';
      if (C.Sound && C.Sound.click) C.Sound.click();
      if (k === 'monitor' || k === 'kb' || k === 'card') { C.Desk.open('crm'); return; }
      if (k === 'phone') { if (!(S.shift || {}).onBreak) Call.take(); return; }
      if (k === 'colleague') { if (C.Team) C.Team.open(); return; }
      if (k === 'supervisor') { supMsg('المشرف: ركّز على الطابور والأهداف.', ''); renderOfficeLive(); return; }
      if (k === 'wallboard') { C.Desk.open('targets'); return; }
      if (k === 'headset') { G.toast('الهيدست متوصل. المايك من زرار المايك في المكالمة.'); return; }
      if (k === 'mug') { G.toast('قهوة. محتاجها.'); return; }
      if (k === 'chair') { G.toast('الكرسي مظبوط على طول الشيفت.'); return; }
      if (k === 'lamp') { G.toast('النور شغال.'); return; }
      if (k === 'plant') { G.toast('الزرعة دي شافت شيفتات كتير.'); return; }
    };
  }

  Call.office = function () {
    st();
    var co = G.company();
    var tgt = co.targets;
    var sh = S.shift;
    G.show('scr-office');
    $('off-avatar').textContent = (S.name || 'ز').charAt(0);
    $('off-company').textContent = co.name + ' · ' + G.rank().ar;
    $('off-shift').textContent = 'يوم ' + S.day + ' · شيفت ' + ((S.job.shifts || 0) + 1);
    $('off-time').textContent = sh.calls + '/' + tgt.calls; $('off-time').style.direction = 'ltr';
    $('office-scene').innerHTML = G.sceneHTML(true, 'مكالمة واردة');
    wireScene();

    var csat = sh.calls ? Math.round(sh.csatSum / sh.calls) : 0;
    var qa = sh.calls ? Math.round(sh.qaSum / sh.calls) : 0;
    var aht = sh.calls ? Math.round(sh.ahtSum / sh.calls) : 0;

    function cls(v, target, higherBetter) {
      if (!sh.calls) return '';
      if (higherBetter) return v >= target ? 'good' : v >= target - 10 ? 'mid' : 'bad';
      return v <= target ? 'good' : v <= target * 1.25 ? 'mid' : 'bad';
    }

    $('office-targets').innerHTML =
      '<div class="tgt"><div class="k">مكالمات</div><div class="v ' + cls(sh.calls, tgt.calls, true) + '" dir="ltr" style="text-align:right">' + sh.calls + ' / ' + tgt.calls + '</div></div>' +
      '<div class="tgt"><div class="k">رضا العملاء</div><div class="v ' + cls(csat, tgt.csat, true) + '">' + (sh.calls ? csat + '%' : '—') + '</div></div>' +
      '<div class="tgt"><div class="k">تقييم الجودة</div><div class="v ' + cls(qa, tgt.qa, true) + '">' + (sh.calls ? qa + '%' : '—') + '</div></div>' +
      '<div class="tgt"><div class="k">مدة المكالمة</div><div class="v ' + cls(aht, tgt.aht, false) + '">' + (sh.calls ? G.mmss(aht) : '—') + '</div></div>';

    $('btn-take-call').textContent = sh.calls >= tgt.calls ? 'مكالمة زيادة (اختياري)' : 'استقبل المكالمة الجاية';
    $('btn-take-call').onclick = function () { Call.take(); };
    $('btn-end-shift').onclick = function () { Call.clockOut(); };
    if ($('btn-break')) $('btn-break').onclick = function () { Call.breakStart(); };
    if ($('btn-team')) $('btn-team').onclick = function () { C.Sound.click(); if (C.Team) C.Team.open(); };
    if ($('btn-qa')) $('btn-qa').onclick = function () { C.Sound.click(); if (C.QA) C.QA.open(); };
    if ($('btn-pc')) $('btn-pc').onclick = function () { C.Sound.click(); C.Desk.open('crm'); };
    Call.renderPad();
    ensureQueue();
    if (!S.supMsgs || !S.supMsgs.length) supMsg('أهلاً ' + (S.name || '') + '، هدف النهاردة ' + tgt.calls + ' مكالمات. متسبش حد في الطابور.', '');
    startTick();
    renderOfficeLive();
    $('office-note').textContent = sh.calls >= tgt.calls
      ? 'هدف اليوم اتحقق. تقدر تاخد مكالمات زيادة لمكافأة أكبر، أو تقفل الشيفت.'
      : 'هدف الشيفت: ' + tgt.calls + ' مكالمات · رضا ' + tgt.csat + '% · جودة ' + tgt.qa + '%';
  };

  /* ---------------- take a call ---------------- */
  var PAD = { buf: '', history: [] };

  Call.current = function () { return CALL; };

  Call.renderPad = function () {
    var grid = $('pad-grid'), acts = $('pad-acts'), lcd = $('pad-lcd');
    if (!grid) return;
    var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    grid.innerHTML = keys.map(function (k) { return '<button data-key="' + k + '">' + k + '</button>'; }).join('');
    acts.innerHTML = '<button class="call" id="pad-dial">اتصال</button><button id="pad-clear">امسح</button>';
    lcd.textContent = PAD.buf ? PAD.buf : (PAD.history.length ? 'آخر رقم: ' + PAD.history[PAD.history.length - 1].landline : '— — —');

    var btns = grid.querySelectorAll('[data-key]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].onclick = (function (b) {
        return function () {
          C.Sound.click();
          if (PAD.buf.length < 11) PAD.buf += b.getAttribute('data-key');
          lcd.textContent = PAD.buf;
        };
      })(btns[i]);
    }
    $('pad-clear').onclick = function () { C.Sound.click(); PAD.buf = ''; Call.renderPad(); };
    $('pad-dial').onclick = function () { Call.dialPad(); };
  };

  Call.dialPad = function () {
    var num = PAD.buf.replace(/\D/g, '');
    if (!num) { G.toast('اكتب رقم الأول'); return; }
    var hit = null;
    for (var i = PAD.history.length - 1; i >= 0; i--) {
      if (PAD.history[i].landline.replace(/\D/g, '') === num) { hit = PAD.history[i]; break; }
    }
    if (!hit) {
      C.Sound.error();
      $('pad-lcd').textContent = 'الرقم مش في السجل';
      PAD.buf = '';
      setTimeout(function () { Call.renderPad(); }, 1200);
      return;
    }
    C.Sound.answer();
    PAD.buf = '';
    Call.callBack(hit);
  };

  Call.callBack = function (cust) {
    CALL = {
      cust: cust, t0: Date.now(), timer: null, busy: false, ended: false, said: [],
      state: 'live', holdTimer: null, missTimer: null,
      data: { name: false, line: false, plan: false, nid: false }, callback: true
    };
    G.show('scr-call');
    $('call-company').textContent = G.company().name + ' · مكالمة راجعة';
    $('call-timer').textContent = '00:00';
    $('transcript').innerHTML = '';
    $('chips').innerHTML = '';
    $('say-input').value = '';
    $('phone-lcd').textContent = cust.landline;
    $('phone').className = 'phone answered';
    var sc2 = $('scr-call'); if (sc2) sc2.classList.remove('ringing');
    $('desk-note').textContent = 'متصل (مكالمة راجعة)';
    $('cust-card').style.display = 'flex';
    $('saybar').style.display = 'flex';
    $('pc-led').className = 'pc-led on';
    $('pc-idle').style.display = 'none';
    $('pc-form').style.display = 'block';
    $('d-name').value = ''; $('d-line').value = ''; $('d-plan').value = ''; $('d-nid').value = '';
    $('d-name').className = ''; $('d-line').className = ''; $('d-plan').className = ''; $('d-nid').className = '';
    var P = C.PERSONAS[cust.persona];
    $('cust-avatar').textContent = cust.name.charAt(0);
    $('cust-name').textContent = cust.name + (cust.gender === 'f' ? ' (عميلة)' : '');
    $('cust-tags').textContent = P.emoji + ' ' + P.ar + ' · ' + cust.plan;
    $('btn-save-data').onclick = function () { saveData(); };
    Call.renderLiveTools();
    CALL.timer = setInterval(function () {
      if (!CALL || CALL.ended) return;
      $('call-timer').textContent = G.mmss(Math.floor((Date.now() - CALL.t0) / 1000));
    }, 1000);
    var again = C.say(cust, 'greetCold');
    setTimeout(function () { pushCust(again + ' ' + (cust.problemLine || ''), false, 'hotOpen'); }, 300);
    Call.renderChips();
  };

  Call.renderLiveTools = function () {
    var el = $('call-actions');
    el.style.display = 'flex';
    el.innerHTML = '<button class="btn ghost" id="lt-hold">⏸️ انتظار</button>' +
      '<button class="btn ghost" id="lt-xfer">↪️ تحويل</button>' +
      '<button class="btn ghost" id="lt-spk">🔊 مكبر</button>' +
      '<button class="btn ghost" id="lt-end">✖️ اقفل</button>';
    $('lt-hold').onclick = function () {
      if (!CALL || CALL.ended) return;
      CALL.hold = !CALL.hold;
      if (CALL.hold) { C.Voice.cancel(); $('desk-note').textContent = 'العميل على الانتظار'; G.toast('العميل على الانتظار'); }
      else { $('desk-note').textContent = 'متصل'; G.toast('رجعنا للعميل'); }
      $('lt-hold').textContent = CALL.hold ? '▶️ رجّع' : '⏸️ انتظار';
      if (CALL.hold) {
        CALL.holdTimer = setInterval(function () {
          if (!CALL || CALL.ended) return;
          CALL.cust.st.patience = Math.max(0, CALL.cust.st.patience - 1.4);
          updatePatience();
          if (CALL.cust.st.patience <= 0) Call.finish('hangup');
        }, 1000);
      } else if (CALL.holdTimer) { clearInterval(CALL.holdTimer); CALL.holdTimer = null; }
    };
    $('lt-xfer').onclick = function () { Call.transfer(); };
    $('lt-spk').onclick = function () {
      if (!CALL) return;
      CALL.muted = !CALL.muted;
      C.Sound.enabled = !CALL.muted;
      if (CALL.muted) C.Voice.cancel();
      $('lt-spk').textContent = CALL.muted ? '🔇 مقفول' : '🔊 مكبر';
      G.toast(CALL.muted ? 'صوت العميل مقفول' : 'صوت العميل رجع');
    };
    $('lt-end').onclick = function () { Call.hangup(); };
  };

  Call.transferTo = function (dept) {
    if (!CALL || CALL.ended) return;
    CALL.dept = dept || 'الدعم الفني';
    CALL.cust.st.transferred = true;
    CALL.cust.st.satisfaction = G.clamp(CALL.cust.st.satisfaction - 2, 0, 100);
    bubble('sys', 'تم تحويل المكالمة إلى قسم ' + CALL.dept + ' وتحويل العميل مع بياناته.');
    pushCust('تمام، حولني بسرعة.', false);
    setTimeout(function () { Call.finish('transfer'); }, 900);
  };

  /* ---------------- desk actions used by the computer ---------------- */
  function money(n) { return G.fmt(n) + ' ج.م'; }

  Call.bill = function () {
    var c = CALL;
    if (!c) return null;
    var plan = String(c.cust.plan || '');
    var base = 180 + (plan.length * 37) % 320;
    var addons = [
      { ar: 'باقة نت إضافية', v: 75 },
      { ar: 'خدمة الانتظار', v: 20 }
    ];
    var overdue = c.cust.st.billPaid ? 0 : base + addons.reduce(function (a, b) { return a + b.v; }, 0);
    return { base: base, addons: addons, overdue: overdue, paid: c.cust.st.billPaid || '' };
  };

  Call.payBill = function (mode) {
    var c = CALL;
    if (!c || c.ended) return { ok: false, msg: 'مفيش مكالمة شغالة' };
    var st = c.cust.st;
    if (st.billPaid) return { ok: false, msg: 'الفاتورة مسددة أصلاً' };
    if (mode === 'pay') {
      st.billPaid = 'كامل'; st.satisfaction = G.clamp(st.satisfaction + 8, 0, 100); st.trust = G.clamp(st.trust + 4, 0, 100);
      bubble('sys', 'تم سداد الفاتورة بالكامل من السيستم.');
      pushCust('تمام، شكراً إنك خلصتها بسرعة.', false);
      return { ok: true, msg: 'تم السداد' };
    }
    if (mode === 'install') {
      st.billPaid = 'تقسيط ٣ شهور'; st.satisfaction = G.clamp(st.satisfaction + 4, 0, 100);
      bubble('sys', 'تم تقسيط الفاتورة على ٣ شهور.');
      pushCust('طيب ده أحسن، شكراً.', false);
      return { ok: true, msg: 'اتقسمت على ٣ شهور' };
    }
    st.trust = G.clamp(st.trust + 2, 0, 100);
    bubble('sys', 'تم إرسال إشعار بالمبلغ على موبايل العميل.');
    return { ok: true, msg: 'اتبعت إشعار' };
  };

  Call.services = function () {
    var c = CALL;
    if (!c) return [];
    var issueId = c.cust.issueId || '';
    var netish = /net|dsl|internet|speed|wifi|router/i.test(issueId);
    var list = [
      { id: 'net', ar: 'خدمة النت', on: !netish, key: netish },
      { id: 'line', ar: 'الخط الأرضي', on: true },
      { id: 'router', ar: 'الراوتر', on: !netish },
      { id: 'tv', ar: 'باقة القنوات', on: true }
    ];
    if (c.cust.st.svcFixed) list.forEach(function (x) { x.on = true; });
    return list;
  };

  Call.serviceAct = function (id, act) {
    var c = CALL;
    if (!c || c.ended) return { ok: false, msg: 'مفيش مكالمة شغالة' };
    var list = Call.services();
    var svc = list.filter(function (x) { return x.id === id; })[0];
    if (!svc) return { ok: false, msg: 'خدمة غير معروفة' };
    var st = c.cust.st;
    if (svc.key) {
      st.svcFixed = true;
      st.satisfaction = G.clamp(st.satisfaction + 6, 0, 100);
      bubble('sys', (act === 'restart' ? 'أعدت تشغيل ' : 'فعّلت ') + svc.ar + ' من السيستم.');
      pushCust('أهو رجع يشتغل، شكراً.', false);
      return { ok: true, msg: 'الخدمة رجعت تشتغل' };
    }
    st.satisfaction = G.clamp(st.satisfaction - 2, 0, 100);
    bubble('sys', 'لمست ' + svc.ar + ' — مفيش تغيير، الخدمة شغالة أصلاً.');
    pushCust('دي مش المشكلة عندي.', false);
    return { ok: false, msg: 'الخدمة دي شغالة أصلاً' };
  };

  Call.transfer = function () {
    if (!CALL || CALL.ended) return;
    C.Sound.hangup();
    CALL.cust.st.transferred = true;
    CALL.cust.st.satisfaction -= 6;
    pushCust('طيب، حوّلني بسرعة.', false);
    setTimeout(function () { Call.finish('transfer'); }, 900);
  };

  Call.take = function () {
    st();
    var co = G.company();
    var q = ensureQueue();
    if (q.length) q.shift();
    var cust = C.Brain.newCall(co, {});
    cust.st.satisfaction += (S.skills.empathy - 1) * 3;
    cust.st.patience = G.clamp(cust.st.patience * (1 + (S.skills.calm - 1) * 0.07), 40, 140);
    if (S.rank >= 3) cust.st.trust += 5;

    CALL = {
      cust: cust, t0: 0, timer: null, busy: false, ended: false, said: [],
      state: 'ringing', holdTimer: null, missTimer: null,
      data: { name: false, line: false, plan: false, nid: false }
    };

    G.show('scr-call');
    $('call-company').textContent = co.name;
    $('call-timer').textContent = '00:00';
    $('transcript').innerHTML = '';
    $('chips').innerHTML = '';
    $('say-input').value = '';
    $('cust-card').style.display = 'none';
    $('saybar').style.display = 'none';
    $('call-actions').style.display = 'flex';
    $('btn-answer').textContent = '☎️ رد';
    $('btn-hold').textContent = '⏸️ انتظار';
    $('btn-hold').disabled = false;
    $('phone-lcd').textContent = cust.landline;
    $('phone').className = 'phone shake';
    var sc = $('scr-call'); if (sc) sc.classList.add('ringing');
    $('desk-note').textContent = 'التليفون بيرن...';
    $('pc-led').className = 'pc-led ring';
    $('pc-idle').style.display = 'block';
    $('pc-form').style.display = 'none';
    $('d-name').value = ''; $('d-line').value = ''; $('d-plan').value = ''; $('d-nid').value = '';
    $('d-name').className = ''; $('d-line').className = ''; $('d-plan').className = ''; $('d-nid').className = '';
    updatePatience();
    C.Sound.startRing();

    CALL.missTimer = setTimeout(function () {
      if (CALL && CALL.state === 'ringing' && !CALL.ended) Call.missed();
    }, 22000);

    $('btn-answer').onclick = function () { Call.answer(); };
    $('btn-hold').onclick = function () { Call.hold(); };
    $('btn-send').onclick = function () { send(); };
    $('say-input').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } };
    $('btn-mic').onclick = function () { mic(); };
    $('btn-hangup').onclick = function () { Call.hangup(); };
    $('btn-save-data').onclick = function () { saveData(); };
    $('d-line').addEventListener('input', function () { C.Sound.click(); });
    if ($('btn-pc-call')) $('btn-pc-call').onclick = function () { C.Sound.click(); C.Desk.open('crm'); };
  };

  Call.answer = function () {
    if (!CALL || CALL.ended || CALL.state === 'live') return;
    C.Sound.stopRing();
    C.Sound.answer();
    var scr = $('scr-call'); if (scr) scr.classList.remove('ringing');
    clearTimeout(CALL.missTimer);
    if (CALL.holdTimer) { clearInterval(CALL.holdTimer); CALL.holdTimer = null; }
    $('phone').className = 'phone answered';
    $('desk-note').textContent = 'متصل';
    Call.renderLiveTools();
    $('saybar').style.display = 'flex';
    $('cust-card').style.display = 'flex';
    $('pc-led').className = 'pc-led on';
    $('pc-idle').style.display = 'none';
    $('pc-form').style.display = 'block';
    CALL.state = 'live';
    CALL.t0 = Date.now();

    var cust = CALL.cust, P = C.PERSONAS[cust.persona];
    $('cust-avatar').textContent = cust.name.charAt(0);
    $('cust-name').textContent = cust.name + (cust.gender === 'f' ? ' (عميلة)' : '');
    $('cust-tags').textContent = P.emoji + ' ' + P.ar + ' · ' + cust.plan;

    CALL.timer = setInterval(function () {
      if (!CALL || CALL.ended) return;
      var el = Math.floor((Date.now() - CALL.t0) / 1000);
      $('call-timer').textContent = G.mmss(el);
      if (el % 6 === 0) {
        CALL.cust.st.patience = Math.max(0, CALL.cust.st.patience - 0.8);
        updatePatience();
        if (CALL.cust.st.patience <= 0 && !CALL.busy) {
          pushCust('مفيش فايدة. أنا هقفل.', true);
          setTimeout(function () { Call.finish('hangup'); }, 1400);
        }
      }
    }, 1000);

    var open = C.Brain.openingParts(cust);
    setTimeout(function () {
      pushCust(open.greet, false, 'hotOpen', function () {
        setTimeout(function () { pushCust(open.problem, false, 'problem'); }, 220);
      });
    }, 350);
    Call.renderChips();
  };

  Call.hold = function () {
    if (!CALL || CALL.ended || CALL.state !== 'ringing') return;
    C.Sound.stopRing();
    CALL.state = 'hold';
    CALL.cust.st.patience = Math.max(0, CALL.cust.st.patience - 12);
    $('phone').className = 'phone';
    $('desk-note').textContent = 'العميل في الانتظار';
    $('btn-answer').textContent = '☎️ رد على الانتظار';
    $('btn-hold').textContent = '⏸️ في الانتظار';
    $('btn-hold').disabled = true;
    $('pc-led').className = 'pc-led ring';
    updatePatience();
    CALL.holdTimer = setInterval(function () {
      if (!CALL || CALL.ended) return;
      CALL.cust.st.patience = Math.max(0, CALL.cust.st.patience - 1.6);
      updatePatience();
      if (CALL.cust.st.patience <= 0) { Call.missed(true); }
    }, 1000);
  };

  Call.missed = function (fromHold) {
    if (!CALL || CALL.ended) return;
    CALL.ended = true;
    C.Sound.stopRing();
    C.Sound.hangup();
    if (CALL.timer) clearInterval(CALL.timer);
    if (CALL.holdTimer) clearInterval(CALL.holdTimer);
    clearTimeout(CALL.missTimer);
    var co = G.company();
    var rep = {
      empathy: 0, understanding: 0, solution: 0, professional: 40, csat: 0, qa: 0,
      aht: 0, target: co.targets.aht, resolved: false,
      strengths: [], errors: [fromHold ? 'سِبت العميل على الانتظار لحد ما قفل' : 'المكالمة رنّت وما ردّيتش'],
      turns: 0, persona: C.PERSONAS[CALL.cust.persona].ar, issue: CALL.cust.issue.ar, missed: true
    };
    var sh = S.shift;
    sh.calls++; sh.csatSum += 0; sh.qaSum += 0; sh.ahtSum += 0;
    S.job.calls++;
    S.rep = G.clamp(S.rep - 2, 0, 100);
    G.save();
    showReport(rep, 0, 0);
  };

  function saveData() {
    if (!CALL || CALL.state !== 'live') return;
    var cust = CALL.cust, ok = 0, changed = 0;
    var nameIn = ($('d-name').value || '').trim();
    var lineIn = ($('d-line').value || '').replace(/\D/g, '');
    var planIn = ($('d-plan').value || '').trim();

    function mark(el, good) {
      el.className = good ? 'ok' : 'no';
      setTimeout(function () { if (el.className === 'no') el.className = ''; }, 900);
    }

    if (!CALL.data.name && nameIn) {
      var good = C.norm(nameIn).indexOf(C.norm(cust.name)) !== -1 || C.norm(cust.name).indexOf(C.norm(nameIn)) !== -1;
      mark($('d-name'), good);
      if (good) { CALL.data.name = true; ok++; changed++; }
    }
    if (!CALL.data.line && lineIn) {
      var goodL = lineIn === cust.landline.replace(/\D/g, '');
      mark($('d-line'), goodL);
      if (goodL) { CALL.data.line = true; ok++; changed++; }
    }
    var nidIn = ($('d-nid').value || '').replace(/\D/g, '');
    if (!CALL.data.nid && nidIn) {
      var goodN = nidIn === cust.nid4;
      mark($('d-nid'), goodN);
      if (goodN) { CALL.data.nid = true; ok++; changed++; }
    }
    if (!CALL.data.plan && planIn) {
      var pn = C.norm(planIn), cn = C.norm(cust.plan);
      var goodP = pn.length >= 2 && (cn.indexOf(pn) !== -1 || pn.indexOf(cn) !== -1 || (cust.plan.match(/\d+/) && planIn.indexOf(cust.plan.match(/\d+/)[0]) !== -1));
      mark($('d-plan'), goodP);
      if (goodP) { CALL.data.plan = true; ok++; changed++; }
    }

    if (ok > 0) {
      C.Sound.success();
      CALL.cust.st.satisfaction += 3 * ok;
      CALL.cust.st.trust += 2 * ok;
      if (CALL.data.name && CALL.data.line && CALL.data.plan && CALL.data.nid) {
        CALL.cust.st.dataComplete = true;
        CALL.cust.st.satisfaction += 6;
        $('desk-note').textContent = 'البيانات مسجلة';
        pushCust(CALL.cust.lang === 'en' ? 'Great, that is the right record.' : 'تمام، ده نفس اللي في السيستم عندي.', false);
      } else {
        pushCust(CALL.cust.lang === 'en' ? 'Almost, one field is off.' : 'قربت، في خانة غلط. راجعها.', false);
      }
    } else {
      C.Sound.error();
      CALL.cust.st.patience -= 5;
      pushCust(CALL.cust.lang === 'en' ? 'That is not what I said.' : 'لأ، ده مش اللي قلتلك عليه.', false);
    }
    updatePatience();
  }

  function send() {
    var inp = $('say-input');
    var txt = (inp.value || '').trim();
    if (!txt) return;
    inp.value = '';
    Call.say(txt);
  }

  function mic() {
    if (!CALL || CALL.ended) return;
    if (!C.Voice.stt) { G.toast('الميكروفون مش مدعوم في المتصفح ده. اكتب ردك.'); return; }
    if (C.Voice.listening) { C.Voice.stopListening(); $('btn-mic').classList.remove('on'); return; }
    C.Voice.cancel(); // barge-in
    $('btn-mic').classList.add('on');
    C.Voice.listen(CALL.cust.lang, function (txt) {
      $('btn-mic').classList.remove('on');
      Call.say(txt);
    }, function () { $('btn-mic').classList.remove('on'); }, function (err) {
      $('btn-mic').classList.remove('on');
      G.toast(C.Voice.errorText(err));
    });
  }

  function updatePatience() {
    var p = CALL.cust.st.patience;
    var bar = $('call-patience');
    bar.style.width = G.clamp(p, 0, 100) + '%';
    if (p < 35) bar.classList.add('low'); else bar.classList.remove('low');
    var st = CALL.cust.st;
    var mood = '😐';
    if (st.satisfaction > 70) mood = '🙂';
    if (st.satisfaction > 85) mood = '😄';
    if (st.satisfaction < 40) mood = '😠';
    if (p < 30) mood = '😤';
    $('cust-mood').textContent = mood;
  }

  function bubble(who, text) {
    var t = $('transcript');
    var d = document.createElement('div');
    d.className = 'bub ' + who;
    d.innerHTML = '<span class="who">' + (who === 'cust' ? G.esc(CALL.cust.name) : who === 'sys' ? 'السيستم' : 'أنت') + '</span>' + G.esc(text);
    t.appendChild(d);
    t.scrollTop = t.scrollHeight;
    return d;
  }

  function pushCust(text, isEnd, lineKey, done) {
    var b = bubble('cust', text);
    CALL.said.push({ who: 'cust', text: text });
    var P = C.PERSONAS[CALL.cust.persona];
    if (S.settings.voice) {
      b.classList.add('speaking');
      var prof = CALL.cust.voice || { pitch: 1, rate: 1, vol: 1 };
      var pitch = prof.pitch + (P.pitch - 1) * 0.35;
      var rate = prof.rate * (P.rate || 1);
      C.Voice.speakLine(text, { lang: CALL.cust.lang, rate: rate, pitch: pitch, gender: CALL.cust.gender }, CALL.cust.persona, lineKey || '', function () {
        b.classList.remove('speaking');
        if (done) done();
      });
    } else if (done) {
      setTimeout(done, 400);
    }
    updatePatience();
  }

  Call.say = function (text, kind) {
    if (!CALL || CALL.ended) return;
    if (CALL.busy) {
      CALL.queue = CALL.queue || [];
      if (CALL.queue.length < 3) CALL.queue.push({ text: text, kind: kind });
      return;
    }
    CALL.busy = true;
    C.Voice.cancel();
    bubble('agent', text);
    CALL.said.push({ who: 'agent', text: text });
    var res = C.Brain.reply(CALL.cust, text, kind || '');
    var wait = 480 + Math.min(900, res.say.length * 12);
    setTimeout(function () {
      pushCust(res.say, res.end, res.key);
      CALL.busy = false;
      if (res.end) {
        setTimeout(function () { Call.finish('end'); }, 900);
        return;
      }
      if (CALL.queue && CALL.queue.length) {
        var nq = CALL.queue.shift();
        setTimeout(function () { Call.say(nq.text, nq.kind); }, 260);
      }
    }, wait);
    updatePatience();
  };

  Call.hangup = function () {
    if (!CALL || CALL.ended) return;
    C.Sound.stopRing(); C.Sound.hangup();
    C.Voice.cancel();
    var stt = CALL.cust.st;
    if (!stt.resolved) {
      stt.satisfaction -= 12;
      pushCust(CALL.cust.lang === 'en' ? 'You are hanging up on me? Unbelievable.' : 'بتقفل في وشي؟ حسبي الله.', true);
    }
    setTimeout(function () { Call.finish('agent'); }, 900);
  };

  /* ---------------- finish + report ---------------- */
  Call.finish = function (reason) {
    if (!CALL || CALL.ended) return;
    CALL.ended = true;
    if (CALL.timer) clearInterval(CALL.timer);
    if (CALL.holdTimer) clearInterval(CALL.holdTimer);
    clearTimeout(CALL.missTimer);
    C.Sound.stopRing();
    C.Voice.stopListening();
    C.Voice.cancel();
    var cust = CALL.cust;
    var aht = Math.round((Date.now() - CALL.t0) / 1000);
    var co = G.company();
    var rep = C.Brain.evaluate(cust, { aht: aht, ahtTarget: co.targets.aht });

    // earnings
    var perCall = S.job.salary / 26 / co.targets.calls;
    var earn = perCall;
    if (rep.resolved) earn += perCall * 0.8;
    if (rep.qa >= 85) earn += 25;
    if (rep.qa >= 70) earn += 10;
    if (rep.csat >= 90) earn += 15;
    if (!rep.resolved) earn = Math.max(0, earn * 0.55);
    earn = Math.round(earn);

    var ticket = rep.resolved ? ('TCK-' + String(Math.floor(100000 + Math.random() * 899999))) : '';
    rep.ticket = ticket;
    if (ticket) {
      S.tickets = S.tickets || [];
      S.tickets.unshift({ id: ticket, issue: cust.issue.ar, name: cust.name, t: Date.now() });
      if (S.tickets.length > 20) S.tickets.length = 20;
    }
    var xp = 18 + Math.round(rep.qa / 3) + (rep.resolved ? 25 : 0);
    S.xp += xp; S.money += earn;
    S.total.calls++; if (rep.resolved) S.total.resolved++;
    if (rep.qa > (S.total.best || 0)) S.total.best = rep.qa;
    S.total.earned += earn;
    S.rep = G.clamp(S.rep + (rep.qa >= 80 ? 2 : rep.qa >= 60 ? 0 : -2), 0, 100);

    PAD.history.push({ landline: cust.landline, name: cust.name, persona: cust.persona, issueId: cust.issueId, issue: cust.issue, plan: cust.plan, nid4: cust.nid4, gender: cust.gender, voice: cust.voice, vkind: cust.vkind, phone: cust.phone, problemLine: cust.problemLine, st: { patience: 100, trust: 45, satisfaction: 45, empathy: 0, rude: 0, escalations: 0, holds: 0, turns: 0, stage: 'open', langWarn: 0, pending: null, pendingType: null, verified: false, diagDone: false, diagAsked: 0, solutionOffered: false, solutionCorrect: false, resolved: false, recent: [] } });
    if (PAD.history.length > 6) PAD.history.shift();
    var sh = S.shift;
    sh.calls++; sh.resolved += rep.resolved ? 1 : 0;
    sh.csatSum += rep.csat; sh.qaSum += rep.qa; sh.ahtSum += aht; sh.earned += earn;
    S.job.calls++; if (rep.resolved) S.job.resolved++;
    S.job.csatSum += rep.csat; S.job.qaSum += rep.qa;

    S.history.unshift({
      t: Date.now(), company: co.name, issue: cust.issue.ar, issueId: cust.issueId, persona: C.PERSONAS[cust.persona].ar,
      qa: rep.qa, csat: rep.csat, aht: aht, resolved: rep.resolved, ticket: ticket,
      empathy: rep.empathy, understanding: rep.understanding, solution: rep.solution,
      professional: rep.professional, strengths: rep.strengths.slice(0, 6), errors: rep.errors.slice(0, 6)
    });
    if (S.history.length > 30) S.history.length = 30;
    G.save();
    stopTick();

    showReport(rep, earn, xp);
  };

  function showReport(rep, earn, xp) {
    G.show('scr-report');
    var badge = rep.qa >= 85 ? 'مكالمة ممتازة' : rep.qa >= 70 ? 'مكالمة مقبولة' : rep.qa >= 50 ? 'محتاجة تحسين' : 'مكالمة سيئة';
    var cls = rep.qa >= 85 ? 'good' : rep.qa >= 70 ? 'mid' : 'bad';
    var ahtOk = rep.aht <= rep.target;
    var html = '<div class="rep-top"><div class="rep-score">' + rep.qa + '<small>/100</small></div>' +
      '<div class="rep-badge ' + cls + '">' + badge + '</div>' +
      '<div class="sub" style="margin-top:8px">' + G.esc(rep.issue) + ' · ' + G.esc(rep.persona) + '</div>' +
      (rep.ticket ? '<div class="badge ok" style="margin-top:8px">تذكرة ' + G.esc(rep.ticket) + '</div>' : '') + '</div>' +
      '<div class="bars">' +
      G.bar('التعاطف', rep.empathy) +
      G.bar('فهم المشكلة', rep.understanding) +
      G.bar('الحل', rep.solution) +
      G.bar('الاحترافية', rep.professional) +
      G.bar('رضا العميل', rep.csat) +
      '</div>' +
      '<div class="earn">' +
      '<div class="cell"><b>' + G.fmt(earn) + '</b><span>ج.م مكسب</span></div>' +
      '<div class="cell"><b dir="ltr">+' + xp + '</b><span>خبرة</span></div>' +
      '<div class="cell"><b class="' + (ahtOk ? '' : '') + '">' + G.mmss(rep.aht) + '</b><span>مدة (هدف ' + G.mmss(rep.target) + ')</span></div>' +
      '</div>';

    if (rep.strengths.length) {
      html += '<div class="notes"><h4>نقاط القوة</h4><ul>' + rep.strengths.map(function (s) { return '<li>' + G.esc(s) + '</li>'; }).join('') + '</ul></div>';
    }
    if (rep.errors.length) {
      html += '<div class="notes"><h4>أخطاء</h4><ul>' + rep.errors.map(function (s) { return '<li>' + G.esc(s) + '</li>'; }).join('') + '</ul></div>';
    }

    var co = G.company();
    var done = S.shift.calls >= co.targets.calls;
    html += '<button class="btn primary big" id="rp-next">' + (done ? 'اقفل الشيفت واعرف النتيجة' : 'المكالمة الجاية') + '</button>' +
      '<button class="btn ghost" id="rp-qa" style="margin-top:8px">📋 مراجعة الجودة بالتفصيل</button>';
    $('report-body').innerHTML = html;
    $('rp-next').onclick = function () {
      if (done) Call.endShift(); else Call.office();
    };
    var qb = $('rp-qa');
    if (qb) qb.onclick = function () { if (C.QA) C.QA.open(0); };
  }

  /* ---------------- shift clock (game time, starts 09:00) ---------------- */
  function shiftClock(ms) {
    var total = 9 * 60 + Math.floor(Math.max(0, ms) / 60000);
    var h = Math.floor(total / 60) % 24, m = total % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  C.shiftClock = shiftClock;

  /* ---------------- clock out ---------------- */
  Call.clockOut = function () {
    st();
    var sh = S.shift || {};
    var co = G.company(), tgt = co.targets;
    var started = sh.startedAt || Date.now();
    var worked = Math.max(0, Math.round((Date.now() - started) / 1000));
    var clockIn = '09:00';
    var clockOut = shiftClock(worked * 1000);
    var late = false;
    var done = sh.calls >= tgt.calls;
    G.modal(
      '<h3>تسجيل خروج</h3>' +
      '<div class="dgrid">' +
      '<div class="drow"><span>وقت الحضور</span><b dir="ltr">' + clockIn + (late ? ' (متأخر)' : '') + '</b></div>' +
      '<div class="drow"><span>وقت الخروج</span><b dir="ltr">' + clockOut + '</b></div>' +
      '<div class="drow"><span>مدة الشغل</span><b dir="ltr">' + G.mmss(worked) + '</b></div>' +
      '<div class="drow"><span>المكالمات</span><b dir="ltr">' + sh.calls + ' / ' + tgt.calls + '</b></div>' +
      '<div class="drow"><span>الاستراحات</span><b>' + (sh.breakUsed ? 'استراحة واحدة' : 'ولا استراحة') + '</b></div>' +
      '</div>' +
      (done ? '' : '<p class="sub">انت لسه ما وصلتش لهدف المكالمات. لو خرجت دلوقتي الشيفت هيتحسب على اللي عملته.</p>') +
      '<button class="btn primary" id="co-yes" style="margin-top:10px">اقفل الشيفت وسجّل الخروج</button>' +
      '<button class="btn ghost" id="co-no">لسه هكمل</button>'
    );
    $('co-no').onclick = function () { G.closeModal(); };
    $('co-yes').onclick = function () { G.closeModal(); Call.endShift(); };
  };

  /* ---------------- end shift ---------------- */
  Call.endShift = function () {
    st();
    var co = G.company(), sh = S.shift, tgt = co.targets;
    var csat = sh.calls ? Math.round(sh.csatSum / sh.calls) : 0;
    var qa = sh.calls ? Math.round(sh.qaSum / sh.calls) : 0;
    var aht = sh.calls ? Math.round(sh.ahtSum / sh.calls) : 0;
    var resRate = sh.calls ? Math.round(sh.resolved / sh.calls * 100) : 0;

    var hits = 0, checks = [];
    checks.push({ k: 'مكالمات', v: sh.calls + '/' + tgt.calls, ok: sh.calls >= tgt.calls });
    checks.push({ k: 'رضا العملاء', v: csat + '% (هدف ' + tgt.csat + '%)', ok: csat >= tgt.csat });
    checks.push({ k: 'تقييم الجودة', v: qa + '% (هدف ' + tgt.qa + '%)', ok: qa >= tgt.qa });
    checks.push({ k: 'مدة المكالمة', v: G.mmss(aht) + ' (هدف ' + G.mmss(tgt.aht) + ')', ok: aht <= tgt.aht * 1.1 });
    checks.push({ k: 'نسبة الحل', v: resRate + '% (هدف ' + tgt.res + '%)', ok: resRate >= tgt.res });
    checks.push({ k: 'مكالمات فايتة', v: (sh.missed || 0) + ' (الحد 1)', ok: (sh.missed || 0) <= 1 });
    for (var i = 0; i < checks.length; i++) if (checks[i].ok) hits++;

    var pass = hits >= Math.max(4, checks.length - 1);
    var daily = Math.round(S.job.salary / 26);
    var pay = pass ? daily : Math.round(daily * (hits / 5));
    S.money += pay;
    S.job.shifts++;
    S.day++;

    var warnMsg = '';
    if (!pass) {
      S.job.warnings++;
      warnMsg = 'إنذار رسمي: ' + hits + '/5 أهداف. (عندك ' + S.job.warnings + ' إنذار)';
      S.rep = G.clamp(S.rep - 3, 0, 100);
    } else {
      S.rep = G.clamp(S.rep + 3, 0, 100);
      S.xp += co.xpPerShift;
    }

    // rank up
    var newRank = null;
    var nx = C.RANKS[G.clamp(S.rank + 1, 0, C.RANKS.length - 1)];
    if (S.rank < C.RANKS.length - 1 && S.xp >= nx.xp) {
      S.rank++;
      newRank = C.RANKS[S.rank];
      S.skillPts++;
      S.job.salary = Math.round(co.salary * newRank.mult);
    }

    var fired = S.job.warnings >= 3;
    try { if (C.Team) C.Team.advance(); } catch (e) {}
    var summary = {
      checks: checks, hits: hits, pass: pass, pay: pay, csat: csat, qa: qa, aht: aht,
      resRate: resRate, warnMsg: warnMsg, newRank: newRank, fired: fired, calls: sh.calls,
      startedAt: sh.startedAt || Date.now(), clockOutAt: Date.now(),
      worked: Math.max(0, Math.round((Date.now() - (sh.startedAt || Date.now())) / 1000)),
      breakUsed: !!sh.breakUsed, missed: sh.missed || 0, late: false
    };
    S.shift = null;
    S.clocked = false;
    G.save();
    C.Career.shiftSummary(summary);
  };

  /* ---------------- quick chips ---------------- */
  var SAY = {
    bill_high: { diag: 'ممكن نراجع تفاصيل الفاتورة والخدمات اللي اتحسبت؟', fix: 'هراجع الفاتورة وأرد المبلغ الزيادة.' },
    wrong_charge: { diag: 'تعرف الخدمة اللي بتتخصم وامتى اتخصمت أول مرة؟', fix: 'هالغي الخدمة وأرد المبالغ اللي اتخصمت.' },
    net_down: { diag: 'جربت تفصل الراوتر وتشغله تاني؟', fix: 'هفتح تذكرة وأبعتلك فني صيانة.' },
    slow_net: { diag: 'عندك كام جهاز موصول، وجربت تقيس السرعة على كابل؟', fix: 'هغير بروفايل السرعة وأفتح تذكرة لو محتاج.' },
    router: { diag: 'الراوتر بيسخن؟ وفي مكان فيه تهوية؟', fix: 'هنعملك استبدال للراوتر.' },
    roaming: { diag: 'انت في أي بلد، والتجوال مفعل في الإعدادات؟', fix: 'هفعل التجوال وأراجع الاستهلاك معاك.' },
    sim_swap: { diag: 'الرقم باسمك؟ ومعاك البطاقة أو مستند الملكية؟', fix: 'هحجزلك شريحة بديلة في الفرع.' },
    cancel: { diag: 'ممكن تقولي سبب الإلغاء ومدة العقد؟', fix: 'هعرض عليك عرض أحسن، ولو مش عايز هنفذ الإلغاء.' },
    bundle: { diag: 'اسم الخدمة إيه وامتى اتفعلت؟', fix: 'هالغي الباقة وأرد المبالغ.' },
    coverage: { diag: 'العنوان بالتفصيل؟ والمشكلة في كل الأجهزة؟', fix: 'هسجل شكوى تغطية وأتابعها معاك.' },
    port: { diag: 'ممكن رقم الطلب وحالته؟', fix: 'هتابع الطلب وأصعده للقسم المختص.' },
    double_bill: { diag: 'دفعت إزاي، ومعاك رقم العملية؟', fix: 'هرد المبلغ المكرر على الحساب.' },
    billing: { diag: 'ممكن نراجع العقد والبند الخاص بالإخطار؟', fix: 'هراجع العقد وأرد الفرق.' }
  };

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  Call.renderChips = function () {
    if (!CALL) return;
    var c = CALL.cust, issue = c.issue, mine = SAY[c.issueId] || SAY.bill_high;
    var acts = [
      { t: '👋 تحية', s: 'أهلاً بيك، معاك خدمة العملاء، أسمعك.' },
      { t: '🆔 تأكيد الهوية', s: 'ممكن أتأكد من رقم الموبايل والاسم؟' },
      { t: '❓ إيه المشكلة؟', s: 'ممكن تحكيلي المشكلة بالتفصيل؟' },
      { t: '💚 أعتذر وأتفهم', s: 'أنا آسف على اللي حصل، ومتفهم إحساسك تماماً.' },
      { t: '📋 هات البيانات', s: 'ممكن تديني بياناتك: الاسم والرقم والباقة؟' },
      { t: '✋ لحظة', s: 'لحظة من فضلك، هراجع الحساب.' },
      { t: '✅ أكد الحل', s: 'تمام، الحل ده هيتنفذ النهاردة ومتابع معاك لحد ما تتأكد.' },
      { t: '📢 مدير', s: 'هحولك للمدير حالاً.' }
    ];
    var otherIds = Object.keys(SAY).filter(function (k) { return k !== c.issueId; });
    shuffle(otherIds);
    var netIssue = ['net_down', 'slow_net', 'router', 'coverage'].indexOf(c.issueId) !== -1;
    var diagOpts = shuffle([
      { t: '🔍 ' + mine.diag, s: mine.diag, kind: 'diag' },
      { t: '🔍 ' + SAY[otherIds[0]].diag, s: SAY[otherIds[0]].diag, kind: 'offdiag' },
      { t: '🔍 ' + SAY[otherIds[1]].diag, s: SAY[otherIds[1]].diag, kind: 'offdiag' }
    ]);
    var fixOpts = shuffle([
      { t: '🛠️ ' + mine.fix, s: mine.fix, kind: 'fix' },
      { t: '🛠️ ' + SAY[otherIds[2]].fix, s: SAY[otherIds[2]].fix, kind: 'offfix' },
      { t: '🛠️ ' + SAY[otherIds[3]].fix, s: SAY[otherIds[3]].fix, kind: 'offfix' }
    ]);

    function row(list) {
      return '<div class="chiprow">' + list.map(function (o) {
        return '<button class="chip" data-kind="' + (o.kind || '') + '" data-say="' + G.esc(o.s) + '">' + G.esc(o.t) + '</button>';
      }).join('') + '</div>';
    }
    var techRow = netIssue
      ? [{ t: '💡 لمبة DSL شغالة؟', s: 'بصلي على لمبة DSL أو SYNC في الراوتر، منورة ثابت ولا بتقطع؟', kind: 'diag' },
         { t: '🔌 اختبار العزل', s: 'هعمل اختبار عزل: فك كل الأجهزة من خط التليفون وسيب الراوتر لوحده.', kind: 'diag' }]
      : [];
    var el = $('chips');
    el.innerHTML = row(acts) + row(diagOpts) + row(fixOpts) + (techRow.length ? row(techRow) : '');
    var btns = el.querySelectorAll('[data-say]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].onclick = (function (b) {
        return function () {
          if (!CALL || CALL.ended) return;
          C.Voice.cancel();
          Call.say(b.getAttribute('data-say'), b.getAttribute('data-kind'));
        };
      })(btns[i]);
    }
  };

  Call.take = Call.take;
})(window.CCT);
