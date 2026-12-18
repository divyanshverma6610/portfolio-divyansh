import { useEffect, useRef, type RefObject } from 'react';

// A tiny perspective field. The haze is CSS so the canvas only draws the moving lights.
const lights = [
  [0.02,.37,17], [.12,.22,8], [.19,.55,6], [.25,.47,24], [.32,.6,7],
  [.36,.49,15], [.43,.59,9], [.49,.53,12], [.51,.47,16], [.59,.24,20],
  [.66,.43,10], [.7,.58,6], [.78,.4,9], [.84,.6,13], [.91,.37,20],
  [.98,.28,34], [.27,.29,10], [.56,.6,5], [.39,.38,5], [.08,.46,10],
];

export function Atmosphere({ meter }: { meter: RefObject<AnalyserNode | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current!;
    const canvasContext = surface.getContext('2d');
    if (!canvasContext) return;
    const ctx = canvasContext;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const star = new Path2D();
    for (let i = 0; i < 10; i++) {
      const angle = i * Math.PI / 5 - Math.PI / 2;
      const r = i % 2 ? .45 : 1;
      star.lineTo(r * Math.cos(angle), r * Math.sin(angle));
    }
    star.closePath();
    let width = 0, height = 0, frame = 0, last = 0, time = 0;
    let px = 0, py = 0, dx = 0, dy = 0, level = 0;
    const spectrum = new Uint8Array(64);
    const stage = surface.parentElement!;

    function follow(event: PointerEvent) {
      px = event.clientX / width - .5;
      py = event.clientY / height - .5;
    }

    function render(now: number) {
      frame = 0;
      if (!motion.matches && !document.hidden) frame = requestAnimationFrame(render);
      if (now && now - last < (width < 700 ? 32 : 23)) return;
      if (!motion.matches) time += Math.min(60, Math.max(0, now - last)) / 1000;
      last = now;
      dx += (px - dx) * .07;
      dy += (py - dy) * .07;
      const travel = window.scrollY / height;
      const inProjects = Math.min(1, Math.max(0, travel - .22),
        Math.max(0, (document.documentElement.scrollHeight - window.scrollY - height) / height));
      if (meter.current && !motion.matches) {
        meter.current.getByteFrequencyData(spectrum);
        level += ((spectrum[1] + spectrum[3]) / 510 - level) * .27;
      } else level = 0;
      const focus = motion.matches ? 0 : 1 - inProjects;
      const clearance = Math.min(1, Math.max(0, travel - 2.95));
      stage.style.setProperty('--focus', String(focus));
      stage.style.setProperty('--energy', level.toFixed(2));
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#fffefa';
      ctx.shadowColor = 'rgba(255,255,255,.86)';
      for (let i = 0; i < lights.length; i++) {
        const [u,v,size] = lights[i];
        const z = (time * .02 + i * .376) % 1;
        const depth = .68 + .64 * z;
        const x = ((u - .5) * depth + .5 + Math.sin(time * .18 + i) * .047
          + dx * size * .003) * width;
        const y = ((v - .44) * depth + .44 + Math.cos(time * .25 + i * 4) * .024
          + clearance * .135 + dy * size * .003 + .024 * Math.sin(travel * 2 + i)) * height;
        const alpha = (.72 + .26 * Math.sin(time * 1.5 + i)) * Math.min(1,z * 6 + .2,(1-z) * 6);
        const r = size * depth * Math.min(1.35, width / 1330 + .16) * (.57 + level * .13);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(time * (i % 2 ? .31 : -.23) + i * 1.6 + travel * .48);
        ctx.scale(r,r);
        ctx.shadowBlur = r * (1.25 + level);
        const promptDistance = Math.abs(y / height - .48);
        const fade = width < 800 && travel < .4 ? Math.min(1, .13 + promptDistance * 11) : 1;
        ctx.globalAlpha = alpha * fade;
        ctx.fill(star);
        ctx.restore();
      }
    }

    function resize() {
      cancelAnimationFrame(frame);
      width = surface.clientWidth;
      height = surface.clientHeight;
      const dpr = Math.min(1.6, window.devicePixelRatio);
      surface.width = Math.round(width * dpr);
      surface.height = Math.round(height * dpr);
      ctx.scale(dpr,dpr);
      render(0);
    }
    resize();
    window.addEventListener('resize', resize);
    motion.addEventListener('change', resize);
    document.addEventListener('visibilitychange', resize);
    window.addEventListener('pointermove', follow, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      motion.removeEventListener('change', resize);
      document.removeEventListener('visibilitychange', resize);
      window.removeEventListener('pointermove', follow);
    };
  }, [meter]);

  return (
    <div className="atmosphere" aria-hidden="true">
      <div className="mist" />
      <canvas ref={canvas} />
    </div>
  );
}
