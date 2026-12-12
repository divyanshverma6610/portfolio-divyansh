// Keep real document navigation so each route retains its own metadata and history.
export function installPageTransitions() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const click = document.querySelector<HTMLAudioElement>('#control-click')!;
  const overlay = document.querySelector<SVGSVGElement>('#page-scribble')!;
  const line = overlay.querySelector('path')!;
  let destination: URL | undefined;

  function coverPage() {
    if (reduced.matches || !line.getAnimations) return;

    overlay.dataset.phase = 'cover';
    const [stroke] = line.getAnimations();
    // Changing the motion preference can cancel the animation during navigation.
    return stroke?.finished.catch(() => {});
  }

  reduced.addEventListener('change', () => {
    if (reduced.matches) delete overlay.dataset.phase;
  });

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
    Promise.all([waitForClick(), coverPage()]).then(() => {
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
    if (reduced.matches) delete overlay.dataset.phase;
    else overlay.dataset.phase = 'reveal';
  });
}
