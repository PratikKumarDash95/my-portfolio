import { motion } from 'framer-motion';
import { MapPin, GraduationCap } from 'lucide-react';
import { skillGroups } from '../data/fallback.js';

export default function AboutSection() {
  return (
    <section
      id="about"
      className="relative border-t border-white/10 bg-[#08080a] py-24 md:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="grid gap-14 lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#dc142c]">
              About
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold uppercase tracking-[-0.02em] text-white sm:text-4xl md:text-5xl">
              Pratik Kumar Dash
            </h2>
            <p className="mt-6 text-base leading-relaxed text-neutral-300">
              I&apos;m a full-stack developer building systems, APIs, and crisp web interfaces with
              the MERN stack — blending clean engineering fundamentals with applied AI and connected
              IoT hardware.
            </p>
            <p className="mt-4 text-base leading-relaxed text-neutral-400">
              From rapid hackathon prototypes to scalable web applications backed by MongoDB,
              Express, React, and Node.js, I care about software that feels sharp and ships
              reliably.
            </p>

            <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0d0d10] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 text-sm font-medium text-white">
                  <GraduationCap className="h-4 w-4 shrink-0 text-[#dc142c]" />
                  <span>Centurion University (CUTM)</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm text-neutral-400">
                  <MapPin className="h-4 w-4 shrink-0 text-[#dc142c]" />
                  <span>Bhubaneswar, Odisha, India</span>
                </div>
              </div>
              <div className="flex h-12 shrink-0 items-center justify-center rounded-lg bg-white/95 px-3 py-1.5">
                <img
                  src="/cutm.png"
                  alt="Centurion University"
                  className="h-full w-auto object-contain"
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="grid gap-5 sm:grid-cols-2 lg:col-span-7"
          >
            {skillGroups.map((group) => (
              <div
                key={group.label}
                className="card-glow rounded-2xl border border-white/10 bg-[#0d0d10] p-6 transition-all duration-300"
              >
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#dc142c]">
                  {group.label}
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm font-medium text-neutral-200 transition hover:border-[#dc142c]/60 hover:text-white"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
