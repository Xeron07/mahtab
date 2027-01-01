/** Two soft notes. Silently does nothing until the browser allows audio. */
export function chime(): void {
  try {
    const audio = new AudioContext();
    [523.25, 783.99].forEach((frequency, index) => {
      const [note, volume, start] = [audio.createOscillator(), audio.createGain(), audio.currentTime + index * 0.35];
      note.frequency.value = frequency;
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(0.18, start + 0.03);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);
      note.connect(volume).connect(audio.destination);
      note.start(start);
      note.stop(start + 1.5);
    });
    setTimeout(() => void audio.close(), 2500);
  } catch { /* audio is a nicety */ }
}

/** System notification, only when permitted and the tab is hidden. */
export function notify(title: string, body: string, tag: string): void {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted' || document.visibilityState === 'visible') return;
  try {
    new Notification(title, { body, tag });
  } catch { /* Android Chrome only allows notifications from a service worker */ }
}
