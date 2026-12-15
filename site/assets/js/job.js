(function () {
  var id = AA.param('id');
  var el = document.getElementById('job');
  AA.json('/abadis-academy-preview/data/jobs.json').then(function (d) {
    var j = d.jobs.filter(function (x) { return x.id === id && x.open; })[0];
    if (!j) { el.innerHTML = '<h1>فرصت پیدا نشد</h1><p>این فرصت فعال نیست.</p>'; return; }
    document.title = j.title + ' — آکادمی آبادیس';
    var li = function (a) { return '<ul>' + a.map(function (x) { return '<li>' + AA.esc(x) + '</li>'; }).join('') + '</ul>'; };
    el.innerHTML = (j.placeholder ? '<p class="notice ph">آگهی نمونه — شرح واقعی شغل را منابع انسانی جایگزین می‌کند.</p>' : '') +
      '<h1>' + AA.esc(j.title) + '</h1><p class="meta">' + AA.esc(j.location) + ' · ' + AA.esc(j.type) + '</p>' +
      '<p class="lead">' + AA.esc(j.summary) + '</p>' +
      '<div class="grid g2"><div class="card"><h3>شرح کار</h3>' + li(j.description) + '</div>' +
      '<div class="card"><h3>شرایط عمومی</h3>' + li(j.requirements) + '</div></div>' +
      '<h2 class="mt">حداقل‌های پذیرش این موقعیت</h2><p>این شایستگی‌ها را منابع انسانی برای همین شغل ثبت کرده است. در مصاحبه دربارهٔ هر مورد، نمونهٔ واقعی از کار شما پرسیده می‌شود.</p>' +
      '<div class="table-scroll"><table class="t"><thead><tr><th>شایستگی</th><th>حداقل سطح</th><th>شاهد قابل‌قبول</th></tr></thead><tbody>' +
      j.competencies.map(function (c) { return '<tr><td>' + AA.esc(c.name) + '</td><td>' + AA.esc(c.minLevel) + '</td><td>' + AA.esc(c.evidence) + '</td></tr>'; }).join('') +
      '</tbody></table></div>' +
      '<div class="btn-row mt"><a class="btn" href="/abadis-academy-preview/apply/?job=' + encodeURIComponent(j.id) + '">شروع درخواست</a></div>' +
      '<p class="meta mt">برای شروع درخواست باید حساب بسازید یا وارد شوید.</p>';
  });
})();
