import { motion, useInView } from 'motion/react';
import { useEffect, useRef } from 'react';
import { ProjectShowcase } from './components/ProjectShowcase';
import { ActionLink } from './components/ActionLink';
import { ParticleName } from './ParticleName';
import { ArrowRight } from 'lucide-react';
import DrapeBackground from './components/DrapeBackground';
import { sections, type Page } from './pages';

/* ─── Reusable Section Eyebrow ─── */

function SectionEyebrow({ label }: { label: string }) {
  return <p className="text-sm text-white/60 font-medium">{label}</p>;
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
      <a className="brand-mark" href="/" aria-label="Divyansh Verma home" aria-current={page === 'home' ? 'page' : undefined}>DV<span>.</span></a>
      <nav aria-label="Main navigation">
        {sections.map(({ id, label }) => (
          <a key={id} href={'/' + id} aria-current={page === id ? 'page' : undefined}>{label}</a>
        ))}
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <DrapeBackground wind={0.85}>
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
            <ActionLink href="https://www.linkedin.com/in/divyanshverma6610/">LinkedIn</ActionLink>
            <ActionLink href="https://github.com/divyanshverma6610">GitHub</ActionLink>
          </div>
        </div>
      </main>
    </DrapeBackground>
  );
}

/* ─── Education ─── */

const EDUCATION = [
  {
    name: 'GLA University',
    type: 'University',
    detail: 'Currently studying · Mathura, UP',
    link: 'https://www.gla.ac.in/',
  },
  {
    name: 'Kasyap Vidyapeeth',
    type: 'School',
    detail: 'School',
    link: 'https://www.kasyapvidyapeeth.com/',
  },
];

function Education() {
  return (
    <AnimatedSection
      id="education"
      className="relative z-10 max-w-6xl mx-auto px-6 py-20 md:py-28 border-t border-white/10"
    >
      <SectionEyebrow label="Education" />
      <h1 className="mt-5 text-3xl md:text-5xl font-semibold tracking-tight leading-[1.02]">
        College & School
      </h1>

      <div className="mt-10 grid md:grid-cols-2 gap-5">
        {EDUCATION.map((edu) => (
          <a
            key={edu.name}
            href={edu.link}
            target="_blank"
            rel="noopener noreferrer"
            className="liquid-glass rounded-2xl p-6 group block hover:bg-white/[0.03] transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/40 uppercase tracking-wider font-medium">
                  {edu.type}
                </span>
              </div>
            </div>
            <h3 className="text-xl font-semibold group-hover:text-white transition-colors">{edu.name}</h3>
            <p className="text-sm text-white/50 mt-1">{edu.detail}</p>
          </a>
        ))}
      </div>
    </AnimatedSection>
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
      className="relative z-10 mx-auto w-full max-w-[96rem] px-3 py-14 sm:px-6 lg:px-10 lg:py-20 border-t border-white/10"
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
    <AnimatedSection id="contact" className="relative z-10 max-w-6xl mx-auto px-6 py-20 md:py-32">
      <div className="liquid-glass relative overflow-hidden rounded-3xl px-8 py-16 md:py-24 text-center">
        {/* Radial glow */}
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            background:
              'radial-gradient(600px circle at 50% 0%, rgba(255,255,255,0.15), transparent 70%)',
          }}
        />

        <h1 className="relative text-4xl md:text-6xl font-semibold tracking-tight leading-[1.02]">
          Let's build
          <br />
          something.
        </h1>

        <p className="relative mt-6 text-white/60 max-w-md mx-auto text-sm leading-[1.6]">
          I'm always open to new projects, collaborations, and conversations.
          Connect with me on LinkedIn or explore my code on GitHub.
        </p>

        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <ActionLink href="https://www.linkedin.com/in/divyanshverma6610/">Connect on LinkedIn</ActionLink>
          <ActionLink href="https://github.com/divyanshverma6610">GitHub</ActionLink>
        </div>
      </div>
    </AnimatedSection>
  );
}

/* ─── Footer ─── */

function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 py-8">
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-xs text-white/30">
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

  return (
    <div className={'portfolio-shell ' + (page === 'home' ? 'home-page' : 'section-page')}>
      <Header page={page} />
      {page === 'home' ? <Hero /> : <>
        <main>
          {page === 'projects' && <Projects />}
          {page === 'education' && <Education />}
          {page === 'contact' && <Contact />}
        </main>
        <Footer />
      </>}
    </div>
  );
}
