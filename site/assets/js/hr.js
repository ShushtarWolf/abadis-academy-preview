(function () {
  var tabs = { staff: document.getElementById('tab-staff'), applicant: document.getElementById('tab-applicant') };
  var panels = { staff: document.getElementById('panel-staff'), applicant: document.getElementById('panel-applicant') };
  function show(k) {
    Object.keys(tabs).forEach(function (t) {
      tabs[t].setAttribute('aria-selected', t === k ? 'true' : 'false');
      panels[t].classList.toggle('hidden', t !== k);
    });
  }
  tabs.staff.addEventListener('click', function () { show('staff'); history.replaceState(null, '', '/abadis-academy-preview/hr/'); });
  tabs.applicant.addEventListener('click', function () { show('applicant'); history.replaceState(null, '', '/abadis-academy-preview/hr/?for=applicant'); });
  if (AA.param('for') === 'applicant') show('applicant');

  AA.json('/abadis-academy-preview/data/units.json').then(function (d) {
    document.getElementById('units').innerHTML = d.units.map(function (u) {
      return '<div class="card"><h3>' + AA.esc(u.title) + '</h3><p class="meta">' + AA.esc(u.summary) + '</p><ul>' +
        u.trainings.map(function (t) { return '<li>' + AA.esc(t) + '</li>'; }).join('') + '</ul></div>';
    }).join('');
  });
  Promise.all([AA.json('/abadis-academy-preview/data/jobs.json'), AA.json('/abadis-academy-preview/data/units.json')]).then(function (r) {
    var units = {}; r[1].units.forEach(function (u) { units[u.id] = u.title; });
    var open = r[0].jobs.filter(function (j) { return j.open; });
    document.getElementById('jobs').innerHTML = open.length ? open.map(function (j) {
      return '<a class="card" href="/abadis-academy-preview/hr/job/?id=' + encodeURIComponent(j.id) + '"><h3>' + AA.esc(j.title) + '</h3>' +
        (j.placeholder ? '<span class="badge ph">آگهی نمونه</span> ' : '') +
        '<span class="badge">' + AA.esc(units[j.unitId] || '') + '</span> <span class="badge">' + AA.esc(j.type) + '</span>' +
        '<p class="mt">' + AA.esc(j.summary) + '</p><span class="go">شرح شغل و درخواست ←</span></a>';
    }).join('') : '<p>در حال حاضر فرصت فعالی وجود ندارد.</p>';
  });
})();
