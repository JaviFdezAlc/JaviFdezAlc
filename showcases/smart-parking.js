import { arrow, group, node, route } from '../scripts/lib/diagram.js';
import { label } from '../scripts/lib/common.js';
import { projects } from '../scripts/data.js';
import { fonts, textPath } from '../scripts/lib/text.js';

const project = projects.find((p) => p.slug === 'smart-parking');
const SITE = 'https://javifdezalc.dev';

function bay(t) {
  const y = 20;
  const h = 92;
  const w = 164;
  const xs = [12, 282, 552, 822];
  const states = [
    { title: 'FREE', sub: 'bay is empty', sub2: 'LED · steady green' },
    { title: 'OCCUPIED', sub: 'no phone registered', sub2: 'LED · red/green blink' },
    { title: 'REGISTERED', sub: 'phone on file', sub2: 'LED · steady red' },
    { title: 'CONFLICT', sub: 'owner is alerted', sub2: 'LED · orange blink', primary: true },
  ];
  const labels = ['sensor: busy', 'registers phone', 'button pressed'];
  const out = states.map((s, i) => node(t, { x: xs[i], y, w, h, ...s }));
  labels.forEach((text, i) => {
    out.push(arrow(t, { from: [xs[i] + w, y + h / 2], to: [xs[i + 1], y + h / 2], text, color: t.ink }));
  });
  // Whatever the state, the sensor seeing the bay free brings it back.
  const bottom = y + h;
  const by = bottom + 38;
  const cx = xs.map((x) => x + w / 2);
  out.push(`<path d="M${cx[1]} ${bottom}V${by}M${cx[2]} ${bottom}V${by}" stroke="${t.muted}" stroke-width="1.5" stroke-dasharray="5 4" fill="none"/>`);
  out.push(route(t, { points: [[cx[3], bottom], [cx[3], by], [cx[0], by], [cx[0], bottom]], dashed: true }));
  out.push(textPath(fonts.mono, 'the sensor sees the bay free: the registration closes and the conflict resolves itself', { x: (cx[0] + cx[3]) / 2, y: by + 22, size: 11, fill: t.soft, anchor: 'middle' }));
  return { width: 1000, height: by + 40, body: out.join('') };
}

function hexagonal(t) {
  const h = 62;
  const w = 232;
  const left = [
    { title: 'MQTT adapter', sub: 'Fleximodo sensors · ChirpStack' },
    { title: 'GPIO adapter', sub: 'physical buttons · Pi4J' },
    { title: 'REST + SSE', sub: 'kiosk tablet · ops panel' },
  ];
  const right = [
    { title: 'Persistence', sub: 'PostgreSQL · Flyway' },
    { title: 'Notifications', sub: 'a port, with a stub adapter' },
    { title: 'LEDs', sub: 'WS2812B · Python daemon' },
  ];
  const ys = [74, 176, 278];
  const out = [
    label(t, 'Inbound adapters', { x: 20, y: 28 }),
    label(t, 'Outbound adapters', { x: 748, y: 28 }),
    group(t, { x: 296, y: 8, w: 408, h: 372, title: 'Application' }),
    node(t, { x: 332, y: 80, w: 336, h: 76, title: 'Use cases', sub: 'register · sensor event · report conflict', primary: true }),
    node(t, { x: 332, y: 232, w: 336, h: 76, title: 'Domain', sub: 'bays, registrations, conflicts, alerts' }),
    arrow(t, { from: [500, 156], to: [500, 232], color: t.ink }),
    textPath(fonts.mono, 'no Spring, JPA, MQTT, GPIO or HTTP in here', { x: 500, y: 342, size: 11, fill: t.muted, anchor: 'middle' }),
  ];
  left.forEach((n, i) => {
    out.push(node(t, { x: 20, y: ys[i], w, h, ...n }));
    out.push(arrow(t, { from: [252, ys[i] + h / 2], to: [332, 118 + (i - 1) * 12], color: t.ink }));
  });
  right.forEach((n, i) => {
    out.push(node(t, { x: 748, y: ys[i], w, h, ...n }));
    out.push(arrow(t, { from: [668, 118 + (i - 1) * 12 + 0], to: [748, ys[i] + h / 2], color: t.ink }));
  });
  return { width: 1000, height: 388, body: out.join('') };
}

