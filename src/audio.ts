/**
 * Procedural Web Audio synthesizer for Bustling Brew Cafe:
 * - Warm bossa-nova cafe background loop (rhodes chords, upright bass, soft shaker)
 * - Crisp cafe SFX: steam puff, cup clink, coin chime, door bell, VIP fanfare, prep tap, ready ding, low-patience alert, angry leave, upgrade chime
 */
export class CafeAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private muted = false;
  private bgmTimer: number | null = null;
  private step = 0;
  private unlocked = false;

  public unlock(): void {
    if (this.unlocked && this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.7;
      this.masterGain.connect(this.ctx.destination);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = 0.24;
      this.bgmGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.65;
      this.sfxGain.connect(this.masterGain);

      this.unlocked = true;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.startBgm();
    } catch {
      // Ignore audio errors in headless environments
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.7, this.ctx.currentTime, 0.03);
    }
    return this.muted;
  }

  private startBgm(): void {
    if (this.bgmTimer !== null) return;
    // Warm cozy cafe chord progression (Cmaj7 -> Am7 -> Dm7 -> G7) at ~108 BPM (eighth notes ~ 277ms)
    const chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [293.66, 349.23, 440.0, 523.25], // Dm7
      [246.94, 293.66, 349.23, 392.0], // G7
    ];
    const bassNotes = [130.81, 110.0, 146.83, 98.0];
    const melody = [
      523.25, 0, 659.25, 587.33, 0, 493.88, 523.25, 0,
      440.0, 0, 523.25, 659.25, 0, 587.33, 523.25, 0,
      587.33, 0, 698.46, 659.25, 0, 523.25, 440.0, 0,
      493.88, 0, 587.33, 523.25, 392.0, 0, 440.0, 0,
    ];

    this.bgmTimer = window.setInterval(() => {
      if (!this.ctx || !this.bgmGain || this.muted || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const bar = Math.floor(this.step / 8) % 4;
      const beatInBar = this.step % 8;

      // Soft bossa chord pluck on steps 0, 3, 6
      if (beatInBar === 0 || beatInBar === 3 || beatInBar === 6) {
        const chord = chords[bar];
        for (const freq of chord) {
          this.playTone(freq, 'triangle', 0.28, 0.07, now, this.bgmGain);
        }
      }

      // Warm upright bass on steps 0 and 4
      if (beatInBar === 0 || beatInBar === 4) {
        const b = beatInBar === 0 ? bassNotes[bar] : bassNotes[bar] * 1.5;
        this.playTone(b, 'sine', 0.34, 0.16, now, this.bgmGain);
      }

      // Light cafe marimba melody
      const melFreq = melody[this.step % melody.length];
      if (melFreq > 0) {
        this.playTone(melFreq, 'sine', 0.18, 0.09, now, this.bgmGain);
      }

      // Soft brushed shaker on even beats
      if (beatInBar % 2 === 0) {
        this.playNoise(0.04, 4800, 0.03, now, this.bgmGain);
      }

      this.step = (this.step + 1) % 32;
    }, 275);
  }

  private playTone(
    freq: number,
    type: OscillatorType,
    duration: number,
    volume: number,
    startTime: number,
    dest: AudioNode,
    endFreq?: number
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playNoise(
    duration: number,
    filterFreq: number,
    volume: number,
    startTime: number,
    dest: AudioNode
  ): void {
    if (!this.ctx) return;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);
    filter.Q.setValueAtTime(1.2, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(startTime);
    noise.stop(startTime + duration + 0.02);
  }

  public playSteamPuff(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playNoise(0.26, 2600, 0.22, now, this.sfxGain);
    this.playTone(420, 'sine', 0.1, 0.08, now, this.sfxGain, 680);
  }

  public playCupClink(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playTone(1320, 'sine', 0.12, 0.16, now, this.sfxGain);
    this.playTone(1980, 'triangle', 0.1, 0.1, now + 0.03, this.sfxGain);
  }

  public playCoinChime(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playTone(880, 'sine', 0.14, 0.22, now, this.sfxGain);
    this.playTone(1108.73, 'sine', 0.16, 0.22, now + 0.07, this.sfxGain);
    this.playTone(1318.51, 'triangle', 0.24, 0.18, now + 0.14, this.sfxGain);
  }

  public playDoorBell(isVip = false): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    if (isVip) {
      this.playTone(659.25, 'triangle', 0.16, 0.24, now, this.sfxGain);
      this.playTone(783.99, 'triangle', 0.16, 0.24, now + 0.1, this.sfxGain);
      this.playTone(987.77, 'triangle', 0.18, 0.24, now + 0.2, this.sfxGain);
      this.playTone(1318.51, 'sine', 0.36, 0.26, now + 0.3, this.sfxGain);
    } else {
      this.playTone(1046.5, 'sine', 0.22, 0.18, now, this.sfxGain);
      this.playTone(1567.98, 'sine', 0.28, 0.14, now + 0.06, this.sfxGain);
    }
  }

  public playPrepStart(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playTone(340, 'triangle', 0.08, 0.16, now, this.sfxGain, 480);
  }

  public playOrderReady(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playTone(784, 'sine', 0.14, 0.2, now, this.sfxGain);
    this.playTone(1174.66, 'sine', 0.22, 0.2, now + 0.08, this.sfxGain);
  }

  public playLowPatience(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playTone(520, 'sine', 0.1, 0.12, now, this.sfxGain, 460);
    this.playTone(460, 'sine', 0.1, 0.12, now + 0.12, this.sfxGain, 420);
  }

  public playCustomerAngry(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    this.playTone(280, 'sawtooth', 0.18, 0.12, now, this.sfxGain, 170);
    this.playTone(200, 'sawtooth', 0.22, 0.12, now + 0.14, this.sfxGain, 130);
  }

  public playUpgrade(): void {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 'triangle', 0.18, 0.22, now + i * 0.07, this.sfxGain!);
    });
  }

  public destroy(): void {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
