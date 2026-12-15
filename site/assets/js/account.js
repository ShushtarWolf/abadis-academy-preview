(function () {
  var E = AA.esc, out = document.getElementById('out');
  AA.me().then(function (u) {
    if (!u) { location.replace(AA.loginUrl()); return; }
    var links = [];
    if (u.role === 'employee' || u.role === 'admin' || u.role === 'hr' || u.role === 'content') links.push(['/abadis-academy-preview/my-job/', 'راهنمای شغل من']);
    if (u.role === 'applicant') links.push(['/abadis-academy-preview/apply/', 'پروندهٔ درخواست همکاری من']);
    links.push(['/abadis-academy-preview/experiences/', 'تجارب ما']);
    if (u.role === 'admin' || u.role === 'hr') links.push(['/abadis-academy-preview/admin/', 'پنل مدیریت']);
    var peer = '';
    if (u.role === 'peer') peer = u.peerStatus === 'approved' ? '<p class="notice ok">دسترسی هم‌صنف شما تأیید شده است و می‌توانید فایل کامل مطالب را دانلود کنید.</p>'
      : u.peerStatus === 'rejected' ? '<p class="notice err">درخواست دسترسی هم‌صنف تأیید نشد.</p>'
      : '<p class="notice info">حساب هم‌صنف شما ساخته شده و در انتظار تأیید دسترسی است. ثبت‌نام به‌تنهایی مجوز دانلود فایل کامل نمی‌دهد.</p>';
    out.innerHTML = '<div class="card"><h3>' + E(u.displayName) + '</h3><p class="meta">نام کاربری: <span dir="ltr">' + E(u.username) + '</span> · نوع حساب: ' + E(AA.roleLabel(u)) + '</p>' + peer +
      '<div class="btn-row">' + links.map(function (l) { return '<a class="btn ghost small" href="' + l[0] + '">' + l[1] + '</a>'; }).join('') +
      '<button class="btn small" id="logout">خروج</button></div></div>';
    document.getElementById('logout').addEventListener('click', function () { AA.api('/abadis-academy-preview/api/auth/logout', { method: 'POST' }).then(function () { location.replace('/abadis-academy-preview/'); }); });
    var pw = document.getElementById('pw'); pw.classList.remove('hidden');
    pw.addEventListener('submit', function (e) {
      e.preventDefault();
      AA.api('/abadis-academy-preview/api/auth/password', { method: 'POST', json: { currentPassword: document.getElementById('cp').value, newPassword: document.getElementById('np').value } }).then(function (r) {
        AA.notice(document.getElementById('pmsg'), r.ok ? 'ok' : 'err', r.ok ? 'رمز عبور تغییر کرد.' : (r.data.error || 'خطا'));
      });
    });
  });
})();
