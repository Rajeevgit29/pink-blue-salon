/*
  The scissors-cut choreography as one pure function of scroll progress.
  Both the WebGL shears and the DOM paper/slit read from it every frame, so
  the cut in the paper always ends exactly where the blades are.

  Beats (fractions of the pinned intro's scroll distance):
    0.00 → 0.14  shears settle: straighten, shrink, slide to the left edge
    0.14 → 0.60  five snips travelling left → right; the slit grows as the
                 blades close, and holds while they reopen and step forward
    0.60 → 0.68  last snip, shears exit stage right
    (the page then cracks, splits and reveals the homepage — see Intro.js)
*/
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeInCubic = (t) => t * t * t;
const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

export const BEATS = { settle: 0.14, cutEnd: 0.6, exitEnd: 0.68 };

const SNIPS = 5;
const CLOSE = 0.42; // share of each snip spent closing the blades
const REST = { x: 0.5, y: 0.56, rotX: 0.2, rotY: -0.24, rotZ: 0.34, open: 0.085 };
const CUT = { x0: 0.12, x1: 0.88, y: 0.5, rotX: 0.14, rotY: 0, rotZ: 0, open: 0.3 };

// Model proportions: pivot→tip is ~0.6 of the shears' full length.
const BLADE_SHARE = 0.6;

/** Size of the shears while cutting, in screen widths, plus the blade reach. */
export function cutGeometry(aspect) {
  const lenNorm = aspect < 1 ? 0.62 : Math.min(0.34, 0.58 / aspect);
  return { lenNorm, reach: lenNorm * BLADE_SHARE * 0.92 };
}

export function choreography(p, aspect) {
  const { reach } = cutGeometry(aspect);
  const step = (CUT.x1 - CUT.x0) / SNIPS;
  const cutAfter = (k) => CUT.x0 + step * (k + 0.82) + reach;

  const e1 = easeInOutCubic(clamp01(p / BEATS.settle));
  const out = {
    x: lerp(REST.x, CUT.x0, e1),
    y: lerp(REST.y, CUT.y, e1),
    rotX: lerp(REST.rotX, CUT.rotX, e1),
    rotY: lerp(REST.rotY, CUT.rotY, e1),
    rotZ: lerp(REST.rotZ, CUT.rotZ, e1),
    open: lerp(REST.open, CUT.open, e1),
    mix: e1, // 0 = resting pose, 1 = cutting pose
    idle: 1 - e1, // weight of the idle float + mouse tilt
    scaleMul: 1,
    cutX: 0, // slit length, in screen widths
  };

  if (p > BEATS.settle) {
    const q = clamp01((p - BEATS.settle) / (BEATS.cutEnd - BEATS.settle));
    const f = Math.min(q * SNIPS, SNIPS - 1e-6);
    const i = Math.floor(f);
    const u = f - i;
    const closing = u < CLOSE ? easeInOutSine(u / CLOSE) : 1;
    const reopen = u < CLOSE ? 0 : easeInOutSine((u - CLOSE) / (1 - CLOSE));
    // the shears push forward while the blades bite, then glide while reopening
    const adv = u < CLOSE ? 0.82 * closing : 0.82 + 0.18 * ((u - CLOSE) / (1 - CLOSE));
    out.x = CUT.x0 + step * (i + adv);
    out.open = CUT.open * (u < CLOSE ? 1 - closing : reopen);
    if (u < CLOSE) {
      const tip = out.x + reach * closing;
      out.cutX = i === 0 ? tip * closing : Math.max(cutAfter(i - 1), tip);
    } else {
      out.cutX = cutAfter(i);
    }
    out.rotZ += Math.sin(u * Math.PI * 2) * 0.012; // a small wrist roll per snip
  }

  if (p > BEATS.cutEnd) {
    const k = clamp01((p - BEATS.cutEnd) / (BEATS.exitEnd - BEATS.cutEnd));
    const e3 = easeInCubic(k);
    out.x = lerp(CUT.x1, 1.45, e3);
    out.open = lerp(CUT.open, 0.02, easeOutCubic(k));
    out.rotZ = lerp(0, 0.2, e3);
    out.scaleMul = 1 + 0.1 * e3;
    out.cutX = Math.max(1.04, cutAfter(SNIPS - 1));
  }

  return out;
}
