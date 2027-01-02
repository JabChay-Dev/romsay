/**
 * Optional zero-dependency soft bell chime using the Web Audio API.
 * Never loads external audio assets and fails silently if unsupported or blocked.
 */

let sharedContext = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedContext) {
    sharedContext = new AudioCtx();
  }
  if (sharedContext.state === 'suspended') {
    sharedContext.resume().catch(() => {});
  }
  return sharedContext;
}

/**
 * Play a gentle warm singing-bowl style chime.
 * @param {'timer' | 'cycle'} [kind]
 */
export function playGentleChime(kind = 'timer') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = kind === 'timer' ? [523.25, 659.25] : [392.0];

    notes.forEach((frequency, index) => {
      const start = now + index * 0.22;
      const duration = kind === 'timer' ? 1.9 : 1.1;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(kind === 'timer' ? 0.08 : 0.035, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.05);
    });
  } catch {
    // Ignore autoplay/device audio errors cleanly.
  }
}
