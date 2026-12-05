// Synthesizes a warm, offline lo-fi ambient pad + soft rain soundscape via Web Audio API.
// Never autoplays; only initializes AudioContext upon explicit user play action.

const CHORD_PROGRESSION: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [164.81, 196.0, 246.94, 293.66], // Em7
  [146.83, 220.0, 261.63, 329.63], // Dm9
  [130.81, 196.0, 246.94, 329.63], // Cmaj7
];

export class AmbientSoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private chordTimer: number | null = null;
  private chordIndex = 0;
  private playing = false;
  private volume = 0.45;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private startRainLayer(ctx: AudioContext, destination: AudioNode): void {
    if (this.rainSource) return;

    const bufferSize = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Smooth brown/pink-filtered noise for cozy rain texture
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 2.4;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(880, ctx.currentTime);

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(140, ctx.currentTime);

    const rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(0.24, ctx.currentTime);

    source.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(rainGain);
    rainGain.connect(destination);

    source.start();
    this.rainSource = source;
  }

  private playWarmChord(ctx: AudioContext, destination: AudioNode): void {
    const chord = CHORD_PROGRESSION[this.chordIndex % CHORD_PROGRESSION.length];
    this.chordIndex += 1;

    const now = ctx.currentTime;
    const duration = 5.4;

    const chordFilter = ctx.createBiquadFilter();
    chordFilter.type = 'lowpass';
    chordFilter.frequency.setValueAtTime(640, now);

    const chordGain = ctx.createGain();
    chordGain.gain.setValueAtTime(0.0001, now);
    chordGain.gain.linearRampToValueAtTime(0.11, now + 1.4);
    chordGain.gain.linearRampToValueAtTime(0.08, now + 3.6);
    chordGain.gain.linearRampToValueAtTime(0.0001, now + duration);

    chordFilter.connect(chordGain);
    chordGain.connect(destination);

    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(idx % 2 === 0 ? -3 : 3, now);

      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.22 / chord.length, now);

      osc.connect(voiceGain);
      voiceGain.connect(chordFilter);

      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }

  public async start(initialVolume: number): Promise<void> {
    this.volume = initialVolume;
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (!this.masterGain) return;

    this.startRainLayer(ctx, this.masterGain);

    if (this.chordTimer === null) {
      this.playWarmChord(ctx, this.masterGain);
      this.chordTimer = window.setInterval(() => {
        if (this.playing && this.ctx && this.masterGain) {
          this.playWarmChord(this.ctx, this.masterGain);
        }
      }, 4600);
    }

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.65);
    this.playing = true;
  }

  public stop(): void {
    this.playing = false;
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.35);

      const currentCtx = this.ctx;
      window.setTimeout(() => {
        if (!this.playing && currentCtx.state === 'running') {
          currentCtx.suspend().catch(() => undefined);
        }
      }, 380);
    }
  }

  public setVolume(nextVolume: number): void {
    this.volume = nextVolume;
    if (this.ctx && this.masterGain && this.playing) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(nextVolume, now + 0.08);
    }
  }

  public destroy(): void {
    this.playing = false;
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.rainSource) {
      try {
        this.rainSource.stop();
      } catch {
        // Already stopped
      }
      this.rainSource = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
      this.masterGain = null;
    }
  }
}
