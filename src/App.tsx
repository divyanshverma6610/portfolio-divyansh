import { motion, useInView } from 'motion/react';
import { useEffect, useRef } from 'react';
import { ProjectShowcase } from './components/ProjectShowcase';
import { ActionLink } from './components/ActionLink';
import { ParticleName } from './ParticleName';
import { ArrowRight } from 'lucide-react';
import DrapeBackground from './components/DrapeBackground';
import TopoBackground from './components/TopoBackground';
import InkBackground from './components/InkBackground';
import ReceiptPrinter from './components/ReceiptPrinter';
import SwitchButton from './components/SwitchButton';
import { sections, socialProfiles, type Page } from './pages';

/* ─── Reusable Section Eyebrow ─── */

function SectionEyebrow({ label }: { label: string }) {
  return <p className="text-sm text-black/70 dark:text-white/60 font-medium">{label}</p>;
}

/* ─── Animated Section Wrapper ─── */

function AnimatedSection({
  children,
  className = '',
  id,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.section
      ref={ref}
      id={id}
      initial={{ opacity: 1, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

/* ─── Hero ─── */

function Header({ page }: { page: Page }) {
  return (
    <header className="site-header">
      <nav aria-label="Main navigation">
        <a href="/" aria-current={page === 'home' ? 'page' : undefined}>Home</a>
        {sections.map(({ id, label }) => (
          <a key={id} href={'/' + id} aria-current={page === id ? 'page' : undefined}>{label}</a>
        ))}
      </nav>
      <SwitchButton />
    </header>
  );
}

function Hero() {
  return (
    <main id="about" className="landing">
      <div className="landing-intro">
        <p className="landing-greeting">Hi, I’m</p>
        <h1><ParticleName /></h1>
        <p className="landing-bio">I’m a developer studying at GLA University, Mathura. I build web apps, experiment with AI, and turn ideas into real products.</p>
        <a className="glass-button landing-projects" href="/projects">View projects <ArrowRight size={16} aria-hidden="true" /></a>
      </div>
      <div className="landing-bottom">
        <p className="landing-status"><span>Mathura, Uttar Pradesh</span><span>Open to opportunities</span></p>
        <div className="landing-socials">
          {socialProfiles.map(({ label, href }) => <ActionLink key={label} href={href}>{label}</ActionLink>)}
        </div>
      </div>
    </main>
  );
}

/* ─── Projects ─── */

const PROJECTS = [
  {
    title: 'Infinite Tile Gallery',
    src: '/projects/infinite-tile-gallery.webp',
    aspect: 0.8,
    description: 'Draw a 32 × 32 pixel tile and add it to a shared canvas. Each new tile spirals outward, and visitors can pan and zoom to explore the artwork.',
    link: 'https://infinite-tile-gallery.vercel.app/',
    action: 'Explore the gallery',
  },
  {
    title: 'OpenTodoBoard',
    src: '/projects/opentodoboard.webp',
    aspect: 0.8,
    description: 'A collaborative task board that helps teams and individuals organize work visually and share it with others. Built with Claude.',
    link: 'https://opentodoboard.vercel.app/',
    action: 'Open the board',
  },
  {
    title: 'Portraitify',
    src: '/projects/portraitify.webp',
    original: '/projects/portraitify-original.webp',
    aspect: 899 / 1007,
    description: 'A profile photo editor that turns portraits into halftone prints, ASCII art, and spiral drawings. Adjust the effect and download your portrait.',
    link: 'https://profile-editor-101.vercel.app/',
    action: 'Open the profile editor',
  },
];

function Projects() {
  return (
    <AnimatedSection
      id="projects"
      className="relative z-10 mx-auto w-full max-w-[96rem] px-3 py-14 sm:px-6 lg:px-10 lg:py-20 border-t border-black/15 dark:border-white/10"
    >
      <SectionEyebrow label="Projects" />
      <h1 className="mt-5 text-3xl md:text-5xl font-semibold tracking-tight leading-[1.02]">
        Things I've shipped.
      </h1>
      <ProjectShowcase projects={PROJECTS} />
    </AnimatedSection>
  );
}

/* ─── CTA / Contact ─── */

function Contact() {
  return (
    <section id="contact" className="contact-layout">
      <div className="contact-intro">
        <h1 data-ink-title>Get in touch</h1>
        <p>I’m open to projects and collaborations. Reach me on LinkedIn or explore my work on GitHub.</p>
      </div>
      <ReceiptPrinter />
    </section>
  );
}

/* ─── Footer ─── */

function Footer() {
  return (
    <footer className="relative z-10 border-t border-black/15 dark:border-white/10 py-8">
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-xs text-black/70 dark:text-white/65">
        <div className="flex items-center gap-2">
          <span className="name-signature">Divyansh Verma</span>
        </div>
        <span>GLA University · Mathura</span>
      </div>
    </footer>
  );
}

/* ─── App ─── */

export default function App({ page }: { page: Page }) {
  useEffect(() => {
    // Projects signals readiness after the gallery has drawn its first frame.
    if (page !== 'projects') document.dispatchEvent(new Event('portfolio-page-ready'));
  }, [page]);

  if (page === 'home') {
    return (
      <DrapeBackground className="portfolio-shell home-page">
        <Header page={page} />
        <Hero />
      </DrapeBackground>
    );
  }
  const Background = page === 'projects' ? TopoBackground : InkBackground;
  return (
    <Background className={`portfolio-shell section-page ${page}-page`}>
      <Header page={page} />
      <main>{page === 'projects' ? <Projects /> : <Contact />}</main>
      <Footer />
    </Background>
  );
}
