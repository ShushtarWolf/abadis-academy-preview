(function () {
  var id = AA.param('id');
  var el = document.getElementById('job');
  AA.json('/abadis-academy-preview/data/jobs.json').then(function (d) {
    var j = (d.jobs || []).filter(function (x) { return x.id === id && x.open; })[0];
    if (!j) {
      el.innerHTML = '<h1>موقعیت پیدا نشد</h1><p>این موقعیت شغلی فعال نیست.</p><p class="mt"><a class="btn ghost" href="/abadis-academy-preview/hr/">بازگشت به مسیر شغلی</a></p>';
      return;
    }
    document.title = j.title + ' — مسیر شغلی آکادمی آبادیس';
    var li = function (a) {
      return '<ul>' + a.map(function (x) { return '<li>' + AA.esc(x) + '</li>'; }).join('') + '</ul>';
    };
    var isAct = j.status === 'active';
    var html = '<div class="cp-job-top" style="margin-bottom:10px">' +
      (j.deptLabel ? '<span class="badge">' + AA.esc(j.deptLabel) + '</span>' : '') +
      '<span class="cp-status ' + (isAct ? 'is-act' : 'is-pool') + '">' + AA.esc(j.statusLabel || (isAct ? 'فعال' : 'بانک رزومه فعال')) + '</span>' +
    '</div>' +
    '<h1>' + AA.esc(j.title) + '</h1>' +
    '<p class="meta">' + [j.location, j.type, j.experience ? 'سابقه: ' + j.experience : '', j.published ? 'انتشار: ' + j.published : ''].filter(Boolean).map(AA.esc).join(' · ') + '</p>' +
    '<p class="lead">' + AA.esc(j.summary) + '</p>';

    if ((j.description && j.description.length) || (j.requirements && j.requirements.length)) {
      html += '<div class="grid g2">';
      if (j.description && j.description.length) html += '<div class="card"><h3>محورهای اصلی همکاری</h3>' + li(j.description) + '</div>';
      if (j.requirements && j.requirements.length) html += '<div class="card"><h3>سابقه و شرایط مورد نیاز</h3>' + li(j.requirements) + '</div>';
      html += '</div>';
    }

    if (j.competencies && j.competencies.length) {
      html += '<h2 class="mt">شایستگی‌های کلیدی</h2>' +
        '<div class="table-scroll"><table class="t"><thead><tr><th>شایستگی</th><th>حداقل سطح</th><th>شاهد قابل‌قبول</th></tr></thead><tbody>' +
        j.competencies.map(function (c) { return '<tr><td>' + AA.esc(c.name) + '</td><td>' + AA.esc(c.minLevel) + '</td><td>' + AA.esc(c.evidence) + '</td></tr>'; }).join('') +
        '</tbody></table></div>';
    }

    html += '<div class="card mt"><h3>مراحل ثبت درخواست در مسیر شغلی آکادمی آبادیس</h3>' +
      '<ol class="howto">' +
        '<li>ساخت حساب یا ورود متقاضی</li>' +
        '<li>تکمیل آزمون شخصیت MBTI</li>' +
        '<li>تأیید موقعیت «' + AA.esc(j.title) + '» و تکمیل فرم مشخصات و رزومه</li>' +
        '<li>مصاحبهٔ هوشمند و ارزیابی تخصصی توسط واحد منابع انسانی</li>' +
      '</ol>' +
      '<div class="btn-row mt">' +
        '<a class="btn" href="/abadis-academy-preview/apply/?job=' + encodeURIComponent(j.id) + '">شروع درخواست همکاری برای این موقعیت</a>' +
        '<a class="btn ghost" href="/abadis-academy-preview/hr/">مشاهدهٔ همهٔ موقعیت‌ها</a>' +
      '</div></div>';

    el.innerHTML = html;
  });
})();
