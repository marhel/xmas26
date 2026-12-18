// Korta ljud syntetiserade med Web Audio – inga ljudfiler.
// Varje spelat ljud skickas också som händelsen 'schackpussel-ljud' (används av testerna).

// [frekvens (Hz), start (s), längd (s), slutfrekvens?]
const notes = {
  ratt: [[660, 0, .09], [880, .08, .12]],
  fel: [[330, 0, .12], [220, .11, .2]], // ner en ren kvint (3:2)
  lost: [[523, 0, .12], [659, .1, .12], [784, .2, .12], [1047, .3, .35]],
};
const waveform = { ratt: 'sine', fel: 'triangle', lost: 'sine' };

const mutedKey = 'schackpussel-ljud';
let context;

export function isMuted() {
  try {
    return localStorage.getItem(mutedKey) === 'av';
  } catch {
    return false;
  }
}

export function setMuted(muted) {
  try {
    if (muted) localStorage.setItem(mutedKey, 'av');
    else localStorage.removeItem(mutedKey);
  } catch {
    // Utan lokal lagring gäller valet bara tills sidan laddas om.
  }
}

function playNotes(name) {
  context ??= new AudioContext();
  if (context.state === 'suspended') context.resume();
  const now = context.currentTime;
  for (const [frequency, start, length, endFrequency] of notes[name]) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = waveform[name];
    oscillator.frequency.setValueAtTime(frequency, now + start);
    if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + start + length);
    // Mjuk in- och uttoning, annars klickar det.
    gain.gain.setValueAtTime(0, now + start);
    gain.gain.linearRampToValueAtTime(.2, now + start + .01);
    gain.gain.exponentialRampToValueAtTime(.001, now + start + length);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now + start);
    oscillator.stop(now + start + length + .02);
  }
}

export function playSound(name) {
  if (isMuted()) return;
  try {
    playNotes(name);
  } catch {
    // Utan ljud går pusslet ändå att lösa.
  }
  document.dispatchEvent(new CustomEvent('schackpussel-ljud', { detail: name }));
}
