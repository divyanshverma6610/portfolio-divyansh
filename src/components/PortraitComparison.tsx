import { useState, type CSSProperties } from 'react';

export function PortraitComparison({ original, print, aspect }: { original: string; print: string; aspect: number }) {
  const [position, setPosition] = useState(50);

  return (
    <div className="portrait-comparison" style={{ '--portrait-aspect': aspect } as CSSProperties}>
      <img src={print} alt="Portraitify’s lilac halftone print" loading="eager" />
      <div className="comparison-original" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <img src={original} alt="Original portrait" loading="eager" />
        <span>Original</span>
      </div>
      <div className="comparison-print-label" style={{ clipPath: `inset(0 0 0 ${position}%)` }}>
        <span>Halftone</span>
      </div>
      <div className="comparison-divider" aria-hidden="true" style={{ left: position + '%' }}>
        <span>‹ ›</span>
      </div>
      <input type="range" min="0" max="100" value={position}
        aria-label="Compare original portrait and halftone print"
        aria-valuetext={`${position}% original portrait`}
        onChange={event => setPosition(event.currentTarget.valueAsNumber)} />
    </div>
  );
}
