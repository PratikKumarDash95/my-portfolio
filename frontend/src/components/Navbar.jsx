import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';

export function CodeMark({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 40 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12.5 5.5L3.5 14L12.5 22.5M27.5 5.5L36.5 14L27.5 22.5M22.8 3.5L17.2 24.5"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Navbar({ data }) {
  const links = data?.links || [];
  const ctaLabel = data?.ctaLabel || 'Hire Me';
  const ctaHref = data?.ctaHref || '#contact';

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? 'border-white/10 bg-[#060606]/90 backdrop-blur-md'
          : 'border-transparent bg-transparent backdrop-blur-none'
      }`}
    >
      <div className="mx-auto flex h-[60px] w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 md:h-[70px] md:px-12 lg:px-16">
        <a
          href="#top"
          aria-label="Home"
          className="flex items-center gap-3 text-white transition-opacity hover:opacity-80"
        >
          <CodeMark className="h-5 w-7 md:h-6 md:w-9" />
        </a>

        <nav className="hidden items-center gap-10 md:flex lg:gap-14" aria-label="Primary">
          {links.map((link) => (
            <a
              key={`${link.label}-${link.href}`}
              href={link.href}
              className="text-[15px] font-medium tracking-[0.01em] text-neutral-100 transition-colors duration-200 hover:text-[#dc142c]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <a
            href={ctaHref}
            className="hidden rounded-[8px] bg-[#dc142c] px-6 py-2.5 text-[15px] font-semibold text-white transition-all duration-200 hover:bg-[#b91024] hover:shadow-[0_0_24px_rgba(220,20,44,0.45)] md:inline-flex"
          >
            {ctaLabel}
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-white md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-white/10 bg-[#08080a] md:hidden"
          >
            <div className="flex flex-col gap-1 px-6 py-4">
              {links.map((link) => (
                <a
                  key={`${link.label}-${link.href}`}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-base font-medium text-neutral-100 transition hover:bg-white/5 hover:text-[#dc142c]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={ctaHref}
                onClick={() => setMenuOpen(false)}
                className="mt-2 inline-flex items-center justify-center rounded-lg bg-[#dc142c] px-5 py-2.5 text-base font-semibold text-white transition hover:bg-[#b91024]"
              >
                {ctaLabel}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
