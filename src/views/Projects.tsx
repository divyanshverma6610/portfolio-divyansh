import { CaseStudyFlipStack } from '../components/CaseStudyFlipStack';
import { PROJECTS } from '../projects';

export default function Projects() {
  return <main><CaseStudyFlipStack projects={PROJECTS} /></main>;
}
