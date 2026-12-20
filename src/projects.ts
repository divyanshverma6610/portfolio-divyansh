import data from './project-data.json';
import { validProjects } from './projectValidation';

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

if (!validProjects(data.projects)) throw new Error('Invalid project metadata in project-data.json.');

export const PROJECTS: Project[] = data.projects;
export const projectsUpdated = data.updated;
