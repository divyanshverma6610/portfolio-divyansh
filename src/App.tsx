import { useEffect } from 'react';
import { DevChat } from './components/DevChat';
import { CaseStudyFlipStack } from './components/CaseStudyFlipStack';
import { ParticleName } from './ParticleName';
import { ArrowRight } from 'lucide-react';
import TopoBackground from './components/TopoBackground';
import InkBackground from './components/InkBackground';
import ReceiptPrinter from './components/ReceiptPrinter';
import ContactRecord from './components/ContactRecord';
import SwitchButton from './components/SwitchButton';
import { sections, type Page } from './pages';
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
        <h1><ParticleName /></h1>
        <p className="landing-bio">I’m a web developer at GLA University in Mathura. I built a shared pixel-art canvas and a photo editor that turns portraits into halftone prints.</p>
        <a className="glass-button landing-projects" href="/projects">View projects <ArrowRight size={16} aria-hidden="true" /></a>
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
        <p>Message me on LinkedIn about a project, or browse my code on GitHub.</p>
        <ContactRecord />
      </div>
      <ReceiptPrinter />
    </section>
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
      <Background {...(page === 'projects' ? { speed: 0, interactive: false, labels: false } : {})} className={'portfolio-shell ' + (page === 'home' ? 'home-page' : 'section-page ' + page + '-page')}>
        <Header page={page} />
        {page === 'home' ? <Hero /> : (
          <main>{page === 'projects' ? <CaseStudyFlipStack projects={PROJECTS} /> : <Contact />}</main>
        )}
      </Background>
      <DevChat />
    </>
  );
}
