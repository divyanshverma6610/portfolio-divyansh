// Keep real document navigation so each route retains its own metadata and history.
export function installPageTransitions(root: HTMLElement) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const click = document.querySelector<HTMLAudioElement>('#control-click')!;
  let leaving: Animation | undefined;
  let destination: string | undefined;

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

    const fade = !reduced.matches && !!root.animate;

    event.preventDefault();
    const pending = destination !== undefined;
    destination = url.href;
    if (pending) return;

    const sound = waitForClick();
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
