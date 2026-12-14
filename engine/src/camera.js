import { smoother } from './layer.js';

export class CamPath {
  constructor(keys) {
    this.keys = keys;
  }

  sample(t) {
    if (t <= this.keys[0].t) return this.keys[0];
    if (t >= this.keys[this.keys.length - 1].t) return this.keys[this.keys.length - 1];
    for (let i = 0; i < this.keys.length - 1; i++) {
      const a = this.keys[i], b = this.keys[i + 1];
      if (t >= a.t && t <= b.t) {
        const k = smoother((t - a.t) / (b.t - a.t));
        return {
          pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k),
          look: a.look.map((v, i) => v + (b.look[i] - v) * k),
          fov: a.fov + (b.fov - a.fov) * k,
          roll: a.roll + (b.roll - a.roll) * k,
        };
      }
    }
    return this.keys[this.keys.length - 1];
  }
}

export function camLerp(a, b, k) {
  return {
    pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k),
    look: a.look.map((v, i) => v + (b.look[i] - v) * k),
    fov: a.fov + (b.fov - a.fov) * k,
    roll: a.roll + (b.roll - a.roll) * k,
  };
}