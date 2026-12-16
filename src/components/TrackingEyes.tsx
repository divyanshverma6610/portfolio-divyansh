import { useEffect, useRef, type MouseEvent } from 'react';
import { mobileHome } from '../utils/mobileHome';

function blink({ currentTarget }: MouseEvent<HTMLButtonElement>) {
  // Keep the button stationary so it stays clickable throughout the blink.
  const eye = currentTarget.firstElementChild!;
  const open = { scale: '1 1' };
  const closed = { scale: '1 .06' };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    eye.animate([closed, closed], 100);
    return;
  }
  eye.animate([
    { ...open, easing: 'ease-in' },
    { ...closed, offset: .36 },
    { ...closed, offset: .48, easing: 'ease-out' },
    open,
  ], 270);
}

export function TrackingEyes() {
  const pair = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const face = pair.current!;
    const pupils = Array.from(face.querySelectorAll<HTMLElement>('.hero-pupil'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia(mobileHome);
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    let point: { x: number; y: number } | undefined;
    let frame = 0;
    let release = 0;
    let idle = 0;

    const looks = ['0%, 24%', '-18%, 2%', '14%, -14%', '0%, 0%'];
    let look = 0;
    function glance() {
      if (!mobile.matches || reduced.matches || document.hidden) return;
      face.style.setProperty('--idle-gaze', `translate(${looks[look]})`);
      look = (look + 1) % looks.length;
      idle = window.setTimeout(glance, 2200 + Math.random() * 2000);
    }

    function rest() {
      clearTimeout(release);
      clearTimeout(idle);
      cancelAnimationFrame(frame);
      frame = 0;
      point = undefined;
      face.style.removeProperty('--idle-gaze');
      for (const pupil of pupils) pupil.style.removeProperty('transform');
      if (mobile.matches && !reduced.matches && !document.hidden) {
        idle = window.setTimeout(glance, 2400);
      }
    }

    function update() {
      frame = 0;
      if (!point) return;
      // Read both stationary eye sockets before moving either pupil.
      const boxes = pupils.map(pupil => pupil.parentElement!.getBoundingClientRect());
      for (const [i, box] of boxes.entries()) {
        const dx = point.x - box.left - box.width / 2;
        const dy = point.y - box.top - box.height / 2;
        const reach = box.width * (mobile.matches ? .16 : .20);
        const distance = Math.max(reach * 3, Math.hypot(dx, dy));
        const vertical = mobile.matches ? reach * 1.7 : reach;
        pupils[i].style.transform = `translate(${dx * reach / distance}px, ${dy * vertical / distance}px)`;
      }
    }
    function schedule() {
      if (point && !frame) frame = requestAnimationFrame(update);
    }
    function track(event: PointerEvent) {
      if (reduced.matches || !event.isPrimary || (!mobile.matches && event.pointerType === 'touch')) return;
      clearTimeout(idle);
      clearTimeout(release);
      point = { x: event.clientX, y: event.clientY };
      schedule();
    }
    function lift(event: PointerEvent) {
      if (!event.isPrimary) return;
      // Let even a short tap register before returning to the resting gaze.
      if (event.pointerType !== 'mouse' && point) release = window.setTimeout(rest, 550);
    }

    rest();
    window.addEventListener('pointerdown', track, options);
    window.addEventListener('pointermove', track, options);
    window.addEventListener('pointerup', lift, options);
    window.addEventListener('pointercancel', rest, options);
    window.addEventListener('pointerout', event => {
      if (!event.relatedTarget && event.pointerType === 'mouse') rest();
    }, options);
    window.addEventListener('scroll', schedule, options);
    window.addEventListener('resize', schedule, options);
    window.addEventListener('blur', rest, options);
    document.addEventListener('visibilitychange', rest, options);
    reduced.addEventListener('change', rest, options);
    mobile.addEventListener('change', rest, options);
    return () => {
      controller.abort();
      clearTimeout(release);
      clearTimeout(idle);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="hero-eyes" ref={pair}>
      {['left', 'right'].map(side => (
        <button key={side} className="hero-eye-button" type="button" aria-label={`Blink ${side} eye`} onClick={blink}>
          <span className="hero-eye"><span className="hero-pupil" /></span>
        </button>
      ))}
    </div>
  );
}
