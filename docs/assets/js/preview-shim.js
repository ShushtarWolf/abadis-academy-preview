/* Abadis Academy — PREVIEW shim. Simulates login, roles, hiring and PDF gating in the browser (localStorage).
   Nothing is sent to any server. Demo data only. */
(function () {
  'use strict';
  var BASE = window.AA_BASE || '';
  var KEY = 'aa_preview_v1';
  var RN = { employee: 'کارمند', applicant: 'متقاضی', peer: 'همکار تأییدشده', 'peer-pending': 'همکار در انتظار تأیید', hr: 'مدیر منابع انسانی', admin: 'مدیر سامانه' };

  var DEMO = {
    employee: { id: 'u-staff', username: 'demo-staff', role: 'employee', displayName: 'همکار فروش (نمونه)', positionIds: ['sales-expert'], peerStatus: 'none' },
    applicant: { id: 'u-app', username: 'demo-applicant', role: 'applicant', displayName: 'متقاضی (نمونه)', positionIds: [], peerStatus: 'none' },
    peer: { id: 'u-peer', username: 'demo-peer', role: 'peer', displayName: 'هم‌صنف تأییدشده (نمونه)', positionIds: [], peerStatus: 'approved' },
    'peer-pending': { id: 'u-peer2', username: 'demo-peer-pending', role: 'peer', displayName: 'هم‌صنف در انتظار تأیید (نمونه)', positionIds: [], peerStatus: 'pending' },
    hr: { id: 'u-hr', username: 'demo-hr', role: 'hr', displayName: 'مدیر منابع انسانی (نمونه)', positionIds: [], peerStatus: 'none' },
    admin: { id: 'u-admin', username: 'demo-admin', role: 'admin', displayName: 'مدیر سامانه (نمونه)', positionIds: [], peerStatus: 'none' }
  };
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function st() {
    var s = load();
    if (!s.users) { s.users = {}; Object.keys(DEMO).forEach(function (k) { s.users[DEMO[k].id] = JSON.parse(JSON.stringify(DEMO[k])); }); }
    if (!s.apps) s.apps = {};
    if (!s.resumes) s.resumes = {};
    return s;
  }
  function me() { var s = st(); return s.session && s.users[s.session] ? s.users[s.session] : null; }
  function strip(p) { return BASE && p.indexOf(BASE) === 0 ? p.slice(BASE.length) : p; }
  function res(ok, status, data) { return Promise.resolve({ ok: ok, status: status, data: data || {} }); }
  function err(status, msg) { return res(false, status, { error: msg }); }
  function getJson(p) { return fetch(BASE + p).then(function (r) { return r.json(); }); }

  var STEPS = ['intro', 'mbti', 'position', 'form', 'resume', 'interview', 'review', 'done'];
  function appView(a) {
    return { id: a.id, status: a.status, step: a.step, positionId: a.positionId || null, consent: !!a.consent, form: a.form || {}, mbti: a.mbti || null, interview: a.interview || null, resume: a.resume || null, submittedAt: a.submittedAt || null };
  }
  function myApp(s, u, create) {
    var a = s.apps[u.id];
    if (!a && create) { a = s.apps[u.id] = { id: 'app-' + u.id, userId: u.id, status: 'draft', step: 'intro', form: {}, resume: null }; save(s); }
    return a;
  }

  var routes = {
    'GET /api/auth/me': function () { return res(true, 200, { user: me() }); },
    'POST /api/auth/logout': function () { var s = st(); delete s.session; save(s); return res(true, 200, { ok: true }); },
    'POST /api/auth/password': function () { return res(true, 200, { ok: true }); },
    'POST /api/auth/register': function (o) {
      var b = o.json, s = st();
      if (!b.username || b.username.length < 3 || !b.password || b.password.length < 8 || !b.displayName) return err(400, 'لطفاً همهٔ موارد را درست وارد کنید. نام کاربری حداقل ۳ و رمز عبور حداقل ۸ کاراکتر.');
      var id = 'u-' + Date.now();
      s.users[id] = { id: id, username: b.username, role: b.kind === 'peer' ? 'peer' : 'applicant', displayName: b.displayName, positionIds: [], peerStatus: b.kind === 'peer' ? 'pending' : 'none' };
      s.session = id; save(s);
      return res(true, 201, { user: s.users[id] });
    },
    'GET /api/guides': function () {
      var u = me(); if (!u) return err(401, 'احراز هویت لازم است.');
      return getJson('/data/jobs.json').then(function (d) {
        var all = d.jobs.filter(function (j) { return ['sales-expert', 'qc-operator', 'finance-expert'].indexOf(j.id) >= 0; });
        var list = (u.role === 'admin' || u.role === 'hr' || u.role === 'content') ? all : (u.role === 'employee' ? all.filter(function (j) { return (u.positionIds || []).indexOf(j.id) >= 0; }) : []);
        return { ok: true, status: 200, data: { guides: list.map(function (j) { return { id: j.id, title: j.title, unitId: j.unitId, placeholder: !!j.placeholder }; }) } };
      });
    },
    'GET /api/guides/:id': function (o) {
      var u = me(); if (!u) return err(401, 'احراز هویت لازم است.');
      var id = o.params.id;
      var ok = u.role === 'admin' || u.role === 'hr' || u.role === 'content' || (u.role === 'employee' && (u.positionIds || []).indexOf(id) >= 0);
      if (!ok) return err(403, 'این راهنما به نقش شما اختصاص داده نشده است. با منابع انسانی هماهنگ کنید.');
      return Promise.all([getJson('/data/guides/' + encodeURIComponent(id) + '.json'), getJson('/data/jobs.json')]).then(function (r) {
        var j = r[1].jobs.filter(function (x) { return x.id === id; })[0] || { id: id };
        return { ok: true, status: 200, data: { job: { id: j.id, title: j.title, unitId: j.unitId }, guide: r[0] } };
      }).catch(function () { return { ok: false, status: 404, data: { error: 'راهنما پیدا نشد.' } }; });
    },
    'GET /api/apply': function () { var u = me(); if (!u || u.role !== 'applicant') return err(403, 'این بخش برای حساب متقاضی همکاری است.'); return res(true, 200, { application: appView(myApp(st(), u, true)) }); },
    'PUT /api/apply': function (o) {
      var u = me(); if (!u || u.role !== 'applicant') return err(403, 'این بخش برای حساب متقاضی همکاری است.');
      var s = st(), a = myApp(s, u, true), b = o.json || {};
      if (a.status !== 'draft') return err(409, 'درخواست شما ثبت نهایی شده و قابل ویرایش نیست.');
      var chk = b.positionId ? getJson('/data/jobs.json').then(function (d) { var j = d.jobs.filter(function (x) { return x.id === b.positionId; })[0]; return j && j.open; }) : Promise.resolve(true);
      return chk.then(function (okJob) {
        if (!okJob) return { ok: false, status: 400, data: { error: 'این فرصت شغلی فعال نیست.' } };
        if (b.step && STEPS.indexOf(b.step) >= 0) a.step = b.step;
        if (b.positionId !== undefined) a.positionId = b.positionId;
        if (b.consent === true) a.consent = true;
        if (b.form) { a.form = a.form || {}; Object.keys(b.form).forEach(function (k) { a.form[k] = b.form[k]; }); }
        save(s); return { ok: true, status: 200, data: { application: appView(a) } };
      });
    },
    'POST /api/apply/mbti': function () { var u = me(), s = st(), a = myApp(s, u, true); a.mbti = { stub: true }; a.step = 'position'; save(s); return res(true, 200, { application: appView(a) }); },
    'POST /api/apply/interview': function () { var u = me(), s = st(), a = myApp(s, u, true); a.interview = { stub: true }; a.step = 'review'; save(s); return res(true, 200, { application: appView(a) }); },
    'POST /api/apply/resume': function (o) {
      var u = me(), s = st(), a = myApp(s, u, true);
      var f = o.form && o.form.get && o.form.get('file');
      if (!f || typeof f === 'string') return err(400, 'فایلی انتخاب نشده است.');
      var okType = /pdf$|msword$|wordprocessingml\.document$/.test(f.type || '');
      if (!okType) return err(400, 'فقط فایل PDF یا Word (doc/docx) پذیرفته می‌شود.');
      if (f.size > 5 * 1024 * 1024) return err(413, 'حجم فایل باید کمتر از ۵ مگابایت باشد.');
      a.resume = { name: f.name, type: f.type, size: f.size };
      delete s.resumes[u.id];
      var done = function () { save(s); return { ok: true, status: 200, data: { application: appView(a) } }; };
      if (f.size > 1.5 * 1024 * 1024) return Promise.resolve(done());
      return new Promise(function (resolve) {
        var fr = new FileReader();
        fr.onload = function () { s.resumes[u.id] = fr.result; resolve(done()); };
        fr.onerror = function () { resolve(done()); };
        fr.readAsDataURL(f);
      });
    },
    'DELETE /api/apply/resume': function () { var u = me(), s = st(), a = myApp(s, u, true); a.resume = null; delete s.resumes[u.id]; save(s); return res(true, 200, { application: appView(a) }); },
    'POST /api/apply/submit': function () {
      var u = me(), s = st(), a = myApp(s, u, true), f = a.form || {}, miss = [];
      if (a.status !== 'draft') return err(409, 'درخواست قبلاً ثبت شده است.');
      if (!a.consent) miss.push('تأیید نحوهٔ استفاده از اطلاعات');
      if (!a.positionId) miss.push('موقعیت شغلی');
      if (!f.fullName) miss.push('نام و نام خانوادگی');
      if (!f.phone) miss.push('شمارهٔ تماس');
      if (!a.resume) miss.push('رزومه');
      if (miss.length) return err(400, 'این موارد هنوز کامل نشده است: ' + miss.join('، '));
      a.status = 'submitted'; a.step = 'done'; a.submittedAt = new Date().toISOString(); save(s);
      return res(true, 200, { application: appView(a) });
    },
    'GET /api/admin/users': function () {
      var u = me(); if (!u || u.role !== 'admin') return err(403, 'دسترسی مجاز نیست.');
      var s = st(); return res(true, 200, { users: Object.keys(s.users).map(function (k) { var x = s.users[k]; x.disabled = !!x.disabled; return x; }) });
    },
    'POST /api/admin/users': function (o) {
      var u = me(); if (!u || u.role !== 'admin') return err(403, 'دسترسی مجاز نیست.');
      var b = o.json, s = st(); var id = 'u-' + Date.now();
      s.users[id] = { id: id, username: b.username, role: b.role, displayName: b.displayName || b.username, positionIds: b.positionIds || [], peerStatus: 'none' }; save(s);
      return res(true, 201, { user: s.users[id] });
    },
    'PATCH /api/admin/users/:id': function (o) {
      var u = me(); if (!u || u.role !== 'admin') return err(403, 'دسترسی مجاز نیست.');
      var s = st(), x = s.users[o.params.id]; if (!x) return err(404, 'کاربر پیدا نشد.');
      var b = o.json; if (b.peerStatus) x.peerStatus = b.peerStatus; if (b.disabled !== undefined) x.disabled = b.disabled; save(s);
      return res(true, 200, { user: x });
    },
    'GET /api/admin/applications': function () {
      var u = me(); if (!u || (u.role !== 'admin' && u.role !== 'hr')) return err(403, 'دسترسی مجاز نیست.');
      var s = st();
      var list = Object.keys(s.apps).map(function (k) { var a = s.apps[k], v = appView(a); var us = s.users[a.userId] || {}; v.username = us.username; v.displayName = us.displayName; return v; });
      list.push({ id: 'app-sample', status: 'submitted', step: 'done', positionId: 'qc-operator', form: { fullName: 'متقاضی نمونهٔ ثابت', phone: '09120000000' }, mbti: { stub: true }, resume: { name: 'sample.pdf', type: 'application/pdf', size: 12000 }, username: 'sample', displayName: 'نمونه' });
      return res(true, 200, { applications: list });
    },
    'PATCH /api/admin/applications/:id': function (o) {
      var s = st(); Object.keys(s.apps).forEach(function (k) { if (s.apps[k].id === o.params.id && s.apps[k].status !== 'draft') s.apps[k].status = o.json.status; }); save(s);
      return res(true, 200, { ok: true });
    }
  };
  function match(method, path) {
    path = strip(path).split('?')[0];
    var keys = Object.keys(routes);
    for (var i = 0; i < keys.length; i++) {
      var parts = keys[i].split(' ');
      if (parts[0] !== method) continue;
      var pat = parts[1].split('/'), got = path.split('/');
      if (pat.length !== got.length) continue;
      var params = {}, ok = true;
      for (var j = 0; j < pat.length; j++) { if (pat[j].charAt(0) === ':') params[pat[j].slice(1)] = decodeURIComponent(got[j]); else if (pat[j] !== got[j]) { ok = false; break; } }
      if (ok) return { fn: routes[keys[i]], params: params };
    }
    return null;
  }
  function install() {
    var AA = window.AA; if (!AA) return;
    AA.api = function (path, opts) {
      opts = opts || {};
      var m = match(opts.method || 'GET', path);
      if (!m) return err(404, 'در نسخهٔ پیش‌نمایش پشتیبانی نمی‌شود.');
      return Promise.resolve(m.fn({ json: opts.json, form: opts.form, params: m.params }));
    };
    AA.downloadPdf = function (id) {
      getJson('/data/experiences.json').then(function (d) {
        var it = d.items.filter(function (i) { return i.id === id; })[0];
        if (!it) return;
        var a = document.createElement('a');
        a.href = BASE + '/files/' + it.pdf; a.download = it.id + '.pdf'; a.rel = 'noopener';
        document.body.appendChild(a); a.click(); a.remove();
      });
    };
  }
  install();

  /* ---------- banner + demo role switcher ---------- */
  function setRole(k) {
    var s = st();
    if (k === 'guest') delete s.session; else s.session = DEMO[k].id;
    save(s);
  }
  function buildBanner() {
    var u = me();
    var cur = u ? (u.role === 'employee' ? 'employee' : u.role === 'applicant' ? 'applicant' : u.role === 'hr' ? 'hr' : u.role === 'admin' ? 'admin' : (u.peerStatus === 'approved' ? 'peer' : 'peer-pending')) : 'guest';
    var items = [['guest', 'مهمان (خروج)'], ['employee', 'ورود به‌عنوان کارمند'], ['applicant', 'ورود به‌عنوان متقاضی'], ['peer', 'ورود به‌عنوان همکار تأییدشده'], ['peer-pending', 'همکار در انتظار تأیید'], ['hr', 'منابع انسانی'], ['admin', 'مدیر سامانه']];
    var d = document.createElement('div');
    d.className = 'pv-banner'; d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'نسخه پیش‌نمایش');
    d.innerHTML = '<div class="pv-top"><strong>نسخه پیش‌نمایش — محتوا نمونه است</strong><span>ورود و دسترسی‌ها در همین مرورگر شبیه‌سازی می‌شود و به هیچ سرور یا دادهٔ واقعی وصل نیست.</span></div>' +
      '<div class="pv-roles" role="group" aria-label="نقش نمایشی">' + items.map(function (i) {
        return '<button type="button" data-role="' + i[0] + '"' + (i[0] === cur ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + i[1] + '</button>';
      }).join('') + '<button type="button" data-reset="1" class="pv-reset">پاک‌کردن داده‌های نمایشی</button></div>';
    document.body.insertBefore(d, document.body.firstChild);
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.getAttribute('data-reset')) { try { localStorage.removeItem(KEY); } catch (x) {} location.reload(); return; }
      var k = b.getAttribute('data-role'); if (!k) return;
      setRole(k);
      var nx = (window.AA && AA.param('next')) ? AA.safeNext(AA.param('next')) : null;
      if (location.pathname.indexOf('/login') >= 0 && k !== 'guest' && nx) location.href = nx; else location.reload();
    });
  }
  function patchLogin() {
    var f = document.getElementById('f');
    if (!f || location.pathname.indexOf('/login') < 0) return;
    f.classList.add('hidden');
    var n = document.createElement('div');
    n.className = 'card'; n.innerHTML = '<h3>ورود نمایشی</h3><p>در پیش‌نمایش رمز عبور وجود ندارد. با یکی از دکمه‌های بالای صفحه، به‌عنوان یکی از نقش‌ها وارد شوید.</p>';
    f.parentNode.insertBefore(n, f);
  }
  document.addEventListener('DOMContentLoaded', function () {
    buildBanner(); patchLogin();
    /* resume "view" and admin resume download are simulated */
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]'); if (!a) return;
      var h = a.getAttribute('href') || '';
      if (/\/api\/apply\/resume$/.test(h)) {
        e.preventDefault();
        var s = st(), u = me(), d = u && s.resumes[u.id];
        if (!d) { alert('در پیش‌نمایش فقط فایل‌های کوچک (زیر ۱٫۵ مگابایت) برای نمایش در همین مرورگر نگه داشته می‌شوند و جایی بارگذاری نمی‌شوند.'); return; }
        fetch(d).then(function (r) { return r.blob(); }).then(function (b) { window.open(URL.createObjectURL(b), '_blank'); });
      } else if (/\/api\/admin\/applications\/[^/]+\/resume$/.test(h)) {
        e.preventDefault(); alert('نمایشی: در پیش‌نمایش رزومه‌ای روی سرور ذخیره نمی‌شود.');
      }
    });
  });
})();
