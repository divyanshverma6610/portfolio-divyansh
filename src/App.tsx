import { useEffect } from 'react';
import { DevChat } from './components/DevChat';
import { CaseStudyFlipStack } from './components/CaseStudyFlipStack';
import { ActionLink } from './components/ActionLink';
import { ParticleName } from './ParticleName';
import { ArrowRight } from 'lucide-react';
import TopoBackground from './components/TopoBackground';
import InkBackground from './components/InkBackground';
import ReceiptPrinter from './components/ReceiptPrinter';
import ContactRecord from './components/ContactRecord';
import SwitchButton from './components/SwitchButton';
import { sections, socialProfiles, type Page } from './pages';
import { PROJECTS } from './projects';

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
        <p className="landing-bio">I’m a web developer studying at GLA University in Mathura. I experiment with AI and build web apps like Infinite Tile Gallery and Portraitify.</p>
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

/* ─── CTA / Contact ─── */

function Contact() {
  return (
    <section id="contact" className="contact-layout">
      <div className="contact-intro">
        <h1 data-ink-title>Get in touch</h1>
        <p>I’m open to projects and collaborations. Reach me on LinkedIn or explore my work on GitHub.</p>
        <ContactRecord />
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
    // The case studies signal readiness once their images and layout are ready.
    if (page !== 'projects') document.dispatchEvent(new Event('portfolio-page-ready'));
  }, [page]);

  const Background = page === 'contact' ? InkBackground : TopoBackground;
  return (
    <>
      <Background className={'portfolio-shell ' + (page === 'home' ? 'home-page' : 'section-page ' + page + '-page')}>
        <Header page={page} />
        {page === 'home' ? <Hero /> : (
          <>
            <main>{page === 'projects' ? <CaseStudyFlipStack projects={PROJECTS} /> : <Contact />}</main>
            <Footer />
          </>
        )}
      </Background>
      <DevChat />
    </>
  );
}
