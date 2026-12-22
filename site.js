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

// home page
(function () {
  // home: two rows of square project tiles, as on ziarch.studio. The projects come from the .slide links below them.
  // Each tile stays about 10 seconds; then a project that is not on screen takes its place, or it trades places
  // with another tile. A tile under the mouse stays still.
  var grid = document.querySelector('.tiles');
  if (grid) {
    var STAY = 10000, FADE = 1200;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var shuffle = function (list) {
      for (var i = list.length - 1; i > 0; i--) {
        var r = Math.floor(Math.random() * (i + 1)), t = list[i];
        list[i] = list[r]; list[r] = t;
      }
      return list;
    };
    var waiting = shuffle(Array.prototype.map.call(document.querySelectorAll('.slide'), function (a) {
      return { href: a.getAttribute('href'), name: a.getAttribute('aria-label'), src: a.getAttribute('data-tile') || a.querySelector('img').getAttribute('src') };
    }));
    var total = waiting.length, tiles = [], gridSeen = true;

    var preload = function (p, then) {
      var im = new Image();
      im.alt = '';
      im.onload = function () { then(im); };
      im.onerror = function () { then(null); };
      im.src = p.src;
    };
    var name = function (tile, p) {
      tile.el.href = p.href;
      tile.el.setAttribute('aria-label', p.name + ', view project');
      tile.el.querySelector('.t').textContent = p.name;
    };
    var put = function (tile, p, im) {
      var old = tile.el.querySelectorAll('img');
      tile.project = p;
      // the link and the name change halfway through the fade, when the new picture takes over
      setTimeout(function () { name(tile, p); }, old.length ? FADE / 2 : 0);
      tile.el.insertBefore(im, tile.el.querySelector('.t-cap'));
      im.getBoundingClientRect(); // start from transparent, so the fade runs
      im.classList.add('on');
      tile.fading = true;
      setTimeout(function () { old.forEach(function (o) { o.remove(); }); tile.fading = false; }, FADE + 100);
    };
    var free = function (tile) {
      return tiles.indexOf(tile) > -1 && !tile.busy && !tile.fading && !tile.el.matches(':hover') && tile.el !== document.activeElement;
    };
    var later = function (tile, wait) {
      clearTimeout(tile.timer);
      if (!still) tile.timer = setTimeout(function () { turn(tile); }, wait);
    };
    var stay = function () { return STAY * (0.8 + Math.random() * 0.4); };
    var turn = function (tile) {
      if (tiles.indexOf(tile) < 0) return;
      if (!free(tile)) { later(tile, 2500); return; }
      later(tile, stay());
      if (!gridSeen || document.visibilityState === 'hidden') return;
      var others = tiles.filter(function (o) { return o !== tile && free(o); });
      if (others.length && (!waiting.length || Math.random() < 1 / 3)) {
        var other = others[Math.floor(Math.random() * others.length)], mine = tile.project, theirs = other.project;
        tile.busy = other.busy = true;
        preload(theirs, function (a) {
          preload(mine, function (b) {
            tile.busy = other.busy = false;
            if (a && b && free(tile) && free(other)) { put(tile, theirs, a); put(other, mine, b); later(other, stay()); }
          });
        });
      } else if (waiting.length) {
        var next = waiting.splice(Math.floor(Math.random() * waiting.length), 1)[0];
        tile.busy = true;
        preload(next, function (im) {
          tile.busy = false;
          if (!im || !free(tile)) { waiting.push(next); return; }
          waiting.push(tile.project);
          put(tile, next, im);
        });
      }
    };
    // as many squares as fit across at the height the two rows aim for, and never the same project twice
    var fill = function () {
      var css = getComputedStyle(grid), gap = parseFloat(css.columnGap);
      grid.style.height = css.getPropertyValue('--tiles-h');
      var side = (grid.getBoundingClientRect().height - gap) / 2;
      grid.style.height = '';
      var cols = Math.max(1, Math.min(Math.ceil((grid.clientWidth + gap) / (side + gap)), Math.floor(total / 2)));
      grid.style.setProperty('--cols', cols);
      while (tiles.length > cols * 2) { var gone = tiles.pop(); clearTimeout(gone.timer); gone.el.remove(); waiting.push(gone.project); }
      var added = [];
      while (tiles.length < cols * 2 && waiting.length) {
        var el = document.createElement('a');
        el.className = 'tile';
        el.innerHTML = '<span class="t-cap" aria-hidden="true"><span class="t"></span><span class="v">View Project \u2192</span></span>';
        grid.appendChild(el);
        var tile = { el: el, project: waiting.shift() };
        name(tile, tile.project);
        tiles.push(tile);
        added.push(tile);
      }
      added.forEach(function (tile) {
        var p = tile.project;
        tile.busy = true;
        preload(p, function (im) { tile.busy = false; if (im) put(tile, p, im); });
      });
      // first round: one tile after another, in random order, spread over one stay
      shuffle(added).forEach(function (tile, k) { later(tile, 2000 + STAY * (k + Math.random() * 0.5) / added.length); });
    };
    fill();
    window.addEventListener('resize', fill);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { gridSeen = en[en.length - 1].isIntersecting; }).observe(grid);
  }
})();
