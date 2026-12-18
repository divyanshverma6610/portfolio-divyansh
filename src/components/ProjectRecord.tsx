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
    let pending = 0, last = -1;
    let height = 0, width = 0, start = 0, unit = 0;
    function paint() {
      pending = 0;
      const distance = (window.scrollY - start) / unit;
      const position = clamp((distance - lead) / stride, count - 1);
      const active = Math.round(position);
      if (last !== active) {
        setIndex(active);
        last = active;
      }
      if (distance < -1.2 || distance > travel + 1.2) {
        reel.classList.remove('entered');
        return;
      }
      const narrow = width < 800 && height >= width * .86;
      const radius = narrow ? Math.min(width * .45, height * .24) : Math.min(width * .21, height * .33);
      const centerX = narrow ? width * .5 : width * .479 - radius;
      const centerY = narrow ? height * .744 + radius : height / 2;
      // Ease each sleeve into its slot, including short touch swipes.
      const delta = clamp((position - Math.floor(position) - .23) / .54);
      const progress = reduced.matches ? active : Math.floor(position) + delta * delta * (3 - 2 * delta);
      const exit = reduced.matches ? 0 : clamp((distance - travel) * 1.8);
      const phase = progress + exit * 1.1;
      // Larger angular spacing near the viewer keeps the selected artwork legible.
      cards.forEach((el, i) => {
        const t = (i - phase) * Math.PI * 2 / cards.length;
        const angle = t + Math.sin(t) * .51;
        const depth = (1 + Math.cos(angle)) / 2;
        const size = radius * (.24 + .29 * depth ** 3 + .39 * depth ** 6);
        const theta = narrow ? -Math.PI / 2 + angle : -angle;
        const cx = centerX + Math.cos(theta) * radius;
        const cy = centerY + Math.sin(theta) * radius;
        el.style.transform = 'translate3d(' + (cx - size/2) + 'px,' + (cy - size/2)
          + 'px,0) scale(' + size / 256 + ')';
        el.style.zIndex = String(Math.round(depth * 100));
      });
      ring.style.setProperty('--exit', String(exit));
      reel.style.setProperty('--progress', String((1 + position) / count));
      reel.classList.toggle('entered', distance > -.8 && distance < travel + .9);
    }
    function schedule() {
      if (!pending) pending = requestAnimationFrame(paint);
    }
    function measure() {
      start = reel.offsetTop;
      width = ring.clientWidth;
      height = ring.clientHeight;
      unit = (reel.offsetHeight - height) / travel;
      cancelAnimationFrame(pending);
      paint();
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ring);
    window.addEventListener('scroll', schedule, { passive: true });
    reduced.addEventListener('change', schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(pending);
      window.removeEventListener('scroll', schedule);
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
