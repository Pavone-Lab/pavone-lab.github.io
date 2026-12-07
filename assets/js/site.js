/* Pavone Lab — hero raster (illustrative: spontaneous firing with network bursts) */
(function () {
  var canvas = document.getElementById("raster");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W, H, NOW, rows, dpr, spikes = [], pending = [], last = 0, nextBurst = 1.2, t = 0;
  var SPEED = 70;            // px per second
  var RATE = 0.55;           // background spikes per channel per second

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rows = Math.max(24, Math.floor(H / 7));
    NOW = Math.round(W * 0.86);
  }

  function rowY(r) { return 10 + r * (H - 20) / (rows - 1); }

  function addSpike(r, x) { spikes.push({ r: r, x: x, born: t }); }

  function step(dt) {
    t += dt;
    for (var i = 0; i < spikes.length; i++) spikes[i].x -= SPEED * dt;
    spikes = spikes.filter(function (s) { return s.x > -10; });
    pending = pending.filter(function (p) { if (p.at <= t) { addSpike(p.r, NOW); return false; } return true; });
    var n = rows * RATE * dt;
    while (Math.random() < n) { addSpike(Math.floor(Math.random() * rows), NOW); n -= 1; }
    if (t > nextBurst) {
      var origin = Math.floor(Math.random() * rows);
      for (var r = 0; r < rows; r++) {
        var delay = Math.pow(Math.abs(r - origin), 1.3) * 0.004;
        var count = 2 + Math.floor(Math.random() * 4);
        for (var k = 0; k < count; k++) {
          if (Math.random() < 0.85) pending.push({ r: r, at: t + delay + Math.random() * 0.12 });
        }
      }
      nextBurst = t + 2.6 + Math.random() * 3.4;
    }
  }

  function draw() {
    ctx.fillStyle = "#0c141d";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(220,230,239,0.05)";
    for (var r = 0; r < rows; r++) ctx.fillRect(0, rowY(r), NOW, 1);
    var grad = ctx.createLinearGradient(NOW - 40, 0, NOW, 0);
    grad.addColorStop(0, "rgba(86,180,233,0)"); grad.addColorStop(1, "rgba(86,180,233,0.10)");
    ctx.fillStyle = grad; ctx.fillRect(NOW - 40, 0, 40, H);
    ctx.fillStyle = "rgba(86,180,233,0.35)"; ctx.fillRect(NOW, 0, 1, H);
    for (var i = 0; i < spikes.length; i++) {
      var s = spikes[i], age = t - s.born;
      var glow = Math.max(0, 1 - age / 0.5);
      var y = rowY(s.r);
      if (glow > 0) {
        ctx.fillStyle = "rgba(86,180,233," + (0.35 * glow).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(s.x, y, 3 + 5 * glow, 0, 6.2832); ctx.fill();
      }
      ctx.fillStyle = glow > 0.2 ? "#d9efff" : "#2f86c8";
      ctx.fillRect(s.x - 1, y - 2, 2, 4);
    }
  }

  function frame(ts) {
    var dt = last ? Math.min((ts - last) / 1000, 0.05) : 0.016;
    last = ts;
    step(dt); draw();
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize);
  var warm = Math.ceil((NOW / SPEED + 1) / 0.03);
  for (var j = 0; j < warm; j++) step(0.03);
  if (reduce) { t += 1; draw(); } else { requestAnimationFrame(frame); }
})();
