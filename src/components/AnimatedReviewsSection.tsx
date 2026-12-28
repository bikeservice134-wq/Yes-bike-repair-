import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Quote,
  Shield,
  Star,
  Wrench,
} from 'lucide-react';

interface ReviewItem {
  id: string;
  vehicleBadge: string;
  locality: string;
  timeAgo: string;
  quote: string;
  initials: string;
  name: string;
  role: string;
}

const REVIEWS: ReviewItem[] = [
  {
    id: 'rahul-m',
    vehicleBadge: '🏍️ Royal Enfield',
    locality: 'Indiranagar',
    timeAgo: '2 days ago',
    quote:
      '"Absolutely brilliant service. The mechanic arrived on time and fixed my Classic 350\'s engine issue right in my parking lot. Very transparent pricing."',
    initials: 'RM',
    name: 'Rahul M.',
    role: 'Royal Enfield Owner',
  },
  {
    id: 'sneha-k',
    vehicleBadge: '🛵 Honda Activa',
    locality: 'Koramangala',
    timeAgo: '4 days ago',
    quote:
      '"So convenient! Didn\'t have to spend my weekend at the garage. The general service was quick, and my scooter feels as good as new."',
    initials: 'SK',
    name: 'Sneha K.',
    role: 'Honda Activa Rider',
  },
  {
    id: 'vikram-s',
    vehicleBadge: '🏁 KTM Duke',
    locality: 'HSR Layout',
    timeAgo: '1 week ago',
    quote:
      '"I was stuck with a dead battery in the middle of nowhere. Booked the jump start service, and they reached me in 15 mins. Lifesavers!"',
    initials: 'VS',
    name: 'Vikram S.',
    role: 'KTM Duke Owner',
  },
];

const SPOTLIGHT_DURATION_MS = 4500;

interface TiltState {
  index: number | null;
  rx: number;
  ry: number;
  gx: number;
  gy: number;
}

