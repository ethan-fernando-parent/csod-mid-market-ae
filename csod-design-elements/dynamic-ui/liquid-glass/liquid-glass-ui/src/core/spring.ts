/**
 * Damped harmonic spring (mass-spring-damper), integrated with fixed 1/240 s
 * semi-implicit Euler sub-steps so it behaves the same at any frame rate.
 * Pure, no DOM.
 *
 *   a = (-stiffness * (x - target) - damping * v) / mass
 */
export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass?: number;
  /** Settle when |x - target| and |v| are both below this. Default 0.001 (relative to the travel). */
  precision?: number;
}

const STEP = 1 / 240;

export class Spring {
  value: number;
  velocity = 0;
  target: number;
  config: SpringConfig;

  constructor(value: number, config: SpringConfig) {
    this.value = value;
    this.target = value;
    this.config = config;
  }

  /** Advance by dt seconds. Returns true when settled (and snaps to the target). */
  step(dt: number): boolean {
    const { stiffness: k, damping: c, mass: m = 1 } = this.config;
    let left = Math.min(dt, 0.1); // never integrate more than 100 ms after a stall
    while (left > 1e-9) {
      const h = Math.min(STEP, left);
      const a = (-k * (this.value - this.target) - c * this.velocity) / m;
      this.velocity += a * h;
      this.value += this.velocity * h;
      left -= h;
    }
    return this.settle();
  }

  private settle(): boolean {
    const p = this.config.precision ?? 0.001;
    const span = Math.max(1, Math.abs(this.target));
    if (Math.abs(this.value - this.target) < p * span && Math.abs(this.velocity) < p * span * 10) {
      this.value = this.target;
      this.velocity = 0;
      return true;
    }
    return false;
  }
}

/** Damping ratio zeta = c / (2 sqrt(k m)). Below 1 overshoots, 1 is critical, above 1 is sluggish. */
export function dampingRatio(cfg: SpringConfig): number {
  return cfg.damping / (2 * Math.sqrt(cfg.stiffness * (cfg.mass ?? 1)));
}

/**
 * Area-preserving squash and stretch from velocity: stretched along the motion, thinner across it.
 * Returns [scaleAlong, scaleAcross] with scaleAlong * scaleAcross = 1.
 *   stretch = 1 + elasticity * 0.6 * min(1, |v| / vRef)
 */
export function stretchFromVelocity(velocity: number, elasticity: number, vRef = 1400): [number, number] {
  const s = 1 + Math.max(0, elasticity) * 0.6 * Math.min(1, Math.abs(velocity) / vRef);
  return [s, 1 / s];
}
