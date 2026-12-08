import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { PROJECTS } from '../projects';
import { PortraitComparison } from './PortraitComparison';
import './CaseStudyFlipStack.css';

type Project = (typeof PROJECTS)[number];
type Mode = 'pending' | 'stack' | 'list';
const number = (index: number) => String(index + 1).padStart(2, '0');

function CaseSheet({ project, index, total, page, stacked, active }: {
  project: Project; index: number; total: number; page: MotionValue<number>; stacked: boolean; active: boolean;
}) {
  // Each sheet rests on the deck briefly, then lifts and tips away from its lower edge.
  const lift = useTransform(page, value => Math.min(1, Math.max(0, (value - index - .15) / .72)));
  const depth = useTransform(page, value => Math.min(2, Math.max(0, index - value)));
  const y = useTransform(() => `calc(${-120 * lift.get()}% + ${depth.get() * 12}px)`);
  const rotateX = useTransform(lift, [0, 1], [0, 27]);
  const scale = useTransform(depth, [0, 2], [1, .956]);
  return (
    <motion.article className="case-sheet" tabIndex={-1} inert={stacked && !active}
      aria-label={project.title} style={{ zIndex: total - index, y: stacked ? y : 0,
        rotateX: stacked ? rotateX : 0, scale: stacked ? scale : 1 }}>
      <div className="case-face">
        <div className="case-copy">
          <div className="case-caption"><span>{number(index)}</span>{project.category}</div>
          <h2>{project.title}</h2>
          <p>{project.description}</p>
          <a className="case-demo" href={project.link} target="_blank" rel="noopener noreferrer">
            {project.action}<ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
        <div className="case-mount">
          <div className="case-art" style={{ '--portrait-aspect': project.aspect } as CSSProperties}>
            {project.original
              ? <PortraitComparison original={project.original} print={project.src} aspect={project.aspect} />
              : <img src={project.src} alt={project.imageAlt} loading="eager" draggable={false} />}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export function CaseStudyFlipStack({ projects }: { projects: Project[] }) {
  const runway = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('pending');
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: runway, offset: ['start start', 'end end'] });
  const last = Math.max(0, projects.length - 1);
  const page = useTransform(scrollYProgress, [0, 1], [0, last]);
  useMotionValueEvent(page, 'change', value => setActive(Math.min(last, Math.floor(value + .25))));

  useEffect(() => {
    const layout = inner.current;
    if (!layout) return;
    const pin = layout.parentElement!;
    const header = layout.querySelector<HTMLElement>('.case-header')!;
    const faces = Array.from(layout.querySelectorAll<HTMLElement>('.case-face'));
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const measure = () => {
      const padding = getComputedStyle(pin);
      const needed = header.offsetHeight + parseFloat(getComputedStyle(layout).rowGap)
        + Math.max(0, ...faces.map(face => face.offsetHeight))
        + parseFloat(padding.paddingTop) + parseFloat(padding.paddingBottom);
      setMode(!preference.matches && last > 0 && needed <= document.documentElement.clientHeight ? 'stack' : 'list');
    };
    measure();
    const observer = new ResizeObserver(measure);
    [header, ...faces].forEach(element => observer.observe(element));
    preference.addEventListener('change', measure);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      preference.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
    };
  }, [last]);

  useEffect(() => {
    if (mode === 'pending' || !inner.current) return;
    let mounted = true;
    const previews = Array.from(inner.current.querySelectorAll('img'));
    Promise.allSettled(previews.map(image => image.decode())).then(() => {
      if (mounted) document.dispatchEvent(new Event('portfolio-page-ready'));
    });
    return () => { mounted = false; };
  }, [mode]);

  function show(index: number) {
    const host = runway.current;
    if (!host) return;
    if (mode === 'stack') {
      const distance = host.offsetHeight - document.documentElement.clientHeight;
      window.scrollTo({ top: window.scrollY + host.getBoundingClientRect().top + distance * index / last, behavior: 'smooth' });
    } else {
      const sheet = host.querySelectorAll<HTMLElement>('.case-sheet')[index];
      sheet?.scrollIntoView({ block: 'center', behavior: 'instant' });
      sheet?.focus({ preventScroll: true });
    }
  }

  return (
    <section id="projects" ref={runway} className="case-runway" data-mode={mode}
      style={{ '--case-steps': last } as CSSProperties}>
      <div className="case-pin">
        <div ref={inner} className="case-inner">
          <header className="case-header">
            <div>
              <p>Projects</p>
              <h1>Things I’ve shipped.</h1>
            </div>
            <nav className="case-index" aria-label="Choose a case study">
              <span className="case-hint"><ArrowDown size={14} aria-hidden="true" />{mode === 'stack' ? 'Scroll to flip' : 'Jump to'}</span>
              {projects.map((item, index) => <button key={item.title} type="button"
                aria-label={'Show ' + item.title} aria-current={mode === 'stack' && active === index ? 'step' : undefined}
                onClick={() => show(index)}>{number(index)}</button>)}
            </nav>
          </header>
          <div className="case-stage">
            {projects.map((project, index) => <CaseSheet key={project.title} project={project}
              index={index} total={projects.length} page={page} stacked={mode === 'stack'} active={active === index} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
