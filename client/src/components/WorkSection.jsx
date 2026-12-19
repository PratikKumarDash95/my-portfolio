import { motion } from 'framer-motion';

export default function WorkSection({ data }) {
  const capabilities = data?.capabilities || [];

  return (
    <section
      id="work"
      className="relative overflow-hidden border-t border-white/10 bg-[#050505] py-24 md:py-32"
    >
      <div className="red-ambient-divider pointer-events-none absolute inset-x-0 top-0 h-44" />

      <div className="relative mx-auto max-w-[1440px] px-6 md:px-12 lg:px-16">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#dc142c]">
              {data?.eyebrow || 'What I Build'}
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold uppercase tracking-[-0.02em] text-white sm:text-4xl md:text-5xl">
              {data?.title || 'Engineering Focus'}
            </h2>
          </div>
          {data?.description && (
            <p className="max-w-md text-sm leading-relaxed text-neutral-400 md:text-base">
              {data.description}
            </p>
          )}
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {capabilities.map((item, idx) => (
            <motion.article
              key={`${item.number}-${item.title}-${idx}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="card-glow group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0b0b0d] p-7 transition-all duration-300"
            >
              <div>
                <span className="font-display text-sm font-bold tracking-widest text-[#dc142c]">
                  {item.number}
                </span>
                <h3 className="mt-4 text-xl font-bold text-white transition-colors group-hover:text-white">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-400">{item.description}</p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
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
