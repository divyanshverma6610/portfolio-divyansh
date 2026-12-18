import { useEffect, useRef } from 'react';

export function StarCursor() {
  const cursor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = cursor.current!;
    const label = el.querySelector('span')!;
    const root = document.documentElement;
    const fine = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    let x = 0, y = 0, visible = false;
    function hide() {
      root.classList.remove('has-pointer');
      visible = false;
    }
    function update() {
      if (!visible) return;
      const target = document.elementFromPoint(x, y);
      const control = target?.closest<HTMLElement>('button, a, [data-hint]');
      const intro = !!target?.closest('.intro');
      const text = control?.dataset.hint ?? (intro
        ? (root.dataset.prompt === 'sound' ? 'Click to turn the sound on' : 'Scroll ↓') : '');
      if (text !== label.textContent) label.textContent = text;
      el.classList.toggle('hovering', !!control && !intro);
      el.classList.toggle('flipped', x + 28 + label.offsetWidth > window.innerWidth);
      el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    }
    function move(event: PointerEvent) {
      if (!fine.matches || event.pointerType === 'touch') return hide();
      x = event.clientX;
      y = event.clientY;
      visible = true;
      root.classList.add('has-pointer');
      update();
    }
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    window.addEventListener('scroll', update, { passive: true });
    document.addEventListener('promptchange', update);
    fine.addEventListener('change', hide);
    return () => {
      hide();
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      window.removeEventListener('scroll', update);
      document.removeEventListener('promptchange', update);
      fine.removeEventListener('change', hide);
    };
  }, []);
  return <div ref={cursor} className="star-cursor" aria-hidden="true"><i /><span /></div>;
}

// Keep the real link text stationary for layout and screen readers.
export function Scramble({ text }: { text: string }) {
  const visual = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = visual.current!;
    const link = element.parentElement!;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/*+';
    let timer = 0;
    function play() {
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
      window.clearInterval(timer);
      let progress = 0;
      timer = window.setInterval(() => {
        progress += .12;
        element.textContent = Array.from(text, (c, i) => (i / text.length < progress || c === ' ')
          ? c : chars[Math.floor(Math.random() * chars.length)]).join('');
        if (progress >= 1) window.clearInterval(timer);
      }, 35);
    }
    link.addEventListener('mouseenter', play);
    link.addEventListener('focus', play);
    return () => {
      window.clearInterval(timer);
      link.removeEventListener('mouseenter', play);
      link.removeEventListener('focus', play);
    };
  }, [text]);
  return <><span className="sr-only">{text}</span><span aria-hidden="true" ref={visual}>{text}</span></>;
}
