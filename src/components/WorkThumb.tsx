import type { Project } from '@/data/projects';

/** The picture for a project in the Work list: a real screenshot or photo. */
export const hasThumb = (p: Project) => !!p.thumb;

export const WorkThumb = ({ project }: { project: Project }) => {
  if (!project.thumb) return null;
  return <img src={project.thumb.src} alt={project.thumb.alt} loading="lazy" decoding="async"
    style={project.thumb.position ? { objectPosition: project.thumb.position } : undefined} />;
};
