export const home = {
  id: 'home',
  title: 'Divyansh Verma | Web Developer Portfolio',
  description: 'Divyansh Verma is a web developer studying at GLA University in Mathura. Explore his projects, including Infinite Tile Gallery, OpenTodoBoard, and Portraitify.',
} as const;

export const sections = [
  {
    id: 'projects',
    label: 'Projects',
    title: 'Web Projects by Divyansh Verma',
    description: 'Explore Divyansh Verma’s projects. Draw pixel art with Infinite Tile Gallery, organize tasks with OpenTodoBoard, or create a halftone portrait with Portraitify.',
  },
  {
    id: 'contact',
    label: 'Contact',
    title: 'Contact Divyansh Verma | Web Developer in Mathura',
    description: 'Connect with Divyansh Verma on LinkedIn or GitHub about web development projects and collaborations. Divyansh is based in Mathura, Uttar Pradesh.',
  },
] as const;

export const portfolioPages = [home, ...sections] as const;
export type Page = typeof portfolioPages[number]['id'];

export function pageForPath(path: string): Page {
  const sectionPath = path.replace(/\/index\.html$/, '').replace(/\/$/, '');
  return sections.find(section => '/' + section.id === sectionPath)?.id ?? 'home';
}

export const socialProfiles = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/divyanshverma6610/', handle: 'divyanshverma6610' },
  { label: 'GitHub', href: 'https://github.com/divyanshverma6610', handle: 'divyanshverma6610' },
] as const;
