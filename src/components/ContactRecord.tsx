import { useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import './ContactRecord.css';

const track = {
  title: 'Boom Shaka',
  artists: 'KR$NA & Dhanda Nyoliwala',
  audio: '/music/boom-shaka.mp3',
  cover: '/music/boom-shaka-cover.jpg',
  seconds: 219,
};

function clock(seconds: number) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}

export default function ContactRecord() {
  const audio = useRef<HTMLAudioElement>(null);
  const [state, setState] = useState<'paused' | 'loading' | 'playing' | 'error'>('paused');
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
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
    <section className="contact-record" aria-label="Music player" data-playback={state}>
      <audio ref={audio} src={track.audio} preload="none"
        onPlay={() => setState('loading')} onPlaying={() => setState('playing')}
        onWaiting={event => { if (!event.currentTarget.paused) setState('loading'); }}
        onPause={() => setState('paused')} onEnded={() => setState('paused')}
        onError={() => setState('error')}
        onDurationChange={event => {
          const seconds = event.currentTarget.duration;
          setDuration(Number.isFinite(seconds) ? seconds : 0);
        }}
        onTimeUpdate={event => setPosition(event.currentTarget.currentTime)} />
      <button type="button" className="record-switch" onClick={toggle} aria-label={action + ' ' + track.title}>
        <span className="record-deck" aria-hidden="true">
          <span className="record-disc">
            <img className="record-label" src={track.cover} alt="" width="544" height="544" />
            <span className="record-pin" />
          </span>
          <span className="record-arm" />
        </span>
        <span className="record-details">
          <strong>{track.title}</strong>
          <span className="record-artists">{track.artists}</span>
          <span className="record-action">
            {active ? <Pause size={13} /> : <Play size={13} />}
            {action}
          </span>
        </span>
      </button>
      <div className="record-progress">
        <span aria-hidden="true">{clock(position)}</span>
        <input type="range" aria-label="Seek in Boom Shaka" disabled={!duration}
          min="0" max={duration || track.seconds} step="1" value={Math.floor(position)}
          aria-valuetext={clock(position) + ' of ' + clock(Math.round(duration || track.seconds))}
          onChange={event => {
            if (audio.current && duration) {
              const time = event.currentTarget.valueAsNumber;
              audio.current.currentTime = time;
              setPosition(time);
            }
          }} />
        <span aria-hidden="true">{clock(Math.round(duration || track.seconds))}</span>
      </div>
      {state === 'error' && <span role="status" className="record-error">Audio couldn’t play. Press Play to retry.</span>}
    </section>
  );
}
