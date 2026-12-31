/* tell.js: she says, or types, where it is sore in her own words, and gets moves that help.
   The words are understood here on the phone. Turning speech into words is done by the phone's own dictation. */
(function () {
  'use strict';
  const Y = globalThis.Y, { Planner: P, Guide: G, Store } = Y, L = Y.Tell = {};

  // ---------------------------------------------------------------- understanding a sentence
  // The first match wins, so the longer names come before the shorter ones they contain
  const WORDS = [
    [['upperback'], 'upper back|middle of (?:my|the) back|mid(?:dle)? back|between (?:my |the )?shoulder ?blades?|shoulder ?blades?'],
    [['lowback'], 'lower back|low back|small of my back|tail ?bone|lumbar'],
    [['thighB'], 'backs? of (?:my |the |both |each )*(?:left |right )?(?:upper )?(?:thighs?|legs?)|ham ?strings?'],
    [['calf'], 'backs? of (?:my |the |both )*(?:left |right )?lower legs?|calf|calfs|calves|shins?|lower legs?'],
    [['groin'], 'inner thighs?|inside of (?:my |the )?(?:left |right )?thighs?|groins?'],
    [['thighF'], '(?:fronts? of (?:my |the |both )*(?:left |right )?)?thighs?|quads?|quadriceps'],
    [['arm'], 'upper arms?|fore ?arms?|elbows?|biceps?|triceps?|arms?'],
    [['neck'], 'neck'], [['shoulder'], 'shoulders?'], [['chest'], 'chest|breast ?bone|ribs?'],
    [['belly'], 'belly|stomach|tummy|abdomen|abs|core'],
    [['wrist'], 'wrists?|hands?|fingers?|thumbs?'],
    [['buttock'], 'buttocks?|butt|bum|bottom|glutes?|backside|sciatica'],
    [['hip'], 'hips?'], [['knee'], 'knees?|knee ?caps?'], [['foot'], 'foot|feet|ankles?|heels?|toes?|arch(?:es)?'],
    [['thighF', 'thighB'], 'legs?'], [['lowback'], 'back|spine']
  ].map(([z, r]) => [z, new RegExp(`\\b(?:${r})\\b`, 'g')]);
  const PAINFUL = /\b(sharp|stabbing|severe|terribl[ey]|awful(?:ly)?|horribl[ey]|unbearabl[ey]|excruciating|agony|killing me|very painful|really painful|so painful|painful|swollen|numb|numbness|tingl\w+|burning|can(?:no|')?t (?:move|bend|lift|straighten|walk|stand)|(?:very|really|so) bad(?:ly)?|(?:a lot of|bad|strong) pain|hurts? (?:a lot|so much|badly))\b/;
  const MILD = /\b(a little|a bit|little bit|slight(?:ly)?|mild(?:ly)?|somewhat|kind of|tired)\b/, STRONG = /\b(very|quite|really|so|extremely|pretty|super)\b/, STIFF = /\b(stiff\w*|tight\w*|tense|tension|tired|knots?|locked)\b/, SORE = /\b(sore\w*|ach\w+|hurt\w*|pains?|painful|bother\w*|trouble|cramp\w*)\b/;
  const FINE = /\b(?:is|are|'s|feels?|feeling)\s+(?:(?:much|all|now|totally|completely|so much)\s+)*(?:better|fine|ok|okay|good|great|healed)\b|\b(?:not|isn't|aren't|no longer|doesn't|don't|no)\s+(?:(?:my|have|any|really|at all|feel|be|in|the|left|right)\s+)*(?:sore\w*|hurt\w*|pains?|painful|ach\w+|stiff\w*|tight\w*)\b/;
  const URGENT = /\b(can(?:no|')?t breathe|short(?:ness)? of breath|breathless\w*|trouble breathing|dizz\w+|faint\w*|passed out)\b/;
  // [text] -> what she meant. Everything is optional.
  L.parse = text => {
    let t = ' ' + String(text || '').toLowerCase().replace(/[’`]/g, "'").replace(/cannot/g, "can't").replace(/\b(\w+n)t\b(?=\s)/g, (w, a) => /^(isn|aren|doesn|don|can)$/.test(a) ? a + "'t" : w).replace(/\s+/g, ' ') + ' ';
    t = t.replace(/\b(right now|all right|right away|right here|what's left|the right (?:exercises?|moves?|thing))\b/g, m => ' '.repeat(m.length));
    t = t.replace(/\b(left and (?:my |the )?right|right and (?:my |the )?left)\b(?= \w+s\b)/g, 'both').replace(/\b(make|help|get|want|let)\b([^.,;!?]*?)\b(?:feel|be|get)?\s*better\b/g, '$1$2');
    const o = { sore: {}, clear: [], open: {}, asked: [] }, found = [];
    let rest = t; for (const [zs, re] of WORDS) rest = rest.replace(re, (m, ...a) => { const at = a[a.length - 2]; found.push({ zs, at, end: at + m.length, side: /\bleft\b/.test(m) ? 'L' : /\bright\b/.test(m) ? 'R' : '', many: /s$|feet|calves/.test(m) }); return ' '.repeat(m.length); });
    found.sort((a, b) => a.at - b.at);
    if (URGENT.test(t)) o.urgent = true;
    const cuts = []; t.replace(/[.,;!?]|\bbut\b|\bthough\b|\bwhile\b|\band (?=(?:my|the|also)\b)|\band (?=(?:left|right)\b)/g, (m, ...a) => { cuts.push(a[a.length - 2]); return m; });
    const span = f => { let s = 0, e = t.length; for (const c of cuts) { if (c <= f.at) s = c; else if (c >= f.end) { e = c; break; } } return [s, e]; };
    // "my left hip and right knee are sore": a part of the sentence with no feeling in it borrows the next one, or the one before
    const feel = s => { if (FINE.test(s)) return 0; if (PAINFUL.test(s)) return 3; const st = STIFF.test(s), so = SORE.test(s); if (!st && !so) return null; return MILD.test(s) ? 1 : STRONG.test(s) ? 2 : so ? 2 : 1; };
    const parts = found.map(f => { const [s, e] = span(f), c = t.slice(s, e); return { f, s, e, c, lv: feel(c), stiff: STIFF.test(c) }; });
    parts.forEach((p, i) => {
      let lv = p.lv, stiff = p.stiff; if (lv === null) { const n = parts.slice(i + 1).find(q => q.lv !== null) || parts.slice(0, i).reverse().find(q => q.lv !== null); lv = n ? n.lv : feel(t) || 1; stiff = n ? n.stiff : STIFF.test(t); }
      if (p.lv === null) { if (/\b(does|do|is|are)\s*$/.test(p.c)) lv = lv || 2; else if (/\b(doesn't|don't|isn't|aren't)\s*$/.test(p.c)) lv = 0; else if (!lv && /^\s*(but|though|while)\b/.test(p.c)) lv = 1; }
      const mates = parts.filter(q => q.s === p.s && q !== p), from = Math.max(p.s, ...mates.filter(q => q.f.end <= p.f.at).map(q => q.f.end)), to = Math.min(p.e, ...mates.filter(q => q.f.at >= p.f.end).map(q => q.f.at));
      const pre = t.slice(from, p.f.at), post = t.slice(p.f.end, to), L1 = /\bleft\b/, R1 = /\bright\b/, B1 = /\bboth\b/, last = /.*\b(left|right|both)\b/.exec(pre), after = /\b(left|right|both)\b/.exec(mates.some(q => q.f.at >= p.f.end) ? '' : post);
      const w = p.f.side || (L1.test(pre) && R1.test(pre) || B1.test(pre) ? 'B' : last ? (last[1] === 'left' ? 'L' : 'R') : after ? (after[1] === 'left' ? 'L' : after[1] === 'right' ? 'R' : 'B') : '');
      for (const b of p.f.zs) {
        const keys = !Y.Muscles.ZONES[b][1] ? [b] : w === 'L' ? [b + 'L'] : w === 'R' ? [b + 'R'] : [b + 'L', b + 'R'], v = b === 'chest' && lv && /\b(tight\w*|heavy|heaviness|pressure|pains?|painful|hurts?|squeez\w+)\b/.test(p.c) ? 3 : lv;
        for (const k of keys) if (v === 0) { o.clear.push(k); delete o.sore[k]; } else { o.sore[k] = Math.max(v, o.sore[k] || 0); if (b !== 'chest' || v < 3) o.asked.push(k); }
        if (v && !w && Y.Muscles.ZONES[b][1] && !p.f.many) o.unsure = b;
      }
    });
    // she asks what helps, so a sore area is opened up; "go easy" or "rest" keeps it spared
    const easy = /\b(go easy|easy on|rest(?: it)?|avoid|careful|protect|spare|leave (?:it|out))\b/.test(t); for (const k in o.sore) o.open[k] = !easy && o.sore[k] < 3 && P.canOpen(P.base(k));
    if (!found.length && /\b(nothing(?: is|'s)? (?:sore|hurts?)|not sore|no (?:pain|soreness)|all better|feel(?:ing)? (?:fine|good|great|better)|i'm (?:fine|good|okay|ok))\b/.test(t)) o.none = true;
    const m = /\b(10|ten|20|twenty|30|thirty)[ -]?min/.exec(t); if (m) o.mins = { 10: 10, ten: 10, 20: 20, twenty: 20, 30: 30, thirty: 30 }[m[1]];
    if (/\b(dumb ?bells?|weights)\b/.test(t)) o.weights = !/\b(no|without|not|don't)\b[^.,]*\b(dumb ?bells?|weights)\b/.test(t);
    if (/\b(strength\w*|stronger)\b/.test(t)) o.goal = /\b(stretch\w*|flexib\w*)\b/.test(t) ? 'both' : 'strength'; else if (/\bflexib\w*\b/.test(t)) o.goal = 'flex';
    o.any = found.length > 0 || !!(o.urgent || o.none || o.mins || o.goal || 'weights' in o); return o;
  };

  // ---------------------------------------------------------------- a short session made only of what helps those areas
  L.quick = (keys, c) => {
    const lv = P.levels(c.sore), hard = Math.max(0, ...Object.values(lv)), goal = hard > 2 ? 'ease' : 'flex'; c = { ...c, goal, mins: 10 }; const zones = [...new Set(keys.map(P.base))], op = P.opened(c), used = new Set(), items = [];
    const rate = (id, z) => (G[id].help[z] || 0) * 2 - Object.keys(lv).reduce((t, k) => t + (G[id].load[k] || 0) * lv[k] * 0.4, 0) + (op[z] && G[id].kind !== 'strength' ? 0.5 : 0) + zones.filter(k => k !== z && (G[id].help[k] || 0) >= 2).length;
    const best = (z, min) => Object.keys(G).filter(id => !used.has(id) && G[id].kind !== 'rest' && (G[id].help[z] || 0) >= min && !(G[id].brisk && hard > 1) && !(G[id].kind === 'strength' && (hard > 1 || min < 2)) && !P.blocked(id, c, lv)).sort((a, b) => rate(b, z) - rate(a, z))[0];
    for (let k = 0; k < 4 && items.length < 5; k++) for (const z of zones) { if (items.length >= 5) break; const id = best(z, 2) || (k < 2 && best(z, 1)); if (id) { used.add(id); items.push(P.item(id, c, 'main')); } }
    const at = { stand: 1, kneel: 2, floor: 3 }; items.sort((a, b) => at[G[a.id].pos] - at[G[b.id].pos]); const plan = { items, left: [], goal, mins: 10, zones, title: 'For ' + names(keys) }; plan.total = P.total(plan); return plan;
  };
  const names = L.names = keys => { const by = {}; for (const k of keys) by[k] = 1; return P.list([...new Set(keys.map(P.base))].map(b => P.your(b, by))).replace(/ and your /, ' and '); };

  // ---------------------------------------------------------------- the screen
  if (!globalThis.document) return;
  const { Sound, UI: U } = Y, { esc, icon, $ } = U, Rec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
  const ASK = ['My left hip is stiff', 'My lower back is a little sore', 'Both shoulders feel tight'];
  L.open = (done, start) => {
    let rec = null, timer = 0, plan = null, heard = '';
    const d = U.sheet(`<h2>Where is it sore?</h2><div class="hear" hidden><i></i><p role="status"></p></div>
      <form class="say"><label class="find"><input id="say" type="text" placeholder="My left hip is stiff" aria-label="Tell me where it’s sore" autocomplete="off" enterkeyhint="go"></label><button class="btn main">Show me</button></form>
      <p class="hint" id="how" hidden></p><div id="reply"><p>Say it your own way, such as:</p><div class="chips">${ASK.map(t => `<button class="chip" data-eg>${t}</button>`).join('')}</div></div>
      ${Rec ? `<button class="btn wide" data-mic>${icon('mic')}<span>Speak again</span></button>` : ''}`, { label: 'Tell me where it’s sore', cls: 'tell', onclose: () => { quiet(); Sound.hush(); setTimeout(() => { if (!Y.Player.active()) Sound.release(); }, 300); done(); } });
    const box = $('#say', d), hear = $('.hear', d), mic = $('[data-mic]', d), hint = t => { const n = $('#how', d); n.hidden = !t; n.textContent = t || ''; };
    const quiet = () => { clearTimeout(timer); const r = rec; rec = null; if (r) try { r.onend = r.onerror = r.onresult = null; r.abort(); } catch (e) { } hear.hidden = true; if (mic) mic.hidden = false; };
    const byKeys = why => { quiet(); hint(why === 'quiet' ? 'I didn’t hear anything. Speak again, or type it above.' : 'To speak, tap the box above, then the microphone on the keyboard. When your words appear, tap Show me.'); if (why !== 'quiet' && mic) mic.hidden = true; };
    const listen = () => {
      quiet(); hint(''); Sound.hush(); if (!Rec) return byKeys('no'); Sound.ready(); heard = '';
      const r = rec = new Rec(); r.lang = /^en/i.test(navigator.language || '') ? navigator.language : 'en-US'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1; let began = false;
      // the phone may first ask for permission, so the short wait begins only once it is really listening
      const wait = ms => { clearTimeout(timer); timer = setTimeout(() => { if (rec === r && !heard) byKeys(began ? 'quiet' : 'no'); }, ms); };
      r.onstart = r.onaudiostart = () => { if (began || rec !== r) return; began = true; wait(9000); };
      r.onresult = e => { heard = [...e.results].map(x => x[0].transcript).join(' ').trim(); box.value = heard; clearTimeout(timer); timer = setTimeout(() => { try { r.stop(); } catch (x) { } end(); }, e.results[e.results.length - 1].isFinal ? 500 : 2500); };
      const end = () => { if (rec !== r) return; const got = heard; quiet(); if (got) answer(got); else byKeys(began ? 'quiet' : 'no'); };
      r.onend = end; r.onerror = e => { if (rec !== r) return; if (heard) return end(); byKeys(e.error === 'no-speech' || e.error === 'aborted' ? 'quiet' : 'no'); };
      hear.hidden = false; $('p', hear).textContent = 'Listening. Tell me where it’s sore.'; if (mic) mic.hidden = true; try { r.start(); } catch (e) { return byKeys('no'); }
      if (!began) wait(60000);
    };
    const reply = (html, say) => { $('#reply', d).innerHTML = html; if (say) { Sound.unlock(); Sound.say(say); } };
    const eg = `<div class="chips">${ASK.map(t => `<button class="chip" data-eg>${t}</button>`).join('')}</div>`;
    function answer(text) {
      hint(''); plan = null; const o = L.parse(text), s = Store.data, day = Store.day(); if (mic) $('span', mic).textContent = 'Speak again';
      if (o.urgent || o.sore.chest === 3) { if (o.sore.chest) Store.save({ sore: { ...s.sore, chest: 3 }, soreDay: day }); return reply(`<div class="card alarm" role="alert"><h2>${icon('shield')}Please don’t exercise now</h2><p>${P.ADVICE.chest[1]} <b>If that fits, call your emergency number now</b> (112, 911 or 999).</p><p>Feeling faint, dizzy or short of breath also means stop, sit down and get help.</p></div>`, 'Please don’t exercise now. If you have chest pain, or can’t breathe well, call your emergency number.'); }
      if (!o.any) return reply(`<p>I didn’t catch a body part in “${esc(text)}”. Try one of these, or say it again.</p>${eg}`, 'Sorry, I didn’t catch where. Try again.');
      const patch = {}; if (o.mins) patch.mins = o.mins; if ('weights' in o) patch.weights = o.weights; if (o.goal) { patch.goal = o.goal; patch.goalDay = day; }
      const sore = o.none ? {} : { ...s.sore, ...o.sore }, open = { ...s.open }; for (const k of o.clear) delete sore[k]; for (const k in o.open) if (o.open[k]) open[k] = true; else delete open[k]; s.open = open; if (o.none || o.clear.length || o.asked.length) { patch.sore = sore; patch.soreDay = day; } Store.save(patch);
      if (!o.asked.length) return reply(`<p><b>${o.none || o.clear.length ? 'Good to hear.' : 'Done.'}</b> Today’s session is changed to suit.</p><button class="btn main big wide" data-full>${icon('play')}Start today’s session</button>`, 'Done. Today’s session is changed to suit.');
      const c = Store.ctx(), keys = [...new Set(o.asked)], who = names(keys), bad = keys.filter(k => c.sore[k] === 3); plan = L.quick(keys, c); const n = plan.items.length, mins = Math.max(1, Math.round(plan.total / 60)), level = bad.length ? 3 : Math.max(...keys.map(k => c.sore[k]));
      const got = `<div class="chips">${keys.map(k => `<span class="chip s${c.sore[k]}"><b>${U.zoneName(k)}</b> ${U.LEVEL[c.sore[k]]}</span>`).join('')}</div>${o.unsure ? '<p class="small">Only one side? Say left or right.</p>' : ''}`;
      const warn = bad.length ? `<div class="card warn"><p>${icon('shield')}<span>${[...new Set(bad.map(k => P.ADVICE[P.base(k)][1]))].join(' ')}</span></p></div>` : '';
      if (!n) return reply(`${got}${warn}<p>Nothing here is gentle enough for ${who} today, so rest it. The full session leaves it out.</p><button class="btn wide" data-full>${icon('play')}Session that rests it</button>`, `Best to rest ${who} today.`);
      reply(`${got}${warn}<h3>${n === 1 ? 'This can help' : `These ${n} can help`}</h3><div class="opts">${plan.items.map(it => `<div class="row"><a href="#move-${it.id}" data-see>${U.pic(it.id)}<span class="txt"><b>${G[it.id].name}</b><small>${U.dose(it)}</small><em class="ease">${esc(it.why)}</em></span></a></div>`).join('')}</div>
        <button class="btn main big wide" data-quick>${icon('play')}Start these, ${mins} minute${mins === 1 ? '' : 's'}</button><button class="btn wide" data-full>Full session that suits it</button>`,
        `For ${who}, ${level === 3 ? 'only very gentle moves. ' : ''}${n === 1 ? 'try ' : `here ${n === 1 ? 'is' : 'are'} ${n} moves. `}${P.list(plan.items.slice(0, 3).map(it => G[it.id].name))}${n > 3 ? ', and more' : ''}. Press start when you’re ready.`);
      $('.in', d).scrollTop = 0;
    }
    $('form', d).addEventListener('submit', e => { e.preventDefault(); quiet(); const t = box.value.trim(); if (t) { box.blur(); answer(t); } else box.focus(); });
    d.addEventListener('click', e => { const b = e.target.closest('button, a'); if (!b) return; const q = b.dataset;
      if ('mic' in q) listen(); else if ('eg' in q) { quiet(); box.value = b.textContent; answer(b.textContent); } else if ('see' in q) d.shut(); else if ('quick' in q) { const p = plan; d.shut(); start(p); } else if ('full' in q) { d.shut(); start(null); } });
    box.addEventListener('focus', () => { if (rec) quiet(); }); if (Rec) listen(); else byKeys('no');
  };
})();
