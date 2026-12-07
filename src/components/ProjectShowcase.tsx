import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Columns2, X } from 'lucide-react';
import { ActionLink } from './ActionLink';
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
  const [view, setView] = useState<'loading' | 'carousel' | 'cards'>('loading');
  const ready = view === 'carousel';
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const host = mount.current;
    if (!host) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let generation = 0;
    async function decode(src: string) {
      const image = new Image();
      image.src = src;
      await image.decode();
      return image;
    }
    const images = Promise.all(projects.map(async project => {
      const [image] = await Promise.all([
        decode(project.src),
        project.original && decode(project.original),
      ]);
      return { ...project, image };
    }));

    function restoreCards() {
      engine.current?.destroy();
      engine.current = null;
      setView('cards');
      setFocused(false);
    }

    async function prepare() {
      const attempt = ++generation;
      if (engine.current && !motion.matches) return;
      try {
        const [items, module] = await Promise.all([
          images,
          motion.matches ? null : import('./ui/liquid-glass-carousel'),
        ]);
        if (attempt !== generation || !host) return;
        if (module) {
          engine.current = module.createCarousel(host, null, {
            items, panelHeight: 620, gap: 16, entry: false,
            onActiveChange: setActive, onFocusChange: setFocused, onEntryDone: () => {},
            onFirstFrame: () => setView('carousel'), onRenderError: restoreCards,
          });
          if (engine.current) return;
        }
      } catch {
        if (attempt !== generation) return;
      }
      restoreCards();
    }

    void prepare();
    host.addEventListener('webglcontextlost', restoreCards, true);
    motion.addEventListener('change', prepare);
    return () => {
      generation++;
      host.removeEventListener('webglcontextlost', restoreCards, true);
      motion.removeEventListener('change', prepare);
      engine.current?.destroy();
      engine.current = null;
    };
  }, [projects]);

  // Effects run after React has committed the carousel or the accessible fallback.
  useEffect(() => {
    if (view !== 'loading') document.dispatchEvent(new Event('portfolio-page-ready'));
  }, [view]);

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
            {focused ? <button className="glass-button" onClick={closePreview}>
              <X size={16} aria-hidden="true" /> Close preview
            </button> : <>
              <button className="glass-button glass-button-round" onClick={() => engine.current?.previous()}
                aria-label="Previous project" title="Previous project"><ArrowLeft size={18} aria-hidden="true" /></button>
              <span className="project-count">{String(active + 1).padStart(2, '0')} <span>/ {String(projects.length).padStart(2, '0')}</span></span>
              <button className="glass-button glass-button-round" onClick={() => engine.current?.next()}
                aria-label="Next project" title="Next project"><ArrowRight size={18} aria-hidden="true" /></button>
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
            {!ready && !project.original && <img className="mb-4 w-full aspect-[4/5] object-contain bg-black/5 dark:bg-white/5 rounded-lg"
              src={project.src} alt="" loading="eager" />}
            <h3 className={ready ? 'sr-only' : 'text-xl font-semibold'}>{project.title}</h3>
            <p className="text-base leading-relaxed text-black/75 dark:text-white/75">{project.description}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <ActionLink href={project.link}>{project.action}</ActionLink>
              {ready && !focused && project.original && (
                <button type="button" className="glass-button" onClick={() => engine.current?.openFocus()}>
                  <Columns2 size={16} aria-hidden="true" /> Compare original and print
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
