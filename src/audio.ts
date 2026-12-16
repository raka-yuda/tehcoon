let audio: AudioContext | undefined;
export function unlock() {
  audio ??= new AudioContext();
  if (audio.state === "suspended") void audio.resume();
}
export function sound(notes: number[]) {
  if (!audio) return;
  for (const [i, hz] of notes.entries()) {
    const osc = audio.createOscillator(),
      gain = audio.createGain();
    const at = audio.currentTime + i * 0.085;
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0.05, at);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.25);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + 0.26);
  }
}
