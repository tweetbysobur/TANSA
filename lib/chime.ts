let audio: AudioContext | undefined;

/** Call inside a tap. Phones only allow sound that a tap has unlocked. */
export function readySound() {
  try {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
  } catch {
    // No sound on this device. The pop-up still shows.
  }
}

/** Two soft notes: rising when a change is saved, falling when it is not. */
export function chime(good = true) {
  if (audio?.state !== "running") return;
  (good ? [659, 988] : [330, 247]).forEach((pitch, i) => {
    const at = audio!.currentTime + i * 0.11, note = audio!.createOscillator(), level = audio!.createGain();
    note.frequency.value = pitch;
    level.gain.setValueAtTime(0.0001, at);
    level.gain.exponentialRampToValueAtTime(0.16, at + 0.015);
    level.gain.exponentialRampToValueAtTime(0.0001, at + 0.4);
    note.connect(level).connect(audio!.destination);
    note.start(at);
    note.stop(at + 0.42);
  });
}
