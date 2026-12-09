import { useEffect, useRef } from 'react';
import { motion, useSpring } from 'motion/react';

// The minimal two-eye variant of the supplied EyeTracking component.
function Eye() {
  const eye = useRef<HTMLSpanElement>(null);
  const spring = { stiffness: 300, damping: 25, mass: .5 };
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const controller = new AbortController();
    const options = { signal: controller.signal, passive: true };
    let cursor: { x: number; y: number } | undefined;
    let frame = 0;
    function update() {
      frame = 0;
      if (!eye.current || !cursor || reduced.matches) return;
      const rect = eye.current.getBoundingClientRect();
      const dx = cursor.x - rect.left - rect.width / 2;
      const dy = cursor.y - rect.top - rect.height / 2;
      const reach = rect.width * .20;
      const gain = reach / Math.max(reach * 3, Math.hypot(dx, dy));
      x.set(dx * gain);
      y.set(dy * gain);
    }
    function schedule() {
      if (cursor && !frame) frame = requestAnimationFrame(update);
    }
    function rest() {
      cursor = undefined;
      x.jump(0);
      y.jump(0);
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
  }, [x, y]);

  return <span className="hero-eye" ref={eye}><motion.span className="hero-pupil" style={{ x, y }} /></span>;
}

export function TrackingEyes() {
  return <div className="hero-eyes" aria-hidden="true"><Eye /><Eye /></div>;
}
