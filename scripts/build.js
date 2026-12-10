// Generates every SVG under assets/ from the portfolio's tokens and the data in
// scripts/data.js. Nothing under assets/ is edited by hand.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { buttons, headings, projects, stackCategories } from './data.js';
import { logo } from './lib/logos.js';
import { chamferTop, diamond, hexagon, octagon } from './lib/shapes.js';
import { fonts, measure, textPath, wrap } from './lib/text.js';
import { badge, dataUri, label, svg } from './lib/common.js';
import { themes } from './lib/tokens.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'assets');
mkdirSync(out, { recursive: true });

// ---------------------------------------------------------------- banner ---

async function banner(t) {
  const W = 1000;
  const H = 380;
  const cut = 28;
  const portrait = await dataUri(join(root, 'src-assets/brand/new-jf-portrait.webp'), { width: 900, quality: 82 });
  const polygon = readFileSync(join(root, 'src-assets/brand/poligon-behind-jf.svg'), 'utf8').match(/<path d="([^"]+)"/)[1];

  // Portrait geometry: sized by height, anchored to the bottom rule.
  const pH = 360;
  const pW = (1400 / 1028) * pH;
  const pX = 818 - pW / 2;
  const pY = H - pH;
  const polyScale = 330 / 815;
  const polyX = 818 - (736 * polyScale) / 2 + 30;
  const polyY = 26;

  const parts = [];
  parts.push(`<defs>
<clipPath id="frame"><path d="${octagon(0, 0, W, H, cut)}"/></clipPath>
<linearGradient id="fade" gradientUnits="userSpaceOnUse" x1="0" y1="${pY}" x2="0" y2="${H}"><stop offset="0.55" stop-color="#fff"/><stop offset="0.97" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="portraitFade" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="0" y="0" width="${W}" height="${H}" fill="url(#fade)"/></mask>
</defs>`);
  parts.push(`<path d="${octagon(0, 0, W, H, cut)}" fill="${t.page}"/>`);
  parts.push(`<g clip-path="url(#frame)">`);
  // Polygon and figure are faded as one group. Fading the figure alone leaves
  // it translucent over an opaque green shape, and the green shows through the
  // neck and shirt; masked together they are composited first, then dissolved.
  parts.push(`<g mask="url(#portraitFade)">`);
  parts.push(`<g transform="translate(${polyX} ${polyY}) scale(${polyScale})"><path d="${polygon}" fill="${t.accentDeep}"/></g>`);
  parts.push(`<image href="${portrait}" x="${pX}" y="${pY}" width="${pW}" height="${pH}" preserveAspectRatio="xMidYMax meet"/>`);
  parts.push(`</g>`);
  parts.push(`</g>`);

  // Left column.
  const x = 56;
  parts.push(label(t, 'Software engineer · Java & Spring Boot', { x, y: 74 }));
  parts.push(badge(t, { label: 'Open to work', tone: 'shipped', x, y: 92 }));
  parts.push(textPath(fonts.display, 'JAVIER', { x, y: 198, size: 74, fill: t.ink, tracking: 0.015 }));
  parts.push(textPath(fonts.display, 'FERNÁNDEZ ALCÁZAR', { x, y: 282, size: 74, fill: t.ink, tracking: 0.015 }));

  // Foot: a hairline and three facts.
  parts.push(`<path d="M${x} 322H600" stroke="${t.soft_line}" stroke-width="1"/>`);
  parts.push(textPath(fonts.mono, '4th-year Computer Engineering · UCLM', { x, y: 348, size: 13, fill: t.soft }));

  // The frame, drawn last so it sits over the artwork's edge.
  parts.push(`<path d="${octagon(0.5, 0.5, W - 1, H - 1, cut)}" fill="none" stroke="${t.hairline}" stroke-width="1"/>`);

  return svg(W, H, parts.join('\n'), 'Javier Fernández Alcázar — Software engineer, Java and Spring Boot');
}

// ------------------------------------------------------------------ card ---

