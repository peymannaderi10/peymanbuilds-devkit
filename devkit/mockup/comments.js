/*
 * devkit mockup comments. A review layer for a static mockup: the owner pins
 * numbered comments to exact things on the page, round after round.
 *
 * Add to every page of a mockup, last thing before </body>:
 *   <script src="/__devkit/comments.js" data-mockup="my-mockup"></script>
 * (When the mockup is opened without the devkit server, point src at a copy of this file.)
 *
 * Plain JavaScript, no dependencies, nothing from the network. It restyles nothing
 * of the mockup: every class it adds starts with "dkc-". Turn it off with ?comments=off.
 * It stays above anything the mockup opens (panels, dialogs, popovers), and its bar can be
 * dragged out of the way by the grip on its left. Alt+C starts a comment from the keyboard,
 * which is how to comment on a menu or popover that closes when something else is clicked.
 *
 * Where comments go:
 *   - Served by the devkit server (serve.mjs): saved to comments.json in the mockup's
 *     folder on every change, so the agent reads them straight from disk.
 *   - Opened any other way: kept in this browser (localStorage); use "Copy for chat"
 *     or "Save file" to hand them over.
 *
 * Answers: the agent writes answers.json beside comments.json, one entry per comment id:
 *   { "answers": { "<id>": { "state": "done" | "changed" | "not done", "say": "..." } } }
 * Answered pins turn green (done), blue (changed) or red (not done).
 */
