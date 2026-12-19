import { useState, type FormEvent } from 'react';
import { ChevronDown, KeyRound } from 'lucide-react';
import { connect, type Session } from './github';
import { Planet } from './Planet';

const settings = 'https://github.com/settings/personal-access-tokens/new?name=Portfolio+editor&target_name=divyanshverma6610&contents=write&expires_in=30';

export function SignIn({ onConnect }: { onConnect: (session: Session) => void }) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.querySelector('input')!;
    const token = input.value.trim();
    input.value = '';
    setPending(true);
    setError('');
    try {
      onConnect(await connect(token));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
      setPending(false);
    }
  }

  return (
    <main className="welcome">
      <Planet />
      <form className="login" onSubmit={submit} autoComplete="off">
        <h1>Portfolio admin</h1>
        <p>Sign in to manage your project wheel.</p>
        <label htmlFor="token">Fine-grained GitHub token</label>
        <div className="token-field">
          <KeyRound size={17} aria-hidden="true" />
          <input required id="token" type="password" autoComplete="off" placeholder="github_pat_…" disabled={pending}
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
          <p id="token-help">Your token is sent directly to GitHub. It stays in memory until you sign out or reload.</p>
        </details>
      </form>
    </main>
  );
}
