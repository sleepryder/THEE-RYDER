(function () {
  var S = window.SITE;
  var EXT = 'jpg';                       // расширение картинок проектов
  var app = document.getElementById('app');

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function projImg(folder, n) { return 'images/' + folder + '/' + pad(n) + '.' + EXT; }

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
        navLink('Work', '#/work', active === 'work'),
        navLink('Info', '#/info', active === 'info'),
        navLink('Contact', '#/contact', active === 'contact')),
      h('button', { class: 'menu-btn', text: 'Menu', onclick: function () { menu.classList.add('open'); } }));
    var f = document.createDocumentFragment();
    f.appendChild(hd); f.appendChild(menu);
    return f;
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
    var d = h('div', { class: 'home', style: "background-image:url('" + S.home.image + "')" },
      h('a', { class: 'big', href: '#/work', text: S.home.left }),
      h('a', { class: 'hint', href: '#/work', text: S.home.hint }),
      h('a', { class: 'big', href: '#/info', text: S.home.right }));
    app.appendChild(d);
  }

  /* ---------- work ---------- */
  function work() {
    document.title = 'Work. Thee Ryder';
    var idx = 0, frame = h('div', { class: 'frame' });
    var cur = img(S.slideshow[0]);
    frame.appendChild(cur);
    function go(d) {
      idx = (idx + d + S.slideshow.length) % S.slideshow.length;
      frame.innerHTML = ''; frame.appendChild(img(S.slideshow[idx]));
    }
    var slide = h('div', { class: 'slide' },
      h('button', { class: 'arrow prev', 'aria-label': 'Previous', text: '←', onclick: function () { go(-1); } }),
      frame,
      h('button', { class: 'arrow next', 'aria-label': 'Next', text: '→', onclick: function () { go(1); } }));
    window.__slideKey = function (e) { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); };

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
        h('div', { class: 'im' }, img(t.cover, pr.name)),
        h('div', { class: 'lb', text: pr.label }));
      scatter.appendChild(el);
    });
    if (!mobile) scatter.style.height = 'calc(' + maxB + ' * var(--s))';
    page('work', [slide, scatter]);
  }

  /* ---------- галереи ---------- */
  var PATTERN = [1, 2, 3, 2];            // сколько фото в строке, по кругу
  function gallery(count, folder, counter) {
    var g = h('div', { class: 'gal' });
    var left = count, k = 0;
    while (left > 0) {
      var size = Math.min(PATTERN[k % PATTERN.length], left);
      k++; left -= size;
      var row = h('div', { class: 'row' + (size >= 3 ? ' many' : '') });
      for (var j = 0; j < size; j++) {
        counter.n++;
        var im = img(projImg(folder, counter.n));
        var cell = h('div', { class: 'im', style: '--r:1.5' }, im);
        (function (cell, im) {
          im.addEventListener('load', function () {
            if (im.naturalWidth && im.naturalHeight) cell.style.setProperty('--r', (im.naturalWidth / im.naturalHeight).toFixed(4));
          });
        })(cell, im);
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
    return h('section', { class: 'cred' }, h('h2', { text: 'Credits' }), cols);
  }

  function endRow(slug) {
    var order = S.order, i = order.indexOf(slug);
    var next = order[(i + 1) % order.length];
    return h('div', { class: 'endrow' },
      h('a', { href: '#/', text: 'Home' }),
      h('a', { href: '#/p/' + next, text: S.projects[next].name + ' →' }));
  }

  /* ---------- проект ---------- */
  function project(slug) {
    var pr = S.projects[slug];
    if (!pr) { location.hash = '#/work'; return; }
    document.title = pr.name + '. Thee Ryder';
    var counter = { n: 0 }, parts = [];
    if (slug === 'univ') return university(slug, pr);
    if (pr.sections) {
      pr.sections.forEach(function (s, i) {
        var sec = h('section', { class: 'arch' + (i === 0 ? ' first' : '') },
          h('div', { class: 'hdr' }, h('h2', { text: s.title }), s.meta ? h('div', { class: 'meta', text: s.meta }) : null),
          gallery(s.count, pr.folder, counter));
        parts.push(sec);
      });
    } else {
      var g = gallery(pr.count, pr.folder, counter); g.classList.add('proj-top'); parts.push(g);
    }
    parts.push(credits(pr), endRow(slug));
    page('work', parts);
  }

  function university(slug, pr) {
    var parts = [h('p', { class: 'u-intro', text: pr.intro })];
    pr.blocks.forEach(function (b) {
      var counter = { n: 0 };
      var hd = h('div', { class: 'u-hd' }, h('h2', { text: b.title }), b.year ? h('div', { class: 'yr', text: b.year }) : null);
      var meta = h('div', { class: 'u-meta' });
      b.meta.forEach(function (m) { meta.appendChild(h('div', { class: 'r' }, h('div', { class: 'k', text: m[0] }), h('div', { class: 'v', text: m[1] }))); });
      parts.push(h('section', { class: 'u-block' }, hd, b.count ? gallery(b.count, b.folder, counter) : null,
        h('div', { class: 'u-body' }, meta, h('div', { class: 'u-text pre', text: b.text }))));
    });
    parts.push(endRow(slug));
    page('work', parts);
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
  function contact() {
    document.title = 'Contact. Thee Ryder';
    page('contact', h('div', { class: 'contact' },
      h('a', { class: 'mail', href: 'mailto:' + S.email, text: S.email }),
      h('div', { class: 'row3' },
        h('a', { href: S.links.instagram, target: '_blank', rel: 'noopener', text: '@theeryder' }),
        h('a', { href: S.links.behance, target: '_blank', rel: 'noopener', text: 'Design cases' }),
        h('a', { href: S.links.web, text: 'theeryder.com' }))));
  }

  /* ---------- маршрутизация ---------- */
  function route() {
    window.__slideKey = null;
    var hsh = location.hash.replace(/^#\/?/, '');
    var p = hsh.split('/');
    if (!hsh || hsh === '') return home();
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
