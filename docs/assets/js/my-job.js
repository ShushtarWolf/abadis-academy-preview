(function () {
  var out = document.getElementById('out'), um = document.getElementById('units'), E = AA.esc;
  var FA = function (s) { return String(s).replace(/[0-9]/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'[+c]; }); };
  // Real content counts per role (videos / documents received), from job-guide.json.
  function summary(d, r) {
    var parts = d.sections.map(function (s) {
      var it = r.items[s.id], n = (it.files || []).length;
      if (!n) return '';
      var t = s.id === 'video' ? FA(n) + ' ویدئو' + (it.totalDuration ? ' · ' + FA(it.totalDuration) : '') : E(s.title) + (n > 1 ? ' (' + FA(n) + ')' : '');
      return '<span>' + t + '</span>';
    }).filter(Boolean);
    return parts.length ? '<span class="jg-sum">' + parts.join('') + '</span>' : '';
  }
  AA.me().then(function (u) {
    if (!u) { location.replace(AA.loginUrl()); return; }
    JG.load().then(function (d) {
      um.innerHTML = '<button type="button" data-f="all" aria-pressed="true">همه واحدها</button>' + d.units.map(function (x) {
        return '<button type="button" data-f="' + x.id + '" aria-pressed="false" ' + JG.vars(x) + '><span class="dot"></span>' + E(x.title) + '</button>';
      }).join('');
      out.innerHTML = '<div class="jg-layout">' + JG.side(d) + '<div class="jg-main"><div class="jg-grid">' + d.roles.map(function (r) {
        var x = JG.unit(d, r.unit);
        return '<a class="jg-card" data-unit="' + r.unit + '" ' + JG.vars(x) + ' href="/abadis-academy-preview/my-job/guide/?id=' + encodeURIComponent(r.id) + '">' +
          '<span class="jg-icon">' + JG.icon(r.icon, 30) + '</span><h3>' + E(r.title) + '</h3><span class="jg-badge">واحد ' + E(x.title) + '</span>' + summary(d, r) + '<span class="go">مشاهدهٔ راهنما ←</span></a>';
      }).join('') + '</div><p class="meta" id="cnt"></p></div></div>';
      var cnt = document.getElementById('cnt');
      function f(k) {
        um.querySelectorAll('[data-f]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === k ? 'true' : 'false'); });
        var n = 0;
        out.querySelectorAll('[data-unit]').forEach(function (c) { var on = k === 'all' || c.getAttribute('data-unit') === k; c.classList.toggle('hidden', !on); if (on && c.classList.contains('jg-card')) n++; });
        cnt.textContent = n + ' سمت شغلی';
      }
      um.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { f(b.getAttribute('data-f')); history.replaceState(null, '', b.getAttribute('data-f') === 'all' ? location.pathname : '#' + b.getAttribute('data-f')); } });
      var h = location.hash.slice(1); f(d.units.some(function (x) { return x.id === h; }) ? h : 'all');
    });
  });
})();
