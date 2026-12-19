import { useCallback, useEffect, useRef, useState } from 'react';
import { PROJECTS } from '../projects';
import TiltedCard, { TiltedCardLayer } from './TiltedCard';
import { OrbitMark } from './OrbitMark';
import { Scramble } from './StarCursor';
import { smooth } from './horizon';

const count = PROJECTS.length;
const clamp = (value: number, max = 1) => Math.min(max, Math.max(0, value));

// Keep the spacing fixed as projects are added. Recycle just the slot at
// the back of the wheel when the selection advances by one.
const cardSize = 320;
const slots = Array.from({ length: 12 }, (_, i) => i);
const wrap = (value: number, length: number) => ((value % length) + length) % length;

const stride = .57;
const lead = .16;
const travel = lead * 2 + (count - 1) * stride;
// Hold the wheel briefly as the last cover starts to drift away.
const scrollSpan = travel + .32;

type ProjectRecordProps = {
  scroll: (y: number) => void;
  keyboardActive: boolean;
  onStep: () => void;
};

export function ProjectRecord(props: ProjectRecordProps) {
  if (!count) return (
    <section id="projects" className="projects empty-wheel" tabIndex={-1}>
      <h2>No projects published yet</h2>
    </section>
  );
  return <Wheel {...props} />;
}

