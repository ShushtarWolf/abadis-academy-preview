(function () {
  var out = document.getElementById('out');
  var id = AA.param('id');
  var E = AA.esc;
  var li = function (a) { return a && a.length ? '<ul>' + a.map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</ul>' : '<p class="muted">هنوز ثبت نشده است.</p>'; };
  var table = function (heads, rows) {
    if (!rows || !rows.length) return '<p class="muted">هنوز ثبت نشده است.</p>';
    return '<div class="table-scroll"><table class="t"><thead><tr>' + heads.map(function (h) { return '<th>' + E(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + E(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  };
  function video(v) {
    if (!v) return '<p class="meta">برای این دستورالعمل ویدیو وجود ندارد.</p>';
    if (!v.src) return '<p class="meta">ویدیو: ' + E(v.title) + ' <span class="badge ph">هنوز بارگذاری نشده</span></p>';
    return '<video controls playsinline preload="metadata" style="width:100%;border-radius:12px" src="' + E(v.src) + '"></video><p class="meta">' + E(v.title) + '</p>';
  }
  var SECTIONS = [
    ['description', 'شرح شغل', function (g) { var d = g.description || {}; return '<h3>هدف نقش</h3><p>' + E(d.purpose || '') + '</p><h3>مسئولیت‌ها</h3>' + li(d.responsibilities) + '<h3>وظایف روزمره</h3>' + li(d.daily); }],
    ['competencies', 'شایستگی‌های شغلی', function (g) { return table(['شایستگی', 'سطح مورد انتظار', 'نمونهٔ رفتار قابل مشاهده'], (g.competencies || []).map(function (c) { return [c.name, c.level, c.example]; })); }],
    ['skills', 'مهارت‌های موردنیاز', function (g) { return table(['مهارت', 'توضیح', 'آموزش مرتبط'], (g.skills || []).map(function (c) { return [c.name, c.detail, c.training]; })); }],
    ['tools', 'ابزارهای سخت‌افزاری و نرم‌افزاری', function (g) { return table(['ابزار', 'نوع', 'راهنمای استفاده'], (g.tools || []).map(function (c) { return [c.name, c.kind, c.guide]; })); }],
    ['procedures', 'روش‌های اجرایی', function (g) {
      if (!g.procedures || !g.procedures.length) return '<p class="muted">هنوز ثبت نشده است.</p>';
      return g.procedures.map(function (p) { return '<h3>' + E(p.title) + '</h3>' + table(['مرحله', 'مسئول', 'تحویل کار'], p.steps.map(function (s) { return [s.step, s.owner, s.handoff]; })); }).join('');
    }],
    ['instructions', 'دستورالعمل‌ها', function (g) {
      if (!g.instructions || !g.instructions.length) return '<p class="muted">هنوز ثبت نشده است.</p>';
      return g.instructions.map(function (i) {
        return '<article class="card" style="margin-bottom:14px" id="ins-' + E(i.id) + '"><h3>' + E(i.title) + '</h3>' +
          '<p class="meta">مسئول محتوا: ' + E(i.owner) + ' · آخرین بازبینی: ' + E(i.lastReview) + '</p>' +
          '<ol class="howto">' + i.steps.map(function (s) { return '<li>' + E(s) + '</li>'; }).join('') + '</ol>' + video(i.video) + '</article>';
      }).join('');
    }],
    ['videos', 'ویدیوهای آموزشی', function (g) {
      if (!g.videos || !g.videos.length) return '<p class="muted">برای این شغل هنوز ویدیویی ثبت نشده است. نبود ویدیو مانع استفاده از دستورالعمل‌های مکتوب نیست.</p>';
      return g.videos.map(function (v) { return '<div class="card" style="margin-bottom:12px"><h3>' + E(v.title) + '</h3><p class="meta">مرتبط با: ' + E(v.relatesTo) + '</p>' + video(v.src ? v : { title: v.title, src: '' }) + '</div>'; }).join('');
    }],
  ];
  AA.me().then(function (u) {
    if (!u) { location.replace(AA.loginUrl()); return; }
    AA.api('/abadis-academy-preview/api/guides/' + encodeURIComponent(id || '')).then(function (r) {
      if (!r.ok) { out.innerHTML = '<p class="notice err">' + E(r.data.error || 'خطا') + '</p>'; return; }
      var g = r.data.guide, j = r.data.job;
      document.title = 'راهنمای شغل ' + (j.title || '') + ' — آکادمی آبادیس';
      out.innerHTML = (g.placeholder ? '<p class="notice ph">' + E(g.note || 'محتوای نمونه') + '</p>' : '') +
        '<h1>' + E(j.title || '') + '</h1><p class="meta">مسئول محتوا: ' + E(g.owner) + ' · آخرین بازبینی: ' + E(g.lastReview) + '</p>' +
        '<div class="tabs" role="tablist">' + SECTIONS.map(function (s, i) { return '<button type="button" role="tab" data-s="' + s[0] + '" aria-selected="' + (i === 0) + '">' + (i + 1) + '. ' + s[1] + '</button>'; }).join('') + '</div>' +
        SECTIONS.map(function (s, i) { return '<section class="card' + (i ? ' hidden' : '') + '" data-p="' + s[0] + '" role="tabpanel"><h2>' + s[1] + '</h2>' + s[2](g) + '</section>'; }).join('');
      var tabs = out.querySelectorAll('[data-s]');
      function sel(k) {
        tabs.forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('data-s') === k ? 'true' : 'false'); });
        out.querySelectorAll('[data-p]').forEach(function (p) { p.classList.toggle('hidden', p.getAttribute('data-p') !== k); });
      }
      tabs.forEach(function (t) { t.addEventListener('click', function () { sel(t.getAttribute('data-s')); history.replaceState(null, '', '#' + t.getAttribute('data-s')); }); });
      var h = location.hash.slice(1);
      if (h && SECTIONS.some(function (s) { return s[0] === h; })) sel(h);
    });
  });
})();
