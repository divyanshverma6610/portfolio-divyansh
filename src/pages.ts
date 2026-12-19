import { PROJECTS } from './projects';

const names = PROJECTS.slice(0, 4).map(project => project.title);
const examples = names.length < 3 ? names.join(' and ') : names.slice(0, -1).join(', ') + ', and ' + names[names.length - 1];

export const home = {
  id: 'home',
  title: 'Divyansh Verma | Web Developer Portfolio',
  description: 'Divyansh Verma is a web developer based in India.' +
    (examples ? ` Explore his projects, including ${examples}.` : ''),
} as const;

export const sections = [
  {
    id: 'projects',
    label: 'Projects',
    title: 'Web Projects by Divyansh Verma',
    description: 'Explore web projects by Divyansh Verma.' + (examples ? ` Try ${examples}.` : ''),
  },
  {
    id: 'contact',
    label: 'Contact',
    title: 'Contact Divyansh Verma | Web Developer in India',
    description: 'Connect with Divyansh Verma on LinkedIn or GitHub about web development projects and collaborations. Divyansh is based in India.',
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
