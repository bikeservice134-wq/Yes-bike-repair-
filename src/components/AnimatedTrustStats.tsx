import React, { useEffect, useRef, useState } from 'react';
import { Bike, Shield, Star } from 'lucide-react';

export const AnimatedTrustStats: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [progress, setProgress] = useState(0);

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

    const duration = 1350;
    const start = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setProgress(1);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView]);

  const rating = (4.8 * progress).toFixed(1);
  const reviewsCount = Math.round((5000 * progress) / 100) * 100;
  const fiveStarPct = Math.round(98 * progress);
  const ridersCount = Math.round((100000 * progress) / 1000) * 1000;
  const arrivalMins = Math.max(1, Math.round(30 * progress));

  return (
    <section
      ref={sectionRef}
      className="py-8 sm:py-10 bg-zinc-50 dark:bg-zinc-900/50 border-y border-zinc-200/80 dark:border-zinc-800/80 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {/* Stat 1: 4.8/5 Customer Rating */}
          <div
            style={{ transitionDelay: inView ? '0ms' : '0ms' }}
            className={`group relative overflow-hidden bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/70 dark:hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-start gap-3.5 ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            }`}
          >
            {/* Hover sheen */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-amber-400/[0.09] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"
            />
            <div className="relative w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-500 dark:text-amber-400 flex items-center justify-center shrink-0 ring-1 ring-amber-400/25 transition-transform duration-300 group-hover:scale-110">
              <Star
                className={`w-5 h-5 fill-amber-400 text-amber-400 ${
                  inView ? 'ybs-trust-star' : ''
                }`}
                aria-hidden="true"
              />
            </div>
            <div className="relative min-w-0 flex-1">
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Customer Rating
              </p>
              <p className="text-lg sm:text-xl font-black text-zinc-950 dark:text-white tracking-tight leading-snug tabular-nums mt-0.5">
                {progress === 1 ? '4.8' : rating} / 5
              </p>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1 tabular-nums">
                {(progress === 1 ? 5000 : reviewsCount).toLocaleString('en-IN')}+ Google reviews ·{' '}
                {progress === 1 ? 98 : fiveStarPct}% 5★
              </p>
            </div>
            {/* Bottom animated accent fill */}
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-amber-400 via-amber-500 to-orange-400 origin-left transition-transform duration-700 ease-out"
              style={{ transform: `scaleX(${progress * 0.96})` }}
            />
          </div>

          {/* Stat 2: 100,000+ Customers */}
          <div
            style={{ transitionDelay: inView ? '110ms' : '0ms' }}
            className={`group relative overflow-hidden bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/70 dark:hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-start gap-3.5 ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-amber-400/[0.09] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"
            />
            <div className="relative w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 ring-1 ring-amber-400/25 transition-transform duration-300 group-hover:scale-110 overflow-hidden">
              <Bike
                className={`w-5 h-5 ${inView ? 'ybs-trust-bike' : ''}`}
                aria-hidden="true"
              />
            </div>
            <div className="relative min-w-0 flex-1">
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Trusted Service
              </p>
              <p className="text-lg sm:text-xl font-black text-zinc-950 dark:text-white tracking-tight leading-snug tabular-nums mt-0.5">
                {(progress === 1 ? 100000 : ridersCount).toLocaleString('en-IN')}+ Riders
              </p>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1">
                Doorstep care · All brands
              </p>
            </div>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 origin-left transition-transform duration-700 ease-out"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>

          {/* Stat 3: Verified Mechanics */}
          <div
            style={{ transitionDelay: inView ? '220ms' : '0ms' }}
            className={`group relative overflow-hidden bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/70 dark:hover:border-amber-500/50 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-start gap-3.5 ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-amber-400/[0.09] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"
            />
            <div className="relative w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 ring-1 ring-amber-400/25 transition-transform duration-300 group-hover:scale-110">
              <span
                aria-hidden="true"
                className={`absolute inset-0 rounded-xl ring-2 ring-amber-400/45 pointer-events-none ${
                  inView ? 'ybs-trust-shield-ring' : 'opacity-0'
                }`}
              />
              <Shield className="w-5 h-5 relative z-10" aria-hidden="true" />
            </div>
            <div className="relative min-w-0 flex-1">
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Verified Mechanics
              </p>
              <p className="text-lg sm:text-xl font-black text-zinc-950 dark:text-white tracking-tight leading-snug tabular-nums mt-0.5">
                ~{progress === 1 ? 30 : arrivalMins} Min Arrival
              </p>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1">
                Certified pros · 30-day warranty
              </p>
            </div>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-emerald-500 via-amber-400 to-amber-500 origin-left transition-transform duration-700 ease-out"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
