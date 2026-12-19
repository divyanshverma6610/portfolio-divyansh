import { useEffect, useRef, type RefObject } from 'react';
import { createHorizon, smooth } from './horizon';
import { touchInput } from '../utils/input';

// Projected home coordinates, apparent radius (per thousand), distance.
// Nearby stars cross the lens first. The far ones linger behind the wheel.
const lights = [
  [.17,.45,5,1.5], [.26,.44,5,2.6], [.295,.49,7,1.1], [.235,.57,9,1.6],
  [.33,.50,6,2.1], [.355,.49,10,1.23], [.375,.54,7,1.7], [.41,.59,3,2.95],
  [.64,.54,10,1.52], [.72,.52,6,2.6], [.78,.58,9,1.27], [.89,.53,9,1.7],
  [.13,.59,3,3.2], [.53,.49,4,3.85], [.69,.42,4,3.1], [.39,.37,4,2.6],
  [.38,.56,7,4.1], [.58,.42,8,4.6], [.68,.48,5,4.9], [.34,.43,4,5.2],
];

// Blur the star silhouette at a few different scales once. Only the
// soft edges of the points contribute light, with no separate glow disc.
function makeSprite(sharp: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const star = new Path2D();
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5 - Math.PI / 2;
    const r = i % 2 ? 9.8 : 21;
    star.lineTo(r * Math.cos(angle), r * Math.sin(angle));
  }
  star.closePath();
  // Paint only the shadow into the sprite, including on mobile Safari.
  ctx.translate(-128, 128);
  ctx.shadowOffsetX = 256;
  ctx.shadowColor = '#fff';
  function bloom(blur: number, opacity: number) {
    ctx.shadowBlur = blur;
    ctx.globalAlpha = opacity;
    ctx.fill(star);
  }
  bloom(68, .94);
  bloom(32, .68);
  if (sharp) {
    bloom(49, .34);
    bloom(13, .64);
    bloom(5, .58);
    ctx.translate(256, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff';
    ctx.fill(star);
  } else {
    bloom(18, .72);
  }
  return canvas;
}

