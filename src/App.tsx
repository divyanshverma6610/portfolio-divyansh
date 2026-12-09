import { useEffect } from 'react';
import { DevChat } from './components/DevChat';
import { CaseStudyFlipStack } from './components/CaseStudyFlipStack';
import { TrackingEyes } from './components/TrackingEyes';
import { Signature } from './components/Signature';
import { ArrowUpRight, CodeXml, House, Layers, Mail } from 'lucide-react';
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
      <a className="brand-lockup" href="/" aria-label="Divyansh Verma, home">
        <svg viewBox="0 0 54 46" fill="none" aria-hidden="true">
          <path d="M6 36C15 29 24 15 30 5C24 15 18 28 16 38C29 38 47 27 48 17C49 6 27 7 10 19M9 39C22 33 35 31 44 32" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg><span>Divyansh.</span>
      </a>
      <nav aria-label="Main navigation">
        <a href="/" aria-current={page === 'home' ? 'page' : undefined}><House size={15} aria-hidden="true" />Home</a>
        {sections.map(({ id, label }) => (
          <a key={id} href={'/' + id} aria-current={page === id ? 'page' : undefined}>{id === 'projects' ? <Layers size={15} aria-hidden="true" /> : <Mail size={15} aria-hidden="true" />}{label}</a>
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
        <p className="hero-location">Hello from Mathura</p>
        <h1>I’m Divyansh</h1>
        <div className="hero-actions">
          <span className="hero-role"><CodeXml size={17} aria-hidden="true" />Web developer</span>
          <a className="glass-button landing-projects" href="/projects">View projects <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
        <Signature />
      </div>
      <TrackingEyes />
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
