import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';

type ScrollbarProps = { scroll: (y: number, immediate: boolean) => void };

export function PageScrollbar({ scroll }: ScrollbarProps) {
  const track = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const range = useRef({ limit: 0, travel: 0 });
  const grab = useRef(0);

  useEffect(() => {
    const bar = track.current!;
    const handle = thumb.current!;
    const page = document.documentElement;

    // Read the actual page position, including Lenis easing and history restoration.
    function sync() {
      const { limit, travel } = range.current;
      if (!travel || !limit) return;
      const progress = Math.max(0, Math.min(1, window.scrollY / limit));
      handle.style.transform = `translate3d(0, ${progress * travel}px, 0)`;
      bar.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
    }

    function measure() {
      const limit = Math.max(0, page.scrollHeight - page.clientHeight);
      const travel = Math.max(0, bar.clientHeight - handle.offsetHeight);
      range.current = { limit, travel };
      bar.style.visibility = limit ? '' : 'hidden';
      sync();
    }

    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    observer.observe(bar);
    observer.observe(handle);
    window.addEventListener('scroll', sync, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', sync);
    };
  }, []);

  function seek(y: number) {
    const { limit, travel } = range.current;
    if (travel) scroll(Math.max(0, Math.min(1, (y - grab.current) / travel)) * limit, true);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const bounds = thumb.current!.getBoundingClientRect();
    if (event.clientY >= bounds.top && event.clientY <= bounds.bottom) {
      grab.current = event.clientY - bounds.top;
      // Stop any wheel momentum so the handle stays under the pointer.
      scroll(window.scrollY, true);
    } else {
      grab.current = bounds.height / 2;
      seek(event.clientY);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const { limit } = range.current;
    const positions: Record<string, number> = {
      ArrowUp: window.scrollY - 40,
      ArrowDown: window.scrollY + 40,
      PageUp: window.scrollY - window.innerHeight * .9,
      PageDown: window.scrollY + window.innerHeight * .9,
      Home: 0,
      End: limit,
    };
    if (!(event.key in positions)) return;
    event.preventDefault();
    scroll(positions[event.key], true);
  }

  return (
    <div ref={track} className="page-scrollbar" role="scrollbar" aria-label="Page scroll"
      aria-orientation="vertical" aria-controls="root" aria-valuenow={0} tabIndex={0}
      onKeyDown={onKeyDown} onPointerDown={startDrag}
      onPointerMove={event => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) seek(event.clientY);
      }}>
      <span ref={thumb} />
    </div>
  );
}
