// Showcase repositories: public READMEs and diagrams for projects whose code is
// private. Each one is written to a sibling folder (~/dev/<id>-showcase) that is
// its own git repository; nothing here ever reads or copies private source.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

import { badge, dataUri, label, svg } from './lib/common.js';
import { chamferLeft, octagon } from './lib/shapes.js';
import { fonts, measure, textPath, wrap } from './lib/text.js';
import { themes } from './lib/tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** The showcase's hero: title and pitch on the left, the cover on the right. */
async function hero(t, { project, tagline }) {
  const W = 1000;
  const H = 300;
  const cut = 24;
  const cover = await dataUri(join(root, 'src-assets/projects', project.slug, 'cover.webp'), { width: 1100, quality: 80 });
  const title = project.title.toUpperCase();
  const size = Math.min(96, 380 / measure(fonts.display, title, 1, 0.015));
  const x = 44;
  const lines = wrap(fonts.mono, tagline, 14, 370);
  const parts = [
    `<defs><clipPath id="hero-art"><path d="${chamferLeft(441, 1, 558, H - 2, cut - 1)}"/></clipPath><clipPath id="hero-frame"><path d="${octagon(0, 0, W, H, cut)}"/></clipPath></defs>`,
    `<path d="${octagon(0, 0, W, H, cut)}" fill="${t.page}"/>`,
    `<g clip-path="url(#hero-frame)"><g clip-path="url(#hero-art)"><image href="${cover}" x="441" y="1" width="558" height="${H - 2}" preserveAspectRatio="xMidYMin slice"/></g></g>`,
    `<path d="M441 ${H - 1}L${441 + cut} ${H - 1}M441 ${cut + 1}V${H - cut - 1}" stroke="none"/>`,
    label(t, project.category, { x, y: 62 }),
    badge(t, { ...project.status, x, y: 78 }),
    textPath(fonts.display, title, { x, y: 190, size, fill: t.ink, tracking: 0.015 }),
    ...lines.map((line, i) => textPath(fonts.mono, line, { x, y: 226 + i * 20, size: 14, fill: t.soft })),
    `<path d="M${441 + cut} 0.5L441.5 ${cut}V${H - cut}L${441 + cut} ${H - 0.5}" fill="none" stroke="${t.hairline}"/>`,
    `<path d="${octagon(0.5, 0.5, W - 1, H - 1, cut)}" fill="none" stroke="${t.hairline}"/>`,
  ];
  return svg(W, H, parts.join('\n'), `${project.title} — ${tagline}`);
}

/** The 1280x640 social preview (Settings > Social preview): the hero, scaled up and full-bleed. */
async function social(t, { project, tagline }) {
  const W = 1280;
  const H = 640;
  const cut = 48;
  const artX = 700;
  // librsvg (behind sharp) cannot decode an embedded WebP, so this one image travels as JPEG.
  const jpeg = await sharp(join(root, 'src-assets/projects', project.slug, 'cover.webp')).resize({ width: 1400, withoutEnlargement: true }).flatten({ background: t.page }).jpeg({ quality: 88 }).toBuffer();
  const cover = `data:image/jpeg;base64,${jpeg.toString('base64')}`;
  const title = project.title.toUpperCase();
  const size = Math.min(150, 560 / measure(fonts.display, title, 1, 0.015));
  const x = 80;
  const lines = wrap(fonts.mono, tagline, 20, 540);
  const parts = [
    `<defs><clipPath id="soc-art"><path d="${chamferLeft(artX, 0, W - artX, H, cut)}"/></clipPath></defs>`,
    `<rect width="${W}" height="${H}" fill="${t.page}"/>`,
    `<g clip-path="url(#soc-art)"><image xlink:href="${cover}" x="${artX}" y="0" width="${W - artX}" height="${H}" preserveAspectRatio="xMidYMin slice"/></g>`,
    label(t, project.category, { x, y: 150 }),
    textPath(fonts.display, title, { x, y: 150 + 36 + size * 0.82, size, fill: t.ink, tracking: 0.015 }),
    ...lines.map((line, i) => textPath(fonts.mono, line, { x, y: 150 + 36 + size * 0.82 + 56 + i * 30, size: 20, fill: t.soft })),
    `<path d="M${x} ${H - 70}H${x + 120}" stroke="${t.accents?.[0] ?? t.link}" stroke-width="4"/>`,
    textPath(fonts.mono, 'SHOWCASE · CODE IS PRIVATE', { x, y: H - 40, size: 14, fill: t.muted, tracking: 0.12 }),
  ];
  return svg(W, H, parts.join('\n'), `${project.title} showcase`);
}

const picture = (name, alt, attrs = '') =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="docs/${name}-dark.svg"><img src="docs/${name}-light.svg" alt="${alt}"${attrs}></picture>`;

/**
 * Writes one showcase. `diagrams` are `{ name, alt, draw(t) -> { width, height, body } }`;
 * `readme(helpers)` returns the Markdown.
 */
export async function writeShowcase({ id, project, tagline, screens = [], diagrams = [], readme }) {
  const dir = join(root, '..', `${id}-showcase`);
  mkdirSync(join(dir, 'docs', 'screens'), { recursive: true });

  for (const t of Object.values(themes)) {
    writeFileSync(join(dir, 'docs', `hero-${t.name}.svg`), await hero(t, { project, tagline }));
    for (const d of diagrams) {
      const { width, height, body } = d.draw(t);
      writeFileSync(join(dir, 'docs', `${d.name}-${t.name}.svg`), svg(width, height, body, d.alt));
    }
  }

  await sharp(Buffer.from(await social(themes.dark, { project, tagline }))).png().toFile(join(dir, 'docs', 'social-preview.png'));

  for (const s of screens) {
    const file = join(root, 'src-assets/projects', project.slug, `${s.file}.webp`);
    await sharp(file).resize({ width: s.width ?? 380, withoutEnlargement: true }).webp({ quality: 82 }).toFile(join(dir, 'docs', 'screens', `${s.file}.webp`));
  }

  writeFileSync(join(dir, 'README.md'), readme({ picture, screens }));
  console.log(`${id}-showcase written to ${dir}`);
}
