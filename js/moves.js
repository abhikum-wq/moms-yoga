/* moves.js: the key positions of every exercise, as pose descriptions (see pose.js for the words used).
   Each exercise is written for the LEFT side; one-sided ones are mirrored for the right.
     frames  the key positions, in order            mat    'z' (along her), 'x' (across) or 'none'
     props   wall, cushion, block                   held   strap, towel or dumbbells
     view    camera [turn, height]                  bad    a common mistake, shown as "not like this" */
(function () {
  'use strict';
  const Y = globalThis.Y, { F, at } = Y.Body;
  const m = (a, b) => { const o = { ...a, ...b }; return o; };

  // ---- building blocks
  const TOP = { toe: [0, -0.2, -1], up: [0, -1, 0.2] };                        // tops of the feet on the mat
  const palms = (x, z, o) => m({ w: [x, 3, z], f: [0.05, 0, 1], p: [0, -1, 0], el: [0.3, 0.05, -1] }, o); // hands flat on the mat
  const thigh = (t, o) => m({ on: 'leg', w: at(F.leg, t, 8.4, 0.5), f: [-0.12, -0.12, 1], p: [0, -1, -0.1], el: [0.7, -0.5, -0.7] }, o); // hands on thighs
  const hang = m({}, { d: [0.17, -1, 0.05], e: 0.985 });
  const HANG_R = { d: [-0.17, -1, 0.05], e: 0.985 };
  const waist = { on: 'pelvis', w: [19, 97, 4], fc: [-0.4, -0.8, 0.4], pc: [-1, 0, -0.3], elc: [1, 0.2, -0.6] };     // hands on the hips, wherever they go
  const onWall = (y, z, o) => m({ w: [16, y, z], f: [0, 1, 0.1], p: [0, 0, 1], el: [0.6, -1, -0.2] }, o);           // palms on a wall in front
  const reach = { d: [0.14, 1, 0.02], e: 0.985, pc: [-1, 0, 0] };
  const onHips = { w: [17.5, 99, 5], f: [-0.8, -0.35, 0.5], p: [-0.6, 0, -0.6], el: [1, 0, -0.5] };
  const heart = { d: [-0.5, -0.5, 0.7], e: 0.575, fc: [0, 1, 0.2], pc: [-1, 0, 0], elc: [1, -0.7, -0.1] };         // palms together at the heart

  const stand = o => m({ hip: [0, 86.2, 0], legs: { foot: [8.5, 0, 5] }, arms: hang }, o);
  const quad = o => m({ hip: [0, 44.9, 0], rot: [83, 0, 0], neck: [-6, 0, 0], arms: palms(16.5, 44.5), legs: { w: [9.5, 4.6, -38.8], kn: [0, -1, 0.95], ...TOP } }, o); // all fours
  const back = o => m({ hip: [0, 11.4, 0], rot: [-90, 0, 0], neck: [5, 0, 0], arms: { w: [25, 3.2, 1], f: [0.12, 0, 1], p: [0, -1, 0], el: [1, 0.2, -0.2] }, legs: { foot: [9, 35, 2] } }, o); // on her back, knees bent
  const front = o => m({ hip: [0, 10.8, 0], rot: [90, 0, 0], arms: { d: [0.24, -1, 0.1], e: 0.98, pc: [0, 0, 1] }, legs: { w: [9, 5, -78.2], kn: [0, -1, 0], ...TOP } }, o); // face down
  const cactus = { d: [0.755, 0.656, -0.02], e: 0.71, elc: [0.66, -0.75, 0], fc: [0, 1, 0], pc: [0, 0, 1] };

  Y.Moves = {
    // ============================================================ breath, warm-up and relief
    breath: {
      mat: 'none', view: [24, 7],
      frames: [stand({ armL: { on: 'spine', w: [9, 104, 11.5], fc: [-1, 0.1, 0.12], pc: [0, 0, -1], elc: [1, -0.6, -0.4] }, armR: { on: 'chest', w: [-7, 119, 12.5], fc: [1, 0.35, 0.1], pc: [0, 0, -1], elc: [-1, -0.7, -0.2] } })]
    },
    neckstretch: {
      mat: 'none', view: [-16, 6], sides: true,
      frames: [stand({}), stand({ neck: [2, 0, -32] }), stand({ neck: [18, 30, -18] })],
      bad: stand({ neck: [2, 0, -30], spine: [2, 6, -16, 0], arms: m({}, { ...hang, sh: 12 }) })
    },
    catcow: {
      view: [68, 8],
      frames: [quad(), quad({ rot: [98, 0, 0], spine: [-22, -10, 0, 0], neck: [-26, 0, 0], hip: [0, 44.9, 0.5] }), quad({ rot: [66, 0, 0], spine: [32, 26, 0, 0], neck: [24, 0, 0], hip: [0, 45.2, 2] })],
      bad: quad({ rot: [98, 0, 0], spine: [-22, -8, 0, 0], neck: [-54, 0, 0], hip: [0, 44.6, -4], arms: palms(17, 40, { el: [0.9, 0, -0.5], sh: 10 }) })
    },
    pelvictilt: {
      view: [68, 9],
      frames: [back({ hip: [0, 12.2, 0], rot: [-82, 0, 0], spine: [-10, 2, 0, 0] }), back({ hip: [0, 13.6, 0], rot: [-104, 0, 0], spine: [16, -2, 0, 0] })]
    },
    kneeschest: {
      view: [62, 10],
      frames: [back(), back({ hip: [0, 13.4, 0], rot: [-104, 0, 0], spine: [14, 2, 0, 0], neck: [3, 0, 0], legs: { d: [0.12, -0.52, 0.85], e: 0.345, knc: [0.14, 1, 0.6], flex: -10 }, arms: { on: 'shin', w: at(F.shin, 0.24, 6.2, 4.6), fc: [-0.86, -0.3, 0.2], pc: [-0.35, -0.1, -1], elc: [1, -0.3, 0.1] } })],
      bad: back({ hip: [0, 12.4, 0], rot: [-84, 0, 0], spine: [14, 24, 0, 0], neck: [36, 0, 0], legs: { d: [0.12, -0.52, 0.85], e: 0.345, knc: [0.14, 1, 0.6], flex: -10 }, arms: { on: 'shin', w: at(F.shin, 0.2, 7, 1.5), fc: [-0.8, 0, 0.3], pc: [0, -1, -0.4], elc: [1, -0.2, -0.5] } })
    },
    wipers: {
      view: [24, 22], sides: false,
      frames: [back({ legs: { foot: [15, 34, 6] }, arms: { d: [1, 0.02, -0.02], e: 0.98, p: [0, 1, 0] } }),
        back({ hip: [0, 14.8, 0], rot: [-90, 0, 0, 24], spine: [0, 0, 0, -24], arms: { d: [1, 0.02, -0.02], e: 0.98, p: [0, 1, 0] }, legL: { w: [15, 9, 34], toe: [0.75, 0, 0.7], up: [0.6, 0.7, -0.4], kn: [0.9, 0.42, 0] }, legR: { w: [-15, 9.4, 34], toe: [0.7, -0.05, 0.7], up: [0.4, 0.9, -0.2], kn: [0.8, 0.8, 0] } }),
        back({ hip: [0, 14.8, 0], rot: [-90, 0, 0, -24], spine: [0, 0, 0, 24], arms: { d: [1, 0.02, -0.02], e: 0.98, p: [0, 1, 0] }, legR: { w: [-15, 9, 34], toe: [-0.75, 0, 0.7], up: [-0.6, 0.7, -0.4], kn: [-0.9, 0.42, 0] }, legL: { w: [15, 9.4, 34], toe: [-0.7, -0.05, 0.7], up: [-0.4, 0.9, -0.2], kn: [-0.8, 0.8, 0] } })]
    },
    wrists: {
      mat: 'none', view: [40, 8],
      frames: [stand({ arms: heart }), stand({ arms: { d: [-0.42, -0.7, 0.56], e: 0.66, fc: [0, 1, 0.16], pc: [-1, 0, 0], elc: [1, 0, -0.1] } }), stand({ arms: { d: [-0.5, -0.36, 0.76], e: 0.58, fc: [0, -1, 0.25], pc: [1, 0, 0], elc: [1, 0.05, -0.2] } })]
    },
    rest: {
      view: [58, 20], props: { cushion: [0, 6, 33, 26, 6, 10] },
      frames: [back({ neck: [3, 0, 0], legs: { w: [15, 8.2, 74], kn: [0, 1, 0], toe: [0.45, 0.85, 0.35], up: [0.2, 0.35, -1] }, arms: { w: [36, 3.4, -4], f: [0.3, 0.05, 1], p: [0.1, 1, 0], el: [1, 0.5, 0] } })]
    },

    // ============================================================ standing warm-ups that get the whole body moving
    armsweeps: {
      mat: 'none', view: [28, 8],
      frames: [stand({ arms: { d: [-0.1, 0.02, 1], e: 0.97, pc: [-1, 0, 0] } }), stand({ spine: [-3, -9, 0, 0], neck: [-3, 0, 0], arms: { d: [1, 0.12, -0.22], e: 0.98, pc: [0, 0.1, 1] } })],
      bad: stand({ rot: [-8, 0, 0], spine: [-18, -8, 0, 0], neck: [-22, 0, 0], arms: { d: [1, 0.35, -0.2], e: 0.96, pc: [0, 0.1, 1], sh: 18 } })
    },
    torsoturn: {
      mat: 'none', view: [18, 10],
      frames: [stand({ legs: { foot: [13, 0, 8] }, arms: { d: [1, 0, 0.05], e: 0.975, pc: [0, -1, 0] } }), stand({ rot: [0, 12, 0], spine: [0, -2, 0, 46], neck: [0, 12, 0], legs: { foot: [13, 0, 8] }, arms: { d: [1, 0, 0.05], e: 0.975, pc: [0, -1, 0] } }), stand({ rot: [0, -12, 0], spine: [0, -2, 0, -46], neck: [0, -12, 0], legs: { foot: [13, 0, 8] }, arms: { d: [1, 0, 0.05], e: 0.975, pc: [0, -1, 0] } })]
    },
    halfsun: {
      view: [68, 8],
      frames: [stand({}), stand({ spine: [-3, -4, 0, 0], neck: [-3, 0, 0], arms: reach }), { hip: [0, 83, -23], rot: [80, 0, 0], spine: [-3, -6, 0, 0], neck: [-8, 0, 0], legs: { foot: [9, 0, 4] }, arms: { dw: [0.04, -1, -0.12], e: 0.93, el: [0.8, 0, -0.6], p: [0, 0, -1] } }],
      bad: { hip: [0, 84, -14], rot: [58, 0, 0], spine: [34, 36, 0, 0], neck: [26, 0, 0], legs: { foot: [9, 0, 4] }, arms: { dw: [0.04, -1, 0.1], e: 0.96, p: [0, 0, -1] } }
    },
    squatreach: {
      mat: 'none', view: [52, 8],
      frames: [stand({ legs: { foot: [12, 0, 14] } }), { hip: [0, 57, -25], rot: [40, 0, 0], spine: [-4, -6, 0, 0], neck: [-16, 0, 0], legs: { foot: [12, 0, 14] }, arms: { dw: [0.05, -0.75, 0.7], e: 0.96, p: [-1, 0, 0] } }, stand({ legs: { foot: [12, 0, 14] }, spine: [-3, -4, 0, 0], arms: reach })]
    },
    kneedrive: {
      mat: 'none', view: [48, 8],
      frames: [stand({ arms: reach }), ...[1, -1].map(x => { const p = stand({ hip: [-3, 86.4, 0], legR: { foot: [-7, 0, -3] }, legL: { w: [8.5, 47, 30], kn: [0.05, 0.5, 1], toe: [0, -0.25, 1], up: [0, 1, 0.25] }, arms: { d: [0.3, -0.5, 0.5], e: 0.66, elc: [0.7, -0.4, -1], pc: [-1, 0, 0] } }); return x > 0 ? p : Y.Pose.flip(stand({ ...p, armL: p.arms, armR: { d: [-0.3, -0.5, 0.5], e: 0.66, elc: [-0.7, -0.4, -1], pc: [1, 0, 0] } })); })]
    },
    puppy: {
      view: [70, 9],
      frames: [quad({ arms: palms(16.5, 50) }), quad({ hip: [0, 45, -3], rot: [110, 0, 0], spine: [-8, -12, 0, 0], neck: [2, 0, 0], arms: palms(17, 84, { el: [0.9, 0.3, -0.2] }) })]
    },

    // ============================================================ stronger moves with no equipment
    squat: {
      mat: 'none', view: [58, 8],
      frames: [stand({ legs: { foot: [12, 0, 14] }, arms: heart }), { hip: [0, 57, -25], rot: [40, 0, 0], spine: [-4, -6, 0, 0], neck: [-16, 0, 0], legs: { foot: [12, 0, 14] }, arms: heart }],
      bad: { hip: [0, 60, -8], rot: [30, 0, 0], spine: [18, 26, 0, 0], neck: [10, 0, 0], legs: { foot: [12, 0, 10], lift: 20, kn: [-0.3, 0, 1] }, arms: heart }
    },
    lunge: {
      mat: 'none', view: [66, 8], sides: true,
      frames: [stand({ legs: { foot: [9, 0, 2] }, arms: waist }), { hip: [0, 60, -22], rot: [8, 0, 0], legL: { foot: [9, 0, 0] }, legR: { foot: [-9, -70, 0], lift: 48, kn: [0, -1, 0.6] }, arms: waist }],
      bad: { hip: [2, 60, -14], rot: [30, 0, 0], spine: [8, 18, 0, 0], neck: [6, 0, 0], legL: { foot: [9, 0, 0], lift: 12, kn: [-0.6, 0, 1] }, legR: { foot: [-9, -66, 0], lift: 48, kn: [0, -1, 0.6] }, arms: waist }
    },
    hinge: {
      mat: 'none', view: [78, 8],
      frames: [stand({ arms: heart }), { hip: [0, 83.5, -21], rot: [66, 0, 0], spine: [-3, -5, 0, 0], neck: [-12, 0, 0], legs: { foot: [9, 0, 4] }, arms: heart }],
      bad: { hip: [0, 85, -10], rot: [44, 0, 0], spine: [32, 36, 0, 0], neck: [20, 0, 0], legs: { foot: [9, 0, 4] }, arms: heart }
    },
    kneepush: {
      view: [66, 7],
      frames: [{ hip: [0, 28.5, 5.5], rot: [56, 0, 0], neck: [2, 0, 0], legs: { w: [9, 7, -66.6], kn: [0, -1, 0.1], toe: [0, 0.1, -1], up: [0, -1, -0.1] }, arms: palms(19, 47) }, { hip: [0, 18.5, 10], rot: [72, 0, 0], neck: [-2, 0, 0], legs: { w: [9, 7, -66.6], kn: [0, -1, 0.1], toe: [0, 0.1, -1], up: [0, -1, -0.1] }, arms: palms(19, 47, { el: [0.8, 0.3, -1] }) }],
      bad: { hip: [0, 21, 8], rot: [70, 0, 0], spine: [-22, -8, 0, 0], neck: [-24, 0, 0], legs: { w: [9, 7, -66.6], kn: [0, -1, 0.1], toe: [0, 0.1, -1], up: [0, -1, -0.1] }, arms: palms(19, 47, { el: [1, 0.3, 0], sh: 14 }) }
    },

    // ============================================================ with dumbbells
    dbsquat: {
      mat: 'none', view: [52, 8], held: { type: 'dumbbells' },
      frames: [stand({ legs: { foot: [11, 0, 12] }, arms: { dw: [0.2, -1, 0.04], e: 0.98, p: [-1, 0, 0] } }), { hip: [0, 59, -24], rot: [38, 0, 0], spine: [-4, -6, 0, 0], neck: [-14, 0, 0], legs: { foot: [11, 0, 12] }, arms: { dw: [0.36, -1, -0.12], e: 0.97, p: [-1, 0, 0] } }],
      bad: { hip: [0, 62, -6], rot: [34, 0, 0], spine: [22, 28, 0, 0], neck: [8, 0, 0], legs: { foot: [11, 0, 8], lift: 18, kn: [-0.3, 0, 1] }, arms: { dw: [0.3, -1, 0.1], e: 0.97, p: [-1, 0, 0] } }
    },
    dbdead: {
      mat: 'none', view: [72, 8], held: { type: 'dumbbells' },
      frames: [stand({ arms: { dw: [0.02, -1, 0.26], e: 0.98, p: [0, 0, -1] } }), { hip: [0, 83.5, -21], rot: [66, 0, 0], spine: [-3, -5, 0, 0], neck: [-12, 0, 0], legs: { foot: [9, 0, 4] }, arms: { dw: [0, -1, 0.02], e: 0.98, p: [0, 0, -1] } }],
      bad: { hip: [0, 85, -8], rot: [44, 0, 0], spine: [34, 38, 0, 0], neck: [20, 0, 0], legs: { foot: [9, 0, 4] }, arms: { dw: [0, -1, 0.12], e: 0.98, p: [0, 0, -1] } }
    },
    dbrow: {
      mat: 'none', view: [62, 9], held: { type: 'dumbbells' },
      frames: [stand({ arms: { dw: [0.12, -1, 0.06], e: 0.98, p: [-1, 0, 0] } }), { hip: [0, 82, -20], rot: [58, 0, 0], spine: [-3, -5, 0, 0], neck: [-14, 0, 0], legs: { foot: [9, 0, 4] }, arms: { dw: [0.06, -1, 0.04], e: 0.97, p: [-1, 0, 0] } }, { hip: [0, 82, -20], rot: [58, 0, 0], spine: [-3, -7, 0, 0], neck: [-14, 0, 0], legs: { foot: [9, 0, 4] }, arms: { d: [0.24, -0.72, 0.52], e: 0.46, elc: [0.4, -0.35, -1], f: [0, -1, 0.1], p: [-1, 0, 0] } }],
      bad: { hip: [0, 82, -12], rot: [42, 0, 0], spine: [28, 34, 0, 10], neck: [16, 0, 0], legs: { foot: [9, 0, 4] }, arms: { d: [0.6, -0.4, 0.5], e: 0.5, elc: [1, 0.2, -0.6], f: [0, -1, 0.1], p: [-1, 0, 0], sh: 18 } }
    },
    dbpress: {
      mat: 'none', view: [26, 7], held: { type: 'dumbbells' },
      frames: [stand({ arms: { d: [0.62, 0.32, 0.2], e: 0.5, elc: [0.5, -1, 0.25], fc: [0, 1, 0], pc: [0, 0, 1] } }), stand({ arms: { d: [0.16, 1, 0.06], e: 0.97, fc: [0, 1, 0], pc: [0, 0, 1] } })],
      bad: stand({ rot: [-10, 0, 0], spine: [-24, -10, 0, 0], neck: [-4, 0, 0], arms: { d: [0.3, 1, 0.3], e: 0.93, fc: [0, 1, 0], pc: [0, 0, 1], sh: 16 } })
    },
    dbraise: {
      mat: 'none', view: [22, 7], held: { type: 'dumbbells' },
      frames: [stand({ arms: { d: [0.2, -1, 0.08], e: 0.97, pc: [-1, 0, 0] } }), stand({ arms: { d: [1, -0.06, 0.22], e: 0.96, elc: [0.2, -0.4, -1], pc: [0, -1, 0] } })],
      bad: stand({ spine: [-10, -4, 0, 0], neck: [10, 0, 0], arms: { d: [1, 0.3, 0.1], e: 0.92, pc: [0, -1, 0], sh: 22 } })
    },
    dbkick: {
      mat: 'none', view: [66, 9], held: { type: 'dumbbells' },
      frames: [stand({ arms: { dw: [0.12, -1, 0.06], e: 0.98, p: [-1, 0, 0] } }), { hip: [0, 83, -18], rot: [50, 0, 0], spine: [-3, -5, 0, 0], neck: [-12, 0, 0], legs: { foot: [9, 0, 4] }, arms: { d: [0.14, -0.7, 0.62], e: 0.7, elc: [0.12, -0.6, -1], pc: [-1, 0, 0] } }, { hip: [0, 83, -18], rot: [50, 0, 0], spine: [-3, -5, 0, 0], neck: [-12, 0, 0], legs: { foot: [9, 0, 4] }, arms: { d: [0.16, -1, -0.12], e: 0.975, elc: [0.12, -0.6, -1], pc: [-1, 0, 0] } }],
      bad: { hip: [0, 83, -10], rot: [30, 0, 0], spine: [26, 30, 0, 0], neck: [16, 0, 0], legs: { foot: [9, 0, 4] }, arms: { d: [0.3, -0.9, 0.5], e: 0.85, elc: [0.8, -0.2, -0.8], pc: [-1, 0, 0], sh: 14 } }
    },
    dbchest: {
      view: [58, 14], held: { type: 'dumbbells' },
      frames: [back({ arms: { w: [38, 31, -33], f: [0, 1, 0], p: [0, 0, 1], el: [0.6, -1, 0.2] } }), back({ arms: { dw: [-0.03, 1, 0.1], e: 0.97, f: [0, 1, 0], p: [0, 0, 1], el: [1, 0, 0.4] } })]
    },

    // ============================================================ stretches
    child: {
      view: [64, 12],
      frames: [quad({ legs: { w: [12, 4.6, -38.8], kn: [0.15, -1, 0.95], ...TOP } }), { hip: [0, 18.4, -36.5], rot: [88, 0, 0], spine: [10, 3, 0, 0], neck: [-6, 0, 0], legs: { w: [11, 5, -40], kn: [0.34, 0.6, 1], ...TOP }, arms: palms(19, 52, { el: [0.7, 0.6, -0.3] }) }]
    },
    sphinx: {
      view: [84, 12],
      frames: [front({ arms: { w: [17, 3, 66], f: [-0.2, 0, 1], p: [0, -1, 0], el: [1, 0.45, -0.2] }, neck: [2, 0, 0] }), { hip: [0, 10.6, 0], rot: [84, 0, 0], spine: [-24, -26, 0, 0], neck: [-2, 0, 0], legs: { w: [9, 5, -78.2], kn: [0, -1, 0], ...TOP }, arms: { w: [15.5, 3, 57.5], f: [0, 0, 1], p: [0, -1, 0], el: [0.12, -1, -0.5] } }],
      bad: { hip: [0, 13, 0], rot: [78, 0, 0], spine: [-34, -24, 0, 0], neck: [-46, 0, 0], legs: { w: [9, 5, -78.2], kn: [0, -1, 0], ...TOP }, arms: palms(17, 42, { sh: 14 }) }
    },
    thread: {
      view: [72, 10], sides: true,
      frames: [quad(), quad({ hip: [1, 45, -5], rot: [106, 0, 0], spine: [18, 16, 0, -58], neck: [4, -8, 14], armR: palms(-20, 50, { el: [-0.9, 0.5, -0.4] }), armL: { w: [-31, 5.4, 25], f: [-1, -0.05, 0.05], p: [0, 1, 0], el: [0.3, 0.3, -1] } })]
    },
    suptwist: {
      view: [22, 24], sides: true, props: { cushion: [-26, 5, 26, 10, 4.4, 14] },
      frames: [back({ arms: { d: [1, 0.02, -0.02], e: 0.98, p: [0, 1, 0] } }), back({ hip: [3, 16.6, 0], rot: [-90, 0, 0, -66], spine: [2, 0, 0, 62], neck: [4, 36, 0], arms: { d: [1, 0.03, -0.03], e: 0.98, p: [0, 1, 0] }, legL: { w: [-20, 14, 50], toe: [-0.75, -0.1, 0.7], up: [-0.6, 0.3, -0.6], kn: [-1, 0.05, -0.2] }, legR: { w: [-15, 6.4, 46], toe: [-0.75, -0.05, 0.7], up: [-0.6, 0.3, -0.6], kn: [-1, 0.28, -0.2] } })]
    },
    hamstrap: {
      view: [66, 9], sides: true, held: { type: 'strap', foot: 'L' },
      frames: [back({ legL: { d: [0.05, -0.42, 0.9], e: 0.82, knc: [0.05, 1, 0.4], flex: 20 }, arms: { d: [-0.05, -0.32, 0.95], e: 0.78, elc: [1, -0.7, -0.2], fc: [-0.1, -0.1, 1], pc: [-0.6, -0.6, 0] } }), back({ legL: { d: [0.04, 0.02, 1], e: 0.975, knc: [0.05, 1, 0.1], flex: 25 }, arms: { d: [-0.05, -0.36, 0.95], e: 0.84, elc: [1, -0.7, -0.2], fc: [-0.1, -0.1, 1], pc: [-0.6, -0.6, 0] } })],
      bad: back({ rot: [-76, 0, 0], spine: [16, 26, 0, 0], neck: [26, 0, 0], legL: { d: [0.04, 0.2, 1], e: 0.9, knc: [0.05, 1, 0.1], flex: 25 }, arms: { d: [-0.05, -0.2, 0.95], e: 0.92, elc: [1, -0.7, -0.2], fc: [-0.1, 0.1, 1], pc: [-0.6, -0.6, 0], sh: 14 } })
    },
    fig4: {
      view: [48, 14], sides: true,
      frames: [back({ legL: { w: [-7, 41, 18], kn: [1, 0.3, 0.1], toe: [-0.9, 0.35, 0.2], up: [0, 0.4, 1] } }), back({ hip: [0, 12, 0], rot: [-87, 0, 0], spine: [2, 0, 0, 0], legR: { d: [-0.05, -0.413, 0.91], e: 0.576, knc: [0, 1, 0.5], flex: 0 }, legL: { w: [-9.8, 33, -20.5], kn: [1, 0.1, 0.4], toe: [-0.9, 0.3, -0.1], up: [-0.1, 0.3, -0.9] }, armL: { on: 'legR', w: at(F.leg, 0.6, -8.8, -4).map((v, i) => i ? v : -v), f: [-0.9, 0.1, 0.1], p: [0, 0.2, -1], el: [1, 0.1, 0.4] }, armR: { on: 'legR', w: at(F.leg, 0.56, -8.8, 5).map((v, i) => i ? v : -v), f: [0.9, 0.1, 0.1], p: [0, 0.2, -1], el: [-1, 0.1, 0.4] } })]
    },
    butterfly: {
      view: [24, 12], props: { cushion: [0, 3.8, -4, 19, 3.4, 14] },
      frames: [{ hip: [0, 18, 0], rot: [-4, 0, 0], spine: [4, 4, 0, 0], legs: { w: [5.2, 6.4, 36], kn: [1, 0.55, 0.2], toe: [0.1, 0.05, 1], up: [1, 0.45, 0] }, arms: { on: 'leg', w: at(F.leg, 0.78, 8, 0), f: [0.5, -0.3, 0.8], p: [0, -1, -0.2], el: [0.8, -0.4, -0.7] } }, { hip: [0, 18, 0], rot: [28, 0, 0], spine: [2, 4, 0, 0], neck: [2, 0, 0], legs: { w: [5.2, 6.4, 36], kn: [1, 0.12, 0.2], toe: [0.1, 0.05, 1], up: [1, 0.35, 0] }, arms: { w: [9.5, 12, 31], f: [-0.7, -0.4, 0.6], p: [0, -1, 0.1], el: [1, 0.1, -0.4] } }],
      bad: { hip: [0, 17.4, 0], rot: [-10, 0, 0], spine: [34, 46, 0, 0], neck: [24, 0, 0], legs: { w: [5.2, 6.4, 34], kn: [1, 0.7, 0.2], toe: [0.1, 0.05, 1], up: [1, 0.45, 0] }, arms: { w: [9, 10.5, 32], f: [-0.7, -0.4, 0.6], p: [0, -1, 0.1], el: [1, 0.1, -0.4] } }
    },
    recbutterfly: {
      view: [34, 22], props: { cushion: [[30, 6, 24, 9, 5.4, 11], [-30, 6, 24, 9, 5.4, 11]] },
      frames: [back(), back({ legs: { w: [5, 6, 38], kn: [1, 0.45, 0], toe: [0.05, 0.1, 1], up: [1, 0.4, 0] }, arms: { on: 'pelvis', w: [9, 98, 12.5], fc: [-0.9, -0.35, 0], pc: [0, 0, -1], elc: [1, -0.2, -0.3] } })]
    },
    lowlunge: {
      view: [-58, 8], sides: true, props: { cushion: [-9, 1.9, -23, 10, 1.5, 9] },
      frames: [{ hip: [0, 44, -12], rot: [2, 0, 0], legL: { foot: [9, 38, 0] }, legR: { w: [-9, 5.6, -61.3], kn: [0, -1, 0.5], ...TOP }, armL: thigh(0.6), armR: { on: 'legL', w: at(F.leg, 0.56, 8.6, -5), f: [0.4, -0.1, 1], p: [0, -1, 0], el: [-0.8, -0.4, -0.6] } }, { hip: [0, 38.4, 0], rot: [-2, 0, 0], spine: [-4, -4, 0, 0], legL: { foot: [9, 38, 0] }, legR: { w: [-9, 5.6, -61.3], kn: [0, -1, 0.5], ...TOP }, armL: thigh(0.6), armR: { on: 'legL', w: at(F.leg, 0.56, 8.6, -5), f: [0.4, -0.1, 1], p: [0, -1, 0], el: [-0.8, -0.4, -0.6] } }],
      bad: { hip: [0, 38.4, 0], rot: [36, 0, 0], spine: [-36, -6, 0, 0], neck: [-8, 0, 0], legL: { foot: [9, 24, 0], lift: 14 }, legR: { w: [-9, 5.6, -61.3], kn: [0, -1, 0.5], ...TOP }, armL: thigh(0.7), armR: { on: 'legL', w: at(F.leg, 0.66, 8.6, -5), f: [0.4, -0.1, 1], p: [0, -1, 0], el: [-0.8, -0.4, -0.6] } }
    },
    quadstretch: {
      props: { wall: [-45, 0, 90] }, mat: 'none', view: [58, 7], sides: true,
      frames: [stand({ hip: [-1, 86.2, 0], legs: { foot: [8, 0, 3] }, armR: { w: [-41.5, 120, 6], f: [0, 1, 0.3], p: [-1, 0, 0], el: [-0.5, -1, -0.2] }, armL: hang }), stand({ hip: [-3, 86.2, 0], legR: { foot: [-8, 0, -3] }, legL: { w: [7.5, 72, -27.5], kn: [0.02, -1, 0.2], toe: [0, 1, -0.35], up: [0, -0.35, -1] }, armR: { w: [-41.5, 120, 6], f: [0, 1, 0.3], p: [-1, 0, 0], el: [-0.5, -1, -0.2] }, armL: { w: [11, 86, -27], f: [-0.2, -1, -0.15], p: [0, 0.1, 1], el: [0.7, 0, -1] } })],
      bad: stand({ hip: [-3, 86, 0], rot: [16, 0, -4], spine: [-22, -8, 0, 0], legR: { foot: [-8, 0, -3] }, legL: { w: [20, 74, -28], kn: [0.8, -1, 0.2], toe: [0, 1, -0.35], up: [0, -0.35, -1] }, armR: { w: [-41.5, 120, 6], f: [0, 1, 0.3], p: [-1, 0, 0], el: [-0.5, -1, -0.2] }, armL: { w: [22, 88, -26], f: [-0.2, -1, -0.15], p: [0, 0.1, 1], el: [0.7, 0, -1] } })
    },
    calfwall: {
      props: { wall: [0, 54] }, view: [106, 7], sides: true,
      frames: [stand({ hip: [0, 85.4, 2], rot: [4, 0, 0], legL: { foot: [8, 12, 0] }, legR: { foot: [-8, -14, 0] }, arms: { w: [17, 122, 50.5], f: [0, 1, 0.1], p: [0, 0, 1], el: [0.7, -0.8, -0.2] } }), { hip: [0, 77.6, 7], rot: [14, 0, 0], legL: { foot: [8, 20, 0] }, legR: { foot: [-8, -30, 0] }, arms: { w: [17, 122, 50.5], f: [0, 1, 0.1], p: [0, 0, 1], el: [0.7, -0.8, -0.2] } }],
      bad: { hip: [0, 77.6, 7], rot: [16, 0, 0], legL: { foot: [8, 20, 0] }, legR: { foot: [-10, -30, -48], lift: 24 }, arms: { w: [17, 122, 50.5], f: [0, 1, 0.1], p: [0, 0, 1], el: [0.7, -0.8, -0.2] } }
    },
    halfdog: {
      props: { wall: [0, 57.5] }, mat: 'none', view: [88, 8],
      frames: [stand({ hip: [0, 86, 27], rot: [4, 0, 0], legs: { foot: [9, 25, 0] }, arms: onWall(98, 54) }), { hip: [0, 82, -41], rot: [84, 0, 0], spine: [-2, -4, 0, 0], neck: [0, 0, 0], legs: { foot: [9, -33, 0] }, arms: onWall(98, 54) }],
      bad: { hip: [0, 79, -24], rot: [62, 0, 0], spine: [38, 34, 0, 0], neck: [20, 0, 0], legs: { foot: [9, -20, 0] }, arms: onWall(98, 54, { el: [0.8, -0.6, 0] }) }
    },
    downdog: {
      view: [66, 7],
      frames: [quad({ hip: [0, 44.9, 6], arms: palms(17, 50.5), legs: { foot: [9.5, -43, 0], lift: 74, kn: [0, -1, 0.95] } }), { hip: [0, 77, -8], rot: [136, 0, 0], spine: [-2, -4, 0, 0], neck: [4, 0, 0], legs: { foot: [9.5, -43, 0], lift: 14, kn: [0.05, -0.2, 1] }, arms: palms(17, 50.5, { el: [0.9, -0.4, 0] }) }],
      bad: { hip: [0, 70, -10], rot: [112, 0, 0], spine: [36, 36, 0, 0], neck: [-10, 0, 0], legs: { foot: [9.5, -43, 0], lift: 8, kn: [0.05, -0.2, 1] }, arms: palms(17, 46, { el: [1, -0.2, 0], sh: 16 }) }
    },
    legswall: {
      view: [108, 10], props: { wall: [0, 17] }, zoom: 1.02,
      frames: [back({ hip: [0, 11.4, -6], legs: { w: [9, 47, 8.5], kn: [0.1, 0.5, -1], toe: [0, 1, 0.05], up: [0, 0.05, -1] }, arms: { w: [34, 3.4, -10], f: [0.3, 0.05, 1], p: [0, 1, 0], el: [1, -0.2, 0] } }), back({ hip: [0, 11.4, -4], legs: { w: [9, 88, 9], kn: [0, 0.1, -1], toe: [0.05, 0.75, -0.65], up: [0, -0.65, -0.75] }, arms: { w: [34, 3.4, -8], f: [0.3, 0.05, 1], p: [0, 1, 0], el: [1, -0.2, 0] } })]
    },
    sidebend: {
      view: [12, 7], sides: true,
      frames: [stand({ legs: { foot: [13, 0, 8] } }), stand({ legs: { foot: [13, 0, 8] }, hip: [2, 86, 0], rot: [0, 0, 3], spine: [0, 0, 26, 0], neck: [0, 0, 8], armL: { d: [-0.16, 1, 0.02], e: 0.96, pc: [-1, -0.2, 0], elc: [1, 0, 0.2] }, armR: { d: [-0.52, -1, 0.06], e: 0.985 } })],
      bad: stand({ legs: { foot: [13, 0, 8] }, hip: [4, 86, 0], rot: [4, 0, 4], spine: [10, 22, 24, -26], neck: [18, 0, 8], armL: { d: [-0.3, 1, 0.6], e: 0.9, pc: [-1, -0.2, 0], elc: [1, 0, 0.2] }, armR: { d: [-0.05, -1, 0.2], e: 0.985 } })
    },
    chestwall: {
      props: { wall: [64, -8, 90] }, mat: 'none', view: [-24, 9], sides: true,
      frames: [stand({ legs: { foot: [8.5, 0, 4] }, armL: { w: [60.5, 126, -10], f: [0, 0.35, -1], p: [1, 0, 0], el: [0.2, -1, -0.2] }, armR: hang }), stand({ rot: [0, -34, 0], spine: [0, -4, 0, -14], neck: [0, -14, 0], legL: { foot: [8, -4, -30] }, legR: { foot: [-7, 7, -30] }, armL: { w: [60.5, 126, -10], f: [0, 0.35, -1], p: [1, 0, 0], el: [0.2, -1, -0.2] }, armR: hang })],
      bad: stand({ rot: [0, -30, 0], spine: [-12, -4, 0, -14], neck: [4, -14, 0], legL: { foot: [8, -4, -30] }, legR: { foot: [-7, 7, -30] }, armL: { w: [60.5, 140, -10], f: [0, 0.35, -1], p: [1, 0, 0], el: [0.2, -1, -0.2], sh: 18 }, armR: hang })
    },
    hug: {
      mat: 'none', view: [20, 8],
      frames: [stand({ arms: { d: [1, 0.02, 0.12], e: 0.97, pc: [0, 0, 1] } }), stand({ spine: [8, 18, 0, 0], neck: [16, 0, 0], armL: { d: [-0.72, -0.06, 0.62], e: 0.56, elc: [0.35, -0.25, 1], fc: [-0.8, 0.25, -0.6], pc: [0.3, 0, -1] }, armR: { d: [0.66, -0.26, 0.74], e: 0.6, elc: [-0.35, -0.35, 1], fc: [0.8, 0.2, -0.6], pc: [-0.3, 0, -1] } })]
    },
    triceps: {
      mat: 'none', view: [150, 10], sides: true,
      frames: [stand({ armL: { d: [0.1, 1, 0.02], e: 0.97, pc: [-1, 0, 0] }, armR: HANG_R }), stand({ spine: [0, -4, 0, 0], neck: [6, 0, 0], armL: { d: [-0.5, 0.2, -0.42], e: 0.42, elc: [0.12, 1, 0.12], fc: [-0.2, -1, 0], pc: [0, 0, 1] }, armR: { d: [0.75, 0.86, 0.02], e: 0.8, elc: [-1, 0.5, 0], fc: [0.9, 0.2, -0.2], pc: [0.1, -1, 0] } })]
    },

    // ============================================================ strength
    chairpose: {
      view: [58, 8],
      frames: [stand({ arms: { dw: [0.06, -0.05, 1], e: 0.97, p: [-0.7, -0.7, 0] } }), { hip: [0, 67, -19], rot: [30, 0, 0], spine: [-3, -5, 0, 0], neck: [-8, 0, 0], legs: { foot: [9, 0, 4] }, arms: { dw: [0.06, 0.4, 1], e: 0.98, p: [-1, 0, 0] } }],
      bad: { hip: [0, 62, -3], rot: [22, 0, 0], spine: [20, 26, 0, 0], neck: [10, 0, 0], legs: { foot: [9, 0, 4], lift: 24 }, arms: { dw: [0.06, 0.1, 1], e: 0.95, p: [-1, 0, 0] } }
    },
    warrior2: {
      mat: 'x', view: [6, 7], sides: true,
      frames: [{ hip: [-4, 72.6, 0], legL: { foot: [48, 0, 88] }, legR: { foot: [-56, 0, 12] }, neck: [0, 40, 0], arms: { dw: [1, 0, 0], e: 0.985, p: [0, -1, 0] } }, { hip: [4.8, 65, 0], legL: { foot: [48, 0, 88], kn: [1, 0, 0.04] }, legR: { foot: [-56, 0, 12], kn: [-0.2, 0, 1] }, neck: [0, 62, 0], arms: { dw: [1, 0.01, 0], e: 0.985, p: [0, -1, 0] } }],
      bad: { hip: [5, 65, 2], rot: [6, 0, -14], spine: [0, 6, -10, 0], legL: { foot: [48, 0, 70], kn: [0.62, 0, 1] }, legR: { foot: [-56, 0, 20], kn: [-0.2, 0, 1] }, neck: [0, 50, 0], arms: { dw: [1, -0.16, 0], e: 0.96, p: [0, -1, 0] } }
    },
    warrior1: {
      view: [62, 8], sides: true,
      frames: [{ hip: [0, 76.5, 3], legL: { foot: [9, 40, 0] }, legR: { foot: [-10, -33, -36] }, arms: onHips }, { hip: [1, 69.5, 9], rot: [0, 0, 0], spine: [-3, -5, 0, 0], legL: { foot: [9, 40, 0], kn: [0.02, 0, 1] }, legR: { foot: [-10, -33, -36], kn: [-0.3, 0, 1] }, arms: { d: [0.14, 1, 0.04], e: 0.98, pc: [-1, 0, 0] } }],
      bad: { hip: [2, 63, 16], rot: [18, 0, 0], spine: [-24, -14, 0, 0], neck: [-16, 0, 0], legL: { foot: [9, 28, 0], kn: [-0.4, 0, 1] }, legR: { foot: [-10, -44, -38], kn: [-0.3, 0, 1], lift: 10 }, arms: { d: [0.14, 1, -0.06], e: 0.96, pc: [-1, 0, 0] } }
    },
    goddess: {
      mat: 'x', view: [10, 7],
      frames: [{ hip: [0, 77.5, 0], legs: { foot: [40, 0, 42] }, arms: cactus }, { hip: [0, 61, -3], rot: [4, 0, 0], legs: { foot: [40, 0, 42], kn: [0.75, 0, 0.66] }, arms: cactus }],
      bad: { hip: [0, 62, -8], rot: [34, 0, 0], spine: [0, 12, 0, 0], neck: [-4, 0, 0], legs: { foot: [40, 0, 42], kn: [0.05, 0, 1] }, arms: cactus }
    },
    triangle: {
      mat: 'x', view: [6, 8], sides: true, props: { block: [47, 11, 10, 7, 10, 5] },
      frames: [{ hip: [-4, 72.6, 0], legL: { foot: [44, 0, 88] }, legR: { foot: [-52, 0, 12] }, arms: { dw: [1, 0, 0], e: 0.985, p: [0, 0, 1] } }, { hip: [-12, 71.5, -2], rot: [2, 0, -50], spine: [0, -2, -20, 0], neck: [0, 24, 0], legL: { foot: [44, 0, 88], kn: [0.6, 0.6, 0.3] }, legR: { foot: [-52, 0, 12], kn: [-0.3, 0, 1] }, armL: { w: [44, 33, 8], f: [0.1, -1, 0], p: [0, 0, 1], el: [0.3, 0.3, -1] }, armR: { dw: [0.06, 1, 0], e: 0.985, p: [0, 0, 1] } }],
      bad: { hip: [-6, 71.5, -4], rot: [34, 0, -44], spine: [14, 22, -16, -20], neck: [16, 0, 0], legL: { foot: [44, 0, 88], kn: [0.6, 0.6, 0.3] }, legR: { foot: [-52, 0, 12], kn: [-0.3, 0, 1] }, armL: { w: [44, 29, 14], f: [0.1, -1, 0], p: [0, 0, 1], el: [0.3, 0.3, -1] }, armR: { dw: [-0.6, 1, 0.5], e: 0.94, p: [0, 0, 1] } }
    },
    tree: {
      mat: 'none', view: [16, 7], sides: true,
      frames: [stand({ hip: [-1, 86.2, 0], legs: { foot: [7, 0, 4] }, arms: heart }), stand({ hip: [-4, 86.4, 0], legR: { foot: [-7, 0, -4] }, legL: { w: [-1.4, 31, 1], kn: [1, 0.05, 0.3], toe: [-0.1, -1, 0.25], up: [1, -0.05, 0] }, arms: heart })],
      bad: stand({ hip: [-8, 85.6, 0], rot: [0, 0, 6], spine: [0, 0, 8, 0], legR: { foot: [-7, 0, -4] }, legL: { w: [-1.6, 46, 2], kn: [0.8, 0.1, 0.8], toe: [-0.1, -1, 0.25], up: [1, -0.05, 0] }, arms: heart })
    },
    warrior3: {
      props: { wall: [0, 90] }, mat: 'none', view: [88, 10], sides: true,
      frames: [stand({ hip: [0, 84.6, -5], rot: [66, 0, 0], neck: [-12, 0, 0], legs: { foot: [7, 0, 0] }, arms: onWall(94, 86.5) }), { hip: [-2, 85, -6], rot: [74, 0, 0], neck: [-12, 0, 0], legR: { foot: [-6, 0, 0] }, legL: { dw: [0.02, -0.2, -1], e: 0.99, kn: [0, -1, 0.2], toe: [0, -1, 0.1], up: [0, 0.1, 1] }, arms: onWall(94, 86.5) }],
      bad: { hip: [0, 83, -4], rot: [64, 0, 0, 0], spine: [18, 24, 0, 0], neck: [10, 0, 0], legR: { foot: [-6, 0, 0] }, legL: { dw: [0.3, -0.5, -1], e: 0.93, kn: [0.8, -1, 0.2], toe: [0.8, -0.6, 0.1], up: [0, 0.1, 1] }, arms: onWall(94, 86.5, { sh: 14 }) }
    },
    heelraise: {
      props: { wall: [0, 46] }, mat: 'none', view: [100, 7],
      frames: [stand({ legs: { foot: [8.5, 0, 2] }, arms: onWall(118, 42.5) }), stand({ hip: [0, 92, 5], legs: { foot: [8.5, 0, 2], lift: 38 }, arms: onWall(118, 42.5) })],
      bad: stand({ hip: [0, 90.5, 12], rot: [14, 0, 0], legs: { foot: [8.5, 0, 2], lift: 36 }, arms: onWall(118, 42.5), neck: [6, 0, 0], spine: [0, 14, 0, 0] })
    },
    sidelift: {
      props: { wall: [0, 46] }, mat: 'none', view: [156, 7], sides: true,
      frames: [stand({ legs: { foot: [8, 0, 2] }, arms: onWall(118, 42.5) }), stand({ hip: [-3, 86.3, 0], legR: { foot: [-6.5, 0, -2] }, legL: { dw: [0.52, -1, -0.02], e: 0.995, kn: [0.1, 0, 1], toe: [0.05, 0.05, 1], up: [-0.5, 1, 0] }, arms: onWall(118, 42.5) })],
      bad: stand({ hip: [-5, 85.8, 0], rot: [0, 0, 11], spine: [0, 0, 2, 0], legR: { foot: [-6.5, 0, -2] }, legL: { dw: [0.85, -1, 0.1], e: 0.99, kn: [1, 0.3, 0.3], toe: [0.9, 0.4, 0.5], up: [-0.5, 1, 0] }, arms: onWall(118, 42.5) })
    },
    wallpush: {
      props: { wall: [0, 56] }, view: [106, 7],
      frames: [{ hip: [0, 85.4, 0], rot: [9, 0, 0], legs: { foot: [9, -13, 0] }, arms: { w: [19, 122, 52.5], f: [0, 1, 0.1], p: [0, 0, 1], el: [0.5, -1, -0.2] } }, { hip: [0, 80.6, 17], rot: [22, 0, 0], neck: [-6, 0, 0], legs: { foot: [9, -13, 0], lift: 8 }, arms: { w: [19, 122, 52.5], f: [0, 1, 0.1], p: [0, 0, 1], el: [0.55, -1, -0.3] } }],
      bad: { hip: [0, 78, 24], rot: [6, 0, 0], spine: [-24, 4, 0, 0], neck: [26, 0, 0], legs: { foot: [9, -13, 0], lift: 14 }, arms: { w: [19, 122, 52.5], f: [0, 1, 0.1], p: [0, 0, 1], el: [1, 0.05, -0.1], sh: 14 } }
    },
    kneeplank: {
      view: [66, 7],
      frames: [quad({ hip: [0, 44.9, 0] }), { hip: [0, 28.5, 5.5], rot: [56, 0, 0], neck: [2, 0, 0], legs: { w: [9, 7, -66.6], kn: [0, -1, 0.1], toe: [0, 0.1, -1], up: [0, -1, -0.1] }, arms: palms(16.5, 43.5) }],
      bad: { hip: [0, 21, 4], rot: [68, 0, 0], spine: [-32, -6, 0, 0], neck: [-26, 0, 0], legs: { w: [9, 6.4, -72.6], kn: [0, -1, 0.1], toe: [0, 0.1, -1], up: [0, -1, -0.1] }, arms: palms(16.5, 41, { sh: 12 }) }
    },
    plank: {
      view: [66, 7],
      frames: [quad({ hip: [0, 44.9, 0], legs: { foot: [9.5, -50, 0], lift: 74, kn: [0, -1, 0.95] } }), { hip: [0, 38.4, 2], rot: [72, 0, 0], neck: [0, 0, 0], legs: { foot: [9, -84, 0], lift: 60, kn: [0, -1, 0.3] }, arms: palms(16.5, 44) }],
      bad: { hip: [0, 27, 0], rot: [82, 0, 0], spine: [-30, -4, 0, 0], neck: [-24, 0, 0], legs: { foot: [9, -84, 0], lift: 62, kn: [0, -1, 0.3] }, arms: palms(16.5, 43, { sh: 12 }) }
    },
    birddog: {
      view: [88, 14], sides: true,
      frames: [quad(), quad({ hip: [2, 45, 0], armL: { dw: [0.06, 0.1, 1], e: 0.985, p: [-1, 0, 0], el: [0.6, -1, 0] }, legR: { dw: [-0.02, 0.01, -1], e: 0.99, kn: [0, -1, 0], toe: [0, -1, -0.1], up: [0, -0.1, 1] } })],
      bad: quad({ hip: [6, 45.4, 0], rot: [92, 0, 9], spine: [-26, -8, 0, 12], neck: [-28, 0, 0], armL: { dw: [0.3, 0.34, 1], e: 0.96, p: [-1, 0, 0], el: [0.6, -1, 0] }, legR: { dw: [-0.2, 0.36, -1], e: 0.95, kn: [-0.6, -1, 0], toe: [-0.4, -1, -0.1], up: [0, -0.1, 1] } })
    },
    bridge: {
      view: [66, 9],
      frames: [back(), back({ hip: [0, 32.5, -5.5], rot: [-119, 0, 0], spine: [0, 16, 0, 0], neck: [14, 0, 0], legs: { foot: [9, 35, 2], kn: [0.03, 1, 0.5] } })],
      bad: back({ hip: [0, 38, -3], rot: [-112, 0, 0], spine: [-22, 26, 0, 0], neck: [20, 0, 0], legs: { foot: [9, 35, 2], kn: [0.7, 1, 0.5] } })
    },
    clam: {
      mat: 'x', view: [14, 28], sides: true,
      frames: ['a', 'b'].map(k => ({
        hip: [0, 18.6, 0], rot: [0, 0, 90], spine: [4, 6, -12, 0], neck: [6, 0, 22],
        armR: { w: [-88, 6, 8], f: [-1, 0, 0], p: [0, 1, 0], el: [0, 0, 1] }, armL: { w: [-34, 3.2, 27], f: [-0.7, 0, 1], p: [0, -1, 0], el: [0, 0.6, 1] },
        legR: { w: [54, 5, 1], kn: [0, 0.12, 1], toe: [0.4, 0, 1], up: [-1, 0, 0.4] },
        legL: { w: [54, 12.5, 2], kn: k === 'a' ? [0, -0.2, 1] : [0, 0.95, 0.62], toe: k === 'a' ? [0.4, 0, 1] : [0.4, 0.15, 1], up: [-1, 0, 0.4] }
      })),
      bad: { hip: [0, 18.6, -4], rot: [0, 0, 90, 30], spine: [4, 6, -12, 0], neck: [6, 0, 22], armR: { w: [-88, 6, 8], f: [-1, 0, 0], p: [0, 1, 0], el: [0, 0, 1] }, armL: { w: [-34, 3.2, 24], f: [-0.7, 0, 1], p: [0, -1, 0], el: [0, 0.6, 1] }, legR: { w: [54, 5, 1], kn: [0, 0.12, 1], toe: [0.4, 0, 1], up: [-1, 0, 0.4] }, legL: { w: [54, 12.5, 2], kn: [0, 1, 0.1], toe: [0.4, 0.15, 1], up: [-1, 0, 0.4] } }
    },
    toetaps: {
      view: [66, 9], sides: true,
      frames: [back({ rot: [-88, 0, 0], legs: { w: [9, 51, 39], kn: [0, 1, 0], toe: [0, 0.6, 1], up: [0, 1, -0.6] } }), back({ rot: [-88, 0, 0], legR: { w: [-9, 51, 39], kn: [0, 1, 0], toe: [0, 0.6, 1], up: [0, 1, -0.6] }, legL: { w: [9, 14, 42], kn: [0, 1, 0.1], toe: [0, -0.45, 1], up: [0, 1, 0.45] } })],
      bad: back({ hip: [0, 12, 0], rot: [-68, 0, 0], spine: [-24, 2, 0, 0], neck: [2, 0, 0], legR: { w: [-9, 50, 40], kn: [0, 1, 0], toe: [0, 0.6, 1], up: [0, 1, -0.6] }, legL: { w: [9, 14, 60], kn: [0, 1, 0.1], toe: [0, -0.2, 1], up: [0, 1, 0.2] } })
    },
    sideplank: {
      mat: 'x', view: [16, 9], sides: true,
      frames: [{ hip: [2, 20, 0], rot: [0, 0, 78], spine: [0, 0, -32, 0], neck: [0, 0, -6], armR: { w: [-47.2, 4, 21], f: [0.1, 0, 1], p: [0, -1, 0], el: [0, -1, -0.2] }, armL: { on: 'pelvis', w: [19, 97, 4], fc: [-0.4, -0.8, 0.4], pc: [-1, 0, -0.3], elc: [1, 0.2, -0.6] }, legR: { w: [33.5, 5.4, -39], kn: [0.94, -0.18, 1], toe: [0.1, -0.05, -1], up: [0.9, -0.3, 0] }, legL: { w: [35.5, 14, -38], kn: [0.9, -0.3, 1], toe: [0.1, -0.05, -1], up: [0.9, -0.3, 0] } },
        { hip: [0, 28.6, 0], rot: [0, 0, 68], spine: [0, 0, 0, 0], neck: [0, 0, -4], armR: { w: [-47.2, 4, 21], f: [0.1, 0, 1], p: [0, -1, 0], el: [0, -1, -0.2] }, armL: { on: 'pelvis', w: [19, 97, 4], fc: [-0.4, -0.8, 0.4], pc: [-1, 0, -0.3], elc: [1, 0.2, -0.6] }, legR: { w: [33.5, 5.4, -39], kn: [0.94, -0.35, 1], toe: [0.1, -0.05, -1], up: [0.9, -0.3, 0] }, legL: { w: [35.5, 14, -38], kn: [0.9, -0.5, 1], toe: [0.1, -0.05, -1], up: [0.9, -0.3, 0] } }],
      bad: { hip: [0, 24, -8], rot: [0, 0, 74, 20], spine: [8, 12, -24, 0], neck: [18, 0, 14], armR: { w: [-47.2, 4, 21], f: [0.1, 0, 1], p: [0, -1, 0], el: [0, -1, -0.2], sh: 18 }, armL: { on: 'pelvis', w: [19, 97, 4], fc: [-0.4, -0.8, 0.4], pc: [-1, 0, -0.3], elc: [1, 0.2, -0.6] }, legR: { w: [33.5, 5.4, -39], kn: [0.94, -0.35, 1], toe: [0.1, -0.05, -1], up: [0.9, -0.3, 0] }, legL: { w: [35.5, 14, -38], kn: [0.9, -0.5, 1], toe: [0.1, -0.05, -1], up: [0.9, -0.3, 0] } }
    },
    locust: {
      view: [94, 17],
      frames: [front({ neck: [4, 0, 0] }), front({ hip: [0, 10.6, 0], rot: [84, 0, 0], spine: [-18, -20, 0, 0], neck: [2, 0, 0], arms: { dw: [0.34, -0.1, -1], e: 0.985, p: [0, -1, 0] }, legs: { w: [9, 5, -78.2], kn: [0, -1, 0], ...TOP } })],
      bad: front({ hip: [0, 11, 0], rot: [80, 0, 0], spine: [-26, -22, 0, 0], neck: [-48, 0, 0], arms: { dw: [0.7, 0.1, -1], e: 0.96, p: [0, -1, 0], sh: 20 }, legs: { w: [13, 24, -74.4], kn: [0, -1, 0], toe: [0, 0.2, -1], up: [0, -1, -0.2] } })
    },
    cactus: {
      mat: 'none', view: [26, 7],
      frames: [stand({ arms: { d: [0.18, 0.5, 0.72], e: 0.71, elc: [0.35, -1, 0.35], fc: [0, 1, 0], pc: [-0.8, 0, -0.5] } }), stand({ rot: [0, 0, 0], spine: [-2, -7, 0, 0], arms: { d: [0.75, 0.62, -0.12], e: 0.71, elc: [0.66, -0.75, -0.15], fc: [0, 1, 0], pc: [0, 0, 1] } })],
      bad: stand({ rot: [4, 0, 0], spine: [-20, -10, 0, 0], neck: [-18, 0, 0], arms: { d: [0.75, 0.72, -0.1], e: 0.71, elc: [0.66, -0.6, -0.1], fc: [0, 1, 0], pc: [0, 0, 1], sh: 22 } })
    },
    towelrow: {
      mat: 'none', view: [60, 8], held: { type: 'towel' },
      frames: [stand({ arms: { d: [0.06, -0.16, 1], e: 0.95, elc: [0.8, -0.8, 0], fc: [-0.1, 0, 1], pc: [0, -1, 0] } }), stand({ spine: [0, -6, 0, 0], arms: { d: [0.16, -0.62, 0.62], e: 0.42, elc: [0.55, -0.5, -1], fc: [-0.1, 0.1, 1], pc: [0, -1, 0] } })],
      bad: stand({ rot: [-8, 0, 0], spine: [16, 24, 0, 0], neck: [-6, 0, 0], arms: { d: [0.2, -0.2, 0.62], e: 0.46, elc: [1, 0.35, -0.5], fc: [-0.1, 0.1, 1], pc: [0, -1, 0], sh: 22 } })
    },
    curls: {
      mat: 'none', view: [36, 7], held: { type: 'dumbbells' },
      frames: [stand({ arms: { d: [0.12, -1, 0.1], e: 0.98, fc: [0.05, -1, 0.1], pc: [-0.25, 0, 1], elc: [0.1, 0, -1] } }), stand({ arms: { d: [0.12, -0.36, 0.62], e: 0.42, elc: [0.1, -1, -0.12], fc: [0, 0.9, 0.3], pc: [-0.1, 0.4, -1] } })],
      bad: stand({ rot: [-10, 0, 0], spine: [-14, -6, 0, 0], arms: { d: [0.2, 0.02, 0.75], e: 0.5, elc: [0.2, -0.6, 0.9], fc: [0, 0.9, 0.1], pc: [-0.1, 0.4, -1], sh: 14 } })
    }
  };
})();
