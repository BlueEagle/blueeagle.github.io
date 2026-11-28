// Wishlist behavior:
// - Items carry data-added="YYYY-MM-DD"; a "New this week" badge shows for 7 days after that date.
// - Items carry data-tags="Tag A, Tag B"; tags become filter chips and show on each item.
// - Each item starts collapsed to its title row; click or tap to expand.
// - The search box filters by any text in an item.
// - Visitors can save items; the saved list lives in localStorage and shows at the top.
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('.item'));
  var tiers = Array.prototype.slice.call(document.querySelectorAll('section.tier'));
  var now = Date.now(), week = 7 * 24 * 60 * 60 * 1000;
  var allTags = [];
  var KEY = 'cc-wishlist-saved';
  var HEART = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.6-9.2C.9 8 2.6 4.5 6.1 4.1c2.2-.3 4.2.9 5.9 3 1.7-2.1 3.7-3.3 5.9-3 3.5.4 5.2 3.9 3.7 7.2-2.1 4.6-9.6 9.2-9.6 9.2z"/></svg>';
  function loadSaved() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function storeSaved(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  var saved = loadSaved();

  items.forEach(function (el, i) {
    var h3 = el.querySelector('h3');
    var tags = (el.getAttribute('data-tags') || '').split(',')
      .map(function (t) { return t.trim(); }).filter(Boolean);
    el._tags = tags;
    tags.forEach(function (t) { if (allTags.indexOf(t) < 0) allTags.push(t); });

    // Everything except the title goes into a collapsible body.
    var body = document.createElement('div');
    body.className = 'body';
    body.id = 'item-body-' + i;
    while (h3.nextSibling) body.appendChild(h3.nextSibling);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'head';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', body.id);
    h3.parentNode.insertBefore(btn, h3);
    btn.appendChild(h3);
    var chev = document.createElement('span');
    chev.className = 'chev';
    chev.setAttribute('aria-hidden', 'true');
    btn.appendChild(chev);

    var meta = document.createElement('div');
    meta.className = 'meta';
    var added = el.getAttribute('data-added');
    if (added) {
      var p = added.split('-');
      if (now - new Date(+p[0], +p[1] - 1, +p[2]).getTime() < week) {
        var nb = document.createElement('span');
        nb.className = 'new-badge';
        nb.textContent = 'New this week';
        meta.appendChild(nb);
      }
    }
    Array.prototype.forEach.call(body.querySelectorAll('.sale'), function (s) {
      meta.appendChild(s.cloneNode(true));
    });
    tags.forEach(function (t) {
      var c = document.createElement('span');
      c.className = 'itag';
      c.textContent = t;
      meta.appendChild(c);
    });
    btn.appendChild(meta);

    // Stable id from the title, used for saving and for jumping to the item.
    var id = h3.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    el.id = 'item-' + id;
    el._id = id;
    el._title = h3.textContent;
    var tierNum = el.closest('section.tier').querySelector('.tier-num');
    el._tier = tierNum ? tierNum.textContent : '';
    el._tierClass = (el.closest('section.tier').className.match(/\bt[123]\b/) || [''])[0];

    var top = document.createElement('div');
    top.className = 'top';
    btn.parentNode.insertBefore(top, btn);
    top.appendChild(btn);
    var save = document.createElement('button');
    save.type = 'button';
    save.className = 'save';
    save.innerHTML = HEART + '<span class="save-label">Save</span>';
    save.addEventListener('click', function () { toggleSaved(id); });
    top.appendChild(save);
    el._save = save;

    el.appendChild(body);
    el._text = el.textContent.toLowerCase();
    setOpen(el, false);

    btn.addEventListener('click', function () {
      setOpen(el, el.classList.contains('collapsed'));
      syncToggleAll();
    });
  });

  function setOpen(el, open) {
    el.classList.toggle('collapsed', !open);
    el.querySelector('.head').setAttribute('aria-expanded', open ? 'true' : 'false');
    el.querySelector('.body').hidden = !open;
  }

  // Saved list: kept in this browser's localStorage and shown above the tiers.
  var panel = document.createElement('section');
  panel.className = 'saved';
  panel.setAttribute('aria-labelledby', 'saved-title');
  panel.innerHTML = '<div class="saved-head"><h2 id="saved-title">Your saved items</h2>' +
    '<span class="saved-note">Saved on this device only</span></div><ul class="saved-list" id="saved-list"></ul>';
  var header = document.querySelector('header');
  header.parentNode.insertBefore(panel, header.nextSibling);
  var savedList = panel.querySelector('#saved-list');
  var byId = {};
  items.forEach(function (el) { byId[el._id] = el; });

  function toggleSaved(id) {
    var i = saved.indexOf(id);
    if (i >= 0) saved.splice(i, 1); else saved.push(id);
    storeSaved(saved);
    renderSaved();
  }

  function renderSaved() {
    saved = saved.filter(function (id) { return byId[id]; });
    items.forEach(function (el) {
      var on = saved.indexOf(el._id) >= 0;
      el._save.setAttribute('aria-pressed', on ? 'true' : 'false');
      el._save.setAttribute('aria-label', (on ? 'Remove ' : 'Save ') + el._title + (on ? ' from your saved items' : ''));
      el._save.querySelector('.save-label').textContent = on ? 'Saved' : 'Save';
    });
    savedList.innerHTML = '';
    panel.hidden = saved.length === 0;
    saved.forEach(function (id) {
      var el = byId[id];
      var li = document.createElement('li');
      li.className = el._tierClass;
      var go = document.createElement('button');
      go.type = 'button';
      go.className = 'saved-go';
      var tier = document.createElement('span');
      tier.className = 'saved-tier';
      tier.textContent = el._tier;
      var name = document.createElement('span');
      name.textContent = el._title;
      go.appendChild(tier);
      go.appendChild(name);
      go.addEventListener('click', function () { jumpTo(el); });
      var rm = document.createElement('button');
      rm.type = 'button';
      rm.className = 'saved-rm';
      rm.setAttribute('aria-label', 'Remove ' + el._title + ' from your saved items');
      rm.textContent = 'Remove';
      rm.addEventListener('click', function () { toggleSaved(id); });
      li.appendChild(go);
      li.appendChild(rm);
      savedList.appendChild(li);
    });
  }

  function jumpTo(el) {
    if (el.hidden && typeof clearFilters === 'function') clearFilters();
    setOpen(el, true);
    if (typeof syncToggleAll === 'function' && document.getElementById('toggle-all')) syncToggleAll();
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    el.querySelector('.head').focus({ preventScroll: true });
  }

  renderSaved();

  var finder = document.getElementById('finder');
  if (!finder) return;
  finder.hidden = false;
  var q = document.getElementById('q');
  var chips = document.getElementById('chips');
  var count = document.getElementById('count');
  var none = document.getElementById('none');
  var toggleAll = document.getElementById('toggle-all');
  var active = null;

  var order = ['Radio', 'Emergency prep', 'Tools & workbench', 'Everyday carry', 'Outdoors', 'Desk setup', 'Cooking', 'Shooting'];
  allTags.sort(function (a, b) {
    var ia = order.indexOf(a), ib = order.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
  });
  ['All'].concat(allTags).forEach(function (t) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = t;
    b.setAttribute('aria-pressed', t === 'All' ? 'true' : 'false');
    b.addEventListener('click', function () {
      active = t === 'All' ? null : t;
      Array.prototype.forEach.call(chips.children, function (c) {
        c.setAttribute('aria-pressed', c === b ? 'true' : 'false');
      });
      apply();
    });
    chips.appendChild(b);
  });

  function visible() { return items.filter(function (el) { return !el.hidden; }); }

  function apply() {
    var words = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    var shown = 0;
    items.forEach(function (el) {
      var ok = (!active || el._tags.indexOf(active) >= 0) &&
        words.every(function (w) { return el._text.indexOf(w) >= 0; });
      el.hidden = !ok;
      if (ok) shown++;
    });
    tiers.forEach(function (t) {
      t.hidden = !t.querySelector('.item:not([hidden])');
    });
    var filtering = words.length || active;
    count.textContent = filtering
      ? 'Showing ' + shown + ' of ' + items.length + ' items'
      : items.length + ' items';
    none.hidden = shown > 0;
    syncToggleAll();
  }

  function syncToggleAll() {
    var v = visible();
    var anyClosed = v.some(function (el) { return el.classList.contains('collapsed'); });
    toggleAll.textContent = anyClosed ? 'Expand all' : 'Collapse all';
    toggleAll.hidden = v.length === 0;
  }

  toggleAll.addEventListener('click', function () {
    var v = visible();
    var open = v.some(function (el) { return el.classList.contains('collapsed'); });
    v.forEach(function (el) { setOpen(el, open); });
    syncToggleAll();
  });

  function clearFilters() {
    q.value = '';
    active = null;
    Array.prototype.forEach.call(chips.children, function (c, i) {
      c.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    });
    apply();
  }

  q.addEventListener('input', apply);
  apply();
})();
