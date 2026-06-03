// ---------------------------------------------------------------------------
// Tiny force-directed graph simulation (no external dependency).
// Charge repulsion + link springs + gentle centering, with alpha cooling.
// ---------------------------------------------------------------------------

export interface SimNode {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Visual radius; also used for collision spacing. */
  r: number;
}

export interface SimLink {
  source: string;
  target: string;
  /** 0..1 — stronger links pull nodes closer. */
  strength: number;
}

export interface Simulation {
  nodes: SimNode[];
  /** Advance one step; returns the current alpha (settles toward 0). */
  tick: () => number;
  alpha: number;
}

export function createSimulation(
  nodes: SimNode[],
  links: SimLink[],
  width: number,
  height: number
): Simulation {
  const cx = width / 2;
  const cy = height / 2;
  const byId = new Map(nodes.map((n) => [n.id, n]));

  // Deterministic initial placement on a circle (stable across renders).
  nodes.forEach((n, i) => {
    const angle = (i / nodes.length) * Math.PI * 2;
    const radius = Math.min(width, height) * 0.32;
    n.x = cx + Math.cos(angle) * radius;
    n.y = cy + Math.sin(angle) * radius;
    n.vx = 0;
    n.vy = 0;
  });

  const sim: Simulation = {
    nodes,
    alpha: 1,
    tick() {
      const alpha = sim.alpha;

      // Charge: every pair repels (inverse-square, softened).
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let dist2 = dx * dx + dy * dy || 1;
          const minDist = a.r + b.r + 14;
          const repel = (4200 * alpha) / dist2;
          const dist = Math.sqrt(dist2);
          const ux = dx / dist;
          const uy = dy / dist;
          a.vx -= ux * repel;
          a.vy -= uy * repel;
          b.vx += ux * repel;
          b.vy += uy * repel;
          // Soft collision so nodes don't overlap.
          if (dist < minDist) {
            const push = (minDist - dist) * 0.5;
            a.vx -= ux * push;
            a.vy -= uy * push;
            b.vx += ux * push;
            b.vy += uy * push;
          }
        }
      }

      // Link springs toward an ideal distance (closer when more correlated).
      for (const l of links) {
        const a = byId.get(l.source);
        const b = byId.get(l.target);
        if (!a || !b) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const ideal = 150 - l.strength * 70;
        const k = (dist - ideal) * 0.05 * l.strength * alpha;
        const ux = dx / dist;
        const uy = dy / dist;
        a.vx += ux * k;
        a.vy += uy * k;
        b.vx -= ux * k;
        b.vy -= uy * k;
      }

      // Centering + integration with damping; clamp to bounds.
      for (const n of nodes) {
        n.vx += (cx - n.x) * 0.012 * alpha;
        n.vy += (cy - n.y) * 0.012 * alpha;
        n.vx *= 0.82;
        n.vy *= 0.82;
        n.x += n.vx;
        n.y += n.vy;
        n.x = Math.max(n.r + 4, Math.min(width - n.r - 4, n.x));
        n.y = Math.max(n.r + 4, Math.min(height - n.r - 4, n.y));
      }

      sim.alpha = Math.max(0, alpha * 0.97);
      return sim.alpha;
    },
  };

  return sim;
}
