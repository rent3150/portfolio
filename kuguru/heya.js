/* くぐる 3/3 — 部屋の組み立て（WebGL2、外部の部品なし）
   部屋は奥へ並び、部屋と部屋のさかい目に、文字を染めた布が下がっている。S.P が今いる所。 */
const KUGURU_NE = document.currentScript ? new URL('.', document.currentScript.src).href : ''; // この部品の置き場所。ページがどこにあっても、絵はここから読む
window.Heya = function (cv, rooms) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const { D, ZC, ZO, FLOOR, TH } = Kuguru, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
  const lin = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => Math.pow(v / 255, 2.2)) };
  /* ---- 行列（列優先） ---- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s } return o };
  const nrm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l) }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const look = (e, t) => { const z = nrm([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), x = nrm(crs([0, 1, 0], z)), y = crs(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]) };
  const persp = (as, n, f) => { const t = 1 / TH; return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]) };
  /* ---- 道具 ---- */
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); return x };
  const prog = ([v, f]) => {
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k) }
    return { p, u };
  };
  const pC = prog(Hikari.nuno), pO = prog(Hikari.mono), pS = prog(Hikari.kage), pF = prog(Hikari.yuka), pQ = prog(Hikari.shiage), pY = prog(Hikari.soto), aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const qv = gl.createVertexArray(); gl.bindVertexArray(qv); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const par = (min, wrap) => { for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v) };
  const put = (t, src, pre) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false) };
  const tex = (src, { rep, mip = true, pre = false } = {}) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (src) { put(t, src, pre); if (mip) gl.generateMipmap(gl.TEXTURE_2D) } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    par(mip && src ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE); if (aniso && mip) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t;
  };
  const fbo = (w, h, mip) => {
    const t = gl.createTexture(), lv = mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1; gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, lv, gl.RGBA8, w, h); par(mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.CLAMP_TO_EDGE);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h };
  };
  const free = o => { if (!o) return; if (o.t) gl.deleteTexture(o.t); if (o.f) gl.deleteFramebuffer(o.f); (o.rb || []).forEach(r => gl.deleteRenderbuffer(r)) };
  const bind = (n, t) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t) };
  const load = u => new Promise((ok, ng) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => ng(new Error(u)); i.src = KUGURU_NE + u });

  let W = 0, HH = 0, ms, rs, rf, shd, tate = false, haba = 1.42, fit = 1, asp = 1.6, strips = [];
  const T = { or: null, ji: {}, pg: {} }, cloths = [];
  const S = { P: 0, Q: 0, mx: 0, my: 0, wet: 1, wet7: 1, T: 0, lit: 1, back: 0, speed: 0, R: 1.0, pokes: [], eye: [0, 0, 0], fires: null, VP: null, yuki: 0, pg: {} };
  const SO = 6, wrap = i => S.P > 6.5 ? cl(i, 7, 8) : cl(i, 0, SO), nai = i => i === SO || i > 7 || (i === 7 && S.P <= 6.5); // 6：外（布がない）、7：最後ののれん、8：その奥
  const C = rooms.map(r => ({ dye: lin(r.dye), ink: lin(r.ink), key: r.key || [1.05, 1, .94], amb: r.amb || [.44, .46, .50], bk: r.bk ?? .30, floor: lin(r.floor || r.dye) }));

  const SHIRO = [.80, .785, .745], flo = i => { const k = wrap(i), f = C[k].floor; return S.yuki > 0 ? f.map((v, j) => mix(v, SHIRO[j], S.yuki)) : f }; // yuki：染まる前の、白い部屋
  // 布1枚の幅。真ん中が必ず切れ目になる
  const layout = () => { const w = haba, n = tate ? 2 : 3, L = []; for (let i = -n; i < n; i++) L.push([i * w + .010, w - .020]); return L };
  function make(i) {
    const c = Nuno(strips, 1.3 + wrap(i) * 1.7), va = gl.createVertexArray(); gl.bindVertexArray(va);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, c.build(), gl.DYNAMIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 1, 24]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 28, o) });
    const ub = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.bufferData(gl.ARRAY_BUFFER, c.uv, gl.STATIC_DRAW); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 0, 0);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, c.idx, gl.STATIC_DRAW); gl.bindVertexArray(null);
    for (let k = 0; k < 40; k++) c.step(1 / 60, null, 0, 0, 5);
    return { i, c, va, vb, bufs: [vb, ub, ib], dirty: true };
  }
  function get(i) {
    let k = cloths.find(c => c.i === i); if (k) return k;
    if (cloths.length < 4) { k = make(i); cloths.push(k); return k }
    k = cloths.reduce((a, b) => Math.abs(b.i - S.P) > Math.abs(a.i - S.P) ? b : a); k.i = i; k.c.reset(); k.c.gust = 0; for (let s = 0; s < 24; s++) k.c.step(1 / 60, null, 0, 0, 5); k.dirty = true; return k;
  }

  const shiwa = i => { const k = cloths.find(c => c.i === i); if (!k) return; k.c.reset(); k.c.gust = 0; for (let s = 0; s < 12; s++) k.c.step(1 / 60, null, 0, 0, 5); k.dirty = true }; // しわを伸ばしておく
  function size(w, h) {
    if (w === W && h === HH) return; W = w; HH = h; cv.width = w; cv.height = h; asp = w / h; const t = asp < .92, vw = 2 * TH * ZC * asp;
    fit = t ? Math.min(1.0, vw / 1.72) : Math.min(1.06, vw / 5.55);
    [ms, rs, rf].forEach(free);
    const c = gl.createRenderbuffer(), d = gl.createRenderbuffer(), sm = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, sm, gl.RGBA8, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, sm, gl.DEPTH_COMPONENT24, w, h);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); ms = { f, rb: [c, d] };
    rs = fbo(w, h); const w2 = Math.max(2, w >> 1), h2 = Math.max(2, h >> 1); rf = fbo(w2, h2, true);
    const rd = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w2, h2); gl.bindFramebuffer(gl.FRAMEBUFFER, rf.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd); rf.rb = [rd];
    const hb = t ? .82 : Math.round(cl(vw / 4.06, 1.12, 1.44) * 100) / 100; // 布4枚が、画面にちょうど入る幅
    if (!shd || t !== tate || !strips.length || Math.abs(hb - haba) > .015) { free(shd); tate = t; haba = hb; shd = fbo(tate ? 512 : 1024, 512, true); strips = layout(); while (cloths.length) { const k = cloths.pop(); gl.deleteVertexArray(k.va); k.bufs.forEach(b => gl.deleteBuffer(b)) } }
  }

  /* ---- 布の動き ---- */
  function step(dt) {
    const now = Math.round(S.P), a = Math.floor(Math.min(S.P, S.Q)), moving = Math.abs(S.P - now) > .0005 || Math.abs(S.Q - now) > .0005;
    for (const i of moving ? [a, a + 1] : [now]) {
      if (nai(i)) continue;
      const k = get(i), zc = ZC + (i - S.Q) * D, on = moving && Math.abs(zc) < 4.6, sub = on ? 3 : 1; k.c.pokes = i === now ? S.pokes : [];
      for (let s = 0; s < sub; s++) k.c.step(dt / sub, on ? zc : null, S.eye[0], S.R * (tate ? .62 : 1), on ? 5 : 5);
      k.dirty = true;
    }
  }

  /* ---- 描く ---- */
  function objM(o) {
    const cx = Math.cos(o.rx || 0), sx = Math.sin(o.rx || 0), cy = Math.cos(o.ry || 0), sy = Math.sin(o.ry || 0), cz = Math.cos(o.rz || 0), sz = Math.sin(o.rz || 0), w = o.w, h = o.h;
    return new Float32Array([(cy * cz + sy * sx * sz) * w, cx * sz * w, (-sy * cz + cy * sx * sz) * w, 0, (-cy * sz + sy * sx * cz) * h, cx * cz * h, (sy * sz + cy * sx * cz) * h, 0, sy * cx, -sx, cy * cx, 0, o.x, o.y, o.z, 1]);
  }
  const fire = (u, i) => { const f = S.fires && S.fires[i]; gl.uniform4f(u.uFire, f ? f.x : 0, f ? f.y : 0, f ? f.z : 0, f ? f.w : 0); gl.uniform3f(u.uFc, 1, .50, .17) };
  function cloth(vp, i, mir) {
    const k = get(i), z = -(ZC + (i - S.P) * D), r = C[wrap(i)], nx = C[wrap(i + 1)], u = pC.u; if (z > 1.6) return;
    gl.useProgram(pC.p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform1f(u.uZ, z); gl.uniform1f(u.uMir, mir); gl.uniform3fv(u.uEye, S.eye);
    const g = S.pg[i] || 0, pt0 = T.pg[rooms[wrap(i)].k + (tate ? '-t' : '')], pt = pt0 instanceof WebGLTexture && pt0, ga = pt ? cl(g * 1.3) : 0; gl.uniform4f(u.uPj, pt ? g : 0, haba, tate ? 2 : 1, tate ? 1.5 : 1.5 - Math.max(0, 2.48 - 1.856 * haba)); bind(3, pt || T.zero); gl.uniform1i(u.uPg, 3); // ページを染める時は、灯りを白くそろえる
    gl.uniform3fv(u.uDye, r.dye); gl.uniform3fv(u.uInk, r.ink); gl.uniform3fv(u.uKey, r.key.map((v, j) => mix(v, [.98, .94, .91][j], ga))); gl.uniform3fv(u.uAmb, r.amb.map((v, j) => mix(v, [.43, .44, .47][j], ga) * mix(.25, 1, S.lit)));
    gl.uniform3fv(u.uBack, nx.floor.map(v => mix(.35 + v * .9, 1.25, S.yuki))); gl.uniform1f(u.uBk, r.bk + S.back); gl.uniform4f(u.uMap, tate ? 4 : 8, 4, fit, tate ? .36 : .50); gl.uniform1f(u.uWet, i === 0 ? S.wet : i === 7 ? S.wet7 : 1); gl.uniform1f(u.uLit, S.lit); fire(u, i); gl.uniform3fv(u.uFog, S.fog); gl.uniform1f(u.uYu, i > 0 ? S.yuki : 0);
    bind(0, T.ji[rooms[wrap(i)].k + (tate ? '-t' : '')] || T.zero); bind(1, T.or || T.half); bind(2, i === S.shadowOf ? shd.t : T.zero); gl.uniform1i(u.uJi, 0); gl.uniform1i(u.uOr, 1); gl.uniform1i(u.uSh, 2);
    if (k.dirty) { gl.bindBuffer(gl.ARRAY_BUFFER, k.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, k.c.build()); k.dirty = false }
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(k.va); gl.drawElements(gl.TRIANGLES, k.c.idx.length, gl.UNSIGNED_SHORT, 0);
  }
  function things(vp, L, mir) {
    const u = pO.u; gl.useProgram(pO.p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform1f(u.uMir, mir); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.uT, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(qv);
    for (const o of L) {
      if (!o.tex || o.z > -.12) continue; bind(0, o.tex); gl.uniformMatrix4fv(u.uM, false, objM(o)); gl.uniform1f(u.uA, (o.a ?? 1) * cl((-o.z - .15) / .55)); gl.uniform1f(u.uAdd, o.add ? 1 : 0);
      gl.uniform4f(u.uUv, ...(o.uv || [0, 0, 1, 1])); gl.uniform3fv(u.uTint, o.tint || [1, 1, 1]); if (o.nosh) gl.uniform3f(u.uRo, -1, 0, 0); else gl.uniform3fv(u.uRo, C[wrap(o.room)].floor.map(v => Math.pow(v, 1 / 2.2))); // 床の色の照り返し
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  const scene = (vp, list, objs, mir) => { for (const i of list) { if (i === SO) { soto(vp, mir); continue } if (nai(i)) continue; cloth(vp, i, mir); const L = objs.filter(o => o.room === i); if (L.length) things(vp, L, mir) } };
  // 外：霧の山。大きな字は、木の向こうの霧の中に立つ
  function soto(vp, mir) {
    if (!T.yama) return; const u = pY.u, d = ZC + 1.6 + (SO - S.P) * D, dd = ZC + 1.6, hh = 2 * TH * dd * 1.16, ww = Math.max(hh * asp, 3) * 1.12, yb = FLOOR - .02, pa = T.yama.pa, qa = ww / hh, sx = qa > pa ? 1 : qa / pa, sy = qa > pa ? pa / qa : 1;
    gl.useProgram(pY.p); gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniform4f(u.uQ, 0, yb, ww, hh); gl.uniform1f(u.uZ, -d); gl.uniform1f(u.uMir, mir); gl.uniform4f(u.uUv, sx, sy, (1 - sx) * (tate ? .55 : .62), (1 - sy) * .86); gl.uniform1f(u.uT, S.T); gl.uniform3fv(u.uFog, S.fog);
    const jh = tate ? 3.0 : 3.15 * Math.min(1, asp / 1.5); gl.uniform4f(u.uJr, tate ? 0 : asp * .08, tate ? .62 : .80, tate ? jh : jh * 2, jh); bind(0, T.yama); bind(1, T.ji['kiri' + (tate ? '-t' : '')] || T.zero); gl.uniform1i(u.uP, 0); gl.uniform1i(u.uJi, 1);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(qv); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function shadows(objs) { // 物の影を、布の面に落とす
    S.shadowOf = Math.floor(S.P + .5); gl.bindFramebuffer(gl.FRAMEBUFFER, shd.f); gl.viewport(0, 0, shd.w, shd.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const u = pS.u, zw = -(ZC + (S.shadowOf - S.P) * D); gl.useProgram(pS.p); gl.bindVertexArray(qv); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.uT, 0); gl.uniform4f(u.uMap, tate ? 4 : 8, 4, 1, 0);
    for (const o of objs) if (o.room === S.shadowOf && o.tex && !o.add && !o.nosh) {
      const d = o.z - zw; if (d < .1 || d > 4) continue; bind(0, o.tex);
      gl.uniform4f(u.uR, o.x + d * .40, o.y - d * .42, o.w * 1.04 * Math.cos(o.ry || 0), o.h * 1.04 * Math.cos(o.rx || 0)); gl.uniform1f(u.uRot, o.rz || 0); gl.uniform1f(u.uA, (o.a ?? 1) * cl(1.5 - d * .3)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND); bind(0, shd.t); gl.generateMipmap(gl.TEXTURE_2D);
  }
  function floor(VP, objs, f0, now) {
    const u = pF.u, c = [], b = [], ob = new Float32Array(32); gl.useProgram(pF.p); gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3fv(u.uEye, S.eye); gl.uniform2f(u.uRes, W, HH);
    for (let i = -1; i < 4; i++) c.push(...flo(f0 + i)); for (let i = -1; i < 3; i++) b.push(-(ZC + (f0 + i - S.P) * D)); gl.uniform3fv(u.uC, c); gl.uniform1fv(u.uB, b);
    objs.filter(o => !o.add && o.z < -.5 && o.a !== 0).slice(0, 8).forEach((o, i) => { const g = Math.max(0, o.y - o.h / 2 - FLOOR); ob.set([o.x + .10, o.z - .02, o.w * .50 + g * .10, .62 * (o.a ?? 1) / (1 + g * 1.1)], i * 4) }); gl.uniform4fv(u.uOb, ob);
    fire(u, now); gl.uniform3fv(u.uFog, S.fog); gl.uniform1f(u.uLit, S.lit); if (S.P > 4.2 && S.P <= 6.5 && T.yama) gl.uniform3f(u.uKi, -(ZC + 1.6 + (SO - S.P) * D), -(ZC + (5 - S.P) * D), S.T); else gl.uniform3f(u.uKi, 0, 0, 0); bind(0, rf.t); gl.uniform1i(u.uRf, 0); gl.bindVertexArray(qv); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function draw(objs) {
    if (!W || gl.isContextLost()) return;
    const now = Math.floor(S.P + .42), f0 = Math.floor(S.P), list = []; for (let i = f0 + (S.P % 1 ? 2 : 1); i >= f0; i--) list.push(i);
    S.eye = [S.mx * .30, .05 + S.my * .10, 0]; const VP = mul(persp(asp, .06, 60), look(S.eye, [S.mx * .05, .10, -4.6])); S.VP = VP;
    { let t = cl((S.P - f0 - .74) / .22); t = t * t * (3 - 2 * t); const a = C[wrap(f0 + 1)].floor, b = C[wrap(f0 + 2)].floor; S.fog = a.map((v, k) => mix(mix(v, b[k], t) * .92, SHIRO[k] * 1.1, S.yuki)) } // 奥のかすみは、次の部屋の色
    shadows(objs);
    const bg = S.fog.map(v => Math.pow(Math.min(1, v > .62 ? 1 - Math.exp(-(v - .62) / .38) * .38 : v), 1 / 2.2)), clear = (f, w, h) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, w, h); gl.clearColor(...bg, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT) };
    clear(rf.f, rf.w, rf.h); scene(VP, list, objs, 1); bind(0, rf.t); gl.generateMipmap(gl.TEXTURE_2D); // 床に映る分
    clear(ms.f, W, HH); gl.enable(gl.DEPTH_TEST); floor(VP, objs, f0, now); scene(VP, list, objs, 0);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, rs.f); gl.blitFramebuffer(0, 0, W, HH, 0, 0, W, HH, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    const u = pQ.u; gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, HH); gl.useProgram(pQ.p); bind(0, rs.t); gl.uniform1i(u.uT, 0); gl.uniform2f(u.uRes, W, HH); gl.uniform2f(u.uCe, .5 - S.mx * .02, .52);
    gl.uniform1f(u.uSp, cl(Math.abs(S.speed) * .16, 0, .30)); gl.uniform1f(u.uSeed, (performance.now() / 41 | 0) % 97); gl.uniform1f(u.uDark, .34); gl.bindVertexArray(qv); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // 画面の点（-1〜1）→ 布の面での場所
  const hit = (x, y, dep = ZC) => { const e = S.eye, f = nrm([S.mx * .05 - e[0], .10 - e[1], -4.6]), r = nrm(crs(f, [0, 1, 0])), u = crs(r, f), d = [0, 1, 2].map(k => f[k] + r[k] * x * TH * asp + u[k] * y * TH), t = (-dep - e[2]) / d[2]; return [e[0] + d[0] * t, e[1] + d[1] * t] };
  T.zero = tex(null); T.half = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T.half); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
  return {
    S, T, gl, size, step, draw, load, tex, put, get, shiwa, hit, wrap,
    get tate() { return tate }, get fit() { return fit }, get asp() { return asp },
    async ji(k, dir = 'img/') { const n = k + (tate ? '-t' : ''); if (!T.ji[n]) T.ji[n] = tex(k === 'rento' && window.Rento ? Rento(tate) : await load(`${dir}ji-${n}.webp`)) },
    async peji(k) { const n = k + (tate ? '-t' : ''); if (!T.pg[n]) T.pg[n] = 1, T.pg[n] = await load(`img/pg-${n}.webp`).then(i => i.decode().then(() => tex(i))).catch(() => 0) }, peji0: k => T.pg[k + (tate ? '-t' : '')] instanceof WebGLTexture,
    iro(i, r) { C[i].dye = lin(r.dye); C[i].ink = lin(r.ink); C[i].floor = lin(r.floor || r.dye) },
    kata(k, c) { const n = k + (tate ? '-t' : ''); if (T.ji[n]) gl.deleteTexture(T.ji[n]); T.ji[n] = tex(c) }, // その場で書いた字を、型紙にする
    async yama() { const n = 'yama' + (tate ? '-t' : ''); if (T.yn === n) return; T.yn = n; const i = await load(`img/${n}.webp`); await i.decode().catch(() => 0); const t = tex(i); t.pa = i.width / i.height; T.yama = t },
    async orime(u) { T.or = tex(await load(u), { rep: true }) }
  };
};
