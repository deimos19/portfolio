import easykadaImg from '../assets/projects/easykada.jpg';
import kravionImg from '../assets/projects/kravionauto.jpg';
import cardamomImg from '../assets/projects/cardamomvillage.jpg';
import lavenderImg from '../assets/projects/lavenderaquafarm.jpg';

export const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const SOCIAL_LINKS = {
  linkedin: 'https://linkedin.com/in/deva-dev',
  whatsapp: 'https://wa.me/919000000000',
  email: 'hello@imdeva.dev',
  github: 'https://github.com/imdeva',
};

export const PROJECTS = [
  {
    id: 'easy-kada',
    index: '01',
    title: 'Easy Kada',
    domain: 'easykada.in',
    category: 'SaaS & Web Apps',
    year: '2026',
    client: 'Local Commerce & Retail POS',
    role: 'POS & Retail Workspace Platform',
    image: easykadaImg,
    summary:
      'Complete workspace for billing, inventory, analytics, and order management built for modern local commerce.',
    description:
      'Designed and built to help local shops, cafés, and retail counters move beyond pen-and-paper tracking. Easy Kada unifies fast billing, live inventory tracking, order queues, and daily sales analytics inside one calm, responsive system.',
    stack: ['Billing & POS', 'Inventory Control', 'Order Queues', 'Sales Analytics', 'Web App'],
    highlights: [
      { label: 'Core Focus', value: 'Billing & POS' },
      { label: 'Operations', value: 'Live Inventory' },
      { label: 'Insights', value: 'Sales Analytics' },
    ],
    liveUrl: 'https://easykada.in',
  },
  {
    id: 'kravion-auto',
    index: '02',
    title: 'Kravion Auto',
    domain: 'kravionauto.com',
    category: 'E-Commerce',
    year: '2026',
    client: 'Automotive Styling & Cabin Tech',
    role: 'Luxury Automotive Storefront',
    image: kravionImg,
    summary:
      'Precision automotive e-commerce showcasing 64-color dynamic ambient lighting and fitment-verified upgrades.',
    description:
      'Crafted a dark, performance-driven automotive storefront tailored for Audi, Mercedes-Benz, BMW, and Porsche owners. Features marque-based vehicle fitment selection, bespoke 64-color ambient lighting & crystal interior upgrades, and direct concierge verification.',
    stack: ['E-Commerce', 'Marque Filter', 'Fitment Lookup', 'Concierge Flow', 'Responsive UI'],
    highlights: [
      { label: 'Marques', value: 'Audi · BMW · MB' },
      { label: 'Fitment', value: 'Model Verified' },
      { label: 'Lighting', value: '64-Color OEM' },
    ],
    liveUrl: 'https://kravionauto.com',
  },
  {
    id: 'cardamom-village',
    index: '03',
    title: 'Cardamom Village',
    domain: 'cardamomvillage.in',
    category: 'Brand & D2C',
    year: '2025',
    client: 'Idukki Spice Plantations',
    role: 'Plantation Heritage & D2C Spice Store',
    image: cardamomImg,
    summary:
      'Direct-from-Idukki spice storefront honoring 35 years of agricultural legacy across cardamom, pepper, and cloves.',
    description:
      'Built an editorial D2C brand experience rooted in the spice plantations of Idukki, Kerala. Pairs rich harvest storytelling and farm-to-doorstep process transparency with streamlined online ordering for handpicked cardamom, black pepper, and cloves.',
    stack: ['D2C Storefront', 'Brand Storytelling', 'Process Showcase', 'Direct Ordering', 'Mobile UI'],
    highlights: [
      { label: 'Origin', value: 'Idukki, Kerala' },
      { label: 'Legacy', value: '35+ Years' },
      { label: 'Catalog', value: 'Direct Spices' },
    ],
    liveUrl: 'https://cardamomvillage.in',
  },
  {
    id: 'lavender-aquafarm',
    index: '04',
    title: 'Lavender Aquafarm',
    domain: 'lavenderaquafarm.farm',
    category: 'E-Commerce',
    year: '2025',
    client: 'Ornamental Breeding Farm, Kerala',
    role: 'Ornamental Aquatics Storefront',
    image: lavenderImg,
    summary:
      'Online storefront for a Kerala ornamental guppy breeding farm featuring 50+ selective strains and pan-India delivery.',
    description:
      'Designed a rich dark-mode aquatics storefront highlighting selective breeding lineages, improved genetics, and vibrant coloration. Enables hobbyists across India to browse 50+ guppy strains, explore the farm story, and order live collections seamlessly.',
    stack: ['E-Commerce', 'Strain Catalog', 'Breeding Story', 'Collection Shop', 'Responsive Web'],
    highlights: [
      { label: 'Catalog', value: '50+ Strains' },
      { label: 'Breeding', value: 'Pure Lineages' },
      { label: 'Shipping', value: 'Pan-India' },
    ],
    liveUrl: 'https://lavenderaquafarm.farm',
  },
];

