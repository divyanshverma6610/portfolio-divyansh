import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { LiquidGlassCarouselHandle, LiquidGlassCarouselItem } from './ui/liquid-glass-carousel';

interface Project extends LiquidGlassCarouselItem {
  original?: string;
  description: string;
  link: string;
  action: string;
}

function PortraitComparison({ original, print, aspect = 1, expanded = false }: {
  original: string; print: string; aspect?: number; expanded?: boolean;
}) {
  const [position, setPosition] = useState(50);
  const slider = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (expanded) slider.current?.focus({ preventScroll: true });
  }, [expanded]);

  return (
    <div className="portrait-comparison" style={{ '--portrait-aspect': aspect } as CSSProperties}>
      <img src={print} alt="Portraitify’s lilac halftone print" loading="lazy" />
      <div className="comparison-original" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <img src={original} alt="Original portrait" loading="lazy" />
        <span>Original</span>
      </div>
      <div className="comparison-print-label" style={{ clipPath: `inset(0 0 0 ${position}%)` }}>
        <span>Halftone</span>
      </div>
      <div className="comparison-divider" aria-hidden="true" style={{ left: position + '%' }}>
        <span>‹ ›</span>
      </div>
      <input ref={slider} type="range" min="0" max="100" value={position}
        aria-label="Compare original portrait and halftone print"
        aria-valuetext={`${position}% original portrait`}
        onChange={event => setPosition(event.currentTarget.valueAsNumber)} />
    </div>
  );
}

export function ProjectShowcase({ projects }: { projects: Project[] }) {
  const mount = useRef<HTMLDivElement>(null);
  const engine = useRef<LiquidGlassCarouselHandle | null>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    let disposed = false;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    async function enable() {
      const { createCarousel } = await import('./ui/liquid-glass-carousel');
      if (disposed || motion.matches || engine.current || !host) return;
      engine.current = createCarousel(host, null, {
        items: projects, panelHeight: 620, gap: 16, entry: false,
        onActiveChange: setActive, onFocusChange: setFocused, onEntryDone: () => {},
      });
      setReady(Boolean(engine.current));
    }
    function restoreCards() {
      if (disposed) return;
      engine.current?.destroy();
      engine.current = null;
      setReady(false);
      setFocused(false);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !motion.matches) void enable().catch(restoreCards);
    }, { rootMargin: '180px' });
    function syncMotion() {
      if (motion.matches) restoreCards();
      else void enable().catch(restoreCards);
    }
    host.addEventListener('webglcontextlost', restoreCards, true);
    observer.observe(host);
    motion.addEventListener('change', syncMotion);
    return () => {
      disposed = true;
      observer.disconnect();
      host.removeEventListener('webglcontextlost', restoreCards, true);
      motion.removeEventListener('change', syncMotion);
      engine.current?.destroy();
      engine.current = null;
    };
  }, [projects]);

  const project = projects[active];
  const comparing = ready && focused && Boolean(project.original);
  function closePreview() {
    engine.current?.closeFocus();
    mount.current?.parentElement?.focus({ preventScroll: true });
  }

  return (
    <div className="relative mt-10">
      <div className={'liquid-glass project-stage' + (ready ? ' is-ready' : '')}
        role="region" aria-label="Project previews" aria-roledescription="carousel"
        aria-hidden={!ready} tabIndex={ready ? 0 : -1}
        onKeyDown={event => {
          if (event.target !== event.currentTarget) {
            if (event.key === 'Escape') closePreview();
            return;
          }
          switch (event.key) {
            case 'ArrowRight': engine.current?.next(); break;
            case 'ArrowLeft': engine.current?.previous(); break;
            case 'Enter': focused ? engine.current?.closeFocus() : engine.current?.openFocus(); break;
            case 'Escape': engine.current?.closeFocus(); break;
            default: return;
          }
          event.preventDefault();
        }}>
        <div ref={mount} className="project-track" style={{ visibility: comparing ? 'hidden' : undefined }} />
        {comparing && project.original && <div className="comparison-stage">
          <PortraitComparison original={project.original} print={project.src} aspect={project.aspect} expanded />
        </div>}
        {ready && <>
          <div className="project-stage-title" aria-live="polite">{projects[active].title}</div>
          <div className="project-controls">
            {focused ? <button onClick={closePreview}>Close preview</button> : <>
              <button onClick={() => engine.current?.previous()} aria-label="Previous project">Prev</button>
              <span>{String(active + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
              <button onClick={() => engine.current?.next()} aria-label="Next project">Next</button>
            </>}
          </div>
        </>}
      </div>
      <div className={ready ? 'mt-5' : 'grid gap-5 md:grid-cols-3'}>
        {projects.map((project, index) => (
          <article key={project.title} hidden={ready && index !== active}
            className={ready ? 'max-w-2xl' : 'liquid-glass rounded-2xl p-5'}>
            {!ready && project.original && <div className="mb-4">
              <PortraitComparison original={project.original} print={project.src} aspect={project.aspect} />
            </div>}
            {!ready && !project.original && <img className="mb-4 w-full aspect-[4/5] object-contain bg-white/5 rounded-lg"
              src={project.src} alt="" loading="lazy" />}
            <h3 className={ready ? 'sr-only' : 'text-xl font-semibold'}>{project.title}</h3>
            <p className="text-base leading-relaxed text-white/75">{project.description}</p>
            {ready && !focused && project.original && <button type="button" onClick={() => engine.current?.openFocus()}
              className="mt-2 mr-5 py-2 cursor-pointer text-sm text-white underline underline-offset-4">Compare original and print</button>}
            <a href={project.link} target="_blank" rel="noopener noreferrer"
              className="inline-block mt-2 py-2 text-sm font-medium text-[#a4f4fd] underline underline-offset-4 hover:text-white">{project.action}</a>
          </article>
        ))}
      </div>
    </div>
  );
}
