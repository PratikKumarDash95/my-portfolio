import { Coffee } from 'lucide-react';
import { resolveAssetUrl } from '../api/client.js';
import { handleNavClick, toCleanPath } from '../utils/nav.js';

export default function Hero({ data, coffee, onOpenCoffee }) {
  const line1 = data?.headlineLine1 ?? 'BUILT TO';
  const line2 = data?.headlineLine2 ?? 'SHIP';
  const subtitle = data?.subtitle ?? '';
  const coffeeLabel = coffee?.buttonLabel || 'Buy Me a Coffee';
  const coffeeEnabled = coffee?.enabled !== false;
  const ctaLabel = data?.ctaLabel ?? 'Hire Me';
  const ctaHref = data?.ctaHref ?? '#contact';
  const bgImage = resolveAssetUrl(
    data?.bgImage || 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758960/pratik-portfolio/hero-bg.jpg'
  );
  const portraitImage = resolveAssetUrl(
    data?.portraitImage || 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758977/pratik-portfolio/portrait.png'
  );
  const showRedGlow = data?.showRedGlow !== false;

  return (
    <section
      id="top"
      className="relative flex min-h-[86svh] w-full items-stretch overflow-hidden bg-[#050505] pt-[60px] sm:min-h-[100svh] md:pt-[70px]"
    >
      {/* Layer 0: Fixed studio laptop + crimson glow + ENGINEER background image */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <img
          src={bgImage}
          alt=""
          className="h-full w-full object-cover object-[58%_center] sm:object-[54%_center]"
        />
      </div>

      {/* Atmospheric vignette matching mockup contrast */}
      <div className="hero-vignette pointer-events-none absolute inset-0 z-[1]" />

      {/* Subtle warm red glow behind the left rim of the portrait */}
      {showRedGlow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[28%] top-[18%] z-[2] h-[460px] w-[460px] rounded-full bg-[#dc142c]/20 blur-[120px]"
        />
      )}

      {/* Layer 1: Fixed transparent portrait cutout layered IN FRONT of ENGINEER & laptop */}
      <div className="pointer-events-none absolute bottom-0 left-[52%] z-10 flex h-[50vh] w-full max-w-[1040px] -translate-x-1/2 items-end justify-center sm:h-[68vh] md:left-[50%] md:h-[calc(100svh-112px)] lg:left-[49.5%] lg:h-[calc(100svh-104px)]">
        <img
          src={portraitImage}
          alt="Pratik Kumar Dash"
          className="h-full w-auto max-w-none select-none object-contain object-bottom drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
        />
      </div>

      {/* Bottom edge feather so shirt bottom blends naturally into dark page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-[11] h-16 bg-gradient-to-t from-[#050505] via-[#050505]/30 to-transparent"
      />

      {/* Layer 2: Hero Headline & Primary Action */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-col justify-start px-4 pt-8 sm:px-6 sm:pt-14 md:px-12 md:pt-[10vh] lg:px-16 lg:pt-[12vh]">
        <div className="max-w-[260px] sm:max-w-[400px]">
          <h1 className="font-display text-[clamp(2.2rem,9vw,4.9rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.025em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
            {line1}
            {line2 && (
              <>
                <br />
                {line2}
              </>
            )}
          </h1>

          {subtitle && (
            <p className="mt-4 text-[clamp(1rem,1.4vw,1.3rem)] font-normal leading-snug text-neutral-100 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              {subtitle}
            </p>
          )}

          {coffeeEnabled && onOpenCoffee ? (
            <button
              type="button"
              onClick={onOpenCoffee}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-[8px] bg-[#dc142c] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(220,20,44,0.38)] transition-all duration-200 hover:bg-[#b91024] hover:shadow-[0_10px_36px_rgba(220,20,44,0.55)] sm:mt-6 sm:px-6 sm:py-3 sm:text-[15px]"
            >
              <Coffee className="h-4 w-4" />
              <span>{coffeeLabel}</span>
            </button>
          ) : (
            <a
              href={toCleanPath(ctaHref)}
              onClick={(e) => handleNavClick(e, ctaHref)}
              className="mt-6 inline-flex items-center justify-center rounded-[8px] bg-[#dc142c] px-7 py-3 text-[15px] font-semibold text-white shadow-[0_8px_30px_rgba(220,20,44,0.38)] transition-all duration-200 hover:bg-[#b91024] hover:shadow-[0_10px_36px_rgba(220,20,44,0.55)]"
            >
              {ctaLabel}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
