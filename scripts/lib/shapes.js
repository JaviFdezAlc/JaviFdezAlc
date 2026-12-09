// The portfolio's faceted shapes: an octagon is a rectangle with its corners
// cut at 45 degrees. A border cannot follow a cut, so the outline is its own
// path, as on the site.

const r = (n) => Math.round(n * 100) / 100;

/** Octagon path in a w x h box at (x, y), with corner cut `c`. */
export function octagon(x, y, w, h, c) {
  return (
    `M${r(x + c)} ${r(y)}H${r(x + w - c)}L${r(x + w)} ${r(y + c)}V${r(y + h - c)}` +
    `L${r(x + w - c)} ${r(y + h)}H${r(x + c)}L${r(x)} ${r(y + h - c)}V${r(y + c)}Z`
  );
}

/** Octagon whose lower corners are square: for a screen set into a panel's top. */
export function chamferTop(x, y, w, h, c) {
  return `M${r(x + c)} ${r(y)}H${r(x + w - c)}L${r(x + w)} ${r(y + c)}V${r(y + h)}H${r(x)}V${r(y + c)}Z`;
}

/** Hexagon pointed at both ends: the portfolio's buttons. */
export function hexagon(x, y, w, h) {
  const c = h / 2;
  return `M${r(x + c)} ${r(y)}H${r(x + w - c)}L${r(x + w)} ${r(y + c)}L${r(x + w - c)} ${r(y + h)}H${r(x + c)}L${r(x)} ${r(y + c)}Z`;
}

/** A diamond centred on (cx, cy) with half-diagonal `s`. */
export function diamond(cx, cy, s) {
  return `M${r(cx)} ${r(cy - s)}L${r(cx + s)} ${r(cy)}L${r(cx)} ${r(cy + s)}L${r(cx - s)} ${r(cy)}Z`;
}

/** Octagon whose right corners are square: a screen set into a panel's left. */
export function chamferLeft(x, y, w, h, c) {
  return `M${r(x + c)} ${r(y)}H${r(x + w)}V${r(y + h)}H${r(x + c)}L${r(x)} ${r(y + h - c)}V${r(y + c)}Z`;
}
