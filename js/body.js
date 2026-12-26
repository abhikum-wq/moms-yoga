/* body.js: the 3D figure.
   She is a soft "field" built from simple shapes (capsules and ellipsoids) that ride on a skeleton, so her
   joints stay smooth in every pose. Lengths are centimetres. At rest she stands facing +z; her left is +x. */
(function () {
  'use strict';
  const Y = globalThis.Y = globalThis.Y || {};
  const RAD = Math.PI / 180;

  // ---------------------------------------------------------------- vectors and 3x3 matrices (row major)
  const V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    mad: (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: a => Math.hypot(a[0], a[1], a[2]),
    norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    mix: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
  };
  const M = {
    id: () => [1, 0, 0, 0, 1, 0, 0, 0, 1],
    mul(a, b) {
      const r = new Array(9);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
        r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
      return r;
    },
    T: a => [a[0], a[3], a[6], a[1], a[4], a[7], a[2], a[5], a[8]],
    vec: (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]],
    x(d) { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [1, 0, 0, 0, c, -s, 0, s, c]; },
    y(d) { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, 0, s, 0, 1, 0, -s, 0, c]; },
    z(d) { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); return [c, -s, 0, s, c, 0, 0, 0, 1]; },
    cols: (a, b, c) => [a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2]]
  };
  Y.V = V; Y.M = M; Y.RAD = RAD;

  // ---------------------------------------------------------------- skeleton (rest position of every joint)
  const BONES = ['pelvis', 'spine', 'ribs', 'chest', 'neck', 'head',
    'clavL', 'armL', 'foreL', 'handL', 'legL', 'shinL', 'footL', 'toeL',
    'clavR', 'armR', 'foreR', 'handR', 'legR', 'shinR', 'footR', 'toeR'];
  const B = {}; BONES.forEach((n, i) => { B[n] = i; });
  const J = {
    pelvis: [0, 86, 0], spine: [0, 96, -2], ribs: [0, 109.5, -2.6], chest: [0, 121.5, -3.4],
    neck: [0, 135.5, -3], head: [0, 146, -0.8]
  };
  const armDir = [Math.sin(45 * RAD), -Math.cos(45 * RAD), 0], legDir = [Math.sin(8 * RAD), -Math.cos(8 * RAD), 0];
  const LEN = { arm: 26.5, fore: 23, leg: 39.5, shin: 39 };
  J.clavL = [2.5, 132.5, 0.5];
  J.armL = [15.8, 130.6, -2.4];
  J.foreL = V.mad(J.armL, armDir, LEN.arm);
  J.handL = V.mad(J.foreL, armDir, LEN.fore);
  J.legL = [8.4, 86, 0];
  J.shinL = V.mad(J.legL, legDir, LEN.leg);
  J.footL = V.mad(J.shinL, legDir, LEN.shin);
  J.toeL = [J.footL[0] + 0.4, 2.2, 10.6];
  for (const n of ['clav', 'arm', 'fore', 'hand', 'leg', 'shin', 'foot', 'toe']) {
    const l = J[n + 'L']; J[n + 'R'] = [-l[0], l[1], l[2]];
  }

  // Limb frames: a point is written as (t along the bone, f to the front, s to the outer side).
  const frame = (o, e, front) => {
    const d = V.norm(V.sub(e, o)), side = V.norm(V.cross(d, front));
    return { o, d, L: V.len(V.sub(e, o)), front: V.norm(V.cross(side, d)), side };
  };
  const F = {
    arm: frame(J.armL, J.foreL, [0, 0, 1]), fore: frame(J.foreL, J.handL, [0, 0, 1]),
    leg: frame(J.legL, J.shinL, [0, 0, 1]), shin: frame(J.shinL, J.footL, [0, 0, 1])
  };
  for (const k in F) if (F[k].side[0] < 0) F[k].side = V.mul(F[k].side, -1); // side always points outward
  const at = (f, t, fr, s) => [0, 1, 2].map(i => f.o[i] + f.d[i] * t * f.L + f.front[i] * (fr || 0) + f.side[i] * (s || 0));

  // ---------------------------------------------------------------- the shapes
  const shapes = [];
  const cap = (part, ba, a, ra, bb, b, rb, k) => shapes.push({ part, type: 0, ba: B[ba], bb: B[bb], a, b, ra, rb, k });
  const ell = (part, bone, c, r, k, ax) => shapes.push({ part, type: 1, ba: B[bone], bb: B[bone], a: c, r, k, ax: ax || [[1, 0, 0], [0, 1, 0], [0, 0, 1]] });
  const both = fn => { // build the left side, then mirror it
    const n = shapes.length; fn('L');
    for (const s of shapes.slice(n)) {
      const m = p => [-p[0], p[1], p[2]], o = i => { const q = BONES[i]; return /L$/.test(q) ? B[q.slice(0, -1) + 'R'] : i; };
      shapes.push({ ...s, part: s.part.replace(/L$/, 'R'), ba: o(s.ba), bb: o(s.bb), a: m(s.a), b: s.b && m(s.b), ax: s.ax && s.ax.map(m) });
    }
  };
  const limb = (part, f, bone, t, fr, s, r, k) => ell(part, bone, at(f, t, fr, s), r, k, [f.side, f.d, f.front]);

  // trunk
  ell('body', 'pelvis', [0, 91.5, -0.6], [14.6, 9.6, 8.6], 2.2);
  ell('body', 'pelvis', [0, 95.5, 2.6], [10.6, 8.4, 6.6], 2.4);
  ell('body', 'spine', [0, 105, 0.3], [11.6, 10.5, 7.9], 2.4);
  ell('body', 'ribs', [0, 115.5, -0.8], [11.6, 10.5, 8.3], 2.2);
  ell('body', 'chest', [0, 125, -1.4], [11.6, 9.6, 7.9], 2.2);
  cap('body', 'chest', [-8, 130.2, -2.6], 5.0, 'chest', [8, 130.2, -2.6], 5.0, 1.8);
  cap('body', 'chest', [0, 133.5, -2.8], 4.7, 'head', [0, 147.5, -0.6], 4.7, 1.3);
  both(() => {
    ell('body', 'chest', [6.0, 121.6, 4.3], [5.4, 5.4, 4.4], 2.6);
    ell('body', 'pelvis', [7.4, 87, -4.8], [7.0, 7.6, 6.2], 2.0);
    cap('body', 'pelvis', [8.2, 84, -4.6], 5.6, 'legL', at(F.leg, 0.3, -2.2, 0), 4.8, 1.6);
    cap('body', 'pelvis', [11.2, 92.5, 0.6], 4.6, 'legL', at(F.leg, 0.22, 0.6, 2.6), 5.2, 1.8);
    cap('body', 'neck', [2.4, 142.5, -3.4], 2.3, 'clavL', [12.6, 133.2, -3.4], 2.9, 1.7);
    cap('body', 'clavL', [2.6, 133.4, 1.8], 1.7, 'clavL', [13.6, 133.2, -1.4], 2.4, 1.4);
    ell('body', 'clavL', [8, 125, -6.6], [5.6, 7.6, 2.8], 1.8);
    cap('body', 'chest', [4.6, 126, 4.0], 3.0, 'armL', at(F.arm, 0.24, 1.5, 0), 2.6, 1.6);
    cap('body', 'ribs', [8.6, 114.5, -4.6], 3.0, 'armL', at(F.arm, 0.2, -1.6, -0.6), 2.2, 1.7);
    // arm
    cap('body', 'armL', at(F.arm, 0, 0, 0), 4.0, 'armL', at(F.arm, 1, 0, 0), 3.0, 1.1);
    limb('body', F.arm, 'armL', 0.1, 0.1, 1.3, [3.9, 7.6, 4.2], 1.2);
    limb('body', F.arm, 'armL', 0.56, 1.2, 0, [2.9, 7.6, 2.6], 1.0);
    limb('body', F.arm, 'armL', 0.46, -1.4, 0.1, [3.1, 8.4, 2.7], 1.0);
    ell('body', 'foreL', at(F.fore, 0, 0, 0), [3.0, 3.0, 3.0], 0.9);
    cap('body', 'foreL', at(F.fore, 0, 0, 0), 2.9, 'foreL', at(F.fore, 0.98, 0, 0), 2.05, 0.9);
    limb('body', F.fore, 'foreL', 0.24, 0.2, 0, [3.4, 7.4, 3.0], 1.0);
    // leg
    cap('body', 'legL', at(F.leg, 0.02, -0.4, 0), 7.2, 'legL', at(F.leg, 0.97, -0.2, 0), 4.5, 1.5);
    limb('body', F.leg, 'legL', 0.46, 2.0, 0.6, [5.8, 14.5, 5.0], 1.5);
    limb('body', F.leg, 'legL', 0.8, 1.7, -2.0, [2.9, 5.0, 2.9], 1.2);
    limb('body', F.leg, 'legL', 0.52, -2.3, -0.2, [5.2, 13.0, 4.2], 1.4);
    ell('body', 'shinL', at(F.shin, 0, 0, 0), [4.3, 4.6, 4.4], 1.2);
    limb('body', F.shin, 'shinL', 0.0, 2.0, 0, [2.7, 3.6, 2.3], 1.1);
    cap('body', 'shinL', at(F.shin, 0.02, -0.2, 0), 4.2, 'shinL', at(F.shin, 0.97, -0.2, 0), 2.7, 1.1);
    limb('body', F.shin, 'shinL', 0.28, -2.3, 0.2, [4.6, 10.8, 4.0], 1.3);
    // foot
    const a = J.footL, o = (x, y, z) => [a[0] + x, y, a[2] + z];
    cap('body', 'footL', o(0, 7.4, -0.8), 2.9, 'footL', o(-0.2, 3.3, -4.0), 2.9, 0.9);
    cap('body', 'footL', o(-0.4, 3.4, -3.0), 2.7, 'footL', o(-1.6, 2.4, 10.4), 2.15, 0.9);
    cap('body', 'footL', o(0.6, 3.0, -3.0), 2.6, 'footL', o(2.6, 2.1, 9.4), 1.85, 0.9);
    cap('body', 'footL', o(-0.2, 6.8, 0.6), 2.9, 'footL', o(-0.6, 3.4, 9.0), 2.0, 1.0);
    ell('body', 'footL', o(0, 8.0, -0.4), [3.4, 1.9, 2.2], 0.8);
    cap('body', 'toeL', o(-1.7, 2.1, 10.6), 1.9, 'toeL', o(-1.7, 1.6, 15.6), 1.35, 0.6);
    cap('body', 'toeL', o(0.2, 1.9, 10.8), 1.5, 'toeL', o(0.2, 1.4, 15.4), 1.05, 0.55);
    cap('body', 'toeL', o(1.7, 1.8, 10.2), 1.4, 'toeL', o(1.8, 1.3, 14.2), 1.0, 0.55);
    cap('body', 'toeL', o(3.0, 1.7, 9.4), 1.3, 'toeL', o(3.3, 1.2, 12.8), 0.95, 0.55);
  });
  // hands (their own finer mesh)
  both(() => {
    const f = armDir, p = [-Math.cos(45 * RAD), -Math.sin(45 * RAD), 0], w = J.handL;
    const h = (x, u, q) => [w[0] + f[0] * x + p[0] * (q || 0), w[1] + f[1] * x + p[1] * (q || 0), w[2] + u];
    const H = 'handL', c = (a, ra, b, rb, k) => cap(H, 'handL', a, ra, 'handL', b, rb, k || 0.35);
    cap(H, 'handL', h(-2.6, 0), 1.95, 'handL', h(1.2, 0), 1.85, 0.6);
    c(h(0.6, 1.0), 1.55, h(8.2, 2.7), 1.15, 0.6); c(h(0.6, 0.4), 1.6, h(8.5, 0.9), 1.2, 0.6);
    c(h(0.6, -0.4), 1.6, h(8.2, -0.9), 1.15, 0.6); c(h(0.6, -1.0), 1.5, h(7.6, -2.6), 1.05, 0.6);
    const finger = (u0, u1, x0, len, r) => {
      c(h(x0, u0), r, h(x0 + len * 0.52, (u0 + u1) / 2, 0.25), r * 0.92, 0.22);
      c(h(x0 + len * 0.52, (u0 + u1) / 2, 0.25), r * 0.92, h(x0 + len, u1, 0.95), r * 0.78, 0.22);
    };
    finger(2.7, 3.5, 8.2, 7.2, 0.88); finger(0.9, 1.15, 8.5, 8.0, 0.9); finger(-0.9, -1.2, 8.2, 7.4, 0.86); finger(-2.6, -3.5, 7.6, 5.8, 0.76);
    c(h(1.2, 1.6, 0.5), 1.5, h(5.2, 4.4, 0.9), 1.15, 0.5); c(h(5.2, 4.4, 0.9), 1.1, h(8.4, 5.6, 1.1), 0.85, 0.25);
  });
  // head and hair (finer meshes, all on the head bone)
  ell('head', 'head', [0, 156.6, -0.4], [7.0, 8.7, 8.7], 0.8);
  ell('head', 'head', [0, 151.6, 2.8], [5.4, 6.4, 5.6], 0.9);
  ell('head', 'head', [0, 147.2, 5.4], [2.5, 1.9, 2.2], 1.0);
  cap('head', 'head', [0, 154.9, 8.1], 0.55, 'head', [0, 152.2, 9.2], 0.95, 0.45);
  cap('head', 'head', [0, 144.2, -0.8], 4.5, 'head', [0, 150, -0.6], 4.7, 0.9);
  both(() => {
    ell('head', 'head', [3.1, 151.6, 5.8], [2.5, 2.4, 2.1], 1.0);
    ell('head', 'head', [7.0, 152.8, -0.4], [0.75, 2.5, 1.6], 0.35);
  });
  ell('hair', 'head', [0, 158.3, -1.4], [7.6, 8.4, 9.0], 0.6);
  ell('hair', 'head', [0, 152.2, -5.2], [6.4, 6.0, 5.0], 0.8);
  ell('hair', 'head', [0, 167.6, -5.0], [4.1, 3.6, 4.1], 0.5);

  // ---------------------------------------------------------------- turning the field into a mesh
  const PART_CELL = { body: 1.3, handL: 0.62, handR: 0.62, head: 0.85, hair: 1.05 };
  const PARTS = Object.keys(PART_CELL);

  // Shape constants laid out for the hot loops: see poseShapes().
  const ST = 22;
  const poseShapes = (Bm, out) => {
    for (let i = 0; i < shapes.length; i++) {
      const s = shapes[i], q = i * ST, A = s.ba * 12;
      const p = (o, j, v) => { // v is relative to nothing: rest-space point moved by bone matrix at offset o
        out[q + j] = Bm[o] * v[0] + Bm[o + 1] * v[1] + Bm[o + 2] * v[2] + Bm[o + 9];
        out[q + j + 1] = Bm[o + 3] * v[0] + Bm[o + 4] * v[1] + Bm[o + 5] * v[2] + Bm[o + 10];
        out[q + j + 2] = Bm[o + 6] * v[0] + Bm[o + 7] * v[1] + Bm[o + 8] * v[2] + Bm[o + 11];
      };
      out[q] = s.type; out[q + 1] = 1 / s.k;
      p(A, 2, s.a);
      if (s.type === 0) {
        p(s.bb * 12, 5, s.b);
        out[q + 5] -= out[q + 2]; out[q + 6] -= out[q + 3]; out[q + 7] -= out[q + 4];
        const l2 = out[q + 5] ** 2 + out[q + 6] ** 2 + out[q + 7] ** 2;
        out[q + 8] = 1 / (l2 || 1); out[q + 9] = s.ra; out[q + 10] = s.rb - s.ra;
      } else {
        for (let a = 0; a < 3; a++) {
          const v = s.ax[a], r = 1 / s.r[a];
          out[q + 5 + a * 3] = (Bm[A] * v[0] + Bm[A + 1] * v[1] + Bm[A + 2] * v[2]) * r;
          out[q + 6 + a * 3] = (Bm[A + 3] * v[0] + Bm[A + 4] * v[1] + Bm[A + 5] * v[2]) * r;
          out[q + 7 + a * 3] = (Bm[A + 6] * v[0] + Bm[A + 7] * v[1] + Bm[A + 8] * v[2]) * r;
          out[q + 14 + a] = r;
        }
      }
    }
    return out;
  };
  // Distance to one shape; g receives the unit-ish gradient and g[3] the position along a capsule (0..1).
  const dist = (P, i, x, y, z, g) => {
    const q = i * ST;
    const px = x - P[q + 2], py = y - P[q + 3], pz = z - P[q + 4];
    if (P[q] === 0) {
      const dx = P[q + 5], dy = P[q + 6], dz = P[q + 7], il = P[q + 8];
      let t = (px * dx + py * dy + pz * dz) * il; const inner = t > 0 && t < 1; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const vx = px - dx * t, vy = py - dy * t, vz = pz - dz * t, L = Math.sqrt(vx * vx + vy * vy + vz * vz) + 1e-6;
      const s = inner ? P[q + 10] * il : 0;
      g[0] = vx / L - dx * s; g[1] = vy / L - dy * s; g[2] = vz / L - dz * s; g[3] = t;
      return L - P[q + 9] - P[q + 10] * t;
    }
    const a = px * P[q + 5] + py * P[q + 6] + pz * P[q + 7], b = px * P[q + 8] + py * P[q + 9] + pz * P[q + 10], c = px * P[q + 11] + py * P[q + 12] + pz * P[q + 13];
    const k0 = Math.sqrt(a * a + b * b + c * c) + 1e-6;
    const gx = (a * P[q + 5] + b * P[q + 8] + c * P[q + 11]) / k0, gy = (a * P[q + 6] + b * P[q + 9] + c * P[q + 12]) / k0, gz = (a * P[q + 7] + b * P[q + 10] + c * P[q + 13]) / k0;
    const gl = Math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-6;
    g[0] = gx / gl; g[1] = gy / gl; g[2] = gz / gl; g[3] = 0;
    return (k0 - 1) / gl;
  };

  const identity = () => { // every bone at rest
    const m = new Float64Array(BONES.length * 12);
    for (let i = 0; i < BONES.length; i++) { m[i * 12] = m[i * 12 + 4] = m[i * 12 + 8] = 1; }
    return m;
  };

  function surfaceNet(ids, P, h) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], box = ids.map(i => {
      const s = shapes[i], b = [[], []];
      for (let c = 0; c < 3; c++) {
        if (s.type === 0) { b[0][c] = Math.min(s.a[c] - s.ra, s.b[c] - s.rb); b[1][c] = Math.max(s.a[c] + s.ra, s.b[c] + s.rb); }
        else { const e = Math.hypot(s.ax[0][c] * s.r[0], s.ax[1][c] * s.r[1], s.ax[2][c] * s.r[2]); b[0][c] = s.a[c] - e; b[1][c] = s.a[c] + e; }
        lo[c] = Math.min(lo[c], b[0][c]); hi[c] = Math.max(hi[c], b[1][c]);
      }
      return b;
    });
    for (let c = 0; c < 3; c++) { lo[c] -= 4 * h + 1; hi[c] += 4 * h + 1; }
    const n = [0, 1, 2].map(c => Math.ceil((hi[c] - lo[c]) / h) + 1), nx = n[0], nxy = n[0] * n[1];
    const G = new Float32Array(nxy * n[2]), g = [0, 0, 0, 0];
    ids.forEach((id, m) => {
      const pad = shapes[id].k * 5, ik = 1 / shapes[id].k;
      const a = [0, 1, 2].map(c => Math.max(0, Math.floor((box[m][0][c] - pad - lo[c]) / h))), b = [0, 1, 2].map(c => Math.min(n[c] - 1, Math.ceil((box[m][1][c] + pad - lo[c]) / h)));
      for (let k = a[2]; k <= b[2]; k++) for (let j = a[1]; j <= b[1]; j++) for (let i = a[0]; i <= b[0]; i++) {
        G[i + j * nx + k * nxy] += Math.exp(-dist(P, id, lo[0] + i * h, lo[1] + j * h, lo[2] + k * h, g) * ik);
      }
    });
    const vid = new Int32Array(G.length).fill(-1), pos = [], tri = [];
    const C = [0, 1, nx, nx + 1, nxy, nxy + 1, nxy + nx, nxy + nx + 1];
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const o = i + j * nx + k * nxy; let mask = 0;
      for (let c = 0; c < 8; c++) if (G[o + C[c]] > 1) mask |= 1 << c;
      if (mask === 0 || mask === 255) continue;
      let sx = 0, sy = 0, sz = 0, m = 0;
      for (const [a, b] of E) {
        if (((mask >> a) & 1) === ((mask >> b) & 1)) continue;
        const fa = Math.log(G[o + C[a]] + 1e-9), fb = Math.log(G[o + C[b]] + 1e-9), t = fa / (fa - fb);
        sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t; m++;
      }
      vid[o] = pos.length / 3;
      pos.push(lo[0] + (i + sx / m) * h, lo[1] + (j + sy / m) * h, lo[2] + (k + sz / m) * h);
    }
    const quad = (a, b, c, d, flip) => {
      a = vid[a]; b = vid[b]; c = vid[c]; d = vid[d];
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      if (flip) tri.push(a, c, b, a, d, c); else tri.push(a, b, c, a, c, d);
    };
    for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const o = i + j * nx + k * nxy, s = G[o] > 1;
      if (s !== G[o + 1] > 1) quad(o - nx - nxy, o - nxy, o, o - nx, !s);
      if (s !== G[o + nx] > 1) quad(o - nxy - 1, o - 1, o, o - nxy, !s);
      if (s !== G[o + nxy] > 1) quad(o - 1 - nx, o - nx, o, o - 1, !s);
    }
    return { pos, tri };
  }

  // ---------------------------------------------------------------- build once
  let mesh = null;
  function build() {
    if (mesh) return mesh;
    const P0 = poseShapes(identity(), new Float64Array(shapes.length * ST));
    const pos = [], tri = [], part = [], partRange = {};
    PARTS.forEach((name, pi) => {
      const ids = []; shapes.forEach((s, i) => { if (s.part === name) ids.push(i); });
      const m = surfaceNet(ids, P0, PART_CELL[name]), base = pos.length / 3;
      partRange[name] = { v0: base, v1: base + m.pos.length / 3, i0: tri.length, i1: tri.length + m.tri.length, ids };
      for (const v of m.pos) pos.push(v);
      for (const t of m.tri) tri.push(t + base);
      for (let i = 0; i < m.pos.length / 3; i++) part.push(pi);
    });
    const n = part.length, rest = Float32Array.from(pos), index = Uint16Array.from(tri);
    // neighbours, for smoothing
    const nb = Array.from({ length: n }, () => []);
    for (let i = 0; i < index.length; i += 3) for (let e = 0; e < 3; e++) { const a = index[i + e], b = index[i + (e + 1) % 3]; nb[a].push(b); }
    // shapes near each vertex
    const g = [0, 0, 0, 0], start = new Uint32Array(n + 1), list = [];
    const W = new Float32Array(n * BONES.length);
    const settle = (v, near, steps) => {
      for (let s = 0; s < steps; s++) {
        let f = 0, gx = 0, gy = 0, gz = 0;
        for (const i of near) { const e = Math.exp(-dist(P0, i, rest[v * 3], rest[v * 3 + 1], rest[v * 3 + 2], g) * P0[i * ST + 1]), w = e * P0[i * ST + 1]; f += e; gx -= w * g[0]; gy -= w * g[1]; gz -= w * g[2]; }
        const l = Math.log(f) * f / (gx * gx + gy * gy + gz * gz + 1e-9);
        rest[v * 3] -= gx * l; rest[v * 3 + 1] -= gy * l; rest[v * 3 + 2] -= gz * l;
      }
    };
    const all = PARTS.map(p => partRange[p].ids);
    for (let v = 0; v < n; v++) settle(v, all[part[v]], 2);
    for (let pass = 0; pass < 2; pass++) { // even out the triangles, then return to the surface
      const src = rest.slice();
      for (let v = 0; v < n; v++) {
        const q = nb[v]; if (!q.length) continue; let x = 0, y = 0, z = 0;
        for (const u of q) { x += src[u * 3]; y += src[u * 3 + 1]; z += src[u * 3 + 2]; }
        rest[v * 3] = src[v * 3] * 0.45 + x / q.length * 0.55; rest[v * 3 + 1] = src[v * 3 + 1] * 0.45 + y / q.length * 0.55; rest[v * 3 + 2] = src[v * 3 + 2] * 0.45 + z / q.length * 0.55;
      }
      for (let v = 0; v < n; v++) settle(v, all[part[v]], 2);
    }
    for (let v = 0; v < n; v++) {
      const near = [];
      for (const i of all[part[v]]) {
        const e = Math.exp(-dist(P0, i, rest[v * 3], rest[v * 3 + 1], rest[v * 3 + 2], g) * P0[i * ST + 1]);
        if (e < 0.004) continue;
        near.push([e, i]);
        const s = shapes[i], t = g[3];
        if (s.ba === s.bb) W[v * BONES.length + s.ba] += e; else { W[v * BONES.length + s.ba] += e * (1 - t); W[v * BONES.length + s.bb] += e * t; }
      }
      near.sort((a, b) => b[0] - a[0]);
      for (const [, i] of near.slice(0, 14)) list.push(i);
      start[v + 1] = list.length;
    }
    // smooth the bone weights over the surface so bends are gradual
    let w0 = W; const nbn = BONES.length;
    for (let v = 0; v < n; v++) { let s = 0; for (let b = 0; b < nbn; b++) s += w0[v * nbn + b]; for (let b = 0; b < nbn; b++) w0[v * nbn + b] /= s || 1; }
    for (let pass = 0; pass < 4; pass++) {
      const w1 = new Float32Array(w0.length);
      for (let v = 0; v < n; v++) { const q = nb[v], m = q.length || 1; for (let b = 0; b < nbn; b++) { let s = 0; for (const u of q) s += w0[u * nbn + b]; w1[v * nbn + b] = w0[v * nbn + b] * 0.4 + s / m * 0.6; } }
      w0 = w1;
    }
    const wi = new Uint8Array(n * 4), ww = new Float32Array(n * 4);
    for (let v = 0; v < n; v++) {
      const top = []; for (let b = 0; b < nbn; b++) { const w = w0[v * nbn + b]; if (w > 0.01) top.push([w, b]); }
      top.sort((a, b) => b[0] - a[0]); let s = 0; const t4 = top.slice(0, 4); for (const t of t4) s += t[0];
      t4.forEach((t, i) => { wi[v * 4 + i] = t[1]; ww[v * 4 + i] = t[0] / s; });
    }
    mesh = { n, rest, index, part, partRange, nb, start, list: Uint16Array.from(list), wi, ww };
    return mesh;
  }

  // ---------------------------------------------------------------- move the mesh into a pose
  const PS = new Float64Array(shapes.length * ST), gg = new Float64Array(4);
  function deform(bones, pos, nrm) {
    const m = build(), { n, rest, start, list, wi, ww } = m;
    poseShapes(bones, PS);
    for (let v = 0; v < n; v++) {
      const rx = rest[v * 3], ry = rest[v * 3 + 1], rz = rest[v * 3 + 2]; let x = 0, y = 0, z = 0;
      for (let k = 0; k < 4; k++) {
        const w = ww[v * 4 + k]; if (w === 0) break; const o = wi[v * 4 + k] * 12;
        x += w * (bones[o] * rx + bones[o + 1] * ry + bones[o + 2] * rz + bones[o + 9]);
        y += w * (bones[o + 3] * rx + bones[o + 4] * ry + bones[o + 5] * rz + bones[o + 10]);
        z += w * (bones[o + 6] * rx + bones[o + 7] * ry + bones[o + 8] * rz + bones[o + 11]);
      }
      let gx = 0, gy = 0, gz = 0;
      for (let s = 0; s < 4; s++) {
        let f = 0; gx = gy = gz = 0;
        for (let i = start[v]; i < start[v + 1]; i++) {
          const id = list[i], ik = PS[id * ST + 1], d = dist(PS, id, x, y, z, gg) * ik; if (d > 7) continue;
          const e = Math.exp(-d), w = e * ik; f += e; gx -= w * gg[0]; gy -= w * gg[1]; gz -= w * gg[2];
        }
        if (s === 3 || f < 1e-5) break;
        const g2 = gx * gx + gy * gy + gz * gz + 1e-9; let l = Math.log(f) * f / g2; const len = Math.abs(l) * Math.sqrt(g2);
        if (len < 0.01) break;
        if (len > 2.5) l *= 2.5 / len;
        x -= gx * l; y -= gy * l; z -= gz * l;
      }
      const il = -1 / (Math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9);
      pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
      nrm[v * 3] = gx * il; nrm[v * 3 + 1] = gy * il; nrm[v * 3 + 2] = gz * il;
    }
  }
  // Distance from a point to the posed body (negative inside), for soft shading and pose checks.
  const BS = new Float64Array(shapes.length * 4);
  function boundShapes() { // a sphere round every shape lets clearance() skip most of them
    for (let i = 0; i < shapes.length; i++) {
      const q = i * ST, s = shapes[i], h = s.type === 0 ? 0.5 : 0;
      BS[i * 4] = PS[q + 2] + (h && PS[q + 5] * h); BS[i * 4 + 1] = PS[q + 3] + (h && PS[q + 6] * h); BS[i * 4 + 2] = PS[q + 4] + (h && PS[q + 7] * h);
      BS[i * 4 + 3] = s.type === 0 ? Math.sqrt(PS[q + 5] ** 2 + PS[q + 6] ** 2 + PS[q + 7] ** 2) / 2 + Math.max(s.ra, s.rb) : Math.max(...s.r);
    }
  }
  function clearance(x, y, z, far) {
    let best = far;
    for (let i = 0; i < shapes.length; i++) {
      const dx = x - BS[i * 4], dy = y - BS[i * 4 + 1], dz = z - BS[i * 4 + 2], r = BS[i * 4 + 3] + best;
      if (r < 0 || dx * dx + dy * dy + dz * dz > r * r) continue;
      const d = dist(PS, i, x, y, z, gg); if (d < best) best = d;
    }
    return best;
  }
  // Soft shading: how open the space in front of each point is. Uses the last pose given to deform().
  function occlusion(pos, nrm, out) {
    const m = build(); boundShapes();
    for (let v = 0; v < m.n; v++) {
      const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], a = nrm[v * 3], b = nrm[v * 3 + 1], c = nrm[v * 3 + 2]; let o = 0;
      for (let s = 0; s < 2; s++) {
        const h = s ? 9 : 3, py = y + b * h;
        const d = Math.min(clearance(x + a * h, py, z + c * h, h), py);
        o += (s ? 0.5 : 0.5) * Math.min(1, Math.max(0, 1 - d / h));
      }
      out[v] = 1 - o;
    }
    return out;
  }
  // Soft shadow on the floor: grid of N x N points across a square of the given size.
  function floorShadow(cx, cz, size, N, out) {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = cx + (i / (N - 1) - 0.5) * size, z = cz + (j / (N - 1) - 0.5) * size;
      const near = clearance(x, 1, z, 14), wide = clearance(x, 18, z, 34);
      const e = Math.min(1, 2.2 * (1 - Math.max(Math.abs(i / (N - 1) - 0.5), Math.abs(j / (N - 1) - 0.5)) * 2));
      out[j * N + i] = e * Math.min(0.62, 0.5 * Math.exp(-Math.max(0, near) / 4) + 0.26 * Math.pow(1 - Math.max(0, wide) / 34, 2));
    }
    return out;
  }

  Y.Body = { BONES, B, J, F, LEN, at, shapes, PARTS, identity, build, deform, clearance, boundShapes, occlusion, floorShadow };
})();
