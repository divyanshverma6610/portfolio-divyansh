import { PROJECTS } from './projects';

// Fall back to the original project screenshot if the cover fails to load.
async function prepareCover(image: HTMLImageElement) {
  const card = image.closest<HTMLElement>('.sleeve')!;
  try {
    await image.decode();
  } catch {
    image.src = card.dataset.fallback!;
    try {
      await image.decode();
    } catch {
      card.dataset.missingArt = '';
    }
  }
}

export async function preparePortfolio() {
  const images = document.querySelectorAll<HTMLImageElement>('#projects img');
  // A long list can extend past the twelve visible slots.
  const visible = new Set(Array.from(images, image => image.getAttribute('src')));
  const extra = PROJECTS.filter(project => !visible.has(project.cover)).map(({ cover }) => {
    const img = new Image();
    img.src = cover;
    return img.decode();
  });
  await Promise.allSettled([
    ...extra,
    ...Array.from(images, prepareCover),
    document.fonts.load('400 14px "Fragment Mono"'),
    document.fonts.load('300 48px "Archivo Variable"'),
  ]);
  await document.fonts.ready;
}
