import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Github, Database } from 'lucide-react';

const categories = ['All', 'AI / ML', 'IoT', 'Full-Stack'];

export default function ProjectsSection({ section, projects, source }) {
  const [activeCategory, setActiveCategory] = useState('All');

  const visibleProjects = useMemo(() => {
    if (activeCategory === 'All') return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  return (
    <section
      id="projects"
      className="relative border-t border-white/10 bg-[#050505] py-14 sm:py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#dc142c]">
                {section?.eyebrow || 'Selected Work'}
              </p>
              {source === 'mongodb' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  <Database className="h-3 w-3" />
                  Live MongoDB
                </span>
              )}
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-white sm:mt-3 sm:text-4xl md:text-5xl">
              {section?.title || 'Featured Projects'}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                    active
                      ? 'bg-[#dc142c] text-white shadow-[0_0_20px_rgba(220,20,44,0.35)]'
                      : 'border border-white/10 bg-white/[0.03] text-neutral-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:mt-12 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, idx) => (
              <motion.article
                key={project._id || project.title}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="card-glow group flex h-full flex-col justify-between rounded-xl border border-white/10 bg-[#0b0b0d] p-5 transition-all duration-300 sm:rounded-2xl sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="rounded-md bg-[#dc142c]/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#ff4d63]">
                      {project.category}
                    </span>
                    <span className="text-xs font-medium text-neutral-500">
                      0{idx + 1}
                    </span>
                  </div>

                  <h3 className="mt-5 text-2xl font-bold tracking-tight text-white">
                    {project.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                    {project.description}
                  </p>

                  {Array.isArray(project.highlights) && project.highlights.length > 0 && (
                    <ul className="mt-5 space-y-2 border-t border-white/10 pt-5 text-sm text-neutral-300">
                      {project.highlights.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#dc142c]" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-7">
                  <div className="flex flex-wrap gap-2">
                    {(project.tech || []).map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs font-medium text-neutral-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 flex items-center gap-4 border-t border-white/10 pt-5">
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-white transition hover:text-[#dc142c]"
                      >
                        <Github className="h-4 w-4" />
                        <span>Source Code</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#dc142c] transition hover:text-white"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {visibleProjects.length === 0 && (
          <div className="mt-10 rounded-2xl border border-dashed border-white/15 bg-[#0b0b0d] p-12 text-center">
            <p className="text-neutral-400">
              No projects tagged under <span className="text-white">{activeCategory}</span> yet.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory('All')}
              className="mt-4 rounded-lg bg-[#dc142c] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#b91024]"
            >
              Show All Projects
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
