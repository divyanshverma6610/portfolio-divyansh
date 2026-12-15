import { useEffect, type ReactNode } from 'react';
import { DevChat } from './components/DevChat';
import { TrackingEyes } from './components/TrackingEyes';
import { TextRepel } from './components/ui/text-repel';
import { ArrowUpRight, CodeXml, House, Layers, Mail } from 'lucide-react';
import TopoBackground from './components/TopoBackground';
import SwitchButton from './components/SwitchButton';
import { mobileHome } from './utils/mobileHome';
import { sections, type Page } from './pages';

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
  const heading = 'I’m Divyansh';
  return (
    <main id="about" className="landing">
      <div className="landing-intro">
        <TrackingEyes />
        <p className="hero-location">Hello from Mathura</p>
        <h1 aria-label={heading}><TextRepel text={heading} variant="heading" /></h1>
        <p className="hero-subtitle">Web developer in Mathura</p>
        <div className="hero-actions">
          <span className="hero-role"><CodeXml size={17} aria-hidden="true" />Web developer</span>
          <a className="glass-button landing-projects" href="/projects">View projects <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </div>
    </main>
  );
}

function App({ page, children }: { page: Page; children: ReactNode }) {
  useEffect(() => {
    // The case studies signal readiness once their images and layout are ready.
    if (page !== 'projects') document.dispatchEvent(new Event('portfolio-page-ready'));
  }, [page]);

  return <DevChat>{children}</DevChat>;
}

// Prerender and hydrate the same view, downloading only the selected page's effects.
export async function loadApp(page: Page) {
  const header = <Header page={page} />;
  if (page === 'contact') {
    const { default: Contact } = await import('./views/Contact');
    return <App page={page}><Contact>{header}</Contact></App>;
  }

  const projects = page === 'projects';
  const View = projects ? (await import('./views/Projects')).default : Hero;
  return (
    <App page={page}>
      <TopoBackground labels={!projects} panQuery={projects ? undefined : mobileHome}
        className={projects ? 'portfolio-shell section-page projects-page' : 'portfolio-shell home-page'}>
        {header}
        <View />
      </TopoBackground>
    </App>
  );
}
