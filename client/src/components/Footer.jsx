import { Github, Linkedin, Instagram, Mail } from 'lucide-react';
import { CodeMark } from './Navbar.jsx';

const socials = [
  { label: 'GitHub', href: 'https://github.com', icon: Github },
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: Linkedin },
  { label: 'Instagram', href: 'https://instagram.com', icon: Instagram },
  { label: 'Email', href: 'mailto:pratikdash9938@gmail.com', icon: Mail },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050505] py-10">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-6 px-6 md:flex-row md:px-12 lg:px-16">
        <a href="#top" className="flex items-center gap-3 text-white transition hover:text-[#dc142c]">
          <CodeMark className="h-5 w-8" />
          <span className="text-sm font-semibold tracking-wide">Pratik Kumar Dash</span>
        </a>

        <p className="text-xs text-neutral-500">
          &copy; {new Date().getFullYear()} Pratik Kumar Dash. Built with the MERN stack.
        </p>

        <div className="flex items-center gap-3">
          {socials.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.label}
                href={item.href}
                target={item.href.startsWith('http') ? '_blank' : undefined}
                rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                aria-label={item.label}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.02] text-neutral-300 transition hover:border-[#dc142c]/60 hover:text-white"
              >
                <Icon className="h-4 w-4" />
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
