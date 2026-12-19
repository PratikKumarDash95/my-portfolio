import { motion } from 'framer-motion';

export default function WorkSection({ data }) {
  const capabilities = data?.capabilities || [];

  return (
    <section
      id="work"
      className="relative overflow-hidden border-t border-white/10 bg-[#050505] py-14 sm:py-20 md:py-28"
    >
      <div className="red-ambient-divider pointer-events-none absolute inset-x-0 top-0 h-32 md:h-44" />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end md:gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#dc142c] sm:text-xs">
              {data?.eyebrow || 'What I Build'}
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-white sm:mt-3 sm:text-4xl md:text-5xl">
              {data?.title || 'Engineering Focus'}
            </h2>
          </div>
          {data?.description && (
            <p className="max-w-md text-sm leading-relaxed text-neutral-400 md:text-base">
              {data.description}
            </p>
          )}
        </div>

        <div className="mt-8 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {capabilities.map((item, idx) => (
            <motion.article
              key={`${item.number}-${item.title}-${idx}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="card-glow group flex flex-col justify-between rounded-xl border border-white/10 bg-[#0b0b0d] p-5 transition-all duration-300 sm:rounded-2xl sm:p-7"
            >
              <div>
                <span className="font-display text-xs font-bold tracking-widest text-[#dc142c] sm:text-sm">
                  {item.number}
                </span>
                <h3 className="mt-2.5 text-lg font-bold text-white transition-colors group-hover:text-white sm:mt-4 sm:text-xl">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-neutral-400 sm:mt-3 sm:text-sm">{item.description}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 sm:mt-6 sm:gap-2">
                {(item.stack || []).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs font-medium text-neutral-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
