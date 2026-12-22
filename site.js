(function () {
  // mobile menu
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');
  if (burger && menu) {
    var open = function (on) {
      menu.classList.toggle('open', on);
      document.body.classList.toggle('menu-open', on);
      burger.setAttribute('aria-expanded', on ? 'true' : 'false');
    };
    burger.addEventListener('click', function () { open(!menu.classList.contains('open')); });
    menu.querySelectorAll('.close').forEach(function (b) { b.addEventListener('click', function () { open(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(false); });
  }

  // lightbox: artworks, photography and project images (always shows the whole image)
  var anchors = Array.prototype.slice.call(document.querySelectorAll('.masonry .item, .album.item'));
  var figImgs = Array.prototype.slice.call(document.querySelectorAll('.figs figure img, figure.hero img'));
  var box = document.getElementById('lightbox');
  if (!box && (anchors.length || figImgs.length)) {
    box = document.createElement('div');
    box.className = 'lightbox'; box.id = 'lightbox';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Image viewer');
    box.innerHTML = '<button class="close" type="button">Close</button><div class="stage"><img alt=""></div><div class="bar"><span><b class="cap"></b> <span class="meta-line"></span></span><span class="arrows"><button class="prev" type="button">\u2190 Prev</button><button class="next" type="button">Next \u2192</button></span></div>';
    document.body.appendChild(box);
  }
  if (box) {
    var items = anchors.map(function (a) {
      return { el: a, src: a.getAttribute('href'), title: a.dataset.title || '', meta: a.dataset.meta || '' };
    }).concat(figImgs.map(function (im) {
      var fc = im.closest('figure').querySelector('figcaption');
      var t = fc ? fc.textContent.replace(/^\s*\d+\s*/, '') : (im.alt || '');
      im.classList.add('zoomable');
      return { el: im, src: im.currentSrc || im.getAttribute('src') || im.getAttribute('data-src'), title: t, meta: '' };
    }));
    var img = box.querySelector('img');
    var cap = box.querySelector('.cap');
    var meta = box.querySelector('.meta-line');
    var nav = box.querySelector('.arrows');
    var at = -1;
    var show = function (i) {
      if (!items.length) return;
      at = (i + items.length) % items.length;
      var it = items[at];
      img.src = it.src;
      img.alt = it.title;
      cap.textContent = it.title;
      meta.textContent = it.meta;
      nav.style.visibility = items.length > 1 ? 'visible' : 'hidden';
      box.classList.add('open');
      document.body.classList.add('menu-open');
    };
    var hide = function () { box.classList.remove('open'); document.body.classList.remove('menu-open'); img.removeAttribute('src'); };
    items.forEach(function (it, i) { it.el.addEventListener('click', function (e) { e.preventDefault(); show(i); }); });
    box.querySelector('.close').addEventListener('click', hide);
    box.querySelector('.prev').addEventListener('click', function () { show(at - 1); });
    box.querySelector('.next').addEventListener('click', function () { show(at + 1); });
    box.addEventListener('click', function (e) { if (e.target === box || e.target.classList.contains('stage')) hide(); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') hide();
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
    var sx = null;
    box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50 && items.length > 1) show(at + (dx < 0 ? 1 : -1));
    });
  }

  // home: keep the header readable over light images by sampling nothing — just a subtle gradient; fade slides in as they arrive
  var slides = document.querySelectorAll('.slide img');
  if (slides.length && 'IntersectionObserver' in window) {
    slides.forEach(function (im) {
      if (!im.complete) { im.style.opacity = '0'; im.style.transition = 'opacity .6s ease'; im.addEventListener('load', function () { im.style.opacity = '1'; }); }
    });
  }
})();

(function () {
  var albums = Array.prototype.slice.call(document.querySelectorAll('.album'));
  albums.forEach(function (al) {
    var imgs = Array.prototype.slice.call(al.querySelectorAll('.album-stage img'));
    if (!imgs.length) return;
    var cap = al.querySelector('.album-cap .c'), idx = al.querySelector('.album-cap .i');
    var at = 0, timer = null, paused = false, seen = false;
    var two = function (n) { return n < 10 ? '0' + n : '' + n; };
    var load = function (i) { var im = imgs[(i + imgs.length) % imgs.length]; if (!im.getAttribute('src')) im.setAttribute('src', im.getAttribute('data-src')); };
    var show = function (i) {
      at = (i + imgs.length) % imgs.length;
      load(at); load(at + 1);
      imgs.forEach(function (im, k) { im.classList.toggle('on', k === at); });
      if (cap) cap.textContent = imgs[at].alt;
      if (idx) idx.textContent = two(at + 1) + ' / ' + two(imgs.length);
    };
    var run = function () {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { if (!paused && seen && document.visibilityState !== 'hidden') show(at + 1); }, 4000);
    };
    al.querySelector('.a-prev').addEventListener('click', function (e) { e.stopPropagation(); show(at - 1); run(); });
    al.querySelector('.a-next').addEventListener('click', function (e) { e.stopPropagation(); show(at + 1); run(); });
    al.addEventListener('mouseenter', function () { paused = true; });
    al.addEventListener('mouseleave', function () { paused = false; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { seen = en[0].isIntersecting; if (seen) show(at); }, { threshold: 0.2 }).observe(al);
    } else { seen = true; show(0); }
    if (cap) cap.textContent = imgs[0].alt;
    if (idx) idx.textContent = '01 / ' + two(imgs.length);
    run();
  });
})();

// interactive film inside a project page: on a wide screen it loads when it comes into view, on a phone after a tap
(function () {
  document.querySelectorAll('.sim-stage').forEach(function (st) {
    var start = function () {
      if (st.querySelector('iframe')) return;
      var f = document.createElement('iframe');
      f.src = st.getAttribute('data-src');
      f.title = 'Worm Erosion v3: interactive 3D film';
      f.allow = 'fullscreen';
      st.textContent = '';
      st.appendChild(f);
    };
    var b = st.querySelector('.sim-start');
    if (b) b.addEventListener('click', start);
    var save = navigator.connection && navigator.connection.saveData;
    if (!save && 'IntersectionObserver' in window && window.matchMedia('(min-width: 901px) and (hover: hover)').matches) {
      var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { o.disconnect(); start(); } }, { threshold: 0.25 });
      o.observe(st);
    }
  });
})();

