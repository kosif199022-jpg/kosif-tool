/* ---------- Living Pen, ported to the browser ----------
   centripetal Catmull-Rom (science/curves.py), minimum-jerk easing (science/gait.py),
   swept qalam nib at 45° (tools.Qalam + render.py), drawing order by kind then nearest neighbour (plan.order),
   and stroke timing with pen-up travel and lift pauses (plan.timeline). */
const PEN = {
  minJerk: (s) => { s = Math.min(Math.max(s, 0), 1); return 10 * s ** 3 - 15 * s ** 4 + 6 * s ** 5; },
  catmull(pts, k = 10) {
    if (pts.length < 3) return pts.slice();
    const p = [pts[0], ...pts, pts[pts.length - 1]], out = [];
    const tj = (t, a, b) => t + Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), 1e-9) ** 0.5;
    for (let i = 1; i < p.length - 2; i++) {
      const [p0, p1, p2, p3] = [p[i - 1], p[i], p[i + 1], p[i + 2]];
      const t0 = 0, t1 = tj(t0, p0, p1), t2 = tj(t1, p1, p2), t3 = tj(t2, p2, p3);
      for (let j = 0; j < k; j++) {
        const t = t1 + (t2 - t1) * j / k, L = (a, b, ta, tb) => [((tb - t) * a[0] + (t - ta) * b[0]) / (tb - ta), ((tb - t) * a[1] + (t - ta) * b[1]) / (tb - ta)];
        const a1 = L(p0, p1, t0, t1), a2 = L(p1, p2, t1, t2), a3 = L(p2, p3, t2, t3), b1 = L(a1, a2, t0, t2), b2 = L(a2, a3, t1, t3);
        out.push(L(b1, b2, t1, t2));
      }
    }
    out.push(pts[pts.length - 1]); return out;
  },
  len(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; },
  timeline(strokes, speed = 700, upSpeed = 6000, lift = 0.012) {
    let t = 0, prev = null;
    for (const s of strokes) {
      if (prev) t += lift + Math.hypot(s.pts[0][0] - prev[0], s.pts[0][1] - prev[1]) / upSpeed;
      s.len = PEN.len(s.pts); s.t0 = t; s.t1 = t + s.len / (s.speed || speed) + (s.hold || 0); t = s.t1; prev = s.pts[s.pts.length - 1];
    }
    return t;
  },
  /* swept nib: quad between consecutive nib positions, the line nib rotated to `angle` */
  nib(ctx, pts, upto, width, color, angle = 45) {
    const a = angle * Math.PI / 180, ax = Math.cos(a), ay = Math.sin(a);
    ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = Math.max(1, width * .16); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    let acc = 0; const total = PEN.len(pts);
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (acc >= upto) break;
      const f = Math.min(1, (upto - acc) / (d || 1)), r = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
      const pr = (s) => 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, Math.max(0, s / total)));
      const h0 = width / 2 * pr(acc), h1 = width / 2 * pr(acc + d * f);
      ctx.save(); ctx.beginPath();
      ctx.moveTo(p[0] - ax * h0, p[1] - ay * h0); ctx.lineTo(p[0] + ax * h0, p[1] + ay * h0); ctx.lineTo(r[0] + ax * h1, r[1] + ay * h1); ctx.lineTo(r[0] - ax * h1, r[1] - ay * h1); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(r[0], r[1]); ctx.stroke();
      acc += d;
    }
  },
  wobble(a, b, seed, amp = 0.9) { let s = seed; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647 - .5; const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 22)), out = []; for (let i = 0; i <= n; i++) { const f = i / n; out.push([a[0] + (b[0] - a[0]) * f + (i && i < n ? rnd() * amp * 2 : 0), a[1] + (b[1] - a[1]) * f + (i && i < n ? rnd() * amp * 2 : 0)]); } return out; }
};