async function card(t, p) {
  const W = 480;
  const H = 412;
  const cut = 18;
  const screenH = 216;
  const cover = await dataUri(join(root, 'src-assets/projects', p.slug, 'cover.webp'), { width: 960, quality: 78 });
  const id = `c-${p.slug}`;
  const pad = 24;

  const parts = [];
  parts.push(`<defs><clipPath id="${id}"><path d="${chamferTop(1, 1, W - 2, screenH, cut - 1)}"/></clipPath></defs>`);
  parts.push(`<path d="${octagon(0, 0, W, H, cut)}" fill="${t.panel}"/>`);
  parts.push(`<g clip-path="url(#${id})"><image href="${cover}" x="1" y="1" width="${W - 2}" height="${screenH}" preserveAspectRatio="xMidYMin slice"/></g>`);
  parts.push(`<path d="M1 ${screenH + 1}H${W - 1}" stroke="${t.panelEdge}"/>`);

  // Head: number, category, year, status.
  const headY = screenH + 36;
  parts.push(textPath(fonts.monoBold, p.number, { x: pad, y: headY, size: 11, tracking: 0.08, fill: t.link }));
  parts.push(label(t, p.category, { x: pad + 28, y: headY }));
  parts.push(badge(t, { ...p.status, x: W - pad, y: headY - 15, anchor: 'end' }));

  // Title.
  parts.push(textPath(fonts.display, p.title.toUpperCase(), { x: pad, y: headY + 42, size: 36, fill: t.ink, tracking: 0.015 }));

  // Summary, two lines at most.
  const lines = wrap(fonts.mono, p.summary, 12.5, W - pad * 2);
  lines.slice(0, 2).forEach((line, i) => {
    const text = i === 1 && lines.length > 2 ? `${line.replace(/[ ,.;:]+$/, '')}…` : line;
    parts.push(textPath(fonts.mono, text, { x: pad, y: headY + 70 + i * 18, size: 12.5, fill: t.soft }));
  });

  // Stack tags.
  let tx = pad;
  const ty = H - pad - 22;
  for (const name of p.stack) {
    const tagW = measure(fonts.mono, name, 11) + 40;
    parts.push(`<path d="${octagon(tx + 0.5, ty + 0.5, tagW - 1, 21, 5)}" fill="${t.well}" stroke="${t.wellEdge}"/>`);
    const mark = logo(name, { x: tx + 8, y: ty + 4, size: 14, ink: t.ink, knockout: t.well });
    if (mark) parts.push(mark);
    parts.push(textPath(fonts.mono, name, { x: tx + 28, y: ty + 15, size: 11, fill: t.soft }));
    tx += tagW + 8;
  }

  parts.push(`<path d="${octagon(0.5, 0.5, W - 1, H - 1, cut)}" fill="none" stroke="${t.panelEdge}"/>`);
  // A transparent margin: GitHub gives inline images no gap between rows, so the
  // breathing room has to live inside the image.
  const m = 6;
  return svg(W + m * 2, H + m * 2, `<g transform="translate(${m} ${m})">\n${parts.join('\n')}\n</g>`, `${p.title} — ${p.category}, ${p.status.label}`);
}


// --------------------------------------------------------------- heading ---

function heading(t, { eyebrow, title, accent }) {
  const W = 1000;
  const H = 96;
  const parts = [];
  parts.push(`<path d="${diamond(5, 13, 4)}" fill="${t.link}"/>`);
  parts.push(label(t, eyebrow, { x: 18, y: 17 }));
  const size = 52;
  const first = title.toUpperCase();
  parts.push(textPath(fonts.display, first, { x: 0, y: 72, size, fill: t.ink, tracking: 0.015 }));
  const gap = measure(fonts.display, `${first} `, size, 0.015);
  parts.push(textPath(fonts.display, accent.toUpperCase(), { x: gap, y: 72, size, fill: t.link, tracking: 0.015 }));
  parts.push(`<path d="M0 90.5H${W}" stroke="${t.soft_line}" stroke-width="1"/>`);
  return svg(W, H, parts.join('\n'), `${title} ${accent}`);
}

// ----------------------------------------------------------------- stack ---

function stackPanel(t) {
  const W = 1000;
  const rowH = 42;
  const padY = 10;
  const H = stackCategories.length * rowH + padY * 2;
  const cut = 18;
  const parts = [`<path d="${octagon(0, 0, W, H, cut)}" fill="${t.panel}"/>`];
  stackCategories.forEach((row, i) => {
    const y = padY + i * rowH;
    const mid = y + rowH / 2;
    if (i > 0) parts.push(`<path d="M24 ${y + 0.5}H${W - 24}" stroke="${t.soft_line}" stroke-width="1"/>`);
    parts.push(label(t, row.label, { x: 28, y: mid + 4 }));
    let x = 210;
    for (const name of row.items) {
      const w = measure(fonts.mono, name, 12) + 42;
      parts.push(`<path d="${octagon(x + 0.5, mid - 13 + 0.5, w - 1, 25, 6)}" fill="${t.well}" stroke="${t.wellEdge}"/>`);
      const mark = logo(name, { x: x + 9, y: mid - 8, size: 16, ink: t.ink, knockout: t.well });
      if (mark) parts.push(mark);
      parts.push(textPath(fonts.mono, name, { x: x + 31, y: mid + 4, size: 12, fill: t.soft }));
      x += w + 10;
    }
  });
  parts.push(`<path d="${octagon(0.5, 0.5, W - 1, H - 1, cut)}" fill="none" stroke="${t.panelEdge}"/>`);
  return svg(W, H, parts.join('\n'), `Stack: ${stackCategories.map((c) => `${c.label} — ${c.items.join(', ')}`).join('; ')}`);
}

