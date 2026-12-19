export function StartupLoader() {
  return (
    <div id="portfolio-startup" data-lenis-prevent="" role="status" aria-label="Loading portfolio">
      <div aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} style={{ transform: 'rotate(' + i * 30 + 'deg)' }}>
            <i style={{ animationDelay: i * 100 + 'ms' }} />
          </span>
        ))}
      </div>
    </div>
  );
}
