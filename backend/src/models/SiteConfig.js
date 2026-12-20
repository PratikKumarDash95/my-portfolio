import mongoose from 'mongoose';

const navLinkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const capabilitySchema = new mongoose.Schema(
  {
    number: { type: String, default: '01', trim: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    stack: [{ type: String, trim: true }],
  },
  { _id: false }
);

const skillGroupSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    items: [{ type: String, trim: true }],
  },
  { _id: false }
);

const socialSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
    icon: {
      type: String,
      enum: ['github', 'linkedin', 'instagram', 'facebook', 'mail', 'globe', 'twitter'],
      default: 'globe',
    },
  },
  { _id: false }
);

const siteConfigSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    navbar: {
      ctaLabel: { type: String, default: 'Hire Me' },
      ctaHref: { type: String, default: '#contact' },
      links: { type: [navLinkSchema], default: [] },
    },
    hero: {
      headlineLine1: { type: String, default: 'BUILT TO' },
      headlineLine2: { type: String, default: 'SHIP' },
      subtitle: { type: String, default: '' },
      ctaLabel: { type: String, default: 'Hire Me' },
      ctaHref: { type: String, default: '#contact' },
      bgImage: { type: String, default: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758960/pratik-portfolio/hero-bg.jpg' },
      portraitImage: { type: String, default: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758977/pratik-portfolio/portrait.png' },
      showRedGlow: { type: Boolean, default: true },
    },
    work: {
      eyebrow: { type: String, default: 'What I Build' },
      title: { type: String, default: 'Engineering Focus' },
      description: { type: String, default: '' },
      capabilities: { type: [capabilitySchema], default: [] },
    },
    about: {
      eyebrow: { type: String, default: 'About' },
      name: { type: String, default: 'Pratik Kumar Dash' },
      bio1: { type: String, default: '' },
      bio2: { type: String, default: '' },
      university: { type: String, default: 'Centurion University (CUTM)' },
      location: { type: String, default: 'Bhubaneswar, Odisha, India' },
      universityLogo: { type: String, default: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758955/pratik-portfolio/cutm.png' },
      skillGroups: { type: [skillGroupSchema], default: [] },
    },
    projectsSection: {
      eyebrow: { type: String, default: 'Selected Work' },
      title: { type: String, default: 'Featured Projects' },
    },
    certificationsSection: {
      eyebrow: { type: String, default: 'Credentials' },
      title: { type: String, default: 'Certifications & Hackathons' },
      subtitle: { type: String, default: 'Click any credential to inspect it full-size.' },
    },
    contact: {
      eyebrow: { type: String, default: 'Contact' },
      title: { type: String, default: "Let's Build Together" },
      description: { type: String, default: '' },
      email: { type: String, default: 'pratikdash9938@gmail.com' },
      location: { type: String, default: 'Centurion University, Bhubaneswar, Odisha' },
    },
    footer: {
      brandName: { type: String, default: 'Pratik Kumar Dash' },
      copyrightText: { type: String, default: 'Built with the MERN stack.' },
      socials: { type: [socialSchema], default: [] },
    },
    coffee: {
      enabled: { type: Boolean, default: true },
      buttonLabel: { type: String, default: 'Buy Me a Coffee' },
      title: { type: String, default: 'Fuel the Next Build' },
      subtitle: { type: String, default: 'If my work helped or inspired you, buy me a coffee via Razorpay.' },
      unitPrice: { type: Number, default: 101, min: 10 },
      presets: { type: [Number], default: [1, 3, 5] },
    },
  },
  { timestamps: true }
);

export default mongoose.model('SiteConfig', siteConfigSchema);
