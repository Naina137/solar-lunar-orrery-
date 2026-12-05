/**
 * Motion-Synchronized Spatial Audio & Voice Narration Engine
 * Couples Web Audio API synthesis, LFO orbital pulsing, planet harmonic resonance,
 * FFT spectrum analysis, and optional Web Speech API narration directly to simulation motion.
 */

window.SpaceAudio = (function () {
  let ctx = null;
  let isMuted = true;
  let isVoiceEnabled = false;
  let isInitialized = false;

  // Audio Graph Nodes
  let masterGain = null;
  let analyser = null;
  let filter = null;
  let droneGain = null;
  let oscRoot = null, oscFifth = null, oscSub = null;
  let lfoOsc = null, lfoGain = null;
  let freqDataArray = null;

  let currentTargetFreq = 136.1;

  function init() {
    if (isInitialized) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioContext();

      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.28, ctx.currentTime);

      analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      freqDataArray = new Uint8Array(analyser.frequencyBinCount);

      masterGain.connect(analyser);
      analyser.connect(ctx.destination);

      filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(220, ctx.currentTime);
      filter.Q.setValueAtTime(4.2, ctx.currentTime);
      filter.connect(masterGain);

      droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0, ctx.currentTime);
      droneGain.connect(filter);

      // Harmonic oscillators tuned dynamically to selected planet
      oscSub = ctx.createOscillator();
      oscSub.type = 'sine';
      oscSub.frequency.setValueAtTime(currentTargetFreq * 0.5, ctx.currentTime);

      oscRoot = ctx.createOscillator();
      oscRoot.type = 'triangle';
      oscRoot.frequency.setValueAtTime(currentTargetFreq, ctx.currentTime);

      oscFifth = ctx.createOscillator();
      oscFifth.type = 'sine';
      oscFifth.frequency.setValueAtTime(currentTargetFreq * 1.498, ctx.currentTime);

      const subGain = ctx.createGain();
      subGain.gain.value = 0.55;
      const rootGain = ctx.createGain();
      rootGain.gain.value = 0.3;
      const fifthGain = ctx.createGain();
      fifthGain.gain.value = 0.22;

      oscSub.connect(subGain).connect(droneGain);
      oscRoot.connect(rootGain).connect(droneGain);
      oscFifth.connect(fifthGain).connect(droneGain);

      // LFO modulates filter cutoff in sync with orbital motion speed
      lfoOsc = ctx.createOscillator();
      lfoOsc.type = 'sine';
      lfoOsc.frequency.setValueAtTime(0.6, ctx.currentTime);

      lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(80, ctx.currentTime);
      lfoOsc.connect(lfoGain).connect(filter.frequency);

      oscSub.start();
      oscRoot.start();
      oscFifth.start();
      lfoOsc.start();

      isInitialized = true;
    } catch (e) {
      console.warn('Web Audio not supported or blocked:', e);
    }
  }

  function toggleMute() {
    if (!isInitialized) init();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
    isMuted = !isMuted;

    if (droneGain && ctx) {
      const target = isMuted ? 0 : 0.14;
      droneGain.gain.cancelScheduledValues(ctx.currentTime);
      droneGain.gain.linearRampToValueAtTime(target, ctx.currentTime + 0.6);
    }

    return !isMuted;
  }

  function toggleVoice() {
    isVoiceEnabled = !isVoiceEnabled;
    if (!isVoiceEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    } else if (isVoiceEnabled) {
      speak('Cosmic voice telemetry enabled.');
    }
    return isVoiceEnabled;
  }

  function speak(text) {
    if (!isVoiceEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.05;
      utter.pitch = 0.95;
      utter.volume = 0.85;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      // Ignore speech synthesis errors on restricted hosts
    }
  }

  /**
   * Real-time motion synchronization called every animation frame
   */
  function syncWithMotion(speedMultiplier, isPaused, targetFreq) {
    if (!isInitialized || !ctx || isMuted) return;

    const now = ctx.currentTime;
    const freq = targetFreq || currentTargetFreq;
    currentTargetFreq = freq;

    // Glide harmonic oscillators to match focused planet's frequency
    oscSub.frequency.setTargetAtTime(freq * 0.5, now, 0.35);
    oscRoot.frequency.setTargetAtTime(freq, now, 0.35);
    oscFifth.frequency.setTargetAtTime(freq * 1.498, now, 0.35);

    if (isPaused) {
      filter.frequency.setTargetAtTime(110, now, 0.25);
      lfoOsc.frequency.setTargetAtTime(0.15, now, 0.25);
      lfoGain.gain.setTargetAtTime(15, now, 0.25);
      droneGain.gain.setTargetAtTime(0.06, now, 0.25);
    } else {
      // Map orbital warp speed (0.1x .. 25x) to filter brightness & LFO orbital pulse rate
      const clampedSpeed = Math.min(Math.max(speedMultiplier, 0.1), 25);
      const norm = Math.log10(clampedSpeed + 1) / Math.log10(26); // 0 .. 1

      const cutoff = 180 + norm * 880;
      const pulseHz = 0.4 + norm * 4.2;
      const pulseDepth = 55 + norm * 240;
      const volume = 0.11 + norm * 0.08;

      filter.frequency.setTargetAtTime(cutoff, now, 0.18);
      lfoOsc.frequency.setTargetAtTime(pulseHz, now, 0.18);
      lfoGain.gain.setTargetAtTime(pulseDepth, now, 0.18);
      droneGain.gain.setTargetAtTime(volume, now, 0.18);
    }
  }

  function playUiClick() {
    if (isMuted || !isInitialized || !ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(720, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(360, ctx.currentTime + 0.05);
    g.gain.setValueAtTime(0.045, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

    osc.connect(g);
    g.connect(masterGain);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  }

  function playPlanetSelectSound(freq, voiceSummary) {
    if (!isMuted && isInitialized && ctx) {
      const now = ctx.currentTime;
      // Two-note sci-fi target lock chime + subtle warp whoosh
      [freq * 2, freq * 3].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f * 0.85, now + idx * 0.07);
        osc.frequency.exponentialRampToValueAtTime(f, now + idx * 0.07 + 0.14);

        g.gain.setValueAtTime(0.06, now + idx * 0.07);
        g.gain.exponentialRampToValueAtTime(0.0005, now + idx * 0.07 + 0.45);

        osc.connect(g).connect(masterGain);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.5);
      });
    }
    if (voiceSummary) {
      speak(voiceSummary);
    }
  }

  function playEclipseChime(type) {
    if (!isMuted && isInitialized && ctx) {
      const baseFreq = type.includes('SOLAR') ? 528 : 432;
      const freqs = [baseFreq, baseFreq * 1.25, baseFreq * 1.5, baseFreq * 2];

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.09);

        g.gain.setValueAtTime(0.065, ctx.currentTime + idx * 0.09);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.0);

        osc.connect(g).connect(masterGain);
        osc.start(ctx.currentTime + idx * 0.09);
        osc.stop(ctx.currentTime + 2.1);
      });
    }

    if (type.includes('SOLAR')) {
      speak('Alert: Solar Eclipse alignment detected.');
    } else if (type.includes('LUNAR')) {
      speak('Alert: Lunar Eclipse, Blood Moon alignment detected.');
    }
  }

  // Returns normalized array [0..1] of 16 spectrum bars for HUD visualizer
  function getVisualizerBars(speedMultiplier, isPaused) {
    const count = 16;
    const bars = new Array(count).fill(0.08);

    if (!isMuted && isInitialized && analyser && freqDataArray) {
      analyser.getByteFrequencyData(freqDataArray);
      for (let i = 0; i < count; i++) {
        bars[i] = Math.max(0.08, freqDataArray[i] / 255);
      }
      return bars;
    }

    // Motion-driven fallback pattern when audio is muted
    const t = Date.now() * 0.004 * (isPaused ? 0.2 : Math.min(speedMultiplier, 8));
    const amp = isPaused ? 0.12 : Math.min(0.85, 0.25 + Math.log10(speedMultiplier + 1) * 0.45);
    for (let i = 0; i < count; i++) {
      bars[i] = Math.max(0.08, (Math.sin(t + i * 0.55) * 0.5 + 0.5) * amp);
    }
    return bars;
  }

  return {
    init,
    toggleMute,
    toggleVoice,
    speak,
    syncWithMotion,
    playUiClick,
    playPlanetSelectSound,
    playEclipseChime,
    getVisualizerBars,
    getIsMuted: () => isMuted,
    getIsVoiceEnabled: () => isVoiceEnabled
  };
})();
