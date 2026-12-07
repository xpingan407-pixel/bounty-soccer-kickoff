export function createSound() {
  let ctx, master, muted = false, crowdNodes = [];
  const init = () => {
    if (!ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.18;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  };
  const noise = (c, duration, frequency, q = 0.7) => {
    const n = Math.ceil(c.sampleRate * duration), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = frequency; f.Q.value = q;
    s.connect(f); f.connect(master); s.start(); s.stop(c.currentTime + duration);
    return { s, f };
  };
  const tone = (c, frequency, start, duration, type = 'sine', volume = 0.3) => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(frequency, start);
    g.gain.setValueAtTime(volume, start); g.gain.exponentialRampToValueAtTime(0.001, start + duration);
    o.connect(g); g.connect(master); o.start(start); o.stop(start + duration);
    return o;
  };
  const api = {
    kick() { try {
      const c = init(); if (!c || muted) return;
      const t = c.currentTime, burst = noise(c, 0.11, 1500);
      const g = c.createGain(); g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.2);
    } catch (_) {} },
    goal() { try {
      const c = init(); if (!c || muted) return;
      const t = c.currentTime;
      [523.25, 659.25, 783.99].forEach((f, i) => tone(c, f, t + i * 0.17, 0.48, 'sine', 0.24));
      const { s, f } = noise(c, 1.25, 900, 0.35), g = c.createGain();
      f.disconnect(); f.connect(g); g.connect(master);
      g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.16, t + 0.35); g.gain.exponentialRampToValueAtTime(0.001, t + 1.25);
    } catch (_) {} },
    whistle() { try {
      const c = init(); if (!c || muted) return;
      const t = c.currentTime;
      [0, 0.22].forEach((delay) => {
        const o = c.createOscillator(), g = c.createGain(), start = t + delay;
        o.type = 'square'; o.frequency.value = 2100; o.frequency.setValueAtTime(2100, start);
        const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 7; lg.gain.value = 90;
        l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0.12, start); g.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
        o.connect(g); g.connect(master); l.start(start); o.start(start); l.stop(start + 0.17); o.stop(start + 0.17);
      });
    } catch (_) {} },
    crowd() { try {
      if (crowdNodes.length) { crowdNodes.forEach(n => { try { n.stop(); } catch (_) {} }); crowdNodes = []; return; }
      const c = init(); if (!c || muted) return;
      const { s, f } = noise(c, 30, 420, 0.25), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
      f.disconnect(); f.connect(g); g.connect(master); g.gain.value = 0.045;
      l.frequency.value = 0.22; lg.gain.value = 0.025; l.connect(lg); lg.connect(g.gain); l.start();
      crowdNodes = [s, l];
    } catch (_) {} },
    setMuted(value) { try { muted = !!value; if (master) master.gain.setTargetAtTime(muted ? 0 : 0.18, ctx.currentTime, 0.02); } catch (_) {} }
  };
  return api;
}
