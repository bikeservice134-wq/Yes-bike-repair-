import React, { useEffect, useRef, useState } from 'react';
import { Shield } from 'lucide-react';

export const AnimatedTrustedBanner: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeTag, setActiveTag] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      setProgress(1);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setProgress(1);
      return;
    }

    const duration = 1450;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3.2);
      setProgress(eased);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setProgress(1);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView]);

  // Subtle rotating spotlight highlight across the 3 metadata items
  useEffect(() => {
    if (!inView || isHovered) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setActiveTag((prev) => (prev + 1) % 3);
    }, 2600);

    return () => window.clearInterval(timer);
  }, [inView, isHovered]);

  const customersFormatted = (
    progress === 1 ? 100000 : Math.round((100000 * progress) / 1000) * 1000
  ).toLocaleString('en-IN');

  const metaItems = [
    {
      label: `${customersFormatted}+ Customers`,
      color: 'text-amber-800 dark:text-amber-300',
      dot: 'bg-amber-500',
      glow: 'bg-amber-400/15 dark:bg-amber-400/10',
    },
    {
      label: 'Verified Mechanics',
      color: 'text-emerald-700 dark:text-emerald-400',
      dot: 'bg-emerald-500',
      glow: 'bg-emerald-400/15 dark:bg-emerald-400/10',
    },
    {
      label: 'Trusted Doorstep Service',
      color: 'text-sky-700 dark:text-sky-400',
      dot: 'bg-sky-500',
      glow: 'bg-sky-400/15 dark:bg-sky-400/10',
    },
  ];

  return (
    <section
      ref={sectionRef}
      id="brands"
      className="scroll-mt-14 sm:scroll-mt-16 lg:scroll-mt-20 py-14 sm:py-20 lg:py-24 relative bg-white dark:bg-zinc-950 overflow-hidden border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      {/* Subtle drifting radial ambience */}
      <div
        aria-hidden="true"
        className="ybs-glow-drift-a pointer-events-none absolute -top-20 left-1/4 w-72 h-72 rounded-full bg-amber-400/[0.08] blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="ybs-glow-drift-b pointer-events-none absolute -bottom-20 right-1/4 w-72 h-72 rounded-full bg-emerald-400/[0.07] blur-[100px]"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto">
          {/* Eyebrow */}
          <p
            className={`inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold tracking-wide text-amber-800 dark:text-amber-300 mb-2.5 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <span className="relative inline-flex items-center justify-center">
              {inView && (
                <span
                  aria-hidden="true"
                  className="ybs-trust-shield-ring absolute inset-0 rounded-full ring-2 ring-amber-400/50 pointer-events-none"
                />
              )}
              <Shield className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 relative z-10" />
            </span>
            <span>Verified Doorstep Service</span>
          </p>

          {/* Headline with flowing gradient shimmer & live 100,000+ count-up */}
          <h2
            style={{ transitionDelay: inView ? '90ms' : '0ms' }}
            className={`text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-zinc-950 dark:text-white text-balance leading-[1.1] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            }`}
          >
            Trusted by{' '}
            <span className="ybs-text-shimmer inline-block tabular-nums text-transparent bg-clip-text bg-[linear-gradient(110deg,#92400e,#d97706,#ea580c,#f59e0b,#92400e)] dark:bg-[linear-gradient(110deg,#fde68a,#fbbf24,#f97316,#fde68a)] bg-[length:220%_100%]">
              {customersFormatted}+ Customers
            </span>
          </h2>

          {/* Center-outward animated divider bar */}
          <div
            aria-hidden="true"
            className="w-20 h-1 mx-auto mt-3.5 mb-4 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-500 origin-center transition-transform duration-700 delay-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: inView ? 'scaleX(1)' : 'scaleX(0)' }}
          />

          {/* Supporting copy with staggered entrance */}
          <p
            style={{ transitionDelay: inView ? '200ms' : '0ms' }}
            className={`text-base sm:text-lg text-zinc-800 dark:text-zinc-200 font-bold leading-snug max-w-2xl mx-auto mb-2 text-balance transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            Reliable two-wheeler care trusted by bike and scooter riders across Bengaluru.
          </p>
          <p
            style={{ transitionDelay: inView ? '290ms' : '0ms' }}
            className={`text-sm sm:text-base text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed max-w-2xl mx-auto transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            Transparent pricing and certified doorstep mechanics at your home, office, or roadside.
          </p>

          {/* Animated Unboxed Trust Metadata Strip */}
          <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`relative mt-6 py-2.5 px-4 inline-flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 text-xs sm:text-sm font-bold tabular-nums transition-all duration-700 delay-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            {/* Animated top & bottom hairlines */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-zinc-300 dark:via-zinc-700 to-transparent origin-center transition-transform duration-700 delay-300 ease-out"
              style={{ transform: inView ? 'scaleX(1)' : 'scaleX(0)' }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-zinc-300 dark:via-zinc-700 to-transparent origin-center transition-transform duration-700 delay-300 ease-out"
              style={{ transform: inView ? 'scaleX(1)' : 'scaleX(0)' }}
            />

            {metaItems.map((item, idx) => {
              const isHighlighted = activeTag === idx;
              return (
                <React.Fragment key={item.label.includes('Customers') ? 'customers' : item.label}>
                  <span
                    onMouseEnter={() => setActiveTag(idx)}
                    className={`relative inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-default ${
                      item.color
                    } ${isHighlighted ? `${item.glow} scale-[1.04]` : 'opacity-80 hover:opacity-100'}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-1.5 h-1.5 rounded-full ${item.dot} transition-transform duration-300 ${
                        isHighlighted ? 'scale-125' : 'scale-75 opacity-60'
                      }`}
                    />
                    <span>{item.label}</span>
                  </span>
                  {idx < metaItems.length - 1 && (
                    <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                      ·
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
