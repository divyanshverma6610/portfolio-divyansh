import { useId } from 'react';

// Divyansh Verma lettered in Allura. The mask traces across the precomputed glyphs.
export function Signature() {
  const mask = useId();
  return (
    <svg className="hero-signature" role="img" aria-label="Divyansh Verma’s signature" viewBox="5 -63 598 103">
      <defs>
        <mask id={mask}>
          <path className="signature-ink" d="M6.9 -11.8H601.2" stroke="white" strokeWidth="102" pathLength="1" />
        </mask>
      </defs>
      <use href="/divyansh-signature.svg#lettering" fill="currentColor" mask={`url(#${mask})`} />
    </svg>
  );
}
