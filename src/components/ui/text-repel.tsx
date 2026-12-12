// Adapted from Componentry’s Text Repel.
// https://componentry.dev/docs/components/text-repel
import type { PointerEvent } from 'react';

interface TextRepelProps {
  text: string;
  radius?: number;
  strength?: number;
  variant?: 'compact' | 'heading';
}

export function TextRepel({ text, radius = 120, strength = 45, variant = 'compact' }: TextRepelProps) {
  const heading = variant === 'heading';

  function repel(event: PointerEvent<HTMLSpanElement>) {
    if ((!heading && event.pointerType !== 'mouse') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const row = event.currentTarget;
    // Keep the reach and travel proportional to the heading on smaller screens.
    const scale = heading ? Math.min(1, row.offsetHeight / 120) : 1;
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
      const tilt = heading ? ` rotate(${x * .3}deg)` : '';
      letter.style.transform = `translate(${x}px, ${dy * gain}px)${tilt}`;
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
      className={heading ? 'hero-repel' : 'dev-repel'}
      aria-hidden="true"
      onPointerDown={heading ? repel : undefined}
      onPointerMove={repel}
      onPointerUp={event => { if (event.pointerType !== 'mouse') reset(event); }}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      {Array.from(text, (letter, index) => (
        <span key={index}>
          {letter === ' ' ? ' ' : <span data-repel-letter="" className={heading ? 'hero-letter' : 'dev-letter'}>{letter}</span>}
        </span>
      ))}
    </span>
  );
}
