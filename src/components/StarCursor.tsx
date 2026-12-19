import { useEffect, useRef } from 'react';

const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/*+';

function scramble(element: HTMLElement, text: string) {
  let progress = 0;
  const timer = window.setInterval(() => {
    progress += .12;
    element.textContent = Array.from(text, (c, i) => (i / text.length < progress || c === ' ')
      ? c : chars[Math.floor(Math.random() * chars.length)]).join('');
    if (progress >= 1) window.clearInterval(timer);
  }, 35);
  return timer;
}

export function StarCursor() {
  const cursor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = cursor.current!;
    const label = el.querySelector('span')!;
    const root = document.documentElement;
    const fine = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    let x = 0, y = 0, visible = false, frame = 0, timer = 0;
    let caption = '', labelWidth = 0;
    function hide() {
      root.classList.remove('has-pointer');
      visible = false;
      window.clearInterval(timer);
      cancelAnimationFrame(frame);
      caption = '';
      label.textContent = '';
      frame = 0;
    }
    function paint() {
      frame = 0;
      const target = document.elementFromPoint(x, y);
      const control = target?.closest<HTMLElement>('button, a, [data-hint]');
      const intro = !!target?.closest('.intro');
      const text = control?.dataset.hint ?? (intro
        ? (root.dataset.prompt === 'sound' ? 'Click to turn the sound on' : 'Scroll to projects') : '');
      if (text !== caption) {
        window.clearInterval(timer);
        label.textContent = text;
        labelWidth = label.offsetWidth;
        if (text) timer = scramble(label, text);
        caption = text;
      }
      el.classList.toggle('hovering', !!control && !intro);
      el.classList.toggle('flipped', x + 28 + labelWidth > window.innerWidth);
      el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    }
    function update() {
      if (visible && !frame) frame = requestAnimationFrame(paint);
    }
    function move(event: PointerEvent) {
      if (!fine.matches || event.pointerType === 'touch') {
        if (visible) hide();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      if (!visible) {
        visible = true;
        root.classList.add('has-pointer');
      }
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
    let timer = 0;
    element.textContent = text;
    function play() {
      if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
      window.clearInterval(timer);
      timer = scramble(element, text);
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