export const AUDIENCE_PILLARS = [
  {
    number: '01',
    title: 'For Brands',
    headline: 'Flagship web experiences that command attention.',
    description:
      'Bespoke interactive sites, editorial storefronts, and design systems engineered to make your brand unforgettable.',
    deliverables: ['Custom Web Flagships', 'Headless E-Commerce', 'Motion & Micro-interactions'],
  },
  {
    number: '02',
    title: 'For Founders',
    headline: 'Zero-to-one MVPs built to ship and scale.',
    description:
      'Production-ready SaaS products, clean APIs, and intuitive dashboards taking you from concept to paying users rapidly.',
    deliverables: ['Full-Stack SaaS MVPs', 'API & Database Design', 'Admin & Billing Systems'],
  },
  {
    number: '03',
    title: 'For Creators',
    headline: 'Custom software & monetization platforms.',
    description:
      'Membership hubs, digital product tools, and workflow automations tailored to how modern creators publish and earn.',
    deliverables: ['Creator Portals', 'Workflow Automation', 'Interactive Media Tools'],
  },
];

export const CAPABILITIES = [
  {
    code: '01',
    title: 'Frontend Architecture',
    detail: 'Pixel-accurate interfaces in React, Vite, Next.js, and Tailwind CSS with fluid responsiveness and 60fps interactions.',
    tags: ['React', 'Vite', 'TypeScript', 'Tailwind CSS', 'Next.js'],
  },
  {
    code: '02',
    title: 'Backend & Infrastructure',
    detail: 'Resilient REST/GraphQL APIs, relational data modeling, authentication, and edge deployments built for real traffic.',
    tags: ['Node.js', 'PostgreSQL', 'Prisma', 'REST & GraphQL', 'Docker'],
  },
  {
    code: '03',
    title: 'Product & UI Craft',
    detail: 'From wireframe to shipped product—cohesive typography, smoked-glass dark aesthetics, and zero-friction UX.',
    tags: ['Design Systems', 'Figma to Code', 'Performance', 'Accessibility'],
  },
];

export const EXPERIENCE = [
  {
    period: '2023 — Present',
    role: 'Independent Freelance Developer',
    company: 'Deva Studio',
    note: 'Partnering directly with early-stage founders, studios, and creators to ship custom web applications and brand flagships.',
  },
  {
    period: '2021 — 2023',
    role: 'Full-Stack Software Engineer',
    company: 'Product & SaaS Teams',
    note: 'Led frontend architecture and full-stack feature delivery across analytics dashboards, billing pipelines, and internal tools.',
  },
  {
    period: '2020 — 2021',
    role: 'UI / Frontend Developer',
    company: 'Digital Agency',
    note: 'Built responsive marketing sites, interactive product showcases, and reusable component libraries for growth-stage brands.',
  },
];
