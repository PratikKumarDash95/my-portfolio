import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Expand } from 'lucide-react';
import { resolveAssetUrl } from '../api/client.js';

export default function CertificationsSection({ section, certifications }) {
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <section
      id="certifications"
      className="relative border-t border-white/10 bg-[#08080a] py-14 sm:py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#dc142c]">
              {section?.eyebrow || 'Credentials'}
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-white sm:mt-3 sm:text-4xl md:text-5xl">
              {section?.title || 'Certifications & Hackathons'}
            </h2>
          </div>
          {section?.subtitle && (
            <p className="max-w-md text-sm text-neutral-400 md:text-base">{section.subtitle}</p>
          )}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-5 lg:grid-cols-4">
          {certifications.map((cert, idx) => (
            <motion.button
              type="button"
              key={cert._id || `${cert.image}-${idx}`}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.04 }}
              onClick={() => setSelected(cert)}
              className="card-glow group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d10] text-left transition-all duration-300"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-black p-2.5">
                <img
                  src={resolveAssetUrl(cert.image)}
                  alt={cert.title}
                  loading="lazy"
                  className="h-full w-full rounded-lg object-contain transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-black/70 text-white opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
                  <Expand className="h-4 w-4" />
                </span>
              </div>
              <div className="border-t border-white/10 px-4 py-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#dc142c]">
                  {cert.category}
                </p>
                <h3 className="mt-1 truncate text-sm font-semibold text-white">{cert.title}</h3>
                {cert.issuer && (
                  <p className="mt-0.5 truncate text-xs text-neutral-400">{cert.issuer}</p>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/88 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#0b0b0d] p-4 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close certificate preview"
                className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/80 text-white transition hover:border-[#dc142c] hover:bg-[#dc142c]"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="flex max-h-[75vh] items-center justify-center rounded-xl bg-black p-2">
                <img
                  src={resolveAssetUrl(selected.image)}
                  alt={selected.title}
                  className="max-h-[72vh] w-auto rounded-lg object-contain"
                />
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 px-2">
                <div>
                  <h3 className="text-lg font-bold text-white">{selected.title}</h3>
                  {selected.issuer && <p className="text-sm text-neutral-400">{selected.issuer}</p>}
                </div>
                <span className="rounded-md bg-[#dc142c]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#ff4d63]">
                  {selected.category}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
