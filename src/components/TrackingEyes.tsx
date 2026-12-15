import { useEffect, useRef } from 'react';
import { mobileHome } from '../utils/mobileHome';
import { ChatLauncher } from './DevChat';

// Hand-drawn "tap for a tour" and arrow. The button carries the accessible text.
function TourHint() {
  return (
    <svg className="tour-hint" viewBox="0 0 160 119" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <g transform="translate(3 31) rotate(-10)">
        <path d="M9 0Q1 22 10 15M1 7L13 6 M21 8C19 2 9 15 14 17Q17 18 22 8Q20 19 24 16 M30 6L25 26M29 12C38 -1 43 14 28 17" />
        <path d="M45 25Q50 -8 57 0Q58 1 56 3M44 10L56 8 M61 7C54 8 53 20 61 17Q67 14 63 7L61 7 M70 7L68 17Q72 5 78 7" />
        <path d="M95 9C91 1 81 19 88 17Q92 16 96 7Q94 18 98 16 M112 1Q104 24 114 15M104 8L117 6 M123 7C116 6 114 20 122 17Q130 12 125 7L123 7 M132 7C126 22 133 19 140 7Q137 18 141 16 M146 7L144 17Q149 5 154 7" />
      </g>
      <path strokeWidth="3" d="M74 54C89 74 70 90 42 110M48 95L40 112 58 108" />
    </svg>
  );
}

export function TrackingEyes() {
  const pair = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);

  useEffect(() => {
    const face = pair.current!;
    const pupils = Array.from(face.querySelectorAll<HTMLElement>('.hero-pupil'));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia(mobileHome);
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    let point: { x: number; y: number } | undefined;
    let start: { x: number; y: number } | undefined;
    let frame = 0;
    let release = 0;
    let idle = 0;

    // Alternate short glances at the button, the page edge and the tour hint.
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
      start = point = undefined;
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
      if (!event.isPrimary || (!mobile.matches && event.pointerType === 'touch')) return;
      const x = event.clientX;
      const y = event.clientY;
      if (event.type === 'pointerdown') {
        dragged.current = false;
        start = { x, y };
      } else if (start && Math.hypot(x - start.x, y - start.y) > 10) {
        dragged.current = true;
      }
      if (reduced.matches) return;
      clearTimeout(idle);
      clearTimeout(release);
      point = { x, y };
      schedule();
    }
    function lift(event: PointerEvent) {
      if (!event.isPrimary) return;
      start = undefined;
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
    <div className="hero-eyes" ref={pair} onClickCapture={event => {
      // Dragging across the eyes is play, tapping (or using the keyboard) opens Dev.
      if (event.detail && dragged.current) {
        event.preventDefault();
        event.stopPropagation();
      }
    }}>
      <ChatLauncher className="hero-tour" label="Tap for a tour — Chat with Dev">
        <TourHint />
      </ChatLauncher>
      <span className="hero-pair" aria-hidden="true">
        <span className="hero-eye"><span className="hero-pupil" /></span>
        <span className="hero-eye"><span className="hero-pupil" /></span>
      </span>
    </div>
  );
}
