import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { PROJECTS } from '../projects';
import { Scramble } from './StarCursor';

const count = PROJECTS.length;
const number = (n: number) => String(n + 1).padStart(2, '0');
const clamp = (value: number, max = 1) => Math.min(max, Math.max(0, value));

// Four featured covers and eight detail crops keep the far side of the wheel filled.
const covers = Array.from({ length: count * 3 }, (_, i) => {
  const index = i % count;
  const project = PROJECTS[index];
  const feature = i < count;
  return {
    index, feature,
    src: feature ? project.cover : project.src.replace('portraitify.webp', 'portraitify-416.webp'),
    zoom: i < count * 2 ? 1 : 2.7,
  };
});

const stride = .57;
const lead = .16;
const travel = lead * 2 + (count - 1) * stride;

function tilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  el.style.setProperty('--tilt', 'rotateX(' + (10 - 20*y) + 'deg) rotateY(' + (20*x - 10) + 'deg)');
  el.style.setProperty('--hotspot', x*100 + '% ' + y*100 + '%');
}

export function ProjectRecord({ scroll }: { scroll: (y: number) => void }) {
  const section = useRef<HTMLElement>(null);
  const wheel = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const current = PROJECTS[index];

  function choose(item: number) {
    const reel = section.current!;
    const unit = (reel.offsetHeight - wheel.current!.offsetHeight) / travel;
    const y = reel.offsetTop + (lead + stride * item) * unit;
    scroll(y);
  }

  useEffect(() => {
    const reel = section.current!;
    const ring = wheel.current!;
    const cards = Array.from(ring.children) as HTMLElement[];
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let pending = 0, last = -1, previousFrame = 0, lastScroll = 0;
    let progress = 0, arrival: number | undefined;
    let height = 0, width = 0, start = 0, unit = 0;
    function paint(now: number) {
      pending = 0;
      const distance = (window.scrollY - start) / unit;
      const position = clamp((distance - lead) / stride, count - 1);
      // Follow a continuous gesture, then ease into the closest slot even
      // if a short wheel or touch gesture finishes between two projects.
      const settled = now - lastScroll > 108;
      const delta = clamp((position % 1 - .1) / .8);
      const target = settled ? Math.round(position) : Math.floor(position) + delta * delta * (3 - 2 * delta);
      const dt = Math.min(48, Math.max(0, now - previousFrame));
      previousFrame = now;
      progress = reduced.matches ? Math.round(position)
        : progress + (target - progress) * (1 - Math.exp(-dt / 78));
      if (Math.abs(target - progress) < .0005) progress = target;
      const active = Math.round(progress);
      if (last !== active) {
        setIndex(active);
        last = active;
      }
      if (distance < -1.2 || distance > travel + 1.2) {
        progress = Math.round(position);
        reel.classList.remove('entered', 'turning');
        return;
      }
      const narrow = width < 800 && height >= width * .86;
      const radius = narrow ? Math.min(width * .45, height * .24) : Math.min(width * .21, height * .33);
      const centerX = narrow ? width * .5 : width * .479 - radius;
      const centerY = narrow ? height * .744 + radius : height / 2;
      // The first star comes up at the top of the record and turns into
      // the featured cover. Returning to the wheel keeps its orientation.
      const entered = distance > -.8 && distance < travel + .9;
      if (entered && arrival === undefined) {
        arrival = !reduced.matches && !narrow && distance < -.1 ? now : -Infinity;
      }
      const opening = arrival === undefined || reduced.matches ? 0 : clamp(1 - (now - arrival) / 880);
      if (opening || (!reduced.matches && (progress !== target || (!settled && target !== Math.round(position))))) {
        schedule();
      }
      const turn = opening * opening * (3 - 2 * opening) * Math.PI / 2;
      const exit = reduced.matches ? 0 : clamp((distance - travel) * 1.8);
      const phase = progress + exit * 1.1;
      reel.classList.toggle('turning', Math.abs(progress - active) > .115 || exit > .08);
      // Larger angular spacing near the viewer keeps the selected artwork legible.
      cards.forEach((el, i) => {
        const t = (i - phase) * Math.PI * 2 / cards.length;
        const angle = t + Math.sin(t) * .51 + Math.sin(t * 2) * .084;
        const depth = (1 + Math.cos(angle)) / 2;
        const size = radius * (.22 + .28 * depth ** 3 + .42 * depth ** 6) * (1 - .91 * exit);
        const theta = narrow ? -Math.PI / 2 + angle : -angle - turn;
        const cx = centerX + Math.cos(theta) * radius;
        const cy = centerY + Math.sin(theta) * radius;
        el.style.transform = 'translate3d(' + (cx - size/2) + 'px,' + (cy - size/2)
          + 'px,0) scale(' + size / 256 + ')';
        const layer = String(Math.round(depth * 100));
        if (el.style.zIndex !== layer) el.style.zIndex = layer;
      });
      ring.style.setProperty('--exit', String(exit));
      reel.style.setProperty('--progress', String((1 + progress) / count));
      reel.classList.toggle('entered', entered);
    }
    function schedule() {
      if (!pending) pending = requestAnimationFrame(paint);
    }
    function onScroll() {
      lastScroll = performance.now();
      schedule();
    }
    function measure() {
      start = reel.offsetTop;
      width = ring.clientWidth;
      height = ring.clientHeight;
      unit = (reel.offsetHeight - height) / travel;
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
  }, []);

  const startTouch = useRef<{ x: number; y: number } | null>(null);
  return (
    <section ref={section} className="projects" id="projects" aria-labelledby="projects-title"
      tabIndex={-1} style={{ height: (100 + travel * 100) + 'svh' }}
      onKeyDown={event => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        choose((index + (event.key === 'ArrowRight' ? 1 : -1) + count) % count);
      }}>
      <h2 id="projects-title" className="sr-only">Projects</h2>
      <div className="project-stage">
        <div ref={wheel} className="orbit" aria-hidden="true"
          onTouchStart={e => { startTouch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
          onTouchEnd={e => {
            if (!startTouch.current) return;
            const dx = e.changedTouches[0].clientX - startTouch.current.x;
            const dy = e.changedTouches[0].clientY - startTouch.current.y;
            startTouch.current = null;
            if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.4)) {
              choose((index + (dx < 0 ? 1 : -1) + count) % count);
            }
          }}>
          {covers.map(({ index: item, feature, src, zoom }, i) => {
            const project = PROJECTS[item];
            const selected = item === index && feature;
            return (
              <a key={i} className={'sleeve' + (selected ? ' selected' : '')}
                tabIndex={-1} href={project.link} target="_blank" rel="noopener noreferrer"
                draggable={false} data-hint={selected ? project.action : project.title}
                onPointerMove={tilt} onClick={e => {
                  if (!selected) { e.preventDefault(); choose(item); }
                }}>
                <span className="art">
                  <img src={src} alt="" width={627} height={627} draggable={false} decoding="async"
                    style={{ transform: 'scale(' + zoom + ')' }} />
                </span>
              </a>
            );
          })}
        </div>
        <div className="project-info">
          <div aria-live="polite" aria-atomic="true" className="project-copy">
            <p className="muted">Projects · {number(index)} / {number(count - 1)}</p>
            <h3 key={current.title}>{current.title}</h3>
            <p>{current.description}</p>
          </div>
          <ol className="tracklist">
            {PROJECTS.map((item, i) => (
              <li key={item.title}>
                <button type="button" aria-pressed={index === i} onClick={() => choose(i)}>
                  <span className="muted">{number(i)}</span>
                  <span>{item.title}</span>
                  <span aria-hidden="true">▶</span>
                  <span className="muted">{item.category}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="project-controls">
            <a href={current.link} target="_blank" rel="noopener noreferrer">
              <Scramble text={current.action} /> ↗
            </a>
            <div>
              <button type="button" aria-label="Previous project" onClick={() => choose((index + count - 1) % count)}>←</button>
              <button type="button" aria-label="Next project" onClick={() => choose((index + 1) % count)}>→</button>
            </div>
          </div>
          <div className="playhead" />
        </div>
      </div>
    </section>
  );
}
