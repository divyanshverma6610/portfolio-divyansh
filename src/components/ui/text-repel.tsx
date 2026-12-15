// Adapted from Componentry’s Text Repel.
// https://componentry.dev/docs/components/text-repel
import type { PointerEvent } from 'react';

interface TextRepelProps {
  text: string;
  radius?: number;
  strength?: number;
}

export function TextRepel({ text, radius = 120, strength = 45 }: TextRepelProps) {
  function repel(event: PointerEvent<HTMLSpanElement>) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const row = event.currentTarget;
    // Keep the reach and travel proportional to the heading on smaller screens.
    const scale = Math.min(1, row.offsetHeight / 120);
    const reach = radius * scale;

    // Measure the stationary slot so the glyph never chases its own position.
    for (const letter of row.querySelectorAll<HTMLElement>('[data-repel-letter]')) {
      const slot = letter.parentElement!.getBoundingClientRect();
      const dx = slot.left + slot.width / 2 - event.clientX;
      const dy = slot.top + slot.height / 2 - event.clientY;
      const distance = Math.hypot(dx, dy);
      if (distance >= reach || distance === 0) {
        letter.style.removeProperty('transform');
        continue;
      }
      const gain = strength * scale * (1 - distance / reach) ** 2 / distance;
      const x = dx * gain;
      letter.style.transform = `translate(${x}px, ${dy * gain}px) rotate(${x * .3}deg)`;
    }
  }

  function reset(event: PointerEvent<HTMLSpanElement>) {
    for (const letter of event.currentTarget.querySelectorAll<HTMLElement>('[data-repel-letter]')) {
      letter.style.removeProperty('transform');
    }
  }

  return (
    <span
      data-text-repel=""
      className="hero-repel"
      aria-hidden="true"
      onPointerDown={repel}
      onPointerMove={repel}
      onPointerUp={event => { if (event.pointerType !== 'mouse') reset(event); }}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      {Array.from(text, (letter, index) => (
        <span key={index}>
          {letter === ' ' ? ' ' : <span data-repel-letter="" className="hero-letter">{letter}</span>}
        </span>
      ))}
    </span>
  );
}
