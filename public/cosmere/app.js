// Cosmere Reading Chart. Progress lives in localStorage under KEY; nothing leaves the
// browser unless the reader shares a link (statuses go in the URL hash, which browsers
// don't send to the server).
(function () {
  'use strict'

  var BOOKS = window.COSMERE_BOOKS
  var GROUPS = window.COSMERE_GROUPS
  var KEY = 'cosmere-chart-v1'
  var LABELS = ['To read', 'Reading', 'Read']
  var BY_ID = {}
  BOOKS.forEach(function (b, i) { b.n = i + 1; BY_ID[b.id] = b })

  var $ = function (id) { return document.getElementById(id) }

  // ---- State ----------------------------------------------------------------
  function blank() { return { status: {}, finished: {}, name: '' } }

  function clean(raw) {
    var s = blank()
    if (!raw || typeof raw !== 'object') return s
    var st = raw.status || {}
    Object.keys(st).forEach(function (id) {
      if (BY_ID[id] && (st[id] === 1 || st[id] === 2)) s.status[id] = st[id]
    })
    var f = raw.finished || {}
    Object.keys(f).forEach(function (id) {
      if (s.status[id] === 2 && /^\d{4}-\d{2}-\d{2}$/.test(f[id])) s.finished[id] = f[id]
    })
    if (typeof raw.name === 'string') s.name = raw.name.slice(0, 40)
    return s
  }

  function load() {
    try { return clean(JSON.parse(localStorage.getItem(KEY))) } catch (e) { return blank() }
  }
  function save() {
    if (viewOnly) return
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) {}
  }

  // A shared link looks like #r=fe.woa&c=wok&n=Collin (r = read, c = currently reading).
  function fromHash() {
    var h = location.hash.replace(/^#/, '')
    if (!/(^|&)(r|c)=/.test(h)) return null
    var p = new URLSearchParams(h)
    var s = blank()
    ;(p.get('r') || '').split('.').forEach(function (id) { if (BY_ID[id]) s.status[id] = 2 })
    ;(p.get('c') || '').split('.').forEach(function (id) { if (BY_ID[id] && !s.status[id]) s.status[id] = 1 })
    s.name = (p.get('n') || '').slice(0, 40)
    return s
  }

  function shareUrl() {
    var r = [], c = []
    BOOKS.forEach(function (b) {
      if (state.status[b.id] === 2) r.push(b.id)
      else if (state.status[b.id] === 1) c.push(b.id)
    })
    var parts = []
    if (r.length) parts.push('r=' + r.join('.'))
    if (c.length) parts.push('c=' + c.join('.'))
    if (state.name) parts.push('n=' + encodeURIComponent(state.name))
    if (!parts.length) parts.push('r=')
    return location.origin + '/cosmere/#' + parts.join('&')
  }

  var shared = fromHash()
  var viewOnly = !!shared
  var state = shared || load()

  // ---- Helpers --------------------------------------------------------------
  function stats() {
    var read = 0, reading = 0
    BOOKS.forEach(function (b) {
      if (state.status[b.id] === 2) read++
      else if (state.status[b.id] === 1) reading++
    })
    return { read: read, reading: reading, total: BOOKS.length, pct: Math.round(read / BOOKS.length * 100) }
  }
  function today() {
    var d = new Date()
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag)
    if (cls) e.className = cls
    if (text != null) e.textContent = text
    return e
  }
  function possessive(name) { return name ? name + (/s$/i.test(name) ? "'" : "'s") : '' }

  // ---- List -----------------------------------------------------------------
  var filter = 'all'
  var rows = {}

  function buildList() {
    var ol = $('books')
    BOOKS.forEach(function (b) {
      var li = el('li', 'book')
      var btn = el('button')
      btn.type = 'button'
      btn.appendChild(el('span', 'num', String(b.n)))
      var info = el('span', 'info')
      info.appendChild(el('span', 'title', b.title))
      var meta = el('span', 'meta')
      var g = GROUPS[b.group]
      var grp = el('span', 'grp')
      var sw = el('i'); sw.style.background = g.color
      grp.appendChild(sw); grp.appendChild(document.createTextNode(g.label))
      meta.appendChild(grp)
      meta.appendChild(el('span', null, b.type + ' · ' + b.year))
      if (b.placed) meta.appendChild(el('span', 'tag placed', "Brandon's placement"))
      if (b.start) meta.appendChild(el('span', 'tag start', 'Good start'))
      var done = el('span', 'done')
      meta.appendChild(done)
      info.appendChild(meta)
      if (b.note) info.appendChild(el('span', 'note', b.note))
      btn.appendChild(info)
      var status = el('span', 'status')
      btn.appendChild(status)
      btn.addEventListener('click', function () { cycle(b.id) })
      li.appendChild(btn)
      ol.appendChild(li)
      rows[b.id] = { li: li, btn: btn, status: status, done: done, book: b }
    })
    var empty = el('li', 'empty', "You've read everything here. Journey before destination.")
    empty.id = 'empty'
    empty.hidden = true
    ol.appendChild(empty)
  }

  function paintRow(id) {
    var r = rows[id], s = state.status[id] || 0
    r.li.classList.toggle('reading', s === 1)
    r.li.classList.toggle('read', s === 2)
    r.status.textContent = LABELS[s]
    r.done.textContent = s === 2 && state.finished[id] ? 'Finished ' + fmtDate(state.finished[id]) : ''
    r.btn.setAttribute('aria-label', r.book.n + '. ' + r.book.title + ': ' + LABELS[s] + (viewOnly ? '' : '. Activate to change.'))
    if (viewOnly) r.btn.setAttribute('aria-disabled', 'true')
  }
  function fmtDate(d) {
    return new Date(d + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  }

  function applyFilter() {
    var shown = 0
    BOOKS.forEach(function (b) {
      var hide = (filter === 'novels' && b.type !== 'Novel') || (filter === 'left' && state.status[b.id] === 2)
      rows[b.id].li.hidden = hide
      if (!hide) shown++
    })
    $('empty').hidden = !(filter === 'left' && shown === 0)
  }

  function cycle(id) {
    if (viewOnly) return
    var s = ((state.status[id] || 0) + 1) % 3
    if (s) state.status[id] = s; else delete state.status[id]
    if (s === 2) state.finished[id] = today(); else delete state.finished[id]
    save()
    paintRow(id)
    if (filter === 'left') applyFilter()
    refresh()
  }

  // ---- Summary --------------------------------------------------------------
  function buildGroups() {
    var box = $('groups')
    Object.keys(GROUPS).forEach(function (key) {
      var row = el('div', 'group')
      var dot = el('span', 'dot'); dot.style.background = GROUPS[key].color
      row.appendChild(dot)
      row.appendChild(el('span', null, GROUPS[key].label))
      var n = el('span', 'n'); n.id = 'g-' + key
      row.appendChild(n)
      box.appendChild(row)
    })
  }

  function refresh() {
    var s = stats()
    $('pct').textContent = s.pct + '%'
    $('count').textContent = s.read + ' of ' + s.total + ' read' + (s.reading ? ' · ' + s.reading + ' in progress' : '')
    $('bar-read').style.width = (s.read / s.total * 100) + '%'
    $('bar-reading').style.width = (s.reading / s.total * 100) + '%'

    Object.keys(GROUPS).forEach(function (key) {
      var all = BOOKS.filter(function (b) { return b.group === key })
      var done = all.filter(function (b) { return state.status[b.id] === 2 }).length
      $('g-' + key).textContent = done + '/' + all.length
    })

    var next = $('next')
    next.textContent = ''
    var reading = BOOKS.filter(function (b) { return state.status[b.id] === 1 })
    var up = BOOKS.filter(function (b) { return !state.status[b.id] })[0]
    if (reading.length) {
      next.appendChild(document.createTextNode('Reading: '))
      next.appendChild(el('strong', null, reading.map(function (b) { return b.title }).join(', ')))
      if (up) next.appendChild(document.createTextNode('. '))
    }
    if (up) {
      next.appendChild(document.createTextNode('Next in order: '))
      next.appendChild(el('strong', null, up.title))
      next.appendChild(document.createTextNode('.'))
    } else if (!reading.length) {
      next.appendChild(document.createTextNode('Every Cosmere book read. Time for a reread.'))
    }

    if (!viewOnly) { drawCard(); updateLinks() }
  }

  // ---- Share card -----------------------------------------------------------
  var cardTimer = null
  function drawCard() {
    clearTimeout(cardTimer)
    cardTimer = setTimeout(paintCard, 30)
  }

  function shortTitle(t) {
    return t.replace(/^Mistborn: /, '').replace(/^The /, '')
  }

  function wrap(ctx, text, maxW, maxLines) {
    var words = text.split(' '), lines = [], line = ''
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w } else line = test
    })
    if (line) lines.push(line)
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines)
      var last = lines[maxLines - 1]
      while (ctx.measureText(last + '…').width > maxW && last.length > 1) last = last.slice(0, -1)
      lines[maxLines - 1] = last.replace(/\s+$/, '') + '…'
    }
    return lines
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.arcTo(x + w, y + h, x, y + h, r)
    ctx.arcTo(x, y + h, x, y, r)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
  }

  function paintCard() {
    var c = $('card'), ctx = c.getContext('2d')
    var css = getComputedStyle(document.documentElement)
    var v = function (n) { return css.getPropertyValue(n).trim() }
    var W = 1200, H = 630, P = 56
    var font = "'Geist', system-ui, sans-serif", mono = "'Geist Mono', ui-monospace, monospace"
    var s = stats()

    ctx.fillStyle = v('--bg'); ctx.fillRect(0, 0, W, H)

    ctx.fillStyle = v('--accent')
    ctx.font = '500 18px ' + mono
    ctx.textBaseline = 'alphabetic'
    ctx.fillText('COSMERE READING CHART', P, P + 16)

    ctx.fillStyle = v('--ink')
    ctx.font = '700 44px ' + font
    var heading = state.name ? possessive(state.name) + ' journey' : 'My Cosmere journey'
    ctx.fillText(wrap(ctx, heading, 700, 1)[0], P, P + 70)

    ctx.fillStyle = v('--muted')
    ctx.font = '400 22px ' + font
    ctx.fillText(s.read + ' of ' + s.total + ' read' + (s.reading ? ' · ' + s.reading + ' in progress' : ''), P, P + 108)

    ctx.textAlign = 'right'
    ctx.fillStyle = v('--ink')
    ctx.font = '700 96px ' + font
    ctx.fillText(s.pct + '%', W - P, P + 92)
    ctx.textAlign = 'left'

    // Progress bar
    var by = P + 132, bw = W - 2 * P
    ctx.fillStyle = v('--soft'); roundRect(ctx, P, by, bw, 10, 5); ctx.fill()
    ctx.save(); roundRect(ctx, P, by, bw, 10, 5); ctx.clip()
    ctx.fillStyle = v('--read'); ctx.fillRect(P, by, bw * s.read / s.total, 10)
    ctx.fillStyle = v('--reading'); ctx.fillRect(P + bw * s.read / s.total, by, bw * s.reading / s.total, 10)
    ctx.restore()

    // Tiles, one per book, in reading order
    var cols = 7, gap = 8, top = by + 30
    var rowsN = Math.ceil(BOOKS.length / cols)
    var tw = (bw - gap * (cols - 1)) / cols
    var th = Math.min(66, (H - 70 - top - gap * (rowsN - 1)) / rowsN)
    BOOKS.forEach(function (b, i) {
      var x = P + (i % cols) * (tw + gap), y = top + Math.floor(i / cols) * (th + gap)
      var st = state.status[b.id] || 0, col = GROUPS[b.group].color
      roundRect(ctx, x, y, tw, th, 9)
      if (st === 2) { ctx.fillStyle = col; ctx.fill() }
      else if (st === 1) {
        ctx.fillStyle = v('--surface'); ctx.fill()
        ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.stroke()
      } else {
        ctx.fillStyle = v('--surface'); ctx.fill()
        ctx.lineWidth = 1; ctx.strokeStyle = v('--line'); ctx.stroke()
      }
      ctx.fillStyle = st === 2 ? textOn(col) : st === 1 ? v('--ink') : v('--muted')
      ctx.globalAlpha = st === 0 ? 0.75 : 1
      ctx.font = '600 14px ' + font
      var lines = wrap(ctx, shortTitle(b.title), tw - 20, 2)
      var ly = y + th / 2 - (lines.length - 1) * 8 + 5
      lines.forEach(function (ln, k) { ctx.fillText(ln, x + 10, ly + k * 17) })
      ctx.globalAlpha = 1
    })

    // Footer
    ctx.fillStyle = v('--muted')
    ctx.font = '500 17px ' + mono
    ctx.fillText('ballou.rocks/cosmere', P, H - 30)
    ctx.textAlign = 'right'
    ctx.font = '400 16px ' + font
    var lx = W - P
    ;[['Read', 'fill'], ['Reading', 'ring'], ['To read', 'empty']].reverse().forEach(function (it) {
      ctx.fillStyle = v('--muted')
      ctx.fillText(it[0], lx, H - 30)
      lx -= ctx.measureText(it[0]).width + 10
      roundRect(ctx, lx - 16, H - 45, 16, 16, 4)
      if (it[1] === 'fill') { ctx.fillStyle = v('--ink'); ctx.fill() }
      else if (it[1] === 'ring') { ctx.lineWidth = 2.5; ctx.strokeStyle = v('--ink'); ctx.stroke() }
      else { ctx.lineWidth = 1; ctx.strokeStyle = v('--muted'); ctx.stroke() }
      lx -= 34
    })
    ctx.textAlign = 'left'
  }

  // White or near-black text, whichever reads better on a tile colour.
  function textOn(hex) {
    var n = parseInt(hex.slice(1), 16)
    var lin = function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4) }
    var L = 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255)
    return (1.05) / (L + 0.05) >= (L + 0.05) / 0.0484 ? '#FFFFFF' : '#1A1714'
  }

  function cardBlob() {
    return new Promise(function (resolve) { $('card').toBlob(resolve, 'image/png') })
  }
  function fileName() {
    return (state.name ? state.name.replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '') + '-' : '') + 'cosmere-progress.png'
  }
  function shareText() {
    var s = stats()
    return "I've read " + s.read + ' of ' + s.total + " books in Brandon Sanderson's Cosmere (" + s.pct + '%).' +
      (s.reading ? ' Currently reading ' + BOOKS.filter(function (b) { return state.status[b.id] === 1 }).map(function (b) { return b.title }).join(' and ') + '.' : '')
  }

  function updateLinks() {
    var url = shareUrl(), text = shareText(), e = encodeURIComponent
    $('s-x').href = 'https://x.com/intent/post?text=' + e(text) + '&url=' + e(url)
    $('s-bsky').href = 'https://bsky.app/intent/compose?text=' + e(text + ' ' + url)
    $('s-threads').href = 'https://www.threads.net/intent/post?text=' + e(text + ' ' + url)
    $('s-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + e(url)
    $('s-reddit').href = 'https://www.reddit.com/submit?url=' + e(url) + '&title=' + e(text)
  }

  function say(msg) { $('share-status').textContent = msg }

  function setupShare() {
    $('name').value = state.name
    $('name').addEventListener('input', function () {
      state.name = this.value.trim().slice(0, 40)
      save(); drawCard(); updateLinks()
    })

    $('download').addEventListener('click', function () {
      cardBlob().then(function (blob) {
        var a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = fileName()
        document.body.appendChild(a); a.click(); a.remove()
        setTimeout(function () { URL.revokeObjectURL(a.href) }, 4000)
        say('Image saved. Attach it to your post.')
      })
    })

    $('copy-link').addEventListener('click', function () {
      var url = shareUrl()
      var done = function () { say('Link copied. Anyone who opens it sees your chart.') }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(done, function () { say(url) })
      } else say(url)
    })

    // Native share sheet (phones, Safari, Edge): sends the image itself.
    if (navigator.share && navigator.canShare) {
      var probe = new File([new Blob(['x'], { type: 'image/png' })], 'x.png', { type: 'image/png' })
      var ok = false
      try { ok = navigator.canShare({ files: [probe] }) } catch (e) {}
      if (ok) {
        var btn = $('share-native')
        btn.hidden = false
        btn.addEventListener('click', function () {
          cardBlob().then(function (blob) {
            var file = new File([blob], fileName(), { type: 'image/png' })
            return navigator.share({ files: [file], title: 'My Cosmere reading chart', text: shareText() + ' ' + shareUrl() })
          }).catch(function (err) {
            if (err && err.name !== 'AbortError') say("Your device couldn't share the image. Try Download image instead.")
          })
        })
      }
    }
  }

  // ---- Backup / restore / reset ----------------------------------------------
  function setupTools() {
    $('export').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify({ app: 'cosmere-chart', version: 1, saved: today(), status: state.status, finished: state.finished, name: state.name }, null, 2)], { type: 'application/json' })
      var a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'cosmere-chart-backup.json'
      document.body.appendChild(a); a.click(); a.remove()
      setTimeout(function () { URL.revokeObjectURL(a.href) }, 4000)
    })
    $('import').addEventListener('change', function () {
      var f = this.files && this.files[0]
      if (!f) return
      var reader = new FileReader()
      reader.onload = function () {
        try {
          var data = JSON.parse(reader.result)
          if (data.app !== 'cosmere-chart') throw new Error('not a backup')
          if (!confirm('Replace your chart with this backup?')) return
          state = clean(data)
          save(); repaintAll()
        } catch (e) { alertMsg("That file isn't a Cosmere chart backup.") }
      }
      reader.readAsText(f)
      this.value = ''
    })
    $('reset').addEventListener('click', function () {
      if (!confirm('Clear every book on your chart? This can\'t be undone unless you have a backup.')) return
      state = blank()
      save(); repaintAll(); $('name').value = ''
    })
  }
  function alertMsg(m) { var p = $('share-status'); p.textContent = m; p.scrollIntoView({ block: 'center' }) }

  function repaintAll() {
    BOOKS.forEach(function (b) { paintRow(b.id) })
    applyFilter(); refresh()
  }

  // ---- Theme ----------------------------------------------------------------
  function setupTheme() {
    var b = $('theme')
    var cur = function () { return document.documentElement.getAttribute('data-theme') || 'light' }
    var ICONS = {
      moon: '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
      sun: '<circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
    }
    var label = function () {
      var dark = cur() === 'dark'
      b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' + (dark ? ICONS.sun : ICONS.moon) + '</svg><span>' + (dark ? 'Light' : 'Dark') + '</span>'
      b.setAttribute('aria-label', 'Switch to ' + (dark ? 'light' : 'dark') + ' mode')
    }
    label()
    b.addEventListener('click', function () {
      var t = cur() === 'dark' ? 'light' : 'dark'
      document.documentElement.setAttribute('data-theme', t)
      try { localStorage.setItem('cc-theme', t) } catch (e) {}
      var m = document.querySelector('meta[name="theme-color"]')
      if (m) m.setAttribute('content', t === 'dark' ? '#1A1714' : '#F5EFE6')
      label()
      if (!viewOnly) drawCard()
    })
  }

  // ---- Shared view ----------------------------------------------------------
  function setupShared() {
    if (!viewOnly) return
    document.body.classList.add('viewonly')
    $('shared-banner').hidden = false
    $('shared-who').textContent = state.name || 'Someone'
    $('share').hidden = true
    document.title = (state.name ? possessive(state.name) : 'A shared') + ' Cosmere Reading Chart'
    var hasMine = false
    try { hasMine = !!localStorage.getItem(KEY) } catch (e) {}
    $('adopt').addEventListener('click', function () {
      if (hasMine && !confirm('Replace your own chart with this one?')) return
      var keep = state
      viewOnly = false
      state = clean({ status: keep.status, finished: {}, name: '' })
      save()
      location.replace('/cosmere/')
    })
  }
  window.addEventListener('hashchange', function () { if (fromHash() || viewOnly) location.reload() })

  // ---- Go -------------------------------------------------------------------
  document.querySelectorAll('.chip').forEach(function (c) {
    c.addEventListener('click', function () {
      filter = c.getAttribute('data-filter')
      document.querySelectorAll('.chip').forEach(function (o) { o.classList.toggle('active', o === c) })
      applyFilter()
    })
  })

  buildList()
  buildGroups()
  setupTheme()
  setupShared()
  if (!viewOnly) { setupShare(); setupTools() } else { document.querySelector('.tools').hidden = true }
  repaintAll()
  if (document.fonts && document.fonts.ready && !viewOnly) document.fonts.ready.then(drawCard)

  // Another tab changed the chart.
  window.addEventListener('storage', function (e) {
    if (e.key === KEY && !viewOnly) { state = load(); $('name').value = state.name; repaintAll() }
  })
})()
