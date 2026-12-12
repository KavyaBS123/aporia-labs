/** Flip a <PauseButton /> between its pause and play states. */
export function setPlaying(button: Element, playing: boolean) {
  button.setAttribute('data-playing', String(playing));
  const label = button.getAttribute('aria-label') ?? '';
  button.setAttribute('aria-label', label.replace(/^\w+/, playing ? 'Pause' : 'Play'));
}
