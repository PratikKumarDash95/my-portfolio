import { Github, Linkedin, Instagram, Facebook, Mail, Globe, Twitter, Shield, Coffee } from 'lucide-react';
import { CodeMark } from './Navbar.jsx';
import { handleNavClick } from '../utils/nav.js';

const iconMap = {
  github: Github,
  linkedin: Linkedin,
  instagram: Instagram,
  facebook: Facebook,
  mail: Mail,
  twitter: Twitter,
  globe: Globe,
};

export default function Footer({ data, coffee, onOpenAdmin, onOpenCoffee }) {
  const brandName = data?.brandName || 'Pratik Kumar Dash';
  const copyrightText = data?.copyrightText || 'Built with the MERN stack.';
  const socials = data?.socials || [];

  return (
    <footer className="border-t border-white/10 bg-[#050505] py-10">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-6 px-6 md:flex-row md:px-12 lg:px-16">
        <a
          href="/"
          onClick={(e) => handleNavClick(e, '/')}
          className="flex items-center gap-3 text-white transition hover:text-[#dc142c]"
        >
          <CodeMark className="h-7 w-auto" />
          <span className="text-sm font-semibold tracking-wide">{brandName}</span>
        </a>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-neutral-500">
          <span>
            &copy; {new Date().getFullYear()} {brandName}. {copyrightText}
          </span>
          {coffee?.enabled !== false && onOpenCoffee && (
            <button
              type="button"
              onClick={onOpenCoffee}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#dc142c]/40 bg-[#dc142c]/15 px-2.5 py-1 text-[11px] font-semibold text-[#ff6b7f] transition hover:bg-[#dc142c] hover:text-white"
            >
              <Coffee className="h-3 w-3" />
              <span>{coffee?.buttonLabel || 'Buy Me a Coffee'}</span>
            </button>
          )}
          <a
            href="/admin"
            onClick={(e) => {
              if (onOpenAdmin) {
                e.preventDefault();
                onOpenAdmin();
              }
            }}
            className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[11px] font-medium text-neutral-500 transition hover:border-[#dc142c]/50 hover:text-white"
          >
            <Shield className="h-3 w-3" />
            <span>Admin</span>
          </a>
        </div>

        <div className="flex items-center gap-3">
          {socials.map((item, idx) => {
            const Icon = iconMap[item.icon] || Globe;
            return (
              <a
                key={`${item.label}-${idx}`}
                href={item.href}
                target={item.href?.startsWith('http') ? '_blank' : undefined}
                rel={item.href?.startsWith('http') ? 'noopener noreferrer' : undefined}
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
