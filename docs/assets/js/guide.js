(function () {
  var out = document.getElementById('out'), E = AA.esc, id = AA.param('id');
  var LABEL = { ready: 'موجود', coming: 'در راه', pending: 'در انتظار', none: 'ندارد' };
  AA.me().then(function (u) {
    if (!u) { location.replace(AA.loginUrl()); return; }
    JG.load().then(function (d) {
      var r = d.roles.filter(function (x) { return x.id === id; })[0];
      if (!r) { out.innerHTML = '<p class="notice err">این سمت شغلی پیدا نشد.</p>' + JG.side(d); return; }
      var x = JG.unit(d, r.unit);
      document.title = 'راهنمای ' + r.title + ' — آکادمی آبادیس';
      document.getElementById('rt').textContent = r.title;
      document.getElementById('ru').innerHTML = '<span class="jg-badge on-dark">واحد ' + E(x.title) + '</span>';
      document.getElementById('hero').setAttribute('style', '--uc:' + x.color + ';--ut:' + x.tint);
      var menu = '<aside class="jg-side jg-secmenu" ' + JG.vars(x) + ' aria-label="بخش‌های راهنما"><h2>' + E(r.title) + '</h2><div role="tablist" aria-orientation="vertical">' + d.sections.map(function (s, i) {
        return '<button type="button" role="tab" id="t-' + s.id + '" data-s="' + s.id + '" aria-selected="' + (i === 0) + '">' + JG.icon(s.id, 22) + '<span>' + E(s.title) + '</span><i class="st st-' + r.items[s.id].state + '"></i></button>';
      }).join('') + '</div></aside>';
      var panels = d.sections.map(function (s, i) {
        var it = r.items[s.id];
        return '<section class="jg-panel' + (i ? ' hidden' : '') + '" data-p="' + s.id + '" role="tabpanel" aria-labelledby="t-' + s.id + '" ' + JG.vars(x) + '>' +
          '<div class="jg-ph">' + JG.icon(s.id, 26) + '<h2>' + E(s.title) + '</h2></div>' +
          (it.title ? '<p class="jg-ttl">' + E(it.title) + '</p>' : '') +
          '<p class="jg-status st-' + it.state + '"><span class="jg-pill">' + E(LABEL[it.state]) + '</span> ' + E(it.status) + '</p>' +
          (it.state === 'ready' || it.state === 'coming' ? '<p class="meta">فایل پس از دریافت از منابع انسانی در همین بخش قرار می‌گیرد.</p>' : '') + '</section>';
      }).join('');
      out.innerHTML = '<div class="jg-layout">' + menu + '<div class="jg-main">' + panels + '<div class="jg-other"><h3>سایر سمت‌ها</h3>' + JG.side(d, r.id) + '</div></div></div>';
      var tabs = out.querySelectorAll('[data-s]');
      function sel(k) {
        tabs.forEach(function (t) { t.setAttribute('aria-selected', t.getAttribute('data-s') === k ? 'true' : 'false'); });
        out.querySelectorAll('[data-p]').forEach(function (p) { p.classList.toggle('hidden', p.getAttribute('data-p') !== k); });
      }
      tabs.forEach(function (t) { t.addEventListener('click', function () { sel(t.getAttribute('data-s')); history.replaceState(null, '', '#' + t.getAttribute('data-s')); }); });
      var h = location.hash.slice(1); if (d.sections.some(function (s) { return s.id === h; })) sel(h);
    });
  });
})();
