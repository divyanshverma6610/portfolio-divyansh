import { motion, useInView } from 'motion/react';
import { useRef } from 'react';
/* ─── Gradient style for shiny headline ─── */

const gradientStyle: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(to right, #091020 0%, #0B2551 12.5%, #A4F4FD 32.5%, #00d2ff 50%, #0B2551 67.5%, #091020 87.5%, #091020 100%)',
  backgroundSize: '200% auto',
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
  WebkitTextFillColor: 'transparent',
  filter: 'url(#c3-noise)',
};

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
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

/* ─── Navbar ─── */

const NAV_LINKS = ['About', 'Projects', 'Education', 'Contact'];

function Navbar() {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      aria-label="Main navigation"
      className="relative z-20 max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-2"
    >
      <a href="#about" className="text-white font-semibold tracking-tight">Divyansh Verma</a>
      <div className="flex flex-wrap items-center gap-x-5 md:gap-x-8">
        {NAV_LINKS.map((link) => (
          <a
            key={link}
            href={`#${link.toLowerCase()}`}
            className="inline-flex min-h-11 items-center text-sm font-medium text-white/75 hover:text-white"
          >
            {link}
          </a>
        ))}
      </div>
      <a
        href="https://www.linkedin.com/in/divyanshverma6610/"
        target="_blank"
        rel="noopener noreferrer"
        className="hidden md:inline-flex rounded-full bg-white text-black px-4 py-2 text-sm font-medium hover:bg-white/90"
      >
        Connect
      </a>
    </motion.nav>
  );
}

/* ─── Hero ─── */

function Hero() {
  return (
    <section id="about" className="relative z-10 pt-16 md:pt-28 pb-20 text-center flex flex-col items-center px-6">
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: 0.3,
          duration: 0.8,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="text-4xl md:text-7xl font-semibold tracking-tight leading-[0.9]"
      >
        <span className="block">Hi, I'm</span>
        <span className="block animate-shiny" style={gradientStyle}>
          Divyansh
        </span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.7, ease: 'easeOut' }}
        className="mt-8 text-white/60 max-w-md text-base leading-[1.5]"
      >
        A passionate developer currently studying at GLA University, Mathura. I
        build web apps, experiment with AI, and turn ideas into real products.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.7, ease: 'easeOut' }}
        className="mt-8 flex flex-wrap justify-center gap-3"
      >
        <a
          href="https://www.linkedin.com/in/divyanshverma6610/"
          target="_blank"
          rel="noopener noreferrer"
         // className="inline-flex items-center gap-2 rounded-full bg-white text-black px-5 py-2.5 text-sm font-medium hover:bg-white/90 transition-colors"
          className="inline-flex items-center gap-2 rounded-full bg-white text-black px-5 py-2.5 text-sm font-medium hover:bg-white/90 transition-colors hover:shadow-[0_0_20px_rgba(255,255,255,0.45)]"
        >
          <span>LinkedIn</span>
        </a>
        <a
          href="https://www.instagram.com/_._._divyansh/"
          target="_blank"
          rel="noopener noreferrer"
         // className="inline-flex items-center gap-2 rounded-full border border-white/20 text-white px-5 py-2.5 text-sm font-medium hover:bg-white/5 transition-colors"
          className="inline-flex items-center gap-2 rounded-full border border-white/20 text-white px-5 py-2.5 text-sm font-medium hover:bg-white/5 transition-colors hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]"
        >
          <span>Instagram</span>
        </a>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.7 }}
        className="mt-6 text-xs text-white/40"
      >
        Mathura, Uttar Pradesh · Open to opportunities
      </motion.p>
    </section>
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
      <h2 className="mt-5 text-3xl md:text-5xl font-semibold tracking-tight leading-[1.02]">
        College & School
      </h2>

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
    name: 'Infinite Tile Gallery',
    description: 'Draw a 32 × 32 pixel tile and add it to a shared canvas. Each new tile spirals outward, and visitors can pan and zoom to explore the artwork.',
    link: 'https://infinite-tile-gallery.vercel.app/',
    action: 'Explore the gallery',
  },
  {
    name: 'Buddhi Battle',
    description: 'A two-player arcade game of clues and counters. Share a device, take turns matching each move, and race to ten points.',
    link: 'https://github.com/divyanshverma6610/buddhi-battle',
    action: 'View game source',
  },
  {
    name: 'OpenTodoBoard',
    description: 'A collaborative task board that helps teams and individuals organize work visually and share it with others. Built with Claude.',
    link: 'https://opentodoboard.vercel.app/',
    action: 'Open the board',
  },
];

