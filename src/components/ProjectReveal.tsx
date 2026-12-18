import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ArrowUpRight, ArrowRight } from 'lucide-react';
import { CudaChart } from '@/components/CudaChart';
import { ArchDiagram } from '@/components/ArchDiagram';
import { OrbitButton, RollLink } from '@/components/OrbitButton';
import { PROJECTS, type Project } from '@/data/projects';

interface Props {
  project: Project;
  /** where the light comes from, in viewport pixels (usually the star that was tapped) */
  origin: { x: number; y: number };
  onClose: () => void;
  onNext: (p: Project) => void;
}

const OPEN_MS = 900, CLOSE_MS = 650;

/** A project opening out of its star: a ring of light grows from the star until it fills the screen. */
export const ProjectReveal = ({ project, origin, onClose, onNext }: Props) => {
  const [closing, setClosing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const close = () => { if (closing) return; setClosing(true); setTimeout(onClose, CLOSE_MS); };

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  });

  // the page underneath can't be reached while a project is open; closing hands focus back to whatever opened it
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const page = document.getElementById('root');
    if (page) page.inert = true;
    return () => {
      if (page) page.inert = false;
      if (opener?.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
    };
  }, []);

  // on open, and when switching to the next project: start at the top, with the keyboard inside the project
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    scrollRef.current?.focus({ preventScroll: true });
  }, [project.slug]);

  const idx = PROJECTS.findIndex(p => p.slug === project.slug);
  const next = PROJECTS[(idx + 1) % PROJECTS.length];
  const style = { '--ox': `${origin.x}px`, '--oy': `${origin.y}px`, '--open': `${OPEN_MS}ms`, '--close': `${CLOSE_MS}ms` } as React.CSSProperties;

  return createPortal(
    <div className={`reveal-root${closing ? ' closing' : ''}`} style={style}>
      <div className="reveal-flash" />
      <div className="reveal-sheet" ref={scrollRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={project.title}>
        <div className="reveal-bar">
          <button className="reveal-close" onClick={close} aria-label="Close project"><X size={18} /></button>
        </div>

        <article key={project.slug} className="reveal-body">
          {project.award && (
            <p className={`reveal-award r-in tier-${project.award.tier}`} style={{ '--d': '0ms' } as React.CSSProperties}>
              <span>{project.award.tag ?? 'Winner'}</span> {project.award.title}<small>{project.award.detail}</small>
            </p>
          )}
          <p className="reveal-kicker r-in" style={{ '--d': '0ms' } as React.CSSProperties}>{project.kicker}</p>
          <h1 className="reveal-title r-in" style={{ '--d': '60ms' } as React.CSSProperties}>{project.title}</h1>
          <p className="reveal-oneliner r-in" style={{ '--d': '120ms' } as React.CSSProperties}>{project.oneLiner}</p>

          <div className="reveal-metrics r-in" style={{ '--d': '200ms' } as React.CSSProperties}>
            {project.metrics.map(m => (
              <div key={m.label}>
                <div className="reveal-metric-val">{m.val}</div>
                <div className="reveal-metric-label">{m.label}</div>
              </div>
            ))}
          </div>

          <p className="reveal-text r-in" style={{ '--d': '260ms' } as React.CSSProperties}>{project.description}</p>
          <p className="reveal-highlight r-in" style={{ '--d': '300ms' } as React.CSSProperties}>{project.highlight}</p>

          <div className="r-in" style={{ '--d': '340ms' } as React.CSSProperties}>
            {project.media?.map(m => (
              <figure key={m.src} className="reveal-media">
                {m.video
                  ? <video src={m.src} poster={m.poster} aria-label={m.alt} muted loop playsInline controls preload="metadata"
                      autoPlay={!window.matchMedia('(prefers-reduced-motion: reduce)').matches} />
                  : <img src={m.src} alt={m.alt} loading="lazy" decoding="async" />}
                <figcaption>{m.caption}</figcaption>
              </figure>
            ))}
            {project.chart && (
              <figure className="reveal-media reveal-chart">
                <CudaChart />
                <figcaption>
                  HBM traffic per forward pass, measured on an NVIDIA T4. Standard attention writes the full N×N score matrix to memory; my kernel never does, so its traffic grows with N instead of N². It is still slower on the clock at these sizes, because the inner loops aren’t tiled yet. That is the next step.
                </figcaption>
              </figure>
            )}
            {project.diagram && <ArchDiagram spec={project.diagram} />}
          </div>

          <p className="reveal-stack r-in" style={{ '--d': '380ms' } as React.CSSProperties}>
            <span>Built with</span> {project.stack.join(', ')}
          </p>

          <div className="reveal-links r-in" style={{ '--d': '420ms' } as React.CSSProperties}>
            {project.live && <OrbitButton href={project.live} external>{project.liveLabel ?? 'Live'}</OrbitButton>}
            {project.github && (project.live
              ? <RollLink href={project.github} external icon={<ArrowUpRight size={14} />}>GitHub</RollLink>
              : <OrbitButton href={project.github} external>View on GitHub</OrbitButton>)}
          </div>

          <button className="reveal-next" onClick={() => onNext(next)}>
            <span>Next</span>
            <span className="reveal-next-title">{next.title} <ArrowRight size={18} /></span>
          </button>
        </article>
      </div>
    </div>,
    document.body,
  );
};
