import { socialProfiles } from './pages';
import { PROJECTS } from './projects';

type GuideLink = { label: string; href: string };

export type GuideReply = {
  text: string;
  links?: readonly GuideLink[];
  showProjects?: boolean;
};

export const greeting = 'Hey, I’m Dev! Want a tour of the projects?';
export const mainChoices = ['About me', 'Explore projects', 'Contact'];
export const projectChoices = PROJECTS.map(project => project.title);

// Add phrases here for the questions visitors ask. The longest whole phrase wins.
const faq: { phrases: string[]; reply: GuideReply }[] = [
  {
    phrases: ['about me', 'about you', 'about divyansh', 'who is divyansh', 'introduce divyansh',
      'yourself', 'what do you do', 'what does he do', 'where are you from', 'where is he from',
      'background', 'university', 'college', 'study', 'studying', 'education',
      'based', 'location', 'live', 'mathura'],
    reply: { text: 'Divyansh Verma is a web developer studying at GLA University in Mathura, Uttar Pradesh. He builds web apps and experiments with AI.' },
  },
  {
    phrases: ['explore projects', 'tour', 'projects', 'portfolio', 'your work', 'his work',
      'what have you built', 'what did you build', 'what has he built', 'show me around'],
    reply: { text: 'Which project would you like to explore?', showProjects: true },
  },
  {
    phrases: ['contact', 'get in touch', 'reach out', 'reach him', 'reach you', 'talk to him', 'email',
      'linkedin', 'github', 'hire', 'hiring', 'available', 'availability', 'opportunities', 'collaborate', 'collaboration'],
    reply: { text: 'Divyansh is open to projects and collaborations. Reach him on LinkedIn or find his work on GitHub.', links: socialProfiles },
  },
  {
    phrases: ['skills', 'tech stack', 'technologies', 'tools', 'framework', 'frameworks', 'languages',
      'web development', 'web developer', 'react', 'typescript', 'vite', 'tailwind', 'tailwind css', 'ai'],
    reply: { text: 'Divyansh builds web apps and experiments with AI. This portfolio uses React, TypeScript, Vite, and Tailwind CSS.' },
  },
  {
    phrases: ['who are you', 'who is dev', 'your name', 'what can you do', 'help'],
    reply: { text: 'I’m Dev, Divyansh’s portfolio guide. I can introduce him, walk you through a project, or help you get in touch.' },
  },
  { phrases: ['hi', 'hey', 'hello'], reply: { text: greeting } },
];

const projectAliases: Record<string, string[]> = {
  'Infinite Tile Gallery': ['tile gallery', 'infinite tile', 'pixel tile', 'pixel art'],
  OpenTodoBoard: ['open todo board', 'open to do board', 'open todo', 'todo board', 'task board'],
  Portraitify: ['profile editor', 'photo editor', 'halftone', 'ascii art', 'spiral drawings'],
};

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function answerQuestion(question: string): GuideReply {
  const query = ' ' + normalize(question) + ' ';
  const matches = (phrase: string) => query.includes(' ' + normalize(phrase) + ' ');
  const project = PROJECTS.find(item =>
    [item.title, item.title.replace(/\s/g, ''), ...(projectAliases[item.title] ?? [])].some(matches),
  );
  if (project) {
    return {
      text: project.title + ' — ' + project.description,
      links: project.link ? [{ label: project.action, href: project.link }] : undefined,
    };
  }
  let best: GuideReply | undefined;
  let bestLength = 0;
  for (const { phrases, reply } of faq) {
    for (const phrase of phrases) {
      if (phrase.length > bestLength && matches(phrase)) {
        best = reply;
        bestLength = phrase.length;
      }
    }
  }
  return best ?? { text: 'That one’s outside my little guide. Want to explore a project?', showProjects: true };
}
