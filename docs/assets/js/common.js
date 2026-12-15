/* Abadis Academy — shared helpers. No external scripts (works on Iran's national network). */
(function () {
  'use strict';
  var AA = {};
  AA.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  AA.api = function (path, opts) {
    opts = opts || {};
    var init = { method: opts.method || 'GET', credentials: 'same-origin', headers: {} };
    if (opts.json !== undefined) { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(opts.json); }
    if (opts.form) init.body = opts.form;
    return fetch(path, init).then(function (r) {
      return r.text().then(function (t) {
        var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) { d = null; }
        return { ok: r.ok, status: r.status, data: d || {} };
      });
    }).catch(function () { return { ok: false, status: 0, data: { error: 'ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید.' } }; });
  };
  var mePromise = null;
  AA.me = function (fresh) {
    if (!mePromise || fresh) mePromise = AA.api('/abadis-academy-preview/api/auth/me').then(function (r) { return r.ok ? r.data.user : null; });
    return mePromise;
  };
  AA.json = function (path) { return fetch(path, { credentials: 'same-origin' }).then(function (r) { return r.json(); }); };
  AA.here = function () { return location.pathname + location.search + location.hash; };
  AA.loginUrl = function (next) { return '/abadis-academy-preview/login/?next=' + encodeURIComponent(next || AA.here()); };
  AA.safeNext = function (n) { return (n && n.charAt(0) === '/' && n.charAt(1) !== '/' && n.indexOf('\\') < 0) ? n : '/abadis-academy-preview/'; };
  AA.param = function (k) { return new URLSearchParams(location.search).get(k); };
  AA.roleLabel = function (u) {
    var m = { admin: 'مدیر سامانه', hr: 'مدیر منابع انسانی', content: 'مسئول محتوا', employee: 'همکار آبادیس', applicant: 'متقاضی همکاری', peer: 'هم‌صنف' };
    return m[u.role] || u.role;
  };
  AA.notice = function (el, kind, msg) { el.className = 'notice ' + kind; el.textContent = msg; };
  AA.fmtSize = function (b) { return b > 1048576 ? (b / 1048576).toFixed(1) + ' مگابایت' : Math.max(1, Math.round(b / 1024)) + ' کیلوبایت'; };
  window.AA = AA;

  document.addEventListener('DOMContentLoaded', function () {
    var slot = document.getElementById('acct');
    if (!slot) return;
    AA.me().then(function (u) {
      if (u) { slot.textContent = 'حساب من'; slot.href = '/abadis-academy-preview/account/'; }
      else { slot.textContent = 'ورود'; slot.href = AA.loginUrl(); }
    });
  });
})();
