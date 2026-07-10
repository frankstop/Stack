let context;

function ctx() {
  context ||= new (window.AudioContext || window.webkitAudioContext)();
  if (context.state === 'suspended') context.resume();
  return context;
}

export function cue(name, enabled = true) {
  if (!enabled || !window.AudioContext) return;
  const audio = ctx();
  const now = audio.currentTime;
  const notes = {
    lift: [[330, 0, 0.04]],
    place: [[220, 0, 0.05], [330, 0.045, 0.08]],
    clear: [[440, 0, 0.08], [660, 0.07, 0.12], [880, 0.15, 0.15]],
    combo: [[523, 0, 0.07], [659, 0.06, 0.07], [784, 0.12, 0.13]],
    invalid: [[145, 0, 0.12]],
    gameover: [[330, 0, 0.12], [247, 0.11, 0.15], [196, 0.25, 0.25]]
  }[name] || [];
  notes.forEach(([frequency, delay, duration]) => {
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = name === 'invalid' ? 'square' : 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, now + delay);
    gain.gain.exponentialRampToValueAtTime(0.09, now + delay + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(now + delay);
    oscillator.stop(now + delay + duration + 0.02);
  });
}
