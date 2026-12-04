/** Small UI behaviours: accordion, show-more, marquee pause, copy email, chapters. */
export function initUi() {
  // Services accordion (one open at a time)
  document.querySelectorAll<HTMLElement>('[data-accordion]').forEach((list) => {
    const items = [...list.querySelectorAll<HTMLElement>('.svc')];
    items.forEach((item) => {
      const btn = item.querySelector<HTMLButtonElement>('.svc__btn')!;
      btn.addEventListener('click', () => {
        const willOpen = btn.getAttribute('aria-expanded') !== 'true';
        items.forEach((other) => {
          other.classList.remove('is-open');
          other.querySelector('.svc__btn')?.setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  });

  // Show more (portfolio)
  document.querySelectorAll<HTMLButtonElement>('[data-show-more]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gallery = document.getElementById(btn.dataset.showMore!);
      const hidden = gallery ? [...gallery.querySelectorAll<HTMLElement>('[data-card][hidden]')] : [];
      hidden.slice(0, 12).forEach((el) => el.removeAttribute('hidden'));
      hidden[0]?.querySelector<HTMLElement>('.vcard__frame')?.focus();
      if (hidden.length <= 12) btn.parentElement?.remove();
      window.dispatchEvent(new Event('resize')); // let ScrollTrigger recalculate
    });
  });

  // Marquee pause toggle
  document.querySelectorAll<HTMLElement>('[data-marquee]').forEach((m) => {
    const btn = m.querySelector<HTMLButtonElement>('[data-marquee-toggle]');
    btn?.addEventListener('click', () => {
      const paused = m.classList.toggle('is-paused');
      btn.setAttribute('aria-label', paused ? 'Play logo animation' : 'Pause logo animation');
    });
    m.addEventListener('touchstart', () => m.classList.toggle('is-paused'), { passive: true });
  });

  // Copy email
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    const label = btn.querySelector('[data-copy-label]');
    const status = btn.parentElement?.querySelector('[data-copy-status]');
    let timer: number | undefined;
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy!;
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        const ta = Object.assign(document.createElement('textarea'), { value: text });
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.append(ta);
        ta.select();
        ok = document.execCommand('copy');
        ta.remove();
      }
      btn.classList.toggle('is-copied', ok);
      if (label) label.textContent = ok ? 'Copied!' : 'Press Ctrl+C to copy';
      if (status) status.textContent = ok ? 'Email address copied to clipboard' : 'Copy failed';
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        btn.classList.remove('is-copied');
        if (label) label.textContent = 'Copy email';
      }, 2200);
    });
  });

  // Chapters: background colour + side readout follow the section in view.
  const root = document.documentElement;
  const readout = document.querySelector<HTMLElement>('[data-readout]');
  const num = document.querySelector<HTMLElement>('[data-readout-num]');
  const lab = document.querySelector<HTMLElement>('[data-readout-label]');
  const sections = document.querySelectorAll<HTMLElement>('[data-chapter-section]');
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        root.dataset.chapter = el.dataset.chapterSection;
        if (readout && num && lab) {
          const n = el.dataset.chapterNum || '';
          readout.classList.toggle('is-visible', n !== '00' && n !== '—');
          if (num.textContent !== n) {
            num.style.transform = 'translateY(-100%)';
            setTimeout(() => {
              num.textContent = n;
              num.style.transition = 'none';
              num.style.transform = 'translateY(100%)';
              requestAnimationFrame(() => {
                num.style.transition = '';
                num.style.transform = '';
              });
            }, 250);
          }
          lab.textContent = el.dataset.chapterLabel || '';
        }
      });
    },
    { rootMargin: '-50% 0px -50% 0px' },
  );
  sections.forEach((s) => io.observe(s));
}
