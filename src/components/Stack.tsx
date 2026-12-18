import { Fragment, type CSSProperties } from 'react';
import type { Phase } from '@/components/scene';
import type { Project } from '@/data/site';

const at = (vars: Record<string, number>) => vars as CSSProperties;
const corners = [[0, 0], [1, 0], [1, 1], [0, 1]] as const;

/* The same stack drawn with CSS 3D, for browsers that will not start WebGL. Decorative, like the canvas. */
export function Stack({ project, layer, phase, turn }: { project: Project; layer: string | null; phase: Phase; turn: number }) {
  return (
    <div className="stack" style={at({ '--turn': turn })} aria-hidden="true">
      {project.layers.map((l, k) => {
        const hit = l.id === layer ? phase : 'idle';
        return (
          <Fragment key={l.id}>
            <div className={k ? 'slab' : 'slab slab--top'} data-hit={hit} style={at({ '--k': k })}>
              {k
                ? <p><b>{l.name}</b> {l.role}</p>
                : project.shot
                  ? <img src={project.shot.src} alt="" width={1256} height={785} />
                  : project.face?.map((t, i) => (i ? <code key={t}>{t}</code> : <b key={t}>{t}</b>))}
            </div>
            {l.fault && <div className="slab slab--spare" data-hit={hit} style={at({ '--k': k })}><p><b>{l.fault.spare}</b></p></div>}
          </Fragment>
        );
      })}
      {corners.map(([x, y], i) => <i key={i} className="post" style={at({ '--x': x, '--y': y, '--i': i })}><i /></i>)}
    </div>
  );
}
