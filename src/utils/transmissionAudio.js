// ============================================================
// TRANSMISSION AUDIO CONTROLLER
// Intro music track (intro.mpeg) for splash only, then
// website ambient track (web-audio.mpeg) + Web Audio UI SFX
// ============================================================

import introAudioUrl from '../assets/intro-audio/intro.mpeg';
import webAudioUrl from '../assets/intro-audio/web-audio.mpeg';
import glitchAudioUrl from '../assets/intro-audio/glitch.mp3';
import clickAudioUrl from '../assets/intro-audio/click.mp3';

const SECTION_FREQS = {
  home: 142.04,
  projects: 161.22,
  about: 166.54,
  contact: 172.05,
};

const INTRO_TARGET_VOLUME = 0.55;
const WEB_TARGET_VOLUME = 0.45;
const GLITCH_VOLUME = 0.5;
const CLICK_VOLUME = 0.5;

class TransmissionAudio {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.droneOsc = null;
    this.ambientNodes = [];
    this.introAudio = null;
    this.webAudio = null;
    this.glitchAudio = null;
    this.clickAudio = null;
    this.lastGlitchAt = 0;
    this.lastClickAt = 0;
    this.stage = 'intro'; // 'intro' | 'web'
    this.soundOn = false;
  }

  _ensureTrack(propName, url) {
    if (this[propName]) return this[propName];
    if (typeof Audio === 'undefined') return null;
    const audio = new Audio(url);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audio._fadeTimer = null;
    this[propName] = audio;
    return audio;
  }

  _clearFade(audio) {
    if (audio && audio._fadeTimer) {
      clearInterval(audio._fadeTimer);
      audio._fadeTimer = null;
    }
  }

  _fadeAudio(audio, targetVol, durationMs = 700, onComplete) {
    if (!audio) {
      onComplete?.();
      return;
    }
    this._clearFade(audio);
    const startVol = typeof audio.volume === 'number' ? audio.volume : targetVol;
    const steps = Math.max(1, Math.round(durationMs / 30));
    let step = 0;
    audio._fadeTimer = setInterval(() => {
      step += 1;
      const ratio = Math.min(1, step / steps);
      try {
        audio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * ratio));
      } catch {
        // Ignore on platforms where Audio.volume is read-only
      }
      if (ratio >= 1) {
        this._clearFade(audio);
        onComplete?.();
      }
    }, 30);
  }

  _playTrack(propName, url, targetVol, sectionId, fadeMs = 600) {
    const audio = this._ensureTrack(propName, url);
    if (!audio) {
      if (this.ctx) this._startAmbient(sectionId);
      return;
    }
    this._clearFade(audio);
    try {
      audio.volume = 0.02;
    } catch {
      // Ignore read-only volume
    }
    audio
      .play()
      .then(() => {
        if (!this.soundOn || (propName === 'introAudio' && this.stage !== 'intro')) {
          audio.pause();
          return;
        }
        this._fadeAudio(audio, targetVol, fadeMs);
      })
      .catch(() => {
        if (this.ctx) this._startAmbient(sectionId);
      });
  }

  _ensureContext() {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0;
    this.masterGain.connect(this.ctx.destination);
    return true;
  }

  async startWithSound(sectionId = 'home') {
    const hasCtx = this._ensureContext();
    if (hasCtx && this.ctx.state === 'suspended') {
      await this.ctx.resume().catch(() => {});
    }
    this.soundOn = true;

    if (hasCtx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.42, now + 0.8);
      this.playSignalBeep(880, 0.06);
    }

    if (this.stage === 'web') {
      this._playTrack('webAudio', webAudioUrl, WEB_TARGET_VOLUME, sectionId, 650);
    } else {
      this._playTrack('introAudio', introAudioUrl, INTRO_TARGET_VOLUME, sectionId, 550);
    }

    return true;
  }

  transitionToWebAudio(sectionId = 'home') {
    if (this.stage === 'web') return;
    this.stage = 'web';

    if (this.introAudio) {
      const intro = this.introAudio;
      this._fadeAudio(intro, 0, 750, () => {
        intro.pause();
        try {
          intro.currentTime = 0;
        } catch {
          // Ignore seek errors on unloaded media
        }
      });
    }

    if (this.soundOn) {
      this._playTrack('webAudio', webAudioUrl, WEB_TARGET_VOLUME, sectionId, 900);
    }
  }

  startSilent() {
    this.soundOn = false;
    [this.introAudio, this.webAudio, this.glitchAudio, this.clickAudio].forEach((audio) => {
      if (!audio) return;
      this._clearFade(audio);
      audio.pause();
    });
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(0, now, 0.15);
    }
  }

  _playOneShot(propName, lastAtProp, url, volume, cooldownMs) {
    if (!this.soundOn || typeof Audio === 'undefined') return;
    const now = performance.now();
    if (now - this[lastAtProp] < cooldownMs) return;
    this[lastAtProp] = now;

    if (!this[propName]) {
      const audio = new Audio(url);
      audio.preload = 'auto';
      audio.volume = volume;
      this[propName] = audio;
    }

    try {
      this[propName].volume = volume;
      this[propName].currentTime = 0;
    } catch {
      // Ignore on browsers where seeking/volume is restricted before metadata load
    }

    this[propName].play().catch(() => {});
  }

  playGlitchSound() {
    this._playOneShot('glitchAudio', 'lastGlitchAt', glitchAudioUrl, GLITCH_VOLUME, 140);
  }

  playClickSound() {
    this._playOneShot('clickAudio', 'lastClickAt', clickAudioUrl, CLICK_VOLUME, 60);
  }

  async toggleSound(sectionId = 'home') {
    if (!this.soundOn) {
      await this.startWithSound(sectionId);
      return true;
    }
    this.startSilent();
    return false;
  }

  isSoundOn() {
    return this.soundOn;
  }

  _createNoiseBuffer(durationSec = 3) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  _startAmbient(sectionId = 'home') {
    if (!this.ctx || this.ambientNodes.length > 0) return;

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0.24;
    this.ambientGain.connect(this.masterGain);

    const baseFreq = (SECTION_FREQS[sectionId] || 142.04) * 0.55;
    const freqs = [baseFreq, baseFreq * 1.5, baseFreq * 2, baseFreq * 3];

    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 1.5) * 5;

      filter.type = 'lowpass';
      filter.frequency.value = 280 + idx * 80;

      gain.gain.value = idx === 0 ? 0.14 : 0.045;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ambientGain);
      osc.start();
      if (idx === 0) this.droneOsc = osc;
      this.ambientNodes.push(osc, filter, gain);
    });

    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = this._createNoiseBuffer(4);
    noiseSrc.loop = true;

    const band = this.ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1420;
    band.Q.value = 2.4;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.value = 0.065;

    noiseSrc.connect(band);
    band.connect(noiseGain);
    noiseGain.connect(this.ambientGain);
    noiseSrc.start();
    this.ambientNodes.push(noiseSrc, band, noiseGain);
  }

  playTunePing(sectionId) {
    if (!this.soundOn || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const freq = (SECTION_FREQS[sectionId] || 142.04) * 2;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + 0.35);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.52);

    if (this.droneOsc) {
      this.droneOsc.frequency.setTargetAtTime(
        (SECTION_FREQS[sectionId] || 142.04) * 0.55,
        now,
        0.4
      );
    }
  }

  playMorphWhoosh(intensity = 1) {
    if (!this.soundOn || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this._createNoiseBuffer(1.8);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(1600 * intensity, now + 0.55);
    filter.frequency.exponentialRampToValueAtTime(280, now + 1.55);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16 * Math.min(intensity, 1.3), now + 0.38);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.65);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
    src.stop(now + 1.7);

    const shimmerOsc = this.ctx.createOscillator();
    const shimmerGain = this.ctx.createGain();
    shimmerOsc.type = 'sine';
    shimmerOsc.frequency.setValueAtTime(440, now);
    shimmerOsc.frequency.exponentialRampToValueAtTime(659.25, now + 0.9);
    shimmerGain.gain.setValueAtTime(0.001, now);
    shimmerGain.gain.linearRampToValueAtTime(0.038, now + 0.35);
    shimmerGain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);

    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(this.masterGain);
    shimmerOsc.start(now);
    shimmerOsc.stop(now + 1.4);
  }

  playSignalBeep(freq = 1046.5, volume = 0.05) {
    if (!this.soundOn || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.36);
  }
}

export const transmissionAudio = new TransmissionAudio();
