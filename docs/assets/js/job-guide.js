// Shared helpers for «راهنمای شغل من». Data: /data/job-guide.json (add rows there).
window.JG = (function () {
  var ICONS = {
    sales: '<path d="M4 19h16M6 16V11M10 16V8M14 16v-5M18 16V5"/><path d="M5 9l5-4 4 3 5-4"/>',
    commerce: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
    finance: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 18h8"/>',
    video: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
    instruction: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h4"/>',
    procedure: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="6" cy="18" r="2"/><path d="M8 6h4a4 4 0 0 1 4 4M16 14a4 4 0 0 1-4 4H8"/>',
    checklist: '<path d="M4 6l2 2 3-3M4 13l2 2 3-3M4 20l2 2 3-3"/><path d="M12 7h8M12 14h8M12 21h8"/>'
  };
  function icon(k, size) { return '<svg class="jg-ic" viewBox="0 0 24 24" width="' + (size || 28) + '" height="' + (size || 28) + '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[k] || '') + '</svg>'; }
  function load() { return fetch('/abadis-academy-preview/data/job-guide.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }); }
  function unit(d, id) { return d.units.filter(function (u) { return u.id === id; })[0] || { title: '', color: '#0F625E', tint: '#E9F4F1' }; }
  function vars(u) { return 'style="--uc:' + u.color + ';--ut:' + u.tint + '"'; }
  function side(d, cur) {
    return '<aside class="jg-side" aria-label="سمت‌های شغلی"><h2>سمت‌های شغلی</h2><ul>' + d.roles.map(function (r) {
      var u = unit(d, r.unit);
      return '<li data-unit="' + r.unit + '"><a ' + vars(u) + ' href="/abadis-academy-preview/my-job/guide/?id=' + encodeURIComponent(r.id) + '"' + (r.id === cur ? ' aria-current="page"' : '') + '><span class="dot"></span>' + AA.esc(r.title) + '<small>' + AA.esc(u.title) + '</small></a></li>';
    }).join('') + '</ul></aside>';
  }
  return { icon: icon, load: load, unit: unit, vars: vars, side: side };
})();
