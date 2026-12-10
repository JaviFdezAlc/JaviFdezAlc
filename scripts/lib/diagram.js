// Diagrams in the portfolio's drawing language: faceted boxes, hairline
// arrows, mono labels. Everything is outlines, like the rest of the assets.
import { diamond, octagon } from './shapes.js';
import { fonts, measure, textPath } from './text.js';
import { label } from './common.js';

const r = (n) => Math.round(n * 100) / 100;

/** A filled arrow head with its tip at (x, y), pointing along `angle`. */
function head(x, y, angle, size, fill) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const bx = x - size * c;
  const by = y - size * s;
  const w = size * 0.45;
  return `<path d="M${r(x)} ${r(y)}L${r(bx - w * s)} ${r(by + w * c)}L${r(bx + w * s)} ${r(by - w * c)}Z" fill="${fill}"/>`;
}

/**
 * A straight arrow. `text` sits beside the line, on the side given by `side`
 * (`above` or `below` for a horizontal line, `left` or `right` for a vertical).
 */
export function arrow(t, { from, to, dashed = false, both = false, text, side = 'above', gap = 9, color }) {
  const stroke = color ?? t.muted;
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const size = 7;
  const x1 = both ? from[0] + (dx / len) * size * 0.8 : from[0];
  const y1 = both ? from[1] + (dy / len) * size * 0.8 : from[1];
  const x2 = to[0] - (dx / len) * size * 0.8;
  const y2 = to[1] - (dy / len) * size * 0.8;
  const out = [
    `<path d="M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}" stroke="${stroke}" stroke-width="1.5" fill="none"${dashed ? ' stroke-dasharray="5 4"' : ''}/>`,
    head(to[0], to[1], angle, size, stroke),
  ];
  if (both) out.push(head(from[0], from[1], angle + Math.PI, size, stroke));
  if (text) {
    const mx = (from[0] + to[0]) / 2;
    const my = (from[1] + to[1]) / 2;
    const horizontal = Math.abs(dx) >= Math.abs(dy);
    const o = { size: 11, fill: t.soft };
    if (horizontal) {
      out.push(textPath(fonts.mono, text, { ...o, x: mx, y: side === 'above' ? my - gap + 3 : my + gap + 8, anchor: 'middle' }));
    } else if (side === 'left') {
      out.push(textPath(fonts.mono, text, { ...o, x: mx - gap, y: my + 4, anchor: 'end' }));
    } else {
      out.push(textPath(fonts.mono, text, { ...o, x: mx + gap, y: my + 4 }));
    }
  }
  return out.join('');
}

/** A faceted box with a title and an optional second line. `primary` takes the accent. */
export function node(t, { x, y, w, h, title, sub, sub2, primary = false }) {
  const fill = primary ? t.accentDeep : t.panel;
  const edge = primary ? t.accentShadow : t.panelEdge;
  const ink = primary ? '#0a0a0a' : t.ink;
  const quiet = primary ? '#1b2e1f' : t.muted;
  const cy = y + h / 2;
  const out = [`<path d="${octagon(x + 0.5, y + 0.5, w - 1, h - 1, 10)}" fill="${fill}" stroke="${edge}"/>`];
  if (sub2) {
    out.push(textPath(fonts.monoBold, title, { x: x + w / 2, y: cy - 12, size: 13, fill: ink, anchor: 'middle' }));
    out.push(textPath(fonts.mono, sub, { x: x + w / 2, y: cy + 6, size: 11, fill: quiet, anchor: 'middle' }));
    out.push(textPath(fonts.mono, sub2, { x: x + w / 2, y: cy + 22, size: 10.5, fill: primary ? '#1b2e1f' : t.link, anchor: 'middle' }));
  } else if (sub) {
    out.push(textPath(fonts.monoBold, title, { x: x + w / 2, y: cy - 2, size: 13, fill: ink, anchor: 'middle' }));
    out.push(textPath(fonts.mono, sub, { x: x + w / 2, y: cy + 15, size: 11, fill: quiet, anchor: 'middle' }));
  } else {
    out.push(textPath(fonts.monoBold, title, { x: x + w / 2, y: cy + 5, size: 13, fill: ink, anchor: 'middle' }));
  }
  return out.join('');
}

