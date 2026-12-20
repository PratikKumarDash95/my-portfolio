export const defaultSiteConfig = {
  key: 'main',
  navbar: {
    ctaLabel: 'Hire Me',
    ctaHref: '#contact',
    links: [
      { label: 'Work', href: '#work' },
      { label: 'About', href: '#about' },
      { label: 'Projects', href: '#projects' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  hero: {
    headlineLine1: 'BUILT TO',
    headlineLine2: 'SHIP',
    subtitle: '',
    ctaLabel: 'Hire Me',
    ctaHref: '#contact',
    bgImage: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758960/pratik-portfolio/hero-bg.jpg',
    portraitImage: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758977/pratik-portfolio/portrait.png',
    showRedGlow: true,
  },
  work: {
    eyebrow: 'What I Build',
    title: 'Engineering Focus',
    description:
      'Focused on shipping dependable software end-to-end — from database schemas and APIs to responsive frontends and connected IoT rigs.',
    capabilities: [
      {
        number: '01',
        title: 'Full-Stack Web Systems',
        description:
          'End-to-end MERN applications architected for speed, clean state management, and production deployment.',
        stack: ['MongoDB', 'Express.js', 'React', 'Node.js'],
      },
      {
        number: '02',
        title: 'APIs & Data Pipelines',
        description:
          'Structured REST APIs, authentication flows, schema design, and third-party service integrations that scale cleanly.',
        stack: ['Node.js', 'FastAPI', 'Mongoose', 'Firebase'],
      },
      {
        number: '03',
        title: 'Interfaces & Motion',
        description:
          'High-contrast, responsive interfaces crafted with modern Tailwind systems and crisp micro-interactions.',
        stack: ['React', 'Next.js', 'Tailwind CSS', 'Framer Motion'],
      },
      {
        number: '04',
        title: 'AI & Connected Hardware',
        description:
          'Applied ML diagnostics and ESP32 sensor systems wired straight to live web dashboards and alert channels.',
        stack: ['TensorFlow', 'NLP', 'ESP32', 'Twilio'],
      },
    ],
  },
  about: {
    eyebrow: 'About',
    name: 'Pratik Kumar Dash',
    bio1: "I'm a full-stack developer building systems, APIs, and crisp web interfaces with the MERN stack — blending clean engineering fundamentals with applied AI and connected IoT hardware.",
    bio2: 'From rapid hackathon prototypes to scalable web applications backed by MongoDB, Express, React, and Node.js, I care about software that feels sharp and ships reliably.',
    university: 'Centurion University (CUTM)',
    location: 'Bhubaneswar, Odisha, India',
    universityLogo: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758955/pratik-portfolio/cutm.png',
    skillGroups: [
      { label: 'MERN Core', items: ['MongoDB', 'Express.js', 'React', 'Node.js', 'JavaScript'] },
      { label: 'Frontend & UI', items: ['Next.js', 'Tailwind CSS', 'Framer Motion', 'Responsive Design'] },
      { label: 'Backend, Cloud & AI', items: ['FastAPI', 'Firebase', 'REST APIs', 'TensorFlow', 'NLP'] },
      { label: 'Embedded & Tools', items: ['ESP32', 'C++', 'MFRC522', 'MQ Sensors', 'Twilio', 'Git'] },
    ],
  },
  projectsSection: {
    eyebrow: 'Selected Work',
    title: 'Featured Projects',
  },
  certificationsSection: {
    eyebrow: 'Credentials',
    title: 'Certifications & Hackathons',
    subtitle: 'Click any credential to inspect it full-size.',
  },
  contact: {
    eyebrow: 'Contact',
    title: "Let's Build Together",
    description:
      'Available for full-stack roles, freelance engineering, and ambitious product builds. Send a message and it routes directly to my Express & MongoDB API.',
    email: 'pratikdash9938@gmail.com',
    location: 'Centurion University, Bhubaneswar, Odisha',
  },
  footer: {
    brandName: 'Pratik Kumar Dash',
    copyrightText: 'Built with the MERN stack.',
    socials: [
      { label: 'GitHub', href: 'https://github.com/PratikKumarDash95', icon: 'github' },
      { label: 'LinkedIn', href: 'https://linkedin.com', icon: 'linkedin' },
      { label: 'Instagram', href: 'https://www.instagram.com/pratik_dash_03/', icon: 'instagram' },
      { label: 'Facebook', href: 'https://www.facebook.com/pratik.dash.7315', icon: 'facebook' },
      { label: 'Email', href: 'mailto:pratikdash9938@gmail.com', icon: 'mail' },
    ],
  },
  coffee: {
    enabled: true,
    buttonLabel: 'Buy Me a Coffee',
    title: 'Fuel the Next Build',
    subtitle: 'If my work helped or inspired you, buy me a coffee via Razorpay.',
    unitPrice: 101,
    presets: [1, 3, 5],
  },
};

export const defaultProjects = [
  {
    title: 'AI Health Diagnoser',
    category: 'AI / ML',
    description:
      'AI-powered diagnostic assistant combining medical image analysis with NLP symptom screening behind a fast React interface.',
    highlights: [
      'Medical image classification pipeline using TensorFlow',
      'Symptom intake & NLP triage via FastAPI REST endpoints',
      'Responsive dashboard built for rapid review',
    ],
    tech: ['TensorFlow', 'NLP', 'React', 'FastAPI'],
    repoUrl: 'https://github.com/your-ai-health',
    liveUrl: '',
    featured: true,
    order: 1,
  },
  {
    title: 'IoT Smart Attendance',
    category: 'IoT',
    description:
      'RFID-based smart attendance system with real-time cloud logging, automated tracking, and structured Excel export.',
    highlights: [
      'ESP32 + MFRC522 contactless card scanning hardware',
      'Real-time Firebase synchronization & live status feed',
      'One-click attendance sheet export for faculty',
    ],
    tech: ['ESP32', 'MFRC522', 'Firebase', 'C++'],
    repoUrl: 'https://github.com/your-iot-attendance',
    liveUrl: '',
    featured: true,
    order: 2,
  },
  {
    title: 'NeoFuturistic Smart Lock',
    category: 'IoT',
    description:
      'Connected smart lock and environmental monitoring rig delivering instant security and air-quality alert notifications.',
    highlights: [
      'MQ gas & environment sensors integrated with ESP32',
      'Remote lock control interface in React',
      'Instant SMS/alert dispatch powered by Twilio',
    ],
    tech: ['ESP32', 'MQ Sensors', 'React', 'Twilio'],
    repoUrl: 'https://github.com/your-smart-lock',
    liveUrl: '',
    featured: true,
    order: 3,
  },
];

export const defaultCertifications = [
  { title: 'Achievement Certificate 01', issuer: 'Competition & Workshop', image: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758952/pratik-portfolio/cft1.png', category: 'Achievement', order: 1 },
  { title: 'Achievement Certificate 02', issuer: 'Competition & Workshop', image: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758953/pratik-portfolio/cft2.png', category: 'Achievement', order: 2 },
  { title: 'AI-Thon', issuer: 'Hackathon', image: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758945/pratik-portfolio/aithon.png', category: 'Hackathon', order: 3 },
  { title: 'Tri-Thon', issuer: 'Hackathon', image: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758982/pratik-portfolio/trithon.png', category: 'Hackathon', order: 4 },
  { title: 'NxtWave', issuer: 'NxtWave CCBP', image: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758975/pratik-portfolio/nxtwave.png', category: 'Training', order: 5 },
  { title: 'Cybersecurity Program', issuer: 'RF Cyber', image: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758979/pratik-portfolio/rfcyber.png', category: 'Certification', order: 6 },
  { title: 'Data Science Program', issuer: 'RF Data', image: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758981/pratik-portfolio/rfdata.png', category: 'Certification', order: 7 },
  { title: 'Recognition Badge', issuer: 'Event Participation', image: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758955/pratik-portfolio/d3.jpg', category: 'Recognition', order: 8 },
];
