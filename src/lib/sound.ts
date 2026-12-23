/**
 * Motor de Audio Cinemático Anime / Fighting Game con Web Audio API.
 * Impactos con sub-bass, acordes metálicos, power-ups y fanfarrias épicas sin archivos externos.
 */

class CinematicSoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(val: boolean): void {
    this.muted = val;
    if (val) this.stopLobbyMusic();
  }

  private playSynth(
    freq: number,
    duration: number,
    type: OscillatorType = 'sawtooth',
    volume = 0.08,
    delay = 0,
    slideToFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideToFreq), now + duration);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3400, now);
    filter.frequency.exponentialRampToValueAtTime(600, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private playBassBoom(delay = 0, intensity = 0.22): void {
    this.playSynth(135, 0.34, 'sine', intensity, delay, 32);
    this.playSynth(90, 0.22, 'triangle', intensity * 0.6, delay, 28);
  }

  public playClick(): void {
    // Sleek anime UI metallic select
    this.playSynth(720, 0.06, 'triangle', 0.09, 0, 1180);
    this.playSynth(1440, 0.05, 'sine', 0.05, 0.02);
  }

  public playJoin(): void {
    // Fighter locked-in power-up chord
    this.playBassBoom(0, 0.16);
    this.playSynth(330, 0.2, 'sawtooth', 0.07, 0.02, 660);
    this.playSynth(523.25, 0.24, 'triangle', 0.09, 0.08);
    this.playSynth(783.99, 0.32, 'sawtooth', 0.08, 0.14);
    this.playSynth(1046.5, 0.38, 'sine', 0.09, 0.18);
  }

  public playSubmit(): void {
    // Anime lock-in slash
    this.playSynth(440, 0.09, 'sawtooth', 0.08, 0, 880);
    this.playSynth(880, 0.16, 'triangle', 0.09, 0.06, 1320);
  }

  public playTick(urgent = false): void {
    if (urgent) {
      this.playBassBoom(0, 0.12);
      this.playSynth(920, 0.08, 'sawtooth', 0.09, 0, 620);
    } else {
      this.playSynth(520, 0.05, 'triangle', 0.05);
    }
  }

  public playAlarm(): void {
    // Dramatic anime villain/impostor siren + bass impact
    this.playBassBoom(0, 0.24);
    for (let i = 0; i < 3; i++) {
      this.playSynth(620, 0.18, 'sawtooth', 0.09, i * 0.24, 340);
      this.playSynth(310, 0.18, 'sawtooth', 0.07, i * 0.24 + 0.04, 190);
    }
  }

  public playClash(): void {
    // Fighting game K.O. / VS impact explosion
    this.playBassBoom(0, 0.3);
    this.playSynth(260, 0.16, 'sawtooth', 0.12, 0, 55);
    this.playSynth(1200, 0.12, 'sawtooth', 0.08, 0.02, 220);
    this.playSynth(523.25, 0.25, 'sawtooth', 0.08, 0.14);
    this.playSynth(783.99, 0.35, 'sawtooth', 0.09, 0.2);
  }

  public playReveal(): void {
    // Dramatic anime cut-in whoosh + chord
    this.playBassBoom(0, 0.18);
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      this.playSynth(n, 0.24, 'sawtooth', 0.07, idx * 0.07);
    });
  }

  public playFanfare(): void {
    // Epic anime victory brass fanfare
    this.playBassBoom(0, 0.24);
    this.playBassBoom(0.42, 0.26);
    const melody: [number, number, number][] = [
      [523.25, 0.16, 0],
      [659.25, 0.16, 0.13],
      [783.99, 0.16, 0.26],
      [1046.5, 0.42, 0.4],
      [880.0, 0.16, 0.72],
      [1046.5, 0.65, 0.88],
    ];
    for (const [f, d, t] of melody) {
      this.playSynth(f, d, 'sawtooth', 0.075, t);
      this.playSynth(f / 2, d + 0.08, 'triangle', 0.07, t);
    }
  }

  public playCue(cue: string): void {
    switch (cue) {
      case 'join':
        this.playJoin();
        break;
      case 'alarm':
        this.playAlarm();
        break;
      case 'clash':
        this.playClash();
        break;
      case 'reveal':
        this.playReveal();
        break;
      case 'fanfare':
        this.playFanfare();
        break;
      default:
        this.playClick();
    }
  }

  /** Música épica de selección de personajes (synth-rock navideño enérgico) */
  public isMusicPlaying(): boolean {
    return this.musicTimer !== null;
  }

  public toggleLobbyMusic(): boolean {
    if (this.musicTimer !== null) {
      this.stopLobbyMusic();
      return false;
    }
    if (this.muted) this.muted = false;
    // Pulso épico tipo pantalla de selección de personajes anime
    const bassLine = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
    const leadLine = [
      440, 0, 523.25, 587.33, 659.25, 0, 587.33, 523.25,
      440, 0, 659.25, 783.99, 880, 0, 783.99, 659.25,
    ];
    this.musicStep = 0;
    this.musicTimer = window.setInterval(() => {
      if (this.muted) return;
      const b = bassLine[this.musicStep % bassLine.length];
      const l = leadLine[this.musicStep % leadLine.length];
      this.playSynth(b, 0.19, 'sawtooth', 0.04, 0);
      if (this.musicStep % 2 === 0) {
        this.playSynth(b / 2, 0.18, 'sine', 0.08, 0, 38);
      }
      if (l > 0) {
        this.playSynth(l, 0.22, 'triangle', 0.045, 0);
      }
      this.musicStep++;
    }, 210);
    return true;
  }

  public stopLobbyMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sound = new CinematicSoundEngine();
