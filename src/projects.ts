import data from './project-data.json';

export interface Project {
  title: string;
  description: string;
  link: string;
  action: string;
  cover: string;
  imageAlt: string;
  src: string;
  aspect: number;
  category?: string;
  fallback?: string;
  original?: string;
}

export const PROJECTS: Project[] = data.projects;
export const projectsUpdated = data.updated;
