import { useCallback, useEffect, useRef, useState } from 'react';

import { motion, AnimatePresence } from 'framer-motion';

import { ArrowRight, ArrowUpRight, Github, X, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';

import Navbar from './components/Navbar.jsx';

import Hero from './components/Hero.jsx';

import ContactSection from './components/ContactSection.jsx';

import Footer from './components/Footer.jsx';

import CoffeeModal from './components/CoffeeModal.jsx';

import IntroSplash, { hasSeenIntro } from './components/IntroSplash.jsx';

import { fetchSiteData, resolveAssetUrl } from './api/client.js';

import { fallbackSiteConfig, fallbackCertifications } from './data/fallback.js';



const pages = ['/', '/work', '/about', '/certificates', '/contact'];



function pageFromPath(path) {

  const clean = path === '/' ? '/' : path.replace(/\/+$/, '');

  if (clean === '/projects') return '/work';

  return pages.includes(clean) ? clean : '/';

}



export function goTo(path) {

  if (window.location.pathname !== path) {

    window.history.pushState({}, '', path);

  }

  window.dispatchEvent(new PopStateEvent('popstate'));

}



const unsplash = (id) =>

  `https://images.unsplash.com/${id}?w=1200&q=80&auto=format&fit=crop`;



const projects = [

  {

    name: 'MediQuick',

    tag: 'HealthTech · AI Symptom Checker',

    desc: 'Doctor appointment platform with AI symptom guidance, instant consultations and SOS support.',

    img: unsplash('photo-1576091160399-112ba8d25d1d'),

    live: 'https://rakshakzip.in/',

    domain: 'rakshakzip.in',

    repo: 'https://github.com/PratikKumarDash95/mediquick-doctorappointment-with-AI-symptoms-cheaker',

    stack: ['React', 'Node.js', 'MongoDB', 'AI'],

  },

  {

    name: 'Plecify',

    tag: 'Campus Recruitment Platform',

    desc: 'Placement platform connecting students and recruiters with structured hiring workflows.',

    img: unsplash('photo-1521791136064-7986c2920216'),

    live: 'https://plecify.vercel.app/',

    domain: 'plecify.vercel.app',

    repo: 'https://github.com/PratikKumarDash95/plecify',

    stack: ['React', 'Spring Boot', 'REST APIs'],

  },

  {

    name: 'Kalpira',

    tag: 'AI Interview Coach',

    desc: 'AI-powered interview practice with real-time feedback to help candidates prepare with confidence.',

    img: unsplash('photo-1560250097-0b93528c311a'),

    live: 'https://kalpira.in/',

    domain: 'kalpira.in',

    repo: 'https://github.com/PratikKumarDash95/kalpira',

    stack: ['Next.js', 'TypeScript', 'Supabase', 'AI'],

  },

];



const clients = [

  {

    name: 'Raheman Perfumes',

    tag: 'E-commerce · Perfume Store',

    desc: 'Full online perfume shop with catalog, cart, checkout, order tracking and admin panel.',

    img: unsplash('photo-1541643600914-78b084683601'),

    live: 'https://rahemanperfumes.in/',

    domain: 'rahemanperfumes.in',

  },

  {

    name: 'Subhashree Ply Door',

    tag: 'Business Website · Ply & Doors',

    desc: 'Business website showcasing plywood and door products with enquiry flow for customers.',

    img: unsplash('photo-1509644851169-2acc08aa25b5'),

    live: 'https://subh-plydoor.onrender.com/',

    domain: 'subh-plydoor.onrender.com',

  },

];



const process = [

  { step: 'Step 1', title: 'Planning', text: 'Understanding the goal, users and scope before writing a single line.', img: unsplash('photo-1552664730-d307ca884978') },

  { step: 'Step 2', title: 'UI / UX Design', text: 'Clean, bold interfaces designed around real content and real users.', img: unsplash('photo-1581291518857-4e27b48ff24e') },

  { step: 'Step 3', title: 'Development', text: 'Frontend, backend, database and APIs built and tested end to end.', img: unsplash('photo-1498050108023-c5249f4df085') },

  { step: 'Step 4', title: 'Launch & Support', text: 'Smooth deployment, then fixes, features and security checks after go-live.', img: unsplash('photo-1551288049-bebda4e38f71') },

];



const devicon = (name, file) =>

  `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${name}/${file}.svg`;



const simple = (name) => `https://cdn.simpleicons.org/${name}/white`;



const skillGroups = [

  {

    label: 'Frontend',

    items: [

      { name: 'React', logo: devicon('react', 'react-original') },

      { name: 'Next.js', logo: devicon('nextjs', 'nextjs-original'), invert: true },

      { name: 'Tailwind CSS', logo: devicon('tailwindcss', 'tailwindcss-original') },

      { name: 'Framer Motion', logo: simple('framer') },

      { name: 'TypeScript', logo: devicon('typescript', 'typescript-original') },

    ],

  },

  {

    label: 'Backend',

    items: [

      { name: 'Node.js', logo: devicon('nodejs', 'nodejs-original') },

      { name: 'Express', logo: devicon('express', 'express-original'), invert: true },

      { name: 'MongoDB', logo: devicon('mongodb', 'mongodb-original') },

      { name: 'FastAPI', logo: devicon('fastapi', 'fastapi-original') },

      { name: 'Firebase', logo: devicon('firebase', 'firebase-plain') },

      { name: 'REST APIs', logo: simple('swagger') },

    ],

  },

  {

    label: 'AI & IoT',

    items: [

      { name: 'TensorFlow', logo: devicon('tensorflow', 'tensorflow-original') },

      { name: 'NLP', logo: simple('huggingface') },

      { name: 'ESP32', logo: simple('espressif') },

      { name: 'C++', logo: devicon('cplusplus', 'cplusplus-original') },

      { name: 'RFID', logo: simple('nfc') },

      { name: 'Twilio', logo: simple('twilio') },

    ],

  },

];



function Reveal({ children, delay = 0, className = '' }) {

  return (

    <motion.div

      initial={{ opacity: 0, y: 36 }}

      whileInView={{ opacity: 1, y: 0 }}

      viewport={{ once: true, amount: 0.2 }}

      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}

      className={className}

    >

      {children}

    </motion.div>

  );

}



