// A small, tileable field of several octaves of noise. Only the sampling
// coordinates move, so the clouds keep their shape as the camera travels.
function cloudMap() {
  const map = new Float32Array(256 * 256);
  let seed = 438;
  for (let n = 4; n <= 128; n *= 2) {
    const grid = Float32Array.from({ length: n * n }, () => {
      seed = seed * 16807 % 2147483647;
      return (seed / 2147483647 - .5) * (4 / n) ** .65;
    });
    const sample = (x: number, y: number) => grid[(x % n) + (y % n) * n];
    for (let y = 0; y < 256; y++) {
      const v = y * n / 256, j = Math.floor(v), fy = smooth(v - j);
      for (let x = 0; x < 256; x++) {
        const u = x * n / 256, i = Math.floor(u), fx = smooth(u - i);
        const a = sample(i,j) * (1 - fx) + sample(i+1,j) * fx;
        const b = sample(i,j+1) * (1 - fx) + sample(i+1,j+1) * fx;
        map[x + y * 256] += a + (b - a) * fy;
      }
    }
  }
  return map;
}

export function smooth(x: number) {
  const t = Math.max(0, Math.min(1, x));
  return t*t*(3 - 2*t);
}

function falloff(distance: number) {
  return 1 / (1 + distance * distance);
}

// The sky is intentionally diffuse. Render it below screen resolution,
// independent of pixel density and the sharper foreground stars.
export function createHorizon(ctx: CanvasRenderingContext2D) {
  const clouds = cloudMap();
  let image = ctx.createImageData(1, 1);
  let rowShade = new Float32Array(0);
  let rowBase = new Float32Array(0);
  function resize(aspect: number, resolution: number) {
    const width = Math.round(resolution * Math.sqrt(aspect));
    const height = Math.round(width / aspect);
    if (image.width === width && image.height === height) return;
    ctx.canvas.width = width;
    ctx.canvas.height = height;
    image = ctx.createImageData(width, height);
    // The vertical falloff only depends on the row, not the animation.
    rowShade = new Float32Array(height);
    rowBase = new Float32Array(height);
    for (let j = 0; j < height; j++) {
      rowShade[j] = smooth(j / height / .29);
      rowBase[j] = 33 - 5 * smooth((j / height - .55) * 2);
    }
  }

  function paint(time: number, travel: number, blur: number, contact: number, light: number) {
    const { width, height, data } = image;
    const phase = time * .16 + travel * 1.6;
    const source = .72 + .21 * Math.sin(phase * .67 + .45);
    const sweep = .047 * Math.sin(phase);
    const offset = .45 + .09 * blur + .055 * contact + .026 * Math.sin(phase * .84);
    const wind = time * 2.8 + travel * 17;
    const gleam = light * (1 - blur) * (1 - contact);

    for (let i = 0; i < width; i++) {
      const x = i / width;
      const bow = .32 * (x - .5) ** 2;
      const fold = .017 * Math.sin(9*x + phase) + .009 * Math.cos(15*x - phase*1.4);
      const edge = offset - bow + (x - .5) * sweep + fold;
      const seam = offset - .084 + fold * .66 - sweep * (x - .5);
      const shine = falloff((x - source) * 4);
      const peak = (.52 + .48 * Math.sin(x * 15 + phase)) * gleam;
      const intensity = 34 + 32 * blur + 18 * contact + shine * (21 + 35 * blur + light * 166);
      const u = x * 172 + wind;
      const left = Math.floor(u), right = (left + 1) & 255, fx = u - left;
      const shift = fold * 215 + 64 + wind * .36;
      const hazeScale = 8 + blur * 2;
      for (let j = 0; j < height; j++) {
        const y = j / height;
        const v = y * 274 - shift;
        const row = Math.floor(v), fy = v - row;
        const a = (row & 255) * 256, b = ((row + 1) & 255) * 256;
        const north = clouds[a + (left & 255)] * (1 - fx) + clouds[a + right] * fx;
        const south = clouds[b + (left & 255)] * (1 - fx) + clouds[b + right] * fx;
        const noise = north + (south - north) * fy;
        const distance = edge - y + .019 * noise;
        const haze = smooth(.5 + distance * hazeScale);
        const bank = .53 + .47 * falloff((distance - .15) * 6);
        const top = rowShade[j];
        const glint = peak * falloff((y - seam) * 230);
        const sky = intensity * bank * (.9 + noise * .41) * (.54 + .46 * top);
        const shadow = rowBase[j];
        const value = shadow + haze * (sky + glint * 120) - 17 * (1 - top) * (blur + contact);
        const index = (j * width + i) * 4;
        data[index] = value;
        data[index + 1] = value;
        data[index + 2] = value + haze * 2;
        data[index + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  return { resize, paint };
}