(function () {
  'use strict';
  if (new URLSearchParams(location.search).get('comments') === 'off') return;

  var script = document.currentScript;
  var MOCKUP = (script && script.getAttribute('data-mockup')) || 'mockup';
  var KEY = 'dkc:' + MOCKUP;
  var API = '/__devkit/';
  var served = false;

  var state = { mockup: MOCKUP, tool: 'devkit-mockup-comments', version: 1, round: 1, comments: [] };
  var answers = {};
  var pointing = false;
  var drawerOpen = false;

  // ---------------------------------------------------------------- storage
  function loadLocal() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && Array.isArray(v.comments)) state = v; } catch (e) {}
  }
  function persist() {
    state.saved = new Date().toISOString();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    if (served) {
      fetch(API + 'comments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(state) })
        .then(function (r) { setSaved(r.ok ? 'Saved to comments.json' : 'Could not save to disk'); })
        .catch(function () { setSaved('Could not save to disk'); });
    } else {
      setSaved('Kept in this browser');
    }
  }
  function fetchJson(name) {
    return fetch(API + name, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  // ---------------------------------------------------------------- helpers
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function ours(node) { return !!(node && node.closest && node.closest('.dkc-root')); }
  function pageId() { return (location.pathname.split('/').pop() || 'index.html') + location.hash; }

  // A CSS path that finds the same element again: an id where there is one, else position among siblings.
  function pathOf(node) {
    var parts = [];
    while (node && node.nodeType === 1 && node !== document.body) {
      if (node.id) { parts.unshift('#' + CSS.escape(node.id)); break; }
      var i = 1, sib = node;
      while ((sib = sib.previousElementSibling)) if (sib.tagName === node.tagName) i++;
      parts.unshift(node.tagName.toLowerCase() + ':nth-of-type(' + i + ')');
      node = node.parentElement;
    }
    return parts.length ? parts.join(' > ') : 'body';
  }
  // What the thing is, in words, so a comment still makes sense when the markup has moved.
  function thingOf(node) {
    var label = node.getAttribute('aria-label') || node.getAttribute('alt') || node.getAttribute('title') || node.getAttribute('placeholder') || '';
    var text = (node.innerText || node.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 70);
    var cls = (typeof node.className === 'string' && node.className.trim()) ? '.' + node.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    return node.tagName.toLowerCase() + cls + (label ? ' "' + label + '"' : text ? ' "' + text + '"' : '');
  }
  function scheme() {
    var root = document.documentElement;
    var t = root.getAttribute('data-theme') || root.getAttribute('data-scheme') || '';
    if (t) return t;
    if (root.classList.contains('dark')) return 'dark';
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function find(c) { try { return document.querySelector(c.el); } catch (e) { return null; } }
  function stateOf(c) { var a = answers[c.id]; return a ? a.state : ''; }

  // ---------------------------------------------------------------- styles
  var css = [
    '.dkc-root{position:absolute;inset:auto;top:0;left:0;width:0;height:0;margin:0;padding:0;border:0;background:transparent;overflow:visible;color:inherit}',
    '.dkc-root::backdrop{display:none}',
    '.dkc-grip{cursor:grab;padding:4px 2px 4px 6px;color:#8b93a0;user-select:none;touch-action:none;font-size:14px;line-height:1}.dkc-grip:active{cursor:grabbing}',
    '.dkc-root,.dkc-root *{box-sizing:border-box;font:13px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:0}',
    '.dkc-bar{position:fixed;right:16px;bottom:16px;z-index:2147483000;display:flex;gap:6px;align-items:center;padding:6px;border-radius:10px;background:#14161a;color:#f4f5f7;box-shadow:0 6px 24px rgba(0,0,0,.28)}',
    '.dkc-btn{appearance:none;border:1px solid #3a3f47;background:#22262c;color:#f4f5f7;border-radius:7px;padding:6px 10px;cursor:pointer}',
    '.dkc-btn:hover{background:#2c3138}.dkc-btn:focus-visible{outline:2px solid #7aa7ff;outline-offset:2px}',
    '.dkc-btn[aria-pressed="true"]{background:#f4f5f7;color:#14161a;border-color:#f4f5f7}',
    '.dkc-saved{padding:0 6px;color:#aab1bb;font-size:12px}',
    '.dkc-pointing,.dkc-pointing *{cursor:crosshair!important}',
    // On a narrow window the bar would lie over the bottom of the page, where a phone screen keeps its main button.
    '@media (max-width:600px){.dkc-bar{top:8px;bottom:auto;right:8px}}',
    '.dkc-hover{position:absolute;z-index:2147482000;pointer-events:none;border:2px solid #2f6bff;border-radius:4px;background:rgba(47,107,255,.08)}',
    '.dkc-pin{position:absolute;z-index:2147482500;width:24px;height:24px;margin:-24px 0 0 0;border-radius:50% 50% 50% 2px;background:#ff7a1a;color:#fff;border:2px solid #fff;font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35)}',
    '.dkc-pin[data-state="done"]{background:#1f9d55}.dkc-pin[data-state="changed"]{background:#2f6bff}.dkc-pin[data-state="not done"]{background:#d93025}',
    '.dkc-pin[data-lost="1"]{opacity:.55;border-style:dashed}',
    '.dkc-box{position:absolute;z-index:2147483100;width:300px;padding:10px;border-radius:10px;background:#fff;color:#14161a;border:1px solid #cfd4dc;box-shadow:0 10px 30px rgba(0,0,0,.22)}',
    '.dkc-box textarea{width:100%;min-height:84px;resize:vertical;padding:8px;border:1px solid #cfd4dc;border-radius:7px;color:#14161a;background:#fff}',
    '.dkc-thing{color:#5b6470;font-size:12px;margin-bottom:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.dkc-row{display:flex;gap:6px;justify-content:flex-end;margin-top:8px;flex-wrap:wrap}',
    '.dkc-box .dkc-btn,.dkc-drawer .dkc-btn{background:#fff;color:#14161a;border-color:#cfd4dc}.dkc-box .dkc-btn:hover,.dkc-drawer .dkc-btn:hover{background:#f1f3f6}',
    '.dkc-box .dkc-primary{background:#14161a;color:#fff;border-color:#14161a}.dkc-box .dkc-primary:hover{background:#2c3138}',
    '.dkc-drawer{position:fixed;top:0;right:0;bottom:0;z-index:2147483050;width:360px;max-width:92vw;background:#fff;color:#14161a;border-left:1px solid #cfd4dc;box-shadow:-10px 0 30px rgba(0,0,0,.16);display:flex;flex-direction:column}',
    '.dkc-head{padding:14px 16px;border-bottom:1px solid #e3e6eb;display:flex;justify-content:space-between;align-items:center;font-weight:600;font-size:14px}',
    '.dkc-list{flex:1;overflow:auto;padding:8px 12px}',
    '.dkc-item{padding:10px;border:1px solid #e3e6eb;border-radius:9px;margin:8px 0}',
    '.dkc-item b{display:inline-flex;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#ff7a1a;color:#fff;align-items:center;justify-content:center;margin-right:6px;font-size:12px}',
    '.dkc-item[data-state="done"] b{background:#1f9d55}.dkc-item[data-state="changed"] b{background:#2f6bff}.dkc-item[data-state="not done"] b{background:#d93025}',
    '.dkc-words{white-space:pre-wrap;margin:6px 0}.dkc-meta{color:#5b6470;font-size:12px}',
    '.dkc-answer{margin-top:6px;padding:6px 8px;border-radius:6px;background:#f1f3f6;font-size:12px}',
    '.dkc-foot{padding:12px;border-top:1px solid #e3e6eb;display:flex;gap:6px;flex-wrap:wrap}',
    '.dkc-empty{color:#5b6470;padding:18px 6px}',
    '@media (prefers-reduced-motion:no-preference){.dkc-pin{transition:transform .12s ease}.dkc-pin:hover{transform:scale(1.12)}}'
  ].join('\n');

  // ---------------------------------------------------------------- build
  var root = el('div', 'dkc-root');
  root.setAttribute('popover', 'manual');   // the top layer: above anything the mockup opens, whatever its z-index
  var style = el('style'); style.textContent = css; root.appendChild(style);
  var pins = el('div', 'dkc-pins'); root.appendChild(pins);
  var hover = el('div', 'dkc-hover'); hover.style.display = 'none'; root.appendChild(hover);

  var bar = el('div', 'dkc-bar');
  bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Mockup comments');
  var bComment = el('button', 'dkc-btn', 'Comment'); bComment.type = 'button'; bComment.setAttribute('aria-pressed', 'false');
  var bList = el('button', 'dkc-btn', 'Comments (0)'); bList.type = 'button';
  var saved = el('span', 'dkc-saved', '');
  var grip = el('span', 'dkc-grip', '\u22EE\u22EE'); grip.title = 'Drag to move';
  bar.appendChild(grip); bar.appendChild(bComment); bar.appendChild(bList); bar.appendChild(saved);
  root.appendChild(bar);

  var drawer = null, box = null;
  function setSaved(t) { saved.textContent = t; }

  // ---------------------------------------------------------------- never covered
  // A mockup opens panels, dialogs and popovers of its own. The comment tool has to stay
  // above all of them, or the owner cannot comment on what just opened.
  //  - It is a popover, so it sits in the browser's top layer, above any z-index.
  //  - When something else enters the top layer it is raised again, to be the last one in.
  //  - A modal dialog makes everything outside it unclickable, so while one is open
  //    the tool moves inside it.
  var topCount = -1;
  function host() {
    var open = document.querySelectorAll('dialog[open]'), h = document.body;
    for (var i = 0; i < open.length; i++) { try { if (open[i].matches(':modal')) h = open[i]; } catch (e) {} }
    return h;
  }
  function raise() {
    try { if (root.matches(':popover-open')) root.hidePopover(); root.showPopover(); } catch (e) {}
  }
  function keepOnTop() {
    var h = host();
    if (root.parentElement !== h) { h.appendChild(root); raise(); topCount = -1; return; }
    var n = 0;
    try { n = document.querySelectorAll(':popover-open, dialog[open]').length; } catch (e) { return; }
    if (n !== topCount) { topCount = n; raise(); }
  }
  document.addEventListener('toggle', function (e) { if (!ours(e.target)) setTimeout(keepOnTop, 0); }, true);

  // The bar can be dragged anywhere by its grip, and stays where it is put.
  function placeBar(pos) {
    if (!pos) return;
    var x = Math.max(4, Math.min(pos.x, innerWidth - bar.offsetWidth - 4));
    var y = Math.max(4, Math.min(pos.y, innerHeight - bar.offsetHeight - 4));
    bar.style.left = x + 'px'; bar.style.top = y + 'px'; bar.style.right = 'auto'; bar.style.bottom = 'auto';
  }
  function barPos() { try { return JSON.parse(localStorage.getItem(KEY + ':bar')); } catch (e) { return null; } }
  grip.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    var r = bar.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top, pos = null;
    grip.setPointerCapture(e.pointerId);
    function move(ev) { pos = { x: ev.clientX - dx, y: ev.clientY - dy }; placeBar(pos); }
    function up() {
      grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up);
      if (pos) { var b = bar.getBoundingClientRect(); try { localStorage.setItem(KEY + ':bar', JSON.stringify({ x: b.left, y: b.top })); } catch (err) {} }
    }
    grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up);
  });

  // ---------------------------------------------------------------- pins
  function place(pin, c) {
    var node = find(c);
    if (!node) { pin.setAttribute('data-lost', '1'); pin.style.left = (c.at.x || 20) + 'px'; pin.style.top = (c.at.y || 20) + 'px'; return; }
    pin.removeAttribute('data-lost');
    var r = node.getBoundingClientRect();
    pin.style.left = (r.left + scrollX + r.width * c.at.fx) + 'px';
    pin.style.top = (r.top + scrollY + r.height * c.at.fy) + 'px';
  }
  function here() { return state.comments.filter(function (c) { return c.page === pageId(); }); }
  function paintPins() {
    pins.textContent = '';
    here().forEach(function (c) {
      var pin = el('button', 'dkc-pin', String(c.n)); pin.type = 'button';
      pin.setAttribute('aria-label', 'Comment ' + c.n + ': ' + c.words);
      var s = stateOf(c); if (s) pin.setAttribute('data-state', s);
      place(pin, c);
      pin.addEventListener('click', function (e) { e.stopPropagation(); openBox(c, pin); });
      pins.appendChild(pin);
    });
    bList.textContent = 'Comments (' + state.comments.length + ')';
  }
  function replace() { Array.prototype.forEach.call(pins.children, function (pin, i) { var c = here()[i]; if (c) place(pin, c); }); }

  // ---------------------------------------------------------------- the box
  function closeBox() { if (box) { box.remove(); box = null; } }
  function openBox(c, anchor, isNew) {
    closeBox();
    box = el('div', 'dkc-box');
    box.appendChild(el('div', 'dkc-thing', '#' + c.n + '  ' + c.thing));
    var ta = el('textarea'); ta.value = c.words || ''; ta.placeholder = 'What should change here?'; ta.setAttribute('aria-label', 'Comment ' + c.n);
    box.appendChild(ta);
    var a = answers[c.id];
    if (a) box.appendChild(el('div', 'dkc-answer', a.state + (a.say ? ': ' + a.say : '')));
    var row = el('div', 'dkc-row');
    var del = el('button', 'dkc-btn', isNew ? 'Cancel' : 'Delete'); del.type = 'button';
    var ok = el('button', 'dkc-btn dkc-primary', 'Save'); ok.type = 'button';
    row.appendChild(del); row.appendChild(ok); box.appendChild(row);
    root.appendChild(box);
    // Keep the whole box, Save button included, inside the window whatever the page's layout is:
    // beside the pin where it fits, above the pin near the bottom edge, and scrolling inside itself
    // on a window shorter than the box.
    box.style.maxWidth = (innerWidth - 40) + 'px'; box.style.maxHeight = (innerHeight - 40) + 'px'; box.style.overflowY = 'auto';
    var w = box.offsetWidth, h = box.offsetHeight;
    var x = parseFloat(anchor.style.left) + 16, y = parseFloat(anchor.style.top) + 16;
    if (y + h > scrollY + innerHeight - 8) y = parseFloat(anchor.style.top) - 40 - h;
    box.style.left = Math.max(scrollX + 8, Math.min(x, scrollX + innerWidth - w - 8)) + 'px';
    box.style.top = Math.max(scrollY + 8, Math.min(y, scrollY + innerHeight - h - 8)) + 'px';
    ta.focus();
    function save() {
      var words = ta.value.trim();
      if (!words) { if (isNew) remove(); else closeBox(); return; }
      c.words = words; c.edited = new Date().toISOString();
      closeBox(); persist(); paint();
    }
    function remove() { state.comments = state.comments.filter(function (x) { return x !== c; }); closeBox(); persist(); paint(); }
    ok.addEventListener('click', save);
    del.addEventListener('click', remove);
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save();
      if (e.key === 'Escape') { if (isNew) remove(); else closeBox(); }
    });
  }

  // ---------------------------------------------------------------- pointing
  function setPointing(on) {
    pointing = on;
    bComment.setAttribute('aria-pressed', on ? 'true' : 'false');
    bComment.textContent = on ? 'Click anything…' : 'Comment';
    bComment.title = 'Alt+C does the same, and keeps open menus and popovers open';
    document.documentElement.classList.toggle('dkc-pointing', on);
    if (!on) hover.style.display = 'none';
  }
  document.addEventListener('pointermove', function (e) {
    if (!pointing) return;
    var t = e.target;
    if (ours(t) || t === document.documentElement || t === document.body) { hover.style.display = 'none'; return; }
    var r = t.getBoundingClientRect();
    hover.style.display = 'block';
    hover.style.left = (r.left + scrollX) + 'px'; hover.style.top = (r.top + scrollY) + 'px';
    hover.style.width = r.width + 'px'; hover.style.height = r.height + 'px';
  }, true);
  // Capture the click before the mockup sees it, so pointing at a button comments on it instead of pressing it.
  document.addEventListener('click', function (e) {
    if (!pointing || ours(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    var t = e.target, r = t.getBoundingClientRect();
    var n = state.comments.reduce(function (m, c) { return Math.max(m, c.n); }, 0) + 1;
    var c = {
      id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      n: n, round: state.round, page: pageId(), pageTitle: document.title,
      el: pathOf(t), thing: thingOf(t),
      at: { fx: +((e.clientX - r.left) / (r.width || 1)).toFixed(3), fy: +((e.clientY - r.top) / (r.height || 1)).toFixed(3), x: Math.round(e.pageX), y: Math.round(e.pageY) },
      width: innerWidth, height: innerHeight, scheme: scheme(), time: new Date().toISOString(), words: ''
    };
    state.comments.push(c);
    setPointing(false);
    paintPins();
    openBox(c, pins.lastElementChild, true);
  }, true);
  // Alt+C starts commenting without a click. Menus, dropdowns and popovers close when
  // anything outside them is clicked, the Comment button included, so the keyboard is
  // the only way to comment on something inside one.
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && pointing) { setPointing(false); return; }
    if (e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'c' || e.key === 'C' || e.code === 'KeyC')) {
      e.preventDefault(); e.stopPropagation(); closeBox(); setPointing(!pointing);
    }
  }, true);

  // ---------------------------------------------------------------- the list
  function asText() {
    var lines = ['Mockup comments: ' + MOCKUP + ' (round ' + state.round + ')', ''];
    state.comments.forEach(function (c) {
      lines.push('#' + c.n + ' [' + c.page + '] ' + c.thing);
      lines.push('  where: ' + c.el + ' at ' + Math.round(c.at.fx * 100) + '%,' + Math.round(c.at.fy * 100) + '% (window ' + c.width + 'x' + c.height + ', ' + c.scheme + ')');
      lines.push('  ' + c.words.replace(/\n/g, '\n  '));
      lines.push('');
    });
    return lines.join('\n');
  }
  function download(name, text) {
    var a = el('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name;
    root.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function paintDrawer() {
    if (drawer) { drawer.remove(); drawer = null; }
    bar.style.display = drawerOpen ? 'none' : 'flex';   // the list has its own buttons; do not leave the bar underneath it
    if (!drawerOpen) return;
    drawer = el('div', 'dkc-drawer'); drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-label', 'Comments');
    var head = el('div', 'dkc-head'); head.appendChild(el('span', '', 'Comments, round ' + state.round));
    var close = el('button', 'dkc-btn', 'Close'); close.type = 'button'; head.appendChild(close); drawer.appendChild(head);
    var list = el('div', 'dkc-list');
    if (!state.comments.length) list.appendChild(el('div', 'dkc-empty', 'No comments yet. Press Comment, then click the thing you want changed.'));
    state.comments.forEach(function (c) {
      var item = el('div', 'dkc-item'); var s = stateOf(c); if (s) item.setAttribute('data-state', s);
      var top = el('div'); top.appendChild(el('b', '', String(c.n))); top.appendChild(el('span', 'dkc-meta', c.page + '  ·  round ' + c.round)); item.appendChild(top);
      item.appendChild(el('div', 'dkc-words', c.words));
      item.appendChild(el('div', 'dkc-meta', c.thing));
      var a = answers[c.id]; if (a) item.appendChild(el('div', 'dkc-answer', a.state + (a.say ? ': ' + a.say : '')));
      var row = el('div', 'dkc-row');
      if (c.page === pageId()) {
        var go = el('button', 'dkc-btn', 'Show'); go.type = 'button';
        go.addEventListener('click', function () { var n = find(c); if (n) n.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
        row.appendChild(go);
      }
      var del = el('button', 'dkc-btn', 'Delete'); del.type = 'button';
      del.addEventListener('click', function () { state.comments = state.comments.filter(function (x) { return x !== c; }); persist(); paint(); });
      row.appendChild(del); item.appendChild(row); list.appendChild(item);
    });
    drawer.appendChild(list);
    var foot = el('div', 'dkc-foot');
    var copy = el('button', 'dkc-btn', 'Copy for chat'); copy.type = 'button';
    copy.addEventListener('click', function () { navigator.clipboard.writeText(asText()).then(function () { copy.textContent = 'Copied'; }, function () { copy.textContent = 'Copy failed'; }); });
    var save = el('button', 'dkc-btn', 'Save file'); save.type = 'button';
    save.addEventListener('click', function () { download('comments-round-' + state.round + '.json', JSON.stringify(state, null, 2)); });
    var next = el('button', 'dkc-btn', 'Start next round'); next.type = 'button';
    next.title = 'Use after the agent has answered this round. New comments are numbered on from here.';
    next.addEventListener('click', function () { state.round += 1; persist(); paint(); });
    foot.appendChild(copy); foot.appendChild(save); foot.appendChild(next); drawer.appendChild(foot);
    close.addEventListener('click', function () { drawerOpen = false; paintDrawer(); });
    root.appendChild(drawer);
  }
  function paint() { paintPins(); paintDrawer(); }

  bComment.addEventListener('click', function () { closeBox(); setPointing(!pointing); });
  bList.addEventListener('click', function () { drawerOpen = !drawerOpen; paintDrawer(); });
  addEventListener('resize', function () { replace(); placeBar(barPos()); });
  addEventListener('hashchange', paint);
  // Mockups move things about (tabs, screens, animation); keep the pins on their targets.
  setInterval(function () { keepOnTop(); replace(); }, 400);

  // ---------------------------------------------------------------- start
  function start() {
    document.body.appendChild(root);
    raise();
    placeBar(barPos());
    loadLocal();
    paint();
    setSaved('Kept in this browser');
    fetchJson('comments').then(function (disk) {
      if (disk === null) return;                       // not served by the devkit server
      served = true;
      if (disk && Array.isArray(disk.comments)) state = disk;   // the file on disk is the record
      setSaved('Saved to comments.json');
      return fetchJson('answers');
    }).then(function (a) {
      if (a && a.answers) answers = a.answers;
      paint();
    });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
