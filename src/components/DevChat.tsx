import { ArrowUp, ArrowUpRight, MessageCircle, X } from 'lucide-react';
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { answerQuestion, greeting, mainChoices, projectChoices, type GuideReply } from '../devGuide';
import { TextRepel } from './ui/text-repel';
import './DevChat.css';

function DevAvatar({ src }: { src?: string }) {
  const avatar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const face = avatar.current;
    if (!face || src) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let point: { x: number; y: number } | null = null;
    let frame = 0;

    function draw() {
      frame = 0;
      if (!face || !point) return;
      const bounds = face.getBoundingClientRect();
      const dx = point.x - (bounds.left + bounds.width / 2);
      const dy = point.y - (bounds.top + bounds.height / 2);
      const distance = Math.hypot(dx, dy);
      const gain = 3 / (distance + 22);
      face.style.setProperty('--gaze-x', dx * gain + 'px');
      face.style.setProperty('--gaze-y', dy * gain + 'px');
    }
    function schedule() {
      if (point && !frame) frame = requestAnimationFrame(draw);
    }
    function reset() {
      point = null;
      cancelAnimationFrame(frame);
      frame = 0;
      face?.style.removeProperty('--gaze-x');
      face?.style.removeProperty('--gaze-y');
    }
    function track(event: PointerEvent) {
      if (event.pointerType === 'touch' || reduced.matches) return;
      point = { x: event.clientX, y: event.clientY };
      schedule();
    }
    function leave(event: PointerEvent) {
      if (!event.relatedTarget) reset();
    }
    const listeners = new AbortController();
    const options = { signal: listeners.signal, passive: true, capture: true };
    window.addEventListener('pointermove', track, options);
    window.addEventListener('pointerout', leave, options);
    window.addEventListener('blur', reset, { signal: listeners.signal });
    window.addEventListener('resize', schedule, options);
    reduced.addEventListener('change', reset, { signal: listeners.signal });
    return () => { listeners.abort(); reset(); };
  }, [src]);

  return (
    <span ref={avatar} className="dev-avatar" aria-hidden="true">
      {src ? <img src={src} alt="" /> : <><MessageCircle className="dev-chat-glyph" aria-hidden="true" /><span className="dev-eyes" /></>}
    </span>
  );
}

type Turn = { question: string; reply: GuideReply };

const ChatContext = createContext<{
  open: boolean;
  panelId: string;
  toggle: (button: HTMLButtonElement) => void;
} | null>(null);

export function ChatLauncher({ children, className, label }: { children: ReactNode; className: string; label: string }) {
  const chat = useContext(ChatContext)!;
  return (
    <button type="button" className={className} aria-label={label} aria-expanded={chat.open}
      aria-controls={chat.panelId} aria-haspopup="dialog" onClick={event => chat.toggle(event.currentTarget)}>
      {children}
    </button>
  );
}

export function DevChat({ avatarSrc, children }: { avatarSrc?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState('');
  const panelId = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const latest = useRef<HTMLDivElement>(null);
  const focusReply = useRef(false);
  const choices = turns[turns.length - 1]?.reply.showProjects ? projectChoices : mainChoices;

  useEffect(() => {
    if (!open) return;
    title.current?.focus({ preventScroll: true });
    // Keep the composer above mobile keyboards that resize only the visual viewport.
    const viewport = window.visualViewport;
    const element = dock.current;
    if (!viewport || !element) return;
    function fitViewport() {
      if (!viewport || !element) return;
      element.style.setProperty('--dev-view-height', viewport.height + 'px');
      element.style.setProperty('--dev-keyboard', Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) + 'px');
    }
    fitViewport();
    viewport.addEventListener('resize', fitViewport);
    viewport.addEventListener('scroll', fitViewport);
    return () => {
      viewport.removeEventListener('resize', fitViewport);
      viewport.removeEventListener('scroll', fitViewport);
      element.style.removeProperty('--dev-view-height');
      element.style.removeProperty('--dev-keyboard');
    };
  }, [open]);

  useEffect(() => {
    if (!open || !thread.current) return;
    thread.current.scrollTop = thread.current.scrollHeight;
    if (focusReply.current) {
      latest.current?.focus({ preventScroll: true });
      focusReply.current = false;
    }
  }, [turns, open]);

  function send(value: string, focusOnReply = false) {
    const question = value.trim();
    if (!question) return;
    const reply = answerQuestion(question);
    focusReply.current = focusOnReply;
    setTurns(previous => [...previous, { question, reply }]);
  }

  function close() {
    setOpen(false);
    launcher.current?.focus({ preventScroll: true });
  }

  function toggle(button: HTMLButtonElement) {
    if (open) return close();
    launcher.current = button;
    setOpen(true);
  }

  const chatDock = (
    <div className="dev-dock" ref={dock} onKeyDown={event => {
      if (open && event.key === 'Escape') {
        event.stopPropagation();
        close();
      }
    }}>
      <ChatLauncher className="dev-launcher" label="Chat with Dev">
        <span className="dev-pill"><TextRepel text="Chat with Dev" radius={32} strength={4} /></span>
        <DevAvatar src={avatarSrc} />
      </ChatLauncher>
      <section id={panelId} hidden={!open} className="dev-panel" role="dialog" aria-labelledby={panelId + '-title'}>
        <header className="dev-header">
          <div>
            <h2 id={panelId + '-title'} ref={title} tabIndex={-1}>Dev</h2>
            <p>Portfolio guide</p>
          </div>
          <button type="button" className="dev-close" aria-label="Close chat" onClick={close}><X size={18} /></button>
        </header>
        <div className="dev-thread" ref={thread} role="region" aria-label="Chat history" tabIndex={0}>
          <div className="dev-log" role="log" aria-label="Conversation with Dev" aria-relevant="additions">
            <p className="dev-message"><span className="sr-only">Dev: </span>{greeting}</p>
            {turns.map(({ question, reply }, index) => (
              <div className="dev-turn" key={index}>
                <p className="dev-question"><span className="sr-only">You: </span>{question}</p>
                <div className="dev-message" tabIndex={-1} ref={index === turns.length - 1 ? latest : undefined}>
                  <p><span className="sr-only">Dev: </span>{reply.text}</p>
                  {reply.links?.map(link => (
                    <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">
                      {link.label}<span className="sr-only"> (opens in a new tab)</span><ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="dev-options" role="group" aria-label="Suggested replies">
            {choices.map(choice => <button type="button" key={choice} onClick={() => send(choice, true)}>{choice}</button>)}
          </div>
        </div>
        <form className="dev-compose" onSubmit={event => {
          event.preventDefault();
          if (!draft.trim()) return;
          send(draft);
          setDraft('');
        }}>
          <input aria-label="Your question for Dev" placeholder="Ask Dev a question…" autoComplete="off"
            maxLength={500} value={draft} onChange={event => setDraft(event.target.value)} />
          <button type="submit" aria-label="Send question" disabled={!draft.trim()}><ArrowUp size={18} /></button>
        </form>
      </section>
    </div>
  );

  return (
    <ChatContext.Provider value={{ open, panelId, toggle }}>
      {children}
      {chatDock}
    </ChatContext.Provider>
  );
}
