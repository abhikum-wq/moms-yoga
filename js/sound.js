/* sound.js: the spoken guide, a soft chime, and keeping the screen awake during a session. */
(function () {
  'use strict';
  const Y = globalThis.Y, So = Y.Sound = {}, synth = globalThis.speechSynthesis;
  let ac = null, lock = null, wantLock = false; So.canSpeak = !!synth && 'SpeechSynthesisUtterance' in globalThis;

  // English voices on this device; the natural-sounding ones first
  So.voices = () => { if (!synth) return []; const me = (navigator.language || 'en-US').toLowerCase(); return synth.getVoices().filter(v => /^en/i.test(v.lang)).map(v => [v, (/premium|enhanced|natural/i.test(v.name) ? 3 : 0) + (v.lang.toLowerCase().replace('_', '-') === me ? 2 : 0) + (/samantha|karen|moira|tessa|daniel|rishi|serena|kate|ava|allison/i.test(v.name) ? 1.5 : 0) + (v.default ? 0.5 : 0) - (/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i.test(v.name) ? 6 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]); };
  const voice = () => { const all = So.voices(), n = Y.Store.data.voiceName; return all.find(v => v.name === n) || all[0] || null; };
  // Phones only allow sound after a tap, so this runs from the Start button and from every tap during a session.
  // "playback" lets the bell sound even when the phone's silent switch is on; older iPhones need something playing for that.
  let quiet = null;
  const silence = () => { const n = 4000, b = new DataView(new ArrayBuffer(44 + n)), w = (o, s) => { for (let i = 0; i < s.length; i++) b.setUint8(o + i, s.charCodeAt(i)); }; w(0, 'RIFF'); b.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); w(36, 'data'); b.setUint32(40, n, true); for (let i = 0; i < n; i++) b.setUint8(44 + i, 128); return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); };
  So.unlock = () => {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; else if (/iPhone|iPad|iPod/.test(navigator.userAgent)) { if (!quiet) { quiet = new Audio(silence()); quiet.loop = true; } if (quiet.paused) quiet.play().catch(() => { }); } } catch (e) { /* the bell then follows the silent switch */ }
    try { const C = globalThis.AudioContext || globalThis.webkitAudioContext; if (C && !ac) ac = new C(); if (ac && ac.state !== 'running') ac.resume().catch(() => { }); } catch (e) { ac = null; }
  };
  // Before listening: the microphone needs the ordinary sound mode, and a silent word inside this tap lets the voice answer later
  So.ready = () => { try { if (quiet) quiet.pause(); if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) { } if (So.canSpeak && Y.Store.data.voice && !synth.speaking && !synth.pending) try { const u = new SpeechSynthesisUtterance('.'); u.volume = 0; synth.speak(u); } catch (e) { } };
  // Give the speaker back to music and other apps once the session is over
  So.release = () => { try { if (quiet) quiet.pause(); if (navigator.audioSession) navigator.audioSession.type = 'auto'; } catch (e) { } };

  // The voice. iPhones drop a sentence that is spoken straight after another was cancelled, and sometimes never report that one
  // has ended. So the app keeps its own line of sentences, leaves a short gap after a cancel, and tries again when nothing is heard.
  let line = [], now = null, gap = 0, guard = 0, misses = 0; So.failed = false; So.onfail = null;
  if (synth) try { synth.getVoices(); } catch (e) { }   // some phones load the voices only when asked
  const pump = () => { if (now || gap || !line.length) return; speak(line.shift()); };
  function speak(m) {
    clearTimeout(guard); now = m; m.heard = false;
    const u = m.u = new SpeechSynthesisUtterance(m.t.replace(/’/g, "'")), v = m.plain ? null : voice(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-US'; u.rate = m.rate; u.volume = 1;
    const over = () => { if (now === m && m.u === u) { clearTimeout(guard); now = null; pump(); } };
    u.onstart = () => { if (now === m && m.u === u) { m.heard = true; misses = 0; So.failed = false; } }; u.onend = over; u.onerror = () => { if (now === m && m.u === u && !m.heard && !m.again) retry(m); else over(); };
    try { synth.resume(); synth.speak(u); } catch (e) { now = null; return; }
    guard = setTimeout(() => { if (now !== m) return; if (!m.heard && !synth.speaking) return retry(m); guard = setTimeout(() => { if (now === m) { stop(); pump(); } }, 2500 + m.t.length * 110); }, 1600);
  }
  function retry(m) { // once more, with the phone's own voice
    clearTimeout(guard); now = null; if (m.again) { if (++misses >= 2 && !So.failed) { So.failed = true; if (So.onfail) So.onfail(); } return pump(); }
    stop(); m.again = m.plain = true; line.unshift(m); pump();
  }
  const stop = () => { clearTimeout(guard); now = null; try { synth.cancel(); } catch (e) { } clearTimeout(gap); gap = setTimeout(() => { gap = 0; pump(); }, 120); };
  So.say = (t, o = {}) => {
    if (!So.canSpeak || (!Y.Store.data.voice && !o.force) || !t) return;
    if (!o.add) { line = []; if (now || synth.speaking || synth.pending) stop(); } line.push({ t, rate: o.rate || 0.95 }); pump();   // when nothing is being said it speaks at once, still inside the tap
  };
  So.hush = () => { line = []; if (So.canSpeak && (now || synth.speaking || synth.pending)) stop(); };
  // A small singing-bowl tone: a few partials that fade at different speeds
  So.chime = (hz = 528, len = 1.8, vol = 0.4) => {
    if (!ac || !Y.Store.data.chime || ac.state !== 'running') return; const t = ac.currentTime;
    for (const [k, a, d] of [[1, 1, 1], [2.71, 0.32, 0.6], [5.2, 0.12, 0.35]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz * k; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * a, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len * d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len * d + 0.05); }
  };
  So.tick = () => So.chime(880, 0.25, 0.2);
  // Keep the screen on while a session runs. Answers false where the phone does not allow it.
  So.awake = async on => { wantLock = on; if (!on) { if (lock) try { await lock.release(); } catch (e) { } lock = null; return true; } if (!navigator.wakeLock) return false; try { lock = await navigator.wakeLock.request('screen'); return true; } catch (e) { return false; } };
  if (globalThis.document) document.addEventListener('visibilitychange', () => { if (!document.hidden && wantLock) { So.awake(true); if (ac && ac.state !== 'running') try { ac.resume().catch(() => { }); } catch (e) { } } if (document.hidden) So.hush(); });
})();
