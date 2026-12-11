/** The only sound in this lab: a soft click (Web Audio, no files). No voice, no music, no success or error sounds. */
let ac: AudioContext | null = null;

function tone(freq: number, length: number, type: OscillatorType, volume: number) {
  try {
    ac ??= new AudioContext();
    if (ac.state === "suspended") void ac.resume();
    const t = ac.currentTime, osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(ac.destination);
    osc.start(t);
    osc.stop(t + length + 0.03);
  } catch { /* sound is a nicety: never break the lab */ }
}

export const SFX = { click: () => tone(720, 0.05, "triangle", 0.06) };
