import type { Project } from './projects';

export function projectURL(input: string) {
  try {
    const url = new URL(input.trim());
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch { /* Invalid or incomplete input */ }
  return '';
}

const imagePath = /^\/(?:showcase|projects)\/[\w-]+\.webp$/;
const coverPath = /^\/showcase\/[\w-]+\.webp$/;
const text = (value: unknown, limit: number) =>
  typeof value === 'string' && !!value.trim() && value.length <= limit;

// Keep the deployed wheel and the editor on the same project format.
export function validProjects(value: unknown): value is Project[] {
  return Array.isArray(value) && value.every(p =>
    p && text(p.title, 42) && text(p.description, 180) &&
    text(p.action, 32) && text(p.imageAlt, 140) &&
    text(p.link, 2048) && projectURL(p.link) &&
    typeof p.cover === 'string' && coverPath.test(p.cover) &&
    typeof p.src === 'string' && imagePath.test(p.src) &&
    [p.fallback, p.original].every(path => path === undefined ||
      (typeof path === 'string' && imagePath.test(path))) &&
    Number.isFinite(p.aspect) && p.aspect > 0
  );
}
