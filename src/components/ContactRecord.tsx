import { useRef, useState } from 'react';
import { soundtrack } from '../soundtrack';
import './ContactRecord.css';

export default function ContactRecord() {
  const audio = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<'paused' | 'loading' | 'playing' | 'error'>('paused');
  const active = state === 'playing' || state === 'loading';
  const action = active ? 'Pause' : 'Play';

  async function toggle() {
    const player = audio.current;
    if (!player) return;
    if (!player.paused) {
      player.pause();
      return;
    }
    if (player.error) player.load();
    try {
      await player.play();
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setState('error');
    }
  }

  return (
    <section className="contact-record" aria-label="Music player" data-playback={state} data-silent-controls>
      <audio ref={audio} src={soundtrack.audio} preload="none"
        onPlay={() => setState('loading')} onPlaying={() => setState('playing')}
        onWaiting={event => { if (!event.currentTarget.paused) setState('loading'); }}
        onPause={() => setState('paused')} onEnded={() => setState('paused')}
        onError={() => setState('error')} />
      <button type="button" className="record-switch" onClick={toggle}>
        <span className="record-deck" aria-hidden="true">
          <span className="record-disc">
            <span className="record-hub" />
          </span>
          <span className="record-arm" />
        </span>
        <span className="record-details">
          <strong>Click the Record to {action}</strong>
          <span className="record-credit">{soundtrack.credit}</span>
        </span>
      </button>
      {state === 'error' && <span role="status" className="record-error">Audio couldn’t play. Press Play to retry.</span>}
    </section>
  );
}
