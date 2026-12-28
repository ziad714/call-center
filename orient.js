/* CALL CENTER TYCOON — landscape first: manifest orientation, fullscreen + lock on first tap, rotate prompt fallback */
(function () {
  'use strict';
  var locked = false, tried = false, skipped = false, hint = null;

  function portrait() { return window.innerHeight > window.innerWidth; }

  function box() {
    if (hint && document.body.contains(hint)) return hint;
    hint = document.createElement('div');
    hint.id = 'rotate-hint';
    hint.innerHTML =
      '<div class="rot-in">' +
        '<div class="rot-ico"></div>' +
        '<div class="rot-t">لفّ الموبايل</div>' +
        '<div class="rot-s">اللعبة كلها بالعرض. لفّ الجهاز عشان تشوف الشاشة كاملة.</div>' +
        '<button class="rot-b" id="rot-skip">كمّل بالطول</button>' +
      '</div>';
    document.body.appendChild(hint);
    var b = hint.querySelector('#rot-skip');
    if (b) b.onclick = function (e) { e.stopPropagation(); skipped = true; hide(); };
    return hint;
  }

  function show() { if (skipped) return; box().classList.add('on'); }
  function hide() { if (hint) hint.classList.remove('on'); }
  function sync() { if (portrait() && !locked) show(); else hide(); }

  function tryLock() {
    if (tried) return; tried = true;
    var el = document.documentElement;
    var req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    function lockNow() {
      var so = window.screen && window.screen.orientation;
      if (so && so.lock) {
        so.lock('landscape').then(function () { locked = true; hide(); })
          .catch(function () { locked = false; sync(); });
      } else { sync(); }
    }
    try {
      var p = req ? req.call(el) : null;
      if (p && p.then) p.then(lockNow).catch(function () { sync(); });
      else lockNow();
    } catch (e) { sync(); }
  }

  document.addEventListener('pointerdown', tryLock, { once: true });
  document.addEventListener('click', tryLock, { once: true });

  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', function () { setTimeout(sync, 120); });
  if (window.screen && screen.orientation && screen.orientation.addEventListener) {
    screen.orientation.addEventListener('change', function () {
      if (String(screen.orientation.type || '').indexOf('landscape') === 0) { locked = true; hide(); }
      else sync();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();
  window.addEventListener('load', sync);
})();
