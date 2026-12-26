/* you.js: her details: health conditions, how active she is, voice and text size, and when to stop. */
(function () {
  'use strict';
  const Y = globalThis.Y, { Store, Guide: G, Sound, UI: U } = Y, { esc, el, $, $$, icon } = U, Yo = Y.You = {};
  const ACTIVE = [['0', 'Just starting', 'Little exercise lately'], ['1', 'Fairly active', 'I move most weeks'], ['2', 'Very active', 'I exercise most days']];
  const band = l => l < 0.5 ? 0 : l < 1.5 ? 1 : 2;
  const radios = (name, rows, v) => rows.map(([k, a, b]) => `<label><input type="radio" name="${name}" id="${name}-${k}" value="${k}"${String(v) === k ? ' checked' : ''}><span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span></label>`).join('');
  const toggle = (id, on, a, b) => `<label class="sw"><span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span><input type="checkbox" role="switch" id="${id}"${on ? ' checked' : ''}><i></i></label>`;
  const cares = d => Object.entries(Y.CARE).map(([k, [a, b]]) => toggle('care-' + k, d.care.includes(k), a, b)).join('');
  const STOP = `<ul class="ticks no"><li>${icon('close')}<span>Chest pain or tightness, or unusual breathlessness</span></li><li>${icon('close')}<span>Feeling faint, dizzy or sick</span></li><li>${icon('close')}<span>Sharp or sudden pain, or pain that spreads</span></li><li>${icon('close')}<span>Numbness, tingling or a limb that feels weak</span></li></ul>`;
  const NOTE = 'This app gives general guidance. It can’t examine you or replace your doctor. If you have a heart condition, had surgery or a fall lately, or are not sure, ask your doctor before you begin.';

  // Changes are saved as she makes them
  function change(e) {
    const t = e.target, d = Store.data; if (t.id.startsWith('care-')) { const k = t.id.slice(5); Store.save({ care: t.checked ? [...new Set([...d.care, k])] : d.care.filter(x => x !== k) }); }
    else if (t.name === 'active') Store.save({ level: +t.value }); else if (t.id === 'floor') Store.save({ floor: t.checked }); else if (t.id === 'voice') { Store.save({ voice: t.checked }); if (!t.checked) Sound.hush(); }
    else if (t.id === 'chime') Store.save({ chime: t.checked }); else if (t.id === 'wait') Store.save({ wait: t.checked }); else if (t.name === 'size') { Store.save({ size: +t.value }); Y.App.size(); } else if (t.id === 'voiceName') { Store.save({ voiceName: t.value }); test(); }
  }
  const ACCENT = { us: 'American', gb: 'British', au: 'Australian', in: 'Indian', ie: 'Irish', za: 'South African', ca: 'Canadian', nz: 'New Zealand', scotland: 'Scottish' }, accent = v => ACCENT[v.lang.split(/[-_]/)[1]?.toLowerCase()] || v.lang;
  const test = () => { Sound.unlock(); Sound.say('Breathe in. And slowly breathe out.', { force: true }); };

  // Before the very first session: only what the plan needs to be safe
  Yo.first = done => {
    const d = Store.data, s = U.sheet(`<h2>Before the first session</h2><p>So that every move suits you.</p>${Store.brief ? '<p class="small">Shown inside another website like this, the app forgets your answers when Safari closes, and asks again next time.</p>' : Store.tab ? '<p class="hint"><b>Put the app on your home screen first.</b> In Safari, tap Share, then Add to Home Screen, and open it from there. In Safari itself, your answers and progress can be forgotten after a week without use.</p>' : ''}<fieldset class="goals three"><legend>How active are you?</legend>${radios('active', ACTIVE, band(d.level))}</fieldset>
      <h3>Anything to be careful with?</h3>${cares(d)}${toggle('floor', d.floor, 'I can get down to the floor and up again', 'Turn off to stay on a chair and standing')}
      <h3>Stop straight away if you notice</h3>${STOP}<p class="small">${NOTE}</p><button class="btn main big wide" data-go>${icon('play')}I understand, start</button>`, { label: 'Before the first session', cls: 'tall' });
    s.addEventListener('change', change); s.addEventListener('click', e => { if (e.target.closest('[data-go]')) { Store.save({ setup: true }); s.shut(1); done(); } });
  };

  Yo.render = main => {
    const d = Store.data, vs = Sound.voices(), root = el(`<section class="page you"><div class="head"><button class="round" data-back aria-label="Back">${icon('back')}</button><h1>About you</h1></div>
      <label class="field">Your name <input id="name" type="text" maxlength="30" autocomplete="given-name" value="${esc(d.name)}"></label>
      <fieldset class="goals three"><legend>How active are you?</legend>${radios('active', ACTIVE, band(d.level))}</fieldset><p class="small">Your answers after each session move this up or down by themselves.</p>
      <h2>Be careful with</h2>${cares(d)}${toggle('floor', d.floor, 'I can get down to the floor and up again', 'Turn off to stay on a chair and standing')}
      <h2>During a session</h2>${toggle('voice', d.voice, 'Spoken guide', Sound.canSpeak ? '' : 'This browser has no voice')}${toggle('chime', d.chime, 'Soft bell', '')}${toggle('wait', d.wait, 'Wait for me', 'Each move starts when you tap')}
      ${vs.length ? `<label class="field">Voice <select id="voiceName">${vs.slice(0, 12).map(v => `<option value="${esc(v.name)}"${v.name === d.voiceName ? ' selected' : ''}>${esc(v.name.replace(/\s*\(.*\)$/, ''))} (${esc(accent(v))})</option>`).join('')}</select></label>` : ''}<button class="btn" data-test>${icon('sound')}Hear the voice</button><p class="small">No sound? Turn the volume up, and check that the phone isn’t on silent.</p>
      <fieldset class="seg size"><legend>Text size</legend>${[[1, 'Normal'], [1.15, 'Large'], [1.3, 'Largest']].map(([v, t], i) => `<label><input type="radio" name="size" id="size-${i}" value="${v}"${d.size === v ? ' checked' : ''}><span style="font-size:${v}em">${t}</span></label>`).join('')}</fieldset>
      ${d.hide.length ? `<h2>Moves you’ve hidden</h2><div class="grid2">${d.hide.map(id => `<button class="chip" data-unhide="${id}">${icon('plus')}${G[id].name}</button>`).join('')}</div>` : ''}
      <h2>Stop straight away if you notice</h2>${STOP}<p>Chest pain that doesn’t ease with rest is an emergency: call 112, 911 or 999. For anything else on this list, rest and speak to a doctor.</p><p class="small">${NOTE}</p>
      <h2>Your information</h2><p>${Store.brief ? 'What you enter isn’t sent anywhere. But while the app is shown inside another website, as on claude.ai, your phone forgets it all when Safari closes. Opened at its own web address, the app remembers.' : Store.tab ? 'What you enter stays on this phone and isn’t sent anywhere. But Safari can forget it if you don’t open the app for a week. To keep it, tap Share in Safari, then Add to Home Screen, and always open the app from there. It starts fresh there, so do this early.' : 'What you enter stays in this browser on this phone. It isn’t sent anywhere, so it doesn’t follow you to another phone.'}</p><button class="btn" data-erase>${icon('trash')}Erase everything</button>
      <details class="left"><summary>Where the safety rules come from</summary><ul class="src">${[['Yoga and thin bones, Mayo Clinic', 'https://newsnetwork.mayoclinic.org/discussion/people-with-osteoporosis-should-avoid-certain-spinal-poses-in-yoga-mayo-clinic-study-says'], ['Yoga, US National Institutes of Health', 'https://files.nccih.nih.gov/yoga-ebook-2024-01-508.pdf'], ['Head-down poses and eye pressure, PLOS ONE', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4689525'], ['Yoga and blood pressure, Harvard Health', 'https://www.health.harvard.edu/heart-health/yoga-and-high-blood-pressure'], ['After a hip replacement, MedlinePlus', 'https://medlineplus.gov/ency/patientinstructions/000171.htm'], ['How much activity, World Health Organization', 'https://www.who.int/europe/news-room/fact-sheets/item/physical-activity'], ['How long to stretch, Harvard Health', 'https://www.health.harvard.edu/staying-healthy/take-time-to-stretch'], ['Exercising when sore, Cleveland Clinic', 'https://health.clevelandclinic.org/should-you-workout-when-sore'], ['Back pain, NHS', 'https://www.nhs.uk/conditions/back-pain/'], ['Knee pain, NHS', 'https://www.nhs.uk/symptoms/knee-pain/'], ['Blood clots in the leg, NHS', 'https://www.nhs.uk/conditions/deep-vein-thrombosis-dvt/'], ['Chest pain, NHS', 'https://www.nhs.uk/symptoms/chest-pain/']].map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul></details></section>`);
    main.replaceChildren(root); root.addEventListener('change', change); root.addEventListener('input', e => { if (e.target.id === 'name') Store.save({ name: e.target.value.trim() }); });
    root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const q = b.dataset;
      if ('back' in q) { if (Y.App.came) history.back(); else location.hash = 'today'; } else if ('test' in q) test(); else if (q.unhide) { Store.save({ hide: Store.data.hide.filter(x => x !== q.unhide) }); const y = scrollY; Yo.render(main); scrollTo(0, y); }
      else if ('erase' in q) { const s = U.sheet('<h2>Erase everything?</h2><p>Your name, settings, sore spots and progress will be gone for good.</p><div class="pair"><button class="btn" data-close>Keep it</button><button class="btn main" data-yes>Erase</button></div>', { label: 'Erase everything' }); s.addEventListener('click', x => { if (x.target.closest('[data-yes]')) { Store.reset(); s.shut(); Y.App.size(); location.hash = 'today'; U.toast('Everything is erased'); } }); } });
  };
})();
