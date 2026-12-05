/**
 * Cinematic video player.
 * - Video files (or YouTube players) are only loaded after a visitor clicks a card.
 * - One video at a time; everything is released when the player closes.
 * - If a hosted video fails, an external link (Instagram / YouTube / Drive) is offered.
 */
export function initVideoModal() {
  const dialog = document.querySelector<HTMLDialogElement>('[data-vmodal]');
  if (!dialog) return;
  const video = dialog.querySelector<HTMLVideoElement>('[data-vmodal-video]')!;
  const yt = dialog.querySelector<HTMLElement>('[data-vmodal-yt]')!;
  const stage = dialog.querySelector<HTMLElement>('[data-vmodal-stage]')!;
  const brand = dialog.querySelector<HTMLElement>('[data-vmodal-brand]')!;
  const campaign = dialog.querySelector<HTMLElement>('[data-vmodal-campaign]')!;
  const fallback = dialog.querySelector<HTMLAnchorElement>('[data-vmodal-fallback]')!;
  const fallbackLabel = dialog.querySelector<HTMLElement>('[data-vmodal-fallback-label]')!;
  const alt = dialog.querySelector<HTMLAnchorElement>('[data-vmodal-alt]')!;
  const altLabel = dialog.querySelector<HTMLElement>('[data-vmodal-alt-label]')!;
  const player = dialog.querySelector<HTMLElement>('.vmodal__player')!;
  let opener: HTMLElement | null = null;
  let ratio = 9 / 16; // width / height

  /** Size the player to the largest box of the right shape that fits the screen. */
  const fit = () => {
    const maxW = Math.min(window.innerWidth - 32, 1280);
    const maxH = window.innerHeight * (window.innerWidth < 700 ? 0.74 : 0.78);
    let w = maxW;
    let h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    player.style.width = `${Math.round(w)}px`;
    player.style.height = `${Math.round(h)}px`;
  };
  window.addEventListener('resize', () => dialog.open && fit());

  const reset = () => {
    video.pause();
    video.removeAttribute('src');
    video.load(); // releases the network connection & decoder
    yt.replaceChildren(); // removes the YouTube player entirely
    dialog.classList.remove('is-ready', 'has-error', 'is-youtube');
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
    ratio = d.format === 'landscape' ? 16 / 9 : 9 / 16;
    fit();
    document.documentElement.classList.add('modal-open');
    dialog.showModal();

    if (d.youtube) {
      dialog.classList.add('is-youtube');
      const frame = document.createElement('iframe');
      frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(d.youtube)}?autoplay=1&rel=0&playsinline=1&modestbranding=1`;
      frame.title = `${d.brand || 'Video'} on YouTube`;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.addEventListener('load', () => dialog.classList.add('is-ready'));
      yt.append(frame);
    } else {
      video.src = d.video!;
      video.play()?.catch((err: DOMException) => {
        // Autoplay with sound can be blocked; the native controls remain usable.
        if (err?.name === 'NotAllowedError') dialog.classList.add('is-ready');
      });
    }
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
      ratio = video.videoWidth / video.videoHeight;
      fit();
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
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-video], [data-youtube]');
    if (!btn || !(btn.dataset.video || btn.dataset.youtube)) return;
    e.preventDefault();
    open(btn);
  });

  // Keyboard shortcuts for hosted videos: Space/K play-pause, M mute, F fullscreen, arrows seek.
  dialog.addEventListener('keydown', (e) => {
    if (dialog.classList.contains('is-youtube')) return; // YouTube has its own shortcuts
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
