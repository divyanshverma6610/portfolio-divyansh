import { useState, type CSSProperties } from 'react';

// The comparison is at most 182 CSS pixels wide on phones and about 350 on desktop.
const previewSizes = '(max-width: 41rem) 182px, 352px';

function previewSources(src: string) {
  const base = src.replace(/\.webp$/, '');
  return `${base}-416.webp 416w, ${base}-704.webp 704w, ${src} 899w`;
}

export function PortraitComparison({ original, print, aspect }: { original: string; print: string; aspect: number }) {
  const [position, setPosition] = useState(50);

  return (
    <div className="portrait-comparison" style={{ '--portrait-aspect': aspect } as CSSProperties}>
      <img src={print} srcSet={previewSources(print)} sizes={previewSizes} alt="Portraitify’s lilac halftone print" loading="eager" draggable={false} />
      <div className="comparison-original" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <img src={original} srcSet={previewSources(original)} sizes={previewSizes} alt="Original portrait" loading="eager" draggable={false} />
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
