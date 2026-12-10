/* Netra Jyoti — motion & interactions */
(function () {
  var PHONE = '917985882699';
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasG = typeof window.gsap !== 'undefined';
  var desktop = window.matchMedia('(min-width: 941px)').matches;

  /* ---------- OPD live status (Mon–Sat till 5 PM, Sunday closed) ---------- */
  function opdStatus() {
    var now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    var d = now.getDay(), h = now.getHours();
    if (d === 0) return { open: false, t: 'Closed today (Sunday) · रविवार बंद' };
    if (h < 17) return { open: true, t: 'Open today · until 5:00 PM' };
    return { open: false, t: d === 6 ? 'Closed now · opens Monday' : 'Closed now · opens tomorrow' };
  }
  document.querySelectorAll('[data-status]').forEach(function (el) {
    var s = opdStatus();
    el.classList.toggle('closed', !s.open);
    el.querySelector('span').textContent = s.t;
  });
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- mobile nav ---------- */
  var burger = document.querySelector('.burger');
  if (burger) burger.addEventListener('click', function () {
    doc.classList.toggle('nav-open');
    burger.setAttribute('aria-expanded', doc.classList.contains('nav-open'));
  });

  /* ---------- appointment form -> WhatsApp ---------- */
  document.querySelectorAll('form[data-wa]').forEach(function (form) {
    form.querySelectorAll('select').forEach(function (sel) { sel.parentNode.classList.add('sel'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = new FormData(form), g = function (k) { return f.get(k) || ''; };
      var msg = 'Hello Netra Jyoti Eye Hospital, I would like to book an appointment.\nनमस्ते, मुझे अपॉइंटमेंट चाहिए।\n\nName / नाम: ' + g('name') + '\nMobile: ' + g('phone') +
        '\nConcern / समस्या: ' + g('issue') + (g('date') ? '\nPreferred date: ' + g('date') : '') + (g('note') ? '\nNote: ' + g('note') : '');
      window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(msg), '_blank');
    });
  });

  /* ---------- video autoplay safety ---------- */
  document.querySelectorAll('video[autoplay]').forEach(function (v) {
    v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {});
  });

  /* ---------- interactive eye (iris follows pointer) ---------- */
  var iris = document.querySelector('.eye-svg .iris');
  if (iris && !reduce) {
    var stage = document.querySelector('.eye-stage');
    window.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var a = Math.atan2(dy, dx), dist = Math.min(Math.hypot(dx, dy) / 12, 26);
      var x = Math.cos(a) * dist, y = Math.sin(a) * dist * 0.6;
      if (hasG) gsap.to(iris, { x: x, y: y, duration: 0.6, ease: 'power3.out' });
      else iris.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    });
    // blink
    var lids = document.querySelector('.eye-svg .lids');
    if (lids && hasG) {
      (function blink() {
        gsap.timeline({ onComplete: function () { setTimeout(blink, 2500 + Math.random() * 3000); } })
          .to(lids, { scaleY: 0.05, transformOrigin: '50% 50%', duration: 0.12, ease: 'power2.in' })
          .to(lids, { scaleY: 1, duration: 0.18, ease: 'power2.out' });
      })();
    }
  }

  /* ---------- custom cursor + magnetic buttons ---------- */
  var cur = document.querySelector('.cursor');
  if (cur && hasG && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var qx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
    var qy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
    window.addEventListener('pointermove', function (e) { qx(e.clientX); qy(e.clientY); });
    document.querySelectorAll('a,button,.svc,summary').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cur.classList.add('big'); });
      el.addEventListener('mouseleave', function () { cur.classList.remove('big'); });
    });
    document.querySelectorAll('.btn').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.4 });
      });
      b.addEventListener('mouseleave', function () { gsap.to(b, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,.4)' }); });
    });
  }

  /* ---------- page transition ---------- */
  var curtain = document.querySelector('.curtain');
  document.querySelectorAll('a[href$=".html"], a[href="/"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || a.target === '_blank' || !hasG || !curtain) return;
      var href = a.getAttribute('href');
      e.preventDefault();
      doc.classList.remove('nav-open');
      gsap.fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: 'power4.inOut', onComplete: function () { location.href = href; } });
    });
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted && curtain && hasG) gsap.set(curtain, { yPercent: 100 }); });

  /* ---------- header hide on scroll ---------- */
  var hdr = document.querySelector('.hdr'), lastY = 0;
  function onScroll(y) {
    if (!hdr) return;
    hdr.classList.toggle('solid', y > 60);
    hdr.classList.toggle('hide', y > lastY && y > 300 && !doc.classList.contains('nav-open'));
    lastY = y;
  }

  if (!hasG || reduce) {
    doc.classList.add('loaded');
    window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll (Lenis) ---------- */
  var lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', function (e) { ScrollTrigger.update(); onScroll(e.scroll); });
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) { var t = document.querySelector(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -80 }); } });
    });
  } else {
    window.addEventListener('scroll', function () { onScroll(window.scrollY); }, { passive: true });
  }

  /* ---------- preloader + intro ---------- */
  var loader = document.querySelector('.loader');
  var intro = gsap.timeline({ paused: true });
  intro
    .from('.hdr-in', { y: -30, opacity: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform,opacity' }, 0)
    .from('[data-split] .line-mask>span', { yPercent: 110, duration: 1.1, stagger: 0.12, ease: 'power4.out' }, 0.1)
    .from('[data-fade]', { y: 30, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 0.45)
    .from('.hero-media video, .hero-media img', { scale: 1.25, duration: 2.2, ease: 'power3.out' }, 0);

  var seen = false;
  try { seen = sessionStorage.getItem('nj-seen') === '1'; sessionStorage.setItem('nj-seen', '1'); } catch (e) {}

  if (curtain) gsap.set(curtain, { yPercent: 0 });
  if (loader && !seen) {
    gsap.set(curtain, { yPercent: 100 });
    var lt = gsap.timeline({ onComplete: function () { doc.classList.add('loaded'); } });
    lt.from('.loader .lid-top', { attr: { d: 'M10 50 Q60 50 110 50' }, duration: 0.9, ease: 'power3.inOut' })
      .from('.loader .lid-bot', { attr: { d: 'M10 50 Q60 50 110 50' }, duration: 0.9, ease: 'power3.inOut' }, '<')
      .from('.loader .pupil', { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(2)' }, '-=.3')
      .from('.loader small', { opacity: 0, y: 10, duration: 0.5 }, '<')
      .to('.loader', { yPercent: -100, duration: 0.9, ease: 'power4.inOut', delay: 0.4 })
      .add(function () { intro.play(); }, '-=.5');
  } else {
    doc.classList.add('loaded');
    if (curtain) gsap.to(curtain, { yPercent: -100, duration: 0.7, ease: 'power4.inOut', onComplete: function () { gsap.set(curtain, { yPercent: 100 }); } });
    intro.play(0.15);
  }

  /* ---------- scroll reveals ---------- */
  // CSS hover transitions fight GSAP; switch them off while a reveal runs
  function noTrans(els) { els.forEach(function (e) { e.style.transition = 'none'; }); }
  function restore(els) { els.forEach(function (e) { e.style.transition = ''; }); }
  gsap.utils.toArray('[data-reveal]').forEach(function (el) {
    noTrans([el]);
    gsap.from(el, { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity', onComplete: function () { restore([el]); }, scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.utils.toArray('[data-stagger]').forEach(function (wrap) {
    var kids = gsap.utils.toArray(wrap.children).filter(function (k) { return !k.classList.contains('rail'); });
    noTrans(kids);
    gsap.from(kids, { y: 50, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity', onComplete: function () { restore(kids); }, scrollTrigger: { trigger: wrap, start: 'top 85%' } });
  });
  gsap.utils.toArray('[data-lines]').forEach(function (el) {
    gsap.from(el.querySelectorAll('.line-mask>span'), { yPercent: 110, duration: 1, stagger: 0.1, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  // parallax images
  gsap.utils.toArray('[data-parallax]').forEach(function (img) {
    gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  // inner page hero zoom-out
  gsap.utils.toArray('.phero .hero-media img').forEach(function (img) {
    gsap.to(img, { scale: 1, duration: 2, ease: 'power3.out' });
    gsap.to(img, { yPercent: 15, ease: 'none', scrollTrigger: { trigger: '.phero', start: 'top top', end: 'bottom top', scrub: true } });
  });
  // home hero visual: arch reveal, floating cards pop, gentle scroll parallax
  var vis = document.querySelector('[data-visual]');
  if (vis) {
    intro.fromTo(vis.querySelector('.arch'), { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 36px 36px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 36px 36px)', duration: 1.4, ease: 'power4.inOut', clearProps: 'clipPath' }, 0.1)
      .from(vis.querySelector('.arch img'), { scale: 1.3, duration: 1.8, ease: 'power3.out' }, 0.1)
      .from(vis.querySelectorAll('.fcard'), { scale: 0.6, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'back.out(1.8)', clearProps: 'transform,opacity' }, 0.9)
      .from(vis.querySelector('.ring'), { scale: 0.7, opacity: 0, duration: 1.2, ease: 'power3.out' }, 0.3);
    if (desktop) {
      gsap.to(vis.querySelector('.arch'), { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero2', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to(vis.querySelectorAll('.fcard'), { yPercent: -60, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: '.hero2', start: 'top top', end: 'bottom top', scrub: true } });
    }
  }
  // counters
  gsap.utils.toArray('[data-count]').forEach(function (el) {
    var end = +el.getAttribute('data-count'), o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' }, onUpdate: function () { el.textContent = Math.round(o.v); } });
  });

  /* ---------- horizontal services (desktop pin) ---------- */
  var hs = document.querySelector('.hs');
  if (hs && desktop) {
    var track = hs.querySelector('.hs-track');
    gsap.to(track, {
      x: function () { return -(track.scrollWidth - window.innerWidth + 40); },
      ease: 'none',
      scrollTrigger: { trigger: hs, start: 'top top', end: function () { return '+=' + (track.scrollWidth - window.innerWidth); }, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
    });
  }

  /* ---------- video frame expand ---------- */
  var vf = document.querySelector('.vframe');
  if (vf && desktop) {
    gsap.to(vf, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: vf, start: 'top 85%', end: 'top 10%', scrub: true } });
    gsap.from('.vtext > *', { y: 40, opacity: 0, stagger: 0.12, duration: 1, scrollTrigger: { trigger: vf, start: 'top 30%' } });
  }

  /* ---------- process rail ---------- */
  var rail = document.querySelector('.steps .rail i');
  if (rail) gsap.to(rail, { width: '100%', ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 75%', end: 'bottom 60%', scrub: true } });

  /* ---------- footer big text ---------- */
  var big = document.querySelector('.ftr .big');
  if (big) gsap.fromTo(big, { xPercent: 5 }, { xPercent: -25, ease: 'none', scrollTrigger: { trigger: '.ftr', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
