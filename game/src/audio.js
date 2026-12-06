// All sound is synthesized with WebAudio oscillators and filtered noise —
// no audio files, no network. Wind hums, the bell tolls, clicks answer the
// mouse, and a small melody loops under the storm. Mute lives here too.
export function createAudio() {
  let ctx = null;
  let master = null;
  let windGain = null;
  let musicTimer = null;
  let muted = false;
  let started = false;

  // A simple sea-shanty-ish loop in A minor, one note at a time.
  const MELODY = [220, 261.63, 329.63, 392, 329.63, 261.63, 220, 196, 220, 261.63, 329.63, 392, 440, 392, 329.63, 261.63];
  const NOTE_SECONDS = 0.42;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
    } catch {
      return false;
    }
    return true;
  }

  function tone(freq, seconds, type, volume, when = 0) {
    if (!ensure() || muted) return;
    try {
      const t0 = ctx.currentTime + when;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      gain.gain.setValueAtTime(0, t0);
      gain.gain.linearRampToValueAtTime(volume, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t0);
      osc.stop(t0 + seconds + 0.05);
    } catch {
      // Sound is garnish; a failed note never stops the game.
    }
  }

  function startWind() {
    if (!ensure() || started) return;
    started = true;
    try {
      const length = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;
      windGain = ctx.createGain();
      windGain.gain.value = muted ? 0 : 0.05;
      source.connect(filter);
      filter.connect(windGain);
      windGain.connect(master);
      source.start();
      // Slow swell: the wind breathes in and out.
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.02;
      lfo.connect(lfoGain);
      lfoGain.connect(windGain.gain);
      lfo.start();
    } catch {
      // Wind failing is fine; the game stays silent but playable.
    }
  }

  function startMusic() {
    if (musicTimer !== null) return;
    let step = 0;
    musicTimer = window.setInterval(() => {
      if (muted) return;
      const note = MELODY[step % MELODY.length];
      tone(note, NOTE_SECONDS * 1.6, 'triangle', 0.05);
      if (step % 4 === 0) tone(note / 2, NOTE_SECONDS * 2.4, 'sine', 0.04);
      step += 1;
    }, NOTE_SECONDS * 1000);
  }

  return {
    unlock() {
      if (ensure()) {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        startWind();
        startMusic();
      }
    },
    click() {
      tone(660, 0.08, 'square', 0.06);
    },
    pickup() {
      tone(523.25, 0.12, 'sine', 0.09);
      tone(783.99, 0.18, 'sine', 0.09, 0.09);
    },
    unlockDoor() {
      tone(180, 0.15, 'square', 0.08);
      tone(240, 0.2, 'square', 0.08, 0.12);
    },
    bell() {
      tone(392, 1.4, 'sine', 0.12);
      tone(392.9, 1.4, 'sine', 0.06);
      tone(587.33, 0.9, 'sine', 0.05, 0.02);
    },
    chime() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.5, 'sine', 0.08, i * 0.09));
    },
    matchStrike() {
      tone(1200, 0.06, 'sawtooth', 0.05);
      tone(880, 0.3, 'sine', 0.07, 0.05);
    },
    setMuted(value) {
      muted = value;
      if (master) master.gain.value = muted ? 0 : 0.5;
      if (windGain) windGain.gain.value = muted ? 0 : 0.05;
    },
    isMuted() {
      return muted;
    },
  };
}
