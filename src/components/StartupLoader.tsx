const rings = ['outer', 'primary', 'counter', 'accent'] as const;

export function StartupLoader() {
  return (
    <dialog id="portfolio-startup" aria-label="Loading portfolio">
      <div className="startup-indicator">
        <div className="startup-orbit" aria-hidden="true">
          {rings.map(ring => <span key={ring} className={`startup-ring startup-ring-${ring}`} />)}
        </div>
        <output aria-live="polite">Loading portfolio…</output>
      </div>
    </dialog>
  );
}
