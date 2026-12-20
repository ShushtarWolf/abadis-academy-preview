(function () {
  var tabs = { applicant: document.getElementById('tab-applicant'), staff: document.getElementById('tab-staff') };
  var panels = { applicant: document.getElementById('panel-applicant'), staff: document.getElementById('panel-staff') };

  function show(k) {
    if (!tabs[k] || !panels[k]) return;
    Object.keys(tabs).forEach(function (t) {
      tabs[t].setAttribute('aria-selected', t === k ? 'true' : 'false');
      panels[t].classList.toggle('hidden', t !== k);
    });
  }

  tabs.applicant.addEventListener('click', function () {
    show('applicant');
    history.replaceState(null, '', '/abadis-academy-preview/hr/');
  });
  tabs.staff.addEventListener('click', function () {
    show('staff');
    history.replaceState(null, '', '/abadis-academy-preview/hr/?for=staff');
  });

  if (AA.param('for') === 'staff') show('staff');
  else show('applicant');

  function toFa(n) {
    return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[Number(d)]; });
  }

  AA.json('/abadis-academy-preview/data/units.json').then(function (d) {
    var el = document.getElementById('units');
    if (!el) return;
    el.innerHTML = d.units.map(function (u) {
      return '<div class="card"><h3>' + AA.esc(u.title) + '</h3><p class="meta">' + AA.esc(u.summary) + '</p><ul>' +
        u.trainings.map(function (t) { return '<li>' + AA.esc(t) + '</li>'; }).join('') + '</ul></div>';
    }).join('');
  });

  AA.json('/abadis-academy-preview/data/jobs.json').then(function (d) {
    var list = (d.jobs || []).filter(function (j) { return j.open && !j.hiddenFromGrid; });
    var depts = d.departments || [
      { id: 'all', label: 'همه فرصت‌ها' },
      { id: 'active', label: 'فرصت‌های فعال' }
    ];
    var activeFilter = 'all';
    var filtersEl = document.getElementById('dept-filters');
    var jobsEl = document.getElementById('jobs');

    function matches(j, f) {
      if (f === 'all') return true;
      if (f === 'active') return j.status === 'active';
      return j.dept === f;
    }

    function renderFilters() {
      if (!filtersEl) return;
      filtersEl.innerHTML = depts.map(function (dp) {
        var count = list.filter(function (j) { return matches(j, dp.id); }).length;
        var pressed = dp.id === activeFilter ? 'true' : 'false';
        return '<button type="button" class="cp-filter-btn" data-filter="' + AA.esc(dp.id) + '" aria-pressed="' + pressed + '">' +
          '<span>' + AA.esc(dp.label) + '</span><span class="cp-count">' + toFa(count) + '</span></button>';
      }).join('');
    }

    function renderJobs() {
      if (!jobsEl) return;
      var shown = list.filter(function (j) { return matches(j, activeFilter); });
      if (!shown.length) {
        jobsEl.innerHTML = '<p class="muted">در این بخش موقعیت شغلی ثبت نشده است.</p>';
        return;
      }
      jobsEl.innerHTML = shown.map(function (j) {
        var isAct = j.status === 'active';
        return '<article class="card cp-job-card' + (isAct ? ' is-active-job' : '') + '">' +
          '<div class="cp-job-top">' +
            '<span class="badge">' + AA.esc(j.deptLabel || '') + '</span>' +
            '<span class="cp-status ' + (isAct ? 'is-act' : 'is-pool') + '">' + AA.esc(j.statusLabel || (isAct ? 'فعال' : 'بانک رزومه فعال')) + '</span>' +
          '</div>' +
          '<h3>' + AA.esc(j.title) + '</h3>' +
          '<p class="cp-job-summary">' + AA.esc(j.summary) + '</p>' +
          '<div class="cp-meta-list">' +
            (j.experience ? '<span>سابقه: ' + AA.esc(j.experience) + '</span>' : '') +
            (j.published ? '<span>انتشار: ' + AA.esc(j.published) + '</span>' : '') +
          '</div>' +
          '<div class="cp-job-actions">' +
            '<a class="btn cp-btn-sm" href="/abadis-academy-preview/apply/?job=' + encodeURIComponent(j.id) + '">شروع درخواست همکاری</a>' +
            '<a class="btn ghost cp-btn-sm" href="/abadis-academy-preview/hr/job/?id=' + encodeURIComponent(j.id) + '">جزئیات موقعیت</a>' +
          '</div>' +
        '</article>';
      }).join('');
    }

    if (filtersEl) {
      filtersEl.addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-filter]');
        if (!btn) return;
        activeFilter = btn.getAttribute('data-filter');
        renderFilters();
        renderJobs();
      });
    }

    renderFilters();
    renderJobs();
  });
})();
