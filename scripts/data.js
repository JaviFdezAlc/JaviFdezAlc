// What the profile says about each project. Copy is short on purpose: a card
// is a hook, the case study on the portfolio is the story. Facts match
// javifdezalc.dev; the stack is the first few marks each project's panel shows.

export const projects = [
  {
    slug: 'smart-esi',
    number: '01',
    title: 'Smart ESI Web',
    category: 'Web · Full-stack',
    year: '2026',
    status: { label: 'Live', tone: 'shipped' },
    summary: 'Public site for the ESI with live temperature, humidity and CO2 for its classrooms, plus occupancy.',
    stack: ['React', 'FastAPI', 'MariaDB'],
  },
  {
    slug: 'smart-parking',
    number: '02',
    title: 'Smart Parking',
    category: 'IoT · Backend',
    year: '2026',
    status: { label: 'In progress', tone: 'progress' },
    summary: 'Final-year project: a car-park prototype that untangles blocked-in cars with sensors and alerts.',
    stack: ['Java', 'Spring Boot', 'MQTT'],
  },
  {
    slug: 'roomie',
    number: '03',
    title: 'Roomie',
    category: 'Mobile · Full-stack',
    year: '2026 —',
    status: { label: 'Live', tone: 'shipped' },
    summary: 'Shared-flat app: chores on a rota, split expenses, a calendar and chat. On both app stores.',
    stack: ['React Native', 'Spring Boot', 'PostgreSQL'],
  },
  {
    slug: 'drivemind',
    number: '04',
    title: 'DriveMind',
    category: 'Web · Microservices',
    year: '2026',
    status: { label: 'Delivered', tone: 'archived' },
    summary: 'Driving-test practice as microservices: exams, statistics and an AI assistant. A team of two.',
    stack: ['FastAPI', 'React', 'PostgreSQL'],
  },
];

// Section headings, in the portfolio's "SELECTED work" pattern: eyebrow, then a
// display title whose last word is picked out in the accent.
export const headings = {
  work: { eyebrow: '4 projects · 2026', title: 'Selected', accent: 'work' },
  stack: { eyebrow: 'Stack', title: 'What I build', accent: 'with' },
  contact: { eyebrow: 'Contact', title: "Let's", accent: 'talk' },
};

// The stack, in the portfolio's category order (src/data/stack.ts), without its
// final category: the profile is about what was built.
export const stackCategories = [
  { label: 'Languages', items: ['Java', 'TypeScript', 'Python'] },
  { label: 'Frameworks', items: ['Spring Boot', 'React'] },
  { label: 'Data', items: ['PostgreSQL', 'MariaDB/MySQL', 'Flyway'] },
  { label: 'Frontend', items: ['Tailwind CSS', 'Vite'] },
  { label: 'Testing', items: ['JUnit', 'pytest'] },
  { label: 'DevOps', items: ['Docker', 'GitHub Actions', 'Linux'] },
  { label: 'Version control', items: ['Git', 'GitHub'] },
  { label: 'IoT', items: ['MQTT', 'Home Assistant', 'Raspberry Pi'] },
];

export const buttons = [
  { id: 'portfolio', label: 'Portfolio', variant: 'primary' },
  { id: 'cv', label: 'Download CV', variant: 'secondary' },
  { id: 'linkedin', label: 'LinkedIn', variant: 'secondary' },
];
