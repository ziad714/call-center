/* CALL CENTER TYCOON — landscape first.
   - installed app: manifest says landscape + fullscreen
   - real Chrome/Android: fullscreen + orientation lock on the first gesture
   - in-app webview: no fullscreen API, so send him to Chrome instead of pretending
   - otherwise: rotate prompt, and only after the lock really failed */
(function () {
  'use strict';
  var locked = false, attempted = false, skipped = false, hint = null, opener = null, failWhy = '';

  function portrait() { return window.innerHeight > window.innerWidth; }
  var UA = navigator.userAgent || '';
  var el = document.documentElement;
  var fsReq = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
  var orientApi = !!(window.screen && screen.orientation && screen.orientation.lock);

  function inAppWebview() {
    var u = UA;
    if (/; wv\)/.test(u)) return true;                                  // Android WebView
    if (/FBAN|FBAV|FB_IAB|Instagram|Line\/|Twitter|MicroMessenger|Snapchat|TikTok|musical_ly/i.test(u)) return true;
    if (/Android/.test(u) && !/Chrome\/\d+/.test(u) && !/Firefox/.test(u)) return true; // Android without a real Chrome build
    if (/iPhone|iPad|iPod/.test(u) && !/Safari\//.test(u)) return true;  // iOS WKWebView inside an app
    return false;
  }
  var inApp = inAppWebview();

  /* ---------- open-in-Chrome panel (webview case) ---------- */
  function openBox() {
    if (opener && document.body.contains(opener)) return opener;
    var url = location.href.split('#')[0];
    opener = document.createElement('div');
    opener.id = 'open-in-chrome';
    opener.innerHTML =
      '<div class="rot-in">' +
        '<div class="rot-ico"></div>' +
        '<div class="rot-t">افتح اللعبة في كروم</div>' +
        '<div class="rot-s">انت فاتح اللعبة من جوه تطبيق، والمتصفح اللي جواه مش بيسمح للعبة إنها تلفّ الشاشة. افتحها في كروم نفسه وهتشتغل بالعرض لوحدها.</div>' +
        '<a class="rot-b go" id="oc-go" href="intent://' + url.replace(/^https?:\/\//, '') +
          '#Intent;scheme=https;package=com.android.chrome;end">افتح في كروم</a>' +
        '<div class="oc-link" id="oc-link" dir="ltr">' + url + '</div>' +
        '<button class="rot-b" id="oc-copy">انسخ اللينك</button>' +
        '<button class="rot-b" id="oc-skip">كمّل هنا بالطول</button>' +
      '</div>';
    document.body.appendChild(opener);
    var cp = opener.querySelector('#oc-copy');
    if (cp) cp.onclick = function (e) {
      e.stopPropagation();
      try {
        navigator.clipboard.writeText(url).then(function () { cp.textContent = 'اتنسخ ✓'; },
          function () { cp.textContent = 'علّم على اللينك وانسخه'; });
      } catch (err) { cp.textContent = 'علّم على اللينك وانسخه'; }
    };
    var sk = opener.querySelector('#oc-skip');
    if (sk) sk.onclick = function (e) { e.stopPropagation(); skipped = true; hideOpen(); };
    return opener;
  }
  function showOpen() { if (!skipped) openBox().classList.add('on'); }
  function hideOpen() { if (opener) opener.classList.remove('on'); }

  /* ---------- rotate prompt (real browser, lock failed) ---------- */
  function box() {
    if (hint && document.body.contains(hint)) return hint;
    hint = document.createElement('div');
    hint.id = 'rotate-hint';
    hint.innerHTML =
      '<div class="rot-in">' +
        '<div class="rot-ico"></div>' +
        '<div class="rot-t">لفّ الموبايل</div>' +
        '<div class="rot-s">اللعبة معمولة بالعرض. دوس الزرار تحت وده هيلفّ الشاشة لوحده، أو لفّ الجهاز بإيدك.</div>' +
        '<button class="rot-b go" id="rot-try">لفّ الشاشة دلوقتي</button>' +
        '<div class="rot-why" id="rot-why"></div>' +
        '<button class="rot-b" id="rot-skip">كمّل بالطول</button>' +
      '</div>';
    document.body.appendChild(hint);
    var b = hint.querySelector('#rot-skip');
    if (b) b.onclick = function (e) { e.stopPropagation(); skipped = true; hide(); };
    var t = hint.querySelector('#rot-try');
    if (t) t.onclick = function (e) { e.stopPropagation(); explicitTry(); };
    return hint;
  }
  function show() { if (skipped) return; box().classList.add('on'); }
  function hide() { if (hint) hint.classList.remove('on'); }

  var syncTimer = null;
  function sync() {
    if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
    syncTimer = setTimeout(syncNow, 550);
  }
  function syncNow() {
    if (skipped || locked) { hide(); hideOpen(); return; }
    if (inApp) { if (portrait() && !locked) { showOpen(); hide(); } else { hideOpen(); hide(); } return; }
    if (portrait() && attempted && !locked) show(); else hide();
    if (!(portrait() && attempted && !locked)) hideOpen();
  }

  function lockNow() {
    if (!orientApi) return false;
    try {
      var p = screen.orientation.lock('landscape');
      if (p && p.then) {
        p.then(function () { locked = true; hide(); hideOpen(); }).catch(function () { locked = false; sync(); });
        return true;
      }
      return true;
    } catch (e) { return false; }
  }

  function requestFs() {
    if (!fsReq) return null;
    try { return fsReq.call(el); } catch (e) { return null; }
  }

  function silentTry() {
    var p = requestFs();
    if (p && p.then) p.then(function () { lockNow(); }).catch(function () {});
    else lockNow();
  }

  var WHY_AR = {
    'no-fs-api': 'المتصفح ده مش بيسمح بالعرض الكامل.',
    'fs-rejected': 'المتصفح رفض طلب العرض الكامل.',
    'no-lock-api': 'المتصفح مش بيدعم تثبيت اتجاه الشاشة.',
    'lock-rejected': 'العرض الكامل اشتغل، بس المتصفح رفض تثبيت العرض.',
    'lock-threw': 'تثبيت العرض رما خطأ.'
  };

  function markFail(why, err) {
    failWhy = why + (err && err.message ? (': ' + String(err.message).slice(0, 60)) : '');
    var w = document.getElementById('rot-why');
    if (w) w.textContent = WHY_AR[why] || 'اللف مش متاح في المتصفح ده.';
    try { console.warn('[landscape] ' + failWhy); } catch (e) {}
  }

  // the explicit path: both calls run inside the real click handler
  function explicitTry() {
    attempted = true;
    var root = document.documentElement;
    var req = root.requestFullscreen || root.webkitRequestFullscreen;
    if (!req) { markFail('no-fs-api'); sync(); return; }
    var doLock = function () {
      var so = window.screen && window.screen.orientation;
      if (!so || !so.lock) { markFail('no-lock-api'); sync(); return; }
      try {
        var lp = so.lock('landscape');
        if (lp && lp.then) {
          lp.then(function () { locked = true; hide(); hideOpen(); })
            .catch(function (err) { markFail('lock-rejected', err); locked = false; sync(); });
        } else { markFail('lock-threw'); sync(); }
      } catch (err) { markFail('lock-threw', err); sync(); }
    };
    try {
      var p = req.call(root);
      if (p && p.then) p.then(doLock).catch(function (err) { markFail('fs-rejected', err); sync(); });
      else doLock();
    } catch (err) { markFail('fs-rejected', err); sync(); }
  }

  function attempt(e) {
    if (attempted || locked) return;
    if (e && e.isTrusted === false) return;
    if (inApp && !fsReq) { attempted = true; sync(); return; }
    attempted = true;
    var p = requestFs();
    if (p && p.then) {
      p.then(function () { if (!lockNow()) { locked = false; sync(); } }).catch(function () { locked = false; sync(); });
    } else {
      if (!lockNow()) { locked = false; sync(); }
    }
  }

  if (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches) locked = true;

  ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'click'].forEach(function (ev) {
    document.addEventListener(ev, attempt, { passive: true });
  });

  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', function () { setTimeout(sync, 120); });
  if (orientApi && screen.orientation.addEventListener) {
    screen.orientation.addEventListener('change', function () {
      if (String(screen.orientation.type || '').indexOf('landscape') === 0) { locked = true; hide(); hideOpen(); }
      else sync();
    });
  }

  function boot() {
    silentTry();
    if (inApp) {
      // inside an app webview: give it one silent shot, then tell him to use Chrome
      setTimeout(function () { if (!locked && !skipped) showOpen(); }, 700);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { setTimeout(silentTry, 300); });

  // exposed for QA only: what the detector saw on this device
  window.__cctOrient = function () {
    return {
      inApp: inApp, hasFullscreen: !!fsReq, hasOrientLock: orientApi,
      ua: UA, displayMode: (window.matchMedia && matchMedia('(display-mode: fullscreen)').matches) ? 'fullscreen' : 'browser',
      portrait: portrait(), attempted: attempted, locked: locked, failWhy: failWhy
    };
  };
})();
