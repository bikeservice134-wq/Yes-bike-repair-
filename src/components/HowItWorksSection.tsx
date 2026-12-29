import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Smartphone,
  Wallet,
  Wrench,
} from 'lucide-react';

interface HowItWorksStep {
  number: string;
  label: string;
  tag: string;
  title: string;
  description: string;
  perk: string;
  featured?: boolean;
  icon: React.FC<{ className?: string }>;
  accent: {
    topBar: string;
    badge: string;
    tagText: string;
    iconBox: string;
    borderHover: string;
    activeRing: string;
    check: string;
    perkBg: string;
    glow: string;
    watermark: string;
  };
}

const STEPS: HowItWorksStep[] = [
  {
    number: '01',
    label: 'Step 01',
    tag: 'Under 60 sec',
    title: '1. Book Online',
    description:
      'Select your bike or scooter service package and submit your booking online in under 60 seconds.',
    perk: 'Zero advance payment',
    icon: Smartphone,
    accent: {
      topBar: 'from-amber-400 via-amber-500 to-orange-400',
      badge:
        'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-300/70 dark:border-amber-500/30',
      tagText: 'text-zinc-500 dark:text-zinc-400',
      iconBox:
        'from-amber-100 via-amber-50 to-white dark:from-amber-500/20 dark:via-amber-500/10 dark:to-zinc-800 text-amber-700 dark:text-amber-300 border-amber-300/80 dark:border-amber-500/35 shadow-amber-500/15',
      borderHover: 'hover:border-amber-400/90 dark:hover:border-amber-500/60',
      activeRing:
        'border-amber-400 dark:border-amber-400/80 shadow-[0_20px_46px_-18px_rgba(245,158,11,0.34)]',
      check: 'text-emerald-600 dark:text-emerald-400',
      perkBg:
        'bg-emerald-50/75 dark:bg-emerald-500/10 border-emerald-200/70 dark:border-emerald-500/20 text-zinc-800 dark:text-zinc-200',
      glow: 'bg-amber-400/15',
      watermark: 'text-amber-500/[0.08] dark:text-amber-400/[0.07]',
    },
  },
  {
    number: '02',
    label: 'Step 02',
    tag: 'Flexible slots',
    title: '2. Choose Your Preferred Time',
    description:
      "Enter your address in Bengaluru and select a convenient time slot. We'll assign a professional mechanic to your booking.",
    perk: 'All Bengaluru locations',
    icon: Calendar,
    accent: {
      topBar: 'from-sky-400 via-sky-500 to-cyan-400',
      badge:
        'bg-sky-50 dark:bg-sky-500/15 text-sky-800 dark:text-sky-300 border-sky-300/70 dark:border-sky-500/30',
      tagText: 'text-zinc-500 dark:text-zinc-400',
      iconBox:
        'from-sky-100 via-sky-50 to-white dark:from-sky-500/20 dark:via-sky-500/10 dark:to-zinc-800 text-sky-700 dark:text-sky-300 border-sky-300/80 dark:border-sky-500/35 shadow-sky-500/15',
      borderHover: 'hover:border-sky-400/90 dark:hover:border-sky-500/60',
      activeRing:
        'border-sky-400 dark:border-sky-400/80 shadow-[0_20px_46px_-18px_rgba(14,165,233,0.32)]',
      check: 'text-sky-600 dark:text-sky-400',
      perkBg:
        'bg-sky-50/75 dark:bg-sky-500/10 border-sky-200/70 dark:border-sky-500/20 text-zinc-800 dark:text-zinc-200',
      glow: 'bg-sky-400/15',
      watermark: 'text-sky-500/[0.08] dark:text-sky-400/[0.07]',
    },
  },
  {
    number: '03',
    label: 'Step 03',
    tag: 'Doorstep care',
    title: '3. Get Service at Your Doorstep',
    description:
      'Our mechanic arrives at your home, office, or preferred location and completes the service. Any additional parts required will be charged separately with your approval.',
    perk: 'Approval before extra parts',
    featured: true,
    icon: Wrench,
    accent: {
      topBar: 'from-amber-400 via-yellow-300 to-orange-500',
      badge:
        'bg-amber-400/15 text-amber-300 border-amber-400/40',
      tagText: 'text-emerald-300',
      iconBox:
        'from-amber-400/25 via-amber-500/15 to-white/5 text-amber-300 border-amber-400/45 shadow-amber-500/25',
      borderHover: 'hover:border-amber-300',
      activeRing:
        'border-amber-300 shadow-[0_24px_54px_-16px_rgba(245,158,11,0.45)]',
      check: 'text-emerald-400',
      perkBg:
        'bg-white/[0.06] border-white/15 text-zinc-100',
      glow: 'bg-amber-400/20',
      watermark: 'text-amber-300/[0.09]',
    },
  },
  {
    number: '04',
    label: 'Step 04',
    tag: 'After completion',
    title: '4. Pay Your Way',
    description:
      'Pay conveniently using UPI, credit/debit card, net banking, or cash. Receive your service bill after completion.',
    perk: 'Digital service bill included',
    icon: Wallet,
    accent: {
      topBar: 'from-emerald-400 via-emerald-500 to-teal-400',
      badge:
        'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-300/70 dark:border-emerald-500/30',
      tagText: 'text-zinc-500 dark:text-zinc-400',
      iconBox:
        'from-emerald-100 via-emerald-50 to-white dark:from-emerald-500/20 dark:via-emerald-500/10 dark:to-zinc-800 text-emerald-700 dark:text-emerald-300 border-emerald-300/80 dark:border-emerald-500/35 shadow-emerald-500/15',
      borderHover: 'hover:border-emerald-400/90 dark:hover:border-emerald-500/60',
      activeRing:
        'border-emerald-400 dark:border-emerald-400/80 shadow-[0_20px_46px_-18px_rgba(16,185,129,0.32)]',
      check: 'text-emerald-600 dark:text-emerald-400',
      perkBg:
        'bg-emerald-50/75 dark:bg-emerald-500/10 border-emerald-200/70 dark:border-emerald-500/20 text-zinc-800 dark:text-zinc-200',
      glow: 'bg-emerald-400/15',
      watermark: 'text-emerald-500/[0.08] dark:text-emerald-400/[0.07]',
    },
  },
];

