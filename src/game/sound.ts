import { GameOptions } from './types';

type ArenaSoundKey =
  // Genuine Quake / Counter-Strike Quake Announcer MP3 clips
  | 'first_blood'
  | 'double_kill'
  | 'triple_kill'
  | 'multi_kill'
  | 'ultra_kill'
  | 'mega_kill'
  | 'monster_kill'
  | 'killing_spree'
  | 'dominating'
  | 'rampage'
  | 'unstoppable'
  | 'wicked_sick'
  | 'godlike'
  | 'holy_shit'
  | 'prepare'
  | 'victory'
  | 'defeat'
  | 'boss_laugh'
  | 'impressive'
  // Genuine Counter-Strike Warcraft 3 FT Mod (war3ft) WAV clips
  | 'wc3_levelup'
  | 'wc3_tome'
  | 'wc3_pickup'
  | 'wc3_blink'
  | 'wc3_lightning'
  | 'wc3_resurrect'
  | 'wc3_shield'
  | 'wc3_impale'
  | 'wc3_divineshield'
  | 'wc3_missile_launch'
  | 'wc3_missile_hit';

const SOUND_URLS: Record<ArenaSoundKey, string> = {
  // Authentic Quake / CS Quake Sounds
  first_blood: '/sounds/quake_firstblood.mp3',
  double_kill: '/sounds/quake_doublekill.mp3',
  triple_kill: '/sounds/quake_triplekill.mp3',
  multi_kill: '/sounds/quake_multikill.mp3',
  ultra_kill: '/sounds/quake_ultrakill.mp3',
  mega_kill: '/sounds/quake_megakill.mp3',
  monster_kill: '/sounds/quake_monsterkill.mp3',
  killing_spree: '/sounds/quake_killingspree.mp3',
  dominating: '/sounds/quake_dominating.mp3',
  rampage: '/sounds/quake_rampage.mp3',
  unstoppable: '/sounds/quake_unstoppable.mp3',
  wicked_sick: '/sounds/quake_wickedsick.mp3',
  godlike: '/sounds/quake_godlike.mp3',
  holy_shit: '/sounds/quake_holyshit.mp3',
  prepare: '/sounds/quake_prepareforbattle.mp3',
  victory: '/sounds/quake_flawlessvictory.mp3',
  defeat: '/sounds/quake_humiliatingdefeat.mp3',
  boss_laugh: '/sounds/quake_haha.mp3',
  impressive: '/sounds/quake_impressive.mp3',

  // Authentic Counter-Strike Warcraft 3 (War3FT) Mod Sounds
  wc3_levelup: '/sounds/wc3_levelupcaster.wav',
  wc3_tome: '/sounds/wc3_tomes.wav',
  wc3_pickup: '/sounds/wc3_pickupitem.wav',
  wc3_blink: '/sounds/wc3_blinkarrival.wav',
  wc3_lightning: '/sounds/wc3_lightningbolt.wav',
  wc3_resurrect: '/sounds/wc3_resurrecttarget.wav',
  wc3_shield: '/sounds/wc3_spellshieldimpact1.wav',
  wc3_impale: '/sounds/wc3_impalehit.wav',
  wc3_divineshield: '/sounds/wc3_divineshield.wav',
  wc3_missile_launch: '/sounds/wc3_possessionmissilelaunch1.wav',
  wc3_missile_hit: '/sounds/wc3_possessionmissilehit1.wav',
};

