// Tiny WebAudio blips, synthesized on the spot — no sound files, no network.
// The context is created on the first user gesture, so a quiet page never
// complains; a game with no gesture stays silent.
export function createAudio() {
  let context = null;

  function ensure() {
    if (context === null) {
      try {
        context = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        context = null;
      }
    }
    if (context !== null && context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, when, dur, type, gain) {
    const ctx = ensure();
    if (ctx === null) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ctx.currentTime + when);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(ctx.currentTime + when);
    osc.stop(ctx.currentTime + when + dur + 0.02);
  }

  return {
    unlock() { ensure(); },
    correct() { tone(660, 0, 0.12, 'sine', 0.12); tone(880, 0.07, 0.14, 'sine', 0.12); },
    wrong() { tone(140, 0, 0.25, 'sawtooth', 0.08); },
    word() {
      tone(523, 0, 0.12, 'triangle', 0.12);
      tone(659, 0.09, 0.12, 'triangle', 0.12);
      tone(784, 0.18, 0.2, 'triangle', 0.12);
    },
    over() { tone(392, 0, 0.25, 'triangle', 0.12); tone(262, 0.22, 0.4, 'triangle', 0.12); },
  };
}
