type ToneType = 'tap' | 'discover' | 'unlock' | 'error' | 'alert';

class SoundEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  play(type: ToneType, enabled: boolean) {
    if (!enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const beep = (
      freq: number,
      start: number,
      duration: number,
      gainVal: number,
      wave: OscillatorType = 'sine'
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(gainVal, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration);
    };

    if (type === 'tap') {
      beep(520, now, 0.04, 0.04, 'triangle');
    } else if (type === 'discover') {
      beep(587, now, 0.12, 0.06);
      beep(880, now + 0.09, 0.18, 0.06);
    } else if (type === 'unlock') {
      beep(440, now, 0.1, 0.06);
      beep(554, now + 0.09, 0.1, 0.06);
      beep(659, now + 0.18, 0.22, 0.07);
    } else if (type === 'error') {
      beep(190, now, 0.14, 0.06, 'sawtooth');
      beep(150, now + 0.11, 0.16, 0.05, 'sawtooth');
    } else if (type === 'alert') {
      beep(980, now, 0.09, 0.07, 'sine');
      beep(1320, now + 0.12, 0.16, 0.08, 'sine');
    }
  }
}

export const sound = new SoundEngine();