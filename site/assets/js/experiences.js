(function () {
  var E = AA.esc, data = null, user = null;
  var q = document.getElementById('q'), type = document.getElementById('type'), field = document.getElementById('field'), tag = document.getElementById('tag');
  var list = document.getElementById('list'), msg = document.getElementById('msg'), count = document.getElementById('count');
  function opt(sel, items) { items.forEach(function (i) { var o = document.createElement('option'); o.value = i.id; o.textContent = i.title; sel.appendChild(o); }); }
  function names(arr) { var m = {}; arr.forEach(function (x) { m[x.id] = x.title; }); return m; }
  function render() {
    var T = names(data.types), F = names(data.fields), s = q.value.trim();
    var items = data.items.filter(function (i) {
      if (type.value && i.type !== type.value) return false;
      if (field.value && i.field !== field.value) return false;
      if (tag.value && i.tags.indexOf(tag.value) < 0) return false;
      if (s && (i.title + ' ' + i.tags.join(' ') + ' ' + i.summary).indexOf(s) < 0) return false;
      return true;
    });
    count.textContent = items.length + ' مطلب';
    list.innerHTML = items.map(function (i) {
      return '<article class="card" id="' + E(i.id) + '"><h3>' + E(i.title) + '</h3>' +
        '<p class="meta">' + E(T[i.type]) + ' · حوزه: ' + E(F[i.field]) + '</p>' +
        '<div class="tags">' + i.tags.map(function (t) { return '<button type="button" class="tag" data-tag="' + E(t) + '">' + E(t) + '</button>'; }).join('') + '</div>' +
        (i.placeholder ? '<p><span class="badge ph">محتوای نمونه</span></p>' : (i.summaryApproved ? '' : '<p><span class="badge ph">خلاصه در انتظار تأیید</span></p>')) +
        '<p>' + E(i.summary) + '</p>' +
        '<button type="button" class="btn small" data-pdf="' + E(i.id) + '">دانلود PDF</button> <span class="badge lock">ویژهٔ اعضای تأییدشده</span></article>';
    }).join('') || '<p>مطلبی با این فیلترها پیدا نشد.</p>';
  }
  list.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tag]');
    if (t) { tag.value = t.getAttribute('data-tag'); render(); return; }
    var b = e.target.closest('[data-pdf]');
    if (!b) return;
    var id = b.getAttribute('data-pdf');
    AA.me().then(function (u) {
      if (!u) { location.href = AA.loginUrl('/abadis-academy-preview/experiences/#' + id); return; }
      var allowed = u.role === 'admin' || u.role === 'content' || (u.role === 'peer' && u.peerStatus === 'approved');
      if (!allowed) {
        AA.notice(msg, 'info', u.role === 'peer' && u.peerStatus === 'pending'
          ? 'حساب هم‌صنف شما در انتظار تأیید است. پس از تأیید آبادیس، دانلود فایل کامل فعال می‌شود.'
          : 'دانلود فایل کامل فقط برای هم‌صنف‌های تأییدشده است. برای درخواست دسترسی، حساب هم‌صنف بسازید.');
        msg.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      AA.downloadPdf(id);
    });
  });
  [q, type, field, tag].forEach(function (el) { el.addEventListener(el === q ? 'input' : 'change', render); });
  AA.json('/abadis-academy-preview/data/experiences.json').then(function (d) {
    data = d;
    opt(type, d.types); opt(field, d.fields);
    var tags = []; d.items.forEach(function (i) { i.tags.forEach(function (t) { if (tags.indexOf(t) < 0) tags.push(t); }); });
    opt(tag, tags.map(function (t) { return { id: t, title: t }; }));
    if (AA.param('tag')) tag.value = AA.param('tag');
    if (AA.param('field')) field.value = AA.param('field');
    render();
    if (location.hash) { var el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView({ block: 'center' }); }
  });
})();
