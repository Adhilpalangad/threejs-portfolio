class SoundController {
  constructor() {
    this.ctx = null;
    this.isMuted = true;
    this.nodes = {};
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    
    // Create audio context
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.ctx = new AudioContext();
    this.isMuted = false;
    this.initialized = true;

    // Set up master volume
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    // Start ambient synth
    this.startAmbientDrone();
    // Start wind noise
    this.startWindNoise();
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    
    if (this.masterGain) {
      const targetVolume = this.isMuted ? 0 : 0.3;
      this.masterGain.gain.setTargetAtTime(targetVolume, this.ctx.currentTime, 0.1);
    }
    return this.isMuted;
  }

  startAmbientDrone() {
    if (!this.initialized || this.isMuted) return;

    // We will create two low oscillators to form a warm drone pad
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(110, this.ctx.currentTime); // A2 note
    
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(110.5, this.ctx.currentTime); // slightly detuned for chorus

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, this.ctx.currentTime);
    filter.Q.setValueAtTime(1, this.ctx.currentTime);

    // Modulate filter cutoff with a slow LFO
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.1; // 10 seconds cycle
    lfoGain.gain.value = 150;
    
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    oscGain.gain.setValueAtTime(0.08, this.ctx.currentTime);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(oscGain);
    oscGain.connect(this.masterGain);

    osc1.start();
    osc2.start();

    this.nodes.osc1 = osc1;
    this.nodes.osc2 = osc2;
    this.nodes.oscGain = oscGain;
    this.nodes.filter = filter;
    this.nodes.lfo = lfo;
  }

  startWindNoise() {
    if (!this.initialized) return;

    // Generate white noise programmatically
    const bufferSize = 2 * this.ctx.sampleRate;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(400, this.ctx.currentTime);
    noiseFilter.Q.setValueAtTime(2.0, this.ctx.currentTime);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.03, this.ctx.currentTime);

    // LFO to modulate bandpass filter to sound like wind gusts
    const windLFO = this.ctx.createOscillator();
    const windLFOGain = this.ctx.createGain();
    windLFO.frequency.value = 0.05; // 20s cycle
    windLFOGain.gain.value = 250;

    windLFO.connect(windLFOGain);
    windLFOGain.connect(noiseFilter.frequency);
    windLFO.start();

    whiteNoise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.masterGain);

    whiteNoise.start();

    this.nodes.whiteNoise = whiteNoise;
    this.nodes.noiseFilter = noiseFilter;
    this.nodes.noiseGain = noiseGain;
    this.nodes.windLFO = windLFO;
  }

  updateAmbient(sceneIndex, scrollSpeed = 0) {
    if (!this.initialized || this.isMuted) return;

    const time = this.ctx.currentTime;

    // Adapt sound parameters based on which scene the user is in
    if (this.nodes.filter) {
      // Base lowpass filter cutoff rises as the user goes deeper to reflect brightness
      const targetCutoff = 250 + sceneIndex * 120 + scrollSpeed * 200;
      this.nodes.filter.frequency.setTargetAtTime(targetCutoff, time, 1.0);
    }

    if (this.nodes.osc1 && this.nodes.osc2) {
      // Harmonious drone chord changes per world stage
      // Roots: A2 (110Hz), C2 (65Hz), D2 (73Hz), E2 (82Hz), G2 (98Hz), A2, C3 (130Hz)
      const roots = [110, 130.8, 146.8, 164.8, 196, 220, 261.6];
      const rootFreq = roots[Math.min(sceneIndex, roots.length - 1)];
      this.nodes.osc1.frequency.setTargetAtTime(rootFreq, time, 1.5);
      this.nodes.osc2.frequency.setTargetAtTime(rootFreq * 1.5, time, 1.5); // Fifth interval
    }

    if (this.nodes.noiseGain) {
      // Wind intensifies at Scene 6 (Mountain Climb) & Scene 7 (Future Portal)
      let targetWindVol = 0.02;
      if (sceneIndex === 5) targetWindVol = 0.08; // Mountain
      if (sceneIndex === 6) targetWindVol = 0.06; // Portal
      
      // Speeding up also increases wind volume
      targetWindVol += Math.min(scrollSpeed * 0.05, 0.1);

      this.nodes.noiseGain.gain.setTargetAtTime(targetWindVol, time, 0.5);
    }
  }

  playChime() {
    if (!this.initialized || this.isMuted) return;

    // Play a shiny, clean pentatonic chime sequence (3 notes sliding up quickly)
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      
      gain.gain.setValueAtTime(0, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.06 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.06 + 0.5);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.6);
    });
  }

  playRepair() {
    if (!this.initialized || this.isMuted) return;

    // Play a cybernetic, mechanical repair chirp sequence (square waves)
    const now = this.ctx.currentTime;
    const baseFreq = 220;
    
    [1, 1.5, 2, 2.5].forEach((mult, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq * mult, now + idx * 0.08);
      
      gain.gain.setValueAtTime(0, now + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.06, now + idx * 0.08 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 0.15);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.2);
    });
  }
}

export const soundCtrl = new SoundController();
