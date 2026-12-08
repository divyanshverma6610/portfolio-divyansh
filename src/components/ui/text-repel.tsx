// Adapted from Componentry’s Text Repel for the compact Dev launcher.
// https://componentry.dev/docs/components/text-repel
import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, type MotionValue } from 'motion/react';

type Pointer = { x: number; y: number } | null;
const spring = { stiffness: 250, damping: 16, mass: .45 };

function RepelLetter({ letter, pointer, radius, strength }: {
  letter: string; pointer: MotionValue<Pointer>; radius: number; strength: number;
}) {
  const slot = useRef<HTMLSpanElement>(null);
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  useEffect(() => pointer.on('change', point => {
    const element = slot.current;
    if (!element || !point) {
      x.set(0);
      y.set(0);
      return;
    }
    // Measure the stationary slot so a moving glyph never chases its own position.
    const dx = element.offsetLeft + element.offsetWidth / 2 - point.x;
    const dy = element.offsetTop + element.offsetHeight / 2 - point.y;
    const distance = Math.hypot(dx, dy);
    const force = strength * Math.max(0, 1 - distance / radius) ** 2;
    x.set(force * dx / (distance || 1));
    y.set(force * dy / (distance || 1));
  }), [pointer, radius, strength, x, y]);

  return <span ref={slot}><motion.span className="dev-letter" style={{ x, y }}>{letter}</motion.span></span>;
}

export function TextRepel({ text, radius, strength }: { text: string; radius: number; strength: number }) {
  const pointer = useMotionValue<Pointer>(null);
  return (
    <span className="dev-repel" aria-hidden="true" onPointerMove={event => {
      if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const rect = event.currentTarget.getBoundingClientRect();
      pointer.set({ x: event.clientX - rect.left, y: event.clientY - rect.top });
    }} onPointerLeave={() => pointer.set(null)}>
      {Array.from(text, (letter, index) => (
        <RepelLetter key={index} letter={letter} pointer={pointer} radius={radius} strength={strength} />
      ))}
    </span>
  );
}
