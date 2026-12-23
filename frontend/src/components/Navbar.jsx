import { useState, useEffect } from 'react';

import { motion, AnimatePresence } from 'framer-motion';

import { Menu, X } from 'lucide-react';



export function CodeMark({ className = 'h-8 w-auto' }) {

  return (

    <img

      src="https://res.cloudinary.com/u6cowbaz/image/upload/v1797758974/pratik-portfolio/logo.png"

      alt="PD Logo"

      className={`object-contain select-none ${className}`}

    />

  );

}



const links = [

  { label: 'Home', path: '/' },

  { label: 'Work', path: '/work' },

  { label: 'About', path: '/about' },

  { label: 'Certificates', path: '/certificates' },

  { label: 'Contact', path: '/contact' },

];



export default function Navbar({ page, onNavigate }) {

  const [pastHero, setPastHero] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);



  useEffect(() => {

    const onScroll = () => {

      const heroH = window.innerHeight * 0.86;

      setPastHero(window.scrollY > heroH - 80);

    };

    onScroll();

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => window.removeEventListener('scroll', onScroll);

  }, [page]);



  const solid = page !== '/' || pastHero || menuOpen;



  const go = (path) => {

    setMenuOpen(false);

    onNavigate(path);

  };



  return (

    <header

      className={`fixed left-0 right-0 top-0 z-50 border-b transition-colors duration-500 ${

        solid ? 'border-white/10 bg-black' : 'border-transparent bg-transparent'

      }`}

    >

      <div className="mx-auto flex h-[60px] w-full max-w-[1440px] items-center justify-between px-4 sm:px-6 md:h-[70px] md:px-12 lg:px-16">

        <button

          type="button"

          onClick={() => go('/')}

          aria-label="Home"

          className="flex items-center gap-3 text-white transition-opacity hover:opacity-80"

        >

          <CodeMark className="h-8 w-auto md:h-9" />

        </button>

        <nav className="hidden items-center gap-8 md:flex lg:gap-12" aria-label="Primary">

          {links.map((link) => (

            <button

              key={link.path}

              type="button"

              onClick={() => go(link.path)}

              className={`relative py-2 text-[15px] font-medium tracking-[0.01em] transition-colors duration-200 hover:text-[#dc142c] ${

                page === link.path ? 'text-white' : 'text-neutral-300'

              }`}

            >

              {link.label}

              <span

                className={`absolute inset-x-0 -bottom-0.5 h-0.5 origin-left rounded bg-[#dc142c] transition-transform duration-300 ${

                  page === link.path ? 'scale-x-100' : 'scale-x-0'

                }`}

              />

            </button>

          ))}

        </nav>

        <div className="flex items-center gap-4">

          <button

            type="button"

            onClick={() => go('/contact')}

            className="hidden rounded-[8px] bg-[#dc142c] px-6 py-2.5 text-[15px] font-semibold text-white transition-all duration-200 hover:bg-[#b91024] hover:shadow-[0_0_24px_rgba(220,20,44,0.45)] md:inline-flex"

          >

            Hire Me

          </button>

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

            transition={{ duration: 0.25 }}

            className="overflow-hidden border-t border-white/10 bg-black md:hidden"

          >

            <div className="flex flex-col gap-1 px-6 py-4">

              {links.map((link, i) => (

                <button

                  key={link.path}

                  type="button"

                  onClick={() => go(link.path)}

                  className={`flex items-center justify-between rounded-lg px-3 py-3 text-left text-base font-medium transition hover:bg-white/5 hover:text-[#dc142c] ${

                    page === link.path ? 'text-[#ff6b7f]' : 'text-neutral-100'

                  }`}

                >

                  {link.label}

                  <span className="text-xs text-neutral-600">0{i + 1}</span>

                </button>

              ))}

              <button

                type="button"

                onClick={() => go('/contact')}

                className="mt-2 inline-flex items-center justify-center rounded-lg bg-[#dc142c] px-5 py-3 text-base font-semibold text-white transition hover:bg-[#b91024]"

              >

                Hire Me

              </button>

            </div>

          </motion.div>

        )}

      </AnimatePresence>

    </header>

  );

}
