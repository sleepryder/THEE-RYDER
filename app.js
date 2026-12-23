(function () {
  var S = window.SITE;
  var EXT = 'jpg';                       // расширение картинок проектов
  var app = document.getElementById('app');

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function projImg(folder, n, ext) { return 'images/' + folder + '/' + pad(n) + '.' + (ext || EXT); }

  function h(tag, attrs) {
    var e = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'style') e.setAttribute('style', v);
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    }
    return e;
  }

  function img(src, alt) {
    var i = h('img', { src: src, alt: alt || '', loading: 'lazy' });
    i.addEventListener('error', function () { i.style.visibility = 'hidden'; });
    return i;
  }

  /* ---------- шапка и футер ---------- */
  function header(active) {
    var menu = h('div', { class: 'overlay' },
      h('div', { class: 'top' }, h('a', { class: 'brand', href: '#/', text: S.name }),
        h('button', { text: 'Close', onclick: function () { menu.classList.remove('open'); } })),
      h('nav', null,
        h('a', { href: '#/work', text: 'Work', onclick: close }),
        h('a', { href: '#/info', text: 'Info', onclick: close }),
        h('a', { href: '#/contact', text: 'Contact', onclick: close })));
    function close() { menu.classList.remove('open'); }
    var hd = h('header', { class: 'hd' },
      h('a', { class: 'brand', href: '#/', text: S.name }),
      h('nav', { class: 'nav' },
        workMenu(active === 'work'),
        navLink('Info', '#/info', active === 'info'),
        navLink('Contact', '#/contact', active === 'contact')),
      h('button', { class: 'menu-btn', text: 'Menu', onclick: function () { menu.classList.add('open'); } }));
    var f = document.createDocumentFragment();
    f.appendChild(hd); f.appendChild(menu);
    return f;
  }
  function workMenu(on) {
    var list = h('div', { class: 'dd-list' });
    S.order.forEach(function (slug) {
      list.appendChild(h('a', { href: '#/p/' + slug, text: S.projects[slug].name }));
    });
    list.addEventListener('click', function () { dd.classList.remove('open'); });
    var dd = h('div', { class: 'dd' }, navLink('Work', '#/work', on), list);
    return dd;
  }
  function navLink(t, href, on) { return h('a', { href: href, class: on ? 'on' : '', text: t }); }

  function footer() {
    return h('footer', { class: 'ft' },
      h('div', { class: 'c', text: '© ' + S.name }),
      h('div', { class: 'l' },
        h('a', { href: S.links.instagram, target: '_blank', rel: 'noopener', text: 'Instagram' }),
        h('a', { href: S.links.behance, target: '_blank', rel: 'noopener', text: 'Behance' }),
        h('a', { href: 'mailto:' + S.email, text: S.email })));
  }

  function page(active, content) {
    app.innerHTML = '';
    app.appendChild(header(active));
    var m = h('main', null);
    if (Array.isArray(content)) content.forEach(function (c) { m.appendChild(c); }); else m.appendChild(content);
    app.appendChild(m);
    app.appendChild(footer());
    window.scrollTo(0, 0);
  }

  /* ---------- главная ---------- */
  function home() {
    document.title = 'Thee Ryder';
    app.innerHTML = '';
    function enter() { location.hash = '#/work'; }
    var d = h('div', { class: 'home', role: 'link', tabindex: '0', 'aria-label': 'Enter site', style: "background-image:url('" + S.home.image + "')", onclick: enter,
      onkeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(); } } },
      h('span', { class: 'big', text: S.home.left }),
      h('span', { class: 'hint', text: S.home.hint }),
      h('a', { class: 'big', href: '#/info', text: S.home.right, onclick: function (e) { e.stopPropagation(); } }));
    app.appendChild(d);
  }

  /* ---------- work ---------- */
  function work() {
    document.title = 'Work. Thee Ryder';
    var idx = 0, frame = h('div', { class: 'frame' }), slides = (S.slides || []).slice(), timer = null;
    function show() { frame.innerHTML = ''; if (slides.length) frame.appendChild(img(slides[idx])); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } window.__slideStop = null; }
    function go(d, manual) {
      if (!slides.length) return;
      if (manual) stop();
      idx = (idx + d + slides.length) % slides.length;
      show();
    }
    show();
    slides.forEach(function (u) { var p = new Image(); p.src = u; });
    timer = setInterval(function () { go(1); }, 5000);
    window.__slideStop = stop;
    var slide = h('div', { class: 'slide' },
      h('button', { class: 'arrow prev', 'aria-label': 'Previous', text: '←', onclick: function () { go(-1, true); } }),
      frame,
      h('button', { class: 'arrow next', 'aria-label': 'Next', text: '→', onclick: function () { go(1, true); } }));
    var tx = null;
    slide.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    slide.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1, true); });
    window.__slideKey = function (e) { if (e.key === 'ArrowLeft') go(-1, true); if (e.key === 'ArrowRight') go(1, true); };

    var scatter = h('div', { class: 'scatter' });
    var maxB = 0;
    var mobile = window.matchMedia('(max-width:760px)').matches;
    var tiles = S.tiles.slice();
    if (mobile) {
      tiles.sort(function (a, b) { return S.mobileOrder.indexOf(a.p) - S.mobileOrder.indexOf(b.p); });
    }
    tiles.forEach(function (t) {
      var pr = S.projects[t.p];
      maxB = Math.max(maxB, t.y + t.h + 40);
      var cls = 'tile ' + (t.m[0] === 'wide' ? 'wide' : 'n') + ' ' + t.m[1];
      var el = h('a', { class: cls, href: '#/p/' + t.p, style: '--x:' + t.x + ';--y:' + t.y + ';--w:' + t.w + ';--h:' + t.h },
        h('div', { class: 'im' }),
        h('div', { class: 'lb', text: pr.label }));
      (function (box, f) {
        findOne(f, 1).then(function (u) { if (u) box.appendChild(img(u, pr.name)); });
      })(el.firstChild, pr.folder || pr.blocks[0].folder);
      scatter.appendChild(el);
    });
    if (!mobile) scatter.style.height = 'calc(' + maxB + ' * var(--s))';
    page('work', [slide, scatter]);
  }

  /* ---------- галереи ---------- */
  var PATTERN = [1, 2, 3, 2];            // сколько фото в строке, по кругу
  var EXTS = ['webp', 'jpg', 'jpeg', 'png'];
  var found = {};

  function exists(url) {
    return fetch(url, { method: 'HEAD' }).then(function (r) { return r.ok; }, function () { return null; });
  }
  function findOne(folder, n) {
    var i = 0, failed = false;
    function next() {
      if (i >= EXTS.length) return Promise.resolve(failed ? undefined : null);
      var u = projImg(folder, n, EXTS[i++]);
      return exists(u).then(function (ok) {
        if (ok === null) { failed = true; return undefined; }
        return ok ? u : next();
      });
    }
    return next();
  }
  // Находит файлы folder/01.ext, 02.ext ... подряд, пока они есть (ext: webp, jpg, jpeg, png)
  function findImages(folder, fallbackCount, fallbackExt) {
    if (found[folder]) return found[folder];
    var out = [], BATCH = 12, MAX = 120;
    function batch(start) {
      var ps = [];
      for (var n = start; n < start + BATCH && n <= MAX; n++) ps.push(findOne(folder, n));
      return Promise.all(ps).then(function (list) {
        for (var i = 0; i < list.length; i++) {
          if (list[i] === undefined) return 'nofetch';
          if (list[i] === null) return 'done';
          out.push(list[i]);
        }
        return start + BATCH > MAX ? 'done' : batch(start + BATCH);
      });
    }
    found[folder] = batch(1).then(function (st) {
      if (st === 'nofetch' && fallbackCount) {
        out = [];
        for (var n = 1; n <= fallbackCount; n++) out.push(projImg(folder, n, fallbackExt));
      }
      return out;
    });
    return found[folder];
  }

  function gallery(urls, opt) {
    opt = opt || {};
    var g = h('div', { class: 'gal' });
    var left = urls.length, k = 0, at = 0;
    var mob = window.matchMedia('(max-width:760px)').matches;
    var pattern = mob ? [1, 2] : (opt.pattern || PATTERN);
    var start = mob ? [] : (opt.start || []);
    var tail = opt.tail || 0;
    var rowsList = (!mob && opt.rows) ? opt.rows : null;
    while (left > 0) {
      var size;
      if (rowsList) size = Math.min(rowsList[k] || rowsList[rowsList.length - 1], left);
      else if (left <= tail) size = 1;
      else if (k < start.length) size = Math.min(start[k], left - tail);
      else size = Math.min(pattern[(k - start.length) % pattern.length], left - tail);
      k++; left -= size;
      var row = h('div', { class: 'row' + (size >= 3 ? ' many' : '') });
      for (var j = 0; j < size; j++) {
        var url = urls[at++];
        var im = img(url);
        im.removeAttribute('loading');
        var cell = h('div', { class: 'im', style: '--r:1.5' }, im);
        (function (cell, im, url) {
          function setR(w, hh) {
            if (w && hh) cell.style.setProperty('--r', (w / hh).toFixed(4));
          }
          function fit() { setR(im.naturalWidth, im.naturalHeight); }
          im.addEventListener('load', fit);
          if (im.complete) fit();
          var probe = new Image();
          probe.onload = function () { setR(probe.naturalWidth, probe.naturalHeight); };
          probe.src = url;
          if (probe.complete) setR(probe.naturalWidth, probe.naturalHeight);
        })(cell, im, url);
        row.appendChild(cell);
      }
      g.appendChild(row);
    }
    return g;
  }

  function credits(pr) {
    var cols = h('div', { class: 'cols', style: '--n:' + pr.credits.length });
    pr.credits.forEach(function (c) {
      cols.appendChild(h('div', null, h('div', { class: 'lab', text: c[0] }), h('div', { class: 'tx pre', text: c[1] })));
    });
    return h('section', { class: 'cred' }, h('h2', { text: pr.name }), cols);
  }

  function endRow(slug) {
    var order = S.order, i = order.indexOf(slug);
    var next = order[(i + 1) % order.length];
    return h('div', { class: 'endrow' },
      h('a', { href: '#/', text: 'Home' }),
      h('a', { href: '#/p/' + next, text: S.projects[next].name + ' →' }));
  }

  /* ---------- проект ---------- */
  var routeToken = 0;
  function project(slug) {
    var pr = S.projects[slug];
    if (!pr) { location.hash = '#/work'; return; }
    document.title = pr.name + '. Thee Ryder';
    if (slug === 'univ') return university(slug, pr);
    var token = routeToken;
    findImages(pr.folder, pr.count, pr.ext).then(function (urls) {
      if (token !== routeToken) return;
      var parts = [];
      if (pr.sections) {
        var weights = pr.sections.map(function (x) { return x.count; });
        var sum = weights.reduce(function (a, b) { return a + b; }, 0), at = 0;
        pr.sections.forEach(function (sec, i) {
          var n = i === pr.sections.length - 1 ? urls.length - at : Math.round(urls.length * weights[i] / sum);
          var chunk = urls.slice(at, at + n); at += n;
          var meta = sec.meta ? sec.meta.replace(/\d+ photographs/, chunk.length + ' photographs') : null;
          parts.push(h('section', { class: 'arch' + (i === 0 ? ' first' : '') },
            h('div', { class: 'hdr' }, h('h2', { text: sec.title }), meta ? h('div', { class: 'meta', text: meta }) : null),
            gallery(chunk)));
        });
      } else {
        var g = gallery(urls, { pattern: pr.pattern, start: pr.patternStart, tail: pr.tail, rows: pr.rows }); g.classList.add('proj-top'); parts.push(g);
      }
      parts.push(credits(pr), endRow(slug));
      page('work', parts);
    });
  }

  function university(slug, pr) {
    var token = routeToken;
    Promise.all(pr.blocks.map(function (b) {
      return b.folder ? findImages(b.folder, b.count, b.ext) : Promise.resolve([]);
    })).then(function (lists) {
      if (token !== routeToken) return;
      var parts = [h('p', { class: 'u-intro', text: pr.intro })];
      pr.blocks.forEach(function (b, bi) {
        var hd = h('div', { class: 'u-hd' }, h('h2', { text: b.title }), b.year ? h('div', { class: 'yr', text: b.year }) : null);
        var meta = h('div', { class: 'u-meta' });
        b.meta.forEach(function (m) { meta.appendChild(h('div', { class: 'r' }, h('div', { class: 'k', text: m[0] }), h('div', { class: 'v', text: m[1] }))); });
        parts.push(h('section', { class: 'u-block' }, hd, lists[bi].length ? gallery(lists[bi]) : null,
          h('div', { class: 'u-body' }, meta, h('div', { class: 'u-text pre', text: b.text }))));
      });
      parts.push(endRow(slug));
      page('work', parts);
    });
  }

  /* ---------- info ---------- */
  function info() {
    document.title = 'Info. Thee Ryder';
    var I = S.info, parts = [];
    parts.push(h('div', { class: 'i-top' },
      h('div', { class: 'i-bio pre', text: I.bio }),
      h('div', { class: 'i-links' },
        h('a', { href: S.links.instagram, target: '_blank', rel: 'noopener', text: 'Instagram @theeryder' }),
        h('a', { href: S.links.behance, target: '_blank', rel: 'noopener', text: 'Behance' }),
        h('a', { href: 'mailto:' + S.email, text: S.email }))));
    I.sections.forEach(function (sec) {
      var grid = h('div', { class: 'grid' + (sec.plain ? ' plain' : '') });
      sec.items.forEach(function (it) {
        if (sec.plain) grid.appendChild(h('div', { class: 'cell' }, h('div', { class: 't', text: it })));
        else if (sec.pair) grid.appendChild(h('div', { class: 'cell pair' }, h('div', { class: 'd', text: it[0] }), h('div', { class: 't', text: it[1] })));
        else grid.appendChild(h('div', { class: 'cell' }, h('div', { class: 'd', text: it[0] }), h('div', { class: 't', text: it[1] }), it[2] ? h('div', { class: 's', text: it[2] }) : null));
      });
      parts.push(h('section', { class: 'sec' }, h('h2', { text: sec.title }), grid));
    });
    page('info', parts);
  }

  /* ---------- contact ---------- */
  function fitMail() {
    var m = document.querySelector('.contact .mail');
    if (!m) return;
    var box = m.parentNode, avail = box.clientWidth - parseFloat(getComputedStyle(box).paddingLeft) - parseFloat(getComputedStyle(box).paddingRight);
    m.style.fontSize = '60px';
    var size = Math.floor(60 * avail / m.scrollWidth);
    m.style.fontSize = Math.min(size, 140) + 'px';
  }
  window.addEventListener('resize', fitMail);
  function contact() {
    document.title = 'Contact. Thee Ryder';
    page('contact', h('div', { class: 'contact' },
      h('a', { class: 'mail', href: 'mailto:' + S.email, text: S.email }),
      h('div', { class: 'row3' },
        h('a', { href: S.links.instagram, target: '_blank', rel: 'noopener', text: '@theeryder' }),
        h('a', { href: S.links.behance, target: '_blank', rel: 'noopener', text: 'Design cases' }),
        h('a', { href: S.links.web, text: 'theeryder.com' }))));
    fitMail();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitMail);
  }

  /* ---------- маршрутизация ---------- */
  function route() {
    routeToken++;
    window.__slideKey = null;
    if (window.__slideStop) window.__slideStop();
    var hsh = location.hash.replace(/^#\/?/, '');
    var p = hsh.split('/');
    if (!hsh || hsh === '') { if (location.hash) history.replaceState(null, '', location.pathname + location.search); return home(); }
    if (p[0] === 'work') return work();
    if (p[0] === 'info') return info();
    if (p[0] === 'contact') return contact();
    if (p[0] === 'p' && p[1]) return project(p[1]);
    return home();
  }
  window.addEventListener('hashchange', route);
  window.addEventListener('keydown', function (e) { if (window.__slideKey) window.__slideKey(e); });
  route();
})();
