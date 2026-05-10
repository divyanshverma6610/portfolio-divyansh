import { motion, useInView } from 'motion/react';
import { useRef } from 'react';
import {
  ChevronRight,
  ExternalLink,
  Menu,
} from 'lucide-react';

/* ─── Brand SVG Icons ─── */

function LinkedinIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  );
}

/* ─── SVG Primitives ─── */

function LogoMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 256 256" className={className} fill="white">
      <path d="M 0 128 C 70.692 128 128 185.308 128 256 L 64 256 C 64 220.654 35.346 192 0 192 Z M 256 192 C 220.654 192 192 220.654 192 256 L 128 256 C 128 185.308 185.308 128 256 128 Z M 128 0 C 128 70.692 70.692 128 0 128 L 0 64 C 35.346 64 64 35.346 64 0 Z M 192 0 C 192 35.346 220.654 64 256 64 L 256 128 C 185.308 128 128 70.692 128 0 Z" />
    </svg>
  );
}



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

function SectionEyebrow({ label, tag }: { label: string; tag?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-1.5 h-1.5 rounded-full bg-white" />
      <span className="text-sm text-white/60 font-medium">{label}</span>
      {tag && (
        <span className="text-xs text-white/40 border border-white/10 rounded-full px-2.5 py-0.5">
          {tag}
        </span>
      )}
    </div>
  );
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
      className="relative z-20 max-w-6xl mx-auto px-6 py-4 flex items-center justify-between"
    >
      {/* Left: Logo */}
      <LogoMark />

      {/* Center: Nav links (desktop) */}
      <div className="hidden md:flex gap-8">
        {NAV_LINKS.map((link, i) => (
          <motion.a
            key={link}
            href={`#${link.toLowerCase()}`}
            onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
              e.preventDefault();
              document.getElementById(link.toLowerCase())?.scrollIntoView({ behavior: 'smooth' });
            }}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05, duration: 0.5, ease: 'easeOut' }}
            className="text-white/70 text-sm font-medium hover:text-white transition-colors cursor-pointer"
          >
            {link}
          </motion.a>
        ))}
      </div>

      {/* Right: Connect button (desktop) / Menu (mobile) */}
      <a
        href="https://www.linkedin.com/in/divyanshverma6610/"
        target="_blank"
        rel="noopener noreferrer"
        //className="hidden md:flex items-center gap-2 rounded-full bg-white text-black px-4 py-2 text-sm font-medium hover:bg-white/90 transition-colors"
        className="hidden md:flex items-center gap-2 rounded-full bg-white text-black px-4 py-2 text-sm font-medium hover:bg-white/90 transition-colors hover:shadow-[0_0_20px_rgba(255,255,255,0.45)]"
      >
        <LinkedinIcon className="w-4 h-4" />
        <span>Connect</span>
        <ChevronRight className="w-4 h-4" />
      </a>

      <button className="md:hidden w-10 h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center">
        <Menu className="w-5 h-5 text-white" />
      </button>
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
          <LinkedinIcon className="w-4 h-4" />
          <span>LinkedIn</span>
          <ChevronRight className="w-4 h-4" />
        </a>
        <a
          href="https://www.instagram.com/_._._divyansh/"
          target="_blank"
          rel="noopener noreferrer"
         // className="inline-flex items-center gap-2 rounded-full border border-white/20 text-white px-5 py-2.5 text-sm font-medium hover:bg-white/5 transition-colors"
          className="inline-flex items-center gap-2 rounded-full border border-white/20 text-white px-5 py-2.5 text-sm font-medium hover:bg-white/5 transition-colors hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]"
        >
          <InstagramIcon className="w-4 h-4" />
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
    dotColor: '#00d2ff',
    type: 'University',
    detail: 'Currently studying · Mathura, UP',
    link: 'https://www.gla.ac.in/',
  },
  {
    name: 'Kasyap Vidyapeeth',
    dotColor: '#A4F4FD',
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
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: edu.dotColor }}
                />
                <span className="text-xs text-white/40 uppercase tracking-wider font-medium">
                  {edu.type}
                </span>
              </div>
              <ExternalLink className="w-4 h-4 text-white/20 group-hover:text-white/60 transition-colors" />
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

function Projects() {
  return (
    <AnimatedSection
      id="projects"
      className="relative z-10 max-w-6xl mx-auto px-6 py-20 md:py-28 border-t border-white/10"
    >
      <SectionEyebrow label="Projects" tag="AI-native" />
      <h2 className="mt-5 text-3xl md:text-5xl font-semibold tracking-tight leading-[1.02]">
        Things I've
        <br />
        shipped.
      </h2>
      <p className="mt-6 text-white/60 text-base leading-[1.6] max-w-md">
        Real products I've built — some solo, some with AI assistance. Every one
        of them live and usable.
      </p>

      <div className="mt-10 grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* OpenTodoBoard Card */}
        <div className="liquid-glass rounded-2xl p-6 flex flex-col gap-4">
          {/* Top row */}
          <div className="flex items-center justify-between">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold"
              style={{ background: '#00d2ff22', color: '#00d2ff' }}
            >
              O
            </div>
            <a
              href="https://opentodoboard.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-full border border-white/10 bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <ExternalLink className="w-4 h-4 text-white/60" />
            </a>
          </div>

          {/* Name */}
          <h3 className="text-base font-semibold">OpenTodoBoard</h3>

          {/* Description */}
          <p className="text-sm text-white/50">
            A collaborative, open todo board for teams and individuals. Built to
            make task management visual, simple, and shareable.
          </p>

          {/* Bottom row */}
          <div className="flex items-center justify-between mt-auto">
            <span
              className="text-xs font-medium rounded-full px-2.5 py-0.5 border"
              style={{ color: '#00d2ff', borderColor: '#00d2ff40' }}
            >
              Built with Claude
            </span>
            <a
              href="https://opentodoboard.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-white/50 hover:text-white transition-colors"
            >
              Visit →
            </a>
          </div>
        </div>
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
            <LinkedinIcon className="w-4 h-4" />
            <span>Connect on LinkedIn</span>
            <ChevronRight className="w-4 h-4" />
          </a>
          <a
            href="https://www.instagram.com/_._._divyansh/"
            target="_blank"
            rel="noopener noreferrer"
           // className="inline-flex items-center gap-2 rounded-full border border-white/20 text-white px-5 py-2.5 text-sm font-medium hover:bg-white/5 transition-colors"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 text-white px-5 py-2.5 text-sm font-medium hover:bg-white/5 transition-colors hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]"
          >
            <InstagramIcon className="w-4 h-4" />
            <span>Instagram</span>
            <ChevronRight className="w-4 h-4" />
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
          <LogoMark className="w-5 h-5 opacity-50" />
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
