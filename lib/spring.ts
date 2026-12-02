export type SpringValue = { position: number; velocity: number };

/** Exact critically damped solution; retargets keep the current position and velocity. */
export function advanceSpring(position: number, velocity: number, target: number, dt: number, frequency = 17): SpringValue {
  if (dt <= 0) return { position, velocity };
  const offset = position - target;
  const impulse = velocity + frequency * offset;
  const decay = Math.exp(-frequency * dt);
  const next = target + (offset + impulse * dt) * decay;
  const speed = (velocity - frequency * impulse * dt) * decay;
  if (Math.abs(next - target) < 0.0001 && Math.abs(speed) < 0.001) return { position: target, velocity: 0 };
  return { position: next, velocity: speed };
}

/** Soft edges stay responsive without letting folded pages escape their geometry. */
export function resistPageEdge(position: number, lastPage: number, limit = 0.12): number {
  if (position < 0) return -limit * (1 - Math.exp(position / limit));
  if (position > lastPage) return lastPage + limit * (1 - Math.exp((lastPage - position) / limit));
  return position;
}

export function projectedPage(position: number, velocity: number, lastPage: number): number {
  const momentum = Math.max(-0.42, Math.min(0.42, velocity * 0.16));
  return Math.max(0, Math.min(lastPage, Math.round(position + momentum)));
}
