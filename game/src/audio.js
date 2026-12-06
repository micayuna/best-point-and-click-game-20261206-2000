// audio.js — every sound in The Lighthouse Keeper is generated with
// WebAudio from code. No audio files, no network. Audio starts only
// after the first user gesture (autoplay policy); until then the game
// is silent and the mute button simply toggles the flag.

let audioCtx = null;
let masterGain = null;
let wavesNodes = null;
let muted = false;
let wavesStarted = false;

// ensureAudioContext creates the context lazily on first gesture.
export function ensureAudioContext() {
  if (audioCtx) {
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  audioCtx = new AudioContextClass();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = muted ? 0 : 0.5;
  masterGain.connect(audioCtx.destination);
  return audioCtx;
}

export function isMuted() {
  return muted;
}

// toggleMute flips the mute flag and the master gain. Returns new state.
export function toggleMute() {
  muted = !muted;
  if (masterGain && audioCtx) {
    masterGain.gain.setTargetAtTime(muted ? 0 : 0.5, audioCtx.currentTime, 0.05);
  }
  return muted;
}

// startAmbientWaves begins the looping sea: filtered noise swelling
// slowly, like waves on the rocks. Safe to call repeatedly.
export function startAmbientWaves() {
  if (wavesStarted) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  wavesStarted = true;
  const bufferLen = ctx.sampleRate * 2;
  const noiseBuffer = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferLen; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  noise.loop = true;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 420;
  const waveGain = ctx.createGain();
  waveGain.gain.value = 0.05;
  noise.connect(lowpass);
  lowpass.connect(waveGain);
  waveGain.connect(masterGain);
  noise.start();
  // Slow swell: an LFO breathing the gain up and down every ~6 seconds.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.16;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.03;
  lfo.connect(lfoGain);
  lfoGain.connect(waveGain.gain);
  lfo.start();
  wavesNodes = { noise, lfo };
}

// playSeagull chirps a gull: two quick descending sine blips.
export function playSeagull() {
  const ctx = ensureAudioContext();
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  for (let i = 0; i < 2; i++) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1450 - i * 250, now + i * 0.14);
    osc.frequency.exponentialRampToValueAtTime(900 - i * 150, now + i * 0.14 + 0.12);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now + i * 0.14);
    gain.gain.exponentialRampToValueAtTime(0.08, now + i * 0.14 + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.14 + 0.13);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now + i * 0.14);
    osc.stop(now + i * 0.14 + 0.15);
  }
}

// playFootstep ticks a soft boot step: a short filtered noise burst.
export function playFootstep() {
  const ctx = ensureAudioContext();
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  const bufferLen = ctx.sampleRate * 0.08;
  const buffer = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferLen; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferLen);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 500;
  const gain = ctx.createGain();
  gain.gain.value = 0.25;
  src.connect(lowpass);
  lowpass.connect(gain);
  gain.connect(masterGain);
  src.start(now);
}

// playLampWhoosh whooshes the lamp alight: noise sweeping up through a
// band-pass filter, then a warm low hum while the lamp burns.
export function playLampWhoosh() {
  const ctx = ensureAudioContext();
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  const bufferLen = ctx.sampleRate * 0.7;
  const buffer = ctx.createBuffer(1, bufferLen, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferLen; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferLen);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.Q.value = 1.2;
  bandpass.frequency.setValueAtTime(300, now);
  bandpass.frequency.exponentialRampToValueAtTime(2400, now + 0.6);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.3, now + 0.15);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
  src.connect(bandpass);
  bandpass.connect(gain);
  gain.connect(masterGain);
  src.start(now);
}

// playSuccessChime rings a small major triad when the boat comes home.
export function playSuccessChime() {
  const ctx = ensureAudioContext();
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    const start = now + i * 0.12;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.16, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(start);
    osc.stop(start + 1);
  });
}

// playPurr hums a soft low purr when Miso is petted.
export function playPurr() {
  const ctx = ensureAudioContext();
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.value = 55;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 22;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 18;
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.07, now + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  lfo.start(now);
  osc.stop(now + 1.5);
  lfo.stop(now + 1.5);
}
