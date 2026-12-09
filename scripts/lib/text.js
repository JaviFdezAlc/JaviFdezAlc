// Text becomes outlines. GitHub shows a README's SVG as an <img>, which cannot
// load web fonts, so every glyph is drawn as a path from the same woff2 files
// the portfolio ships. The result looks identical on any device.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import opentype from 'opentype.js';
import wawoff2 from 'wawoff2';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'fonts');

async function load(file) {
  const ttf = await wawoff2.decompress(readFileSync(join(dir, file)));
  const bytes = ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength);
  return opentype.parse(bytes);
}

export const fonts = {
  display: await load('anton-v27-400-normal-latin.woff2'),
  mono: await load('ibm-plex-mono-v20-400-normal-latin.woff2'),
  monoBold: await load('ibm-plex-mono-v20-600-normal-latin.woff2'),
};

const r = (n) => Math.round(n * 100) / 100;

/**
 * Outline commands to path data, by hand. opentype.js's own `toPathData` can
 * emit NaN for some runs at some offsets, and a browser stops drawing a path at
 * the first one, so a word loses its tail ("V1.0 L"). The commands themselves
 * are sound, so this writes them out and refuses anything non-finite.
 */
function serialize(commands) {
  const n = (v) => {
    if (!Number.isFinite(v)) throw new Error('Non-finite coordinate in a glyph outline');
    return Math.round(v * 10) / 10;
  };
  return commands
    .map((c) => {
      switch (c.type) {
        case 'M': case 'L': return `${c.type}${n(c.x)} ${n(c.y)}`;
        case 'Q': return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
        case 'C': return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
        default: return 'Z';
      }
    })
    .join('');
}

/** Width of `text` set in `font` at `size`, with `tracking` in em. */
export function measure(font, text, size, tracking = 0) {
  return font.getAdvanceWidth(text, size, { letterSpacing: tracking, kerning: true });
}

/**
 * A `<path>` for `text`. `anchor` is where `x` falls on the run: the start, the
 * middle or the end. The baseline sits at `y`.
 */
export function textPath(font, text, { x, y, size, fill, tracking = 0, anchor = 'start', opacity }) {
  const width = measure(font, text, size, tracking);
  const left = anchor === 'end' ? x - width : anchor === 'middle' ? x - width / 2 : x;
  const path = font.getPath(text, r(left), r(y), size, { letterSpacing: tracking, kerning: true });
  const d = serialize(path.commands);
  const o = opacity === undefined ? '' : ` opacity="${opacity}"`;
  return `<path d="${d}" fill="${fill}"${o}/>`;
}

/** Greedy word wrap by measured width. */
export function wrap(font, text, size, maxWidth, tracking = 0) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(font, next, size, tracking) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}
