type ToneType = 'tap' | 'discover' | 'unlock' | 'error' | 'alert';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private ambientGain: GainNode | null = null;
  private ambientRunning = false;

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

  syncAmbient(enabled: boolean) {
    if (!enabled) {
      if (this.ambientGain && this.ctx) {
        this.ambientGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.25);
      }
      return;
    }

    const ctx = this.getContext();
    if (!ctx) return;

    if (!this.ambientRunning) {
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(210, ctx.currentTime);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(73.42, ctx.currentTime); // D2

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(110.35, ctx.currentTime); // A2 با کمی دی‌تیون برای حس معلق

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.14, ctx.currentTime);
      lfoGain.gain.setValueAtTime(55, ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(master);
      master.connect(ctx.destination);

      osc1.start();
      osc2.start();
      lfo.start();

      this.ambientGain = master;
      this.ambientRunning = true;
    }

    if (this.ambientGain) {
      this.ambientGain.gain.setTargetAtTime(0.035, ctx.currentTime, 0.6);
    }
  }

  play(type: ToneType, enabled: boolean) {
    if (!enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    this.syncAmbient(true);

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