/* pose.js: turns a short pose description into a posed skeleton.
   A pose says where the pelvis is, how the spine bends, and where the hands and feet go. Elbows and knees are then
   solved, so planted hands and feet stay put while she moves.

   { hip:[x,y,z], rot:[pitch,yaw,roll,spin],       pitch + leans forward, yaw + turns to her left, roll + leans to her right,
                                                    spin turns her about her own long axis (for twists lying down)
     spine:[lowFlex, upFlex, side, twist],         degrees; + rounds forward, + bends to her right, + twists to her left
     neck:[flex, turn, tilt],
     arms / armL / armR, legs / legL / legR }      "arms" and "legs" are written for the left side and mirrored

   Arm:  w:[x,y,z] wrist in the room | on:'leg',w:[rest-space point on that bone] | d:[dir],e:reach (chest frame) | dw:[dir],e (room)
         el:[dir] where the elbow points (room), elc: same in the chest frame; f/p: finger and palm directions (room), fc/pc (chest)
   Leg:  foot:[x,z,yaw], lift: heel lift in degrees | w:[x,y,z] ankle | d:[dir],e (pelvis frame) | dw:[dir],e (room)
         kn:[dir] where the knee points (room), knc: pelvis frame; toe/up: foot directions (room); flex: ankle bend for free feet */
