/* sound.js: the spoken guide, a soft chime, and keeping the screen awake during a session. */
(function () {
  'use strict';
  const Y = globalThis.Y, So = Y.Sound = {}, synth = globalThis.speechSynthesis;
  let ac = null, lock = null, wantLock = false; So.canSpeak = !!synth && 'SpeechSynthesisUtterance' in globalThis;

  // English voices on this device; the natural-sounding ones first
  So.voices = () => { if (!synth) return []; const me = (navigator.language || 'en-US').toLowerCase(); return synth.getVoices().filter(v => /^en/i.test(v.lang)).map(v => [v, (/premium|enhanced|natural/i.test(v.name) ? 3 : 0) + (v.lang.toLowerCase().replace('_', '-') === me ? 2 : 0) + (/samantha|karen|moira|tessa|daniel|rishi|serena|kate|ava|allison/i.test(v.name) ? 1.5 : 0) + (v.default ? 0.5 : 0) - (/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i.test(v.name) ? 6 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]); };
  const voice = () => { const all = So.voices(), n = Y.Store.data.voiceName; return all.find(v => v.name === n) || all[0] || null; };
  // Phones only allow sound after a tap, so this runs from the Start button
  So.unlock = () => {
    try { const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (C && !ac) ac = new C(); if (ac && ac.state !== 'running') ac.resume(); } catch (e) { ac = null; }
    if (So.canSpeak) try { synth.cancel(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } catch (e) { }
  };
  So.say = (t, o = {}) => {
    if (!So.canSpeak || (!Y.Store.data.voice && !o.force) || !t) return;
    try { if (!o.add) synth.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/’/g, "'")), v = voice(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US'; u.rate = o.rate || 0.95; synth.speak(u); } catch (e) { }
  };
  So.hush = () => { if (So.canSpeak) try { synth.cancel(); } catch (e) { } };
  // A small singing-bowl tone: a few partials that fade at different speeds
  So.chime = (hz = 528, len = 1.8, vol = 0.16) => {
    if (!ac || !Y.Store.data.chime || ac.state !== 'running') return; const t = ac.currentTime;
    for (const [k, a, d] of [[1, 1, 1], [2.71, 0.32, 0.6], [5.2, 0.12, 0.35]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz * k; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * a, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len * d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len * d + 0.05); }
  };
  So.tick = () => So.chime(880, 0.25, 0.07);
  // Keep the screen on while a session runs. Answers false where the phone does not allow it.
  So.awake = async on => { wantLock = on; if (!on) { if (lock) try { await lock.release(); } catch (e) { } lock = null; return true; } if (!navigator.wakeLock) return false; try { lock = await navigator.wakeLock.request('screen'); return true; } catch (e) { return false; } };
  if (globalThis.document) document.addEventListener('visibilitychange', () => { if (!document.hidden && wantLock) { So.awake(true); if (ac && ac.state !== 'running') try { ac.resume().catch(() => { }); } catch (e) { } } if (document.hidden) So.hush(); });
})();
