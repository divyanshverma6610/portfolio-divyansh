import { useEffect, useRef } from 'react';

// The minimal two-eye variant of the supplied EyeTracking component.
function Eye() {
  const eye = useRef<HTMLSpanElement>(null);
  const pupil = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    let cursor: { x: number; y: number } | undefined;
    let frame = 0;
    function update() {
      frame = 0;
      if (!eye.current || !pupil.current || !cursor || reduced.matches) return;
      const rect = eye.current.getBoundingClientRect();
      const dx = cursor.x - rect.left - rect.width / 2;
      const dy = cursor.y - rect.top - rect.height / 2;
      const reach = rect.width * .20;
      const gain = reach / Math.max(reach * 3, Math.hypot(dx, dy));
      pupil.current.style.transform = `translate(${dx * gain}px, ${dy * gain}px)`;
    }
    function schedule() {
      if (cursor && !frame) frame = requestAnimationFrame(update);
    }
    function rest() {
      cursor = undefined;
      pupil.current?.style.removeProperty('transform');
    }
    window.addEventListener('pointermove', e => {
      if (reduced.matches || e.pointerType === 'touch') return;
      cursor = { x: e.clientX, y: e.clientY };
      schedule();
    }, options);
    window.addEventListener('pointerout', e => { if (!e.relatedTarget) rest(); }, options);
    window.addEventListener('scroll', schedule, options);
    window.addEventListener('resize', schedule, options);
    window.addEventListener('blur', rest, options);
    reduced.addEventListener('change', rest, options);
    return () => { controller.abort(); cancelAnimationFrame(frame); };
  }, []);

  return <span className="hero-eye" ref={eye}><span ref={pupil} className="hero-pupil" /></span>;
}

export function TrackingEyes() {
  return <div className="hero-eyes" aria-hidden="true"><Eye /><Eye /></div>;
}
