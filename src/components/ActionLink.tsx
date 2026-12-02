import { ArrowUpRight } from 'lucide-react';

export function ActionLink({ href, children, accent = false }: {
  href: string;
  children: string;
  accent?: boolean;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer"
      className={accent ? 'glass-button glass-button-accent' : 'glass-button'}>
      {children}
      <span className="glass-link-arrow" aria-hidden="true"><ArrowUpRight size={14} /></span>
    </a>
  );
}
