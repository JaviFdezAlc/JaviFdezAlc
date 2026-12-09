// Technology marks, recoloured the way the portfolio does it (`jf-tech-mark`):
// every shape goes onto one ink colour, and any white shape is knocked back to
// the surface it sits on, which is what keeps PostgreSQL from turning into a
// blob.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'src-assets', 'logos');

// Name in the portfolio's data -> file.
const FILES = {
  'react native': 'react',
  react: 'react',
  expo: 'expo',
  typescript: 'typescript',
  java: 'java',
  'spring boot': 'spring-boot',
  postgresql: 'postgresql',
  mariadb: 'mariadb',
  'mariadb/mysql': 'mariadb',
  mqtt: 'mqtt',
  'raspberry pi': 'raspberry-pi',
  python: 'python',
  fastapi: 'fastapi',
  docker: 'docker',
  'github actions': 'github-actions',
  flyway: 'flyway',
  linux: 'linux',
  'home assistant': 'home-assistant',
  'tailwind css': 'tailwind',
  vite: 'vite',
  pytest: 'pytest',
  junit: 'junit',
  git: 'git',
  github: 'github',
  'hugging face': 'hugging-face',
};

const WHITE = /^(#fff|#ffffff|white)$/i;

/**
 * A nested <svg> at (x, y), `size` square. `ink` paints every shape, `knockout`
 * replaces white. Returns null for a technology with no mark on file.
 */
export function logo(name, { x, y, size, ink, knockout }) {
  const file = FILES[name.toLowerCase()];
  if (!file) return null;
  const source = readFileSync(join(dir, `${file}.svg`), 'utf8');
  const open = source.match(/<svg\b[^>]*>/)[0];
  const viewBox = open.match(/viewBox="([^"]+)"/)?.[1];
  if (!viewBox) return null;
  const inner = source
    .slice(open.length, source.lastIndexOf('</svg>'))
    .replace(/<(title|desc|metadata)\b[\s\S]*?<\/\1>/g, '')
    .replace(/\s(fill|stroke)="([^"]*)"/g, (all, attr, value) => {
      if (value === 'none') return all;
      return ` ${attr}="${WHITE.test(value) ? knockout : ink}"`;
    });
  // A shape with no fill of its own inherits the nested svg's.
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${viewBox}" fill="${ink}">${inner}</svg>`;
}
