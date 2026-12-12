// Keep real document navigation so each route retains its own metadata and history.
export function installPageTransitions() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const click = document.querySelector<HTMLAudioElement>('#control-click')!;
  const overlay = document.querySelector<SVGSVGElement>('#page-scribble')!;
  const line = overlay.querySelector('path')!;
  let stroke: Animation | undefined;
  let destination: URL | undefined;

  function resetStroke() {
    stroke?.cancel();
    stroke = undefined;
    delete overlay.dataset.phase;
  }

  function scribble(phase: 'cover' | 'reveal') {
    resetStroke();
    if (reduced.matches || !line.animate) return;

    overlay.dataset.phase = phase;
    // The head draws across the page, then the tail follows the same route.
    // Widen the stroke at the handoff so even the corners are completely inked.
    const covering = phase === 'cover';
    const animation = line.animate(covering ? [
      { strokeDashoffset: '1', strokeWidth: '112px' },
      { strokeDashoffset: '.32', strokeWidth: '136px', offset: .68 },
      { strokeDashoffset: '0', strokeWidth: '360px' },
    ] : [
      { strokeDashoffset: '2', strokeWidth: '360px' },
      { strokeDashoffset: '1.68', strokeWidth: '136px', offset: .32 },
      { strokeDashoffset: '1', strokeWidth: '112px' },
    ], {
      duration: 480,
      easing: 'cubic-bezier(.28,.2,.68,.84)',
      fill: 'both',
    });
    stroke = animation;
    return animation.finished.then(() => {
      if (!covering && stroke === animation) resetStroke();
    }, () => { /* A new navigation can interrupt the reveal. */ });
  }

  document.addEventListener('portfolio-reveal', () => scribble('reveal'), { once: true });
  reduced.addEventListener('change', () => { if (reduced.matches) resetStroke(); });

  function waitForClick() {
    if (click.paused || click.ended) return;
    return new Promise<void>(resolve => {
      // Slow or blocked audio must never hold up navigation.
      const deadline = window.setTimeout(done, 300);
      function done() {
        clearTimeout(deadline);
        click.removeEventListener('ended', done);
        click.removeEventListener('error', done);
        resolve();
      }
      click.addEventListener('ended', done);
      click.addEventListener('error', done);
    });
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
      || event.altKey || event.shiftKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!(link instanceof HTMLAnchorElement) || link.hasAttribute('download')
      || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.hash
      || !['/', '/projects', '/contact'].includes(url.pathname)) return;

    event.preventDefault();
    if (destination) {
      destination = url;
      return;
    }
    if (url.href === location.href) {
      window.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' });
      return;
    }

    destination = url;
    Promise.all([waitForClick(), scribble('cover')]).then(() => {
      if (!destination) return;
      if (overlay.dataset.phase === 'cover') {
        try {
          sessionStorage.setItem('portfolio-scribble', destination.pathname);
        } catch { /* Navigation still works if storage is blocked. */ }
      }
      location.assign(destination.href);
    });
  });

  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    destination = undefined;
    scribble('reveal');
  });
}
