/* CALL CENTER TYCOON — optional account sync (email + password) */
window.CCT = window.CCT || {};
(function (C) {
  'use strict';
  function GS() { return (C.Game && C.Game.S) || {}; }
  var A = C.Account = {
    session: null,
    email: '',
    busy: false,
    lastError: ''
  };

  function base() { return (C.CLOUD && C.CLOUD.url) || ''; }
  function key() { return (C.CLOUD && C.CLOUD.key) || ''; }
  function store() {
    try { return JSON.parse(localStorage.getItem('cct_account') || 'null'); } catch (e) { return null; }
  }
  function persist(s) {
    try {
      if (s) localStorage.setItem('cct_account', JSON.stringify(s));
      else localStorage.removeItem('cct_account');
    } catch (e) {}
  }

  A.restore = function () {
    var s = store();
    if (s && s.access_token) { A.session = s; A.email = s.email || ''; }
  };

  function decodeSub(token) {
    try {
      var p = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      var json = decodeURIComponent(atob(p).split('').map(function (c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(json).sub;
    } catch (e) { return ''; }
  }

  function authPost(path, body) {
    return fetch(base() + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': key() },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, status: r.status, body: j }; });
    });
  }

  A.signUp = function (email, password) {
    A.busy = true; A.lastError = '';
    return authPost('/auth/v1/signup', { email: email, password: password }).then(function (res) {
      A.busy = false;
      if (!res.ok) {
        A.lastError = (res.body && (res.body.msg || res.body.message)) || 'مش عارف أعمل الحساب';
        return { ok: false, needConfirm: false, msg: A.lastError };
      }
      if (res.body && res.body.access_token) {
        A.session = res.body; A.session.email = email; A.email = email; persist(A.session);
        return { ok: true };
      }
      return { ok: false, needConfirm: true, msg: 'بعتنالك رسالة تأكيد على الإيميل. افتحها وبعدها ادخل.' };
    }).catch(function () { A.busy = false; return { ok: false, msg: 'مفيش اتصال بالنت' }; });
  };

  A.signIn = function (email, password) {
    A.busy = true; A.lastError = '';
    return authPost('/auth/v1/token?grant_type=password', { email: email, password: password }).then(function (res) {
      A.busy = false;
      if (!res.ok) {
        A.lastError = (res.body && (res.body.error_description || res.body.msg)) || 'الإيميل أو الباسورد غلط';
        return { ok: false, msg: 'الإيميل أو الباسورد مش مظبوطين' };
      }
      A.session = res.body; A.session.email = email; A.email = email; persist(A.session);
      return { ok: true };
    }).catch(function () { A.busy = false; return { ok: false, msg: 'مفيش اتصال بالنت' }; });
  };

  A.signOut = function () {
    A.session = null; A.email = ''; persist(null);
  };

  A.push = function () {
    if (!A.session) return Promise.resolve(false);
    var uid = decodeSub(A.session.access_token);
    if (!uid) return Promise.resolve(false);
    return fetch(base() + '/rest/v1/cct_saves', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': key(),
        'Authorization': 'Bearer ' + A.session.access_token,
        'Prefer': 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify([{ user_id: uid, data: GS(), updated_at: new Date().toISOString() }])
    }).then(function (r) { return r.ok; }).catch(function () { return false; });
  };

  A.pull = function () {
    if (!A.session) return Promise.resolve(null);
    var uid = decodeSub(A.session.access_token);
    if (!uid) return Promise.resolve(null);
    return fetch(base() + '/rest/v1/cct_saves?select=data&user_id=eq.' + uid, {
      headers: { 'apikey': key(), 'Authorization': 'Bearer ' + A.session.access_token }
    }).then(function (r) { return r.json(); }).then(function (rows) {
      if (rows && rows.length && rows[0].data && rows[0].data.name) return rows[0].data;
      return null;
    }).catch(function () { return null; });
  };

  A.autoPush = function () {
    if (!A.session) return;
    clearTimeout(A._t);
    A._t = setTimeout(function () { A.push(); }, 1500);
  };
})(window.CCT);
