// A cover and its detail crop are separate files. Either can stand in for
// the other on a failed request, without holding up the rest of the site.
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
  await Promise.allSettled([
    ...Array.from(images, prepareCover),
    document.fonts.load('400 14px "Fragment Mono"'),
    document.fonts.load('300 48px "Archivo Variable"'),
  ]);
  await document.fonts.ready;
}