function Projects() {
  return (
    <AnimatedSection
      id="projects"
      className="relative z-10 max-w-6xl mx-auto px-6 py-20 md:py-28 border-t border-white/10"
    >
      <SectionEyebrow label="Projects" />
      <h2 className="mt-5 text-3xl md:text-5xl font-semibold tracking-tight leading-[1.02]">
        Things I've
        <br />
        shipped.
      </h2>
      <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {PROJECTS.map((project) => (
          <article key={project.name} className="liquid-glass rounded-2xl p-6 flex flex-col gap-4">
            <h3 className="text-xl font-semibold">{project.name}</h3>
            <p className="text-base leading-relaxed text-white/70">{project.description}</p>
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto self-start py-2 text-sm font-medium text-[#A4F4FD] underline underline-offset-4 hover:text-white"
            >
              {project.action}
            </a>
          </article>
        ))}
      </div>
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

        <h2 className="relative text-4xl md:text-6xl font-semibold tracking-tight leading-[1.02]">
          Let's build
          <br />
          something.
        </h2>

        <p className="relative mt-6 text-white/60 max-w-md mx-auto text-sm leading-[1.6]">
          I'm always open to new projects, collaborations, and conversations.
          Find me on LinkedIn or Instagram — I'd love to connect.
        </p>

        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <a
            href="https://www.linkedin.com/in/divyanshverma6610/"
            target="_blank"
            rel="noopener noreferrer"
           // className="inline-flex items-center gap-2 rounded-full bg-white text-black px-5 py-2.5 text-sm font-medium hover:bg-white/90 transition-colors"
            className="inline-flex items-center gap-2 rounded-full bg-white text-black px-5 py-2.5 text-sm font-medium hover:bg-white/90 transition-colors hover:shadow-[0_0_20px_rgba(255,255,255,0.45)]"
          >
            <span>Connect on LinkedIn</span>
          </a>
          <a
            href="https://www.instagram.com/_._._divyansh/"
            target="_blank"
            rel="noopener noreferrer"
           // className="inline-flex items-center gap-2 rounded-full border border-white/20 text-white px-5 py-2.5 text-sm font-medium hover:bg-white/5 transition-colors"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 text-white px-5 py-2.5 text-sm font-medium hover:bg-white/5 transition-colors hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]"
          >
            <span>Instagram</span>
          </a>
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
          <span>Divyansh Verma</span>
        </div>
        <span>GLA University · Mathura</span>
      </div>
    </footer>
  );
}

/* ─── App ─── */

export default function App() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#0c0c0c] text-white">
      {/* SVG Noise Filter */}
      <svg className="absolute w-0 h-0" aria-hidden="true">
        <defs>
          <filter id="c3-noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves={2}
              stitchTiles="stitch"
            />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.35 0"
            />
            <feComposite in2="SourceGraphic" operator="in" result="noise" />
            <feBlend in="SourceGraphic" in2="noise" mode="multiply" />
          </filter>
        </defs>
      </svg>

      {/* Fixed fullscreen background video */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover pointer-events-none"
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260508_064122_c4750c0e-7476-4b44-94a2-a85a65c63bf2.mp4"
        />
      </div>

      {/* Fixed vertical guide lines */}
      <div className="hidden md:block pointer-events-none fixed inset-y-0 left-1/2 -translate-x-[calc(50%+36rem)] w-px bg-white/10 z-[5]" />
      <div className="hidden md:block pointer-events-none fixed inset-y-0 left-1/2 translate-x-[calc(-50%+36rem)] w-px bg-white/10 z-[5]" />

      {/* Content */}
      <Navbar />
      <Hero />
      <Education />
      <Projects />
      <Contact />
      <Footer />
    </div>
  );
}
