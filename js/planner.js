/* planner.js: builds today's session from what is sore, her goal, the time she has and what she needs to avoid.
   ctx: { goal:'both|strength|flex|ease', mins:10|20|30, sore:{kneeL:1…3}, care:[…], floor:true, level:0…2, log:[…], day:'2026-01-31', shuffle:0, hide:[…],
          weights:false (she has dumbbells out), open:{hipL:true} (sore areas she wants opened up, not only spared) }

   The rule for sore areas (load is how much a move asks of an area, 1 to 3):
     a little sore   leaves out moves that ask a lot of it (3)
     quite sore      also leaves out moves that ask a medium amount (2)
     painful         leaves out everything that uses it at all (1)
     “open it up”    for a little or quite sore: also lets in stretches that ease the area, up to a medium load, and gives it more time                              */
(function () {
  'use strict';
  const Y = globalThis.Y, { Guide, Moves } = Y, { NAMES, ZONES } = Y.Muscles;
  const P = Y.Planner = {};
  const SEC = P.SEC = { set: 4, shift: 9, side: 6, rest: 15, grab: 5 };     // seconds to get set, to change position, to change sides, between rounds, to pick up dumbbells
  const RANK = { stand: 1, kneel: 3, floor: 4 };           // one trip down to the mat, never up and down again

  // ---------------------------------------------------------------- words for areas
  const SAY = {
    neck: 'your neck', chest: 'your chest', upperback: 'your upper back', lowback: 'your lower back', belly: 'your belly',
    shoulder: ['your {} shoulder', 'your shoulders'], arm: ['your {} arm', 'your arms'], wrist: ['your {} wrist', 'your wrists'], hip: ['your {} hip', 'your hips'],
    buttock: ['your {} buttock', 'your buttocks'], thighF: ['the front of your {} thigh', 'the fronts of your thighs'], thighB: ['the back of your {} thigh', 'the backs of your thighs'],
    groin: ['your {} inner thigh', 'your inner thighs'], knee: ['your {} knee', 'your knees'], calf: ['your {} calf', 'your calves'], foot: ['your {} foot', 'your feet']
  };
  const base = P.base = z => z.replace(/[LR]$/, '');
  // the worst level for each area, whichever side it is on
  const levels = P.levels = sore => { const o = {}; for (const z in sore || {}) if (sore[z] > 0) o[base(z)] = Math.max(o[base(z)] || 0, sore[z]); return o; };
  P.your = (b, sore) => { const s = SAY[b]; if (typeof s === 'string') return s; const L = sore && sore[b + 'L'], R = sore && sore[b + 'R']; return (L && !R) ? s[0].replace('{}', 'left') : (R && !L) ? s[0].replace('{}', 'right') : s[1]; };
  const list = P.list = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const SHORT = { upperback: 'upper back', forearms: 'forearms', biceps: 'upper arms', triceps: 'backs of the arms', obliques: 'waist' };
  const plain = P.plain = (ms, n = 2) => list([...new Set(ms.slice(0, n).map(m => SHORT[m] || NAMES[m][0].toLowerCase()))]);
  const VERB = { strength: 'Strengthens', stretch: 'Stretches', mobility: 'Loosens', balance: 'Steadies' };
  P.purpose = id => {
    const g = Guide[id]; if (id === 'breath') return 'Slows your breathing'; if (g.kind === 'rest') return 'Lets your body settle';
    if (g.kind === 'balance') return 'Trains your balance';
    if (g.kind === 'mobility') { const z = Object.keys(g.help).sort((a, b) => g.help[b] - g.help[a]).slice(0, 2); return 'Loosens ' + list(z.map(k => SAY[k][1] && Array.isArray(SAY[k]) ? SAY[k][1] : SAY[k])).replace(/ and your /, ' and '); }
    return VERB[g.kind] + ' ' + plain(g.kind === 'stretch' ? g.stretch : g.work);
  };

  // ---------------------------------------------------------------- what is allowed
  P.cap = level => level < 0.5 ? 1 : level < 1.5 ? 2 : 3;
  // the sore areas she wants opened up; never a painful one
  const opened = P.opened = (c, lv) => { const o = {}; lv = lv || levels(c.sore); for (const z in c.open || {}) if (c.open[z] && c.sore[z] > 0 && lv[base(z)] < 3) o[base(z)] = true; return o; };
  const opens = (id, z) => (Guide[id].kind === 'stretch' || Guide[id].kind === 'mobility') && (Guide[id].help[z] || 0) >= 2;
  P.canOpen = z => Object.keys(Guide).some(id => opens(id, z) && !(Guide[id].load[z] >= 3));
  // null when the move is fine today, otherwise why it is left out
  const blocked = P.blocked = (id, c, lv) => {
    const g = Guide[id]; lv = lv || levels(c.sore); const op = opened(c, lv);
    for (const z in lv) if ((g.load[z] || 0) >= (op[z] && opens(id, z) ? 3 : 4 - lv[z])) return { type: 'sore', key: z, load: g.load[z] };
    const k = (c.care || []).find(q => g.no.includes(q)); if (k) return { type: 'care', key: k };
    if (g.kit && (!c.weights || c.goal === 'ease' || c.goal === 'flex')) return { type: 'kit' };
    if (c.floor === false && RANK[g.pos] > 2) return { type: 'floor' };
    if (c.hide && c.hide.includes(id)) return { type: 'hide' };
    if (c.goal === 'ease' && (g.level > 1 || g.brisk || (g.kind === 'strength' && !Object.keys(lv).some(z => g.help[z] >= 2)))) return { type: 'gentle' };
    if (g.level > P.cap(c.level || 0)) return { type: 'level' };
    return null;
  };

  // ---------------------------------------------------------------- how long a move takes
  P.stepSec = t => 1.2 + t.split(' ').length * 0.36;                                          // time to say and follow one step
  P.intro = it => (it.known ? Guide[it.id].steps.slice(0, 1) : Guide[it.id].steps).reduce((t, s) => t + P.stepSec(s[0]), 1.5) + SEC.set;
  P.loop = id => Guide[id].loop || Moves[id].loop || (n => [...Array(n).keys(), ...Array(Math.max(0, n - 2)).keys()].map((v, i) => i < n ? v : 2 * n - 2 - i))(Moves[id].frames.length);
  P.pauses = id => { const L = P.loop(id), last = Moves[id].frames.length - 1, own = !!Guide[id].loop; return L.map(f => f === 0 ? 0.25 : own || f === last ? Guide[id].pace[1] : 0); };
  P.repSec = id => { const L = P.loop(id); return L.length * Guide[id].pace[0] + P.pauses(id).reduce((a, b) => a + b, 0); };
  const seconds = P.seconds = it => {
    const g = Guide[it.id], sides = it.sides ? 2 : 1, once = it.reps ? it.reps * P.repSec(it.id) : it.hold + 5;
    return Math.round(P.intro(it) + it.sets * (sides * once + (sides - 1) * SEC.side) + (it.sets - 1) * SEC.rest);
  };
  const dose = (id, c, lv, part) => {
    const g = Guide[id]; let i = Math.round(c.level || 0), eased = null;
    const op = opened(c, lv); if (Object.keys(op).some(z => opens(id, z))) i = Math.min(2, i + 1);   // opening up takes a longer hold
    else for (const z in lv) if (g.load[z] >= 1 && i > 0) { i = Math.max(0, i - 1); eased = z; break; }
    const it = { id, part, sets: 1, sides: !!Moves[id].sides, known: (c.log || []).filter(l => l.ids.includes(id)).length >= 1 }; if (g.reps) it.reps = part === 'warm' ? g.reps[0] : g.reps[i]; else it.hold = g.hold[part === 'close' ? { 10: 0, 20: Math.min(i, 1) }[c.mins] ?? i : i];
    if (eased) it.eased = eased; return it;
  };

  // ---------------------------------------------------------------- choosing
  const rng = str => { let h = 1779033703 ^ str.length; for (const ch of str) { h = Math.imul(h ^ ch.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; } return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
  const HELP = [0, 0.7, 1, 1.2], COST = [0, 0.7, 1.4, 9];
  function score(id, req, c, st) {
    const g = Guide[id], at = req.slot ? g.slots.indexOf(req.slot) : 0; let s = at === 0 ? 2 : at === 1 ? 1 : 0.4;
    for (const z in st.lv) s += (g.help[z] || 0) * HELP[st.lv[z]] - (g.load[z] || 0) * COST[st.lv[z]];
    if (req.zone) s += (g.help[req.zone] || 0) * 2;
    for (const m of g.work) s -= (st.worked[m] || 0) * 0.5; for (const m of g.stretch) s -= (st.stretched[m] || 0) * 0.45;
    if (g.level === P.cap(c.level || 0)) s += 0.4;
    if (g.kit) s += (st.kits || 0) < (c.goal === 'strength' ? 6 : 4) ? 1.8 : -1.5;   // dumbbells lead when she wants them, but it stays yoga
    for (const z in st.op || {}) if (opens(id, z)) s += 0.8;
    if (st.last[0] && st.last[0].has(id)) s -= 0.9; if (st.last[1] && st.last[1].has(id)) s -= 0.4;
    if (req.pos && g.pos !== req.pos) s -= 1.2;
    return s + st.jit(id);
  }
  function pick(req, c, st, sore) {
    let best = null, top = -1e9; const cc = sore === false ? { ...c, sore: {} } : c, lv = sore === false ? {} : st.lv, stt = sore === false ? { ...st, lv: {} } : st;
    for (const id in Guide) {
      const g = Guide[id]; if (st.used.has(id) || g.kind === 'rest' || (req.slot && !g.slots.includes(req.slot))) continue;
      if (req.kinds && !req.kinds.includes(g.kind)) continue; if (req.zone && !((g.help[req.zone] || 0) >= 2)) continue;
      if (req.max && RANK[g.pos] > req.max) continue; if (req.min && RANK[g.pos] < req.min) continue; if (blocked(id, cc, lv)) continue;
      const s = score(id, req, cc, stt); if (s > top) { top = s; best = id; }
    }
    return best;
  }

  const S = slot => ({ slot, kinds: slot === 'core' ? ['strength', 'balance', 'mobility'] : ['strength', 'balance'] }), X = slot => ({ slot, kinds: ['stretch', 'mobility'] });
  const WANT = {
    strength: [S('legs'), S('push'), S('hips'), S('pull'), S('core'), S('ankle'), S('back'), S('legs'), S('shoulder'), S('hips'), S('side'), S('arms'), S('balance'), S('core'), S('inner'), S('push')],
    flex: [X('hams'), X('hips'), X('chest'), X('twist'), X('calves'), X('front'), X('shoulders'), X('side'), X('inner'), X('spine'), X('hips'), X('back'), X('neck'), X('hams'), X('wrist'), X('shoulders')],
    both: [S('legs'), S('push'), X('hams'), S('hips'), S('pull'), S('core'), X('chest'), X('hips'), S('ankle'), X('twist'), S('back'), X('front'), X('calves'), S('shoulder'), X('side'), S('balance'), X('shoulders'), X('inner'), S('arms'), X('spine')],
    ease: [X('spine'), X('shoulders'), X('hips'), X('neck'), X('twist'), X('hams'), X('chest'), X('ankle'), X('calves'), X('inner'), X('wrist'), X('cool'), X('shoulders'), X('hips')]
  };
  const SHAPE = { 10: { warm: 2, main: 5, cool: 1, relief: 2 }, 20: { warm: 3, main: 9, cool: 2, relief: 3 }, 30: { warm: 4, main: 12, cool: 3, relief: 4 } };
  const PRIOR = { squat: 0.5, hinge: 0.2, bridge: 0.3, wallpush: 0.3, towelrow: 0.3, hamstrap: 0.2 };   // the moves that do most for everyday life

  P.build = function (c) {
    const lv = levels(c.sore), goal = WANT[c.goal] ? c.goal : 'both', mins = SHAPE[c.mins] ? c.mins : 20, shape = { ...SHAPE[mins] }, target = mins * 60, ease = goal === 'ease'; c = { ...c, goal, mins };
    if (lv.chest === 3) return { stop: 'chest', items: [], left: [], total: 0, title: '', zones: ['chest'], goal, mins };
    if (goal === 'strength') shape.main = { 10: 5, 20: 7, 30: 9 }[mins];   // fewer moves, more rounds
    const roll = rng([c.day, goal, mins, c.shuffle || 0, Object.keys(lv).join()].join('|')), noise = {}; for (const id in Guide) noise[id] = roll() * 1.1 + (PRIOR[id] || 0);
    const op = opened(c, lv), st = { lv, op, kits: 0, used: new Set(), worked: {}, stretched: {}, jit: id => noise[id], last: (c.log || []).slice(-2).reverse().map(l => new Set(l.ids)) };
    for (const l of c.log || []) if (P.daysBetween(l.day, c.day) < 7) for (const id of l.ids) if (Guide[id]) { for (const m of Guide[id].work) st.worked[m] = (st.worked[m] || 0) + 0.25; for (const m of Guide[id].stretch) st.stretched[m] = (st.stretched[m] || 0) + 0.2; } // balance the week
    const parts = { warm: [], main: [], cool: [], close: [] }, left = new Map(), all = () => [...parts.warm, ...parts.main, ...parts.cool, ...parts.close];
    const take = (id, part) => { const it = dose(id, c, lv, part), g = Guide[id]; st.used.add(id); if (g.kit) st.kits++; for (const m of g.work) st.worked[m] = (st.worked[m] || 0) + 1; for (const m of g.stretch) st.stretched[m] = (st.stretched[m] || 0) + 1; parts[part].push(it); return it; };
    // the move she would have had without the sore area is noted, with the reason
    const ask = (req, part) => {
      const ideal = Object.keys(lv).length ? pick(req, c, st, false) : null, why = ideal && blocked(ideal, c, lv), id = pick(req, c, st); if (why && why.type === 'sore' && !left.has(ideal)) left.set(ideal, why.key);
      if (!id) return null; const it = take(id, part); if (why && why.type === 'sore') { it.instead = ideal; it.spare = why.key; } return it;
    };
    const time = () => { const a = all(); return a.reduce((t, it) => t + seconds(it), 0) + ['kneel', 'floor'].filter(p => a.some(it => Guide[it.id].pos === p)).length * SEC.shift + (st.kits ? 2 * SEC.grab : 0); };

    // 1. warm up on her feet
    for (let i = 0; i < shape.warm; i++) ask({ slot: 'warm', kinds: ['mobility', 'stretch'], max: 2 }, 'warm');
    const reserve = shape.cool * 60 + 66;

    // 2a. the areas to open up: a few good stretches each, the best ones first
    const wide = Object.keys(op).sort((a, b) => lv[b] - lv[a]), most = { 10: 2, 20: 4, 30: 6 }[mins]; let k0 = 0;
    for (let k = 0; k < 3; k++) for (const z of wide) if (k0 < most && time() + reserve < target - 40) { const id = pick({ zone: z, kinds: ['stretch', 'mobility'] }, c, st); if (id) { const it = take(id, 'main'); it.relief = z; it.opens = true; k0++; } }

    // 2. something kind for each sore area, worst first
    const zones = Object.keys(lv).sort((a, b) => lv[b] - lv[a]); let n = 0;
    for (let k = 0; k < (ease ? 3 : 1); k++) for (const z of zones) {
      if (n >= (ease ? shape.main - 2 : shape.relief) || time() + reserve > target - 40) break; if (!ease && [...st.used].some(id => (Guide[id].help[z] || 0) >= 2)) continue;
      const id = pick({ zone: z, kinds: ['stretch', 'mobility'] }, c, st) || pick({ zone: z, kinds: ['strength'] }, c, st); if (id) { take(id, 'main').relief = z; n++; }
    }

    // 3. the main part: one move for each kind of strength or stretch
    const want = WANT[goal].slice(), room = () => time() + (parts.close.length ? 0 : reserve) < target - 40;
    while (want.length && parts.main.length < shape.main && room()) ask(want.shift(), 'main');
    const mat = c.floor !== false;
    if (!parts.main.length && !parts.warm.length) return { stop: 'none', items: [], left: [], total: 0, title: '', zones: Object.keys(lv), goal, mins };   // nothing is kind enough today

    // 4. cool down: stretch what worked, then rest
    const cool = mat ? { pos: 'floor', min: parts.main.some(it => Guide[it.id].pos === 'floor') ? 4 : 3 } : { pos: 'stand', max: 1 };
    for (let i = 0; i < shape.cool; i++) ask({ slot: 'cool', kinds: ['stretch', 'mobility'], ...cool }, 'cool') || ask({ kinds: ['stretch'], ...cool }, 'cool');
    take((lv.calf || lv.foot) && mat && !blocked('legswall', c, lv) ? 'legswall' : mat ? 'rest' : 'breath', 'close');

    // 5. fit the time: more rounds first, then more moves, then a trim
    const soft = it => { const k = Guide[it.id].kind; return k === 'stretch' || k === 'mobility'; }, lead = goal === 'flex' || ease ? soft : it => !soft(it);
    const rounds = parts.main.filter(lead).concat(goal === 'strength' ? [] : parts.main.filter(it => !lead(it)));
    for (const top of [2, 3]) { for (const it of rounds) { if (it.sets >= top || (it.relief && lv[it.relief] === 3)) continue; it.sets++; if (time() > target + 25) it.sets--; } if (top === 2) while (want.length && room()) { const it = ask(want.shift(), 'main'); if (it && time() > target + 45) { parts.main.pop(); st.used.delete(it.id); if (Guide[it.id].kit) st.kits--; } } }
    while (time() > target + 50) { const it = parts.main.slice().reverse().find(q => q.sets > 1); if (it) { it.sets--; continue; } const k = parts.main.map(q => !q.relief).lastIndexOf(true); if (k < 0 || parts.main.length < 3) { if (parts.cool.length > 1) { parts.cool.pop(); continue; } if (parts.main.length > 2) { parts.main.pop(); continue; } break; } parts.main.splice(k, 1); }

    // 6. put them in an order that goes down to the mat only once
    const rank = it => RANK[Guide[it.id].pos]; parts.warm.sort((a, b) => rank(a) - rank(b)); const kit = it => Guide[it.id].kit ? (Guide[it.id].pos === 'floor' ? -1 : 1) : 0;   // the dumbbell moves sit together: last on her feet, first on her back
    parts.main = spread(parts.main.map((it, i) => [it, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || kit(a[0]) - kit(b[0]) || a[1] - b[1]).map(x => x[0])); parts.cool.sort((a, b) => rank(a) - rank(b));
    if (!parts.warm.length && parts.main.length) { const low = rank(parts.main[0]), i = Math.max(0, parts.main.findIndex(it => rank(it) === low && soft(it) && it.sets === 1)), it = parts.main.splice(i, 1)[0]; it.part = 'warm'; parts.warm.push(it); }   // no standing today: the gentlest first move warms her up
    const deep = Math.max(0, ...parts.main.map(rank)); if (parts.cool.some(it => rank(it) < deep)) { for (const it of parts.cool) if (rank(it) < deep) { it.part = 'main'; parts.main.push(it); } parts.cool = parts.cool.filter(it => it.part === 'cool'); parts.main = parts.main.map((it, i) => [it, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(x => x[0]); }
    const items = all(); for (const it of items) finish(it, c, lv);
    const plan = { items, left: [...left].filter(([id]) => !st.used.has(id)).map(([id, zone]) => ({ id, zone })), goal, mins, zones }; plan.total = P.total(plan); plan.title = title(c, lv); return plan;
  };
  // inside each position, avoid two moves for the same muscles back to back
  function spread(a) {
    const out = []; a = a.slice();
    while (a.length) { const p = out[out.length - 1], spot = i => Guide[i.id].pos + !!Guide[i.id].kit, here = spot(a[0]); let k = 0; if (p) { const same = i => Guide[a[i].id].work.some(m => Guide[p.id].work.includes(m)); while (k < a.length - 1 && spot(a[k]) === here && same(k)) k++; if (spot(a[k]) !== here || same(k)) k = 0; } out.push(a.splice(k, 1)[0]); }
    return out;
  }
  function finish(it, c, lv) {
    const g = Guide[it.id]; it.eases = Object.keys(lv).filter(z => (g.help[z] || 0) >= 2 && (g.kind !== 'rest' || g.help[z] === 3)).sort((a, b) => g.help[b] - g.help[a] || lv[b] - lv[a]).slice(0, 2);
    it.why = P.why(it, c); it.sec = seconds(it); return it;
  }
  P.why = (it, c) => {
    const g = Guide[it.id], name = a => list(a.map(z => P.your(z, c.sore)));
    if (it.eases.length) return it.opens || it.eases.some(z => opened(c)[z] && opens(it.id, z)) ? 'Opens ' + name(it.eases) : (g.kind === 'strength' || g.kind === 'balance' ? 'Supports ' : 'Eases ') + name(it.eases);
    if (it.instead) return `In place of ${lower(Guide[it.instead].name)}, to spare ${name([it.spare])}`;
    return P.purpose(it.id);
  };
  const lower = P.lower = s => s[0].toLowerCase() + s.slice(1);
  function title(c, lv) {
    const z = Object.keys(lv).sort((a, b) => lv[b] - lv[a]).slice(0, 2), spare = list(z.map(k => P.your(k, c.sore))).replace(/ and your /, ' and ');
    if (c.goal === 'ease') return z.length ? `Relief for ${spare}` : 'Gentle and easy';
    const t = { strength: 'Full-body strength', flex: 'Full-body flexibility', both: 'Strength and flexibility' }[c.goal]; const op = z.filter(k => opened(c, lv)[k]); if (op.length) return `${t}, opening ${list(op.map(k => P.your(k, c.sore))).replace(/ and your /, ' and ')}`; return z.length ? `${t}, easy on ${spare}` : t;
  }
  P.total = plan => { let t = 0, pos = null, kit = false; for (const it of plan.items) { const p = Guide[it.id].pos; t += seconds(it) + (pos && RANK[p] > 2 && p !== pos ? SEC.shift : 0) + (kit !== !!Guide[it.id].kit ? SEC.grab : 0); pos = p; kit = !!Guide[it.id].kit; } return t; };
  P.moved = (a, b) => !!a && Guide[a].pos !== Guide[b].pos;

  // ---------------------------------------------------------------- changing a session
  const again = (plan, c) => ({ lv: levels(c.sore), used: new Set(plan.items.map(i => i.id)), worked: {}, stretched: {}, last: [], jit: () => 0, op: opened(c), kits: plan.items.filter(i => Guide[i.id].kit).length });
  // Up to n moves that could take the place of item i, best first
  P.options = (plan, i, c, n = 4, gentler = false) => {
    const it = plan.items[i], g = Guide[it.id], st = again(plan, c), out = [];
    const near = id => { const q = Guide[id]; let s = 0; for (const m of g.work) if (q.work.includes(m)) s += 1.4; for (const m of g.stretch) if (q.stretch.includes(m)) s += 1.2; if (q.kind === g.kind) s += 1; if (q.slots.some(k => k === g.slots[0])) s += 1.2; if (q.pos === g.pos) s += 0.8; return s; };
    for (const id in Guide) {
      const q = Guide[id]; if (st.used.has(id) || blocked(id, c, st.lv) || (q.kind === 'rest') !== (g.kind === 'rest')) continue;
      if (gentler && (q.level > g.level || (q.level === g.level && sum(q.load) >= sum(g.load)))) continue;
      const s = near(id); if (s >= 1.6) out.push([id, s + score(id, {}, c, st) * 0.5]);
    }
    return out.sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
  };
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  P.item = (id, c, part, sets = 1) => { const it = dose(id, c, levels(c.sore), part); it.sets = sets; return finish(it, c, levels(c.sore)); };
  P.swap = (plan, i, id, c, from = 0) => { const o = plan.items[i], it = P.item(id, c, o.part, Guide[id].kind === 'strength' ? o.sets : 1); plan.items[i] = it; return tidy(plan, from, c); };
  P.remove = (plan, i, c, from = 0) => { plan.items.splice(i, 1); return tidy(plan, from, c); };
  // keep the order of positions after a change; items before `from` have been done and stay put
  function tidy(plan, from, c) {
    const W = { warm: 0, main: 1, cool: 2, close: 3 }, head = plan.items.slice(0, from), tail = plan.items.slice(from), rank = it => RANK[Guide[it.id].pos];
    for (const it of tail) if (it.part === 'warm' && rank(it) > 2) it.part = 'main';
    const most = a => Math.max(0, ...a.map(rank)), deep = most([...head, ...tail.filter(it => it.part === 'main')]); for (const it of tail) if (it.part === 'cool' && rank(it) < deep) it.part = 'main';
    const end = tail[tail.length - 1]; if (end && end.id === 'breath' && most([...head, ...tail]) > 2 && c) tail[tail.length - 1] = P.item('rest', c, 'close');
    tail.forEach((it, k) => { it.k = k; }); tail.sort((a, b) => W[a.part] - W[b.part] || (a.part === 'warm' ? 0 : RANK[Guide[a.id].pos] - RANK[Guide[b.id].pos]) || a.k - b.k); for (const it of tail) delete it.k;
    plan.items = [...head, ...tail]; plan.total = P.total(plan); return plan;
  }
  // Something started to hurt half way: check everything still to come and swap what no longer fits
  P.adjust = (plan, from, c) => {
    const lv = levels(c.sore), changed = [];
    for (let i = plan.items.length - 1; i >= from; i--) {
      const it = plan.items[i]; if (!blocked(it.id, c, lv)) { finish(it, c, lv); continue; }
      const to = P.options(plan, i, c, 1)[0]; if (to) { changed.push([it.id, to]); const o = plan.items[i], q = P.item(to, c, o.part, Math.min(o.sets, Guide[to].kind === 'strength' ? 2 : 1)); plan.items[i] = q; } else { changed.push([it.id, null]); plan.items.splice(i, 1); }
    }
    tidy(plan, from, c); return changed.reverse();
  };

  // ---------------------------------------------------------------- what to suggest today
  const DAY = 864e5, num = d => { const [y, m, q] = d.split('-').map(Number); return Date.UTC(y, m - 1, q) / DAY; };
  P.daysBetween = (a, b) => num(b) - num(a);
  const strengthy = l => l.goal === 'strength' || l.goal === 'both';
  P.suggest = c => {
    const lv = levels(c.sore), log = c.log || [], ago = log.length ? P.daysBetween(log[log.length - 1].day, c.day) : 99, last = log[log.length - 1];
    if (Object.values(lv).some(v => v === 3)) return ['ease', 'Something is painful, so a gentle session is the safer choice today.'];
    if (Object.keys(lv).length >= 4) return ['ease', 'Several places are sore, so something gentle may feel best today.'];
    if (last && ago <= 1 && strengthy(last)) return ['flex', `You did strength ${ago === 0 ? 'today' : 'yesterday'}. Muscles like a day between, so stretching fits well.`];
    if (last && ago >= 7) return ['both', 'It has been a while. A shorter session is a good way back in.'];
    return ['both', ''];
  };
  // For a one-sided move: how much each version ("left" or "right") asks of what is sore, and which area that is
  P.sides = (id, sore) => {
    const g = Guide[id], ask = { L: 0, R: 0 }, area = { L: '', R: '' }, top = { L: 0, R: 0 };
    for (const z in sore || {}) { const b = base(z), s = z.slice(b.length), k = (g.load[b] || 0) + (g.help[b] || 0) * 0.5, u = g.uses[b] || 'L'; if (!s || !k || u === 'B') continue; const v = u === s ? 'L' : 'R', n = k * sore[z]; ask[v] += n; if (n > top[v]) { top[v] = n; area[v] = z; } }
    return { ask, area, order: ask.L > ask.R ? ['R', 'L'] : ['L', 'R'], sore: ask.L === ask.R ? '' : ask.L > ask.R ? 'L' : 'R' };
  };
  // An area that keeps coming back deserves a proper look
  P.persistent = (log, day) => { const n = {}; for (const l of log || []) if (P.daysBetween(l.day, day) <= 14) for (const z of new Set(Object.keys(levels(l.sore)))) (n[z] = n[z] || new Set()).add(l.day); return Object.keys(n).filter(z => n[z].size >= 5); };
  // Her answer after a session nudges the next one
  // “Too hard” steps down at once; “too easy” steps up after two or three sessions
  P.feedback = (level, feel) => Math.min(2, Math.max(0, +(feel === 'hard' ? Math.round(level) - 0.8 : level + ({ easy: 0.34, right: 0.08 }[feel] || 0)).toFixed(2)));

  // ---------------------------------------------------------------- advice for each area: [what changes today, when to see a doctor]
  P.ADVICE = {
    neck: ['No long holds with the head low, and nothing that asks the neck to work hard.', 'Get help today if you also have a fever, a bad headache, or numb or weak arms.'],
    shoulder: ['No hard pressing or long arm holds. Easy stretches instead.', 'Get help today if you can’t move the arm, it has changed shape, or it started with a fall.'],
    chest: ['No pressing. Easy opening stretches only.', 'Chest pain that is tight or heavy, spreads, or comes with sweating, sickness or breathlessness is an emergency.'],
    upperback: ['No heavy pulling. Gentle rounding, opening and turning instead.', 'Get help today if it came on suddenly with chest pain or breathlessness, or after a fall.'],
    lowback: ['No long bends or strong back work. Small, easy movements usually help.', 'Get help at once if you have numbness between your legs or in both legs, or trouble with your bladder or bowels.'],
    belly: ['No planks or strong tummy work. Breathing and light movement instead.', 'Get help today if the pain is severe or sudden, or comes with fever or vomiting.'],
    arm: ['No hard pushing or lifting with the arms.', 'Get help today if you can’t bend or straighten it, or it started with a fall.'],
    wrist: ['No weight on your hands.', 'Get help today if you can’t move it or hold things, or it has changed shape or colour.'],
    hip: ['No deep lunges or long one-leg work. Easy hip openers instead.', 'Get help today if it came on after a fall or you can’t take weight on that leg.'],
    buttock: ['No heavy hip work. Figure-four stretches and rest instead.', 'See a doctor if pain shoots below the knee, or the leg is numb or weak.'],
    thighF: ['No deep knee bends or long squats.', 'See a doctor if one leg is swollen, or it hurts too much to walk.'],
    thighB: ['No strong stretching or lifting for the back of the leg.', 'Get help today if one leg is swollen, warm or red. It can be a blood clot.'],
    groin: ['No wide squats. Light, supported opening only.', 'See a doctor if it started with a pop, or you see a lump or bruise.'],
    knee: ['No kneeling and no deep bends. Slow thigh work that supports the joint instead.', 'Get help today if you can’t put weight on it, it is badly swollen, or it is hot and red.'],
    calf: ['No heel raises or strong stretching.', 'Get help today if one calf is swollen, warm or red. It can be a blood clot.'],
    foot: ['No tiptoes or one-leg balances.', 'Get help today if you can’t put weight on it, or it is badly swollen after a twist or fall.']
  };
})();
