(function () {
  var out = document.getElementById('out'), E = AA.esc, id = AA.param('id');
  var LABEL = { ready: 'موجود', coming: 'در راه', pending: 'در انتظار', none: 'ندارد' };
  var FA = function (s) { return String(s).replace(/[0-9]/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'[+c]; }); };
  var LOCK = '<svg class="jg-lock" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  function files(s, it) {
    if (!it.files || !it.files.length) return '';
    var isVideo = s.id === 'video';
    return '<ol class="jg-files' + (isVideo ? ' is-video' : ' is-doc') + '">' + it.files.map(function (f, i) {
      var meta = isVideo
        ? '<span class="jg-dur" dir="ltr" aria-label="مدت ' + E(FA(f.duration)) + '">' + E(FA(f.duration)) + '</span>'
        : '<span class="jg-dur">' + E(f.type || 'PDF') + (f.pages ? ' · ' + E(FA(f.pages)) + ' صفحه' : '') + '</span>';
      return '<li class="jg-file"><span class="jg-num" aria-hidden="true">' + (isVideo ? JG.icon('video', 18) : JG.icon(s.id, 18)) + '<b>' + E(FA(i + 1)) + '</b></span>' +
        '<span class="jg-fname">' + E(f.title) + '</span>' + meta +
        '<span class="jg-priv" title="' + E(it.accessNote || 'خصوصی · داخلی') + '">' + LOCK + '<span>خصوصی · داخلی</span></span></li>';
    }).join('') + '</ol>';
  }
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
        var n = (r.items[s.id].files || []).length;
        return '<button type="button" role="tab" id="t-' + s.id + '" data-s="' + s.id + '" aria-selected="' + (i === 0) + '">' + JG.icon(s.id, 22) + '<span>' + E(s.title) + '</span>' + (n && s.id === 'video' ? '<b class="jg-cnt">' + E(FA(n)) + '</b>' : '') + '<i class="st st-' + r.items[s.id].state + '"></i></button>';
      }).join('') + '</div></aside>';
      var panels = d.sections.map(function (s, i) {
        var it = r.items[s.id], has = it.files && it.files.length;
        var note = has && it.accessNote ? '<p class="jg-access">' + LOCK + '<span>' + E(it.accessNote) + '</span></p>'
          : (it.state === 'ready' || it.state === 'coming' ? '<p class="meta">فایل پس از دریافت از منابع انسانی در همین بخش قرار می‌گیرد.</p>' : '');
        return '<section class="jg-panel' + (i ? ' hidden' : '') + '" data-p="' + s.id + '" role="tabpanel" aria-labelledby="t-' + s.id + '" ' + JG.vars(x) + '>' +
          '<div class="jg-ph">' + JG.icon(s.id, 26) + '<h2>' + E(s.title) + '</h2></div>' +
          (it.title && !(has && s.id !== 'video') ? '<p class="jg-ttl">' + E(it.title) + '</p>' : '') +
          '<p class="jg-status st-' + it.state + '"><span class="jg-pill">' + E(LABEL[it.state]) + '</span> ' + E(it.status) + '</p>' +
          files(s, it) + note + '</section>';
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
