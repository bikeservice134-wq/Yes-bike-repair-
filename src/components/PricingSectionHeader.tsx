import React, { useEffect, useRef, useState } from 'react';
import { Clock, Shield, Wallet, Wrench } from 'lucide-react';

const PRICING_PERKS = [
  {
    id: 'zero-advance',
    label: 'Zero Advance Booking',
    Icon: Wallet,
    iconColor: 'text-amber-600 dark:text-amber-400',
    textColor: 'text-zinc-800 dark:text-zinc-100',
    bgGlow: 'bg-amber-400/15 dark:bg-amber-400/12 ring-1 ring-amber-400/35',
  },
  {
    id: 'genuine-spares',
    label: 'Genuine OEM Spares & Oil',
    Icon: Wrench,
    iconColor: 'text-orange-600 dark:text-amber-300',
    textColor: 'text-zinc-800 dark:text-zinc-100',
    bgGlow: 'bg-orange-400/15 dark:bg-orange-400/12 ring-1 ring-orange-400/30',
  },
  {
    id: 'fast-arrival',
    label: '~30 Min Doorstep Arrival',
    Icon: Clock,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    textColor: 'text-emerald-700 dark:text-emerald-400 font-bold',
    bgGlow: 'bg-emerald-400/15 dark:bg-emerald-400/12 ring-1 ring-emerald-400/35',
  },
  {
    id: 'warranty',
    label: '30-Day Service Warranty',
    Icon: Shield,
    iconColor: 'text-sky-600 dark:text-sky-400',
    textColor: 'text-sky-700 dark:text-sky-400 font-bold',
    bgGlow: 'bg-sky-400/15 dark:bg-sky-400/12 ring-1 ring-sky-400/35',
  },
];

export const PricingSectionHeader: React.FC = () => {
  const headerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const el = headerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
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
    if (!inView || isHovered) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setActiveIdx((prev) => (prev + 1) % PRICING_PERKS.length);
    }, 2600);

    return () => window.clearInterval(timer);
  }, [inView, isHovered]);

  return (
    <div ref={headerRef} className="text-center max-w-4xl mx-auto mb-10 sm:mb-14">
      {/* Eyebrow Badge */}
      <div
        className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50/90 dark:bg-amber-500/12 border border-amber-300/75 dark:border-amber-500/30 shadow-[0_2px_12px_-4px_rgba(245,158,11,0.3)] mb-4 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-70" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <span className="text-xs sm:text-[13px] font-bold tracking-wide text-amber-900 dark:text-amber-300">
          Transparent Doorstep Pricing
        </span>
        <span aria-hidden="true" className="text-amber-400 dark:text-amber-500/60">·</span>
        <span className="text-xs sm:text-[13px] font-extrabold text-emerald-700 dark:text-emerald-400">
          Pay After Service
        </span>
      </div>

      {/* Main Heading with flowing amber-gold shimmer */}
      <h2
        style={{ transitionDelay: inView ? '90ms' : '0ms' }}
        className={`text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-zinc-950 dark:text-white text-balance leading-[1.08] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
      >
        Bike &amp; Scooter{' '}
        <span className="ybs-text-shimmer inline-block text-transparent bg-clip-text bg-[linear-gradient(110deg,#92400e,#d97706,#ea580c,#f59e0b,#92400e)] dark:bg-[linear-gradient(110deg,#fde68a,#fbbf24,#f97316,#fde68a)] bg-[length:220%_100%]">
          Service Packages
        </span>
      </h2>

      {/* Expanding gradient accent divider */}
      <div
        aria-hidden="true"
        className="w-20 h-1 mx-auto mt-4 mb-4 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-500 origin-center transition-transform duration-700 delay-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: inView ? 'scaleX(1)' : 'scaleX(0)' }}
      />

      {/* Subtitle */}
      <p
        style={{ transitionDelay: inView ? '190ms' : '0ms' }}
        className={`text-sm sm:text-base md:text-lg text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto font-medium leading-relaxed text-balance transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        Doorstep care for commuter bikes, scooters, and Royal Enfield motorcycles across Bengaluru.
      </p>

      {/* Structured 4-Item Trust Strip (2×2 on mobile, single row on desktop) */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{ transitionDelay: inView ? '280ms' : '0ms' }}
        className={`mt-6 relative inline-grid grid-cols-2 lg:flex lg:flex-nowrap items-center justify-center gap-2 sm:gap-2.5 lg:gap-1.5 p-2 sm:p-2.5 rounded-2xl bg-zinc-50/95 dark:bg-zinc-900/90 border border-zinc-200/90 dark:border-zinc-800 shadow-[0_8px_28px_-14px_rgba(0,0,0,0.12)] max-w-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        {PRICING_PERKS.map((perk, idx) => {
          const Icon = perk.Icon;
          const isActive = activeIdx === idx;
          return (
            <React.Fragment key={perk.id}>
              <div
                onMouseEnter={() => setActiveIdx(idx)}
                className={`inline-flex items-center justify-center sm:justify-start lg:justify-center gap-1.5 px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-default ${
                  perk.textColor
                } ${
                  isActive
                    ? `${perk.bgGlow} scale-[1.03] shadow-xs`
                    : 'hover:bg-white dark:hover:bg-zinc-800/80 opacity-85 hover:opacity-100'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-300 ${perk.iconColor} ${
                    isActive ? 'scale-110' : ''
                  }`}
                  aria-hidden="true"
                />
                <span>{perk.label}</span>
              </div>
              {idx < PRICING_PERKS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="hidden lg:inline-block w-px h-4 bg-zinc-200 dark:bg-zinc-700/80 shrink-0"
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
