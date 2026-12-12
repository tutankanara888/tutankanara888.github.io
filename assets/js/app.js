(function () {
  'use strict';

  /* ---------- шапка ---------- */
  var head = document.getElementById('head');
  if (head) {
    var onScroll = function () { head.classList.toggle('is-solid', window.scrollY > 24); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- мобильное меню ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- появление блоков ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });
  }

  /* ---------- главы: делегирование (работает и для добавленных из кода) ---------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.chap__head');
    if (!btn || btn.tagName !== 'BUTTON') return;
    var chap = btn.closest('.chap');
    var open = chap.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
  });

  /* ---------- фильтры кейсов ---------- */
  var caseWrap = document.getElementById('cases');
  var caseFilters = document.getElementById('case-filters');
  if (caseWrap && caseFilters) {
    caseFilters.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]');
      if (!b) return;
      caseFilters.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('is-active'); });
      b.classList.add('is-active');
      var f = b.dataset.filter;
      caseWrap.querySelectorAll('.case').forEach(function (card) {
        card.style.display = (f === 'all' || card.dataset.book === f) ? '' : 'none';
      });
    });
  }

  /* ---------- фотофильтры ---------- */
  var grid = document.getElementById('photogrid');
  var kindFilters = document.getElementById('photo-filters');
  var bookFilters = document.getElementById('book-filters');
  var search = document.getElementById('photo-search');
  var state = { kind: 'all', book: 'b1', q: '' };

  function applyPhotoFilters() {
    if (!grid) return;
    grid.querySelectorAll('figure').forEach(function (f) {
      var okKind = state.kind === 'all' || f.dataset.kind === state.kind;
      var okBook = state.book === 'all' || f.dataset.book === state.book;
      var okQ = !state.q || (f.dataset.cap || '').toLowerCase().indexOf(state.q) !== -1;
      f.style.display = (okKind && okBook && okQ) ? '' : 'none';
    });
  }
  if (kindFilters) {
    kindFilters.addEventListener('click', function (e) {
      var b = e.target.closest('[data-kfilter]');
      if (!b) return;
      var wasActive = b.classList.contains('is-active');
      kindFilters.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('is-active'); });
      if (wasActive) {
        state.kind = 'all';
      } else {
        b.classList.add('is-active');
        state.kind = b.dataset.kfilter;
      }
      applyPhotoFilters();
    });
  }
  if (bookFilters) {
    bookFilters.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bfilter]');
      if (!b) return;
      bookFilters.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('is-active'); });
      b.classList.add('is-active');
      state.book = b.dataset.bfilter;
      applyPhotoFilters();
    });
  }
  if (search) {
    search.addEventListener('input', function () {
      state.q = search.value.trim().toLowerCase();
      applyPhotoFilters();
    });
  }
  if (grid) { applyPhotoFilters(); refreshFilterChips(); }

  /* ---------- лайтбокс ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var lbCount = document.getElementById('lb-count');
  var visible = [];
  var index = 0;

  var activeGrid = null;

  function openLb(fig, container) {
    if (!lb) return;
    activeGrid = container || grid;
    visible = Array.prototype.slice.call(activeGrid.querySelectorAll('figure')).filter(function (f) {
      return f.style.display !== 'none';
    });
    index = visible.indexOf(fig);
    renderLb();
    lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }
  function renderLb() {
    var fig = visible[index];
    if (!fig) return;
    var img = fig.querySelector('img');
    var src = fig.dataset.full || img.getAttribute('src');
    if (!fig.dataset.full && src.indexOf('/thumb/') !== -1) src = src.replace('/thumb/', '/full/');
    lbImg.src = src;
    lbImg.alt = img.alt || '';
    lbCap.textContent = fig.dataset.cap || '';
    lbCount.textContent = (index + 1) + ' / ' + visible.length;
  }
  function closeLb() {
    if (!lb) return;
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    lbImg.removeAttribute('src');
  }
  function step(d) {
    if (!visible.length) return;
    index = (index + d + visible.length) % visible.length;
    renderLb();
  }
  function bindGallery(container) {
    container.addEventListener('click', function (e) {
      var fig = e.target.closest('figure');
      if (fig) openLb(fig, container);
    });
    container.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        var fig = e.target.closest('figure');
        if (fig) { e.preventDefault(); openLb(fig, container); }
      }
    });
  }
  if (grid) bindGallery(grid);
  if (lb) {
    document.getElementById('lb-close').addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb__img')) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });
  }

  /* ============================================================
     Доступ по коду — целиком в браузере.
     Главы 5+ лежат в data/locked.json, зашифрованном AES-GCM;
     ключ выводится из кода через PBKDF2.
     ============================================================ */
  var SN = (function () {
    var BASE = location.pathname.indexOf('/private/') !== -1 ? '../' : '';
    var DATA_URL = BASE + 'data/locked.json';
    var STORE = 'sn_key';
    var cached = null;

    function toBytes(b64) {
      return Uint8Array.from(atob(b64), function (c) { return c.charCodeAt(0); });
    }

    function load() {
      if (cached) return Promise.resolve(cached);
      return fetch(DATA_URL, { cache: 'no-store' }).then(function (r) {
        if (!r.ok) throw new Error('data');
        return r.json();
      }).then(function (j) { cached = j; return j; });
    }

    function derive(code, salt, iterations) {
      var enc = new TextEncoder();
      return crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey'])
        .then(function (base) {
          return crypto.subtle.deriveKey(
            { name: 'PBKDF2', salt: toBytes(salt), iterations: iterations, hash: 'SHA-256' },
            base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
        });
    }

    function dec(key, d) {
      return crypto.subtle.decrypt({ name: 'AES-GCM', iv: toBytes(d.iv) }, key, toBytes(d.data))
        .then(function (buf) { return JSON.parse(new TextDecoder().decode(buf)); });
    }

    function unlock(code) {
      return load().then(function (d) {
        return derive(code, d.salt, d.iterations).then(function (key) {
          return dec(key, d).then(function (data) {
            return crypto.subtle.exportKey('raw', key).then(function (raw) {
              localStorage.setItem(STORE, btoa(String.fromCharCode.apply(null, new Uint8Array(raw))));
              return data;
            });
          });
        });
      });
    }

    function stored() {
      var s = localStorage.getItem(STORE);
      if (!s) return Promise.resolve(null);
      return load().then(function (d) {
        return crypto.subtle.importKey('raw', toBytes(s), { name: 'AES-GCM' }, false, ['decrypt'])
          .then(function (key) { return dec(key, d); });
      }).catch(function () { localStorage.removeItem(STORE); return null; });
    }

    return {
      unlock: unlock,
      stored: stored,
      isUnlocked: function () { return !!localStorage.getItem(STORE); },
      lock: function () { localStorage.removeItem(STORE); },
      home: function () { return BASE + 'index.html'; }
    };
  })();

  window.SN = SN;

  var accessBox = document.getElementById('access-state');
  var accessLabel = document.getElementById('access-label');
  var accessBtn = document.getElementById('access-btn');

  function refreshAccess() {
    var on = SN.isUnlocked();
    document.body.classList.toggle('is-unlocked', on);
    if (accessBox) accessBox.classList.toggle('is-unlocked', on);
    if (accessLabel) accessLabel.textContent = on ? 'полный доступ' : 'гостевой доступ';
    if (accessBtn) accessBtn.textContent = on ? 'Выйти' : 'Войти';
  }
  refreshAccess();

  if (accessBtn) {
    accessBtn.addEventListener('click', function () {
      if (SN.isUnlocked()) {
        SN.lock();
        window.location.reload();
      } else {
        window.location.href = (accessBox && accessBox.dataset.login) || 'dostup.html';
      }
    });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function renderChap(ch, num) {
    var claims = (ch.claims && ch.claims.length)
      ? '<ul class="claims">' + ch.claims.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' : '';
    var quote = (ch.quote && ch.quote.text)
      ? '<blockquote class="blockquote">«' + esc(ch.quote.text) + '»<cite>Книга ' + esc(num) + ', глава ' + ch.n + '</cite></blockquote>' : '';
    var spoil = ch.spoiler_note
      ? '<p class="small muted" style="margin-top:1em"><span class="tag">спойлер</span> ' + esc(ch.spoiler_note) + '</p>' : '';
    var ent = (ch.entities && ch.entities.length)
      ? '<p class="small muted" style="margin-top:1em">В главе: ' + esc(ch.entities.join(', ')) + '.</p>' : '';
    var n = String(ch.n);
    return '<article class="chap" id="ch-' + n + '">' +
      '<button class="chap__head" aria-expanded="false" aria-controls="chb-' + n + '">' +
      '<span class="chap__n">гл. ' + (n.length < 2 ? '0' + n : n) + '</span>' +
      '<span class="chap__title">' + esc(ch.title) + '</span>' +
      '<span class="chap__toggle">что внутри <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M7 1v12M1 7h12"/></svg></span>' +
      '</button><div class="chap__body" id="chb-' + n + '"><p>' + esc(ch.summary) + '</p>' +
      claims + quote + spoil + ent + '</div></article>';
  }

  function openBook(shell, data) {
    var id = shell.dataset.book;
    var num = shell.dataset.num;
    var chapters = (data && data[id]) || [];
    chapters.forEach(function (ch) {
      var el = shell.querySelector('.chap--locked[data-n="' + ch.n + '"]');
      if (el) el.outerHTML = renderChap(ch, num);
    });
    var note = document.getElementById('access-locked-note');
    if (note) {
      note.className = 'access-open';
      note.innerHTML = '<p><b>Доступ открыт.</b> Все главы книги доступны. <button class="link-btn" data-logout>Выйти</button></p>';
    }
  }

  var ASSET = location.pathname.indexOf('/private/') !== -1 ? '../' : '';

  function photoSrc(p) {
    var sub = p.asset || ((p.kind === 'formula' || p.kind === 'map' || p.kind === 'doc') ? 'wide' : 'thumb');
    return ASSET + 'assets/img/' + sub + '/' + p.base + '.jpg';
  }

  function photoFull(p) {
    if (!p.full) return '';
    return ASSET + 'assets/img/' + p.full + '/' + p.base + '.jpg';
  }

  function renderPhoto(p) {
    return '<figure data-book="' + p.book + '" data-kind="' + p.kind + '" data-chapter="' +
      (p.chapter_num || 0) + '" data-full="' + photoFull(p) + '" data-cap="' + esc(p.caption) + '" tabindex="0">' +
      '<img src="' + photoSrc(p) + '" alt="' + esc(p.caption) + '" loading="lazy">' +
      '<figcaption>' + esc(p.caption) + '</figcaption></figure>';
  }

  function refreshFilterChips() {
    if (!grid) return;
    var figs = grid.querySelectorAll('figure');
    var byKind = {};
    figs.forEach(function (f) {
      byKind[f.dataset.kind] = (byKind[f.dataset.kind] || 0) + 1;
    });
    document.querySelectorAll('[data-count]').forEach(function (el) {
      var n = el.dataset.count === 'all' ? figs.length : (byKind[el.dataset.count] || 0);
      el.textContent = n;
      var chip = el.closest('[data-kfilter]');
      if (chip) chip.hidden = n === 0;
    });
  }

  function updatePhotoCounts() {
    if (!grid) return;
    var figs = grid.querySelectorAll('figure');
    var byBook = {};
    figs.forEach(function (f) {
      byBook[f.dataset.book] = (byBook[f.dataset.book] || 0) + 1;
    });
    refreshFilterChips();
    document.querySelectorAll('[data-bcount]').forEach(function (el) {
      el.textContent = el.dataset.bcount === 'all' ? figs.length : (byBook[el.dataset.bcount] || 0);
    });
  }

  function addLockedPhotos(data) {
    if (!grid || !data || !data.photos || !data.photos.length) return;
    var have = {};
    grid.querySelectorAll('figure img').forEach(function (im) {
      var b = (im.getAttribute('src') || '').split('/').pop().replace('.jpg', '');
      if (b) have[b] = 1;
    });
    var allowed = grid.dataset && grid.dataset.kinds ? grid.dataset.kinds.split(',') : null;
    var html = data.photos.filter(function (p) {
      if (allowed && allowed.indexOf(p.kind) === -1) return false;
      if (have[p.base]) return false;
      have[p.base] = 1;
      return true;
    }).map(renderPhoto).join('');
    grid.insertAdjacentHTML('beforeend', html);
    updatePhotoCounts();
    applyPhotoFilters();
    var note = document.getElementById('photos-locked-note');
    if (note) note.remove();
  }

  function renderMaterials(albums) {
    var matGrid = document.getElementById('materials-grid');
    var filters = document.getElementById('album-filters');
    var desc = document.getElementById('album-desc');
    var count = document.getElementById('materials-count');
    if (!matGrid || !filters || !albums || !albums.length) return;

    var lock = document.getElementById('materials-lock');
    var body = document.getElementById('materials-body');
    if (lock) lock.hidden = true;
    if (body) body.hidden = false;
    var head = document.getElementById('materials-head');
    if (head) head.style.paddingBottom = 'clamp(20px,3vw,36px)';

    function show(album, chip, scroll) {
      filters.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('is-active'); });
      if (chip) chip.classList.add('is-active');
      matGrid.innerHTML = album.photos.map(function (ph) {
        var dir = ASSET + 'assets/materials/' + album.id + '/';
        return '<figure data-full="' + dir + ph.file + '.jpg" data-cap="" tabindex="0">' +
          '<img src="' + dir + ph.file + '-t.jpg" loading="lazy" alt=""></figure>';
      }).join('');
      if (desc) desc.textContent = album.desc || '';
      if (count) count.textContent = album.title + ' — ' + album.photos.length + ' кадров';
      if (scroll && body) {
        window.scrollTo({ top: body.offsetTop - 80, behavior: 'smooth' });
      }
    }

    albums.forEach(function (album, i) {
      var b = document.createElement('button');
      b.className = 'chip chip--dark' + (i === 0 ? ' is-active' : '');
      b.textContent = album.title + ' (' + album.photos.length + ')';
      b.addEventListener('click', function () { show(album, b, true); });
      filters.appendChild(b);
    });

    bindGallery(matGrid);
    show(albums[0], filters.firstChild, false);
  }

  function renderModel(model) {
    var lock = document.getElementById('model-lock');
    if (lock) lock.hidden = true;
    var scheme = document.getElementById('model-scheme');
    if (scheme && model.svg) scheme.innerHTML = model.svg;

    var params = document.getElementById('model-params');
    if (params && model.params) {
      params.innerHTML = '<dl class="params" style="margin-top:1.6em">' + model.params.map(function (p) {
        return '<div class="param"><dt>' + esc(p.name) + '</dt><dd>' + esc(p.value) +
          '<small>' + esc(p.meaning) + '</small></dd></div>';
      }).join('') + '</dl>';
    }

    var howto = document.getElementById('model-howto');
    if (howto && model.howto) howto.innerHTML = model.howto;

    var fs = document.getElementById('model-formulas');
    if (fs && model.formulas) {
      fs.innerHTML = '<div class="grid-3" style="margin-top:1.8em">' + model.formulas.map(function (f) {
        return '<div class="note note--dark"><p class="note__title">' + esc(f.name) + '</p>' +
          '<p style="font-family:var(--sans);font-size:1.02rem;line-height:1.5;color:var(--paper)">' +
          esc(f.expression) + '</p><p class="small" style="color:var(--muted-2);margin-top:.8em">' +
          esc(f.note) + '</p></div>';
      }).join('') + '</div>';
    }
  }

  function renderGeo(geo) {
    var scheme = document.getElementById('geo-scheme');
    if (scheme && geo.svg) scheme.innerHTML = geo.svg;
    var note = document.getElementById('geo-note');
    if (note) note.remove();
    var box = document.getElementById('geo-table');
    if (box && geo.table) {
      var rows = geo.table.map(function (r) {
        return '<tr><td class="num">' + esc(r.circle) + '</td><td class="num">' + esc(r.name) +
          '</td><td class="num">' + esc(r.dist) + ' км</td><td>' + esc(r.note) + '</td></tr>';
      }).join('');
      box.innerHTML = '<div style="overflow-x:auto;margin-top:1.4em"><table class="table">' +
        '<thead><tr><th>Круг</th><th>Точка</th><th>Расстояние</th><th>Что это</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>';
    }
  }

  function showMap() {
    var fig = document.querySelector('[data-map]');
    if (!fig) return;
    var img = fig.querySelector('img');
    if (img) {
      img.src = ASSET + 'assets/img/art/map1.jpg';
      img.alt = 'Карта появления порталов';
    }
    var cap = fig.querySelector('figcaption');
    if (cap) cap.textContent = 'Карта появления порталов — одна из иллюстраций четвёртой книги.';
  }

  if (SN.isUnlocked()) {
    SN.stored().then(function (data) {
      if (!data) return;
      showMap();
      if (data.geo) renderGeo(data.geo);
      if (data.model) renderModel(data.model);
      var shell = document.querySelector('.chapters[data-book]');
      if (shell) openBook(shell, data);
      addLockedPhotos(data);
      if (data.materials) renderMaterials(data.materials);
    });
  }

  /* кабинет: без кода — на страницу входа */
  if (location.pathname.indexOf('/private/') !== -1 && !SN.isUnlocked()) {
    var back = location.pathname.replace(/^\//, '');
    location.replace('../dostup.html?next=' + encodeURIComponent(back));
  }

  /* ---------- форма входа ---------- */
  var form = document.getElementById('access-form');
  function safeNext(value) {
    return value && /^[a-z0-9_\-\/]+\.html$/i.test(value) ? value : '';
  }
  if (form && SN.isUnlocked()) {
    window.location.replace(safeNext(new URLSearchParams(location.search).get('next')) || 'private/index.html');
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = document.getElementById('code');
      var msg = document.getElementById('access-msg');
      var btn = document.getElementById('access-submit');
      var code = (input.value || '').trim();
      if (!code) {
        msg.textContent = 'Введите код из книги.';
        msg.className = 'access__msg is-error';
        return;
      }
      btn.disabled = true;
      msg.textContent = 'Проверяем…';
      msg.className = 'access__msg';
      SN.unlock(code).then(function () {
        msg.textContent = 'Код принят. Открываем кабинет…';
        msg.className = 'access__msg is-ok';
        var next = new URLSearchParams(location.search).get('next');
        window.location.href = next || 'private/index.html';
      }).catch(function () {
        msg.textContent = 'Код не подошёл. Проверьте, правильно ли он введён.';
        msg.className = 'access__msg is-error';
        btn.disabled = false;
      });
    });
  }

  document.querySelectorAll('[data-logout]').forEach(function (b) {
    b.addEventListener('click', function () {
      SN.lock();
      window.location.href = SN.home();
    });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-logout]');
    if (!b) return;
    SN.lock();
    window.location.href = SN.home();
  });
})();
