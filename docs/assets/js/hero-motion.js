/* Abadis Academy — hero motion, matched to abadis-med.com:
   1) inner-page heroes there play a muted looping background video (autoplay, playsinline) that fades in over the poster;
   2) the slogan rotator on About/impact heroes cycles short lines every 1.5s and pauses off-screen.
   Entrance (staggered rise) is pure CSS, like .fp-rise on the abadis-med.com home hero.
   prefers-reduced-motion: reduce -> no video, no cycling; the still photo and all lines stay visible. */
(function () {
  'use strict';
  var heroes = Array.prototype.slice.call(document.querySelectorAll('.ab-hero'));
  if (!heroes.length) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Resolve asset base from this script's own URL so it works on the root site and under /abadis-academy-preview/.
  var me = document.currentScript || document.querySelector('script[src*="hero-motion.js"]');
  var base = me ? me.src.replace(/assets\/js\/hero-motion\.js.*$/, '') : '/abadis-academy-preview/';

  heroes.forEach(function (hero) {
    var media = hero.querySelector('.ab-hero-media');
    var img = media && media.querySelector('.ab-hero-bg');
    if (!media || !img || reduce) return;
    var name = (img.getAttribute('src') || '').split('/').pop().replace(/\.webp.*$/, '');
    if (!name) return;
    var v = document.createElement('video');
    v.className = 'ab-hero-video';
    v.muted = true; v.defaultMuted = true;
    v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.setAttribute('disablepictureinpicture', ''); v.setAttribute('preload', 'metadata');
    v.setAttribute('tabindex', '-1'); v.setAttribute('aria-hidden', 'true');
    v.poster = img.currentSrc || img.src;
    var s = document.createElement('source');
    s.src = base + 'assets/img/hero/' + name + '.mp4?v=10';
    s.type = 'video/mp4';
    v.appendChild(s);
    v.addEventListener('playing', function () { v.classList.add('is-playing'); hero.classList.add('has-video'); });
    v.addEventListener('error', function () { v.remove(); hero.classList.remove('has-video'); }, true);
    s.addEventListener('error', function () { v.remove(); hero.classList.remove('has-video'); });
    media.appendChild(v);
    var tryPlay = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    tryPlay();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) tryPlay(); else v.pause(); });
      }, { threshold: 0.05 }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tryPlay(); });
  });

  // Slogan rotator
  document.querySelectorAll('.ab-rot').forEach(function (p) {
    var lines = Array.prototype.slice.call(p.querySelectorAll('.ab-rot-line'));
    if (lines.length < 2) return;
    if (reduce) { p.classList.add('ab-rot-static'); return; }
    var idx = 0, timer = null;
    lines.forEach(function (l, i) { l.classList.toggle('is-on', i === 0); });
    function tick() {
      lines[idx].classList.remove('is-on');
      idx = (idx + 1) % lines.length;
      lines[idx].classList.add('is-on');
    }
    function start() { if (!timer) timer = setInterval(tick, 1500); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { en.forEach(function (e) { e.isIntersecting ? start() : stop(); }); }, { threshold: 0.25 }).observe(p);
    } else start();
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  });
})();
