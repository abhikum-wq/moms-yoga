/* muscles.js: where each muscle lies on the skin, which areas can be marked sore, and what she wears.
   A muscle is an outline drawn on the unrolled surface of the trunk, an arm or a leg: [angle, height].
   Angle 0 is the front, 90 the outer side, 180 the back; height is centimetres on the trunk and 0..1 along a limb. */
(function () {
  'use strict';
  const Y = globalThis.Y, { V, RAD, Body } = Y, { F, B, J } = Body;

  // key: [plain name, anatomical name, best view of it on the standing figure]
  const NAMES = {
    neck: ['Neck', 'Neck muscles', 'back'], traps: ['Tops of shoulders', 'Upper trapezius', 'back'], delts: ['Shoulders', 'Deltoids', 'front'],
    pecs: ['Chest', 'Pectorals', 'front'], biceps: ['Front of upper arms', 'Biceps', 'front'], triceps: ['Back of upper arms', 'Triceps', 'back'],
    forearms: ['Forearms and grip', 'Forearm muscles', 'front'], upperback: ['Between shoulder blades', 'Rhomboids and mid trapezius', 'back'],
    lats: ['Sides of the back', 'Latissimus dorsi', 'back'], lowback: ['Lower back', 'Spinal erectors', 'back'], abs: ['Belly', 'Abdominals', 'front'],
    obliques: ['Sides of the waist', 'Obliques', 'front'], hipflexors: ['Front of hips', 'Hip flexors', 'front'], glutes: ['Buttocks', 'Gluteus maximus', 'back'],
    abductors: ['Outer hips', 'Gluteus medius', 'back'], adductors: ['Inner thighs', 'Adductors', 'front'], quads: ['Front of thighs', 'Quadriceps', 'front'],
    hamstrings: ['Back of thighs', 'Hamstrings', 'back'], calves: ['Calves', 'Gastrocnemius and soleus', 'back'], shins: ['Shins', 'Tibialis anterior', 'front']
  };
  const TRUNK = {
    abs: [[-6, 81], [10, 82], [20, 89], [26, 99], [27, 110], [24, 118], [10, 121], [-6, 121]],
    obliques: [[31, 94], [55, 95], [85, 99], [112, 102], [116, 109], [96, 115], [70, 118], [46, 119], [32, 115], [30, 104]],
    pecs: [[3, 118.5], [16, 117], [36, 116.5], [54, 119.5], [70, 124.5], [72, 129.5], [52, 132.5], [28, 133.8], [3, 133]],
    lats: [[100, 102], [90, 110], [82, 119], [86, 127], [102, 128], [120, 122], [142, 117], [164, 111], [172, 104], [168, 97], [148, 96], [118, 99]],
    upperback: [[122, 131], [140, 134], [160, 135.5], [190, 136], [190, 112], [172, 113], [154, 118], [136, 122], [122, 126]],
    lowback: [[190, 88], [166, 89], [150, 95], [143, 103], [148, 111], [162, 115], [190, 115]],
    glutes: [[177, 79], [160, 74], [140, 74], [118, 78], [103, 85], [105, 93], [122, 98.5], [146, 100], [166, 98], [177, 92]],
    abductors: [[56, 88], [60, 96], [78, 101], [100, 102], [115, 98], [106, 89], [97, 80], [80, 75], [64, 79]],
    hipflexors: [[7, 85], [20, 93], [37, 98.5], [54, 98], [57, 88], [47, 78], [30, 72], [13, 76]]
  };
  const ARM = {
    delts: [[-52, -0.34], [-46, -0.05], [-18, 0.16], [30, 0.34], [75, 0.5], [105, 0.5], [150, 0.34], [194, 0.16], [222, -0.05], [228, -0.34]],
    biceps: [[-64, 0.42], [-42, 0.29], [0, 0.26], [40, 0.38], [56, 0.6], [42, 0.87], [10, 0.99], [-25, 0.98], [-58, 0.82], [-72, 0.6]],
    triceps: [[120, 0.42], [148, 0.25], [185, 0.18], [226, 0.24], [250, 0.45], [244, 0.76], [216, 0.94], [180, 0.99], [144, 0.92], [118, 0.68]]
  };
  const LEG = {
    quads: [[-8, 0.09], [25, 0.07], [60, 0.13], [90, 0.3], [93, 0.55], [80, 0.79], [52, 0.95], [25, 0.91], [0, 0.88], [-28, 0.97], [-60, 0.92], [-69, 0.7], [-52, 0.45], [-28, 0.22]],
    hamstrings: [[110, 0.25], [140, 0.19], [180, 0.16], [220, 0.19], [249, 0.27], [260, 0.5], [256, 0.74], [243, 0.89], [212, 0.93], [195, 0.84], [180, 0.79], [165, 0.84], [148, 0.93], [118, 0.89], [103, 0.74], [101, 0.5]],
    adductors: [[-42, 0.05], [-62, 0.3], [-78, 0.55], [-86, 0.79], [-107, 0.79], [-113, 0.5], [-114, 0.2], [-110, -0.03], [-80, -0.1], [-54, -0.05]]
  };
  const SHIN = {
    calves: [[95, 0.1], [128, -0.01], [165, 0.02], [180, 0.06], [195, 0.02], [232, -0.01], [265, 0.1], [272, 0.28], [258, 0.47], [227, 0.57], [201, 0.68], [187, 0.88], [173, 0.88], [159, 0.68], [133, 0.57], [102, 0.47], [88, 0.28]],
    shins: [[2, 0.1], [28, 0.05], [60, 0.11], [78, 0.3], [70, 0.55], [42, 0.79], [14, 0.88], [0, 0.72], [-5, 0.4]]
  };
  const SCALE = { trunk: [0.2, 1], arm: [0.07, 26.5], leg: [0.13, 39.5], shin: [0.085, 39] }; // chart units to centimetres

  const smooth = (P, sc) => { // rounded outline, in centimetres
    let p = P.map(q => [q[0] * sc[0], q[1] * sc[1]]);
    for (let k = 0; k < 2; k++) p = p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; });
    return p;
  };
  const inside = (P, x, y) => { // signed distance to an outline: positive inside
    let d = 1e9, s = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const ex = P[j][0] - P[i][0], ey = P[j][1] - P[i][1], wx = x - P[i][0], wy = y - P[i][1];
      const t = Math.min(1, Math.max(0, (wx * ex + wy * ey) / (ex * ex + ey * ey))), bx = wx - ex * t, by = wy - ey * t;
      d = Math.min(d, bx * bx + by * by);
      if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) s = !s;
    }
    return (s ? 1 : -1) * Math.sqrt(d);
  };

  // Where a vertex sits on each chart. Right-side points are mirrored to the left first.
  function charts(m) {
    const n = m.n, C = [];
    const onLimb = (f, p) => {
      const q = V.sub(p, f.o), t = V.dot(q, f.d) / f.L, a = V.dot(q, f.side), b = V.dot(q, f.front);
      return { t, r: Math.hypot(a, b), th: Math.atan2(a, b) / RAD };
    };
    for (let v = 0; v < n; v++) {
      const x = m.rest[v * 3], y = m.rest[v * 3 + 1], z = m.rest[v * 3 + 2], p = [Math.abs(x), y, z]; let arm = 0, leg = 0;
      for (let k = 0; k < 4; k++) { const b = m.wi[v * 4 + k], w = m.ww[v * 4 + k]; if ((b >= 7 && b <= 9) || (b >= 15 && b <= 17)) arm += w; if ((b >= 10 && b <= 13) || b >= 18) leg += w; }
      C.push({ part: m.part[v], left: x >= 0, x: p[0], y, z, arm, leg, th: Math.atan2(p[0], z + 1) / RAD, a: onLimb(F.arm, p), f: onLimb(F.fore, p), l: onLimb(F.leg, p), s: onLimb(F.shin, p) });
    }
    return C;
  }
  const wrap = (t, from) => t < from ? t + 360 : t;
  // Average each point with its neighbours a few times, so edges are smooth curves and not saw teeth
  const soften = (m, f, times) => { for (let p = 0; p < times; p++) { const g = f.slice(); for (let v = 0; v < m.n; v++) { const q = m.nb[v]; if (!q.length) continue; let s = 0; for (const u of q) s += f[u]; g[v] = f[v] * 0.4 + s / q.length * 0.6; } f = g; } return f; };
  let cache = null;
  function data() {
    if (cache) return cache;
    const m = Body.build(), C = charts(m), n = m.n, fields = {}, FAR = -4;
    for (const k in NAMES) fields[k] = new Float32Array(n).fill(-1);
    const set = (k, v, d) => { d = Math.max(-1, Math.min(1, d / 4)); if (d > fields[k][v]) fields[k][v] = d; };
    const O = {}; for (const [ch, defs, sc] of [['trunk', TRUNK, SCALE.trunk], ['arm', ARM, SCALE.arm], ['leg', LEG, SCALE.leg], ['shin', SHIN, SCALE.shin]]) O[ch] = Object.entries(defs).map(([k, P]) => [k, smooth(P, sc)]);
    for (let v = 0; v < n; v++) {
      const c = C[v]; if (c.part !== 0) continue;
      const onArm = c.arm > 0.35 || (c.a.t > -0.4 && c.a.r < 7.5 && c.x > 11.5);
      // trunk
      if (c.y > 70 && c.x < 24 && c.arm < 0.75) for (const [k, P] of O.trunk) {
        if (c.y < 86 && k !== 'glutes' && k !== 'hipflexors' && k !== 'abductors' && k !== 'abs') continue;
        set(k, v, Math.min(inside(P, c.th * 0.2, c.y), (0.75 - c.arm) * 8));
      }
      // neck and the slope of the shoulders
      const nr = Math.hypot(c.x, c.z + 1.8);
      if (c.y > 130) {
        set('neck', v, Math.min(8.4 - nr, c.y - 136.5 + (c.z > 0 ? -1.5 : 0)));
        const A = [1.5, 143, -5], D = [12, -8.8, 1], q = V.sub([c.x, c.y, c.z], A), t = Math.min(1, Math.max(0, V.dot(q, D) / V.dot(D, D)));
        set('traps', v, Math.min(5.2 - V.len(V.sub(q, V.mul(D, t))), 1.2 - c.z, c.x > 4 ? 9 : c.y - 134));
      }
      if (onArm && c.a.t < 1.06) for (const [k, P] of O.arm) set(k, v, Math.min(inside(P, wrap(c.a.th, -90) * 0.07, c.a.t * 26.5), 9 - c.a.r));
      if (c.arm > 0.6) set('forearms', v, Math.min((c.f.t - 0.03) * 23, (0.68 - c.f.t) * 23));
      if (c.y < 92 && c.x < 40 && c.l.t < 1.12) for (const [k, P] of O.leg) { const th = k === 'hamstrings' ? wrap(c.l.th, 0) : c.l.th; set(k, v, Math.min(inside(P, th * 0.13, c.l.t * 39.5), 11.5 - c.l.r)); }
      if (c.y < 52) for (const [k, P] of O.shin) set(k, v, inside(P, (k === 'calves' ? wrap(c.s.th, 0) : c.s.th) * 0.085, c.s.t * 39));
    }
    for (const k in fields) fields[k] = soften(m, fields[k], k === 'glutes' || k === 'abductors' ? 12 : 3); // the hip folds the most, so its edges need to be smoothest
    cache = { m, C, fields, zones: zoneFields(m, C) };
    return cache;
  }

  // ---------------------------------------------------------------- areas she can mark as sore
  // key: [name, comes in left and right, view]
  const ZONES = {
    neck: ['Neck', false, 'back'], shoulder: ['Shoulder', true, 'front'], chest: ['Chest', false, 'front'], upperback: ['Upper back', false, 'back'],
    lowback: ['Lower back', false, 'back'], belly: ['Belly', false, 'front'], arm: ['Upper arm or elbow', true, 'front'], wrist: ['Wrist or hand', true, 'front'],
    hip: ['Hip', true, 'front'], buttock: ['Buttock', true, 'back'], thighF: ['Front of thigh', true, 'front'], thighB: ['Back of thigh', true, 'back'],
    groin: ['Inner thigh', true, 'front'], knee: ['Knee', true, 'front'], calf: ['Calf or shin', true, 'back'], foot: ['Ankle or foot', true, 'front']
  };
  const zoneOf = c => {
    if (c.part === 1 || c.part === 2) return 'wrist';
    if (c.part > 2) return c.y < 149 ? 'neck' : null;
    if (c.arm > 0.45 || (c.a.t > 0 && c.a.r < 6.5 && c.x > 15)) return c.f.t > 0.3 ? 'wrist' : c.a.t > 0.42 ? 'arm' : 'shoulder';
    if (c.y < 14) return 'foot';
    if (c.y < 78 || (c.leg > 0.6 && c.y < 84)) {
      if (c.s.t > 0.15) return 'calf'; if (c.l.t > 0.84 || c.s.t > -0.02) return 'knee';
      const t = c.l.th; if (t > -48 && t < 98) return c.y > 77 ? 'hip' : 'thighF'; if (t <= -48 && t > -122) return 'groin'; return c.y > 75 ? 'buttock' : 'thighB';
    }
    if (c.y < 100) return c.th > 104 ? (c.y > 95.5 && c.th > 132 ? 'lowback' : 'buttock') : c.th > 24 ? 'hip' : 'belly';
    if (c.y > 136.5 && Math.hypot(c.x, c.z + 1.8) < 8.2) return 'neck';
    if (c.x > 13.2 && c.y > 122) return 'shoulder'; if (c.y > 132.5 && c.z < 1.5) return c.x < 5 ? 'neck' : 'shoulder';
    if (c.th > 92) return c.y > 114 ? 'upperback' : c.th > 104 ? 'lowback' : 'belly';
    return c.y > 115 ? 'chest' : 'belly';
  };
  function zoneFields(m, C) {
    const id = C.map(c => { const z = zoneOf(c); return z ? (ZONES[z][1] ? z + (c.left ? 'L' : 'R') : z) : null; }), out = {};
    for (const key of new Set(id)) {
      if (key) out[key] = soften(m, Float32Array.from(id, q => q === key ? 1 : 0), 9).map(x => x * 2 - 1);
    }
    return { id, fields: out };
  }

  // ---------------------------------------------------------------- colouring
  let MASK = null;
  // Light up muscles for an exercise: { work:[…], assist:[…], stretch:[…], one:{ calves:'R' } }; right swaps the sides
  const join = (a, b) => Math.max(a, b) + 1.3 * Math.max(0, a + 1) * Math.max(0, b + 1); // two neighbours grow into one patch (fields stop at -1, a centimetre outside)
  function paint(sets, right) {
    const { fields, m, C } = data(), n = m.n, one = sets.one || {}; MASK = MASK || new Float32Array(n * 4); MASK.fill(-1);
    [['work', 0], ['assist', 1], ['stretch', 2]].forEach(([k, ch]) => { const both = ['glutes', 'abductors'].every(x => (sets[k] || []).includes(x)); for (const name of sets[k] || []) { const f = both && name === 'glutes' ? (cache.hips = cache.hips || fields.glutes.map((x, v) => join(x, fields.abductors[v]))) : fields[name], only = one[name] ? (one[name] === 'L') !== !!right : null; if (f) for (let v = 0; v < n; v++) { const c = C[v], d = only === null ? f[v] : Math.min(f[v], (c.left === only ? c.x : -c.x) / 4); if (d > MASK[v * 4 + ch]) MASK[v * 4 + ch] = d; } } });
    return MASK;
  }
  // Mark sore areas: { lowback:2, kneeL:1 } with 1 a little, 2 quite, 3 painful
  function paintSore(levels) {
    const { zones, m } = data(), n = m.n; MASK = MASK || new Float32Array(n * 4); MASK.fill(-1);
    for (let v = 0; v < n; v++) MASK[v * 4 + 2] = 1;
    for (const k in levels) { const f = zones.fields[k], l = levels[k]; if (!f || !l) continue; for (let v = 0; v < n; v++) if (f[v] > MASK[v * 4 + 3]) { MASK[v * 4 + 3] = f[v]; MASK[v * 4 + 2] = l; } }
    return MASK;
  }
  // T-shirt and leggings: signed distance to each hem, in centimetres.
  function clothes() {
    const m = Body.build(), C = charts(m), out = new Float32Array(m.n * 2);
    C.forEach((c, v) => {
      let top = -4, leg = -4;
      if (c.part === 0) {
        const arm = c.arm > 0.5 || (c.x > 17 && c.a.r < 7);
        if (arm) top = (0.5 - c.a.t) * 26.5;
        else { top = c.y - 92.5 + 0.6 * Math.cos(c.th * RAD * 2); if (c.y > 122) top = Math.min(top, Math.hypot(c.x, (c.z - 0.4) * 0.86) - 7.4); }
        if (!arm && c.y < 110) leg = c.y - 14.5;
      }
      out[v * 2] = Math.max(-4, Math.min(4, top)); out[v * 2 + 1] = Math.max(-4, Math.min(4, leg));
    });
    return out;
  }

  Y.Muscles = { NAMES, ZONES, data, paint, paintSore, clothes };
})();
