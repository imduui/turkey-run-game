// Gobble's Great Escape — sound, synthesized live with WebAudio.
// One job: every blip and jingle, made from oscillators, no audio files.

export function createSound() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, when = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(gain);
    gain.connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    setMuted(m) {
      muted = m;
    },
    get muted() {
      return muted;
    },
    click() {
      tone(660, 0.07, 'triangle', 0.12);
    },
    jump() {
      tone(280, 0.16, 'square', 0.08, 0, 620);
    },
    corn() {
      tone(880, 0.08, 'sine', 0.14);
      tone(1318, 0.1, 'sine', 0.12, 0.07);
    },
    feather() {
      tone(523, 0.09, 'sine', 0.14);
      tone(659, 0.09, 'sine', 0.14, 0.08);
      tone(784, 0.14, 'sine', 0.14, 0.16);
    },
    hit() {
      noise(0.22, 0.25);
      tone(140, 0.25, 'sawtooth', 0.16, 0, 60);
    },
    gobble() {
      // The turkey's own two-note gobble: a low wobble, twice.
      tone(190, 0.09, 'sawtooth', 0.1, 0, 120);
      tone(170, 0.09, 'sawtooth', 0.1, 0.12, 110);
    },
    caught() {
      tone(392, 0.18, 'triangle', 0.16);
      tone(311, 0.18, 'triangle', 0.16, 0.16);
      tone(233, 0.34, 'triangle', 0.16, 0.32);
    },
    escaped() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((f, i) => tone(f, 0.16, 'triangle', 0.15, i * 0.11));
      tone(1319, 0.3, 'sine', 0.12, 0.46);
    },
  };
}
