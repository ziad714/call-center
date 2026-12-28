/* CALL CENTER TYCOON — sound (synthesised, no files, starts after first tap) */
window.CCT = window.CCT || {};
(function (C) {
  'use strict';
  var S = C.Sound = { ctx: null, ringTimer: null, enabled: true };

  S.init = function () {
    if (!S.ctx) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) S.ctx = new AC();
      } catch (e) { S.ctx = null; }
    }
    if (S.ctx && S.ctx.state === 'suspended') { try { S.ctx.resume(); } catch (e) {} }
    return !!S.ctx;
  };

  function tone(freq, start, dur, type, vol) {
    if (!S.ctx || !S.enabled) return;
    var t0 = S.ctx.currentTime + (start || 0);
    var o = S.ctx.createOscillator();
    var g = S.ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol == null ? 0.14 : vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(S.ctx.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  S.tone = tone;

  S.click = function () {
    if (!S.init()) return;
    tone(1800, 0, 0.035, 'square', 0.05);
  };

  S.answer = function () {
    if (!S.init()) return;
    tone(520, 0, 0.09, 'triangle', 0.12);
    tone(760, 0.09, 0.12, 'triangle', 0.12);
  };

  S.hangup = function () {
    if (!S.init()) return;
    tone(420, 0, 0.08, 'triangle', 0.1);
    tone(300, 0.08, 0.12, 'triangle', 0.1);
  };

  S.success = function () {
    if (!S.init()) return;
    tone(660, 0, 0.1, 'sine', 0.12);
    tone(880, 0.1, 0.12, 'sine', 0.12);
    tone(1180, 0.22, 0.18, 'sine', 0.1);
  };

  S.error = function () {
    if (!S.init()) return;
    tone(220, 0, 0.14, 'sawtooth', 0.09);
    tone(170, 0.14, 0.18, 'sawtooth', 0.09);
  };

  S.ringOnce = function () {
    if (!S.init() || !S.enabled) return;
    // classic double-ring cadence
    for (var k = 0; k < 2; k++) {
      var base = k * 0.42;
      tone(440, base, 0.34, 'sine', 0.1);
      tone(480, base, 0.34, 'sine', 0.1);
    }
  };

  S.startRing = function () {
    S.stopRing();
    if (!S.init() || !S.enabled) return;
    S.ringOnce();
    S.ringTimer = setInterval(function () { S.ringOnce(); }, 2600);
  };

  S.stopRing = function () {
    if (S.ringTimer) { clearInterval(S.ringTimer); S.ringTimer = null; }
  };
})(window.CCT);
