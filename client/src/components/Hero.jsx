import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export default function Hero() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 60, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 60, damping: 20 });

  const bgShiftX = useTransform(smoothX, [-1, 1], [-10, 10]);
  const bgShiftY = useTransform(smoothY, [-1, 1], [-6, 6]);
  const fgShiftX = useTransform(smoothX, [-1, 1], [10, -10]);

  const handleMouseMove = (event) => {
    const { currentTarget, clientX, clientY } = event;
    const rect = currentTarget.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((clientY - rect.top) / rect.height - 0.5) * 2;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      id="top"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex min-h-[100svh] w-full items-stretch overflow-hidden bg-[#050505] pt-[70px]"
    >
      {/* Layer 0: Studio laptop + crimson glow + ENGINEER background image */}
      <motion.div
        style={{ x: bgShiftX, y: bgShiftY }}
        className="pointer-events-none absolute inset-[-14px] z-0"
      >
        <img
          src="/hero-bg.jpg"
          alt=""
          className="h-full w-full object-cover object-[58%_center] sm:object-[54%_center]"
        />
      </motion.div>

      {/* Atmospheric vignette matching mockup contrast */}
      <div className="hero-vignette pointer-events-none absolute inset-0 z-[1]" />

      {/* Subtle warm red glow behind the left rim of the portrait */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[28%] top-[18%] z-[2] h-[460px] w-[460px] rounded-full bg-[#dc142c]/20 blur-[120px]"
      />

      {/* Layer 1: Transparent portrait cutout layered IN FRONT of ENGINEER & laptop */}
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        style={{ x: fgShiftX }}
        className="pointer-events-none absolute bottom-0 left-[52%] z-10 flex h-[56vh] w-full max-w-[1040px] -translate-x-1/2 items-end justify-center sm:left-[52%] sm:h-[70vh] md:left-[50%] md:h-[calc(100svh-112px)] lg:left-[49.5%] lg:h-[calc(100svh-104px)]"
      >
        <img
          src="/portrait.png"
          alt="Pratik Kumar Dash"
          className="h-full w-auto max-w-none select-none object-contain object-bottom drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
        />
      </motion.div>

      {/* Bottom edge feather so shirt bottom blends naturally into dark page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-[11] h-16 bg-gradient-to-t from-[#050505] via-[#050505]/30 to-transparent"
      />

      {/* Layer 2: Hero Headline & Primary Action */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-col justify-start px-6 pt-12 sm:pt-16 md:justify-start md:px-12 md:pt-[10vh] lg:px-16 lg:pt-[12vh]">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[340px] sm:max-w-[400px]"
        >
          <h1 className="font-display text-[clamp(2.9rem,5.4vw,4.9rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.025em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)]">
            BUILT TO
            <br />
            SHIP
          </h1>

          <p className="mt-4 text-[clamp(1rem,1.4vw,1.3rem)] font-normal leading-snug text-neutral-100 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
            Systems, APIs &amp; interfaces.
          </p>

          <a
            href="#contact"
            className="mt-6 inline-flex items-center justify-center rounded-[8px] bg-[#dc142c] px-7 py-3 text-[15px] font-semibold text-white shadow-[0_8px_30px_rgba(220,20,44,0.38)] transition-all duration-200 hover:bg-[#b91024] hover:shadow-[0_10px_36px_rgba(220,20,44,0.55)]"
          >
            Hire Me
          </a>
        </motion.div>
      </div>
    </section>
  );
}
