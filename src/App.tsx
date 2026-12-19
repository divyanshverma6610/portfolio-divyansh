import Lenis from 'lenis';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Atmosphere } from './components/Atmosphere';
import { Scramble, StarCursor } from './components/StarCursor';
import { Signature } from './components/Signature';
import { OrbitMark } from './components/OrbitMark';
import { PageScrollbar } from './components/PageScrollbar';
import { ProjectRecord } from './components/ProjectRecord';
import { pageForPath, sections, socialProfiles } from './pages';
import { preparePortfolio } from './startup';
import { touchInput } from './utils/input';
import { prepareWheelClick, soundtrack } from './soundtrack';

const [linkedIn, gitHub] = socialProfiles;
const menuItems = [
  { id: 'home', label: 'Home', detail: 'Divyansh Verma' },
  { ...sections[0], detail: 'Selected work' },
  { ...sections[1], detail: 'Get in touch' },
];

export default function App() {
  const engine = useRef<Lenis | null>(null);
  const [touch, setTouch] = useState(false);
  const nativeJump = useRef(false);
  const player = useRef<HTMLAudioElement>(null);
  const buttonClick = useRef<HTMLAudioElement>(null);
  const sound = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const context = useRef<AudioContext | null>(null);
  const wheelClick = useRef<Awaited<ReturnType<typeof prepareWheelClick>> | null>(null);
  const meter = useRef<AnalyserNode | null>(null);
  const shortcuts = useRef<HTMLDialogElement>(null);
  const [playing, setPlaying] = useState(false);
  const [invited, setInvited] = useState(true);
  const [active, setActive] = useState('home');
  const [open, setOpen] = useState(false);
  const [dial, setDial] = useState(1);
  const drag = useRef(0);

  const playWheelClick = useCallback(() => {
    if (!player.current?.paused && !document.hidden && !nativeJump.current && !engine.current?.userData.sectionJump) {
      wheelClick.current?.play();
    }
  }, []);

  function scroll(y: number, immediate = false, sectionJump = false) {
    if (!engine.current) {
      const smooth = !immediate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
      nativeJump.current = sectionJump && smooth;
      window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'instant' });
      return;
    }
    // Give links a definite end so an almost-stationary easing tail can't
    // override the next native scroll. Wheel gestures retain Lenis damping.
    const screens = Math.abs(window.scrollY - y) / innerHeight;
    engine.current.scrollTo(y, {
      immediate, force: true, userData: { sectionJump }, duration: Math.min(1.32, .54 + .23 * screens),
      easing: t => 1 - (1 - t) ** 3 * (1 + 3 * t),
    });
  }
  function jump(id: string, immediate = false) {
    const target = document.getElementById(id);
    if (!target) return;
    const move = () => {
      target.focus({ preventScroll: true });
      scroll(target.offsetTop, immediate, true);
    };
    if (menu.current?.getAttribute('aria-expanded') === 'true') {
      // Re-enable scrolling first. Starting Lenis resets an existing scroll animation.
      engine.current?.start();
      setOpen(false);
      requestAnimationFrame(move);
    } else move();
  }
  function navigate(id: string) {
    if (location.hash !== '#' + id) history.pushState(null, '', '/#' + id);
    jump(id);
  }
  // Play directly from the user gesture, independent of the music and wheel.
  function playButtonClick() {
    const click = buttonClick.current;
    if (!click) return;
    if (click.currentTime > 0) click.currentTime = 0;
    click.play().catch(() => { /* Navigation still works if playback is blocked. */ });
  }
  function selectSection(id: string) {
    playButtonClick();
    navigate(id);
  }
  function toggleSound() {
    const audio = player.current!;
    setInvited(false);
    if (!audio.paused) {
      audio.pause();
      return;
    }
    if (!context.current && window.AudioContext) {
      try {
        const audioCtx = new AudioContext();
        context.current = audioCtx;
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 128;
        audioCtx.createMediaElementSource(audio).connect(analyser).connect(audioCtx.destination);
        meter.current = analyser;
        prepareWheelClick(audioCtx).then(click => {
          if (audioCtx.state !== 'closed') wheelClick.current = click;
        }).catch(() => { /* Music can still play without the click. */ });
      } catch { /* A plain media element also works without audio analysis. */ }
    }
    context.current?.resume().catch(() => {});
    audio.volume = .32;
    audio.play().catch(() => { setPlaying(false); setInvited(true); });
  }

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = matchMedia(touchInput);
    const endJump = () => { nativeJump.current = false; };
    function configure() {
      // Lenis registers non-passive touch listeners even with syncTouch off.
      // Leave panning and momentum on the browser's own scrolling path.
      endJump();
      setTouch(coarse.matches);
      engine.current?.destroy();
      engine.current = reduced.matches || coarse.matches ? null : new Lenis({ autoRaf: true, lerp: .092, smoothWheel: true });
    }
    function restore(event?: PopStateEvent) {
      const hash = location.hash.slice(1);
      const id = menuItems.some(item => item.id === hash) ? hash : pageForPath(location.pathname);
      if (event || id !== 'home' || hash) jump(id, true);
    }
    const projects = document.getElementById('projects')!;
    const contact = document.getElementById('contact')!;
    // IntersectionObserver percentage margins are relative to width, even
    // vertically. Use viewport height for the active section on wide screens.
    let observe: IntersectionObserver;
    function watchSections() {
      observe?.disconnect();
      const inset = -Math.floor(innerHeight * .49) + 'px';
      observe = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      }, { rootMargin: inset + ' 0px' });
      [document.getElementById('home')!, projects, contact].forEach(el => observe.observe(el));
    }
    watchSections();
    window.addEventListener('resize', watchSections);
    const reveal = new IntersectionObserver(entries => {
      contact.classList.toggle('entered', entries[0].isIntersecting);
    }, { threshold: .07 });
    reveal.observe(contact);
    const write = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      contact.classList.add('written');
      write.disconnect();
    });
    write.observe(contact.querySelector('.sign-off')!);
    configure();
    document.documentElement.classList.add('enhanced');
    restore();
    reduced.addEventListener('change', configure);
    coarse.addEventListener('change', configure);
    window.addEventListener('touchstart', endJump, { passive: true });
    window.addEventListener('scrollend', endJump);
    window.addEventListener('popstate', restore);
    let cancelled = false;
    const ready = requestAnimationFrame(async () => {
      await preparePortfolio();
      if (!cancelled) document.dispatchEvent(new Event('portfolio-page-ready'));
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(ready);
      engine.current?.destroy();
      context.current?.close();
      context.current = null;
      wheelClick.current = null;
      window.removeEventListener('resize', watchSections);
      observe.disconnect();
      write.disconnect();
      reveal.disconnect();
      reduced.removeEventListener('change', configure);
      coarse.removeEventListener('change', configure);
      window.removeEventListener('touchstart', endJump);
      window.removeEventListener('scrollend', endJump);
      window.removeEventListener('popstate', restore);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.prompt = invited ? 'sound' : 'scroll';
    document.dispatchEvent(new Event('promptchange'));
  }, [invited]);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    if (open) engine.current?.stop();
    else engine.current?.start();
    const compact = matchMedia('(hover:none), (pointer:coarse), (max-width:600px)');
    const closeOnResize = () => { if (!compact.matches) setOpen(false); };
    compact.addEventListener('change', closeOnResize);
    function keys(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || shortcuts.current?.open ||
          document.documentElement.classList.contains('loading')) return;
      if (event.key === 'Escape' && open) {
        setOpen(false);
        menu.current?.focus();
      }
      if (open) return;
      if (event.key === '?') shortcuts.current?.showModal();
      if (event.key.toLowerCase() === 'm') sound.current?.click();
      if (event.key === '1') navigate('projects');
      if (event.key === '2') navigate('contact');
      if (event.key === '0') navigate('home');
    }
    window.addEventListener('keydown', keys);
    return () => {
      window.removeEventListener('keydown', keys);
      compact.removeEventListener('change', closeOnResize);
    };
  }, [open]);

  return (
    <>
      <a className="skip" href="#projects" onClick={e => { e.preventDefault(); selectSection('projects'); }}>Skip to projects</a>
      <Atmosphere meter={meter} />
      <div className="grain" aria-hidden="true" />
      <audio src={soundtrack.audio} preload="none" ref={player} loop
        onPlaying={() => setPlaying(true)} onPause={() => { setPlaying(false); wheelClick.current?.stop(); }} />
      <audio ref={buttonClick} src="/sounds/button-click.wav" preload="auto" />
      <header className={'topbar' + (active === 'home' ? '' : ' over-content')}>
        <button className="sound" type="button" ref={sound} onClick={toggleSound}
          aria-pressed={playing} aria-label={'Sound, ' + soundtrack.credit}>
          <span aria-hidden="true" className="equalizer"><i/><i/><i/><i/><i/></span>
          Sound {playing ? 'on' : 'off'}
        </button>
        <nav className="desktop-nav" aria-label="Main">
          {sections.map(({ id, label }, i) => (
            <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}
              onClick={e => { e.preventDefault(); selectSection(id); }}>
              <span className="muted">0{i+1}</span> <Scramble text={label}/>
            </a>
          ))}
        </nav>
        <button type="button" className="menu-trigger" ref={menu} aria-expanded={open} aria-controls="dial"
          onClick={() => { setDial(active === 'contact' ? 2 : 1); setOpen(!open); }}>
          <span aria-hidden="true"/>{open ? 'Close' : 'Menu'}
        </button>
        <nav id="dial" aria-label="Section menu" hidden={!open}
          onTouchStart={e => { drag.current = e.touches[0].clientY; }}
          onTouchMove={e => {
            const delta = drag.current - e.touches[0].clientY;
            if (Math.abs(delta) > 52) {
              setDial(last => Math.max(0, Math.min(2, last + Math.sign(delta))));
              drag.current = e.touches[0].clientY;
            }
          }}>
          <div className="arc">
            {menuItems.map(({ id, label, detail }, i) => (
              <a key={id} href={'#' + id} className={dial === i ? 'chosen' : ''}
                style={{ transform: 'rotate(' + ((i - dial) * 17) + 'deg)' }}
                onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setDial(i); }}
                onClick={e => { e.preventDefault(); selectSection(id); }}>
                <span className="dial-number">0{i}</span>
                <span>{label}<br/><span className="muted">{detail}</span></span>
              </a>
            ))}
          </div>
        </nav>
      </header>

      <main inert={open} className={playing ? 'playing' : undefined}>
        <section id="home" className="intro" tabIndex={-1}>
          <button className="listen" aria-label={invited ? 'Turn the sound on' : 'Scroll to projects'}
            onClick={() => invited ? toggleSound() : selectSection('projects')}>
            <span>{invited ? 'Tap to turn the sound on' : 'Scroll to projects'}</span>
          </button>
          <h1><span className="sr-only">Divyansh Verma, web developer</span><Signature animate /></h1>
        </section>
        <ProjectRecord touch={touch} scroll={scroll} onStep={playWheelClick} keyboardActive={active === 'projects' && !open} />
      </main>

      <footer id="contact" tabIndex={-1} inert={open}>
        <h2 className="sr-only">Contact Divyansh Verma</h2>
        <div className="credits">
          <div className="bio">
            <p>I’m Divyansh. I love chess, music, and stories that stay with me long after they end. Still figuring life out, learning to believe in myself, and hoping to be someone who makes others believe in themselves too.</p>
            <figure>
              <blockquote>“Believe in the me that believes in you.”</blockquote>
              <figcaption>— Kamina, <cite>Gurren Lagann</cite></figcaption>
            </figure>
          </div>
          <div className="connect">
            <h3 className="muted">Find me</h3>
            {[gitHub, linkedIn].map(profile => (
              <a className="orbit-link" key={profile.label} href={profile.href} onClick={playButtonClick} target="_blank" rel="noreferrer">
                <OrbitMark /><Scramble text={profile.label} />
              </a>
            ))}
          </div>
        </div>
        <a href="#home" className="sign-off" aria-label="Back to top" data-hint="Back to top"
          onClick={event => { event.preventDefault(); selectSection('home'); }}><Signature animate /></a>
        <div className="colophon">
          <span>Sound <button type="button" onClick={toggleSound} aria-pressed={playing}><Scramble text={soundtrack.credit}/></button></span>
          <div><button type="button" onClick={() => shortcuts.current?.showModal()}><Scramble text="Shortcuts" /></button>
          <span>© {new Date().getFullYear()} Divyansh Verma</span></div>
        </div>
      </footer>
      <dialog ref={shortcuts} aria-label="Keyboard shortcuts" data-lenis-prevent=""
        onClick={event => { if (event.currentTarget === event.target) shortcuts.current?.close(); }}>
        <form method="dialog">
          <h2>Keyboard shortcuts</h2>
          <p>Home <kbd>0</kbd></p><p>Projects <kbd>1</kbd></p><p>Contact <kbd>2</kbd></p>
          <p>Previous / next project <kbd>← →</kbd></p><p>Toggle sound <kbd>M</kbd></p>
          <p>Show shortcuts <kbd>?</kbd></p><button>Close ×</button>
        </form>
      </dialog>
      {!touch && <><PageScrollbar scroll={scroll} /><StarCursor /></>}
    </>
  );
}