// ---------------------------------------------------------------- button ---

function button(t, { label: text, variant }) {
  const H = 44;
  const size = 12;
  const tracking = 0.08;
  const caption = text.toUpperCase();
  const textW = measure(fonts.monoBold, caption, size, tracking);
  const W = Math.round(textW + 22 + 14 + 22 + 20);
  const primary = variant === 'primary';
  const fill = primary ? t.ink : t.page;
  const ink = primary ? t.page : t.ink;
  const parts = [
    `<path d="${hexagon(0.5, 0.5, W - 1, H - 1)}" fill="${fill}" stroke="${t.ink}"/>`,
    textPath(fonts.monoBold, caption, { x: 32, y: 26.5, size, fill: ink, tracking }),
  ];
  // The external-link arrow, drawn as strokes.
  const ax = 32 + textW + 12;
  parts.push(`<path d="M${ax} ${27}L${ax + 9} ${18}M${ax + 2} ${18}H${ax + 9}V${25}" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="square"/>`);
  // Transparent margin: the row of buttons is separate images with nothing but a
  // space between them, so without it the hexagon points touch.
  const gap = 14;
  const pad = 8;
  return svg(W + gap, H + pad * 2, `<g transform="translate(0 ${pad})">${parts.join('\n')}</g>`, text);
}

for (const t of Object.values(themes)) {
  writeFileSync(join(out, `banner-${t.name}.svg`), await banner(t));
  for (const p of projects) writeFileSync(join(out, `card-${p.slug}-${t.name}.svg`), await card(t, p));
  for (const [id, h] of Object.entries(headings)) writeFileSync(join(out, `heading-${id}-${t.name}.svg`), heading(t, h));
  writeFileSync(join(out, `stack-${t.name}.svg`), stackPanel(t));
  for (const b of buttons) writeFileSync(join(out, `button-${b.id}-${t.name}.svg`), button(t, b));
}
console.log('assets written to', out);

// ---------------------------------------------------------------- readme ---
// The profile README is generated too, so every <picture> always points at a
// light/dark pair that exists. Prose lives here.

const SITE = 'https://javifdezalc.dev';
const LINKS = {
  portfolio: SITE,
  cv: `${SITE}/CV_Javier_Fernandez_Alcazar_EN.pdf`,
  linkedin: 'https://www.linkedin.com/in/javier-fernández-alcázar-a25baa226/',
};

const picture = (name, alt, attrs = '') =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/${name}-dark.svg"><img src="assets/${name}-light.svg" alt="${alt}"${attrs}></picture>`;

const link = (href, inner) => `<a href="${href}">${inner}</a>`;

const readme = `<div align="center">

${link(SITE, picture('banner', 'Javier Fernández Alcázar — Software engineer, Java and Spring Boot'))}

</div>

Software engineer and fourth-year Computer Engineering student at UCLM, specialising in Information Technologies. I build backends in Java and Spring Boot, and I have worked on IoT systems, process automation and Python scripting in real environments.

Most of my code lives in private repositories, so the work below is shown through its case studies on my [portfolio](${SITE}).

${buttons.map((b) => link(LINKS[b.id], picture(`button-${b.id}`, b.label))).join('\n')}

${picture('heading-work', 'Selected work')}

<p>
${projects
  .map((p) =>
    link(
      `${SITE}/projects/${p.slug}`,
      picture(`card-${p.slug}`, `${p.title} — ${p.category}, ${p.status.label}. ${p.summary}`, ' width="49%"'),
    ),
  )
  .join('\n')}
</p>

${picture('heading-stack', 'What I build with')}

${picture('stack', 'Stack: ' + stackCategories.map((c) => `${c.label} — ${c.items.join(', ')}`).join('; '))}

${picture('heading-contact', "Let's talk")}

Open to work. Based in Ciudad Real, Spain. The quickest way to reach me is the contact form on my [portfolio](${SITE}), and my CV is [one click away](${LINKS.cv}).
`;

writeFileSync(join(root, 'README.md'), readme);
console.log('README.md written');

// ------------------------------------------------------------- showcases ---

import { writeShowcase } from './showcases.js';
import roomie from '../showcases/roomie.js';
import smartParking from '../showcases/smart-parking.js';
import smartEsi from '../showcases/smart-esi.js';

if (process.argv.includes('--showcases') || !process.argv.some((a) => a.startsWith('--'))) {
  for (const showcase of [roomie, smartParking, smartEsi]) await writeShowcase(showcase);
}
