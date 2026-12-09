import { arrow, node, sequence } from '../scripts/lib/diagram.js';
import { projects } from '../scripts/data.js';

const project = projects.find((p) => p.slug === 'roomie');

const SITE = 'https://javifdezalc.dev';

function system(t) {
  const out = [
    node(t, { x: 40, y: 130, w: 200, h: 76, title: 'Mobile app', sub: 'Expo · React Native' }),
    node(t, { x: 400, y: 130, w: 220, h: 76, title: 'API', sub: 'Spring Boot 4 · Java 21', primary: true }),
    node(t, { x: 780, y: 130, w: 190, h: 76, title: 'PostgreSQL', sub: 'Flyway migrations' }),
    node(t, { x: 400, y: 16, w: 220, h: 56, title: 'Expo Push', sub: 'APNs · FCM' }),
    node(t, { x: 400, y: 272, w: 220, h: 56, title: 'Scaleway TEM', sub: 'account emails' }),
    node(t, { x: 780, y: 272, w: 190, h: 56, title: 'Sentry (EU)', sub: 'errors · app + API' }),
    node(t, { x: 40, y: 272, w: 200, h: 56, title: 'roomieapp.app', sub: 'Astro · Cloudflare Pages' }),
    arrow(t, { from: [240, 155], to: [400, 155], text: 'HTTPS · JSON · JWT', color: t.ink }),
    arrow(t, { from: [400, 185], to: [240, 185], dashed: true, text: 'WebSocket (chat)', side: 'below' }),
    arrow(t, { from: [620, 168], to: [780, 168], text: 'JPA', color: t.ink }),
    arrow(t, { from: [510, 130], to: [510, 72], dashed: true, text: 'push', side: 'right' }),
    arrow(t, { from: [510, 206], to: [510, 272], dashed: true, text: 'SMTP', side: 'right' }),
    arrow(t, { from: [620, 200], to: [780, 272], dashed: true }),
    arrow(t, { from: [140, 272], to: [140, 206], dashed: true, text: 'invite links', side: 'right' }),
  ];
  return { width: 1000, height: 344, body: out.join('') };
}

function chat(t) {
  return sequence(t, {
    participants: [
      { title: 'Sender app', sub: 'Expo' },
      { title: 'API', sub: 'Spring Boot', primary: true },
      { title: 'PostgreSQL' },
      { title: 'Flat mates', sub: 'connected apps' },
    ],
    rows: [
      { from: 0, to: 1, text: 'send message (REST)' },
      { from: 1, to: 2, text: 'save, in a transaction' },
      { from: 2, to: 1, text: 'commit', dashed: true },
      { note: 'The WebSocket event goes out only after the commit', from: 1, to: 3 },
      { from: 1, to: 3, text: 'message.created (WebSocket)' },
      { from: 1, to: 0, text: '201 · the message', dashed: true },
      { note: 'A dropped connection is not replayed: the app asks for what it missed', from: 0, to: 3 },
      { from: 3, to: 1, text: 'on reconnect: fetch since last message' },
    ],
  });
}

