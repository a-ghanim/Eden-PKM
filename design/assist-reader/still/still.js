/* Static-still helper. Sets layout state only; nothing here is interaction.
   1. A full gloss opens under the line that holds the word: the paragraph is split after that line.
   2. Margin notes and Plain-words tags sit level with their anchor in the lane; a later note
      moves below an earlier one, never over it. */
(function () {
  var root = document.documentElement;
  var done = false;

  function loadAll() {
    var jobs = [
      document.fonts.load('400 21px Newsreader', 'Aa'),
      document.fonts.load('500 60px Newsreader', 'Aa'),
      document.fonts.load('600 21px Newsreader', 'Aa'),
      document.fonts.load('400 13px "IBM Plex Sans"', 'Aa'),
      document.fonts.load('500 13px "IBM Plex Sans"', 'Aa'),
      document.fonts.load('600 13px "IBM Plex Sans"', 'Aa'),
      document.fonts.load('400 22px "Noto Naskh Arabic"', 'ابت'),
      document.fonts.load('600 52px "Noto Naskh Arabic"', 'ابت'),
      document.fonts.load('400 16px "IBM Plex Sans Arabic"', 'ابت'),
      document.fonts.load('500 16px "IBM Plex Sans Arabic"', 'ابت')
    ];
    return Promise.all(jobs).catch(function () {});
  }

  function splitAfterLine(block) {
    var btn = document.getElementById(block.getAttribute('data-for'));
    if (!btn) return;
    var p = btn.closest('p');
    if (!p) return;
    var lineBottom = btn.getBoundingClientRect().bottom;
    var walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    var n, found = null, range = document.createRange();
    while ((n = walker.nextNode())) {
      if (btn.contains(n)) continue;
      if (!(btn.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
      var t = n.nodeValue;
      for (var i = 0; i < t.length; i++) {
        if (/\s/.test(t[i])) continue;
        range.setStart(n, i); range.setEnd(n, i + 1);
        var r = range.getClientRects()[0];
        if (r && r.top >= lineBottom - 2) { found = [n, i]; break; }
      }
      if (found) break;
    }
    p.classList.add('split-head');
    if (!found) { p.after(block); return; }
    var tail = document.createRange();
    tail.setStart(found[0], found[1]);
    tail.setEnd(p, p.childNodes.length);
    var frag = tail.extractContents();
    var p2 = p.cloneNode(false);
    p2.removeAttribute('id');
    p2.classList.remove('split-head');
    p2.classList.add('cont');
    p2.appendChild(frag);
    p.after(block, p2);
  }

  function align() {
    document.querySelectorAll('.hashiya').forEach(function (lane) {
      var laneTop = lane.getBoundingClientRect().top;
      var items = Array.prototype.slice.call(lane.querySelectorAll('[data-align]'));
      var placed = items.map(function (it) {
        var tgt = document.querySelector(it.getAttribute('data-align'));
        if (!tgt) return null;
        var r = tgt.getBoundingClientRect();
        var cy;
        if (it.hasAttribute('data-line')) {
          var lh = parseFloat(getComputedStyle(tgt).lineHeight) || 38;
          cy = r.top + (parseFloat(it.getAttribute('data-line')) + 0.5) * lh;
        } else {
          cy = r.top + r.height / 2;
        }
        var first = parseFloat(it.getAttribute('data-first')) || 19;
        return { it: it, top: cy - laneTop - first / 2 };
      }).filter(Boolean);
      placed.sort(function (a, b) { return a.top - b.top; });
      var prev = -1e9;
      placed.forEach(function (o) {
        var top = Math.max(o.top, prev + 10);
        o.it.style.top = top + 'px';
        prev = top + o.it.getBoundingClientRect().height;
      });
    });
  }

  // A label that would leave the column is moved back inside it, toward the word's start.
  function clampLabels() {
    document.querySelectorAll('.gloss-label').forEach(function (lab) {
      lab.style.translate = '';
      var col = lab.closest('.matn');
      if (!col) return;
      var cs = getComputedStyle(col);
      var c = col.getBoundingClientRect();
      var left = c.left + parseFloat(cs.paddingLeft || 0), right = c.right - parseFloat(cs.paddingRight || 0);
      var r = lab.getBoundingClientRect();
      var dx = 0;
      if (r.right > right) dx = right - r.right;
      else if (r.left < left) dx = left - r.left;
      if (dx) lab.style.translate = 'calc(-50% + ' + dx.toFixed(1) + 'px) 0';
    });
  }

  function run() {
    if (!done) {
      done = true;
      document.querySelectorAll('.gloss-full[data-for]').forEach(splitAfterLine);
    }
    clampLabels();
    align();
    root.setAttribute('data-ready', '1');
  }

  window.addEventListener('load', function () {
    loadAll().then(function () { return document.fonts.ready; }).then(function () {
      setTimeout(run, 30);
    });
  });
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', function () { if (done) { clampLabels(); align(); } });
  }
})();
