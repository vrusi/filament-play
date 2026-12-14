// All the sound, made in code: the Vell hum and the wind of a Hush storm.

let audio = null, master = null, wind = null;

// Browsers only allow sound after a click or a key, so nothing is opened until it is needed.
function openAudio() {
  if (!audio) {
    audio = new AudioContext();
    master = audio.createGain();
    master.gain.value = settings.volume;
    master.connect(audio.destination);
  }
  audio.resume();
  return audio;
}

// The menu silences everything. Closing it also picks up a changed volume.
const pauseSound = () => audio?.suspend();
function resumeSound() {
  if (!audio) return;
  master.gain.value = settings.volume;
  audio.resume();
}

// The Vell speak in light, so each of their lines gets a soft two-note hum. A storm muffles it.
const PITCH = { calm: 440, pale: 494, gold: 523, violet: 370, hardViolet: 311, dimViolet: 294, dim: 262, none: 0 };

function chime(mood = 'calm', muffled = false) {
  const base = PITCH[mood];
  if (!base) return;
  openAudio();
  [base, base * 1.5].forEach((frequency, i) => {
    const tone = audio.createOscillator(), volume = audio.createGain();
    const at = audio.currentTime + i * 0.09;
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0, at);
    volume.gain.linearRampToValueAtTime(muffled ? 0.012 : 0.04, at + 0.05);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.7);
    tone.connect(volume).connect(master);
    tone.start(at);
    tone.stop(at + 0.75);
  });
}

// Looping noise through a filter that slowly opens and closes, like gusts.
function makeWind() {
  openAudio();
  const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const noise = audio.createBufferSource(), low = audio.createBiquadFilter(), volume = audio.createGain();
  const gust = audio.createOscillator(), depth = audio.createGain();
  noise.buffer = buffer;
  noise.loop = true;
  low.type = 'lowpass';
  low.frequency.value = 400;
  volume.gain.value = 0;
  gust.frequency.value = 0.13;
  depth.gain.value = 180;
  gust.connect(depth).connect(low.frequency);
  noise.connect(low).connect(volume).connect(master);
  noise.start();
  gust.start();
  return volume;
}

// `strength` is how stormy it is, from 0 to 1.
function setWind(strength) {
  if (!wind && !strength) return;
  wind ||= makeWind();
  wind.gain.setTargetAtTime(strength * 0.12, audio.currentTime, 0.2);
}
