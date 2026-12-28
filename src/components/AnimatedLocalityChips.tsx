import React from 'react';

interface AnimatedLocalityChipsProps {
  areas: string[];
  locationSearch: string;
  activeLocation: string;
  onSelect: (area: string) => void;
  className?: string;
}

export const AnimatedLocalityChips: React.FC<AnimatedLocalityChipsProps> = ({
  areas,
  locationSearch,
  activeLocation,
  onSelect,
  className = '',
}) => {
  const normalizedSearch = locationSearch.toLowerCase();
  const normalizedActive = activeLocation.toLowerCase();

  return (
    <div
      className={`flex items-center gap-1.5 overflow-x-auto py-1 px-0.5 scrollbar-none ${className}`}
      role="group"
      aria-label="Popular Bengaluru localities"
    >
      {areas.map((area, idx) => {
        const isSelected = normalizedSearch.includes(area.toLowerCase());
        const isSpotlight = !isSelected && normalizedActive === area.toLowerCase();

        return (
          <button
            key={area}
            type="button"
            aria-pressed={isSelected}
            style={{
              animationDelay: isSelected ? '0ms' : `${idx * 70}ms`,
            }}
            onClick={() => onSelect(area)}
            className={`group/chip relative overflow-hidden inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] leading-none border shrink-0 cursor-pointer whitespace-nowrap transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:scale-[1.04] active:translate-y-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-zinc-900 ${
              isSelected
                ? 'ybs-chip-selected-glow bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 text-zinc-950 border-amber-500 font-bold -translate-y-[1px] scale-[1.03]'
                : isSpotlight
                  ? 'ybs-chip-spotlight bg-amber-50 dark:bg-amber-500/15 text-amber-950 dark:text-amber-200 border-amber-400/90 dark:border-amber-400/70 font-bold -translate-y-[1px] scale-[1.02]'
                  : 'ybs-chip-idle bg-white/90 dark:bg-zinc-800/90 text-zinc-700 dark:text-zinc-200 border-zinc-200/90 dark:border-zinc-700 hover:border-amber-400 hover:bg-amber-50/70 dark:hover:bg-amber-500/10 hover:text-zinc-950 dark:hover:text-amber-200 font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
            }`}
          >
            {/* Traveling light sweep on spotlight & hover */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/55 dark:via-amber-300/25 to-transparent transition-transform duration-700 ease-out ${
                isSpotlight
                  ? 'ybs-chip-sheen-active'
                  : '-translate-x-full group-hover/chip:translate-x-full'
              }`}
            />

            {/* Live indicator dot — fixed footprint prevents horizontal jitter */}
            <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
              {(isSpotlight || isSelected) && (
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    isSelected ? 'bg-zinc-950/60' : 'bg-amber-500'
                  }`}
                />
              )}
              <span
                className={`relative inline-flex rounded-full h-1.5 w-1.5 transition-colors duration-300 ${
                  isSelected
                    ? 'bg-zinc-950'
                    : isSpotlight
                      ? 'bg-amber-500 dark:bg-amber-400'
                      : 'bg-emerald-500/70 group-hover/chip:bg-amber-500'
                }`}
              />
            </span>

            <span className="relative z-10">{area}</span>
          </button>
        );
      })}
    </div>
  );
};
