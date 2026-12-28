/* CALL CENTER TYCOON — landscape first: manifest, fullscreen + orientation lock at the earliest allowed moment, prompt only when the lock really failed */
(function () {
  'use strict';
  var locked = false, attempted = false, skipped = false, hint = null, pending = false;

  function portrait() { return window.innerHeight > window.innerWidth; }

  function box() {
    if (hint && document.body.contains(hint)) return hint;
    hint = document.createElement('div');
    hint.id = 'rotate-hint';
    hint.innerHTML =
      '<div class="rot-in">' +
        '<div class="rot-ico"></div>' +
        '<div class="rot-t">لفّ الموبايل</div>' +
        '<div class="rot-s">المتصفح ده مش بيسمح للعبة تلفّ الشاشة لوحدها. لفّ الجهاز عشان تشوف الشاشة كاملة.</div>' +
        '<button class="rot-b" id="rot-skip">كمّل بالطول</button>' +
      '</div>';
    document.body.appendChild(hint);
    var b = hint.querySelector('#rot-skip');
    if (b) b.onclick = function (e) { e.stopPropagation(); skipped = true; hide(); };
    return hint;
  }
  function show() { if (skipped) return; box().classList.add('on'); }
  function hide() { if (hint) hint.classList.remove('on'); }
  function sync() { if (portrait() && attempted && !locked) show(); else hide(); }

  function lockNow() {
    var so = window.screen && window.screen.orientation;
    if (!so || !so.lock) { return false; }
    try {
      var p = so.lock('landscape');
      if (p && p.then) {
        p.then(function () { locked = true; hide(); }).catch(function () { locked = false; sync(); });
        return true;
      }
      return true;
    } catch (e) { return false; }
  }

  function requestFs() {
    var el = document.documentElement;
    var req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    if (!req) return null;
    try { return req.call(el); } catch (e) { return null; }
  }

  // silent attempt (no gesture): some browsers honour it, most reject it. Never counts as "tried".
  function silentTry() {
    var p = requestFs();
    if (p && p.then) p.then(function () { lockNow(); }).catch(function () {});
    else lockNow();
  }

  // real attempt, on the earliest gesture the browser gives us
  function attempt(e) {
    if (attempted || locked) return;
    if (e && e.isTrusted === false) return;
    attempted = true;
    var p = requestFs();
    if (p && p.then) {
      p.then(function () {
        if (!lockNow()) { locked = false; sync(); }
      }).catch(function () { locked = false; sync(); });
    } else {
      if (!lockNow()) { locked = false; sync(); }
    }
  }

  // an installed app (manifest display:fullscreen + orientation:landscape) is already sideways
  if (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches) { locked = true; }

  var gestures = ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'click'];
  gestures.forEach(function (ev) {
    document.addEventListener(ev, attempt, { passive: true });
  });

  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', function () { setTimeout(sync, 120); });
  if (window.screen && screen.orientation && screen.orientation.addEventListener) {
    screen.orientation.addEventListener('change', function () {
      if (String(screen.orientation.type || '').indexOf('landscape') === 0) { locked = true; hide(); }
      else sync();
    });
  }
  function boot() {
    if (window.matchMedia && window.matchMedia('(orientation: landscape)').matches) { hide(); }
    silentTry();
    setTimeout(function () { if (!locked && !attempted && portrait()) { /* wait for a gesture */ } }, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', function () { setTimeout(silentTry, 300); });
})();
