/**
 * Cinematic video player.
 * - Video files are only requested after a visitor clicks a card.
 * - One video at a time; the source is released when the player closes.
 * - If playback fails, an external link (Instagram / Drive / other) is offered.
 */
export function initVideoModal() {
  const dialog = document.querySelector<HTMLDialogElement>('[data-vmodal]');
  if (!dialog) return;
  const video = dialog.querySelector<HTMLVideoElement>('[data-vmodal-video]')!;
  const stage = dialog.querySelector<HTMLElement>('[data-vmodal-stage]')!;
  const brand = dialog.querySelector<HTMLElement>('[data-vmodal-brand]')!;
  const campaign = dialog.querySelector<HTMLElement>('[data-vmodal-campaign]')!;
  const fallback = dialog.querySelector<HTMLAnchorElement>('[data-vmodal-fallback]')!;
  const fallbackLabel = dialog.querySelector<HTMLElement>('[data-vmodal-fallback-label]')!;
  const alt = dialog.querySelector<HTMLAnchorElement>('[data-vmodal-alt]')!;
  const altLabel = dialog.querySelector<HTMLElement>('[data-vmodal-alt-label]')!;
  const player = dialog.querySelector<HTMLElement>('.vmodal__player')!;
  let opener: HTMLElement | null = null;

  const reset = () => {
    video.pause();
    video.removeAttribute('src');
    video.load(); // releases the network connection & decoder
    dialog.classList.remove('is-ready', 'has-error');
    player.style.removeProperty('--ar');
  };

  const open = (btn: HTMLElement) => {
    const d = btn.dataset;
    opener = btn;
    reset();
    brand.textContent = d.brand || '';
    campaign.textContent = d.campaign || '';
    campaign.hidden = !d.campaign;
    const hasFallback = !!d.fallback;
    for (const [a, l] of [[fallback, fallbackLabel], [alt, altLabel]] as const) {
      a.hidden = !hasFallback;
      if (hasFallback) {
        a.href = d.fallback!;
        l.textContent = d.fallbackLabel || 'Watch elsewhere';
      }
    }
    document.documentElement.classList.add('modal-open');
    dialog.showModal();
    video.src = d.video!;
    const attempt = video.play();
    attempt?.catch((err: DOMException) => {
      // Autoplay with sound can be blocked; the native controls remain usable.
      if (err?.name === 'NotAllowedError') dialog.classList.add('is-ready');
    });
    dialog.querySelector<HTMLElement>('[data-vmodal-close]')?.focus();
  };

  const close = () => {
    if (dialog.open) dialog.close();
  };

  dialog.addEventListener('close', () => {
    reset();
    document.documentElement.classList.remove('modal-open');
    opener?.focus({ preventScroll: true });
  });

  video.addEventListener('loadedmetadata', () => {
    if (video.videoWidth && video.videoHeight) {
      player.style.setProperty('--ar', `${video.videoWidth} / ${video.videoHeight}`);
    }
  });
  video.addEventListener('canplay', () => dialog.classList.add('is-ready'));
  video.addEventListener('playing', () => dialog.classList.add('is-ready'));
  video.addEventListener('waiting', () => dialog.classList.remove('is-ready'));
  video.addEventListener('error', () => {
    if (!video.getAttribute('src')) return; // error from releasing the source
    dialog.classList.add('has-error');
  });

  dialog.querySelector('[data-vmodal-close]')?.addEventListener('click', close);
  // Click outside the player / caption closes the modal.
  stage.addEventListener('click', (e) => {
    if (e.target === stage) close();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });

  document.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-video]');
    if (!btn) return;
    e.preventDefault();
    open(btn);
  });

  // Keyboard shortcuts while open: Space/K play-pause, M mute, F fullscreen, arrows seek.
  dialog.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (t === video) return; // native controls handle their own keys
    if (t.tagName === 'A' || (t.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter'))) return;
    switch (e.key.toLowerCase()) {
      case ' ':
      case 'k':
        e.preventDefault();
        video.paused ? video.play() : video.pause();
        break;
      case 'm':
        video.muted = !video.muted;
        break;
      case 'f':
        if (document.fullscreenElement) document.exitFullscreen();
        else video.requestFullscreen?.();
        break;
      case 'arrowright':
        video.currentTime = Math.min(video.duration || 0, video.currentTime + 5);
        break;
      case 'arrowleft':
        video.currentTime = Math.max(0, video.currentTime - 5);
        break;
    }
  });
}
