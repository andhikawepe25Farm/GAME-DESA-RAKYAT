class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08, slideTo?: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playTap() {
    this.playTone(520, 0.07, 'triangle', 0.06, 620);
  }

  playPickup() {
    this.playTone(340, 0.11, 'sine', 0.08, 560);
  }

  playDrop() {
    this.playTone(440, 0.13, 'triangle', 0.09, 220);
  }

  playHarvest() {
    this.playTone(523.25, 0.12, 'triangle', 0.08);
    setTimeout(() => this.playTone(659.25, 0.14, 'triangle', 0.08), 70);
    setTimeout(() => this.playTone(783.99, 0.18, 'triangle', 0.09), 140);
  }

  playCoin() {
    this.playTone(880, 0.09, 'sine', 0.07);
    setTimeout(() => this.playTone(1174.66, 0.16, 'sine', 0.08), 65);
  }

  playBedug() {
    this.playTone(115, 0.48, 'sine', 0.18, 52);
  }

  playMorningChime() {
    // Pentatonic slendro-inspired chime
    const notes = [440, 493.88, 587.33, 659.25, 880];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.24, 'triangle', 0.06), i * 85);
    });
  }
}

export const soundEngine = new SoundEngine();
