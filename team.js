/* CALL CENTER TYCOON — the floor: colleagues with their own numbers */
window.CCT = window.CCT || {};
(function (C) {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var G = new Proxy({}, {
    get: function (t, k) { var g = C.Game || {}; var v = g[k]; return (typeof v === 'function') ? v.bind(g) : v; }
  });
  function S() { return G.S || {}; }

  var T = C.Team = { sel: null };

  var NAMES = ['مينا', 'نادية', 'محمود', 'سارة', 'كريم', 'هبة', 'أحمد', 'ياسمين', 'مصطفى', 'دينا', 'عمرو', 'رنا'];
  var ROLES = ['خدمة عملاء', 'دعم فني', 'خدمة عملاء', 'مبيعات', 'خدمة عملاء'];
  var STATUS = ['في مكالمة', 'متاح', 'في استراحة', 'متاح'];

  function pick(arr, i) { return arr[i % arr.length]; }

  T.ensure = function () {
    var st = S();
    var co = G.company();
    if (!co) return null;
    if (st.team && st.team.companyId === co.id) return st.team;
    var seed = co.id.split('').reduce(function (a, ch) { return a + ch.charCodeAt(0); }, 0) + (st.name || '').length;
    var members = [];
    for (var i = 0; i < 5; i++) {
      var s2 = seed + i * 37;
      members.push({
        id: 'm' + i,
        name: pick(NAMES, s2 % NAMES.length),
        role: pick(ROLES, i),
        calls: 120 + (s2 % 260),
        csat: 62 + (s2 % 30),
        qa: 60 + ((s2 * 7) % 34),
        status: pick(STATUS, s2 % STATUS.length),
        rank: 1 + (s2 % 4)
      });
    }
    st.team = { companyId: co.id, members: members, shifts: 0 };
    G.save();
    return st.team;
  };

  // colleagues move every shift: more calls, and their numbers drift
  T.advance = function () {
    var team = T.ensure();
    if (!team) return;
    team.shifts = (team.shifts || 0) + 1;
    team.members.forEach(function (m, i) {
      m.calls += 3 + ((team.shifts * 7 + i * 3) % 7);
      var dq = ((team.shifts + i) % 5) - 2;
      var dc = ((team.shifts * 3 + i) % 5) - 2;
      m.qa = Math.max(52, Math.min(98, m.qa + dq));
      m.csat = Math.max(50, Math.min(99, m.csat + dc));
      m.status = pick(STATUS, team.shifts + i);
    });
    G.save();
  };

  function mine() {
    var st = S();
    var job = st.job || {};
    var calls = job.calls || 0;
    var csat = calls ? Math.round((job.csatSum || 0) / calls) : 0;
    var qa = calls ? Math.round((job.qaSum || 0) / calls) : 0;
    return { id: 'me', name: (st.name || 'انت') + ' (انت)', role: G.rank().ar, calls: calls, csat: csat, qa: qa, status: st.shift ? 'على الخط' : 'متاح', me: true };
  }

  function cls(v) { return v >= 80 ? 'good' : v >= 65 ? 'mid' : 'bad'; }

  T.open = function () { T.sel = null; G.show('scr-team'); T.render(); };

  T.render = function () {
    var team = T.ensure();
    var body = $('team-body');
    if (!team) { body.innerHTML = '<div class="dempty">مفيش شركة.</div>'; return; }
    var me = mine();
    var all = team.members.concat([me]).sort(function (a, b) { return b.qa - a.qa; });

    if (T.sel === null) {
      var pos = all.findIndex(function (x) { return x.me; }) + 1;
      var html = '<div class="qcard"><div class="q">فريقك في ' + G.esc(G.company().name) + '</div>' +
        '<div class="sub">' + all.length + ' موظف على الخط. ترتيبك بالفريق: <b>' + pos + '</b> من ' + all.length + ' حسب تقييم الجودة.</div></div>';
      html += '<div class="qcard">' + all.map(function (m, i) {
        return '<button class="qa-row' + (m.me ? ' me' : '') + '" data-m="' + i + '">' +
          '<div style="display:flex;align-items:center;gap:10px"><span class="av">' + G.esc(m.name.charAt(0)) + '</span>' +
          '<div><b>' + G.esc(m.name) + '</b><div class="sub">' + G.esc(m.role) + ' · ' + G.esc(m.status) + '</div></div></div>' +
          '<span class="badge ' + (m.qa >= 80 ? 'ok' : m.qa >= 65 ? 'warn' : 'bad') + '">' + m.qa + '</span></button>';
      }).join('') + '</div>';
      body.innerHTML = html;
      var rows = body.querySelectorAll('[data-m]');
      for (var i = 0; i < rows.length; i++) {
        rows[i].onclick = (function (n) { return function () { T.sel = n; T.render(); }; })(parseInt(rows[i].getAttribute('data-m'), 10));
      }
      return;
    }

    var m = all[T.sel];
    if (!m) { T.sel = null; T.render(); return; }
    var html2 = '<div class="qcard"><div style="display:flex;align-items:center;gap:12px">' +
      '<span class="av big">' + G.esc(m.name.charAt(0)) + '</span>' +
      '<div><div class="q" style="margin:0">' + G.esc(m.name) + '</div><div class="sub">' + G.esc(m.role) + ' · ' + G.esc(m.status) + '</div></div></div></div>';
    html2 += '<div class="dgrid">' +
      '<div class="drow"><span>مكالمات</span><b dir="ltr">' + G.fmt(m.calls) + '</b></div>' +
      '<div class="drow"><span>رضا العملاء</span><b class="' + cls(m.csat) + '" dir="ltr">' + m.csat + '%</b></div>' +
      '<div class="drow"><span>تقييم الجودة</span><b class="' + cls(m.qa) + '" dir="ltr">' + m.qa + '%</b></div>' +
      '</div>';
    if (m.me) {
      html2 += '<div class="qcard"><div class="q">ده انت</div><div class="sub">أرقامك بتتحدث من مكالماتك الفعلية. تقدر تتفوق عليهم في الترتيب.</div></div>';
    } else {
      var diff = m.qa - mine().qa;
      html2 += '<div class="qcard"><div class="q">مقارنة بيك</div><div class="sub">' +
        (diff > 0 ? 'جودته أعلى منك بـ ' + diff + ' نقطة.' : diff < 0 ? 'جودتك أعلى منه بـ ' + Math.abs(diff) + ' نقطة.' : 'انتوا الاتنين بنفس التقييم.') +
        '</div></div>';
    }
    html2 += '<button class="btn primary big" id="team-back">رجوع للفريق</button>';
    body.innerHTML = html2;
    $('team-back').onclick = function () { T.sel = null; T.render(); };
  };
})(window.CCT);