(function () {
  'use strict';
  const Y = globalThis.Y, { V, M, RAD } = Y, { B, J, LEN, BONES } = Y.Body;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

  // ---- quaternions, for blending rotations
  const Q = {
    of(m) {
      const t = m[0] + m[4] + m[8]; let q;
      if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4]; }
      else if (m[0] > m[4] && m[0] > m[8]) { const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s]; }
      else if (m[4] > m[8]) { const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s]; }
      else { const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s]; }
      return q;
    },
    mat([x, y, z, w]) { return [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]; },
    slerp(a, b, t) {
      let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (d < 0) { d = -d; s = -1; }
      let p = 1 - t, q = t; if (d < 0.9995) { const o = Math.acos(d), n = Math.sin(o); p = Math.sin(p * o) / n; q = Math.sin(q * o) / n; }
      const r = [0, 1, 2, 3].map(i => a[i] * p + b[i] * q * s), l = Math.hypot(...r); return r.map(x => x / l);
    }
  };
  const mixM = (a, b, t) => Q.mat(Q.slerp(Q.of(a), Q.of(b), t));
  const perp = (v, d) => { let p = V.mad(v, d, -V.dot(v, d)); if (V.len(p) < 1e-3) p = V.cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1]); return V.norm(p); };
  const slerpDir = (a, b, t, via) => {
    const c = clamp(V.dot(a, b), -1, 1), o = Math.acos(c); if (o < 1e-3) return b;
    let r;
    if (o > 2.4) { const w = Math.sin(t * Math.PI); r = V.add(V.mix(a, b, t), V.mul(via, w * 0.9)); } // nearly opposite: go round via the side
    else { const s = Math.sin(o); r = V.add(V.mul(a, Math.sin((1 - t) * o) / s), V.mul(b, Math.sin(t * o) / s)); }
    return V.norm(r);
  };
  // Rest frames for elbows and knees. n is the hinge axis: direction x pole.
  const basis = (d, n) => M.cols(n, d, V.cross(n, d));
  const REST = {};
  for (const s of ['L', 'R']) {
    const da = V.norm(V.sub(J['fore' + s], J['arm' + s])), dl = V.norm(V.sub(J['shin' + s], J['leg' + s]));
    REST['arm' + s] = M.T(basis(da, V.norm(V.cross(da, [0, 0, -1]))));
    REST['leg' + s] = M.T(basis(dl, V.norm(V.cross(dl, [0, 0, 1]))));
  }
  // Hand rest frame: fingers, palm normal, thumb side.
  const handBasis = (f, p) => { p = perp(p, f); return M.cols(f, p, V.cross(f, p)); };
  const HAND0 = {}; for (const s of ['L', 'R']) { const x = s === 'L' ? 1 : -1, c = Math.SQRT1_2; HAND0[s] = M.T(handBasis([c * x, -c, 0], [-c * x, -c, 0])); }
  const footBasis = (toe, up) => { toe = V.norm(toe); up = perp(up, toe); return M.cols(V.cross(up, toe), up, toe); };
  const mirror = v => [-v[0], v[1], v[2]];

  // ---- trunk: pelvis to head
  function trunk(c, R, T) {
    const child = (n, p) => V.add(T[p], M.vec(R[p], V.sub(J[n], J[p])));
    const [lo, up, side, tw] = c.spine, [nf, nt, nl] = c.neck;
    R.pelvis = c.root; T.pelvis = c.hip;
    const seg = (n, p, fx, sd, t) => { T[n] = child(n, p); R[n] = M.mul(R[p], M.mul(M.y(t), M.mul(M.x(fx), M.z(sd)))); };
    seg('spine', 'pelvis', lo * 0.5, side * 0.3, tw * 0.12);
    seg('ribs', 'spine', lo * 0.5 + up * 0.3, side * 0.4, tw * 0.4);
    seg('chest', 'ribs', up * 0.7, side * 0.3, tw * 0.48);
    seg('neck', 'chest', nf * 0.5, nl * 0.5, nt * 0.45);
    seg('head', 'neck', nf * 0.5, nl * 0.5, nt * 0.55);
    return child;
  }
  function shoulder(s, dir, extra, R, T, child) { // the shoulder blade follows a raised arm
    const x = s === 'L' ? 1 : -1, e = Math.acos(clamp(-dir[1], -1, 1)) / RAD;
    const up = clamp((e - 35) / 145, 0, 1) * 25 + (extra || 0), fw = dir[2] * 15;
    T['clav' + s] = child('clav' + s, 'chest');
    R['clav' + s] = M.mul(R.chest, M.mul(M.y(-x * fw), M.z(x * up)));
    T['arm' + s] = child('arm' + s, 'clav' + s);
  }
  function hinge(o, target, pole, l1, l2) { // two-bone reach
    let d = V.sub(target, o), L = V.len(d); const dir = V.norm(d), max = (l1 + l2) * 0.9995;
    const short = L > max ? L - max : 0; L = clamp(L, Math.abs(l1 - l2) * 1.02 + 1, max);
    const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), q = perp(pole, dir);
    const mid = V.add(o, V.add(V.mul(dir, a), V.mul(q, h))), end = V.mad(o, dir, L);
    return { mid, end, n: V.norm(V.cross(dir, q)), d1: V.norm(V.sub(mid, o)), d2: V.norm(V.sub(end, mid)), short, bend: 180 - Math.acos(clamp((l1 * l1 + l2 * l2 - L * L) / (2 * l1 * l2), -1, 1)) / RAD };
  }

  // ---- from the written pose to a canonical one (every limb known both in the room and relative to the trunk)
  const DEF = { hip: [0, 86.2, 0], rot: [0, 0, 0], spine: [0, 0, 0, 0], neck: [0, 0, 0] };
  const ankleY = J.footL[1], ballZ = J.toeL[2] - J.footL[2], ballY = J.toeL[1];
  function canon(p) {
    p = { ...DEF, ...p };
    const c = { hip: p.hip, spine: p.spine, neck: p.neck, root: M.mul(M.y(p.rot[1]), M.mul(M.x(p.rot[0]), M.mul(M.z(p.rot[2]), M.y(p.rot[3] || 0)))), limb: {} };
    const R = {}, T = {}, child = trunk(c, R, T), all = {};
    for (const s of ['L', 'R']) {
      const x = s === 'L' ? 1 : -1, m = v => x > 0 ? v : mirror(v);
      const pick = (sym, own) => { // mirrored defaults first, then this side's own values
        const o = {}; if (sym) for (const k in sym) o[k] = Array.isArray(sym[k]) ? (k === 'foot' ? [sym[k][0] * x, sym[k][1], (sym[k][2] || 0) * x] : m(sym[k])) : sym[k];
        return own ? (own.d || own.dw || own.w || own.foot ? { ...own } : { ...o, ...own }) : o;
      };
      // legs first, so hands can rest on them
      const g = pick(p.legs || { foot: [9, 0, 6] }, p['leg' + s]), PR = R.pelvis, PT = M.T(PR), hip = child('leg' + s, 'pelvis');
      const G = { w: null, foot: null };
      if (g.foot) {
        const [fx, fz, yaw = 0] = g.foot, y0 = g.y || 0, l = g.lift || 0, fy = M.y(yaw), t = M.vec(fy, [0, 0, 1]);
        G.foot = M.mul(fy, M.x(l)); G.toe = fy;
        const ball = [fx + t[0] * ballZ, y0 + ballY, fz + t[2] * ballZ], back = M.vec(G.foot, [0, ankleY - ballY, -ballZ]);
        G.target = V.add(ball, back); G.room = true;
      } else if (g.w) { G.target = g.w; G.room = true; }
      else { const d = V.norm(g.dw || M.vec(PR, g.d)); G.target = V.mad(hip, d, (LEN.leg + LEN.shin) * (g.e || 0.995)); G.room = !!g.dw && !!g.room; }
      G.pole = g.kn ? V.norm(g.kn) : M.vec(PR, V.norm(g.knc || [0.12 * x, 0, 1]));
      const k = hinge(hip, G.target, G.pole, LEN.leg, LEN.shin);
      if (!G.foot) {
        const up = g.up ? V.norm(g.up) : null;
        if (g.toe) G.foot = footBasis(g.toe, up || V.mul(k.d2, -1));
        else { const a = (g.flex || 0) - 35, fwd = V.norm(V.cross(k.d2, k.n)), f = V.mul(fwd, -1), t = V.add(V.mul(f, Math.cos(a * RAD)), V.mul(k.d2, -Math.sin(a * RAD))); G.foot = footBasis(t, V.mul(k.d2, -1)); }
        G.toe = M.mul(G.foot, M.x(-(g.curl || 0)));
      }
      G.via = [x, 0, 0.4]; G.hipLocal = M.vec(PT, V.sub(G.target, hip)); G.poleLocal = M.vec(PT, G.pole);
      G.footLocal = M.mul(PT, G.foot); G.toeLocal = M.mul(PT, G.toe); c.limb['leg' + s] = G;
      R['leg' + s] = M.mul(basis(k.d1, k.n), REST['leg' + s]); T['leg' + s] = hip;
      R['shin' + s] = M.mul(basis(k.d2, k.n), REST['leg' + s]); T['shin' + s] = k.mid;
      R['foot' + s] = G.foot; T['foot' + s] = k.end;
    }
    for (const s of ['L', 'R']) {
      const x = s === 'L' ? 1 : -1, m = v => x > 0 ? v : mirror(v);
      const sym = p.arms || (p['arm' + s] ? null : { d: [0.16, -1, 0.05], e: 0.985 }); const o = {};
      if (sym) for (const k in sym) o[k] = Array.isArray(sym[k]) ? m(sym[k]) : sym[k];
      const own = p['arm' + s], a = own ? (own.d || own.dw || own.w ? { ...own } : { ...o, ...own }) : o;
      const CR = R.chest, CT = M.T(CR), sh0 = child('arm' + s, 'chest'), A = {};
      if (a.w) { const bone = a.on && (R[a.on] ? a.on : a.on + s); A.target = bone ? V.add(T[bone], M.vec(R[bone], V.sub(a.w, J[bone]))) : a.w; A.room = !bone; A.on = bone; }
      else { const d = V.norm(a.dw || M.vec(CR, a.d)); A.dir = d; A.reach = (LEN.arm + LEN.fore) * (a.e || 0.985); A.target = V.mad(sh0, d, A.reach); }
      const dl = M.vec(CT, V.norm(V.sub(A.target, sh0)));
      A.shrug = a.sh || 0; shoulder(s, dl, A.shrug, R, T, child);
      if (A.dir) A.target = V.mad(T['arm' + s], A.dir, A.reach);
      A.pole = a.el ? V.norm(a.el) : M.vec(CR, V.norm(a.elc || [0.35 * x, -0.5, -0.8]));
      const k = hinge(T['arm' + s], A.target, A.pole, LEN.arm, LEN.fore);
      const f = a.f ? V.norm(a.f) : a.fc ? M.vec(CR, V.norm(a.fc)) : k.d2, palm = a.p ? a.p : a.pc ? M.vec(CR, a.pc) : V.mul(k.n, -x);
      A.hand = M.mul(handBasis(f, palm), HAND0[s]);
      A.via = [x, 0, 0.25]; A.shLocal = M.vec(CT, V.sub(A.target, T['arm' + s])); A.poleLocal = M.vec(CT, A.pole); A.handLocal = M.mul(CT, A.hand);
      c.limb['arm' + s] = A;
    }
    return c;
  }

  // ---- from the canonical pose to bone matrices
  function solve(c) {
    if (!c.limb) c = canon(c);
    const R = {}, T = {}, info = {}, child = trunk(c, R, T);
    for (const s of ['L', 'R']) {
      const G = c.limb['leg' + s], hip = T['leg' + s] = child('leg' + s, 'pelvis'), PR = R.pelvis;
      const target = G.room ? G.target : V.add(hip, M.vec(PR, G.hipLocal)), pole = G.room ? G.pole : M.vec(PR, G.poleLocal);
      const k = hinge(hip, target, pole, LEN.leg, LEN.shin);
      R['leg' + s] = M.mul(basis(k.d1, k.n), REST['leg' + s]);
      R['shin' + s] = M.mul(basis(k.d2, k.n), REST['leg' + s]); T['shin' + s] = k.mid;
      R['foot' + s] = G.room ? G.foot : M.mul(PR, G.footLocal); T['foot' + s] = k.end;
      R['toe' + s] = G.room ? G.toe : M.mul(PR, G.toeLocal); T['toe' + s] = child('toe' + s, 'foot' + s);
      info['leg' + s] = k;
    }
    for (const s of ['L', 'R']) {
      const A = c.limb['arm' + s], CR = R.chest, sh0 = child('arm' + s, 'chest');
      const t0 = A.room ? A.target : V.add(sh0, M.vec(CR, A.shLocal));
      shoulder(s, M.vec(M.T(CR), V.norm(V.sub(t0, sh0))), A.shrug, R, T, child);
      const target = A.room ? A.target : V.add(T['arm' + s], M.vec(CR, A.shLocal)), pole = A.room ? A.pole : M.vec(CR, A.poleLocal);
      const k = hinge(T['arm' + s], target, pole, LEN.arm, LEN.fore);
      R['arm' + s] = M.mul(basis(k.d1, k.n), REST['arm' + s]);
      R['fore' + s] = M.mul(basis(k.d2, k.n), REST['arm' + s]); T['fore' + s] = k.mid;
      R['hand' + s] = A.room ? A.hand : M.mul(CR, A.handLocal); T['hand' + s] = k.end;
      info['arm' + s] = k;
    }
    const out = new Float64Array(BONES.length * 12);
    for (const n of BONES) { const o = B[n] * 12, r = R[n], j = M.vec(r, J[n]); for (let i = 0; i < 9; i++) out[o + i] = r[i]; for (let i = 0; i < 3; i++) out[o + 9 + i] = T[n][i] - j[i]; }
    return { bones: out, R, T, info };
  }

  // ---- blend two canonical poses
  function mix(a, b, t) {
    const num = (u, v) => u.map((x, i) => x + (v[i] - x) * t);
    const c = { hip: num(a.hip, b.hip), root: mixM(a.root, b.root, t), spine: num(a.spine, b.spine), neck: num(a.neck, b.neck), limb: {} };
    for (const n in a.limb) {
      const p = a.limb[n], q = b.limb[n], arm = n[0] === 'a', o = { via: p.via };
      const loc = arm ? 'shLocal' : 'hipLocal';
      const l1 = V.len(p[loc]), l2 = V.len(q[loc]);
      o.room = p.room && q.room; o.shrug = (p.shrug || 0) + ((q.shrug || 0) - (p.shrug || 0)) * t;
      if (o.room) { o.target = num(p.target, q.target); o.pole = slerpDir(p.pole, q.pole, t, [0, -0.3, 0.5]); }
      o[loc] = V.mul(slerpDir(V.norm(p[loc]), V.norm(q[loc]), t, p.via), l1 + (l2 - l1) * t);
      o.poleLocal = slerpDir(p.poleLocal, q.poleLocal, t, [p.via[0] * 0.3, -0.3, 0.5]);
      if (arm) { o.hand = mixM(p.hand, q.hand, t); o.handLocal = mixM(p.handLocal, q.handLocal, t); }
      else { o.foot = mixM(p.foot, q.foot, t); o.toe = mixM(p.toe, q.toe, t); o.footLocal = mixM(p.footLocal, q.footLocal, t); o.toeLocal = mixM(p.toeLocal, q.toeLocal, t); }
      c.limb[n] = o;
    }
    return c;
  }
  // The same pose on the other side of the body.
  function flip(p) {
    const f = { ...p }, mv = v => [-v[0], v[1], v[2]];
    if (p.hip) f.hip = mv(p.hip);
    if (p.rot) f.rot = [p.rot[0], -(p.rot[1] || 0), -(p.rot[2] || 0), -(p.rot[3] || 0)];
    if (p.spine) f.spine = [p.spine[0], p.spine[1], -(p.spine[2] || 0), -(p.spine[3] || 0)];
    if (p.neck) f.neck = [p.neck[0], -(p.neck[1] || 0), -(p.neck[2] || 0)];
    const lim = l => { if (!l) return l; const o = {}; for (const k in l) { const v = l[k]; o[k] = Array.isArray(v) ? (k === 'foot' ? [-v[0], v[1], -(v[2] || 0)] : mv(v)) : k === 'on' ? v.replace(/[LR]$/, c => c === 'L' ? 'R' : 'L') : v; } return o; };
    f.armL = lim(p.armR); f.armR = lim(p.armL); f.legL = lim(p.legR); f.legR = lim(p.legL);
    return f;
  }
  // A little life while she holds still: k in -1..1 follows the breath.
  function breathe(c, k) { return { ...c, spine: [c.spine[0], c.spine[1] - 1.6 * k, c.spine[2], c.spine[3]], neck: [c.neck[0] + 1.2 * k, c.neck[1], c.neck[2]] }; }

  Y.Pose = { canon, solve, mix, flip, breathe };
})();
