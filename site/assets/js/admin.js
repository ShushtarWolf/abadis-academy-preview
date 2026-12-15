(function () {
  var E = AA.esc, msg = document.getElementById('msg'), jobs = [];
  var ROLE = { admin: 'مدیر سامانه', hr: 'منابع انسانی', content: 'محتوا', employee: 'همکار', applicant: 'متقاضی', peer: 'هم‌صنف' };
  var PEER = { none: '—', pending: 'در انتظار تأیید', approved: 'تأییدشده', rejected: 'ردشده' };
  var ST = { draft: 'پیش‌نویس', submitted: 'دریافت‌شده', reviewing: 'در حال بررسی', accepted: 'پذیرفته', rejected: 'ردشده' };
  function jobTitle(id) { var j = jobs.filter(function (x) { return x.id === id; })[0]; return j ? j.title : (id || '—'); }
  function loadApps() {
    AA.api('/abadis-academy-preview/api/admin/applications').then(function (r) {
      if (!r.ok) return;
      document.getElementById('apps-wrap').classList.remove('hidden');
      document.getElementById('apps').innerHTML = '<thead><tr><th>متقاضی</th><th>شغل</th><th>وضعیت</th><th>MBTI</th><th>رزومه</th><th>اقدام</th></tr></thead><tbody>' +
        (r.data.applications.map(function (a) {
          var f = a.form || {};
          return '<tr><td>' + E(f.fullName || a.displayName) + '<br><span class="meta" dir="ltr">' + E(f.phone || '') + '</span></td><td>' + E(jobTitle(a.positionId)) + '</td><td>' + E(ST[a.status]) + '</td>' +
            '<td>' + (a.mbti ? 'آزمایشی' : '—') + '</td><td>' + (a.resume ? '<a href="/abadis-academy-preview/api/admin/applications/' + E(a.id) + '/resume">دانلود</a>' : '—') + '</td><td>' +
            (a.status === 'draft' ? '<span class="meta">هنوز ثبت نشده</span>' : '<select data-app="' + E(a.id) + '">' + ['submitted', 'reviewing', 'accepted', 'rejected'].map(function (s) { return '<option value="' + s + '"' + (a.status === s ? ' selected' : '') + '>' + ST[s] + '</option>'; }).join('') + '</select>') +
            '</td></tr>';
        }).join('') || '<tr><td colspan="6">پرونده‌ای وجود ندارد.</td></tr>') + '</tbody>';
    });
  }
  function loadUsers() {
    AA.api('/abadis-academy-preview/api/admin/users').then(function (r) {
      if (!r.ok) return;
      document.getElementById('users-wrap').classList.remove('hidden');
      document.getElementById('users').innerHTML = '<thead><tr><th>کاربر</th><th>نقش</th><th>شغل‌ها</th><th>هم‌صنف</th><th>اقدام</th></tr></thead><tbody>' +
        r.data.users.map(function (u) {
          var peerBtns = u.role === 'peer' ? (u.peerStatus !== 'approved' ? '<button class="btn small" data-peer="approved" data-u="' + E(u.id) + '">تأیید</button> ' : '') + (u.peerStatus !== 'rejected' ? '<button class="btn ghost small" data-peer="rejected" data-u="' + E(u.id) + '">رد</button>' : '') : '';
          return '<tr><td>' + E(u.displayName) + '<br><span class="meta" dir="ltr">' + E(u.username) + '</span>' + (u.disabled ? ' <span class="badge ph">غیرفعال</span>' : '') + '</td><td>' + E(ROLE[u.role]) + '</td>' +
            '<td>' + (u.positionIds.map(jobTitle).map(E).join('، ') || '—') + '</td><td>' + E(PEER[u.peerStatus]) + '</td><td>' + peerBtns +
            ' <button class="btn ghost small" data-dis="' + (u.disabled ? '0' : '1') + '" data-u="' + E(u.id) + '">' + (u.disabled ? 'فعال‌سازی' : 'غیرفعال') + '</button></td></tr>';
        }).join('') + '</tbody>';
    });
  }
  document.addEventListener('change', function (e) {
    var s = e.target.closest('[data-app]');
    if (s) AA.api('/abadis-academy-preview/api/admin/applications/' + s.getAttribute('data-app'), { method: 'PATCH', json: { status: s.value } }).then(function (r) { AA.notice(msg, r.ok ? 'ok' : 'err', r.ok ? 'وضعیت به‌روز شد.' : r.data.error); });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-u]');
    if (!b) return;
    var body = b.hasAttribute('data-peer') ? { peerStatus: b.getAttribute('data-peer') } : { disabled: b.getAttribute('data-dis') === '1' };
    AA.api('/abadis-academy-preview/api/admin/users/' + b.getAttribute('data-u'), { method: 'PATCH', json: body }).then(function (r) { AA.notice(msg, r.ok ? 'ok' : 'err', r.ok ? 'ذخیره شد.' : r.data.error); loadUsers(); });
  });
  document.getElementById('nu').addEventListener('submit', function (e) {
    e.preventDefault();
    var ids = [].slice.call(document.querySelectorAll('#nu-jobs input:checked')).map(function (i) { return i.value; });
    AA.api('/abadis-academy-preview/api/admin/users', { method: 'POST', json: { username: document.getElementById('nu-u').value.trim(), password: document.getElementById('nu-p').value, displayName: document.getElementById('nu-n').value.trim(), role: document.getElementById('nu-r').value, positionIds: ids } })
      .then(function (r) { AA.notice(msg, r.ok ? 'ok' : 'err', r.ok ? 'حساب ساخته شد.' : r.data.error); if (r.ok) { e.target.reset(); loadUsers(); } });
  });
  AA.me().then(function (u) {
    if (!u) { location.replace(AA.loginUrl()); return; }
    if (u.role !== 'admin' && u.role !== 'hr') { AA.notice(msg, 'err', 'دسترسی مجاز نیست.'); return; }
    AA.json('/abadis-academy-preview/data/jobs.json').then(function (d) {
      jobs = d.jobs;
      document.getElementById('nu-jobs').innerHTML = jobs.map(function (j) { return '<label style="display:inline-flex;gap:6px;margin-left:16px"><input type="checkbox" value="' + E(j.id) + '"> ' + E(j.title) + '</label>'; }).join('');
      loadApps();
      if (u.role === 'admin') loadUsers();
    });
  });
})();
