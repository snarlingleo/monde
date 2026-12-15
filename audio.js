/* ==========================================================================
   MON MONDE PUZZLE - MOTEUR WEB AUDIO, SYNTHÈSE VOCALE & STUDIO FAMILLE
   ========================================================================== */

const AudioEngine = {
  ctx: null,
  isNightMode: false,
  lullabyTimer: null,
  comboStep: 0,
  mediaRecorder: null,
  recordedChunks: [],
  voiceBlobs: { papa: null, maman: null, soeur: null },

  init() {
    const unlock = () => {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      document.removeEventListener('pointerdown', unlock);
    };
    document.addEventListener('pointerdown', unlock, { once: true });
    this.loadSavedVoices();
  },

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  },

  getVolumeScale() {
    return this.isNightMode ? 0.45 : 1.0;
  },

  playTone(freq, duration = 0.25, type = 'sine', delay = 0, gainVal = 0.25) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const vol = gainVal * this.getVolumeScale();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  },

  // Pop doux au toucher
  playPop() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.09);

    const vol = 0.22 * this.getVolumeScale();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  },

  // Ding cristallin ascendant à chaque pièce posée
  playPieceSnap() {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51];
    const baseFreq = scale[this.comboStep % scale.length];
    this.comboStep++;
    this.playTone(baseFreq, 0.35, 'triangle', 0, 0.28);
    this.playTone(baseFreq * 1.5, 0.45, 'sine', 0.06, 0.18);
  },

  resetCombo() {
    this.comboStep = 0;
  },

  // Étincelles magiques (baguette, étoiles, tracé)
  playMagicSparkle() {
    const notes = [880, 1108.73, 1318.51, 1760];
    notes.forEach((n, i) => {
      this.playTone(n, 0.28, 'sine', i * 0.055, 0.18);
    });
  },

  // Fanfare de victoire
  playVictoryFanfare() {
    const melody = [
      { f: 523.25, d: 0.16, t: 0.00 },
      { f: 659.25, d: 0.16, t: 0.15 },
      { f: 783.99, d: 0.16, t: 0.30 },
      { f: 1046.50, d: 0.55, t: 0.45 },
      { f: 783.99, d: 0.18, t: 0.85 },
      { f: 1046.50, d: 0.70, t: 1.05 }
    ];
    melody.forEach((m) => this.playTone(m.f, m.d, 'triangle', m.t, 0.30));
  },

  // Mélodie Joyeux Anniversaire
  playHappyBirthday() {
    const C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392.00, A4 = 440.00, Bb4 = 466.16, C5 = 523.25;
    const notes = [
      [C4, 0.25, 0.0], [C4, 0.25, 0.28], [D4, 0.5, 0.56], [C4, 0.5, 1.1], [F4, 0.5, 1.65], [E4, 0.9, 2.2],
      [C4, 0.25, 3.2], [C4, 0.25, 3.48], [D4, 0.5, 3.76], [C4, 0.5, 4.3], [G4, 0.5, 4.85], [F4, 0.9, 5.4],
      [C4, 0.25, 6.4], [C4, 0.25, 6.68], [C5, 0.5, 6.96], [A4, 0.5, 7.5], [F4, 0.5, 8.05], [E4, 0.5, 8.6], [D4, 0.8, 9.15],
      [Bb4, 0.25, 10.1], [Bb4, 0.25, 10.38], [A4, 0.5, 10.66], [F4, 0.5, 11.2], [G4, 0.5, 11.75], [F4, 1.0, 12.3]
    ];
    notes.forEach(([f, d, t]) => this.playTone(f, d, 'triangle', t, 0.28));
  },

  // Bruitages d'histoires
  playStoryEffect(effect) {
    if (effect === 'birthday') return this.playHappyBirthday();
    if (effect === 'fanfare') return this.playVictoryFanfare();
    if (effect === 'rocket') {
      this.playTone(140, 0.8, 'sawtooth', 0, 0.14);
      this.playMagicSparkle();
      return;
    }
    this.playMagicSparkle();
  },

  // Mode Nuit : Berceuse douce en boucle calme
  setNightMode(enabled) {
    this.isNightMode = enabled;
    if (this.lullabyTimer) {
      clearInterval(this.lullabyTimer);
      this.lullabyTimer = null;
    }
    if (enabled) {
      const playLullabyPhrase = () => {
        if (!this.isNightMode) return;
        const phrase = [
          [329.63, 0.5, 0.0], [329.63, 0.5, 0.6], [392.00, 1.0, 1.2],
          [329.63, 0.5, 2.4], [329.63, 0.5, 3.0], [392.00, 1.0, 3.6]
        ];
        phrase.forEach(([f, d, t]) => this.playTone(f, d, 'sine', t, 0.12));
      };
      playLullabyPhrase();
      this.lullabyTimer = setInterval(playLullabyPhrase, 9000);
    }
  },

  // --- SYNTHÈSE VOCALE FRANÇAISE (WEB SPEECH API) ---
  speak(text, rate = 0.92) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'fr-FR';
    utter.rate = this.isNightMode ? 0.82 : rate;
    utter.pitch = 1.12;
    const voices = window.speechSynthesis.getVoices();
    const frVoice = voices.find((v) => v.lang.startsWith('fr') && (v.name.includes('Google') || v.name.includes('Amelie') || v.name.includes('Thomas') || v.localService));
    if (frVoice) utter.voice = frVoice;
    window.speechSynthesis.speak(utter);
  },

  stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  },

  // --- ENREGISTREUR VOCAL FAMILIAL (PAPA, MAMAN, GRANDE SŒUR) ---
  loadSavedVoices() {
    ['papa', 'maman', 'soeur'].forEach((slot) => {
      const dataUrl = localStorage.getItem(`mmp_voice_${slot}`);
      if (dataUrl) {
        this.voiceBlobs[slot] = dataUrl;
      }
    });
  },

  async toggleRecording(slot, onStateChange) {
    if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.stop();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.recordedChunks = [];
      this.mediaRecorder = new MediaRecorder(stream);

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.recordedChunks.push(e.data);
      };

      this.mediaRecorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = reader.result;
          try {
            localStorage.setItem(`mmp_voice_${slot}`, base64);
            this.voiceBlobs[slot] = base64;
          } catch (err) {
            alert('Mémoire pleine pour cet enregistrement.');
          }
          onStateChange(false, true);
        };
        reader.readAsDataURL(blob);
      };

      this.mediaRecorder.start();
      onStateChange(true, false);

      // Arrêt automatique après 8 secondes max
      setTimeout(() => {
        if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
          this.mediaRecorder.stop();
        }
      }, 8000);
    } catch (err) {
      alert('Microphone non autorisé ou indisponible sur ce navigateur.');
      onStateChange(false, false);
    }
  },

  playVoiceSlot(slot) {
    const src = this.voiceBlobs[slot];
    if (!src) return false;
    const audio = new Audio(src);
    audio.play().catch(() => {});
    return true;
  },

  deleteVoiceSlot(slot) {
    localStorage.removeItem(`mmp_voice_${slot}`);
    this.voiceBlobs[slot] = null;
  },

  playRandomFamilyPraise(fallbackSpeechText) {
    const available = ['papa', 'maman', 'soeur'].filter((s) => Boolean(this.voiceBlobs[s]));
    if (available.length > 0) {
      const chosen = available[Math.floor(Math.random() * available.length)];
      this.playVoiceSlot(chosen);
      return true;
    }
    if (fallbackSpeechText) {
      this.speak(fallbackSpeechText);
    }
    return false;
  }
};