// project pages: the section bar marks where you are; the site header steps aside while you read down
(function () {
  var bar = document.querySelector('.pnav');
  if (!bar) return;
  var root = document.documentElement;
  var links = Array.prototype.slice.call(bar.querySelectorAll('li a'));
  var parts = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var list = bar.querySelector('ol');
  var fill = bar.querySelector('.pnav-bar');
  var header = document.querySelector('.site-header');
  var hero = document.querySelector('.project .hero');
  var end = document.querySelector('.pager');
  var last = window.scrollY, current = -1, tick = false;
  var update = function () {
    tick = false;
    var y = window.scrollY;
    var top = bar.parentNode.offsetTop + bar.offsetTop;
    var stuck = bar.getBoundingClientRect().top <= header.offsetHeight + 1;
    if (Math.abs(y - last) > 6 || y < 80) {
      var up = y < last;
      root.classList.toggle('nav-away', !up && y > 200);
      root.classList.toggle('nav-here', up && stuck && y > 200);
      last = y;
    }
    root.classList.toggle('on-project', stuck);
    if (hero) header.classList.toggle('on-image', hero.getBoundingClientRect().bottom > header.offsetHeight);
    var at = -1;
    parts.forEach(function (p, i) { if (p && p.getBoundingClientRect().top < window.innerHeight * 0.4) at = i; });
    if (at !== current) {
      links.forEach(function (a, i) { if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (at >= 0) list.scrollTo({ left: links[at].offsetLeft - list.offsetLeft - (list.clientWidth - links[at].offsetWidth) / 2, behavior: 'smooth' });
      current = at;
    }
    var from = parts[0] ? parts[0].getBoundingClientRect().top + y : top;
    var to = end.getBoundingClientRect().top + y - window.innerHeight * 0.4;
    fill.style.setProperty('--p', Math.max(0, Math.min(1, (y - from) / (to - from))));
  };
  var ask = function () { if (!tick) { tick = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  update();
  // a link to a section still lands on its heading after fonts and pictures have settled
  var target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) {
    var touched = false;
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (n) { window.addEventListener(n, function () { touched = true; }, { once: true, passive: true }); });
    var settle = function () { if (!touched) target.scrollIntoView({ behavior: 'instant', block: 'start' }); };
    window.addEventListener('load', function () { settle(); setTimeout(settle, 600); });
  }
})();
