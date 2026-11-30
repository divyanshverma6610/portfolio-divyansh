const name = 'Divyansh Verma';
const width = 720;
const height = 158;
const nameFont = '128px Anton';

function drawName(canvas: HTMLCanvasElement | null) {
  if (!canvas) return;
  let attached = true;
  let stop: (() => void) | undefined;
  document.fonts.load(nameFont, name).then(() => {
    if (attached) stop = animateName(canvas);
  }).catch(() => { /* The text underneath stays visible if the font fails. */ });
  return () => {
    attached = false;
    stop?.();
  };
}

function animateName(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return;

  const mask = document.createElement('canvas');
  mask.width = width;
  mask.height = height;
  const ink = mask.getContext('2d');
  if (!ink) return;
  ink.font = nameFont;
  ink.textAlign = 'center';
  const metrics = ink.measureText(name);
  const baseline = (height + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
  ink.fillText(name, width / 2, baseline, width - 24);
  const pixels = ink.getImageData(0, 0, width, height).data;
  const particles: { x: number; y: number; homeX: number; homeY: number; vx: number; vy: number }[] = [];
  for (let y = 0; y < height; y += 3) {
    for (let x = 0; x < width; x += 3) {
      if (pixels[(y * width + x) * 4 + 3] > 110) {
        particles.push({ x, y, homeX: x, homeY: y, vx: 0, vy: 0 });
      }
    }
  }

  const gradient = context.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, '#69d8ff');
  gradient.addColorStop(0.55, '#c8faff');
  gradient.addColorStop(1, '#76baff');
  context.scale(2, 2);
  function paint() {
    context!.clearRect(0, 0, width, height);
    context!.fillStyle = gradient;
    context!.beginPath();
    for (const { x, y } of particles) {
      context!.moveTo(x + 1.24, y);
      context!.arc(x, y, 1.24, 0, Math.PI * 2);
    }
    context!.fill();
  }

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  function tick() {
    frame = 0;
    let moving = false;
    for (const p of particles) {
      p.vx = (p.vx + (p.homeX - p.x) * 0.082) * 0.83;
      p.vy = (p.vy + (p.homeY - p.y) * 0.082) * 0.83;
      p.x += p.vx;
      p.y += p.vy;
      if (Math.abs(p.x - p.homeX) + Math.abs(p.y - p.homeY) + Math.abs(p.vx) + Math.abs(p.vy) > 0.06) {
        moving = true;
      } else {
        p.x = p.homeX;
        p.y = p.homeY;
        p.vx = p.vy = 0;
      }
    }
    paint();
    if (moving) frame = requestAnimationFrame(tick);
  }

  function scatter(event: PointerEvent) {
    if (motion.matches) return;
    const bounds = (event.currentTarget as HTMLCanvasElement).getBoundingClientRect();
    const pointerX = (event.clientX - bounds.left) * width / bounds.width;
    const pointerY = (event.clientY - bounds.top) * height / bounds.height;
    for (const p of particles) {
      const dx = p.x - pointerX;
      const dy = p.y - pointerY;
      const distance = Math.hypot(dx, dy);
      if (distance >= 40) continue;
      const angle = distance ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
      const impulse = (1 - distance / 40) * 12;
      p.vx = Math.cos(angle) * impulse;
      p.vy = Math.sin(angle) * impulse;
    }
    if (!frame) frame = requestAnimationFrame(tick);
  }

  paint();
  canvas.dataset.ready = 'true';
  canvas.addEventListener('pointerdown', scatter);
  canvas.addEventListener('pointermove', scatter);
  return () => {
    cancelAnimationFrame(frame);
    canvas.removeEventListener('pointerdown', scatter);
    canvas.removeEventListener('pointermove', scatter);
    delete canvas.dataset.ready;
    context.resetTransform();
  };
}

export function ParticleName() {
  return (
    <span className="particle-name">
      <canvas aria-hidden="true" width={width * 2} height={height * 2} ref={drawName} />
      <span>{name}</span>
    </span>
  );
}
