(function () {
  var next = AA.safeNext(AA.param('next'));
  var why = document.getElementById('why');
  if (next !== '/abadis-academy-preview/') {
    why.textContent = next.indexOf('/abadis-academy-preview/apply') === 0 ? 'برای شروع درخواست همکاری وارد شوید یا حساب متقاضی بسازید.'
      : next.indexOf('/abadis-academy-preview/experiences') === 0 ? 'برای دانلود فایل کامل وارد شوید. هم‌صنف‌ها پس از ساخت حساب و تأیید دسترسی می‌توانند دانلود کنند.'
      : 'این بخش فقط برای کاربران واردشده است.';
    why.classList.remove('hidden');
  }
  ['reg-app', 'reg-peer'].forEach(function (id) { var a = document.getElementById(id); a.href += '&next=' + encodeURIComponent(next); });
  AA.me().then(function (u) { if (u) location.replace(next); });
  var f = document.getElementById('f'), msg = document.getElementById('msg');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = f.querySelector('button'); btn.disabled = true;
    AA.api('/abadis-academy-preview/api/auth/login', { method: 'POST', json: { username: f.username.value.trim(), password: f.password.value } }).then(function (r) {
      btn.disabled = false;
      if (r.ok) { location.replace(next); return; }
      AA.notice(msg, 'err', r.data.error || 'ورود انجام نشد.');
    });
  });
})();
