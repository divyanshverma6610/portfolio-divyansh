// Adapted from Componentry’s Text Repel for the compact Dev launcher.
// https://componentry.dev/docs/components/text-repel
import type { PointerEvent } from 'react';

export function TextRepel({ text, radius, strength }: { text: string; radius: number; strength: number }) {
  function repel(event: PointerEvent<HTMLSpanElement>) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const row = event.currentTarget;
    const rect = row.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Measure the stationary slot so the glyph never chases its own position.
    for (const letter of row.querySelectorAll<HTMLElement>('.dev-letter')) {
      const slot = letter.parentElement!;
      const dx = slot.offsetLeft + slot.offsetWidth / 2 - x;
      const dy = slot.offsetTop + slot.offsetHeight / 2 - y;
      const distance = Math.hypot(dx, dy);
      const gain = strength * Math.max(0, 1 - distance / radius) ** 2 / (distance || 1);
      letter.style.transform = `translate(${dx * gain}px, ${dy * gain}px)`;
    }
  }

  function reset(event: PointerEvent<HTMLSpanElement>) {
    for (const letter of event.currentTarget.querySelectorAll<HTMLElement>('.dev-letter')) {
      letter.style.removeProperty('transform');
    }
  }

  return (
    <span className="dev-repel" aria-hidden="true" onPointerMove={repel} onPointerLeave={reset} onPointerCancel={reset}>
      {Array.from(text, (letter, index) => (
        <span key={index}><span className="dev-letter">{letter}</span></span>
      ))}
    </span>
  );
}