/* ---------- the warehouse plan (approximate, built from the location codes) ---------- */
const W = 360, H = 500, TOP = 26, BOT = 440, DOOR = [180, 488], OTHER = [306, 476];
const AX = {A: 304, B: 228, C: 152, D: 76};
let MAXN = {A: 60, B: 60, C: 70, D: 90};
function rackPt(z, n) { if (!AX[z]) return {x: OTHER[0], y: OTHER[1], side: 0, z: 'X', other: true}; const y = 52 + (Math.min(n, MAXN[z]) - 1) / Math.max(1, MAXN[z] - 1) * (BOT - 72); return {x: AX[z], y, side: n % 2 ? -1 : 1, z}; }
function walkPath(a, b) {
  if (a.door) return [[DOOR[0], DOOR[1]], [DOOR[0], BOT + 10], [b.x, BOT + 10], [b.x, b.y]];
  if (a.x === b.x && !a.other) return [[a.x, a.y], [b.x, b.y]];
  const ct = (a.y - TOP) + (b.y - TOP), cb = (BOT + 10 - a.y) + (BOT + 10 - b.y), yE = b.other || a.other || cb <= ct ? BOT + 10 : TOP;
  return [[a.x, a.y], [a.x, yE], [b.x, yE], [b.x, b.y]];
}
const walkCost = (a, b) => PEN.len(walkPath(a, b));
function route(stops) {
  /* plan.order rule: nearest neighbour from where the pen is, then a 2-opt pass on walking distance */
  let pen = {door: true, x: DOOR[0], y: DOOR[1]}; const left = stops.slice(), out = [];
  while (left.length) { let bi = 0, bd = Infinity; left.forEach((s, i) => { const d = walkCost(pen, s.p); if (d < bd) { bd = d; bi = i; } }); pen = left[bi].p; out.push(left.splice(bi, 1)[0]); }
  const tot = (r) => r.reduce((acc, s, i) => acc + walkCost(i ? r[i - 1].p : {door: true}, s.p), 0);
  let best = tot(out), improved = true, guard = 0;
  while (improved && guard++ < 40) { improved = false; for (let i = 0; i < out.length - 1; i++) for (let j = i + 1; j < out.length; j++) { const c = out.slice(0, i).concat(out.slice(i, j + 1).reverse(), out.slice(j + 1)); const v = tot(c); if (v + 0.5 < best) { best = v; out.splice(0, out.length, ...c); improved = true; } } }
  return out;
}
function mapDraw(canvas, stops, opts = {}) {
  const fig = canvas.parentElement, dpr = Math.min(2, devicePixelRatio || 1);
  let probe = fig.querySelector('.probe'); if (!probe) { probe = document.createElement('i'); probe.className = 'probe'; probe.hidden = true; fig.appendChild(probe); }
  const col = (v) => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color || '#14213d'; }; const cs = {col};
  const ink = col('--ink'), soft = col('--soft');
  const strokes = [];
  /* construction: the aisles' shelf lines; outline: rack marks; accent: the walk */
  let seed = 7;
  for (const z of ZONES) for (const s of [-1, 1]) strokes.push({kind: 0, pts: PEN.wobble([AX[z] + s * 16, 40], [AX[z] + s * 16, BOT - 6], seed += 13), w: 3.2, color: ink, speed: 3600});
  strokes.push({kind: 0, pts: PEN.wobble([18, BOT + 30], [W - 18, BOT + 30], 91), w: 2.4, color: soft, speed: 3600});
  for (const z of ZONES) for (let n = 10; n < MAXN[z]; n += 10) { const p = rackPt(z, n); strokes.push({kind: 1, pts: [[AX[z] - 22, p.y], [AX[z] - 12, p.y]], w: 1.6, color: soft, speed: 900, label: [AX[z] - 30, p.y, String(n)]}); }
  const rt = opts.route || [];
  let pen = {door: true}; const walk = [];
  rt.forEach((s, i) => { const seg = walkPath(pen, s.p); walk.push(...(walk.length ? seg.slice(1) : seg)); pen = s.p; s.at = walk.length - 1; });
  { const seen = new Map(); rt.forEach((s) => { const k = Math.round(s.p.x + s.p.side * 16) + ',' + Math.round(s.p.y / 8); s.dup = seen.get(k) || 0; seen.set(k, s.dup + 1); }); }
  let routeStroke = null;
  if (walk.length > 1) { const pts = PEN.catmull(walk, 12); routeStroke = {kind: 2, pts, w: 5.5, color: col('--gold') || '#c9a227', speed: Math.max(520, PEN.len(pts) / 2.4)}; strokes.push(routeStroke); }
  strokes.sort((a, b) => a.kind - b.kind);
  const total = PEN.timeline(strokes);
  /* stop times: when the route stroke reaches each stop's own point */
  if (routeStroke) rt.forEach((s) => { let best = 0, bd = Infinity, acc = 0; const pts = routeStroke.pts; for (let i = 0; i < pts.length; i++) { if (i) acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const d = Math.hypot(pts[i][0] - s.p.x, pts[i][1] - s.p.y); if (d < bd) { bd = d; best = acc; } } s.reach = routeStroke.t0 + best / routeStroke.len * (routeStroke.t1 - routeStroke.t0); });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || opts.instant;
  let start = 0, raf = canvas._raf; if (raf) cancelAnimationFrame(raf);
  function frame(now) {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    if (canvas.width !== Math.round(r.width * dpr)) { canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr); }
    const sc = Math.min(r.width / W, r.height / H), ox = (r.width - W * sc) / 2, oy = (r.height - H * sc) / 2;
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, r.width, r.height); ctx.translate(ox, oy); ctx.scale(sc, sc);
    if (!start) start = now; const t = reduce || canvas._done ? total + 9 : (now - start) / 1000;
    /* aisle washes and letters */
    for (const z of ZONES) { ctx.globalAlpha = Math.min(1, t * 1.5) * .9; const img = WCI[z]; if (img && img.complete && img.naturalWidth) ctx.drawImage(img, AX[z] - 34, 2, 68, 42); ctx.globalAlpha = 1; ctx.fillStyle = ink; ctx.font = '700 18px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText(z, AX[z], 30); }
    for (const s of strokes) { if (t < s.t0) continue; const f = PEN.minJerk((t - s.t0) / Math.max(.001, s.t1 - s.t0)); PEN.nib(ctx, s.pts, f * s.len, s.w, s.color); if (s.label && f > .99) { ctx.fillStyle = soft; ctx.font = '500 10px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText(s.label[2], s.label[0] - 6, s.label[1] + 3); } }
    ctx.fillStyle = soft; ctx.font = '600 12px "IBM Plex Sans Arabic", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('الباب', DOOR[0], H - 2);
    ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(DOOR[0], DOOR[1] - 8, 4, 0, 7); ctx.fill();
    if (rt.some((s) => s.p.other)) { ctx.strokeStyle = soft; ctx.setLineDash([4, 4]); ctx.strokeRect(OTHER[0] - 40, OTHER[1] - 16, 80, 30); ctx.setLineDash([]); ctx.fillStyle = soft; ctx.font = '600 10px "IBM Plex Sans Arabic"'; ctx.fillText('رفوف تانية', OTHER[0], OTHER[1] + 26); }
    rt.forEach((s, i) => { if (s.reach == null || t < s.reach) return; const g = Math.min(1, (t - s.reach) / .35), e = PEN.minJerk(g), cx = s.p.x + s.p.side * 16, cy = s.p.y + (s.dup || 0) * 15, rr = 11 * (0.6 + 0.4 * e);
      ctx.globalAlpha = .28 * e; ctx.fillStyle = zc2(s.p.z, cs); ctx.beginPath(); ctx.arc(cx, cy, rr * 1.9, 0, 7); ctx.fill(); ctx.globalAlpha = e; ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff'; ctx.font = '700 11px "IBM Plex Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), cx, cy + 4);
      if (rt.length === 1) { ctx.fillStyle = ink; ctx.font = '700 15px "IBM Plex Mono", monospace'; ctx.textAlign = s.p.side > 0 ? 'left' : 'right'; ctx.fillText(s.label, cx + s.p.side * 18, cy + 5); } });
    if (t < total + .6) canvas._raf = requestAnimationFrame(frame); else { canvas._done = true; canvas._raf = 0; }
  }
  canvas._done = false; canvas._frame = frame;
  canvas._raf = requestAnimationFrame(frame);
  if (!canvas._ro) { canvas._ro = new ResizeObserver(() => { if (canvas._done) requestAnimationFrame(canvas._frame); }); canvas._ro.observe(fig); }
}
const WCI = {}; for (const z of ZONES) { const im = new Image(); im.src = `img/z${z}.webp`; WCI[z] = im; }
function zc2(z, cs) { return cs.col('--' + (ZONES.includes(z) ? z : 'X')); }
