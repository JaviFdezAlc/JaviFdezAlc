import { arrow, node } from '../scripts/lib/diagram.js';
import { label } from '../scripts/lib/common.js';
import { projects } from '../scripts/data.js';

const project = projects.find((p) => p.slug === 'smart-esi');
const SITE = 'https://javifdezalc.dev';

function flow(t) {
  const w = 160;
  const h = 76;
  const gap = 40;
  const x0 = 20;
  const y = 14;
  const nodes = [
    { title: 'Sensors', sub: 'around the school', cap: 'measure' },
    { title: 'Home Assistant', sub: 'collects readings', cap: 'collect' },
    { title: 'MariaDB', sub: 'history database', cap: 'store' },
    { title: 'FastAPI', sub: 'read-only API', cap: 'serve', primary: true },
    { title: 'React site', sub: 'static, built with Vite', cap: 'show' },
  ];
  const out = [];
  nodes.forEach((n, i) => {
    const x = x0 + i * (w + gap);
    out.push(node(t, { x, y, w, h, title: n.title, sub: n.sub, primary: n.primary }));
    out.push(label(t, `${i + 1} · ${n.cap}`, { x: x + w / 2, y: y + h + 26, anchor: 'middle' }));
    if (i < nodes.length - 1) out.push(arrow(t, { from: [x + w, y + h / 2], to: [x + w + gap, y + h / 2], color: t.ink }));
  });
  return { width: 1000, height: 130, body: out.join('') };
}

export default {
  id: 'smart-esi-web',
  project,
  tagline: 'Live temperature, humidity and CO2 for the school’s rooms, plus occupancy and car-park status.',
  screens: [
    { file: 'map', width: 800 },
    { file: 'occupancy', width: 800 },
    { file: 'parking', width: 800 },
  ],
  diagrams: [
    { name: 'data-flow', alt: 'Data flow: sensors report to Home Assistant, which records history in MariaDB; a read-only FastAPI service reads it and a static React site shows it.', draw: flow },
  ],
  readme({ picture }) {
    return `<div align="center">

${picture('hero', 'Smart ESI Web — live conditions of the school')}

</div>

Smart ESI Web is the public website of the Escuela Superior de Informática's sensor network. It shows the temperature, humidity and CO2 of its classrooms and labs, how full its buildings are and the state of its car park, with the history behind each number. It runs in production on the school's website: [esi.uclm.es/smartesiweb](https://www.esi.uclm.es/smartesiweb/).

I designed, built and deployed it end to end: the frontend, the backend and the deployment.

> **This repository is a showcase.** The code belongs to the university and is private, so this page describes the project and my work on it. If you would like to talk about it, get in touch through my [portfolio](${SITE}).

## What it shows

- **Rooms.** Current temperature, humidity, CO2 and air quality for 19 spaces, as cards or on an interactive floor-by-floor map, with history from four hours up to a month charted.
- **Occupancy.** How many people are in each monitored building, as a share of its capacity, with the day's entries and exits and the trend.
- **Car park.** Six bays, the share occupied, whether it is open, full or closed, and a forecast for the current hour.

It never controls anything: it cannot switch devices on or off, manage users or write to the school's data. It only shows.

<p align="center">
<img src="docs/screens/map.webp" alt="The interactive floor map" width="32%">
<img src="docs/screens/occupancy.webp" alt="Building occupancy" width="32%">
<img src="docs/screens/parking.webp" alt="Car-park status" width="32%">
</p>

## How it is built

${picture('data-flow', 'Data flow')}

| Part | Technology |
| --- | --- |
| Frontend | React, TypeScript, Tailwind CSS, TanStack Query, Recharts, tested with Vitest |
| Backend | Python, async FastAPI, SQLAlchemy |
| Data | The history database of Home Assistant, in MariaDB |
| Delivery | GitHub Actions, a self-hosted runner inside the university network, Linux |

## Decisions worth explaining

### It reads, and never writes
The API only reads the Home Assistant history database: it never writes to it and never controls a device, so nothing a visitor does can reach the school's data.

### A sensor map written down
Rather than discovering sensors by querying the database, one file declares which entity belongs to which room, building or bay. It is plain and predictable, and adding a space is a single, reviewable edit.

### Reading the right table
Not every entity has statistics configured, so current values and history come from the raw state records, aggregated by interval in the SQL itself. A short in-memory cache of the room list keeps a busy dashboard from leaning on the database.

### Numbers derived with care
Building occupancy comes from entry and exit counters, and the car-park forecast for the current hour is the average of the last seven days.

### An API built to be exposed
An allowlisted CORS policy, trusted hosts, and a readiness endpoint that only answers from the internal network.

### Delivery that checks itself
Every push to \`main\` runs the tests, the typecheck and the build; a runner inside the university network then publishes the site, restarts the service and verifies the public API.

## Links

- [Smart ESI Web](https://www.esi.uclm.es/smartesiweb/)
- [Case study on my portfolio](${SITE}/projects/smart-esi)
- [More of my work](https://github.com/JaviFdezAlc)

&copy; 2026 Javier Fernández Alcázar. All rights reserved.
`;
  },
};