export const AnimatedReviewsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const [inView, setInView] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [ratingValue, setRatingValue] = useState(0);
  const [countValue, setCountValue] = useState(0);
  const [barProgress, setBarProgress] = useState(0);
  const [tilt, setTilt] = useState<TiltState>({
    index: null,
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
  });

  // Scroll entry trigger (once)
  useEffect(() => {
    const el = sectionRef.current;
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
      { threshold: 0.14 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Smooth ease-out counter roll-up for 4.8 rating, 5,000+ reviews, and 98% bar fill
  useEffect(() => {
    if (!inView) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setRatingValue(4.8);
      setCountValue(5000);
      setBarProgress(1);
      return;
    }

    const duration = 1350;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3.2);
      setRatingValue(Number((4.8 * eased).toFixed(1)));
      setCountValue(Math.round((5000 * eased) / 100) * 100);
      setBarProgress(eased);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setRatingValue(4.8);
        setCountValue(5000);
        setBarProgress(1);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView]);

  // Smooth spotlight auto-cycle across the 3 reviews
  useEffect(() => {
    if (!inView || isPaused) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setActiveIndex((prev) => (prev + 1) % REVIEWS.length);
    }, SPOTLIGHT_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [inView, isPaused]);

  const handleStep = (dir: -1 | 1) => {
    setActiveIndex((prev) => (prev + dir + REVIEWS.length) % REVIEWS.length);
  };

  const handleCardPointerMove = (
    e: React.MouseEvent<HTMLElement>,
    index: number
  ) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      index,
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 9,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const clearTilt = () => {
    setTilt({ index: null, rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      handleStep(delta < 0 ? 1 : -1);
    }
  };

  const activeReview = REVIEWS[activeIndex];

  return (
    <section
      ref={sectionRef}
      id="reviews"
      className="py-16 sm:py-24 relative bg-zinc-50 dark:bg-zinc-900/50 overflow-hidden border-t border-zinc-200 dark:border-zinc-800"
    >
      {/* Drifting ambient glow orbs */}
      <div className="ybs-glow-drift-a absolute top-1/2 -left-12 w-96 h-96 bg-amber-400/[0.1] rounded-full blur-[110px] pointer-events-none" />
      <div className="ybs-glow-drift-b absolute top-1/4 -right-12 w-96 h-96 bg-orange-400/[0.08] rounded-full blur-[110px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div
          className={`text-center mb-10 sm:mb-16 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
          }`}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 text-xs font-black tracking-wider uppercase mb-4 border border-amber-300/70 dark:border-amber-500/30 shadow-2xs">
            <Star
              className={`w-3.5 h-3.5 fill-current text-amber-500 dark:text-amber-400 ${
                inView ? 'ybs-star-twinkle' : ''
              }`}
            />{' '}
            Customer Reviews
          </div>

          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-zinc-950 dark:text-white mb-4 text-balance">
            Loved by Riders.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-700 via-amber-500 to-amber-700 dark:from-amber-300 dark:via-amber-400 dark:to-amber-300">
              Trusted Across Bengaluru.
            </span>
          </h2>
          <p className="text-base md:text-lg text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto font-medium">
            Real experiences from customers who chose expert doorstep service, transparent pricing, and zero workshop hassle.
          </p>

          {/* Animated Google Reviews Trust Bar with 98% 5-star fill meter */}
          <div className="mt-7 inline-flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2.5 sm:gap-5 lg:gap-6 py-3 px-5 lg:px-7 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-[0_8px_28px_-12px_rgba(0,0,0,0.12)] text-xs sm:text-[13px] font-semibold text-zinc-700 dark:text-zinc-300">
            <div className="flex items-center gap-2">
              <span className="text-base font-black text-zinc-950 dark:text-white tabular-nums min-w-[1.8rem] text-left">
                {ratingValue.toFixed(1)}
              </span>
              <div className="flex text-amber-500 dark:text-amber-400 gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 fill-current ${
                      inView ? 'ybs-star-pop' : 'opacity-0'
                    }`}
                    style={{ animationDelay: `${100 + i * 75}ms` }}
                  />
                ))}
              </div>
              <div className="hidden sm:flex items-center gap-1.5 ml-1">
                <div className="w-16 h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 origin-left"
                    style={{ transform: `scaleX(${barProgress * 0.98})` }}
                  />
                </div>
                <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                  {Math.round(98 * barProgress)}%
                </span>
              </div>
            </div>
            <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
            <span className="text-zinc-600 dark:text-zinc-300">
              From{' '}
              <strong className="text-zinc-950 dark:text-white tabular-nums">
                {countValue.toLocaleString('en-IN')}+ reviews
              </strong>{' '}
              on Google
            </span>
            <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> 100% Verified Customers
            </span>
          </div>
        </div>

        {/* Review Cards Deck with 3D Tilt, Animated Rim Glow & Gliding Spotlight */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch"
          onMouseLeave={() => {
            setIsPaused(false);
            clearTilt();
          }}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {REVIEWS.map((review, index) => {
            const isActive = activeIndex === index;
            const isTilted = tilt.index === index;

            const cardTransform = inView
              ? isTilted
                ? `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-10px) scale(1.03)`
                : isActive
                ? 'perspective(900px) translateY(-8px) scale(1.025)'
                : 'perspective(900px) translateY(0px) scale(0.985)'
              : 'perspective(900px) translateY(34px) scale(0.96)';

            return (
              <div
                key={review.id}
                style={{
                  transitionDelay: inView && !isTilted ? `${index * 90}ms` : '0ms',
                  transform: cardTransform,
                }}
                className={`relative rounded-[22px] sm:rounded-[28px] p-[1.5px] transition-all ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isTilted ? 'duration-150' : 'duration-500'
                } ${inView ? (isActive ? 'opacity-100 z-20' : 'opacity-90 hover:opacity-100 z-10') : 'opacity-0'}`}
              >
                {/* Animated glowing gradient border rim for the spotlighted card */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 rounded-[22px] sm:rounded-[28px] transition-opacity duration-500 ${
                    isActive
                      ? 'opacity-100 ybs-border-flow bg-[linear-gradient(120deg,#f59e0b,#fbbf24,#f97316,#fcd34d,#f59e0b)] bg-[length:260%_260%] shadow-[0_24px_56px_-18px_rgba(245,158,11,0.42)]'
                      : 'opacity-0'
                  }`}
                />

                <article
                  tabIndex={0}
                  onMouseEnter={() => {
                    setIsPaused(true);
                    setActiveIndex(index);
                  }}
                  onMouseMove={(e) => handleCardPointerMove(e, index)}
                  onMouseLeave={clearTilt}
                  onFocus={() => {
                    setIsPaused(true);
                    setActiveIndex(index);
                  }}
                  onBlur={() => {
                    setIsPaused(false);
                    clearTilt();
                  }}
                  onClick={() => setActiveIndex(index)}
                  className={`h-full bg-white dark:bg-zinc-900 p-5 sm:p-8 rounded-[20.5px] sm:rounded-[26.5px] border flex flex-col justify-between relative group overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 transition-colors duration-300 ${
                    isActive
                      ? 'border-transparent'
                      : 'border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-amber-400/60'
                  }`}
                >
                  {/* Cursor-tracking radial spotlight glow inside card */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                      isTilted ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{
                      background: `radial-gradient(280px circle at ${tilt.gx}% ${tilt.gy}%, rgba(251,191,36,0.16), transparent 65%)`,
                    }}
                  />

                  {/* Soft diagonal light sheen sweep on active change */}
                  {isActive && (
                    <span
                      key={`sheen-${activeIndex}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 ybs-card-sheen bg-gradient-to-tr from-transparent via-amber-300/20 to-transparent"
                    />
                  )}

                  {/* Oversized floating quote mark with gentle parallax */}
                  <div
                    className={`absolute top-5 right-5 pointer-events-none transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? 'text-amber-500/35 scale-115 -rotate-12 -translate-y-1'
                        : 'text-amber-500/15 group-hover:text-amber-500/30 group-hover:scale-105'
                    }`}
                  >
                    <Quote className="w-11 h-11 stroke-1 fill-current" />
                  </div>

                  <div className="relative z-10">
                    {/* Vehicle & Locality badges */}
                    <div className="flex flex-wrap items-center gap-2 mb-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold border transition-all duration-300 ${
                          isActive
                            ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 border-amber-400/70'
                            : 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-300/70 dark:border-amber-500/30'
                        }`}
                      >
                        {review.vehicleBadge}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-50 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 text-[11px] font-medium border border-zinc-200 dark:border-zinc-700">
                        <MapPin className="w-3 h-3 text-amber-500 dark:text-amber-400" />{' '}
                        {review.locality}
                      </span>
                    </div>

                    {/* Stable stars with continuous shimmer wave (zero flicker!) */}
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <div className="flex items-center gap-1 text-amber-500 dark:text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 fill-current transition-transform duration-300 ${
                              isActive ? 'ybs-star-wave' : ''
                            }`}
                            style={
                              isActive ? { animationDelay: `${i * 95}ms` } : undefined
                            }
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        {review.timeAgo}
                      </span>
                    </div>

                    {/* Quote text with crisp spotlight emphasis */}
                    <p
                      className={`font-medium text-base mb-6 leading-relaxed transition-colors duration-300 ${
                        isActive
                          ? 'text-zinc-900 dark:text-white'
                          : 'text-zinc-700 dark:text-zinc-200'
                      }`}
                    >
                      {review.quote}
                    </p>
                  </div>

                  {/* Author Footer */}
                  <div className="relative z-10 pt-5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`relative w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 border border-amber-500/60 text-zinc-950 font-black flex items-center justify-center text-sm shadow-sm shrink-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isActive
                            ? 'scale-110 -rotate-3 shadow-[0_8px_18px_rgba(245,158,11,0.38)]'
                            : 'group-hover:scale-105'
                        }`}
                      >
                        {review.initials}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-1.5">
                          {review.name}
                          <span
                            className="relative inline-flex items-center justify-center text-emerald-600 dark:text-emerald-400"
                            title="Verified Customer"
                          >
                            {isActive && (
                              <span
                                aria-hidden="true"
                                className="absolute inset-0 rounded-full bg-emerald-400/40 ybs-verified-ping pointer-events-none"
                              />
                            )}
                            <CheckCircle2 className="w-3.5 h-3.5 relative z-10" />
                          </span>
                        </h3>
                        <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                          {review.role}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`hidden sm:inline-flex text-[11px] font-bold px-2.5 py-0.5 rounded-full transition-colors duration-300 ${
                        isActive
                          ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-500/15 ring-1 ring-emerald-500/25'
                          : 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10'
                      }`}
                    >
                      Verified
                    </span>
                  </div>

                  {/* Animated bottom timeline bar for active spotlight card */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1 bg-zinc-100/80 dark:bg-zinc-800/70 overflow-hidden"
                  >
                    {isActive && (
                      <div
                        key={`progress-${activeIndex}-${isPaused ? 'hold' : 'run'}`}
                        className={`h-full bg-gradient-to-r from-amber-400 via-orange-500 to-amber-400 origin-left ${
                          isPaused ? 'w-full opacity-60' : 'ybs-review-progress'
                        }`}
                        style={
                          isPaused
                            ? undefined
                            : { animationDuration: `${SPOTLIGHT_DURATION_MS}ms` }
                        }
                      />
                    )}
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        {/* Sleek Prev / Dots / Next Controls */}
        <div
          className="mt-8 flex items-center justify-center gap-3.5"
          aria-label="Review spotlight controls"
        >
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Previous customer review"
            className="w-9 h-9 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:border-amber-400 hover:text-amber-600 dark:hover:text-amber-400 inline-flex items-center justify-center shadow-xs transition-all duration-200 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/80 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800 backdrop-blur-xs">
            {REVIEWS.map((review, index) => {
              const isActive = activeIndex === index;
              return (
                <button
                  key={`dot-${review.id}`}
                  type="button"
                  aria-label={`Highlight review by ${review.name}`}
                  aria-pressed={isActive}
                  onClick={() => {
                    setActiveIndex(index);
                    setIsPaused(false);
                  }}
                  className={`relative h-2 rounded-full overflow-hidden transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    isActive
                      ? 'w-9 bg-zinc-200 dark:bg-zinc-700'
                      : 'w-2 bg-zinc-300 dark:bg-zinc-700 hover:bg-amber-400/70'
                  }`}
                >
                  {isActive && (
                    <span
                      key={`dotfill-${activeIndex}-${isPaused ? 'hold' : 'run'}`}
                      className={`absolute inset-0 bg-gradient-to-r from-amber-400 to-orange-500 origin-left ${
                        isPaused ? 'scale-x-100' : 'ybs-review-progress'
                      }`}
                      style={
                        isPaused
                          ? undefined
                          : { animationDuration: `${SPOTLIGHT_DURATION_MS}ms` }
                      }
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Next customer review"
            className="w-9 h-9 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:border-amber-400 hover:text-amber-600 dark:hover:text-amber-400 inline-flex items-center justify-center shadow-xs transition-all duration-200 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <span className="sr-only" aria-live="polite">
            Highlighting review by {activeReview.name}
          </span>
        </div>

        {/* Bottom Trust Guarantees */}
        <div
          className={`mt-8 sm:mt-10 p-4 sm:p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 transition-all duration-700 delay-300 ease-out ${
            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 md:gap-6 text-xs font-bold text-zinc-700 dark:text-zinc-200">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-500 dark:text-amber-400" /> ~30 Min Arrival
            </span>
            <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
            <span className="inline-flex items-center gap-1.5">
              <Wrench className="w-4 h-4 text-amber-500 dark:text-amber-400" /> 100% Genuine Spares
            </span>
            <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
            <span className="inline-flex items-center gap-1.5">
              <Banknote className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Pay After Service
            </span>
            <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/45 border border-sky-200 dark:border-sky-500/30 text-sky-950 dark:text-sky-100">
              <Shield className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" /> 30-Day Service Warranty
            </span>
          </div>

          <a
            href="#home"
            className="group/cta inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-extrabold transition-all shadow-[0_4px_14px_rgba(245,158,11,0.3)] border border-amber-500/50 shrink-0 hover:-translate-y-0.5 active:translate-y-0"
          >
            Book Mechanic Now{' '}
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
          </a>
        </div>
      </div>
    </section>
  );
};