function SectionHead({ eyebrow, title }) {

  return (

    <Reveal>

      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#dc142c]">

        <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#dc142c]" />

        {eyebrow}

      </p>

      <h2 className="mt-3 overflow-hidden font-display text-3xl font-extrabold uppercase leading-tight tracking-[-0.02em] text-white sm:text-5xl">

        <motion.span

          className="block"

          initial={{ y: '110%' }}

          whileInView={{ y: 0 }}

          viewport={{ once: true }}

          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}

        >

          {title}

        </motion.span>

      </h2>

    </Reveal>

  );

}



function BrowserCard({ item, delay = 0 }) {

  const ref = useRef(null);



  const onMove = (e) => {

    const el = ref.current;

    if (!el) return;

    const r = el.getBoundingClientRect();

    const x = (e.clientX - r.left) / r.width - 0.5;

    const y = (e.clientY - r.top) / r.height - 0.5;

    el.style.transform = `perspective(1100px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;

  };



  const onLeave = () => {

    if (ref.current) ref.current.style.transform = '';

  };



  return (

    <Reveal delay={delay}>

      <article

        ref={ref}

        onMouseMove={onMove}

        onMouseLeave={onLeave}

        className="group overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0d] transition-[transform,border-color,box-shadow] duration-300 hover:border-[#dc142c]/60 hover:shadow-[0_24px_60px_-20px_rgba(220,20,44,0.35)]"

      >

        <div className="flex items-center gap-2 border-b border-white/10 bg-[#08080a] px-4 py-2.5">

          <span className="h-2.5 w-2.5 rounded-full bg-[#dc142c]" />

          <span className="h-2.5 w-2.5 rounded-full bg-white/25" />

          <span className="h-2.5 w-2.5 rounded-full bg-white/25" />

          <span className="ml-3 flex-1 truncate rounded-md bg-white/[0.04] px-3 py-1 text-xs text-neutral-400">

            {item.domain}

          </span>

          <span className="rounded-full bg-[#dc142c] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">

            Live

          </span>

        </div>

        <div className="relative overflow-hidden">

          <img

            src={item.img}

            alt={item.name}

            loading="lazy"

            className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"

          />

          <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />

        </div>

        <div className="p-6">

          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#dc142c]">{item.tag}</p>

          <h3 className="mt-2 font-display text-2xl font-extrabold uppercase text-white">{item.name}</h3>

          <p className="mt-2 text-sm leading-relaxed text-neutral-400">{item.desc}</p>

          {item.stack && (

            <div className="mt-4 flex flex-wrap gap-2">

              {item.stack.map((s) => (

                <span key={s} className="rounded-full border border-white/12 px-3 py-1 text-[11px] font-medium text-neutral-300">

                  {s}

                </span>

              ))}

            </div>

          )}

          <div className="mt-6 flex flex-wrap gap-3">

            <a

              href={item.live}

              target="_blank"

              rel="noopener noreferrer"

              className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#b91024] hover:shadow-[0_0_24px_rgba(220,20,44,0.45)]"

            >

              Visit live site <ExternalLink className="h-4 w-4" />

            </a>

            {item.repo && (

              <a

                href={item.repo}

                target="_blank"

                rel="noopener noreferrer"

                className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-[#dc142c]/60"

              >

                <Github className="h-4 w-4" /> GitHub

              </a>

            )}

          </div>

        </div>

      </article>

    </Reveal>

  );

}



function NextStrip({ label, path }) {

  return (

    <button

      type="button"

      onClick={() => goTo(path)}

      className="group flex w-full items-center justify-between border-t border-white/10 px-6 py-10 text-left transition hover:bg-[#dc142c]/[0.06] md:px-12 lg:px-16"

    >

      <span>

        <span className="block text-xs font-semibold uppercase tracking-[0.28em] text-neutral-500">Next page</span>

        <span className="mt-1 block font-display text-2xl font-extrabold uppercase text-white sm:text-4xl">{label}</span>

      </span>

      <ArrowRight className="h-8 w-8 text-[#dc142c] transition-transform duration-300 group-hover:translate-x-2" />

    </button>

  );

}



function HomePage({ config, onOpenCoffee }) {

  const caps = config.work?.capabilities || fallbackSiteConfig.work.capabilities;



  return (

    <>

      <Hero data={config.hero} coffee={config.coffee} onOpenCoffee={onOpenCoffee} />

      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 md:px-12 lg:px-16">

        <SectionHead eyebrow="What I Build" title="Engineering Focus" />

        <div className="mt-12 divide-y divide-white/10 border-y border-white/10">

          {caps.map((c, i) => (

            <Reveal key={c.number} delay={i * 0.06}>

              <div className="group grid items-center gap-4 py-7 transition hover:bg-white/[0.02] md:grid-cols-12 md:px-4">

                <span className="font-display text-sm font-bold text-[#dc142c] md:col-span-1">{c.number}</span>

                <h3 className="font-display text-xl font-extrabold uppercase text-white sm:text-2xl md:col-span-4">{c.title}</h3>

                <p className="text-sm leading-relaxed text-neutral-400 md:col-span-4">{c.description}</p>

                <div className="flex flex-wrap gap-2 md:col-span-3 md:justify-end">

                  {c.stack.map((s) => (

                    <span key={s} className="rounded-full border border-white/12 px-3 py-1 text-[11px] text-neutral-300">{s}</span>

                  ))}

                </div>

              </div>

            </Reveal>

          ))}

        </div>

      </section>

      <section className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-6 md:px-12 lg:px-16">

        <SectionHead eyebrow="Featured" title="Live Work" />

        <div className="mt-12 grid gap-8 lg:grid-cols-2">

          <BrowserCard item={projects[0]} />

          <BrowserCard item={clients[0]} delay={0.1} />

        </div>

        <Reveal className="mt-12 text-center">

          <button

            type="button"

            onClick={() => goTo('/work')}

            className="inline-flex items-center gap-2 rounded-lg border border-[#dc142c]/50 px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#dc142c]"

          >

            See all work <ArrowUpRight className="h-4 w-4" />

          </button>

        </Reveal>

      </section>

      <NextStrip label="Work" path="/work" />

    </>

  );

}



function WorkPage() {

  return (

    <div className="pt-[60px] md:pt-[70px]">

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:px-12 lg:px-16">

        <SectionHead eyebrow="Selected Work" title="Projects" />

        <div className="mt-12 grid gap-8 lg:grid-cols-3">

          {projects.map((p, i) => (

            <BrowserCard key={p.name} item={p} delay={i * 0.08} />

          ))}

        </div>

      </section>

      <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 md:px-12 lg:px-16">

        <SectionHead eyebrow="Freelance" title="Client Work" />

        <div className="mt-12 grid gap-8 lg:grid-cols-3">

          {clients.map((c, i) => (

            <BrowserCard key={c.name} item={c} delay={i * 0.08} />

          ))}

          <Reveal delay={0.16}>

            <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#dc142c]/40 bg-[#0b0b0d] p-8 text-center">

              <p className="font-display text-2xl font-extrabold uppercase text-white">More clients coming</p>

              <p className="mt-3 text-sm text-neutral-400">Your business could be next.</p>

              <button

                type="button"

                onClick={() => goTo('/contact')}

                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#b91024]"

              >

                Start a project <ArrowRight className="h-4 w-4" />

              </button>

            </div>

          </Reveal>

        </div>

      </section>

      <section className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-6 md:px-12 lg:px-16">

        <SectionHead eyebrow="Process" title="How I Work" />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {process.map((p, i) => (

            <Reveal key={p.step} delay={i * 0.08}>

              <article className="group overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0d] transition hover:border-[#dc142c]/50">

                <div className="relative overflow-hidden">

                  <img src={p.img} alt={p.title} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" />

                  <span className="absolute bottom-3 left-3 rounded-full border border-[#dc142c]/60 bg-black/70 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#ff6b7f]">

                    {p.step}

                  </span>

                </div>

                <div className="p-5">

                  <h3 className="font-display text-lg font-extrabold uppercase text-white">{p.title}</h3>

                  <p className="mt-2 text-sm leading-relaxed text-neutral-400">{p.text}</p>

                </div>

              </article>

            </Reveal>

          ))}

        </div>

      </section>

      <NextStrip label="About" path="/about" />

    </div>

  );

}



function AboutPage({ config }) {

  const about = config.about || fallbackSiteConfig.about;

  const portrait = resolveAssetUrl(

    config.hero?.portraitImage ||

      'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758977/pratik-portfolio/portrait.png'

  );

  const cutmLogo = resolveAssetUrl(about.universityLogo);



  const education = [

    {

      level: 'B.Tech · Computer Science',

      place: 'Centurion University (CUTM)',

      meta: 'Bhubaneswar, Odisha',

      logo: cutmLogo,

    },

    { level: 'Class 12 · Higher Secondary', place: 'Tetrahedron College', meta: '' },

    { level: 'Class 10 · School', place: 'Saraswati Shishu Vidya Mandir', meta: 'Pattamundai' },

  ];



  return (

    <div className="pt-[60px] md:pt-[70px]">

      <section className="mx-auto grid max-w-[1440px] items-center gap-12 px-4 py-16 sm:px-6 md:px-12 lg:grid-cols-2 lg:px-16">

        <Reveal>

          <div className="portrait-card group relative overflow-hidden rounded-3xl border border-white/10 bg-[#070708]">

            <div className="portrait-bg absolute inset-0 transition-all duration-700 group-hover:scale-105" />

            <pre className="portrait-code absolute right-4 top-6 select-none text-[11px] leading-5 text-white/[0.13] transition-all duration-700 group-hover:-translate-y-2 group-hover:text-white/25">

              {'<div id="app">\n  <nav class="navbar">\n  <main>\n    <section id="work">\n    <section id="about">\n  </main>\n</div>'}

            </pre>

            <img

              src={portrait}

              alt="Pratik Kumar Dash"

              className="relative z-10 mx-auto h-[480px] w-auto object-contain object-bottom sm:h-[560px]"

            />

          </div>

        </Reveal>

        <div>

          <SectionHead eyebrow="About" title="Pratik Kumar Dash" />

          <Reveal delay={0.1}>

            <p className="mt-6 text-base leading-relaxed text-neutral-300">{about.bio1}</p>

            <p className="mt-4 text-base leading-relaxed text-neutral-400">{about.bio2}</p>

            <div className="mt-8 flex flex-wrap gap-3">

              <button

                type="button"

                onClick={() => goTo('/work')}

                className="inline-flex items-center gap-2 rounded-lg bg-[#dc142c] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#b91024]"

              >

                See my work <ArrowRight className="h-4 w-4" />

              </button>

              <button

                type="button"

                onClick={() => goTo('/contact')}

                className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-6 py-3 text-sm font-semibold text-white transition hover:border-[#dc142c]/60"

              >

                Hire me

              </button>

            </div>

          </Reveal>

        </div>

      </section>

      <section className="mx-auto max-w-[1440px] px-4 pb-16 sm:px-6 md:px-12 lg:px-16">

        <SectionHead eyebrow="Skills" title="Tech Stack" />

        <div className="mt-12 grid gap-6 lg:grid-cols-3">

          {skillGroups.map((g, gi) => (

            <Reveal key={g.label} delay={gi * 0.08}>

              <div className="h-full rounded-2xl border border-white/10 bg-[#0b0b0d] p-6">

                <h3 className="font-display text-lg font-extrabold uppercase text-white">{g.label}</h3>

                <div className="mt-6 grid grid-cols-3 gap-3">

                  {g.items.map((s, i) => (

                    <motion.div

                      key={s.name}

                      initial={{ opacity: 0, scale: 0.8 }}

                      whileInView={{ opacity: 1, scale: 1 }}

                      viewport={{ once: true }}

                      transition={{ duration: 0.45, delay: i * 0.06 }}

                      className="flex flex-col items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-2 py-4 text-center transition hover:-translate-y-1 hover:border-[#dc142c]/50 hover:shadow-[0_12px_30px_-12px_rgba(220,20,44,0.45)]"

                    >

                      <img

                        src={s.logo}

                        alt={s.name}

                        loading="lazy"

                        className={`h-10 w-10 object-contain ${s.invert ? 'invert' : ''}`}

                      />

                      <span className="text-[11px] font-medium leading-tight text-neutral-300">{s.name}</span>

                    </motion.div>

                  ))}

                </div>

              </div>

            </Reveal>

          ))}

        </div>

      </section>

      <section className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-6 md:px-12 lg:px-16">

        <SectionHead eyebrow="Education" title="Where I Studied" />

        <div className="relative mt-12 space-y-6 border-l border-white/10 pl-8 md:ml-4">

          {education.map((e, i) => (

            <Reveal key={e.place} delay={i * 0.08}>

              <div className="relative rounded-2xl border border-white/10 bg-[#0b0b0d] p-6 transition hover:border-[#dc142c]/50">

                <span className="absolute -left-[41px] top-8 h-4 w-4 rounded-full border-4 border-[#050505] bg-[#dc142c]" />

                <div className="flex flex-wrap items-center gap-5">

                  {e.logo && (

                    <img src={e.logo} alt="Centurion University logo" className="h-16 w-16 rounded-xl object-contain" />

                  )}

                  <div>

                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#dc142c]">{e.level}</p>

                    <h3 className="mt-1 font-display text-xl font-extrabold uppercase text-white sm:text-2xl">{e.place}</h3>

                    {e.meta && <p className="mt-1 text-sm text-neutral-400">{e.meta}</p>}

                  </div>

                </div>

              </div>

            </Reveal>

          ))}

        </div>

      </section>

      <NextStrip label="Certificates" path="/certificates" />

    </div>

  );

}



const certFilters = [

  { label: 'All', match: () => true },

  { label: 'Hackathons', match: (c) => /hackathon/i.test(c.category || c.issuer || '') },

  { label: 'Training', match: (c) => /training|certification/i.test(c.category || '') },

  { label: 'Achievements', match: (c) => /achievement|recognition/i.test(c.category || '') },

];



function CertificatesPage({ certifications }) {

  const [filter, setFilter] = useState('All');

  const [open, setOpen] = useState(-1);

  const active = certFilters.find((f) => f.label === filter) || certFilters[0];

  const list = certifications.filter(active.match);



  const step = (d) => setOpen((o) => (o + d + list.length) % list.length);



  return (

    <div className="pt-[60px] md:pt-[70px]">

      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 md:px-12 lg:px-16">

        <SectionHead eyebrow="Credentials" title="Certifications & Hackathons" />

        <Reveal delay={0.1}>

          <div className="mt-8 flex flex-wrap gap-3">

            {certFilters.map((f) => (

              <button

                key={f.label}

                type="button"

                onClick={() => setFilter(f.label)}

                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${

                  filter === f.label

                    ? 'bg-[#dc142c] text-white'

                    : 'border border-white/15 text-neutral-300 hover:border-[#dc142c]/60 hover:text-white'

                }`}

              >

                {f.label}

              </button>

            ))}

          </div>

        </Reveal>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {list.map((c, i) => (

            <Reveal key={`${c.title}-${i}`} delay={(i % 4) * 0.06}>

              <button

                type="button"

                onClick={() => setOpen(i)}

                className="group block w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0d] text-left transition hover:-translate-y-1 hover:border-[#dc142c]/60 hover:shadow-[0_20px_50px_-18px_rgba(220,20,44,0.4)]"

              >

                <div className="relative overflow-hidden">

                  <img

                    src={resolveAssetUrl(c.image)}

                    alt={c.title}

                    loading="lazy"

                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"

                  />

                  <div className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />

                </div>

                <div className="p-5">

                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#dc142c]">{c.issuer}</p>

                  <h3 className="mt-1 font-display text-base font-extrabold uppercase text-white">{c.title}</h3>

                </div>

              </button>

            </Reveal>

          ))}

        </div>

      </section>

      <NextStrip label="Contact" path="/contact" />

      <AnimatePresence>

        {open >= 0 && list[open] && (

          <motion.div

            initial={{ opacity: 0 }}

            animate={{ opacity: 1 }}

            exit={{ opacity: 0 }}

            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4"

            onClick={() => setOpen(-1)}

          >

            <button type="button" aria-label="Close" className="absolute right-5 top-5 rounded-full border border-white/20 p-2 text-white hover:border-[#dc142c]">

              <X className="h-5 w-5" />

            </button>

            <button

              type="button"

              aria-label="Previous"

              onClick={(e) => { e.stopPropagation(); step(-1); }}

              className="absolute left-3 rounded-full border border-white/20 p-2 text-white hover:border-[#dc142c] sm:left-6"

            >

              <ChevronLeft className="h-6 w-6" />

            </button>

            <motion.figure

              key={list[open].title}

              initial={{ opacity: 0, scale: 0.96 }}

              animate={{ opacity: 1, scale: 1 }}

              className="max-h-[86vh] max-w-4xl"

              onClick={(e) => e.stopPropagation()}

            >

              <img src={resolveAssetUrl(list[open].image)} alt={list[open].title} className="max-h-[76vh] w-full rounded-2xl object-contain" />

              <figcaption className="mt-4 text-center text-sm text-neutral-300">

                {list[open].title} · {list[open].issuer} · {open + 1}/{list.length}

              </figcaption>

            </motion.figure>

            <button

              type="button"

              aria-label="Next"

              onClick={(e) => { e.stopPropagation(); step(1); }}

              className="absolute right-3 rounded-full border border-white/20 p-2 text-white hover:border-[#dc142c] sm:right-6"

            >

              <ChevronRight className="h-6 w-6" />

            </button>

          </motion.div>

        )}

      </AnimatePresence>

    </div>

  );

}



