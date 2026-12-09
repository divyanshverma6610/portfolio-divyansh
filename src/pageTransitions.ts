// Keep real document navigation so each route retains its own metadata and history.
export function installPageTransitions(root: HTMLElement) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const click = new Audio();
  click.preload = 'auto';
  click.src = '/sounds/navigation-click.wav';
  click.volume = .55;
  let leaving: Animation | undefined;
  let destination: string | undefined;

  function playClick() {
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
      click.currentTime = 0;
      click.play().catch(done);
    });
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
      || event.altKey || event.shiftKey) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!(link instanceof HTMLAnchorElement) || link.hasAttribute('download')
      || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '')
      || !['/', '/projects', '/contact'].includes(url.pathname)) return;

    const inNav = !!link.closest('.site-header nav');
    const fade = !reduced.matches && !!root.animate;
    if (!inNav && !fade) return;

    event.preventDefault();
    const pending = destination !== undefined;
    destination = url.href;
    if (pending) return;

    const sound = inNav ? playClick() : undefined;
    if (fade) {
      leaving = root.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 140, easing: 'ease-in', fill: 'forwards',
      });
    }
    Promise.all([sound, leaving?.finished]).then(() => {
      if (destination) location.assign(destination);
    });
  });

  window.addEventListener('pageshow', event => {
    destination = undefined;
    leaving?.cancel();
    leaving = undefined;
    if (event.persisted && !reduced.matches) {
      root.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
    }
  });
}