export const HowItWorksSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || isPaused) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setActiveStep((prev) => (prev + 1) % STEPS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [inView, isPaused]);

  const progressWidth = `${((activeStep + 0.5) / STEPS.length) * 100}%`;

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="py-14 sm:py-20 md:py-24 relative bg-zinc-50/90 dark:bg-zinc-900/50 overflow-hidden border-t border-zinc-200/80 dark:border-zinc-800/80"
    >
      {/* Subtle decorative radial lights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[820px] h-[380px] bg-amber-400/[0.07] blur-[130px] rounded-full"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[10%] w-64 h-64 bg-emerald-400/[0.06] blur-[100px] rounded-full"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div
          className={`text-center max-w-3xl mx-auto mb-10 sm:mb-14 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/15 border border-amber-300/70 dark:border-amber-500/30 text-[11px] sm:text-xs font-bold tracking-wide text-amber-800 dark:text-amber-300 mb-3 shadow-2xs">
            <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500" />
            </span>
            Simple &amp; Hassle-Free
          </span>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-zinc-950 dark:text-white text-balance leading-[1.1]">
            How It{' '}
            <span className="ybs-text-shimmer text-transparent bg-clip-text bg-[linear-gradient(110deg,#92400e_0%,#d97706_38%,#f59e0b_52%,#b45309_74%,#92400e_100%)] dark:bg-[linear-gradient(110deg,#fde68a_0%,#fbbf24_36%,#ffffff_50%,#fbbf24_66%,#f59e0b_100%)] bg-[length:220%_100%]">
              Works
            </span>
          </h2>

          <div
            className={`h-1 mx-auto mt-3.5 mb-4 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-500 transition-all duration-700 delay-150 ${
              inView ? 'w-20 opacity-100' : 'w-4 opacity-0'
            }`}
            aria-hidden="true"
          />

          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 font-medium leading-relaxed">
            Get your bike serviced in four simple steps without stepping out of your home.
          </p>
        </div>

        {/* 4 Step Cards Grid with Animated Connecting Track */}
        <div
          className="relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Desktop Animated Timeline Progress Bar */}
          <div
            className="hidden lg:block absolute top-[100px] left-[8%] right-[8%] h-1 rounded-full bg-zinc-200/80 dark:bg-zinc-800/90 overflow-hidden z-0"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-sky-400 to-emerald-400 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-[0_0_12px_rgba(245,158,11,0.5)]"
              style={{ width: inView ? progressWidth : '0%' }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 xl:gap-7 relative z-10 items-stretch">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isActive = activeStep === idx;
              const isFeatured = Boolean(step.featured);

              return (
                <div
                  key={step.number}
                  className="relative flex"
                  style={{ transitionDelay: `${idx * 90}ms` }}
                  onMouseEnter={() => setActiveStep(idx)}
                  onFocus={() => setActiveStep(idx)}
                >
                  {/* Step Card */}
                  <div
                    className={`w-full group relative rounded-2xl sm:rounded-3xl p-5 sm:p-6 flex flex-col overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                    } ${
                      isFeatured
                        ? 'bg-gradient-to-b from-[#171511] via-[#11100E] to-[#0C0B0A] dark:from-[#1B1813] dark:via-zinc-900 dark:to-zinc-950 border-2'
                        : 'bg-white dark:bg-zinc-900 border'
                    } ${
                      isActive
                        ? `${step.accent.activeRing} -translate-y-1.5`
                        : isFeatured
                          ? 'border-amber-400/75 shadow-[0_14px_36px_-14px_rgba(245,158,11,0.28)] hover:-translate-y-1.5'
                          : `border-zinc-200/90 dark:border-zinc-800 shadow-[0_10px_30px_-14px_rgba(0,0,0,0.08)] ${step.accent.borderHover} hover:-translate-y-1.5 hover:shadow-[0_20px_42px_-16px_rgba(0,0,0,0.12)]`
                    }`}
                  >
                    {/* Top Accent Hairline */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-0 top-0 ${
                        isFeatured ? 'h-1.5 ybs-border-flow bg-[linear-gradient(90deg,#f59e0b,#fde047,#f97316,#fbbf24,#f59e0b)] bg-[length:260%_100%]' : `h-1 bg-gradient-to-r ${step.accent.topBar}`
                      }`}
                    />

                    {/* Ambient Corner Glow */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute -top-16 -right-16 w-40 h-40 rounded-full blur-3xl transition-opacity duration-500 ${step.accent.glow} ${
                        isActive ? 'opacity-100' : 'opacity-40 group-hover:opacity-90'
                      }`}
                    />

                    {/* Subtle Editorial Step Watermark */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none select-none absolute -bottom-3 right-3 text-6xl font-black tracking-tighter leading-none tabular-nums transition-transform duration-500 ${step.accent.watermark} ${
                        isActive ? 'scale-105 -translate-y-1' : 'group-hover:scale-105'
                      }`}
                    >
                      {step.number}
                    </span>

                    {/* Step Pill & Time/Slot Metadata */}
                    <div className="relative z-10 flex items-center justify-between gap-2 mb-5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10.5px] font-black tracking-wider uppercase ${step.accent.badge}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 transition-transform duration-300 ${
                            isActive ? 'scale-125 animate-pulse bg-current' : 'bg-current opacity-80'
                          }`}
                          aria-hidden="true"
                        />
                        {step.label}
                      </span>
                      <span className={`text-[11px] font-bold whitespace-nowrap ${step.accent.tagText}`}>
                        {step.tag}
                      </span>
                    </div>

                    {/* Icon Badge */}
                    <div
                      className={`relative z-10 w-13 h-13 rounded-2xl bg-gradient-to-br border shadow-sm flex items-center justify-center mb-5 transition-all duration-300 ${step.accent.iconBox} ${
                        isActive ? 'scale-105 -rotate-3' : 'group-hover:scale-105 group-hover:-rotate-3'
                      }`}
                    >
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>

                    {/* Title & Description */}
                    <h3
                      className={`relative z-10 text-lg sm:text-[19px] font-black tracking-tight leading-snug mb-2.5 ${
                        isFeatured ? 'text-white' : 'text-zinc-950 dark:text-white'
                      }`}
                    >
                      {step.title}
                    </h3>
                    <p
                      className={`relative z-10 text-sm leading-relaxed mb-6 flex-grow ${
                        isFeatured ? 'text-zinc-300' : 'text-zinc-600 dark:text-zinc-300'
                      }`}
                    >
                      {step.description}
                    </p>

                    {/* Footer Perk Pill */}
                    <div
                      className={`relative z-10 mt-auto flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold backdrop-blur-xs transition-colors duration-300 ${step.accent.perkBg}`}
                    >
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${step.accent.check}`} aria-hidden="true" />
                      <span className="leading-snug">{step.perk}</span>
                    </div>
                  </div>

                  {/* Desktop Floating Connector Chevron */}
                  {idx < STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`hidden lg:flex absolute -right-[18px] xl:-right-[20px] top-[90px] w-6 h-6 rounded-full items-center justify-center border shadow-xs z-20 transition-all duration-300 ${
                        activeStep > idx
                          ? 'bg-amber-400 text-zinc-950 border-amber-500 scale-105 shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                          : 'bg-white dark:bg-zinc-900 text-zinc-400 dark:text-zinc-500 border-zinc-200 dark:border-zinc-700'
                      }`}
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Progress Step Dots (subtle interactive indicator) */}
        <div className="mt-7 flex items-center justify-center gap-2" aria-label="Process steps">
          {STEPS.map((step, idx) => {
            const isActive = activeStep === idx;
            return (
              <button
                key={step.number}
                type="button"
                aria-label={`Highlight ${step.label}: ${step.title}`}
                onClick={() => setActiveStep(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'w-7 bg-amber-500 dark:bg-amber-400'
                    : 'w-2 bg-zinc-300 dark:bg-zinc-700 hover:bg-amber-400/70'
                }`}
              />
            );
          })}
        </div>

        {/* CTA below the 4 steps */}
        <div className="mt-8 sm:mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => {
              document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="w-full sm:w-auto relative overflow-hidden px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 hover:from-amber-300 hover:to-yellow-200 text-zinc-950 font-black text-xs sm:text-sm tracking-wide border border-amber-500/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_8px_22px_rgba(245,158,11,0.34)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_12px_28px_rgba(245,158,11,0.48)] transition-all duration-200 ease-out flex items-center justify-center gap-2.5 shrink-0 cursor-pointer hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] group/cta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/45 to-transparent -translate-x-full group-hover/cta:translate-x-full transition-transform duration-700 ease-out"
            />
            <Wrench className="relative z-10 w-4 h-4 text-zinc-950 shrink-0 group-hover/cta:rotate-12 transition-transform duration-300" />
            <span className="relative z-10">Book Your Service Today</span>
            <ArrowRight className="relative z-10 w-4 h-4 group-hover/cta:translate-x-1.5 transition-transform duration-300" />
          </button>
        </div>
      </div>
    </section>
  );
};