export function Atmosphere({ meter }: { meter: RefObject<AnalyserNode | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current!;
    const starContext = surface.getContext('2d');
    const skyContext = sky.current!.getContext('2d', { alpha: false });
    if (!starContext || !skyContext) return;
    const ctx = starContext;
    const home = document.getElementById('home')!;
    const horizon = createHorizon(skyContext);
    const sharp = makeSprite(true), soft = makeSprite(false);
    const coarse = matchMedia(touchInput);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const spectrum = new Uint8Array(64);
    const projects = document.getElementById('projects')!;
    const footer = document.getElementById('contact')!;
    let width = 0, height = 0, frame = 0, last = 0, time = 0, skyTime = 0;
    let start = 0, end = 0, camera = 0;
    let drawingSoftSky = false;
    let loading = document.documentElement.classList.contains('loading');
    let px = 0, py = 0, dx = 0, dy = 0, level = 0;

    function follow(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      px = event.clientX / width - .5;
      py = event.clientY / height - .5;
    }

    function render(now: number) {
      frame = 0;
      const still = motion.matches;
      // The project background is intentionally out of focus. Give the wheel
      // priority on touch devices without slowing the wheel's own frame loop.
      if (drawingSoftSky && !still && last && now - last < 1000 / 30 - 1) {
        frame = requestAnimationFrame(render);
        return;
      }
      const dt = still || !last ? 0 : Math.min(.06, (now - last) / 1000);
      last = now;
      time += dt;
      const ease = 1 - Math.exp(-7 * dt);
      dx += (px - dx) * ease;
      dy += (py - dy) * ease;
      const scroll = Math.max(0, window.scrollY);
      camera += (scroll - camera) * (1 - Math.exp(-15 * dt));
      const travel = still ? 0 : camera / start;
      const illuminated = travel > .065 && travel < 1.08;
      if (home.classList.contains('luminous') !== illuminated) home.classList.toggle('luminous', illuminated);
      const contact = still ? 0 : smooth(1 - (end - camera) / height);
      const blur = smooth((travel - .32) / .61) * (1 - contact);
      const speed = Math.min(1, Math.abs(scroll - camera) / (height * .23));
      if (meter.current && !still) {
        meter.current.getByteFrequencyData(spectrum);
        level += ((spectrum[1] + spectrum[3]) / 510 - level) * ease;
      } else level = 0;
      const softSky = coarse.matches && blur === 1;
      if (now >= skyTime || still || softSky !== drawingSoftSky) {
        drawingSoftSky = softSky;
        horizon.resize(width / height, softSky ? 160 : width < 700 ? 244 : 300);
        const light = Math.min(1, level + speed * .52 + .29 * smooth(travel * 5));
        horizon.paint(time, travel, blur, contact, light * (1 - .85 * blur) * (1 - contact));
        skyTime = now + 1000 / (softSky ? 15 : width < 700 ? 24 : 30) - 1;
      }

      const zoom = .62 * smooth(travel / 1.2) + Math.max(0, travel - 1) * .91;
      const scale = Math.max(width, height * .92) / 1000;
      ctx.clearRect(0, 0, width, height);

      function star(i: number, u: number, v: number, size: number, z: number, opacity: number, returning = false) {
        // The first group keeps passing the camera as the contact stars come into focus.
        const depth = z - (returning ? (1 - contact) * .65 : zoom);
        if (depth <= .04 || opacity <= 0) return;
        const projection = z / depth;
        const drift = time * .19 + i * 1.2;
        const x = .5 + (u - .5 + .018 * Math.sin(drift) + .063 * dx / z) * projection;
        const y = .5 + (v - .5 + .017 * Math.cos(drift * .86) + .045 * dy / z) * projection
          + .074 * contact - .032 * Math.sin(travel * 3);
        if (x < -.32 || x > 1.32 || y < -.32 || y > 1.32) return;
        const r = size * scale * projection * (1 + level * .14);
        const pulse = .92 + .08 * Math.cos(time * 1.2 + i * 4);
        const fade = smooth(depth / .34) * (width < 800 ? .28 + .72 * smooth(Math.abs(y - .48) * 12) : 1);
        const brightness = pulse * opacity * fade;
        const radius = Math.min(width * .65, r * 6);
        ctx.save();
        ctx.translate(x * width, y * height);
        ctx.rotate(time * (i % 2 ? .19 : -.23) + i * 1.6 + travel * .52);
        if (blur < 1) {
          ctx.globalAlpha = brightness * (1 - blur);
          ctx.drawImage(sharp, -radius, -radius, radius*2, radius*2);
        }
        if (blur > 0) {
          const b = Math.max(scale * 55, radius * 1.08);
          ctx.globalAlpha = brightness * blur * .67;
          ctx.drawImage(soft, -b, -b, b*2, b*2);
        }
        ctx.restore();
      }

      lights.forEach(([x,y,r,z], i) => {
        const intensity = i >= 16 ? .61 * blur : i >= 12 ? .2 + .47 * blur : 1;
        star(i, x, y, r, z, intensity * (1 - contact));
        if (contact > 0 && i % 2 === 0) {
          star(i, 1 - x, y, r, z, contact * (i >= 12 ? .24 : .94), true);
        }
      });
      // A single near light approaches and glides past the camera at a time.
      const pass = (time / 19 + .39) % 1;
      const approach = 1 / (1 - .94 * pass);
      star(lights.length, .5 + .089 * approach, .5 - .038 * approach, 10.8 * approach, .85,
        smooth(pass * 5) * (1 - contact));

      if (!loading && !still && !document.hidden) frame = requestAnimationFrame(render);
    }

    function resize() {
      cancelAnimationFrame(frame);
      width = surface.clientWidth;
      height = surface.clientHeight;
      if (!width || !height || document.hidden) return;
      start = projects.offsetTop || height;
      end = footer.offsetTop;
      // Preserve fine points on high-density displays with a bounded pixel budget.
      const dpr = Math.min(coarse.matches ? 1.5 : 2, window.devicePixelRatio, Math.sqrt(2_600_000 / (width * height)));
      surface.width = Math.round(width * dpr);
      surface.height = Math.round(height * dpr);
      ctx.scale(dpr,dpr);
      last = skyTime = 0;
      camera = motion.matches ? 0 : window.scrollY;
      render(performance.now());
    }

    // Paint behind the loader once. Resume on the correct section even if
    // a direct link restored its scroll position while artwork was loading.
    function reveal() {
      loading = false;
      camera = motion.matches ? 0 : window.scrollY;
      last = skyTime = 0;
      cancelAnimationFrame(frame);
      render(performance.now());
    }
    document.addEventListener('portfolio-reveal', reveal);
    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    observer.observe(projects);
    motion.addEventListener('change', resize);
    coarse.addEventListener('change', resize);
    document.addEventListener('visibilitychange', resize);
    window.addEventListener('pointermove', follow, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('portfolio-reveal', reveal);
      motion.removeEventListener('change', resize);
      coarse.removeEventListener('change', resize);
      document.removeEventListener('visibilitychange', resize);
      window.removeEventListener('pointermove', follow);
    };
  }, [meter]);

  return (
    <div className="atmosphere" aria-hidden="true">
      <canvas ref={sky} />
      <canvas ref={canvas} />
    </div>
  );
}
