import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ChevronDown, KeyRound } from 'lucide-react';
import { connect, type Session } from './github';
import { Planet } from './Planet';

const settings = 'https://github.com/settings/personal-access-tokens/new?name=Portfolio+editor&target_name=divyanshverma6610&contents=write&expires_in=30';

export function SignIn({ onConnect }: { onConnect: (session: Session) => void }) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const field = useRef<HTMLInputElement>(null);
  const login = useRef<AbortController | null>(null);

  useEffect(() => {
    function clear() {
      if (field.current) field.current.value = '';
      login.current?.abort();
    }
    window.addEventListener('pagehide', clear);
    return () => window.removeEventListener('pagehide', clear);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (login.current) return;
    const controller = new AbortController();
    login.current = controller;
    const input = field.current!;
    const token = input.value.trim();
    input.value = '';
    setPending(true);
    setError('');
    try {
      const session = await connect(token, controller);
      if (controller.signal.aborted) session.disconnect();
      else onConnect(session);
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
    } finally {
      login.current = null;
      setPending(false);
    }
  }

  return (
    <main className="welcome">
      <Planet />
      <form className="login" onSubmit={submit} autoComplete="off">
        <h1>Portfolio admin</h1>
        <p>You’ll be signed out after 15 minutes of inactivity.</p>
        <label htmlFor="token">Fine-grained GitHub token</label>
        <div className="token-field">
          <KeyRound size={17} aria-hidden="true" />
          <input ref={field} required id="token" type="password" autoComplete="off" placeholder="github_pat_…" disabled={pending}
            aria-describedby="token-help" spellCheck={false} />
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
        <details>
          <summary>How to get a token <ChevronDown size={15} /></summary>
          <ol>
            <li><a href={settings} target="_blank" rel="noreferrer">Create a fine-grained token on GitHub</a> as divyanshverma6610.</li>
            <li>Choose <b>Only select repositories</b> and select <b>portfolio-divyansh</b>.</li>
            <li>Set <b>Contents</b> to <b>Read and write</b>. Generate the token and paste it above.</li>
          </ol>
          <p id="token-help">Your token is sent directly to GitHub. It stays in memory only for this session.</p>
        </details>
      </form>
    </main>
  );
}
