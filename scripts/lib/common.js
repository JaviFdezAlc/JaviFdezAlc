// Helpers shared by the profile assets and the showcase repos.
import sharp from 'sharp';

import { octagon, diamond } from './shapes.js';
import { fonts, measure, textPath } from './text.js';

export const svg = (w, h, body, title) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">\n${body}\n</svg>\n`;

export async function dataUri(file, { width, fit = 'inside', quality = 80 }) {
  const buffer = await sharp(file).resize({ width, fit, withoutEnlargement: true }).webp({ quality }).toBuffer();
  return `data:image/webp;base64,${buffer.toString('base64')}`;
}

const TONES = {
  shipped: (t) => ({ fill: t.accent, edge: t.accentShadow, text: '#0a0a0a' }),
  progress: (t) => ({ fill: t.name === 'light' ? '#fff3dc' : '#2a1e08', edge: t.name === 'light' ? '#b26a00' : '#d89a3a', text: t.name === 'light' ? '#7a4a00' : '#f0c27a' }),
  archived: (t) => ({ fill: t.well, edge: t.wellEdge, text: t.muted }),
};

/** An octagon badge with a diamond, like the portfolio's `Badge`. */
export function badge(t, { label, tone, x, y, anchor = 'start' }) {
  const c = TONES[tone](t);
  const size = 11;
  const tracking = 0.08;
  const text = label.toUpperCase();
  const w = measure(fonts.monoBold, text, size, tracking) + 34;
  const left = anchor === 'end' ? x - w : x;
  const h = 22;
  return [
    `<path d="${octagon(left + 0.5, y + 0.5, w - 1, h - 1, 5)}" fill="${c.fill}" stroke="${c.edge}"/>`,
    `<path d="${diamond(left + 12, y + h / 2, 3.2)}" fill="${c.text}"/>`,
    textPath(fonts.monoBold, text, { x: left + 22, y: y + 15, size, fill: c.text, tracking }),
  ].join('');
}

export const label = (t, text, o) =>
  textPath(fonts.mono, text.toUpperCase(), { size: 11, tracking: 0.12, fill: t.muted, ...o });

