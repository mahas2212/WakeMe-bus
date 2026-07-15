/**
 * A self-contained, loud, attention-grabbing siren built purely with the
 * Web Audio API — no external mp3 assets required. Two oscillators sweep
 * back and forth in pitch to mimic an emergency alarm tone.
 */
class AlarmEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private lfo: OscillatorNode | null = null;
  private playing = false;

  private ensureContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) throw new Error('Web Audio API is not supported');
      this.ctx = new AudioCtx();
    }
    return this.ctx;
  }

  isPlaying(): boolean {
    return this.playing;
  }

  /**
   * Unlock Web Audio while handling a user gesture. Browsers can otherwise
   * refuse to start the siren later when it is triggered by a GPS update.
   */
  async prepare(): Promise<void> {
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') await ctx.resume();
  }

  start(volume = 0.85): void {
    if (this.playing) return;
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') void ctx.resume();

    const master = ctx.createGain();
    master.gain.value = Math.min(1, Math.max(0, volume));
    master.connect(ctx.destination);
    this.masterGain = master;

    // Carrier oscillator that will be pitch-swept by the LFO.
    const carrier = ctx.createOscillator();
    carrier.type = 'square';
    carrier.frequency.value = 880;

    const carrierGain = ctx.createGain();
    carrierGain.gain.value = 0.5;
    carrier.connect(carrierGain).connect(master);

    // LFO sweeps the carrier frequency between two tones, siren-style.
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 1.6; // sweeps per second
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 260; // sweep depth in Hz
    lfo.connect(lfoGain).connect(carrier.frequency);

    // Second harmonic layer for extra urgency/loudness.
    const harmonic = ctx.createOscillator();
    harmonic.type = 'sawtooth';
    harmonic.frequency.value = 440;
    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.3;
    harmonic.connect(harmonicGain).connect(master);
    lfoGain.connect(harmonic.frequency);

    carrier.start();
    harmonic.start();
    lfo.start();

    this.oscillators = [carrier, harmonic];
    this.lfo = lfo;
    this.playing = true;
  }

  setVolume(volume: number): void {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.min(1, Math.max(0, volume));
    }
  }

  stop(): void {
    if (!this.playing) return;
    this.oscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        /* already stopped */
      }
    });
    if (this.lfo) {
      try {
        this.lfo.stop();
        this.lfo.disconnect();
      } catch {
        /* already stopped */
      }
    }
    this.oscillators = [];
    this.lfo = null;
    this.playing = false;
  }
}

export const alarmEngine = new AlarmEngine();

/** Trigger device vibration in a repeating urgent pattern, if supported. */
export function vibrateAlarmPattern(): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate([400, 200, 400, 200, 400, 400, 800]);
  }
}

export function stopVibration(): void {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    navigator.vibrate(0);
  }
}
