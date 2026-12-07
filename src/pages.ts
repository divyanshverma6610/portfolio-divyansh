export const sections = [
  { id: 'projects', label: 'Projects', description: 'Explore Infinite Tile Gallery, OpenTodoBoard, and Portraitify, three web projects by Divyansh Verma.' },
  { id: 'contact', label: 'Contact', description: 'Connect with Divyansh Verma for projects and collaborations on LinkedIn and GitHub.' },
] as const;

export type Page = 'home' | typeof sections[number]['id'];

export function pageForPath(path: string): Page {
  const sectionPath = path.replace(/\/index\.html$/, '').replace(/\/$/, '');
  return sections.find(section => '/' + section.id === sectionPath)?.id ?? 'home';
}

export const socialProfiles = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/divyanshverma6610/', handle: 'divyanshverma6610' },
  { label: 'GitHub', href: 'https://github.com/divyanshverma6610', handle: 'divyanshverma6610' },
] as const;