/**
 * A sequence diagram. `participants` run left to right; `rows` are messages
 * (`{from, to, text, dashed}`) or notes (`{note, from, to}`) spanning columns.
 */
export function sequence(t, { width = 1000, participants, rows }) {
  const top = 12;
  const boxH = 46;
  const rowH = 46;
  const left = 110;
  const right = width - 110;
  const step = (right - left) / (participants.length - 1);
  const xs = participants.map((_, i) => left + i * step);
  const height = top + boxH + 22 + rows.length * rowH + 20;
  const out = [];

  // Lifelines first, so boxes and messages sit over them.
  xs.forEach((x) => {
    out.push(`<path d="M${r(x)} ${top + boxH}V${height - 8}" stroke="${t.muted}" stroke-opacity="0.7" stroke-width="1.5" stroke-dasharray="5 5"/>`);
  });
  participants.forEach((p, i) => {
    out.push(node(t, { x: xs[i] - 90, y: top, w: 180, h: boxH, title: p.title, sub: p.sub, primary: p.primary }));
  });

  rows.forEach((row, i) => {
    const y = top + boxH + 22 + i * rowH + rowH / 2;
    if (row.note) {
      const a = xs[row.from] - 70;
      const b = xs[row.to] + 70;
      out.push(`<path d="${octagon(a + 0.5, y - 15 + 0.5, b - a - 1, 29, 7)}" fill="${t.well}" stroke="${t.wellEdge}"/>`);
      out.push(`<path d="${diamond(a + 14, y, 3.4)}" fill="${t.link}"/>`);
      out.push(textPath(fonts.mono, row.note, { x: a + 26, y: y + 4, size: 11, fill: t.soft }));
      return;
    }
    // A dot where the message meets each lifeline, so it reads as attached to it.
    for (const x of [xs[row.from]]) out.push(`<circle cx="${r(x)}" cy="${r(y)}" r="3.2" fill="${t.ink}"/>`);
    out.push(arrow(t, { from: [xs[row.from], y], to: [xs[row.to], y], dashed: row.dashed, text: row.text, color: row.dashed ? t.muted : t.ink }));
  });
  return { width, height, body: out.join('') };
}

/** An arrow through several points (an elbow), with the head on the last segment. */
export function route(t, { points, dashed = false, color, text, textAt }) {
  const stroke = color ?? t.muted;
  const size = 7;
  const n = points.length;
  const [px, py] = points[n - 2];
  const [qx, qy] = points[n - 1];
  const angle = Math.atan2(qy - py, qx - px);
  const trimmed = points.slice(0, n - 1).concat([[qx - Math.cos(angle) * size * 0.8, qy - Math.sin(angle) * size * 0.8]]);
  const d = trimmed.map(([x, y], i) => `${i ? 'L' : 'M'}${r(x)} ${r(y)}`).join('');
  const out = [
    `<path d="${d}" stroke="${stroke}" stroke-width="1.5" fill="none" stroke-linejoin="round"${dashed ? ' stroke-dasharray="5 4"' : ''}/>`,
    head(qx, qy, angle, size, stroke),
  ];
  if (text) out.push(textPath(fonts.mono, text, { size: 11, fill: t.soft, anchor: 'middle', ...textAt }));
  return out.join('');
}

/** A faceted container with a small caps label, for grouping nodes. */
export function group(t, { x, y, w, h, title }) {
  return [
    `<path d="${octagon(x + 0.5, y + 0.5, w - 1, h - 1, 14)}" fill="${t.sunken}" stroke="${t.wellEdge}"/>`,
    textPath(fonts.mono, title.toUpperCase(), { x: x + w / 2, y: y + 24, size: 11, tracking: 0.12, fill: t.muted, anchor: 'middle' }),
  ].join('');
}
