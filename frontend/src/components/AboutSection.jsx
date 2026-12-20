import { motion } from 'framer-motion';
import { MapPin, GraduationCap } from 'lucide-react';
import { resolveAssetUrl } from '../api/client.js';

export default function AboutSection({ data }) {
  const skillGroups = data?.skillGroups || [];
  const universityLogo = resolveAssetUrl(
    data?.universityLogo || 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758955/pratik-portfolio/cutm.png'
  );

  return (
    <section
      id="about"
      className="relative border-t border-white/10 bg-[#08080a] py-14 sm:py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="grid gap-8 sm:gap-12 lg:grid-cols-12 lg:items-start lg:gap-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#dc142c] sm:text-xs">
              {data?.eyebrow || 'About'}
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-white sm:mt-3 sm:text-4xl md:text-5xl">
              {data?.name || 'Pratik Kumar Dash'}
            </h2>
            {data?.bio1 && (
              <p className="mt-4 text-sm leading-relaxed text-neutral-300 sm:mt-6 sm:text-base">{data.bio1}</p>
            )}
            {data?.bio2 && (
              <p className="mt-3 text-sm leading-relaxed text-neutral-400 sm:mt-4 sm:text-base">{data.bio2}</p>
            )}

            <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0d0d10] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2.5 text-sm font-medium text-white">
                  <GraduationCap className="h-4 w-4 shrink-0 text-[#dc142c]" />
                  <span>{data?.university || 'Centurion University (CUTM)'}</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm text-neutral-400">
                  <MapPin className="h-4 w-4 shrink-0 text-[#dc142c]" />
                  <span>{data?.location || 'Bhubaneswar, Odisha, India'}</span>
                </div>
              </div>
              {universityLogo && (
                <div className="flex h-12 shrink-0 items-center justify-center rounded-lg bg-white/95 px-3 py-1.5">
                  <img
                    src={universityLogo}
                    alt={data?.university || 'University'}
                    className="h-full w-auto object-contain"
                  />
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="grid gap-5 sm:grid-cols-2 lg:col-span-7"
          >
            {skillGroups.map((group, idx) => (
              <div
                key={`${group.label}-${idx}`}
                className="card-glow rounded-2xl border border-white/10 bg-[#0d0d10] p-6 transition-all duration-300"
              >
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#dc142c]">
                  {group.label}
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(group.items || []).map((skill) => (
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
