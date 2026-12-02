// From Uiverse.io by csozidev - https://uiverse.io/csozidev/weak-bulldog-22
// MIT License, Copyright (c) csozidev (Csőke Zalán)

export function StartupLoader() {
  return (
    <dialog id="portfolio-startup" aria-label="Loading portfolio">
      <div className="startup-stack" aria-hidden="true">
        {[1, 2, 3, 4].map(layer => (
          <div className="startup-layer" key={layer}>
            <i className="startup-left" />
            <i className="startup-right" />
            <i className="startup-top" />
          </div>
        ))}
      </div>
      <button type="button" className="glass-button startup-skip" hidden>Open portfolio now</button>
    </dialog>
  );
}