/**
 * Authentic Quake + Counter-Strike Warcraft 3 Mod (War3FT) Audio Engine:
 * - Preloads and decodes real Quake / CS Quake Announcer MP3 clips
 *   (First Blood, Double Kill, Triple Kill, Multi Kill, Ultra Kill, Mega Kill,
 *    Monster Kill, Killing Spree, Dominating, Rampage, Unstoppable, Wicked Sick,
 *    Godlike, Holy Shit, Prepare for Battle, Flawless Victory, Humiliating Defeat, Evil Laugh)
 * - Combines them with genuine Counter-Strike Warcraft 3 FT mod WAV recordings
 *   (Hero Level-Up, Tome of Power Upgrade, Item Pickup, Blink Arrival, Chain Lightning,
 *    Resurrection Heal, Spell Shield Bounce, Impale Fortress Impact, Divine Shield).
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterComp: DynamicsCompressorNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private ambienceRunning = false;
  private chimeTimer: number | null = null;

  private rawBuffers = new Map<ArenaSoundKey, ArrayBuffer>();
  private decodedBuffers = new Map<ArenaSoundKey, AudioBuffer>();
  private loadingKeys = new Set<ArenaSoundKey>();
  private activeAnnouncerSource: AudioBufferSourceNode | null = null;
  private activeAnnouncerHtml: HTMLAudioElement | null = null;
  private announcerBusyUntil = 0;
  private preloadStarted = false;

  private muted = false;
  private sfxVolume = 0.85;
  private ambienceVolume = 0.5;

  private lastShotTime = 0;
  private lastHitTime = 0;
  private lastPickupTime = 0;
  private lastFortressHitTime = 0;
  private shotPitchIndex = 0;

  public applyOptions(
    opts: Pick<GameOptions, 'muted' | 'sfxVolume' | 'ambienceVolume'>
  ): void {
    this.muted = opts.muted;
    this.sfxVolume = Math.max(0, Math.min(1, opts.sfxVolume));
    this.ambienceVolume = Math.max(0, Math.min(1, opts.ambienceVolume));
    this.syncGainNodes();
    if (this.activeAnnouncerHtml) {
      this.activeAnnouncerHtml.volume = this.muted ? 0 : this.sfxVolume;
    }
  }

  private syncGainNodes(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.sfxGain) {
      const target = this.muted ? 0 : this.sfxVolume;
      this.sfxGain.gain.cancelScheduledValues(now);
      this.sfxGain.gain.setTargetAtTime(target, now, 0.03);
    }
    if (this.ambienceGain) {
      const target = this.muted ? 0 : this.ambienceVolume * 0.22;
      this.ambienceGain.gain.cancelScheduledValues(now);
      this.ambienceGain.gain.setTargetAtTime(target, now, 0.08);
    }
  }

  private ensureContext(): AudioContext | null {
    try {
      if (!this.ctx && typeof window !== 'undefined') {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();

          this.masterComp = this.ctx.createDynamicsCompressor();
          this.masterComp.threshold.value = -12;
          this.masterComp.knee.value = 18;
          this.masterComp.ratio.value = 3.5;
          this.masterComp.attack.value = 0.004;
          this.masterComp.release.value = 0.16;
          this.masterComp.connect(this.ctx.destination);

          this.sfxGain = this.ctx.createGain();
          this.sfxGain.gain.value = this.muted ? 0 : this.sfxVolume;
          this.sfxGain.connect(this.masterComp);

          this.ambienceGain = this.ctx.createGain();
          this.ambienceGain.gain.value = this.muted ? 0 : this.ambienceVolume * 0.22;
          this.ambienceGain.connect(this.masterComp);
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      if (!this.preloadStarted) {
        this.preloadStarted = true;
        this.preloadAllClips();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /** Preload and decode all bundled Quake & CS WC3 mod audio clips */
  public preloadAllClips(): void {
    const keys = Object.keys(SOUND_URLS) as ArenaSoundKey[];
    for (const key of keys) {
      void this.loadClip(key);
    }
  }

  private async loadClip(key: ArenaSoundKey): Promise<AudioBuffer | null> {
    if (this.decodedBuffers.has(key)) {
      return this.decodedBuffers.get(key) ?? null;
    }
    if (this.loadingKeys.has(key)) return null;
    this.loadingKeys.add(key);

    try {
      let raw = this.rawBuffers.get(key);
      if (!raw) {
        const res = await fetch(SOUND_URLS[key]);
        if (!res.ok) return null;
        raw = await res.arrayBuffer();
        this.rawBuffers.set(key, raw);
      }

      if (this.ctx) {
        const decoded = await this.ctx.decodeAudioData(raw.slice(0));
        this.decodedBuffers.set(key, decoded);
        return decoded;
      }
      return null;
    } catch {
      return null;
    } finally {
      this.loadingKeys.delete(key);
    }
  }

  public isAnnouncerPlaying(): boolean {
    return (
      this.activeAnnouncerSource !== null ||
      (this.activeAnnouncerHtml !== null && !this.activeAnnouncerHtml.paused) ||
      performance.now() < this.announcerBusyUntil
    );
  }

  private playClip(
    key: ArenaSoundKey,
    options?: {
      gain?: number;
      interruptAnnouncer?: boolean;
      skipIfAnnouncerBusy?: boolean;
      playbackRate?: number;
      maxDuration?: number;
    }
  ): boolean {
    if (this.muted || this.sfxVolume <= 0.01) return false;
    const gainScale = options?.gain ?? 1.0;
    const interruptAnnouncer = options?.interruptAnnouncer ?? false;
    const skipIfAnnouncerBusy = options?.skipIfAnnouncerBusy ?? false;
    const playbackRate = options?.playbackRate ?? 1.0;

    if (skipIfAnnouncerBusy && this.isAnnouncerPlaying()) {
      return false;
    }

    const ctx = this.ensureContext();
    const decoded = this.decodedBuffers.get(key);

    if (interruptAnnouncer) {
      if (this.activeAnnouncerSource) {
        try {
          this.activeAnnouncerSource.stop();
        } catch {
          // Ignore already stopped
        }
        this.activeAnnouncerSource = null;
      }
      if (this.activeAnnouncerHtml) {
        try {
          this.activeAnnouncerHtml.pause();
          this.activeAnnouncerHtml.currentTime = 0;
        } catch {
          // Ignore
        }
        this.activeAnnouncerHtml = null;
      }
      this.announcerBusyUntil = 0;
    }

    const trackAsAnnouncer = interruptAnnouncer || skipIfAnnouncerBusy;

    if (ctx && this.sfxGain && decoded) {
      try {
        const src = ctx.createBufferSource();
        src.buffer = decoded;
        src.playbackRate.value = playbackRate;

        const g = ctx.createGain();
        g.gain.value = gainScale;

        src.connect(g);
        g.connect(this.sfxGain);

        if (trackAsAnnouncer) {
          this.activeAnnouncerSource = src;
          const durMs =
            ((options?.maxDuration && options.maxDuration > 0
              ? Math.min(decoded.duration, options.maxDuration)
              : decoded.duration) /
              Math.max(0.5, playbackRate)) *
            1000;
          this.announcerBusyUntil = performance.now() + durMs + 160;
          src.onended = () => {
            if (this.activeAnnouncerSource === src) {
              this.activeAnnouncerSource = null;
            }
          };
        }

        if (options?.maxDuration && options.maxDuration > 0) {
          src.start(ctx.currentTime, 0, options.maxDuration);
        } else {
          src.start(ctx.currentTime);
        }
        return true;
      } catch {
        // Fall through to HTMLAudioElement
      }
    }

    // Immediate HTMLAudioElement fallback while Web Audio decodes
    void this.loadClip(key);
    try {
      const audio = new Audio(SOUND_URLS[key]);
      audio.volume = Math.max(0, Math.min(1, this.sfxVolume * gainScale));
      audio.playbackRate = playbackRate;
      if (trackAsAnnouncer) {
        this.activeAnnouncerHtml = audio;
        this.announcerBusyUntil = performance.now() + 1850;
        audio.onended = () => {
          if (this.activeAnnouncerHtml === audio) {
            this.activeAnnouncerHtml = null;
          }
        };
      }
      void audio.play().catch(() => {
        if (this.activeAnnouncerHtml === audio) {
          this.activeAnnouncerHtml = null;
        }
      });
      if (options?.maxDuration && options.maxDuration > 0) {
        window.setTimeout(() => {
          try {
            audio.pause();
          } catch {
            // Ignore
          }
        }, options.maxDuration * 1000);
      }
      return true;
    } catch {
      return false;
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 1.2);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private triggerMetallicTone(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    ratio = 2.0
  ): void {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * ratio, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    const overGain = ctx.createGain();
    overGain.gain.value = 0.25;

    osc1.connect(gain);
    osc2.connect(overGain);
    overGain.connect(gain);
    gain.connect(dest);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.02);
    osc2.stop(startTime + duration + 0.02);
  }

  private triggerNoiseBurst(
    ctx: AudioContext,
    dest: AudioNode,
    startTime: number,
    duration: number,
    volume: number,
    freqStart: number,
    freqEnd: number,
    filterType: BiquadFilterType = 'bandpass',
    q = 1.8
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(freqStart, startTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, freqEnd), startTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    src.start(startTime, Math.random() * 0.4, duration + 0.03);
  }

  public startAmbience(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambienceGain || this.ambienceRunning) return;
    this.ambienceRunning = true;

    try {
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.018 * white) / 1.018;
        lastOut = output[i];
        output[i] *= 2.0;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 210;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.12;
      lfoGain.gain.value = 70;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const bedGain = ctx.createGain();
      bedGain.gain.value = 0.45;

      noise.connect(filter);
      filter.connect(bedGain);
      bedGain.connect(this.ambienceGain);

      noise.start();
      lfo.start();

      const chordNotes = [
        [146.83, 220.0],
        [174.61, 261.63],
        [130.81, 196.0],
        [164.81, 246.94],
      ];
      let chordIdx = 0;
      this.chimeTimer = window.setInterval(() => {
        if (this.muted || this.ambienceVolume <= 0.01) return;
        if (!this.ctx || this.ctx.state !== 'running' || !this.ambienceGain) return;
        const now = this.ctx.currentTime;
        const pair = chordNotes[chordIdx++ % chordNotes.length];

        pair.forEach((freq) => {
          const osc = this.ctx!.createOscillator();
          const lp = this.ctx!.createBiquadFilter();
          const gain = this.ctx!.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          lp.type = 'lowpass';
          lp.frequency.value = 420;

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.075, now + 0.9);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + 3.4);

          osc.connect(lp);
          lp.connect(gain);
          gain.connect(this.ambienceGain!);
          osc.start(now);
          osc.stop(now + 3.5);
        });
      }, 4600);
    } catch {
      // Ignore Web Audio errors
    }
  }

  public stopAmbience(): void {
    if (this.chimeTimer !== null) {
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
  }

  /** Crisp tactical UI click */
  public playUiClick(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    this.triggerNoiseBurst(ctx, this.sfxGain, now, 0.022, 0.08, 3200, 1400, 'bandpass', 2.4);
    this.triggerMetallicTone(ctx, this.sfxGain, 1180, now, 0.075, 0.075, 1.5);
    this.triggerMetallicTone(ctx, this.sfxGain, 1770, now + 0.008, 0.06, 0.045, 2.0);
  }

  /** Snappy underwater arcane bolt cast (paired lightly with subtle WC3 missile pitch) */
  public playShoot(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    if (now - this.lastShotTime < 0.08) return;
    this.lastShotTime = now;

    const offsets = [0, 26, -18, 38];
    const offset = offsets[this.shotPitchIndex++ % offsets.length];
    const base = 420 + offset + Math.random() * 20;

    this.triggerNoiseBurst(ctx, this.sfxGain, now, 0.085, 0.1, 1650, 500, 'bandpass', 1.6);

    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    harm.type = 'sine';
    osc.frequency.setValueAtTime(base * 1.4, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + 0.085);

    harm.frequency.setValueAtTime(base * 2.8, now);
    harm.frequency.exponentialRampToValueAtTime(base * 1.4, now + 0.07);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, now);
    filter.frequency.exponentialRampToValueAtTime(740, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.3;

    osc.connect(filter);
    harm.connect(harmGain);
    harmGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    harm.start(now);
    osc.stop(now + 0.105);
    harm.stop(now + 0.09);
  }

  /** Crisp Quake-style hitmarker confirm */
  public playHit(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    if (now - this.lastHitTime < 0.045) return;
    this.lastHitTime = now;

    // Classic Quake 3 hit-beep + low thump
    this.triggerMetallicTone(ctx, this.sfxGain, 1080 + Math.random() * 80, now, 0.045, 0.075, 1.0);
    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(185 + Math.random() * 25, now);
    body.frequency.exponentialRampToValueAtTime(62, now + 0.065);
    bodyGain.gain.setValueAtTime(0.11, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    body.connect(bodyGain);
    bodyGain.connect(this.sfxGain);
    body.start(now);
    body.stop(now + 0.075);
  }

  /** Enemy defeat pop + genuine CS WC3 mod missile hit on tough enemies */
  public playEnemyDefeat(isBig = false): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    if (isBig) {
      this.playClip('wc3_missile_hit', { gain: 0.62, maxDuration: 0.9 });
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const pop = ctx.createOscillator();
    const popGain = ctx.createGain();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(240, now);
    pop.frequency.exponentialRampToValueAtTime(86, now + 0.1);
    popGain.gain.setValueAtTime(0.09, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    pop.connect(popGain);
    popGain.connect(this.sfxGain);
    pop.start(now);
    pop.stop(now + 0.12);
  }

  /** Genuine Quake / CS Quake "FIRST BLOOD!" announcer recording */
  public playFirstBlood(): void {
    this.playClip('first_blood', { gain: 1.0, interruptAnnouncer: true });
  }

  /**
   * Genuine Quake / Counter-Strike Quake Announcer Recordings!
   * Maps multikills & killstreaks directly to iconic CS/Quake MP3 voice clips.
   */
  public playMultikill(tier: number, spokenText: string): void {
    const normalized = spokenText.toLowerCase();
    let clip: ArenaSoundKey = 'double_kill';

    if (normalized.includes('first blood')) {
      clip = 'first_blood';
    } else if (normalized.includes('holy') || normalized.includes('legendary')) {
      clip = 'holy_shit';
    } else if (normalized.includes('godlike')) {
      clip = 'godlike';
    } else if (normalized.includes('wicked')) {
      clip = 'wicked_sick';
    } else if (normalized.includes('unstoppable')) {
      clip = 'unstoppable';
    } else if (normalized.includes('rampage')) {
      clip = 'rampage';
    } else if (normalized.includes('dominat')) {
      clip = 'dominating';
    } else if (normalized.includes('killing spree')) {
      clip = 'killing_spree';
    } else if (normalized.includes('monster') || normalized.includes('penta')) {
      clip = 'monster_kill';
    } else if (normalized.includes('mega')) {
      clip = 'mega_kill';
    } else if (normalized.includes('ultra') || normalized.includes('quadra')) {
      clip = 'ultra_kill';
    } else if (normalized.includes('multi')) {
      clip = 'multi_kill';
    } else if (normalized.includes('triple')) {
      clip = 'triple_kill';
    } else if (normalized.includes('double')) {
      clip = 'double_kill';
    } else if (tier >= 8) {
      clip = 'holy_shit';
    } else if (tier >= 7) {
      clip = 'godlike';
    } else if (tier >= 6) {
      clip = 'unstoppable';
    } else if (tier >= 5) {
      clip = 'killing_spree';
    } else if (tier >= 4) {
      clip = 'monster_kill';
    } else if (tier === 3) {
      clip = 'ultra_kill';
    } else if (tier === 2) {
      clip = 'triple_kill';
    }

    // Never overlap killstreak voice lines: wait until the previous announcer finishes
    this.playClip(clip, { gain: 1.0, skipIfAnnouncerBusy: true });
  }

  /** Genuine CS WC3 Mod "Tome of Power" (`Tomes.wav`) when a random score upgrade triggers */
  public playRealtimeUpgrade(): void {
    this.playClip('wc3_tome', { gain: 0.9, maxDuration: 2.0 });
  }

  /** Genuine CS WC3 Mod `pickupitem.wav` on XP Pearl collection (rate-limited) */
  public playXpCollect(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const now = performance.now() / 1000;
    if (now - this.lastPickupTime < 0.24) return;
    this.lastPickupTime = now;
    this.playClip('wc3_pickup', { gain: 0.34, playbackRate: 1.06, maxDuration: 0.45 });
  }

  /** Genuine CS WC3 Mod `SpellShieldImpact1.wav` when Spinning Shell ricochets */
  public playShellBounce(): void {
    this.playClip('wc3_shield', { gain: 0.56, playbackRate: 1.08, maxDuration: 0.7 });
  }

  /** Genuine CS WC3 Mod Night Elf Blink (`blinkarrival.wav`) when Whirlpool spawns */
  public playWhirlpool(): void {
    this.playClip('wc3_blink', { gain: 0.78, maxDuration: 1.3 });
  }

  /** Genuine CS WC3 Mod Paladin Resurrection (`resurrecttarget.wav`) for Coral Mend heal */
  public playRepair(): void {
    this.playClip('wc3_resurrect', { gain: 0.85, maxDuration: 2.0 });
  }

  /** Genuine CS WC3 Mod `impalehit.wav` when enemies slam into the coral wall */
  public playFortressHit(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const now = performance.now() / 1000;
    if (now - this.lastFortressHitTime >= 0.35) {
      this.lastFortressHitTime = now;
      this.playClip('wc3_impale', { gain: 0.78, maxDuration: 0.9 });
    }
  }

  /** Genuine CS WC3 Mod Hero Level-Up (`levelupcaster.wav`)!! */
  public playLevelUp(): void {
    this.playClip('wc3_levelup', { gain: 0.92, maxDuration: 2.2 });
  }

  /** Genuine CS WC3 Mod Chain Lightning (`lightningbolt.wav`) + Quake "Prepare for Battle!" on Boss arrival */
  public playBossArrival(): void {
    this.playClip('wc3_lightning', { gain: 0.85, maxDuration: 1.8 });
    window.setTimeout(() => {
      this.playClip('prepare', { gain: 0.95, interruptAnnouncer: true });
    }, 320);
  }

  /** Genuine Quake "FLAWLESS VICTORY!" announcer clip */
  public playVictory(): void {
    this.playClip('victory', { gain: 1.0, interruptAnnouncer: true });
  }

  /** Genuine CS WC3 Mod Tome + Divine Shield chime when winning a 10x10 puzzle piece */
  public playPuzzlePiece(unlockedSkin = false): void {
    this.playClip(unlockedSkin ? 'wc3_divineshield' : 'wc3_tome', {
      gain: 0.9,
      maxDuration: 2.4,
    });
  }

  /** Genuine CS WC3 Mod Lightning strike when boss ambushes in cutscene */
  public playIntroDanger(): void {
    this.playClip('wc3_lightning', { gain: 0.82, maxDuration: 1.6 });
  }

  /** Genuine Quake sinister laugh (`haha.mp3`) when boss snatches the captive */
  public playPrincessGasp(): void {
    this.playClip('boss_laugh', { gain: 0.92, interruptAnnouncer: true });
  }

  /** Genuine Quake "PREPARE FOR BATTLE!" + WC3 Divine Shield on Stage start */
  public playHeroLaunch(): void {
    this.playClip('wc3_divineshield', { gain: 0.55, maxDuration: 1.5 });
    this.playClip('prepare', { gain: 0.95, interruptAnnouncer: true });
  }

  /** Genuine Quake "HUMILIATING DEFEAT!" announcer clip */
  public playGameOver(): void {
    this.playClip('defeat', { gain: 1.0, interruptAnnouncer: true });
  }

  /** Genuine WC3 Divine Shield chime + Quake "IMPRESSIVE!" when unlocking an Achievement */
  public playAchievementUnlock(): void {
    this.playClip('wc3_divineshield', { gain: 0.65, maxDuration: 1.8 });
    this.playClip('impressive', { gain: 0.9, interruptAnnouncer: false });
  }

  /** Shimmering underwater golden chord when the Victory Treasure Chest lands */
  public playChestAppear(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    this.playClip('wc3_pickup', { gain: 0.55, playbackRate: 0.85, maxDuration: 0.6 });
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      this.triggerMetallicTone(
        ctx,
        this.sfxGain!,
        freq,
        now + idx * 0.065,
        0.55,
        0.085,
        2.0
      );
    });
  }

  /** Anticipation rattle + wooden latch snap as the treasure chest shakes open */
  public playChestOpenStart(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // Dramatic rattling clicks building anticipation
    for (let i = 0; i < 5; i++) {
      const t = now + i * 0.14;
      this.triggerNoiseBurst(
        ctx,
        this.sfxGain,
        t,
        0.07,
        0.1 + i * 0.02,
        650 + i * 180,
        240,
        'bandpass',
        2.2
      );
      this.triggerMetallicTone(
        ctx,
        this.sfxGain,
        320 + i * 75,
        t,
        0.12,
        0.06 + i * 0.015,
        1.5
      );
    }

    // Rising golden swell into lid burst at ~0.78s
    const swell = ctx.createOscillator();
    const swellGain = ctx.createGain();
    swell.type = 'triangle';
    swell.frequency.setValueAtTime(220, now + 0.08);
    swell.frequency.exponentialRampToValueAtTime(880, now + 0.85);
    swellGain.gain.setValueAtTime(0.001, now + 0.08);
    swellGain.gain.linearRampToValueAtTime(0.11, now + 0.78);
    swellGain.gain.exponentialRampToValueAtTime(0.001, now + 0.98);
    swell.connect(swellGain);
    swellGain.connect(this.sfxGain);
    swell.start(now + 0.08);
    swell.stop(now + 1.0);
  }

  /** Triumphant reward reveal fanfare scaled by loot rarity (95% puzzle / 3% upgrade / 1% mythic skin) */
  public playChestReveal(rarity: 'puzzle' | 'combat_upgrade' | 'cosmetic'): void {
    if (this.muted || this.sfxVolume <= 0.01) return;

    if (rarity === 'cosmetic') {
      this.playClip('wc3_divineshield', { gain: 0.85, maxDuration: 2.3 });
      this.playClip('impressive', { gain: 0.95, interruptAnnouncer: true });
    } else if (rarity === 'combat_upgrade') {
      this.playClip('wc3_levelup', { gain: 0.9, maxDuration: 2.2 });
    } else {
      this.playClip('wc3_tome', { gain: 0.85, maxDuration: 2.0 });
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const arpeggio =
      rarity === 'cosmetic'
        ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
        : rarity === 'combat_upgrade'
        ? [440.0, 554.37, 659.25, 880.0, 1108.73]
        : [523.25, 659.25, 783.99, 1046.5];

    arpeggio.forEach((freq, idx) => {
      this.triggerMetallicTone(
        ctx,
        this.sfxGain!,
        freq,
        now + idx * 0.06,
        0.7,
        rarity === 'cosmetic' ? 0.12 : 0.09,
        2.0
      );
    });
  }

  /** High-velocity sonic dash burst in Frantic Chase stages */
  public playChaseDash(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.triggerNoiseBurst(ctx, this.sfxGain, now, 0.22, 0.16, 1800, 320, 'bandpass', 1.6);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.24);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  /** Sparkling boost chime when flying through a Golden Turbo Ring */
  public playChaseRing(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const notes = [659.25, 880, 1174.66];
    notes.forEach((freq, idx) => {
      this.triggerMetallicTone(
        ctx,
        this.sfxGain!,
        freq,
        now + idx * 0.04,
        0.28,
        0.09,
        1.8
      );
    });
  }

  /** Snappy electric zip when pulling off a risky Near-Miss dodge */
  public playChaseNearMiss(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(740, now);
    osc.frequency.exponentialRampToValueAtTime(1480, now + 0.11);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.08, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  /** Punchy comic smash when dashing straight through a sea mine or boulder */
  public playChaseSmash(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    this.playClip('wc3_impale', { gain: 0.52, maxDuration: 0.55 });
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    this.triggerNoiseBurst(ctx, this.sfxGain, now, 0.16, 0.18, 920, 140, 'lowpass', 1.4);
    this.triggerMetallicTone(ctx, this.sfxGain, 520, now, 0.2, 0.09, 1.5);
  }

  /** Heavy underwater impact thud when colliding with an obstacle in Chase Mode */
  public playChaseHit(shieldAbsorbed = false): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    if (shieldAbsorbed) {
      this.playClip('wc3_divineshield', { gain: 0.55, maxDuration: 0.7 });
      this.triggerMetallicTone(ctx, this.sfxGain, 440, now, 0.35, 0.09, 2.0);
      return;
    }
    this.triggerNoiseBurst(ctx, this.sfxGain, now, 0.24, 0.24, 380, 70, 'lowpass', 1.2);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.24);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  /** Playful underwater conch-shell telephone ring for the Taken comic intro */
  public playPhoneRing(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const notes = [880, 1108.73, 880, 1108.73, 1318.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      g.gain.setValueAtTime(0.001, now + idx * 0.07);
      g.gain.linearRampToValueAtTime(0.11, now + idx * 0.07 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.065);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.07);
    });
  }

  /** Joyful cartoon Turbo Dolphin whistle-chirp for the intro & mini-tutorial */
  public playDolphinCheer(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(1680, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.19);
    osc.frequency.exponentialRampToValueAtTime(2100, now + 0.31);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.12, now + 0.03);
    g.gain.setValueAtTime(0.11, now + 0.24);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.35);

    this.triggerMetallicTone(ctx, this.sfxGain, 1046.5, now + 0.12, 0.22, 0.07, 1.8);
    this.triggerMetallicTone(ctx, this.sfxGain, 1318.5, now + 0.18, 0.26, 0.07, 1.8);
  }

  /** Punchy comic-book "BAM / DUN-DUN-DUN" dramatic stinger */
  public playComicBam(): void {
    if (this.muted || this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const chord = [196, 246.94, 293.66];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + i * 0.05);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.88, now + i * 0.05 + 0.28);
      g.gain.setValueAtTime(0.001, now + i * 0.05);
      g.gain.linearRampToValueAtTime(0.09, now + i * 0.05 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.3);
      osc.connect(g);
      g.connect(this.sfxGain!);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.31);
    });
  }
}

export const soundEngine = new SoundEngine();
