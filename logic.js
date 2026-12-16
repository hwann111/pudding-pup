// 규칙만: 화면 없이도 돈다. 1초 60번, 안에서 6번 나눠 계산. 같은 입력이면 늘 같은 결과.
const PP = (() => {
  const SUB = 6, h = 1 / 360, G = 17, VMAX = 8.2, ACC = 13, R = .3, NP = 14;
  // 강아지 점: 0 뒷바퀴 1 앞바퀴 2 등뒤 3 등앞 4 코
  const DOG = [[-1.05, 0], [1.05, 0], [-1.1, -.62], [1.1, -.62], [1.62, -.85]], DM = [1.6, 1.6, .7, .7, .25], DC = [];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) DC.push([i, j, Math.hypot(DOG[i][0] - DOG[j][0], DOG[i][1] - DOG[j][1])]);
  // 푸딩 모양: 아래가 넓고 위가 살짝 오목(체리 자리)
  const PUD = [[-.5, 0], [-.25, 0], [0, 0], [.25, 0], [.5, 0], [.47, -.25], [.42, -.48], [.36, -.68], [.16, -.69], [0, -.65], [-.16, -.69], [-.36, -.68], [-.42, -.48], [-.47, -.25]], CR = .13;
  function build(str) { // 단계 글 → 땅과 장치
    const S = [], O = [], Z = []; let x = -6, y = 0; const seg = (x2, y2, k = 'g', v = 0) => { S.push({ x1: x, y1: y, x2, y2, k, v }); x = x2; y = y2; };
    S.push({ x1: -6, y1: -6, x2: -6, y2: 0, k: 'g', v: 0 }); seg(2.5, 0);
    for (const tok of str.trim().split(/\s+/)) { const c = tok[0], a = tok.slice(1).split(',').map(Number), L = a[0], x0 = x, y0 = y;
      if (c === 'f') seg(x + L, y); else if (c === 'i') seg(x + L, y, 'i'); else if (c === 'k') seg(x + L, y, 'k', a[1]); else if (c === 'u') seg(x + L, y, 'u', a[1] || 11); else if (c === 'o') seg(x + L, y, 'o', a[1] || 9);
      else if (c === 'r') { const n = Math.max(2, Math.ceil(L / .5)); for (let i = 1; i <= n; i++) seg(x0 + L * i / n, y0 - a[1] * (1 - Math.cos(Math.PI * i / n)) / 2); }
      else if (c === 'j') seg(x + L, y - a[1]); // 곧은 비탈(점프대)
      else if (c === 'h') { const n = Math.max(4, Math.ceil(L / .5)); for (let i = 1; i <= n; i++) seg(x0 + L * i / n, y0 - a[1] * (1 - Math.cos(2 * Math.PI * i / n)) / 2); }
      else if (c === 'b') { const n = a[1]; for (let q = 0; q < n; q++) for (let i = 1; i <= 6; i++) seg(x0 + L * (q + i / 6) / n, y0 - a[2] * Math.sin(Math.PI * i / 6)); }
      else if (c === 'd') { S.push({ x1: x, y1: y, x2: x, y2: y + a[0], k: 'g', v: 0 }); y += a[0]; } // 뚝 떨어지는 턱
      else if (c === 'g') { x += L; y -= a[1] || 0; }
      else if (c === 'm') { O.push({ k: 'm', x: x + L / 2, y, w: a[1], dx: a[2], dy: a[3], T: a[4], ph: a[5] || 0 }); x += L; y -= a[6] || 0; }
      else if (c === 'w') { O.push({ k: 'w', x: x + L / 2, y: y + .02, w: L - .3, a: a[1] || 0, v: 0 }); x += L; y -= a[2] || 0; }
      else if (c === 'c') { const n = a[1]; for (let i = 0; i < n; i++) O.push({ k: 'c', x: x + L * (i + .5) / n, y, w: L / n - .04, t: -1, f: 0 }); x += L; }
      else if (c === 'p') { seg(x + L, y); O.push({ k: 'p', x: x0 + L / 2, y: y - a[1] - a[2], l: a[1], T: a[3], ph: a[4] || 0, r: .42 }); }
      else if (c === 'l') { seg(x + L, y); S.push({ x1: x0 + L * .2, y1: y - a[1], x2: x0 + L * .8, y2: y - a[1], k: 'l', v: 0 }); }
      else if (c === 'v') { seg(x + L, y); Z.push({ x1: x0, x2: x, y1: y - (a[3] || 6), y2: y + 4, ax: a[1], ay: -a[2] }); }
      else if (c === 'V') { Z.push({ x1: x, x2: x + L, y1: y - 7, y2: y + 6, ax: a[1], ay: -a[2] }); x += L; y -= a[3] || 0; }
      else throw Error('모르는 글자 ' + tok); }
    const gx = x; seg(x + 4.6, y); S.push({ x1: x, y1: y - 5, x2: x, y2: y, k: 'g', v: 0 }); let low = 0; for (const s of S) low = Math.max(low, s.y1, s.y2);
    const B = []; S.forEach((s, i) => { for (let b = Math.floor(Math.min(s.x1, s.x2) - .5); b <= Math.floor(Math.max(s.x1, s.x2) + .5); b++) (B[b + 10] ||= []).push(i); }); return { S, O, Z, B, gx, gy: y, end: x, low: low + 5 }; }
  function start(W, n = 1) { const N = 5 + n * NP + 1, x = new Float64Array(N), y = new Float64Array(N), w = new Float64Array(N); DOG.forEach((p, i) => { x[i] = p[0]; y[i] = p[1] - R; w[i] = 1 / DM[i]; });
    for (let k = 0; k < n; k++) PUD.forEach((p, i) => { const q = 5 + k * NP + i; x[q] = p[0]; y[q] = p[1] - R - .66 - k * .72; w[q] = 1 / .05; }); const c = N - 1; x[c] = 0; y[c] = -R - .66 - n * .72 - CR - .02; w[c] = 1 / .02;
    return { W, n, N, x, y, px: x.slice(), py: y.slice(), w, o: W.O.map(o => ({ ...o, sx: 0, sy: 0, cx: o.x, cy: o.y, ox: o.x, oy: o.y })), t: 0, hold: 0, dead: 0, won: 0, cherry: 1, air: 0, on: [0, 0], out: [], spin: [0, 0] }; }
  const clone = s => ({ ...s, x: s.x.slice(), y: s.y.slice(), px: s.px.slice(), py: s.py.slice(), o: s.o.map(o => ({ ...o })), on: s.on.slice(), spin: s.spin.slice(), out: [] });
  function hit(s, i, r, x1, y1, x2, y2, mu, svx, svy, ob) { // 점 i(반지름 r)와 선분. 닿으면 밀고 마찰
    const { x, y, px, py } = s, dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy; let t = ((x[i] - x1) * dx + (y[i] - y1) * dy) / L; t = t < 0 ? 0 : t > 1 ? 1 : t; let nx = x[i] - x1 - dx * t, ny = y[i] - y1 - dy * t, d = Math.sqrt(nx * nx + ny * ny); if (d >= r || d < 1e-9) return 0;
    nx /= d; ny /= d; let q = r - d; if (ob && ob.k === 'w') { const lx = x1 + dx * t - ob.x, ly = y1 + dy * t - ob.y, lev = lx * ny - ly * nx, I = ob.w * ob.w * .9, k = 1 / (s.w[i] + lev * lev / I); ob.v -= lev * q * k / I / h; q *= s.w[i] * k; }
    x[i] += nx * q; y[i] += ny * q; const tx = -ny, ty = nx; let v = (x[i] - px[i] - svx * h) * tx + (y[i] - py[i] - svy * h) * ty; const m = mu * q; v = v > m ? m : v < -m ? -m : v; x[i] -= tx * v; y[i] -= ty * v; hit.nx = nx; hit.ny = ny; hit.t = t; return q; }
  function deck(s, i, r, a, b, x1, y1, x2, y2, dep, mu) { // 등판(한쪽 면): 안쪽은 왼쪽 법선 쪽
    const { x, y, px, py, w } = s, dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), tx = dx / L, ty = dy / L, nx = ty, ny = -tx, u = ((x[i] - x1) * tx + (y[i] - y1) * ty) / L; if (u < 0 || u > 1) return; const d = (x[i] - x1) * nx + (y[i] - y1) * ny; if (d >= r || d < -dep) return;
    const wa = a === b ? 1 : 1 - u, wb = a === b ? 0 : u, W = w[i] + wa * wa * w[a] + wb * wb * w[b], q = (r - d) / W; x[i] += nx * q * w[i]; y[i] += ny * q * w[i]; const ex = r - d - .004; if (ex > 0) { px[i] += nx * ex / W * w[i]; py[i] += ny * ex / W * w[i]; } x[a] -= nx * q * w[a] * wa; y[a] -= ny * q * w[a] * wa; x[b] -= nx * q * w[b] * wb; y[b] -= ny * q * w[b] * wb;
    let v = (x[i] - px[i] - wa * (x[a] - px[a]) - wb * (x[b] - px[b])) * tx + (y[i] - py[i] - wa * (y[a] - py[a]) - wb * (y[b] - py[b])) * ty; const m = mu * (r - d); v = (v > m ? m : v < -m ? -m : v) / W; x[i] -= tx * v * w[i]; y[i] -= ty * v * w[i]; x[a] += tx * v * w[a] * wa; y[a] += ty * v * w[a] * wa; x[b] += tx * v * w[b] * wb; y[b] += ty * v * w[b] * wb; }
  function inPoly(s, i, k, r) { // 점 i가 푸딩 k 안에 있으면 가장 가까운 변으로 밀어낸다
    const { x, y, w, px, py } = s, o = 5 + k * NP; let ins = false, best = 9, bj = 0, bu = 0, bx = 0, by = 0; const X = x[i], Y = y[i]; if (Math.abs(X - x[o + 2]) > 1.3 || Math.abs(Y - y[o + 2]) > 1.5) return 0;
    for (let j = 0, p = NP - 1; j < NP; p = j++) { const ax = x[o + p], ay = y[o + p], cx = x[o + j], cy = y[o + j]; if ((ay > Y) !== (cy > Y) && X < (cx - ax) * (Y - ay) / (cy - ay) + ax) ins = !ins; const dx = cx - ax, dy = cy - ay, L = dx * dx + dy * dy || 1e-9; let u = ((X - ax) * dx + (Y - ay) * dy) / L; u = u < 0 ? 0 : u > 1 ? 1 : u; const ex = X - ax - dx * u, ey = Y - ay - dy * u, d = ex * ex + ey * ey; if (d < best) { best = d; bj = p; bu = u; bx = ex; by = ey; } }
    const d = Math.sqrt(best); if (!ins && d >= r || d < 1e-9) return 0; const a = o + bj, b = o + (bj + 1) % NP, q0 = ins ? d + r : r - d, f = ins ? -1 / d : 1 / d, nx = bx * f, ny = by * f, wa = 1 - bu, wb = bu, W = w[i] + wa * wa * w[a] + wb * wb * w[b], q = Math.min(q0, .06) / W;
    x[i] += nx * q * w[i]; y[i] += ny * q * w[i]; const ex = Math.min(q0, .06) - .004; if (ex > 0) { px[i] += nx * ex / W * w[i]; py[i] += ny * ex / W * w[i]; } x[a] -= nx * q * w[a] * wa; y[a] -= ny * q * w[a] * wa; x[b] -= nx * q * w[b] * wb; y[b] -= ny * q * w[b] * wb;
    const tx = -ny, ty = nx; let v = (x[i] - px[i] - wa * (x[a] - px[a]) - wb * (x[b] - px[b])) * tx + (y[i] - py[i] - wa * (y[a] - py[a]) - wb * (y[b] - py[b])) * ty; const m = .9 * q0; v = (v > m ? m : v < -m ? -m : v) / W; x[i] -= tx * v * w[i]; y[i] -= ty * v * w[i]; x[a] += tx * v * w[a] * wa; y[a] += ty * v * w[a] * wa; x[b] += tx * v * w[b] * wb; y[b] += ty * v * w[b] * wb; return 1; }
  function objs(s) { for (const o of s.o) { if (o.k === 'm') { const a = (s.t / o.T + o.ph) * 2 * Math.PI, c = Math.sin(a), vc = Math.cos(a) * 2 * Math.PI / o.T; o.cx = o.x + o.dx * c; o.cy = o.y - o.dy * c; o.sx = o.dx * vc; o.sy = -o.dy * vc; } else if (o.k === 'p') { const a = Math.sin((s.t / o.T + o.ph) * 2 * Math.PI) * 1.05; o.cx = o.x + Math.sin(a) * o.l; o.cy = o.y + Math.cos(a) * o.l; } else if (o.k === 'w') { o.v *= .9992; o.v -= o.a * 1.2 * h; o.a += o.v * h; if (Math.abs(o.a) > .42) { o.a = .42 * Math.sign(o.a); o.v *= -.15; } } else if (o.k === 'c' && o.t >= 0) { o.t += h; if (o.t > .55) { o.f += G * h; o.cy += o.f * h; o.sy = o.f; } } } }
  function sub(s, dir) { const { x, y, px, py, w, W, N } = s; s.t += h; objs(s); const cx = (x[0] + x[1]) / 2, cy = (y[0] + y[1]) / 2;
    for (let i = 0; i < N; i++) { let vx = (x[i] - px[i]) * .99985, vy = (y[i] - py[i]) * .99985; px[i] = x[i]; py[i] = y[i]; let ax = 0, ay = G; for (const z of W.Z) if (x[i] > z.x1 && x[i] < z.x2 && y[i] > z.y1 && y[i] < z.y2) { const f = i < 5 ? 1 : .8; ax += z.ax * f; ay += z.ay * f; } x[i] += vx + ax * h * h; y[i] += vy + ay * h * h; }
    if (!s.on[0] && !s.on[1] && dir) { const k = dir * 15 * h * h; for (let i = 0; i < 5; i++) { x[i] += (y[i] - cy) * k; y[i] -= (x[i] - cx) * k; } } // 공중에서는 몸을 돌린다: 앞으로=코 들기
    for (let k = 0; k < s.n; k++) { const o = 5 + k * NP; let mx = 0, my = 0, a = 0, b = 0; for (let i = 0; i < NP; i++) { mx += x[o + i]; my += y[o + i]; } mx /= NP; my /= NP; for (let i = 0; i < NP; i++) { const qx = PUD[i][0], qy = PUD[i][1] - MY, rx = x[o + i] - mx, ry = y[o + i] - my; a += qx * rx + qy * ry; b += qx * ry - qy * rx; } const L = Math.sqrt(a * a + b * b) || 1, c = a / L, z = b / L;
      for (let i = 0; i < NP; i++) { const qx = PUD[i][0], qy = PUD[i][1] - MY, gx = mx + c * qx - z * qy, gy = my + z * qx + c * qy; x[o + i] += (gx - x[o + i]) * .0085; y[o + i] += (gy - y[o + i]) * .0085; const vx = x[o + i] - px[o + i], vy = y[o + i] - py[o + i]; vm[0] += vx; vm[1] += vy; }
      const ux = vm[0] / NP, uy = vm[1] / NP; vm[0] = vm[1] = 0; for (let i = 0; i < NP; i++) { px[o + i] += (x[o + i] - px[o + i] - ux) * .006; py[o + i] += (y[o + i] - py[o + i] - uy) * .006; const j = o + (i + 1) % NP, q = o + i, dx = x[j] - x[q], dy = y[j] - y[q], d = Math.sqrt(dx * dx + dy * dy) || 1e-9, e = (d - EL[i]) / d * .22; x[q] += dx * e; y[q] += dy * e; x[j] -= dx * e; y[j] -= dy * e; } }
    for (let it = 0; it < 3; it++) for (const [i, j, L] of DC) { const dx = x[j] - x[i], dy = y[j] - y[i], d = Math.sqrt(dx * dx + dy * dy) || 1e-9, e = (d - L) / d / (w[i] + w[j]) * (it < 2 && (i < 2 !== j < 2) ? .35 : .8); x[i] += dx * e * w[i]; y[i] += dy * e * w[i]; x[j] -= dx * e * w[j]; y[j] -= dy * e * w[j]; }
    const c = N - 1, on = [0, 0]; // 등판과 푸딩
    let tx = x[3] - x[2], ty = y[3] - y[2], L = Math.sqrt(tx * tx + ty * ty); tx /= L; ty /= L; const nx = ty, ny = -tx, bx = x[2] - tx * .1 + nx * .2, by = y[2] - ty * .1 + ny * .2, fx = x[3] + tx * .06 + nx * .5, fy = y[3] + ty * .06 + ny * .5;
    for (let i = 5; i < N; i++) { const r = i === c ? CR : .03; deck(s, i, r, 2, 3, x[2], y[2], x[3], y[3], .35, i === c ? .3 : .85); deck(s, i, r, 2, 2, bx, by, x[2], y[2], .3, .3); deck(s, i, r, 3, 3, x[3], y[3], fx, fy, .35, .3); }
    for (let k = 0; k < s.n; k++) { inPoly(s, c, k, CR); for (let m = 0; m < s.n; m++) if (m !== k) for (let i = 0; i < NP; i++) inPoly(s, 5 + m * NP + i, k, .01); }
    for (let i = 0; i < N; i++) { const r = i < 2 ? R : i < 4 ? .14 : i === 4 ? .2 : i === c ? CR : .03, dog = i < 5, pud = !dog && i !== c, B = W.B[Math.floor(x[i]) + 10];
      const touch = (k, q, sv, ob) => { if (!q) return; if (k !== 'l' && k !== 'p') { if (pud) { if (!s.dead) { s.dead = 1; s.out.push(['splat', x[i], y[i]]); } } else if (i === c && s.cherry) { s.cherry = 0; s.out.push(['cherry']); } }
        if (i < 2) { on[i] = 1; if (hit.ny > -.2) return; const fxx = -hit.ny, fyy = hit.nx; let v = ((x[i] - px[i]) * fxx + (y[i] - py[i]) * fyy) / h - sv; const ice = k === 'i', tg = dir * VMAX, am = (dir ? (dir * v < -.3 ? 20 : ACC) * (1.4 - .4 * s.n) : 2.2) * (ice ? .22 : 1); if (!(dir && dir * v > VMAX)) { const dv = Math.max(-am * h, Math.min(am * h, tg - v)); for (let j = 0; j < 5; j++) { x[j] += fxx * dv * h * DR[j]; y[j] += fyy * dv * h * DR[j]; } }
          if (k === 'u' && v < ob) { for (let j = 0; j < 5; j++) x[j] += 46 * h * h * .5; if (!s.bo) { s.bo = 30; s.out.push(['boost']); } } if (k === 'o') { const up = ob; for (let j = 0; j < 5; j++) py[j] = y[j] + up * h * (j < 2 ? (j === i ? 1 : .55) : .8); if (!s.bn) { s.bn = 20; s.out.push(['spring', x[i], y[i]]); } } } };
      if (B) for (const q of B) { const g = W.S[q]; const z = hit(s, i, r, g.x1, g.y1, g.x2, g.y2, i < 2 ? 0 : g.k === 'i' ? .05 : .5, g.k === 'k' ? g.v : 0, 0); if (z) touch(g.k, z, g.k === 'k' ? g.v : 0, g.v); }
      for (const o of s.o) { if (Math.abs(x[i] - o.cx) > (o.w || 1) / 2 + 1) continue; if (o.k === 'p') { const dx = x[i] - o.cx, dy = y[i] - o.cy, d = Math.sqrt(dx * dx + dy * dy), m = o.r + r; if (d < m && d > 1e-6) { x[i] += dx / d * (m - d); y[i] += dy / d * (m - d); if (!s.hm) { s.hm = 30; s.out.push(['bonk', x[i], y[i]]); } } continue; }
        const ca = o.k === 'w' ? Math.cos(o.a) * o.w / 2 : o.w / 2, sa = o.k === 'w' ? Math.sin(o.a) * o.w / 2 : 0; const z = hit(s, i, r, o.cx - ca, o.cy - sa, o.cx + ca, o.cy + sa, i < 2 ? 0 : .5, o.sx, o.sy, o); if (z) { if (o.k === 'c' && o.t < 0 && i < 2) { o.t = 0; s.out.push(['crack', o.cx, o.cy]); } touch(o.k, z, o.sx, 0); } }
      if (y[i] > W.low && !s.dead) { s.dead = 2; s.out.push(['fall', x[i]]); } }
    s.on = on; }
  const DR = [1, 1, .85, .85, .85], vm = [0, 0], MY = PUD.reduce((a, p) => a + p[1], 0) / NP, EL = PUD.map((p, i) => { const q = PUD[(i + 1) % NP]; return Math.hypot(p[0] - q[0], p[1] - q[1]); });
  function step(s, dir) { if (s.won) return; for (const k of ['bo', 'bn', 'hm']) if (s[k]) s[k]--; const was = s.air, vy = y0(s); for (let i = 0; i < SUB && !s.dead; i++) sub(s, dir); s.air = s.on[0] || s.on[1] ? 0 : s.air + 1; if (was > 12 && !s.air) s.out.push(['land', Math.min(1, was / 50)]);
    for (const i of [0, 1]) s.spin[i] += (s.on[i] ? (s.x[i] - s.px[i]) * 6 / R : .1);
    const m = (s.x[0] + s.x[1]) / 2; if (m > s.W.gx && !s.dead && s.y[1] > s.W.gy - 1.2) { if (++s.hold >= 42) { s.won = 1; s.out.push(['win']); } } else s.hold = 0; }
  const y0 = s => s.y[0] - s.py[0];
  return { build, start, clone, step, R, NP, CR, PUD, DOG };
})();
if (typeof module !== 'undefined') module.exports = PP;
