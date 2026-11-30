/**
 * Plate for "Quantum gravitational backreaction at two loops, weighed again".
 *
 * A precision balance made of particles. The left pan carries the contributions that slow the
 * expansion, the right pan those that oppose it; the beam tilt is proportional to their difference h.
 * Focus 0 (this work): the block for the cubic graviton loop (2a) is taller (2501/27 ≈ 92.6) and
 * coloured warm; the beam tips clearly (h = 13) and the pointer swings off centre.
 * Focus 1 ("Show the published balance"): the (2a) block shrinks to the published 4309/54 ≈ 79.8 and
 * turns cold; the two pans almost cancel and the beam sits nearly level (h = 1/6).
 * The other blocks, (2b) ≈ 61.1 and (2c) ≈ 19.1 on the right and the sliver (2d) ≈ 0.6 on the left,
 * never move. Heights are to scale with each other; the tilt is schematic. Faint dust drifts behind.
 */
import { SLOT, type ShapeDef } from '../types';

const PX = 0, PY = 0.52;              // pivot
const ARM = 1.12;                      // half beam
const DROP = 0.46;                     // string length below the beam end
const PAN = 0.3;                       // half pan width
const BLOCK = 0.21;                    // half block width
const K = 0.0038;                      // block height per unit of h
const H2A_NEW = 2501 / 27, H2A_TW = 4309 / 54, H2B = 1649 / 27, H2C = 172 / 9, H2D = 5 / 9;
const TILT_NEW = 0.15, TILT_TW = 0.0019;
const BASE_Y = -0.92;

const DUST = 0, POST = 1, BEAM = 2, STRING = 3, PANS = 4, B2A = 5, B2D = 6, B2B = 7, B2C = 8, NEEDLE = 9, SCALE = 10;
const SHARE: ReadonlyArray<readonly [number, number]> = [
  [DUST, 0.1], [POST, 0.08], [BEAM, 0.1], [STRING, 0.07], [PANS, 0.07], [B2A, 0.26], [B2D, 0.02],
  [B2B, 0.18], [B2C, 0.07], [NEEDLE, 0.03], [SCALE, 0.02],
];

const ease = (x: number) => x * x * (3 - 2 * x);

export const backreaction: ShapeDef = {
  id: 'backreaction',
  restTime: 2,
  create(count, random) {
    const role = new Uint8Array(count);
    const a = new Float32Array(count), b = new Float32Array(count), c = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = random();
      let acc = 0, k = SHARE.length - 1;
      for (let s = 0; s < SHARE.length; s++) { acc += SHARE[s]![1]; if (r < acc) { k = s; break; } }
      role[i] = SHARE[k]![0];
      a[i] = random(); b[i] = random(); c[i] = random();
    }
    return (i, t, focus, out) => {
      const f = ease(Math.min(1, Math.max(0, focus)));
      const h2a = H2A_NEW + (H2A_TW - H2A_NEW) * f;
      const sway = 0.006 * Math.sin(t * 0.9) * (1 - 0.7 * f);
      const th = TILT_NEW + (TILT_TW - TILT_NEW) * f + sway;
      const cos = Math.cos(th), sin = Math.sin(th);
      // beam ends: the left (slowing) side goes down when h > 0
      const lx = PX - ARM * cos, ly = PY - ARM * sin, rx = PX + ARM * cos, ry = PY + ARM * sin;
      const lpan = ly - DROP, rpan = ry - DROP;
      const r = role[i]!, u = a[i]!, v = b[i]!, w = c[i]!;
      out.z = (w - 0.5) * 0.12; out.size = 1.1; out.alpha = 0.9; out.color = SLOT.ink;
      switch (r) {
        case DUST: {
          const ang = u * Math.PI * 2 + t * 0.01 * (v - 0.5);
          const rad = 0.4 + 1.3 * Math.sqrt(w);
          out.x = Math.cos(ang) * rad * 1.2; out.y = Math.sin(ang) * rad * 0.7; out.z = (v - 0.5) * 1.1;
          out.size = 0.6 + 0.6 * v; out.color = SLOT.dim; out.alpha = 0.45 + 0.25 * Math.sin(t * 0.7 + u * 30);
          return;
        }
        case POST: {
          if (u < 0.62) { out.x = PX + (v - 0.5) * 0.012; out.y = BASE_Y + (PY - BASE_Y) * (u / 0.62); }
          else { out.x = PX + (v - 0.5) * 0.9; out.y = BASE_Y + (w - 0.5) * 0.012; }
          out.color = SLOT.dim; out.size = 1.2; out.alpha = 0.85;
          return;
        }
        case BEAM: {
          const s = u * 2 - 1;
          out.x = PX + s * ARM * cos; out.y = PY + s * ARM * sin + (v - 0.5) * 0.012;
          out.color = SLOT.pale; out.size = 1.4; out.alpha = 1;
          return;
        }
        case STRING: {
          const left = u < 0.5, side = v < 0.5 ? -1 : 1, s = w;
          const ex = left ? lx : rx, ey = left ? ly : ry, py = left ? lpan : rpan;
          out.x = ex + side * PAN * s; out.y = ey + (py - ey) * s;
          out.color = SLOT.dim; out.size = 0.9; out.alpha = 0.7;
          return;
        }
        case PANS: {
          const left = u < 0.5;
          out.x = (left ? lx : rx) + (v * 2 - 1) * PAN; out.y = (left ? lpan : rpan) + (w - 0.5) * 0.01;
          out.color = SLOT.pale; out.size = 1.3; out.alpha = 1;
          return;
        }
        case B2A: case B2D: case B2B: case B2C: {
          let cx: number, y0: number, hgt: number;
          if (r === B2A) { cx = lx; y0 = lpan + 0.012; hgt = h2a * K; }
          else if (r === B2D) { cx = lx; y0 = lpan + 0.024 + h2a * K; hgt = Math.max(0.012, H2D * K); }
          else if (r === B2B) { cx = rx; y0 = rpan + 0.012; hgt = H2B * K; }
          else { cx = rx; y0 = rpan + 0.024 + H2B * K; hgt = H2C * K; }
          out.x = cx + (u * 2 - 1) * BLOCK; out.y = y0 + v * hgt; out.z = (w - 0.5) * 0.18;
          out.size = 1.25;
          out.color = r === B2A ? (f < 0.5 ? SLOT.hot : SLOT.cold) : r === B2D ? SLOT.pale : SLOT.ink;
          out.alpha = r === B2A ? 0.95 : 0.7;
          return;
        }
        case NEEDLE: {
          const len = 0.34 * u;
          out.x = PX + Math.sin(th) * len * 3.2; out.y = PY - Math.cos(th) * len;
          out.color = SLOT.gold; out.size = 1.3; out.alpha = 1;
          return;
        }
        default: {
          // reading arc under the pivot: ticks at fixed angles
          const k = Math.floor(u * 9) - 4, ang = k * 0.05;
          const rr = 0.34 + v * 0.05;
          out.x = PX + Math.sin(ang) * rr * 3.2; out.y = PY - Math.cos(ang) * rr;
          out.color = k === 0 ? SLOT.pale : SLOT.dim; out.size = 1; out.alpha = 0.8;
        }
      }
    };
  },
};