export default {
  id: 'smart-parking',
  project,
  tagline: 'A car-park prototype that untangles blocked-in cars, with sensors, a physical model and alerts.',
  screens: [
    { file: 'register', width: 800 },
    { file: 'ops', width: 800 },
    { file: 'model', width: 640 },
    { file: 'wiring', width: 640 },
    { file: 'build', width: 640 },
  ],
  diagrams: [
    { name: 'bay-states', alt: 'A bay moves from free, to occupied with no phone, to registered, to conflict when the blocked driver presses its button; when the sensor sees the bay free it returns to free and the conflict resolves itself.', draw: bay },
    { name: 'hexagonal', alt: 'Hexagonal architecture: MQTT, GPIO and REST adapters feed the application core of use cases and a pure domain, which drives persistence, notification and LED adapters.', draw: hexagonal },
  ],
  readme({ picture }) {
    return `<div align="center">

${picture('hero', 'Smart Parking — a car-park prototype that untangles blocked-in cars')}

</div>

Smart Parking is my final-year project for the Computer Engineering degree, built in the context of Smart ESI. In the university car park, a car in a front bay can block the ones behind it, and today those conflicts are solved by hand: slowly and with no trace. This prototype detects whether each front bay is occupied, lets the driver in front leave a phone number, lets the blocked driver press that bay's button, alerts the registered owner and closes the conflict by itself when the sensor sees the bay free again.

I built the whole project: the backend, the physical model, the kiosk and the deployment. It is a work in progress.

> **This repository is a showcase.** The source code is private, so this page shows what the system does and how it is built. If you would like a walkthrough of the code, get in touch through my [portfolio](${SITE}).

## How it works

Only the six front bays can block anyone, so those are the ones modelled. There are no accounts: the key entity is a **temporary phone registration tied to an occupied bay**.

${picture('bay-states', 'The life of a bay')}

Each bay is mirrored on the physical model by a LED, and each LED shows the same state the backend computes. A blue/white blink means the state is unknown.

<p align="center">
<img src="docs/screens/register.webp" alt="The kiosk: registering a phone on a bay" width="49%">
<img src="docs/screens/ops.webp" alt="The operations panel with component health and KPIs" width="49%">
</p>

The kiosk runs on a tablet served by the Raspberry Pi itself and updates live. The operations panel (with illustrative figures in this capture) shows each component's health and the system's KPIs.

<p align="center">
<img src="docs/screens/model.webp" alt="The physical model of the car park" width="32%">
<img src="docs/screens/wiring.webp" alt="The wiring of the buttons and LED strip" width="32%">
<img src="docs/screens/build.webp" alt="The model being built" width="32%">
</p>

## How it is built

${picture('hexagonal', 'Hexagonal architecture')}

| Part | Technology |
| --- | --- |
| Backend | Java 25, Spring Boot 4, Spring Data JPA, Spring Integration MQTT |
| Data | PostgreSQL, Flyway migrations |
| Sensors | Fleximodo occupancy sensors, through ChirpStack and an MQTT broker (Mosquitto) |
| Physical model | Raspberry Pi 4, six buttons on GPIO through Pi4J, a WS2812B LED strip driven by a Python daemon |
| Interfaces | A kiosk for a tablet (live updates over server-sent events) and a password-protected operations panel |
| Tests and delivery | JUnit with Testcontainers, GitHub Actions, deployment to the Pi |

## Decisions worth explaining

### A domain that knows nothing about the outside world
The model and its rules (bays, registrations, conflicts, alerts) depend on no framework: not Spring, JPA, MQTT, GPIO or HTTP. Sensors, buttons, the database, the LEDs and the notification provider are adapters behind ports, which is why the same use cases run against the real hardware, a simulator or a test.

### Sensors speak binary, and repeat themselves
Each reading arrives over MQTT as a binary payload. The backend decodes it, maps the sensor to its bay and drops duplicates using the uplink id, so a message delivered twice changes nothing. Unmapped sensors, unreadable payloads and error flags are discarded.

### A silent sensor is a fault, not a quiet bay
Sensors send keep-alives, so one that has said nothing for too long is marked as broken. Without that, a dead sensor would leave its bay in its last state, identical to a car that has not moved.

### Health has three states, not two
Besides *up* and *down* there is *degraded*: something optional (a LED, a button, a sensor, the broker) has failed and the system keeps working without it. *Down* is reserved for what stops it working, like the database.

### Privacy by design
Phone numbers are stored encrypted with AES-GCM, with a separate HMAC for lookups, are masked in logs and are purged after a while. The system keeps no accounts at all.

### Honest numbers
The KPIs (time to alert, time to resolve and the share of conflicts that resolved themselves) are shown as median and 95th percentile as well as the mean, because a single ignored conflict drags the mean far from what a typical driver experiences.

### Continuous deployment onto the Pi
Every merge to \`main\` is built and tested on GitHub Actions, and a self-hosted runner on the Raspberry Pi installs it: database backup, version switch, restart and a check that the API responds, with an **automatic rollback** if it does not.

## Where it stands

The sensors, the decoding, the domain, the API, the kiosk, the operations panel, the physical model's buttons and LEDs and the deployment pipeline work. The alert to the owner goes through a port whose adapter is still a stub: connecting a real call or SMS provider is the next step.

## Links

- [Case study on my portfolio](${SITE}/projects/smart-parking)
- [More of my work](https://github.com/JaviFdezAlc)

&copy; 2026 Javier Fernández Alcázar. All rights reserved.
`;
  },
};
