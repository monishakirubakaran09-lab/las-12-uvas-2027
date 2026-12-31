/**
 * Synthesizes a delicate celestial bell/chime sound using the Web Audio API.
 * Plays ONLY after explicit user interaction and respects the mute toggle.
 */
class ChimeAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  setMuted(value) {
    this.muted = Boolean(value);
  }

  isMuted() {
    return this.muted;
  }

  /**
   * Plays a gentle harmonic clock chime. Pitch rises subtly across grapes 1–12.
   */
  playChime(grapeIndex = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Soft pentatonic-inspired harmonic climb across the 12 months
    const baseFreqs = [
      523.25, 554.37, 587.33, 622.25, 659.25, 698.46,
      739.99, 783.99, 830.61, 880.0, 932.33, 1046.5,
    ];
    const fundamental = baseFreqs[grapeIndex % baseFreqs.length];

    const partials = [
      { ratio: 1, gain: 0.14, decay: 2.3 },
      { ratio: 2, gain: 0.055, decay: 1.5 },
      { ratio: 3.01, gain: 0.025, decay: 0.9 },
    ];

    partials.forEach(({ ratio, gain, decay }) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(fundamental * ratio, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain, now + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(env);
      env.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + decay + 0.05);
    });
  }

  /** Plays a soft celebratory chord when all 12 wishes are completed */
  playCelebration() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    [0, 4, 7, 11].forEach((offset, idx) => {
      setTimeout(() => this.playChime(offset), idx * 170);
    });
  }
}

export const chimeAudio = new ChimeAudio();
