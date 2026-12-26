/* stage.js: draws the figure, her mat and the props with WebGL, and moves her between key positions.
   There is one canvas for the whole app; screens borrow it with Stage.mount(element). */
(function () {
  'use strict';
  const Y = globalThis.Y, { V, M, RAD, Body, Pose } = Y;
  const GRID = 60, FLOOR = 250;

  const FIG_VS = `#version 300 es
  in vec3 aPos, aNrm, aRest; in vec4 aMask; in vec2 aCloth; in float aPart, aAO;
  uniform mat4 uVP; uniform float uFlex;
  out vec3 vN, vW, vR; out vec4 vM; out vec2 vC; out float vAO; flat out float vPart;
  void main() {
    float lift = smoothstep(0.0, 0.6, aMask.x) * 0.55 + smoothstep(0.0, 0.6, aMask.y) * 0.25;
    vec3 p = aPos + aNrm * lift * uFlex;
    vN = aNrm; vW = p; vR = aRest; vM = aMask; vC = aCloth; vAO = aAO; vPart = aPart;
    gl_Position = uVP * vec4(p, 1.0);
  }`;
  const FIG_FS = `#version 300 es
  precision highp float;
  in vec3 vN, vW, vR; in vec4 vM; in vec2 vC; in float vAO; flat in float vPart;
  uniform vec3 uEye, uKey, uSkin, uTop, uLegs, uHair, uWork, uAssist, uStretch, uSky, uGround, uSore1, uSore2, uSore3;
  uniform float uPulse, uSoreMode, uLight; out vec4 o;
  float line(float d, float w) { float a = fwidth(d) + 0.02; return 1.0 - smoothstep(w, w + a * 1.5, abs(d)); }
  float over(float d) { float a = fwidth(d) + 0.004; return smoothstep(-a, a, d); }
  void main() {
    vec3 N = normalize(vN), E = normalize(uEye - vW), c = uSkin;
    float seam = 0.0, fine = fwidth(vR.x) + 0.05; // measured before any branch, so no stray line at the edge of the face
    if (vPart < 0.5) {
      c = mix(c, uLegs, over(vC.y)); c = mix(c, uTop, over(vC.x));
      seam = max(line(vC.x, 0.16), line(vC.y, 0.16) * (1.0 - over(vC.x)));
    } else if (vPart > 3.5) c = uHair;
    else if (vPart > 2.5 && vR.z > 4.0) { // a calm face: closed eyes, small smile
      vec2 q = vec2(abs(vR.x), vR.y);
      float eye = length(q - vec2(2.75, 155.3)) - 1.25, mouth = length(vec2(vR.x, vR.y - 151.3)) - 2.1, w = fine;
      float ink = (1.0 - smoothstep(0.1, 0.1 + w, abs(eye))) * smoothstep(155.05, 154.85, vR.y) + (1.0 - smoothstep(0.08, 0.08 + w, abs(mouth))) * smoothstep(149.95, 149.75, vR.y);
      c = mix(c, uWork, 0.16 * (1.0 - smoothstep(0.6, 2.2, length(q - vec2(3.9, 152.2)))));
      c = mix(c, uHair, 0.85 * min(1.0, ink));
    }
    c *= 1.0 - 0.18 * seam;
    // muscles: crisp soft-edged patches, a little deeper at the rim so they read as rounded forms
    float glow = 0.0;
    if (uSoreMode > 0.5) {
      float a = over(vM.w); float lv = vM.z;
      vec3 s = lv < 1.5 ? uSore1 : lv < 2.5 ? uSore2 : uSore3;
      s = mix(s * 0.86, s, smoothstep(0.0, 0.25, vM.w)); c = mix(c, s, a * 0.94); glow = a * 0.4;
    } else {
      float st = over(vM.z), as = over(vM.y), wk = over(vM.x);
      c = mix(c, mix(uStretch * 0.84, uStretch, smoothstep(0.0, 0.3, vM.z)), st * 0.95);
      c = mix(c, mix(uAssist * 0.86, uAssist, smoothstep(0.0, 0.3, vM.y)), as * 0.92);
      vec3 hot = mix(uWork * 0.82, uWork, smoothstep(0.0, 0.3, vM.x)); hot = mix(hot, hot * 1.16 + 0.05, uPulse * smoothstep(0.1, 0.6, vM.x));
      c = mix(c, hot, wk * 0.97); glow = max(max(st, wk), as * 0.7);
    }
    float ao = mix(0.42, 1.0, smoothstep(0.05, 0.95, vAO));
    float k = dot(N, uKey), key = smoothstep(-0.35, 1.0, k); key *= mix(0.72, 1.0, ao);
    vec3 amb = mix(uGround, uSky, N.y * 0.5 + 0.5) * ao;
    float fres = pow(1.0 - max(dot(N, E), 0.0), 3.0);
    vec3 lit = c * (amb * 0.62 + key * 0.62 * uLight + glow * 0.07);
    lit += uSky * fres * 0.16 * ao + pow(max(dot(N, normalize(uKey + E)), 0.0), 26.0) * 0.07 * (vPart > 3.5 ? 1.6 : 1.0);
    o = vec4(lit, 1.0);
  }`;
  const PROP_VS = `#version 300 es
  in vec3 aPos, aNrm; in vec4 aCol; uniform mat4 uVP; out vec3 vN, vW; out vec4 vC;
  void main() { vN = aNrm; vW = aPos; vC = aCol; gl_Position = uVP * vec4(aPos, 1.0); }`;
  const PROP_FS = `#version 300 es
  precision highp float; in vec3 vN, vW; in vec4 vC; uniform vec3 uKey, uSky, uGround; uniform float uLight, uFlat; out vec4 o;
  void main() {
    if (uFlat > 0.5) { o = vec4(vC.rgb * vC.a, vC.a); return; }
    vec3 N = normalize(vN); float key = smoothstep(-0.35, 1.0, dot(N, uKey));
    vec3 c = vC.rgb * (mix(uGround, uSky, N.y * 0.5 + 0.5) * 0.52 + key * 0.54 * uLight);
    o = vec4(c * vC.a, vC.a);
  }`;

  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const LOOK = { // colours of the figure and floor; light and dark themes share the muscle colours
    light: { skin: '#e9c3a2', top: '#f6f2ea', legs: '#b9c4df', hair: '#5a3f3a', work: '#e8412a', assist: '#f7a072', stretch: '#2f62d9', sky: '#ffffff', ground: '#c9b7ae', sore1: '#ffb638', sore2: '#f2762e', sore3: '#c81e3a', disc: '#d7ebfb', rim: '#86b8e2', wall: '#eef6fd', mat: '#f2b134', wood: '#d8a877', shadow: '#1c3355', light: 1.0 },
    dark: { skin: '#e2b896', top: '#ece6dc', legs: '#a3afd0', hair: '#4c3532', work: '#f04e35', assist: '#f5a57b', stretch: '#4a7df0', sky: '#dfe6ff', ground: '#8f8a9c', sore1: '#ffbe4d', sore2: '#f5803a', sore3: '#d62845', disc: '#27426f', rim: '#142649', wall: '#3d568a', mat: '#c98a1e', wood: '#b98a5c', shadow: '#050b1a', light: 0.94 }
  };

  // ---------------------------------------------------------------- simple solids for props
  function solids() {
    const pos = [], nrm = [], col = [], idx = [];
    const add = (P, N, C, I) => { const b = pos.length / 3; for (const p of P) pos.push(...p); for (const n of N) nrm.push(...n); for (let i = 0; i < P.length; i++) col.push(...C); for (const i of I) idx.push(i + b); };
    const box = (c, half, r, color, rot) => { // rounded box
      const n = 7, k = [-1, -0.86, -0.6, 0, 0.6, 0.86, 1], P = [], N = [], I = [];
      for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
        const b = P.length, u = (ax + 1) % 3, v = (ax + 2) % 3;
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
          const p = [0, 0, 0]; p[ax] = sg * half[ax];
          const spread = (t, h) => Math.abs(t) < 0.61 ? t / 0.6 * Math.max(0, h - r) : Math.sign(t) * (Math.max(0, h - r) + (Math.abs(t) - 0.6) / 0.4 * Math.min(r, h));
          p[u] = spread(k[i], half[u]); p[v] = spread(k[j], half[v]);
          const q = p.map((x, a) => Math.min(Math.max(x, -(half[a] - r)), half[a] - r)), d = V.norm(V.sub(p, q));
          let s = V.mad(q, d, r), m = d; if (rot) { s = M.vec(rot, s); m = M.vec(rot, m); }
          P.push(V.add(c, s)); N.push(m);
        }
        for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = b + i + j * n, q = [a, a + 1, a + n + 1, a, a + n + 1, a + n]; I.push(...(sg > 0 ? q : [q[0], q[2], q[1], q[3], q[5], q[4]])); }
      }
      add(P, N, color, I);
    };
    const tube = (pts, r, color) => { // smooth cord through points
      const P = [], N = [], I = [], S = 8; let up = [0, 1, 0];
      pts.forEach((p, i) => {
        const d = V.norm(V.sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)])); if (Math.abs(V.dot(up, d)) > 0.95) up = [1, 0, 0];
        const a = V.norm(V.cross(d, up)), b = V.cross(a, d);
        for (let s = 0; s < S; s++) { const t = s / S * Math.PI * 2, n = V.add(V.mul(a, Math.cos(t)), V.mul(b, Math.sin(t))); P.push(V.mad(p, n, r)); N.push(n); }
        if (i) for (let s = 0; s < S; s++) { const q = (i - 1) * S, w = (s + 1) % S; I.push(q + s, q + S + s, q + S + w, q + s, q + S + w, q + w); }
      });
      add(P, N, color, I);
    };
    const disc = (y, r, color, rim, cx, cz, edge) => {
      const P = [[cx, y, cz]], N = [[0, 1, 0]], I = [], S = 72;
      for (let i = 0; i < S; i++) { const t = i / S * Math.PI * 2; P.push([cx + Math.cos(t) * r, y, cz + Math.sin(t) * r]); N.push([0, 1, 0]); I.push(0, 1 + (i + 1) % S, 1 + i); }
      add(P, N, color, I);
      if (rim) { const Q = [], W = [], K = []; for (let i = 0; i <= S; i++) { const t = i / S * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); Q.push([cx + c * r, y, cz + s * r], [cx + c * r, y - rim, cz + s * r]); W.push([0, 1, 0], [0, 1, 0]); if (i) { const a = (i - 1) * 2; K.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } add(Q, W, edge, K); }
    };
    return { box, tube, disc, done: () => ({ pos: Float32Array.from(pos), nrm: Float32Array.from(nrm), col: Float32Array.from(col), idx: Uint16Array.from(idx) }) };
  }

  // ---------------------------------------------------------------- the stage
  const canvas = globalThis.document ? document.createElement('canvas') : null;
  let gl = null, fig = null, prop = null, buf = {}, propN = { floor: 0, solid: 0, glass: 0 }, theme = 'light', ok = false;
  let mesh, POS, NRM, AO, MASK, CLOTH, SH;
  const S = { canvas, ready: false };

  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, a = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i++) { const n = gl.getActiveAttrib(p, i).name; a[n] = gl.getAttribLocation(p, n); }
    return { p, u, a };
  }
  const put = (name, data, target, usage) => { target = target || gl.ARRAY_BUFFER; const fresh = !buf[name]; buf[name] = buf[name] || gl.createBuffer(); gl.bindBuffer(target, buf[name]); if (fresh || buf[name + 'N'] !== data.byteLength) { gl.bufferData(target, data, usage || gl.DYNAMIC_DRAW); buf[name + 'N'] = data.byteLength; } else gl.bufferSubData(target, 0, data); };
  const attr = (pr, a, name, size) => { const l = pr.a[a]; if (l === undefined || l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, buf[name]); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0); };

  function setup() {
    buf = {}; fig = program(FIG_VS, FIG_FS); prop = program(PROP_VS, PROP_FS);
    put('rest', mesh.rest, 0, gl.STATIC_DRAW); put('part', Float32Array.from(mesh.part), 0, gl.STATIC_DRAW); put('cloth', CLOTH, 0, gl.STATIC_DRAW);
    put('idx', mesh.index, gl.ELEMENT_ARRAY_BUFFER, gl.STATIC_DRAW); put('mask', MASK); ok = true;
  }
  S.init = function () {
    if (S.ready) return true;
    mesh = Body.build(); const n = mesh.n;
    POS = new Float32Array(n * 3); NRM = new Float32Array(n * 3); AO = new Float32Array(n).fill(1); MASK = new Float32Array(n * 4).fill(-1); SH = new Float32Array(GRID * GRID);
    CLOTH = Y.Muscles ? Y.Muscles.clothes() : new Float32Array(n * 2).fill(-1);
    try { gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true }); if (gl) setup(); } catch (e) { console.error(e); gl = null; }
    S.ready = !!gl;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = false; });
    canvas.addEventListener('webglcontextrestored', () => { setup(); if (scene) { propsDirty = true; upload(); } S.draw(); });
    return S.ready;
  };

  // ---- scene: key positions, props and camera
  let scene = null, propsDirty = true, cur = null; // cur: the canonical pose on screen
  const PROP = {
    chair(s, c, o) { // o: [x, z, yaw]; the seat is 45 cm high
      const [x = 0, z = 0, yaw = 0] = o || [], r = M.y(yaw), at = (a, b, d) => V.add([x, 0, z], M.vec(r, [a, b, d])), w = [...hex(c.wood), 1], d = w.map((v, i) => i < 3 ? v * 0.86 : v);
      s.box(at(0, 43.6, 0), [21, 1.6, 20.5], 1.3, w, r);
      for (const i of [-1, 1]) { s.box(at(i * 18.6, 21, 18), [1.5, 21, 1.5], 0.8, d, r); s.box(at(i * 18.6, 43, -19), [1.5, 43, 1.5], 0.8, d, r); }
      s.box(at(0, 80, -19.2), [18.6, 6.5, 1.1], 0.9, w, r); s.box(at(0, 62, -19.2), [18.6, 3, 1.0], 0.8, w, r);
    },
    cushion(s, c, o) { const [x, y, z, w = 20, h = 5, d = 14, yaw = 0] = o; s.box([x, y, z], [w, h, d], Math.min(h * 0.95, 6), [...hex(c.stretch).map(v => v * 0.35 + 0.6), 1], M.y(yaw)); },
    block(s, c, o) { const [x, y, z, w = 11, h = 5, d = 7, yaw = 0] = o; s.box([x, y, z], [w, h, d], 1, [...hex(c.stretch).map(v => v * 0.45 + 0.5), 1], M.y(yaw)); }
  };
  function buildProps(c) {
    const flo = solids(), sol = solids(), gla = solids(), mat = [...hex(c.mat), 1];
    const ex = scene.props || {}, R = scene.center;
    if (scene.floor !== false) flo.disc(0, scene.disc, [...hex(c.disc), 1], 4, R[0], R[2], [...hex(c.rim), 1]);
    if (scene.mat !== 'none') flo.box([R[0], 0.3, R[2]], scene.mat === 'x' ? [90, 0.4, 33] : [33, 0.4, 90], 0.35, mat);
    if (ex.chair) PROP.chair(sol, c, ex.chair);
    for (const k of ['cushion', 'block']) if (ex[k]) for (const o of (Array.isArray(ex[k][0]) ? ex[k] : [ex[k]])) PROP[k](sol, c, o);
    if (ex.wall) { const [x, z, yaw = 0] = ex.wall; gla.box([x, 80, z], [56, 80, 1.2], 1, [...hex(c.wall), 0.62], M.y(yaw)); }
    const J = []; for (const [n, s] of [['floor', flo], ['solid', sol], ['glass', gla]]) { const g = s.done(); J.push([n, g]); propN[n] = g.idx.length; }
    for (const [n, g] of J) { put(n + 'P', g.pos); put(n + 'M', g.nrm); put(n + 'C', g.col); put(n + 'I', g.idx, gl.ELEMENT_ARRAY_BUFFER); }
    propsDirty = false;
  }
  // Things she holds follow her hands, so they are rebuilt with every movement.
  function buildHeld(c, solved) {
    const s = solids(), h = scene.held; propN.held = 0; if (!h) return;
    const pt = (b, p) => V.add(solved.T[b], M.vec(solved.R[b], V.sub(p, Body.J[b])));
    const palm = q => { const x = q === 'L' ? 1 : -1, j = Body.J['hand' + q], k = Math.SQRT1_2; return pt('hand' + q, [j[0] + x * k * (6.8 - 2.2), j[1] - k * (6.8 + 2.2), j[2]]); };
    const cloth = [...hex(c.stretch).map(v => v * 0.55 + 0.42), 1];
    if (h.type === 'strap') { // from the hands round the sole of one foot
      const f = 'foot' + h.foot, j = Body.J[f], heel = pt(f, [j[0], 0.6, 7]), a = palm('L'), b = palm('R'); s.tube([a, V.mix(a, heel, 0.5), heel, V.mix(heel, b, 0.5), b], 0.75, cloth);
    }
    if (h.type === 'towel') { const a = palm('L'), b = palm('R'), d = V.norm(V.sub(a, b)); s.tube([V.mad(a, d, 9), a, V.mix(a, b, 0.5), b, V.mad(b, d, -9)], 1.5, cloth); }
    if (h.type === 'bottles') for (const q of ['L', 'R']) { const x = q === 'L' ? 1 : -1, d = M.vec(solved.R['hand' + q], [0, 0, 1]), p = palm(q); s.tube([V.mad(p, d, -9.5), V.mad(p, d, -9), V.mad(p, d, 6), V.mad(p, d, 7.5)], 2.6, cloth); s.tube([V.mad(p, d, 7), V.mad(p, d, 10)], 1.2, [...hex(c.work), 1]); }
    const g = s.done(); propN.held = g.idx.length; put('heldP', g.pos); put('heldM', g.nrm); put('heldC', g.col); put('heldI', g.idx, gl.ELEMENT_ARRAY_BUFFER);
  }
  const N3 = (GRID * GRID) * 3, gridP = new Float32Array(N3), gridM = new Float32Array(N3), gridC = new Float32Array(GRID * GRID * 4), gridI = [];
  for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) { gridM[(j * GRID + i) * 3 + 1] = 1; if (i < GRID - 1 && j < GRID - 1) { const a = j * GRID + i; gridI.push(a, a + GRID, a + GRID + 1, a, a + GRID + 1, a + 1); } }
  const gridIdx = Uint16Array.from(gridI);

  // Prepare an exercise: key poses are solved once, with their soft shading, and blended while she moves.
  // def: { frames:[pose…], props, held, mat, view:[azimuth, elevation], zoom }
  S.load = function (def) {
    if (!S.init()) return false;
    const fr = def.frames.map(p => { const c = Pose.canon(p), r = Pose.solve(c); Body.deform(r.bones, POS, NRM); return { c, ao: Body.occlusion(POS, NRM, new Float32Array(mesh.n)), box: bounds(POS), pos: POS.slice() }; });
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const f of fr) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], f.box[0][i]); hi[i] = Math.max(hi[i], f.box[1][i]); }
    if (def.props && def.props.chair) { const [x = 0, z = 0] = def.props.chair; lo[0] = Math.min(lo[0], x - 24); hi[0] = Math.max(hi[0], x + 24); lo[2] = Math.min(lo[2], z - 24); hi[2] = Math.max(hi[2], z + 24); hi[1] = Math.max(hi[1], 88); }
    const center = [(lo[0] + hi[0]) / 2, 0, (lo[2] + hi[2]) / 2]; let r = 0;
    for (const f of fr) for (let v = 0; v < mesh.n; v += 3) r = Math.max(r, Math.hypot(f.pos[v * 3] - center[0], f.pos[v * 3 + 2] - center[2]));
    scene = { frames: fr, floor: def.floor, props: def.props, held: def.held, mat: def.mat || 'z', center, top: hi[1], radius: Math.max(r, 34), disc: Math.max(104, r + 12) };
    scene.sh = fr.map(f => { const g = Pose.solve(f.c); Body.deform(g.bones, POS, NRM); Body.boundShapes(); return Body.floorShadow(center[0], center[2], FLOOR, GRID, new Float32Array(GRID * GRID)); });
    for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) { const o = (j * GRID + i) * 3; gridP[o] = center[0] + (i / (GRID - 1) - 0.5) * FLOOR; gridP[o + 1] = 0.85; gridP[o + 2] = center[2] + (j / (GRID - 1) - 0.5) * FLOOR; }
    propsDirty = true; S.view = { az: def.view ? def.view[0] : 30, el: def.view && def.view[1] !== undefined ? def.view[1] : 9, zoom: def.zoom || 1 };
    S.pose(0, 0, 0); return true;
  };
  function bounds(p) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i++) { const c = i % 3; if (p[i] < lo[c]) lo[c] = p[i]; if (p[i] > hi[c]) hi[c] = p[i]; } return [lo, hi]; }

  // Show the blend t between key positions a and b; breath is -1..1.
  S.pose = function (a, b, t, breath) {
    if (!scene) return; const A = scene.frames[a], C = scene.frames[b];
    let c = a === b || t <= 0 ? A.c : t >= 1 ? C.c : Pose.mix(A.c, C.c, t); if (breath) c = Pose.breathe(c, breath);
    cur = Pose.solve(c); Body.deform(cur.bones, POS, NRM);
    const x = a === b ? 0 : t; for (let i = 0; i < AO.length; i++) AO[i] = A.ao[i] + (C.ao[i] - A.ao[i]) * x;
    const p = scene.sh[a], q = scene.sh[b]; for (let i = 0; i < SH.length; i++) SH[i] = p[i] + (q[i] - p[i]) * x;
    upload();
  };
  function upload() {
    if (!ok) return; put('pos', POS); put('nrm', NRM); put('ao', AO);
    const c = LOOK[theme]; if (propsDirty) buildProps(c); buildHeld(c, cur);
    const s = hex(c.shadow); for (let i = 0; i < SH.length; i++) { gridC[i * 4] = s[0]; gridC[i * 4 + 1] = s[1]; gridC[i * 4 + 2] = s[2]; gridC[i * 4 + 3] = SH[i]; }
    put('gridP', gridP); put('gridM', gridM); put('gridC', gridC); put('gridI', gridIdx, gl.ELEMENT_ARRAY_BUFFER, gl.STATIC_DRAW);
  }
  S.setMask = m => { MASK.set(m); if (ok) put('mask', MASK); };
  S.setTheme = t => { theme = t; propsDirty = true; if (scene) upload(); };
  S.flex = 0; S.pulse = 0; S.soreMode = false;

  // ---- camera
  const FOV = 24; let low = 0; // the part of the canvas, from the bottom, that buttons and the page cover: she is centred above it
  function camera(w, h) {
    const v = S.view, asp = w / h, tanY = Math.tan(FOV / 2 * RAD), tanX = tanY * asp;
    const top = scene.top, mid = top * 0.5, el = v.el * RAD;
    const halfH = (top * 0.5 * Math.cos(el) + scene.radius * Math.sin(el)) + 7, halfW = scene.radius + 5;
    const D = Math.max(halfH / (tanY * (1 - low)), halfW / tanX) / v.zoom + scene.radius * 0.25;
    const target = [scene.center[0], mid - (v.drop || 0), scene.center[2]], az = v.az * RAD;
    const dir = [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)], eye = V.mad(target, dir, D);
    const z = dir, x = V.norm(V.cross([0, 1, 0], z)), y = V.cross(z, x), n = 20, f = 1600;
    const P = [1 / tanX, 0, 0, 0, 0, 1 / tanY, 0, 0, 0, low * -1, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0];
    const W = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, eye), -V.dot(y, eye), -V.dot(z, eye), 1];
    const vp = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += P[k * 4 + r] * W[c * 4 + k]; vp[c * 4 + r] = s; }
    const key = V.norm(V.add(V.add(V.mul(x, -0.5), V.mul(y, 0.78)), V.mul(z, 0.55)));
    return { vp, eye, x, y, z, tanX, tanY, key };
  }
  S.camera = camera;

  function drawSet(name, flat) {
    if (!propN[name]) return; gl.uniform1f(prop.u.uFlat, flat ? 1 : 0);
    attr(prop, 'aPos', name + 'P', 3); attr(prop, 'aNrm', name + 'M', 3); attr(prop, 'aCol', name + 'C', 4);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf[name + 'I']); gl.drawElements(gl.TRIANGLES, propN[name], gl.UNSIGNED_SHORT, 0);
  }
  propN.grid = gridIdx.length;
  function render(vx, vy, w, h, opt) {
    const c = LOOK[theme], cam = camera(w, h); opt = opt || {};
    gl.viewport(vx, vy, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(vx, vy, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const common = p => { gl.uniformMatrix4fv(p.u.uVP, false, cam.vp); gl.uniform3fv(p.u.uKey, cam.key); gl.uniform3fv(p.u.uSky, hex(c.sky)); gl.uniform3fv(p.u.uGround, hex(c.ground)); gl.uniform1f(p.u.uLight, c.light); };
    gl.useProgram(prop.p); common(prop); gl.disable(gl.BLEND);
    if (!opt.bare) { drawSet('floor'); }
    gl.enable(gl.BLEND); gl.depthMask(false); if (!opt.bare) drawSet('grid', true); gl.depthMask(true); gl.disable(gl.BLEND);
    drawSet('solid'); drawSet('held');
    gl.useProgram(fig.p); common(fig); gl.uniform3fv(fig.u.uEye, cam.eye);
    for (const [u, k] of [['uSkin', 'skin'], ['uTop', 'top'], ['uLegs', 'legs'], ['uHair', 'hair'], ['uWork', 'work'], ['uAssist', 'assist'], ['uStretch', 'stretch'], ['uSore1', 'sore1'], ['uSore2', 'sore2'], ['uSore3', 'sore3']]) gl.uniform3fv(fig.u[u], hex(c[k]));
    gl.uniform1f(fig.u.uFlex, S.flex); gl.uniform1f(fig.u.uPulse, S.pulse); gl.uniform1f(fig.u.uSoreMode, S.soreMode ? 1 : 0);
    attr(fig, 'aPos', 'pos', 3); attr(fig, 'aNrm', 'nrm', 3); attr(fig, 'aRest', 'rest', 3); attr(fig, 'aMask', 'mask', 4); attr(fig, 'aCloth', 'cloth', 2); attr(fig, 'aPart', 'part', 1); attr(fig, 'aAO', 'ao', 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf.idx); gl.drawElements(gl.TRIANGLES, mesh.index.length, gl.UNSIGNED_SHORT, 0);
    if (propN.glass) { gl.useProgram(prop.p); gl.enable(gl.BLEND); gl.depthMask(false); drawSet('glass', true); gl.depthMask(true); gl.disable(gl.BLEND); }
    gl.disable(gl.SCISSOR_TEST);
    for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
  }
  // S.views draws the same figure from several sides next to each other: [{ az, el }, …]
  S.views = null;
  S.draw = function () {
    if (!ok || !scene || canvas.width < 3) return; if (!S.views) return render(0, 0, canvas.width, canvas.height);
    const keep = S.view, w = Math.floor(canvas.width / S.views.length); S.views.forEach((v, i) => { S.view = { ...keep, ...v }; render(i * w, 0, w, canvas.height); }); S.view = keep;
  };
  S.size = function (w, h, dpr) { const W = Math.max(2, Math.round(w * dpr)), H = Math.max(2, Math.round(h * dpr)); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } };
  S.colors = () => LOOK[theme];
  S.scene = () => scene; S.solved = () => cur; S.data = () => ({ POS, NRM, AO, mesh });

  // ---------------------------------------------------------------- the other side: poses, props and camera mirrored
  function mirror(d) {
    const turn = o => { const q = o.slice(); q[0] = -q[0]; return q; }, props = {};
    for (const k in d.props || {}) { const o = d.props[k]; props[k] = k === 'chair' || k === 'wall' ? [-o[0], o[1], -(o[2] || 0)] : (Array.isArray(o[0]) ? o : [o]).map(q => { const r = turn(q); if (r[6]) r[6] = -r[6]; return r; }); }
    return { ...d, frames: d.frames.map(Pose.flip), bad: d.bad && Pose.flip(d.bad), props, held: d.held && { ...d.held, foot: d.held.foot === 'L' ? 'R' : 'L' }, view: d.view && [-d.view[0], ...d.view.slice(1)] };
  }
  // The plain standing figure used for the body map: arms a little away from the sides so nothing is hidden
  const PLAIN = { frames: [{ hip: [0, 86.2, 0], legs: { foot: [10.5, 0, 8] }, arms: { d: [0.36, -1, 0.02], e: 0.985, pc: [-0.2, 0, 1] } }], mat: 'none', view: [0, 4] };

  // ---------------------------------------------------------------- movement: she walks through a list of { to, move, hold } steps
  // With “reduce motion” on, the slow exercise movement stays (it is the lesson) but breathing and camera turns do not.
  const still = () => !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const go = { list: null, i: 0, loop: false, at: 0, from: 0, to: 0, t: 1, dur: 1, wait: 0, seg: null, paused: false, amp: 1, life: 0, on: null };
  const IN = 4, OUT = 6;                                                          // seconds to breathe in and out
  S.breath = () => { const x = go.life % (IN + OUT); return x < IN ? { phase: 'in', k: x / IN, v: -Math.cos(Math.PI * x / IN) } : { phase: 'out', k: (x - IN) / OUT, v: Math.cos(Math.PI * (x - IN) / OUT) }; };
  S.restartBreath = () => { go.life = 0; };
  const ease = t => t * t * (3 - 2 * t), work = f => f > 0 ? 1 : 0;
  function begin(seg) { go.seg = seg; if (seg.to === go.at) { go.t = 1; go.wait = seg.hold || 0; if (go.on) go.on('arrive', seg); return; } go.from = go.at; go.to = seg.to; go.t = 0; go.dur = Math.max(0.05, seg.move || 1.4); if (go.on) go.on('leave', seg); }
  function advance(dt) {
    if (go.paused) return; go.life += dt;
    if (go.t < 1) { go.t = Math.min(1, go.t + dt / go.dur); if (go.t === 1) { go.at = go.to; go.wait = (go.seg && go.seg.hold) || 0; if (go.on && go.seg) go.on('arrive', go.seg); } }
    else if (go.wait > 0) go.wait -= dt;
    else if (go.list) { const g = go.list[go.i]; if (g) { go.i++; begin(g); } else if (go.loop) go.i = 0; else { go.list = null; if (go.on) go.on('end'); } }
  }
  // Start a list of steps. A movement that is under way finishes quickly first, so nothing jumps.
  S.run = (list, o = {}) => { go.on = o.on || null; go.list = list; go.loop = !!o.loop; go.i = 0; go.wait = 0; go.paused = false; if (go.t < 1) { go.seg = null; go.dur = Math.min(go.dur, 0.5); } wake(); };
  S.goto = (f, o = {}) => { const seq = [], a = go.t < 1 ? go.to : go.at, step = Math.sign(f - a); if (o.direct || !step) seq.push({ to: f, move: o.move || 1.2, hold: 0 }); else for (let k = a + step; ; k += step) { seq.push({ to: k, move: o.move || 1.1, hold: 0 }); if (k === f) break; } S.run(seq, { on: o.on }); };
  S.pause = p => { go.paused = p; if (!p) wake(); };
  S.at = () => go.t < 1 ? go.to : go.at;

  // Show an exercise. side 'R' mirrors it; bad adds the common mistake as one more position.
  S.show = (id, o = {}) => {
    const mv = Y.Moves[id], d = o.side === 'R' ? mirror(mv) : mv, g = Y.Guide[id]; S.soreMode = false; S.views = null;
    if (!S.load({ ...d, frames: o.bad && d.bad ? [...d.frames, d.bad] : d.frames })) return false;
    S.setMask(Y.Muscles.paint(o.bare ? {} : g, o.side === 'R')); reset(); return true;
  };
  // Show the standing figure, for marking sore areas or for looking at muscles from the front and back
  S.figure = (o = {}) => {
    S.soreMode = !!o.sore; if (!S.load(PLAIN)) return false; S.views = o.twin ? [{ az: 0 }, { az: 180 }] : null; if (o.zoom) S.view.zoom = o.zoom;
    S.setMask(o.sore ? Y.Muscles.paintSore(o.sore) : Y.Muscles.paint(o.muscles || {}, o.right)); reset(); return true;
  };
  // A small still picture of her standing, front and back, with an exercise's muscles lit. Draw it before Stage.show.
  let plain = null;
  S.poster = (sets, right, w = 96, h = 88) => {
    if (!S.ready || !ok) return null; const k = Math.min(3, globalThis.devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k); if (canvas.width < W || canvas.height < H) return null;
    const mode = S.soreMode, keep = S.view, was = low; S.soreMode = false; low = 0; if (plain) { scene = plain; propsDirty = true; S.pose(0, 0, 0); } else if (S.load(PLAIN)) plain = scene;
    S.setMask(Y.Muscles.paint(sets, right)); S.flex = 0; for (const i of [0, 1]) { S.view = { az: i * 180, el: 2, zoom: 1.06 }; render(i * (W >> 1), 0, W >> 1, H, { bare: true }); }
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(canvas, 0, canvas.height - H, W, H, 0, 0, W, H); S.soreMode = mode; S.view = keep; low = was; propsDirty = true; return c;
  };
  function reset() { Object.assign(go, { list: null, i: 0, loop: false, at: 0, from: 0, to: 0, t: 1, wait: 0, seg: null, paused: false, on: null }); turn = null; dirty = true; wake(); }

  // ---- the drawing loop: full speed while she moves, slower while she only breathes, nothing when hidden
  let host = null, raf = 0, last = 0, turn = null, dirty = true;
  const wake = () => { if (!raf && host && scene && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  function tick(now) {
    raf = 0; if (!host || !scene || document.hidden) return; raf = requestAnimationFrame(tick);   // booked first, so nothing below can start a second loop
    const busy = go.t < 1 || turn || dirty; if (!busy && now - last < 45) return;
    const dt = Math.min(0.12, Math.max(0, now - last) / 1000); last = now; advance(dt);
    if (turn) { turn.t = Math.min(1, turn.t + dt / 0.7); const e = ease(turn.t); for (const k of ['az', 'el', 'zoom']) S.view[k] = turn.a[k] + (turn.b[k] - turn.a[k]) * e; if (turn.t === 1) turn = null; }
    const calm = still(); go.amp += ((go.t < 1 || calm ? 0 : 1) - go.amp) * Math.min(1, dt * 3);
    const e = go.t < 1 ? ease(go.t) : 1, a = go.t < 1 ? go.from : go.at, b = go.t < 1 ? go.to : go.at; S.flex = work(a) + (work(b) - work(a)) * e; S.pulse = S.flex * 0.5;
    if (!(go.paused && !dirty) && !(calm && go.t === 1 && !busy)) S.pose(a, b, a === b ? 0 : e, S.breath().v * go.amp);
    dirty = false; S.draw();
  }
  S.redraw = () => { dirty = true; wake(); };
  S.turn = (az, o = {}) => { const v = S.view, a = { az: v.az, el: v.el, zoom: v.zoom }; let d = ((az - v.az) % 360 + 540) % 360 - 180; if (d === -180) d = 180; const b = { az: v.az + d, el: o.el !== undefined ? o.el : v.el, zoom: o.zoom || v.zoom }; if (still()) Object.assign(v, b); else turn = { a, b, t: 0 }; dirty = true; wake(); };
  S.facing = () => Math.cos((turn ? turn.b.az : S.view.az) * RAD) >= 0 ? 'front' : 'back';

  // ---- putting the canvas on a screen
  const fit = () => { if (!host) return; const w = host.clientWidth, h = host.clientHeight; if (w && h) { low = Math.min(0.6, (parseFloat(getComputedStyle(host).getPropertyValue('--low')) || 0) / h); S.size(w, h, Math.min(2, globalThis.devicePixelRatio || 1)); if (scene) { S.draw(); } S.redraw(); } };
  const ro = globalThis.ResizeObserver ? new ResizeObserver(fit) : null;
  S.mount = (el, o = {}) => { S.tap = o.tap || null; S.spin = o.spin !== false; S.onTurn = o.onTurn || null; canvas.style.touchAction = S.spin ? 'pan-y' : 'auto'; if (host !== el || canvas.parentNode !== el) { if (host && ro) ro.unobserve(host); host = el; el.append(canvas); if (ro) ro.observe(el); } fit(); wake(); };
  S.unmount = () => { if (host && ro) ro.unobserve(host); host = null; low = 0; canvas.remove(); if (raf) cancelAnimationFrame(raf); raf = 0; };

  // ---- touch: a sideways drag turns her, a tap picks a place on the body
  let grip = null;
  if (canvas) {
    canvas.addEventListener('pointerdown', e => { grip = { x: e.clientX, y: e.clientY, az: S.view ? S.view.az : 0, t: performance.now(), moved: false }; });
    canvas.addEventListener('pointermove', e => { if (!grip || !scene) return; const dx = e.clientX - grip.x, dy = e.clientY - grip.y; if (!grip.moved && Math.hypot(dx, dy) < 9) return; if (!grip.moved) { grip.moved = true; if (S.spin) { try { canvas.setPointerCapture(e.pointerId); } catch (_) { } turn = null; } } if (S.spin && !S.views) { S.view.az = grip.az - dx * 0.55; dirty = true; wake(); } });
    const up = e => { if (grip && !grip.moved && e.type === 'pointerup' && S.tap && performance.now() - grip.t < 900) S.tap(S.pick(e.clientX, e.clientY)); if (grip && grip.moved && S.onTurn) S.onTurn(); grip = null; };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('keydown', e => { const k = { ArrowLeft: -30, ArrowRight: 30 }[e.key]; if (k && S.spin && scene && !S.views) { e.preventDefault(); S.turn(S.view.az + k); if (S.onTurn) S.onTurn(); } });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) S.redraw(); });
  }
  // Which vertex is under a point on the screen; looks a little around it so small areas are easy to hit.
  S.pick = (px, py) => {
    const r = canvas.getBoundingClientRect(), k = canvas.width / r.width, cam = camera(canvas.width, canvas.height), I = mesh.index, E = cam.eye;
    const ray = (x, y) => {
      const nx = (x * k / canvas.width * 2 - 1) * cam.tanX, ny = (1 - y * k / canvas.height * 2 - low) * cam.tanY, D = V.norm([0, 1, 2].map(i => cam.x[i] * nx + cam.y[i] * ny - cam.z[i])); let best = 1e9, hit = -1;
      for (let i = 0; i < I.length; i += 3) {
        const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ax = POS[a], ay = POS[a + 1], az = POS[a + 2], e1x = POS[b] - ax, e1y = POS[b + 1] - ay, e1z = POS[b + 2] - az, e2x = POS[c] - ax, e2y = POS[c + 1] - ay, e2z = POS[c + 2] - az;
        const hx = D[1] * e2z - D[2] * e2y, hy = D[2] * e2x - D[0] * e2z, hz = D[0] * e2y - D[1] * e2x, det = e1x * hx + e1y * hy + e1z * hz; if (det > -1e-9 && det < 1e-9) continue;
        const f = 1 / det, sx = E[0] - ax, sy = E[1] - ay, sz = E[2] - az, u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, w = f * (D[0] * qx + D[1] * qy + D[2] * qz); if (w < 0 || u + w > 1) continue;
        const t = f * (e2x * qx + e2y * qy + e2z * qz); if (t > 1 && t < best) { best = t; hit = u > 0.5 ? I[i + 1] : w > 0.5 ? I[i + 2] : I[i]; }
      }
      return hit;
    };
    const x = px - r.left, y = py - r.top; let v = ray(x, y);
    for (const d of [9, 18, 27]) for (let a = 0; v < 0 && a < 8; a++) v = ray(x + Math.cos(a * Math.PI / 4) * d, y + Math.sin(a * Math.PI / 4) * d);
    return v < 0 ? null : v;
  };
  // How far down the window a group of vertices is (its middle), or null when nothing matches
  S.where = test => {
    if (!scene || !host) return null; const r = canvas.getBoundingClientRect(), m = camera(canvas.width, canvas.height).vp; let t = 0, n = 0;
    for (let v = 0; v < mesh.n; v += 2) if (test(v)) { const x = POS[v * 3], y = POS[v * 3 + 1], z = POS[v * 3 + 2]; t += (m[1] * x + m[5] * y + m[9] * z + m[13]) / (m[3] * x + m[7] * y + m[11] * z + m[15]); n++; }
    return n ? r.top + (0.5 - t / n / 2) * r.height : null;
  };
  Y.Stage = S;
})();