function useWaterScroll(enabled) {

  useEffect(() => {

    if (!enabled) return undefined;

    if (window.matchMedia('(pointer: coarse)').matches) return undefined;

    let target = window.scrollY;

    let current = window.scrollY;

    let raf = 0;

    let running = false;



    const maxScroll = () =>

      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);



    const loop = () => {

      current += (target - current) * 0.07;

      if (Math.abs(target - current) < 0.5) {

        current = target;

        window.scrollTo(0, current);

        running = false;

        return;

      }

      window.scrollTo(0, current);

      raf = requestAnimationFrame(loop);

    };



    const onWheel = (e) => {

      if (e.ctrlKey || e.metaKey) return;

      if (document.body.style.overflow === 'hidden') return;

      e.preventDefault();

      const delta = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;

      target = Math.min(maxScroll(), Math.max(0, target + delta));

      if (!running) {

        running = true;

        current = window.scrollY;

        raf = requestAnimationFrame(loop);

      }

    };



    const sync = () => {

      if (!running) {

        target = window.scrollY;

        current = window.scrollY;

      }

    };



    window.addEventListener('wheel', onWheel, { passive: false });

    window.addEventListener('scroll', sync, { passive: true });



    return () => {

      window.removeEventListener('wheel', onWheel);

      window.removeEventListener('scroll', sync);

      cancelAnimationFrame(raf);

    };

  }, [enabled]);

}



