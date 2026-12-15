(function () {
  var out = document.getElementById('out');
  AA.me().then(function (u) {
    if (!u) { location.replace(AA.loginUrl()); return; }
    AA.api('/abadis-academy-preview/api/guides').then(function (r) {
      if (!r.ok) { out.innerHTML = '<p class="notice err">' + AA.esc(r.data.error || 'خطا') + '</p>'; return; }
      var g = r.data.guides;
      if (!g.length) {
        out.innerHTML = '<p class="notice info">برای حساب شما (' + AA.esc(AA.roleLabel(u)) + ') راهنمای شغلی تعریف نشده است. اگر همکار آبادیس هستید، با منابع انسانی هماهنگ کنید تا شغل شما به حسابتان اختصاص یابد.</p>';
        return;
      }
      if (g.length === 1 && u.role === 'employee') { location.replace('/abadis-academy-preview/my-job/guide/?id=' + encodeURIComponent(g[0].id)); return; }
      out.innerHTML = '<p>شغل‌هایی که به حساب شما اختصاص داده شده:</p><div class="grid g3">' + g.map(function (x) {
        return '<a class="card" href="/abadis-academy-preview/my-job/guide/?id=' + encodeURIComponent(x.id) + '"><h3>' + AA.esc(x.title) + '</h3>' +
          (x.placeholder ? '<span class="badge ph">محتوای نمونه</span>' : '') + '<span class="go">مشاهدهٔ راهنما ←</span></a>';
      }).join('') + '</div>';
    });
  });
})();
