// A working sketch of the plugin: keys, dial and touch strip drive the TV above them.
(function () {
  var cv = document.getElementById('tv');
  if (!cv) return;
  var $ = function (id) { return document.getElementById(id); };
  var g = cv.getContext('2d'), dial = $('dial'), hint = $('hint'), box = $('volbox');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var s = { vol: 24, mute: false, play: true, src: 'music', turn: 0, pos: 0 };

  function show(msg) {
    var v = s.mute ? 'Mute' : s.vol;
    $('num').textContent = v; $('snum').textContent = v;
    $('fill').style.width = $('sfill').style.width = s.vol + '%';
    box.classList.toggle('muted', s.mute);
    dial.setAttribute('aria-valuenow', s.vol);
    dial.setAttribute('aria-valuetext', s.mute ? 'Muted' : 'Volume ' + s.vol);
    dial.style.setProperty('--turn', s.turn + 'deg');
    if (msg) hint.textContent = msg;
    if (still) draw();
  }
  function vol(d) { s.vol = Math.max(0, Math.min(100, s.vol + d)); s.turn += d * 12; s.mute = false; }

  var acts = {
    up: function () { vol(1); show('Volume up.'); },
    down: function () { vol(-1); show('Volume down.'); },
    set: function () { s.vol = 15; s.mute = false; show('Set volume. This key always goes to 15.'); },
    mute: function () { s.mute = !s.mute; show(s.mute ? 'Muted.' : 'Sound back on.'); },
    play: function () { s.play = !s.play; show(s.play ? 'Playing.' : 'Paused.'); },
    rewind: function () { s.pos = Math.max(0, s.pos - 6); show('Rewind.'); },
    launch: function () { s.src = 'music'; show('Launch app. This key opens the music app on the TV.'); },
    input: function () { s.src = 'hdmi'; show('Switch input. This key goes to HDMI 1.'); }
  };
  document.querySelectorAll('[data-act]').forEach(function (b) {
    b.addEventListener('click', function () { acts[b.dataset.act](); });
  });

  // Dial: drag around or up and down, scroll, or use arrow keys. A press without a turn mutes.
  var from = null, moved = false;
  dial.addEventListener('pointerdown', function (e) { from = { x: e.clientX, y: e.clientY }; moved = false; dial.setPointerCapture(e.pointerId); });
  dial.addEventListener('pointermove', function (e) {
    if (!from) return;
    var d = Math.trunc(((e.clientX - from.x) - (e.clientY - from.y)) / 7);
    if (d) { from = { x: e.clientX, y: e.clientY }; moved = true; vol(d); show('Turn the dial for volume.'); }
  });
  dial.addEventListener('pointerup', function () { if (from && !moved) acts.mute(); from = null; });
  dial.addEventListener('pointercancel', function () { from = null; });
  dial.addEventListener('wheel', function (e) { e.preventDefault(); vol(e.deltaY < 0 ? 1 : -1); show('Turn the dial for volume.'); }, { passive: false });
  dial.addEventListener('keydown', function (e) {
    var k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (k) { e.preventDefault(); vol(k); show('Turn the dial for volume.'); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); acts.mute(); }
  });

  function draw() {
    var w = cv.width, h = cv.height, i;
    if (s.src === 'hdmi') {
      g.fillStyle = '#35566b'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#e9eef1'; g.fillRect(w * .1, h * .12, w * .5, h * .56);
      g.fillStyle = '#c3ced5'; g.fillRect(w * .1, h * .12, w * .5, h * .06);
      g.fillStyle = '#f4dfa8'; g.fillRect(w * .5, h * .27, w * .38, h * .46);
      g.fillStyle = '#d8bc72'; g.fillRect(w * .5, h * .27, w * .38, h * .06);
      g.fillStyle = '#fff'; g.font = '600 26px "Red Hat Text",sans-serif'; g.fillText('HDMI 1', w - 130, 44);
      return;
    }
    g.fillStyle = '#12232b'; g.fillRect(0, 0, w, h);
    var loud = s.mute ? 0 : .25 + s.vol / 130, n = 40, bw = w / n;
    for (i = 0; i < n; i++) {
      var a = Math.abs(Math.sin(i * .55 + s.pos * 2.1) * .6 + Math.sin(i * .21 - s.pos * 1.3) * .4);
      var bh = Math.max(6, a * loud * h * .62);
      g.fillStyle = i % 5 ? '#f0a35e' : '#f6dcb4';
      g.fillRect(i * bw + 3, h * .66 - bh, bw - 6, bh);
    }
    if (!s.play) { g.fillStyle = '#fff'; g.fillRect(w / 2 - 34, h * .3, 22, 84); g.fillRect(w / 2 + 12, h * .3, 22, 84); }
  }
  var last = 0;
  function loop(t) { if (s.play && last) s.pos += Math.min(.1, (t - last) / 1000); last = t; draw(); requestAnimationFrame(loop); }
  show();
  if (still) draw(); else requestAnimationFrame(loop);
})();
