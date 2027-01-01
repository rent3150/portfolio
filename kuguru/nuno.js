/* くぐる 1/3 — 布
   布は点の網。重さ・風・人の体（見えない柱）に押される力を、毎回計算する。 */
window.Kuguru = { D: 9, ZC: 5.4, ZO: 4.25, FLOOR: -1.2, HEM: -.98, TOP: 2.35, TH: Math.tan(18 * Math.PI / 180) };
// 描く部品が、裏でできあがったか
window.dekita = (gl, m) => { const x = gl.getExtension('KHR_parallel_shader_compile'); return !x || [...m.values()].every(p => gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR)) };
window.Nuno = (widths, seed) => { // widths: 左から右へ、布1枚ずつの [左端, 幅]
  const { HEM, TOP } = Kuguru, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const NX = 23, NY = 38, H = TOP - HEM, S = widths.length, n = NX * NY, N = n * S;
  const p = new Float32Array(N * 3), q = new Float32Array(N * 3), r0 = new Float32Array(N * 3), tet = new Float32Array(N), uv = new Float32Array(N * 4), out = new Float32Array(N * 7), side = new Float32Array(S);
  const at = (s, i, j) => (s * n + j * NX + i) * 3;
  widths.forEach(([x0, w], s) => {
    side[s] = Math.sign(x0 + w / 2) || 1;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const a = at(s, i, j), x = x0 + w * i / (NX - 1), v = j / (NY - 1), y = TOP - H * v;
      // ひだ。幅も深さも、少しずつちがう
      const w1 = x * 13.2 + 1.5 * Math.sin(x * 2.3 + seed) + seed * 3.1, dp = .72 + .28 * Math.sin(x * 1.7 + seed * 1.9), f = (Math.sin(w1) * .036 + Math.sin(w1 * .47 + 1.3) * .030) * dp + Math.sin(x * 1.3 + seed * 2.3) * .045;
      p[a] = x; p[a + 1] = y; p[a + 2] = f * (1.05 - .25 * v) + (s % 2 ? .012 : -.012);
      r0.set(p.subarray(a, a + 3), a); tet[a / 3] = H * v;
      uv.set([x, y, Math.min(i, NX - 1 - i) / (NX - 1) * w, H * (1 - v)], a / 3 * 4);
    }
  });
  q.set(p);
  // つなぎ：横・縦（かたい）、ななめ、1つとばし（折れにくさ）
  const C = [], link = (a, b, k) => C.push([a, b, Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]), k]);
  for (let s = 0; s < S; s++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const a = at(s, i, j);
    if (i < NX - 1) link(a, a + 3, 1);
    if (j < NY - 1) link(a, a + NX * 3, 1);
    if (i < NX - 1 && j < NY - 1) { link(a, a + NX * 3 + 3, .35); link(a + 3, a + NX * 3, .35) }
    if (i < NX - 2) link(a, a + 6, .22);
    if (j < NY - 2) link(a, a + NX * 6, .06);
  }
  const M = C.length, ca = new Int32Array(M), cb = new Int32Array(M), cL = new Float32Array(M), fa = new Float32Array(M), fb = new Float32Array(M);
  C.forEach((c, i) => { const a = (c[0] / 3) % n < NX ? 0 : 1, b = (c[1] / 3) % n < NX ? 0 : 1, w = a + b || 1; ca[i] = c[0]; cb[i] = c[1]; cL[i] = c[2]; fa[i] = c[3] * a / w; fb[i] = c[3] * b / w });
  const I = [];
  for (let s = 0; s < S; s++) for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = at(s, i, j) / 3; I.push(a, a + NX, a + 1, a + 1, a + NX, a + NX + 1) }
  let t = seed * 7;

  function move(dt, zc) { // 重さと風
    const h = dt * dt, g = -6.2 * h, damp = Math.pow(.42, dt * (zc === null ? 1.9 : 1.1));
    for (let k = 0; k < N; k++) {
      const a = k * 3; if (k % n < NX) continue;
      const x = p[a], y = p[a + 1], z = p[a + 2], d = tet[k] / 3.4;
      let fz = (Math.sin(x * 1.1 + t * .9 + y * .7) * Math.sin(t * .47 + x * .5) * .42 + Math.sin(x * 2.7 - t * 1.6 + y * 1.6) * .16) * o.wind * d;
      let fx = Math.sin(t * .6 + x) * .05 * o.wind * d;
      if (o.gust) { const e = Math.exp(-((x - o.gx) ** 2 * .35 + (y + .1) ** 2 * .25)); fz -= o.gust * e * (.75 + .25 * Math.sin(x * 5 + t * 9)); fx += o.gust * .25 * e * Math.sign(x || 1) }
      for (const m of o.pokes) { const e = Math.exp(-((x - m.x) ** 2 + (y - m.y) ** 2) / .20); if (e > .01) { fz += m.fz * e; fx += m.fx * e } }
      const vx = (x - q[a]) * damp, vy = (y - q[a + 1]) * damp, vz = (z - q[a + 2]) * damp;
      q[a] = x; q[a + 1] = y; q[a + 2] = z;
      p[a] = x + vx + fx * h; p[a + 1] = y + vy + g; p[a + 2] = z + vz + fz * h;
    }
  }
  function links() {
    for (let i = 0; i < M; i++) {
      const a = ca[i], b = cb[i], dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2], L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
      const e = (L - cL[i]) / L, f = e * fa[i], g = e * fb[i];
      p[a] += dx * f; p[a + 1] += dy * f; p[a + 2] += dz * f; p[b] -= dx * g; p[b + 1] -= dy * g; p[b + 2] -= dz * g;
    }
  }
  function body(zc, xc, R, B) { // 通りぬける人の体。奥行きに長い柱で、左の布は左へ、右の布は右へよける
    for (let k = 0; k < N; k++) {
      if (k % n < NX) continue;
      const a = k * 3, rr = R * cl((TOP - p[a + 1]) / 1.15) ** .7; if (rr < .02) continue;
      const s = side[k / n | 0], dz = (p[a + 2] - zc) / B; let dx = p[a] - xc; if (dx * s < .015) dx = s * .015;
      const d = dx * dx + dz * dz;
      if (d < rr * rr) { const L = rr / Math.sqrt(d); p[a] = xc + dx * L; p[a + 2] = zc + dz * L * B }
    }
  }
  function hang() { // 上の端からの長さは、のびない
    for (let k = 0; k < N; k++) {
      const j = k % n; if (j < NX) continue;
      const a = k * 3, b = (k - j + j % NX) * 3, dx = p[a] - p[b], dy = p[a + 1] - p[b + 1], dz = p[a + 2] - p[b + 2], L = Math.sqrt(dx * dx + dy * dy + dz * dz), m = tet[k] * 1.004;
      if (L > m) { const f = m / L; p[a] = p[b] + dx * f; p[a + 1] = p[b + 1] + dy * f; p[a + 2] = p[b + 2] + dz * f }
    }
  }
  const o = {
    N, uv, idx: new Uint16Array(I), out, wind: 1, gust: 0, gx: 0, pokes: [], modo: 0,
    reset() { p.set(r0); q.set(r0); o.modo = 0 },
    step(dt, zc, xc, R, it = 7) { // zc: 柱の中心（布の面から見て手前が＋）。null なら柱なし
      const B = 3.1, hitting = zc !== null && zc < R * B + .3 && zc > -R * B - 1.2; t += dt; move(dt, zc);
      for (let l = 0; l < it; l++) { links(); if (hitting) body(zc, xc, R, B) }
      if (o.modo > 0) { const k = 1 - Math.exp(-o.modo * dt); for (let i = 0; i < N * 3; i++) { const d = (r0[i] - p[i]) * k; p[i] += d; q[i] += d * .85 } } // くぐった後、もとの形へ戻る力
      hang();
    },
    build() { // 描くための 場所3・向き3・くぼみ1
      for (let s = 0; s < S; s++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const a = at(s, i, j), k = a / 3 * 7, l = at(s, Math.max(0, i - 1), j), r = at(s, Math.min(NX - 1, i + 1), j), u = at(s, i, Math.max(0, j - 1)), d = at(s, i, Math.min(NY - 1, j + 1));
        const ax = p[r] - p[l], ay = p[r + 1] - p[l + 1], az = p[r + 2] - p[l + 2], bx = p[u] - p[d], by = p[u + 1] - p[d + 1], bz = p[u + 2] - p[d + 2];
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx; const L = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= L; ny /= L; nz /= L;
        const l2 = at(s, Math.max(0, i - 2), j), r2 = at(s, Math.min(NX - 1, i + 2), j);
        const cv = i < 2 || i > NX - 3 ? 0 : ((p[l2] + p[r2]) / 2 - p[a]) * nx + ((p[l2 + 1] + p[r2 + 1]) / 2 - p[a + 1]) * ny + ((p[l2 + 2] + p[r2 + 2]) / 2 - p[a + 2]) * nz;
        out[k] = p[a]; out[k + 1] = p[a + 1]; out[k + 2] = p[a + 2]; out[k + 3] = nx; out[k + 4] = ny; out[k + 5] = nz; out[k + 6] = cv;
      }
      return out;
    }
  };
  return o;
};