export default function App() {

  const [config, setConfig] = useState(fallbackSiteConfig);

  const [certifications, setCertifications] = useState(fallbackCertifications);

  const [coffeeOpen, setCoffeeOpen] = useState(false);

  const [showIntro, setShowIntro] = useState(() => !hasSeenIntro());

  const [page, setPage] = useState(() => pageFromPath(window.location.pathname));



  useWaterScroll(!showIntro && !coffeeOpen);



  useEffect(() => {

    let alive = true;

    fetchSiteData().then((res) => {

      if (!alive) return;

      setConfig(res.config);

      if (res.certifications?.length) setCertifications(res.certifications);

    });

    return () => { alive = false; };

  }, []);



  useEffect(() => {

    const onPop = () => {

      setPage(pageFromPath(window.location.pathname));

      window.scrollTo(0, 0);

    };

    window.addEventListener('popstate', onPop);

    return () => window.removeEventListener('popstate', onPop);

  }, []);



  const preloadUrls = [

    'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758974/pratik-portfolio/logo.png',

    resolveAssetUrl(config.hero?.bgImage),

    resolveAssetUrl(config.hero?.portraitImage),

  ];



  return (

    <div className="min-h-screen bg-[#050505] text-white">

      {showIntro && <IntroSplash preloadUrls={preloadUrls} onDone={() => setShowIntro(false)} />}

      <Navbar page={page} onNavigate={goTo} />

      <AnimatePresence mode="wait">

        <motion.main

          key={page}

          initial={{ opacity: 0, y: 24 }}

          animate={{ opacity: 1, y: 0 }}

          exit={{ opacity: 0, y: -16 }}

          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}

        >

          {page === '/' && <HomePage config={config} onOpenCoffee={() => setCoffeeOpen(true)} />}

          {page === '/work' && <WorkPage />}

          {page === '/about' && <AboutPage config={config} />}

          {page === '/certificates' && <CertificatesPage certifications={certifications} />}

          {page === '/contact' && (

            <div className="pt-[60px] md:pt-[70px]">

              <ContactSection data={config.contact} />

              <NextStrip label="Home" path="/" />

            </div>

          )}

        </motion.main>

      </AnimatePresence>

      <Footer data={config.footer} coffee={config.coffee} onOpenCoffee={() => setCoffeeOpen(true)} />

      {config.coffee?.enabled !== false && (

        <CoffeeModal

          open={coffeeOpen}

          onClose={() => setCoffeeOpen(false)}

          config={config.coffee}

          ownerName={config.about?.name || 'Pratik Kumar Dash'}

        />

      )}

    </div>

  );

}
