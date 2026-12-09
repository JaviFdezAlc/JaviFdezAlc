// The portfolio's design tokens, copied from src/styles/tokens.css. Only the
// ones an image needs. Keep in step with the site when the palette changes.

const accent = {
  accent: '#a6ff9e',
  accentBright: '#c4ffbe',
  accentDeep: '#7be871',
  accentShadow: '#4fbf48',
  moss: '#2f4f35',
  mossDeep: '#1b2e1f',
};

export const themes = {
  light: {
    ...accent,
    name: 'light',
    page: '#ffffff',
    panel: '#ffffff',
    well: '#f4f4f0',
    sunken: '#fafaf7',
    ink: '#0a0a0a',
    soft: '#2b2b2b',
    muted: '#555555',
    hairline: '#0a0a0a',
    soft_line: '#cfcfcf',
    panelEdge: '#0a0a0a',
    wellEdge: '#c4c4c4',
    // The accent dark enough to read as text on white.
    link: '#2b7a26',
  },
  dark: {
    ...accent,
    name: 'dark',
    page: '#0a0a0a',
    panel: '#131313',
    well: '#0b0b0b',
    sunken: '#080808',
    ink: '#ffffff',
    soft: '#dadada',
    muted: '#adadad',
    hairline: '#333333',
    soft_line: '#262626',
    panelEdge: '#545454',
    wellEdge: '#2f2f2f',
    link: '#a6ff9e',
  },
};
