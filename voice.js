/* CALL CENTER TYCOON — voice (browser only, no API) */
window.CCT = window.CCT || {};
(function (C) {
  'use strict';
  var V = C.Voice = {
    stt: false, tts: false, listening: false, rec: null,
    voices: [], arVoice: null, enVoice: null, warned: false
  };

  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  V.stt = !!SR;
  V.tts = ('speechSynthesis' in window) && typeof window.SpeechSynthesisUtterance === 'function';

  function loadVoices() {
    if (!V.tts) return;
    try { V.voices = window.speechSynthesis.getVoices() || []; } catch (e) { V.voices = []; }
    var ar = V.voices.filter(function (v) { return /^ar/i.test(v.lang); });
    var en = V.voices.filter(function (v) { return /^en/i.test(v.lang); });
    V.arVoice = ar[0] || null;
    V.enVoice = en[0] || null;
    // prefer an Egyptian or Google Arabic voice when present
    for (var i = 0; i < ar.length; i++) {
      if (/ar[-_]?EG/i.test(ar[i].lang) || /egypt|مصر/i.test(ar[i].name)) { V.arVoice = ar[i]; break; }
    }
    V.ready = true;
  }
  if (V.tts) {
    loadVoices();
    try { window.speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {}
    setTimeout(loadVoices, 600);
    setTimeout(loadVoices, 1800);
  }

  V.hasArabic = function () { return !!(V.arVoice); };

  V.cancel = function () {
    try { if (V._clip) { V._clip.pause(); V._clip = null; } } catch (e) {}
    if (V._seqCancel) { try { V._seqCancel(); } catch (e) {} V._seqCancel = null; }
    if (!V.tts) return;
    try { window.speechSynthesis.cancel(); } catch (e) {}
  };

  V.speak = function (text, opts, onEnd) {
    opts = opts || {};
    if (!V.tts || !text) { if (onEnd) setTimeout(onEnd, 200); return; }
    // inside a sequence: never cancel the sequence we are part of, or the rest of the line is lost
    if (!opts._seq) V.cancel();
    var u = new window.SpeechSynthesisUtterance(text);
    var lang = opts.lang === 'en' ? 'en' : 'ar';
    var v = lang === 'en' ? V.enVoice : V.arVoice;
    if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = lang === 'en' ? 'en-US' : 'ar-EG'; }
    u.rate = opts.rate || 1;
    u.pitch = opts.pitch || 1;
    u.volume = 1;
    var done = false;
    u.onend = function () { if (!done) { done = true; if (onEnd) onEnd(); } };
    u.onerror = function () { if (!done) { done = true; if (onEnd) onEnd(); } };
    try { window.speechSynthesis.speak(u); } catch (e) { if (onEnd) onEnd(); }
    // safety: some Android builds never fire onend
    setTimeout(function () { if (!done) { done = true; if (onEnd) onEnd(); } }, Math.min(20000, 2200 + text.length * 75));
  };

  // speak a longer line in natural chunks with small gaps, so it is not one flat block
  V.speakSeq = function (text, opts, onEnd) {
    opts = opts || {};
    if (!V.tts || !text) { if (onEnd) setTimeout(onEnd, 120); return; }
    V.cancel();
    var parts = String(text).split(/(?<=[.!؟\n])\s+|(?<=،)\s+/).filter(function (s) { return s.trim().length; });
    if (!parts.length) { if (onEnd) onEnd(); return; }
    var chunks = [], cur = '';
    for (var i = 0; i < parts.length; i++) {
      if ((cur + ' ' + parts[i]).trim().length > 90) { if (cur) chunks.push(cur.trim()); cur = parts[i]; }
      else cur = (cur ? cur + ' ' : '') + parts[i];
    }
    if (cur.trim()) chunks.push(cur.trim());
    var idx = 0, cancelled = false, finished = false;
    var myCancel = function () { cancelled = true; };
    V._seqCancel = myCancel;
    function clearSeq() { if (V._seqCancel === myCancel) V._seqCancel = null; }
    function finish() {
      if (finished) return; finished = true; clearSeq();
      if (onEnd) onEnd();
    }
    function next() {
      if (cancelled) return;
      if (idx >= chunks.length) { finish(); return; }
      var piece = chunks[idx++];
      var partOpts = {};
      for (var k in opts) if (Object.prototype.hasOwnProperty.call(opts, k)) partOpts[k] = opts[k];
      partOpts._seq = true;
      V.speak(piece, partOpts, function () {
        if (cancelled) return;
        setTimeout(next, 110 + Math.min(180, piece.length * 2));
      });
    }
    next();
  };

  var failedClips = {};
  V.speakLine = function (text, opts, persona, lineId, onEnd) {
    opts = opts || {};
    var map = (C.VOICE_MAP || {});
    var gender = opts.gender || '';
    var url = (persona && lineId && map[persona + '.' + lineId])
      || (gender && lineId && map[gender + '.' + lineId])
      || (lineId && map['*.' + lineId]);
    if (url && !failedClips[url]) {
      try {
        var a = new Audio(url);
        a.playbackRate = 1;
        var done = false;
        var finish = function (ok) {
          if (done) return; done = true;
          if (ok) { if (onEnd) onEnd(); }
          else { failedClips[url] = true; V.speakSeq(text, opts, onEnd); }
        };
        a.onended = function () { finish(true); };
        a.onerror = function () { finish(false); };
        V._clip = a;
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function () { finish(false); });
        setTimeout(function () { if (!done && (a.ended || a.error)) finish(false); }, 1500);
        return;
      } catch (e) { failedClips[url] = true; }
    }
    V.speakSeq(text, opts, onEnd);
  };

  V.stopListening = function () {
    V.listening = false;
    if (V.rec) { try { V.rec.stop(); } catch (e) {} try { V.rec.abort(); } catch (e) {} V.rec = null; }
  };

  V.listen = function (lang, onText, onEnd, onError) {
    if (!V.stt) { if (onError) onError('unsupported'); return false; }
    V.stopListening();
    var rec;
    try { rec = new SR(); } catch (e) { if (onError) onError('init'); return false; }
    rec.lang = lang === 'en' ? 'en-US' : 'ar-EG';
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    var got = false;
    rec.onresult = function (ev) {
      var txt = '';
      try { txt = ev.results[0][0].transcript || ''; } catch (e) {}
      if (txt) { got = true; if (onText) onText(txt); }
    };
    rec.onerror = function (ev) {
      V.listening = false;
      var err = (ev && ev.error) || 'error';
      if (onError) onError(err);
    };
    rec.onend = function () {
      V.listening = false;
      if (!got && onError) onError('nospeech');
      if (onEnd) onEnd();
    };
    V.rec = rec;
    try { rec.start(); V.listening = true; return true; }
    catch (e) { V.listening = false; if (onError) onError('start'); return false; }
  };

  V.errorText = function (code) {
    switch (code) {
      case 'unsupported': return 'المتصفح ده مش بيدعم الميكروفون. اكتب ردك وهنكمل عادي.';
      case 'not-allowed': return 'الميكروفون مقفول. افتح صلاحية الميكروفون من إعدادات المتصفح.';
      case 'no-speech':
      case 'nospeech': return 'مسعتش حاجة. دوس المايك تاني أو اكتب.';
      case 'network': return 'التعرف على الصوت محتاج نت. اكتب ردك.';
      case 'audio-capture': return 'مفيش ميكروفون متاح على الجهاز.';
      default: return 'الميكروفون مش شغال دلوقتي. اكتب ردك.';
    }
  };
})(window.CCT);