function Wheel({ scroll, keyboardActive, onStep }: ProjectRecordProps) {
  const section = useRef<HTMLElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const current = PROJECTS[index];

  const choose = useCallback((item: number) => {
    const reel = section.current!;
    const unit = (reel.offsetHeight - wheel.current!.offsetHeight) / scrollSpan;
    const y = reel.offsetTop + (lead + stride * item) * unit;
    scroll(y);
  }, [scroll]);

  useEffect(() => {
    if (!keyboardActive) return;
    function navigate(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      if (document.documentElement.classList.contains('loading') ||
          (event.target instanceof Element && event.target.closest('dialog'))) return;
      event.preventDefault();
      choose((index + (event.key === 'ArrowRight' ? 1 : -1) + count) % count);
    }
    window.addEventListener('keydown', navigate);
    return () => window.removeEventListener('keydown', navigate);
  }, [keyboardActive, index, choose]);

  useEffect(() => {
    const reel = section.current!;
    const ring = wheel.current!;
    const cards = Array.from(ring.children) as HTMLElement[];
    const info = reel.querySelector<HTMLElement>('.project-info')!;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const stacked = matchMedia('(max-width:799px) and (min-height:420px) and (max-aspect-ratio:50/43)');
    let pending = 0, last = -1, previousFrame = 0, lastScroll = 0;
    let progress = 0, visibility = 0;
    let height = 0, width = 0, start = 0, unit = 0;
    let lastProgress = -1, lastEntrance = -1, lastExit = -1;
    function paint(now: number) {
      pending = 0;
      if (!unit) return;
      const distance = (window.scrollY - start) / unit;
      const position = clamp((distance - lead) / stride, count - 1);
      // Follow a continuous gesture, then ease into the closest slot even
      // if a short wheel or touch gesture finishes between two projects.
      const settled = now - lastScroll > 135;
      const target = settled ? Math.round(position) : Math.floor(position) + smooth(position % 1);
      const dt = Math.min(48, Math.max(0, now - previousFrame));
      previousFrame = now;
      progress = reduced.matches ? Math.round(position)
        : progress + (target - progress) * (1 - Math.exp(-dt / 90));
      if (Math.abs(target - progress) < .0005) progress = target;
      const active = Math.round(progress);
      if (last !== active) {
        // Follow the cover changing at the front, ignoring initial layout and resizes.
        if (last >= 0 && lastScroll !== -Infinity && distance >= 0 && distance <= travel) onStep();
        setIndex(active);
        last = active;
        visibility = 0;
      }
      const entered = distance > -1 && distance < scrollSpan + 1;
      reel.classList.toggle('entered', entered);
      if (!entered) {
        progress = Math.round(position);
        visibility = 0;
        return;
      }

      // Tie the entrance and exit to the same scroll position as the sky.
      // Reversing direction retraces the arc, even halfway through a transition.
      const entrance = reduced.matches ? 1 : smooth((distance + .86) / .74);
      const exit = reduced.matches ? 0 : smooth((distance - travel) / .72);
      const focus = smooth((.43 - Math.abs(progress - active)) / .36);
      const visible = focus * smooth((entrance - .32) / .68) * smooth(1 - exit * 3);
      // Fade away with the departing cover, but ease in after fast passes.
      if (reduced.matches || visible - visibility < .002) visibility = visible;
      else visibility += (visible - visibility) * (1 - Math.exp(-dt / 105));
      const awaitingSnap = !settled && target !== Math.round(position);
      if (!reduced.matches && (progress !== target || visibility !== visible || awaitingSnap)) schedule();
      info.style.setProperty('--copy', String(visibility));
      info.style.pointerEvents = visibility < .1 ? 'none' : '';
      // The copy can still be fading after the wheel has come to rest.
      if (progress === lastProgress && entrance === lastEntrance && exit === lastExit) return;
      lastProgress = progress;
      lastEntrance = entrance;
      lastExit = exit;
      ring.style.setProperty('--exit', String(exit));
      ring.style.opacity = String(smooth(entrance * 3) * smooth((1 - exit) * 1.65));
      ring.style.pointerEvents = entrance < .1 || exit > .52 ? 'none' : '';

      const narrow = stacked.matches;
      const radius = narrow ? Math.min(width * .40, height * .19) : Math.min(width * .197, height * .315);
      const centerX = narrow ? width * .5 : width * .462 - radius;
      const centerY = narrow ? height * .55 + radius : height / 2;
      const orbit = radius * (1 + exit * .55);
      const opening = narrow ? 0 : (1 - entrance) * .58;
      // Larger angular spacing near the viewer keeps the selected artwork legible.
      cards.forEach((el, i) => {
        const t = (i - progress) * Math.PI * 2 / cards.length;
        const angle = t + Math.sin(t) * .51 + Math.sin(t * 2) * .084;
        const depth = (1 + Math.cos(angle)) / 2;
        const size = radius * (.265 + .42 * depth ** 4 + .275 * depth ** 9) * (1 - .94 * exit);
        const theta = (narrow ? -Math.PI / 2 : opening) + angle;
        const cx = centerX + Math.cos(theta) * orbit;
        const cy = centerY + Math.sin(theta) * orbit;
        el.style.transform = 'translate3d(' + (cx - size/2) + 'px,' + (cy - size/2)
          + 'px,0) scale(' + size / cardSize + ')';
        const layer = String(Math.round(depth * 100));
        if (el.style.zIndex !== layer) el.style.zIndex = layer;
      });
    }
    function schedule() {
      if (!pending) pending = requestAnimationFrame(paint);
    }
    function onScroll() {
      lastScroll = performance.now();
      schedule();
    }
    function measure() {
      lastProgress = -1;
      start = reel.offsetTop;
      width = ring.clientWidth;
      height = ring.clientHeight;
      unit = (reel.offsetHeight - height) / scrollSpan;
      cancelAnimationFrame(pending);
      progress = clamp(Math.round(((window.scrollY - start) / unit - lead) / stride), count - 1);
      lastScroll = -Infinity;
      paint(performance.now());
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ring);
    window.addEventListener('scroll', onScroll, { passive: true });
    reduced.addEventListener('change', schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(pending);
      window.removeEventListener('scroll', onScroll);
      reduced.removeEventListener('change', schedule);
    };
  }, [onStep]);

  useEffect(() => {
    const ring = wheel.current!;
    if (ring.contains(document.activeElement) && document.activeElement?.matches(':focus-visible')) {
      ring.querySelector<HTMLElement>('.selected')?.focus({ preventScroll: true });
    }
  }, [index]);

  const startTouch = useRef<{ x: number; y: number } | null>(null);
  return (
    <section ref={section} className="projects" id="projects" aria-labelledby="projects-title"
      tabIndex={-1} style={{ height: (100 + scrollSpan * 100) + 'svh' }}>
      <h2 id="projects-title" className="sr-only">Projects</h2>
      <nav className="project-fallback" aria-label="Project websites">
        {PROJECTS.map(project => (
          <a className="orbit-link" key={project.cover} href={project.link}>
            <OrbitMark />{project.title}
          </a>
        ))}
      </nav>
      <div className="project-stage"
        onTouchStart={e => { startTouch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
        onTouchCancel={() => { startTouch.current = null; }}
        onTouchEnd={e => {
          if (!startTouch.current) return;
          const dx = e.changedTouches[0].clientX - startTouch.current.x;
          const dy = e.changedTouches[0].clientY - startTouch.current.y;
          startTouch.current = null;
          if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.4)) {
            // A swipe changes the selection without following the link underneath.
            if (e.cancelable) e.preventDefault();
            choose((index + (dx < 0 ? 1 : -1) + count) % count);
          }
        }}>
        <div ref={wheel} className="orbit">
          {slots.map(i => {
            const offset = wrap(i - index + slots.length / 2, slots.length) - slots.length / 2;
            const item = index + offset;
            const project = PROJECTS[wrap(item, count)];
            const feature = item >= 0 && item < count;
            const selected = offset === 0;
            return (
              <a key={i} className={'sleeve' + (selected ? ' selected' : '')}
                style={{ width: cardSize, height: cardSize }}
                aria-label={project.title} aria-hidden={!feature} tabIndex={selected ? 0 : -1}
                href={project.link} target="_blank" rel="noopener noreferrer" draggable={false}
                data-fallback={project.fallback ?? project.src} data-hint={selected ? undefined : project.title}>
                {feature ? (
                  <TiltedCard imageSrc={project.cover} altText={project.imageAlt} captionText={project.title}
                    containerHeight={cardSize} containerWidth={cardSize}
                    imageHeight={cardSize} imageWidth={cardSize} radius="var(--sleeve-radius)"
                    rotateAmplitude={12} scaleOnHover={1.05} glare={0.5} shadow={0.5}
                    flipOnClick={false} gyroscope={false} intro={false} showTooltip={false}>
                    <TiltedCardLayer depth={30}><OrbitMark /></TiltedCardLayer>
                  </TiltedCard>
                ) : (
                  <span className="art">
                    <img src={project.cover} alt="" width={cardSize} height={cardSize} draggable={false}
                      decoding="async" />
                  </span>
                )}
              </a>
            );
          })}
        </div>
        <div className="project-info" aria-live="polite" aria-atomic="true">
          <h3>{current.title}</h3>
          <p>{current.description}</p>
          <a className="orbit-link" href={current.link} target="_blank" rel="noopener noreferrer">
            <OrbitMark /><Scramble text={current.action} />
          </a>
        </div>
      </div>
    </section>
  );
}