export default {
  id: 'roomie',
  project,
  tagline: 'Chores, shared expenses, a calendar and the flat chat, in one app.',
  screens: [
    { file: 'welcome', alt: 'Welcome screen' },
    { file: 'home', alt: 'Home: the flat today' },
    { file: 'tasks', alt: 'Chores and routines' },
    { file: 'expenses', alt: 'Shared expenses' },
    { file: 'balances', alt: 'Balances and settling up' },
    { file: 'chat', alt: 'Flat chat' },
  ],
  diagrams: [
    { name: 'system', alt: 'System: the mobile app talks to the Spring Boot API over HTTPS and a one-way WebSocket; the API uses PostgreSQL, Expo Push, Scaleway email and Sentry; the roomieapp.app site opens invitation links in the app.', draw: system },
    { name: 'chat-realtime', alt: 'Chat sequence: the sender app posts a message, the API saves it in a transaction, and only after the commit sends a WebSocket event to the flat; a dropped connection is recovered by fetching what was missed.', draw: chat },
  ],
  readme({ picture, screens }) {
    const row = screens
      .map((s) => `<img src="docs/screens/${s.file}.webp" alt="${s.alt}" width="15.5%">`)
      .join('\n');
    return `<div align="center">

${picture('hero', 'Roomie — chores, shared expenses, a calendar and the flat chat, in one app')}

</div>

Roomie is a mobile app for running a shared flat: chores on a rota, shared expenses, a calendar and the flat's chat in one place. Version 1.0 is live on the App Store and Google Play in Spain, free and ad-free: [roomieapp.app](https://roomieapp.app).

I built all of it: the app, the API, the infrastructure, the website and the store release.

> **This repository is a showcase.** The source code is private, so this page shows what Roomie does and how it is built. If you would like a walkthrough of the code, get in touch through my [portfolio](${SITE}).

## What it does

- **Chores.** One-off tasks and routines whose turns rotate on their own and can be swapped.
- **Expenses.** Split equally, by amounts or by percentages. Everyone sees their balance and the fewest payments needed to settle up, and nobody leaves the flat or deletes their account while owing money.
- **Calendar.** The flat's events and an agenda that includes the chores.
- **Chat.** The flat's conversation, with activity messages ("Ana completed *Clean the bathroom*"), reporting and blocking.
- **Notifications.** Push and reminders at each person's own time, with quiet hours and per-type preferences.

<p align="center">
${row}
</p>

## How it is built

${picture('system', 'System diagram')}

| Part | Technology |
| --- | --- |
| Mobile app | Expo (React Native), expo-router, TanStack Query, NativeWind |
| API | Spring Boot 4, Java 21, Spring Security, Spring Data JPA |
| Database | PostgreSQL, schema managed with Flyway |
| Production | Arm server at Hetzner with Docker Compose and Caddy, daily encrypted backups |
| Website | Astro on Cloudflare Pages |
| Errors | Sentry, in the EU |

It is a **modular monolith**: one API and one app, split by domain (account, flat, chores, calendar, expenses, notifications and chat). Every error is an RFC 9457 problem with a stable \`code\`, and the app acts on that code, never on the message text.

## Decisions worth explaining

### A user only ever sees their own flat
The most important security rule. Endpoints take no flat id: the flat is derived from the authenticated user, and every query filters by the record *and* the flat. An id from another flat answers 404, exactly like one that does not exist, so nothing is revealed. A partial unique index guarantees a user has at most one active membership, and every permission is checked on the server; the app only hides buttons.

### Sessions
A short-lived access token plus a single-use refresh token, stored hashed on the server and kept in the phone's secure storage. Each refresh token works once and is replaced when used; the app renews it a single time even if several requests expire together, since spending the same token twice would invalidate it. Passwords use BCrypt, reset tokens are hashed and single-use, and authentication is rate-limited.

### Real-time chat without losing messages
Messages are written over REST and announced over a WebSocket that only goes from the server to the app. The announcement is sent only **after the transaction commits**, so nobody is told about a message that was rolled back. A dropped connection is not replayed: the app reconnects with backoff, renews its token if needed and asks for everything since its last message.

${picture('chat-realtime', 'Chat sequence diagram')}

### Notifications generated by the backend
When an action happens, the notification is created in the same transaction. The push goes out after the commit, so an action that is undone sends nothing, and a failed push never undoes the action. Between 23:00 and 08:00 on the device's time zone the push arrives silently, a scheduled job creates reminders, and a burst of chat messages folds into a single summary.

### Quality and delivery
- Around 170 test files: JUnit and MockMvc integration tests against a real PostgreSQL through Testcontainers, and Jest with Testing Library for the app.
- GitHub Actions runs the tests, lint, typecheck and a documentation link check on every pull request; merging to \`main\` builds the image and deploys it.
- Decisions that are costly to reverse are recorded as ADRs, and a closed beta ran on TestFlight and Google Play before launch.
- Its own design, with animated illustrations that honour reduced motion, WCAG AA contrast and dynamic type.

## Links

- [Roomie](https://roomieapp.app)
- [Case study on my portfolio](${SITE}/projects/roomie)
- [More of my work](https://github.com/JaviFdezAlc)

&copy; 2026 Javier Fernández Alcázar. All rights reserved.
`;
  },
};
