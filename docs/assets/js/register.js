(function () {
  var next = AA.safeNext(AA.param('next'));
  var kind = AA.param('kind') === 'peer' ? 'peer' : 'applicant';
  var note = document.getElementById('kind-note');
  var btns = document.querySelectorAll('[data-kind]');
  document.getElementById('to-login').href = AA.loginUrl(next);
  function set(k) {
    kind = k;
    btns.forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-kind') === k ? 'true' : 'false'); });
    document.getElementById('org-field').classList.toggle('hidden', k !== 'peer');
    note.textContent = k === 'peer'
      ? 'حساب هم‌صنف پس از ساخت، باید توسط آبادیس تأیید شود. پیش از تأیید، فقط خلاصهٔ مطالب را می‌بینید و دانلود فایل کامل فعال نیست.'
      : 'با این حساب می‌توانید درخواست همکاری خود را مرحله‌به‌مرحله کامل کنید. فقط پروندهٔ خودتان را می‌بینید.';
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { set(b.getAttribute('data-kind')); }); });
  set(kind);
  var f = document.getElementById('f'), msg = document.getElementById('msg');
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    AA.api('/abadis-academy-preview/api/auth/register', { method: 'POST', json: {
      kind: kind, displayName: f.displayName.value.trim(), organization: f.organization.value.trim(),
      phone: f.phone.value.trim(), email: f.email.value.trim(), username: f.username.value.trim(), password: f.password.value,
    } }).then(function (r) {
      btn.disabled = false;
      if (r.ok) { location.replace(next !== '/abadis-academy-preview/' ? next : (kind === 'applicant' ? '/abadis-academy-preview/apply/' : '/abadis-academy-preview/account/')); return; }
      AA.notice(msg, 'err', r.data.error || 'ساخت حساب انجام نشد.');
    });
  });
})();
