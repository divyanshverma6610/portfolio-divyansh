import { useRef, useState } from 'react';
import './ContactRecord.css';

const track = {
  title: 'Boom Shaka',
  artists: 'KR$NA & Dhanda Nyoliwala',
  audio: '/music/boom-shaka.mp3',
  cover: '/music/boom-shaka-cover.webp',
};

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
      <audio ref={audio} src={track.audio} preload="none"
        onPlay={() => setState('loading')} onPlaying={() => setState('playing')}
        onWaiting={event => { if (!event.currentTarget.paused) setState('loading'); }}
        onPause={() => setState('paused')} onEnded={() => setState('paused')}
        onError={() => setState('error')} />
      <button type="button" className="record-switch" onClick={toggle}>
        <span className="record-deck" aria-hidden="true">
          <span className="record-disc">
            <img className="record-artwork" src={track.cover} alt="" width="544" height="544" draggable={false} />
            <span className="record-hub" />
          </span>
          <span className="record-arm" />
        </span>
        <span className="record-details">
          <strong>Click the Record to {action}</strong>
          <span className="record-credit">{track.title} · {track.artists}</span>
        </span>
      </button>
      {state === 'error' && <span role="status" className="record-error">Audio couldn’t play. Press Play to retry.</span>}
    </section>
  );
}
