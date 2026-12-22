import React from 'react';

export interface TwoWheelerBrandItem {
  brand: string;
  models: string;
  vehicle: 'Bike' | 'Scooter' | null;
  typeLabel: string;
}

export const TWO_WHEELER_BRANDS: TwoWheelerBrandItem[] = [
  {
    brand: 'Honda',
    models: 'Activa · Dio · Shine',
    vehicle: null,
    typeLabel: 'Bikes & Scooters',
  },
  {
    brand: 'Royal Enfield',
    models: 'Classic 350 · Hunter',
    vehicle: 'Bike',
    typeLabel: 'Motorcycles',
  },
  {
    brand: 'TVS',
    models: 'Jupiter · Ntorq · Apache',
    vehicle: null,
    typeLabel: 'Bikes & Scooters',
  },
  {
    brand: 'Bajaj',
    models: 'Pulsar · Dominar · Chetak',
    vehicle: null,
    typeLabel: 'Bikes & EV',
  },
  {
    brand: 'Yamaha',
    models: 'FZ · R15 · Fascino',
    vehicle: null,
    typeLabel: 'Bikes & Scooters',
  },
  {
    brand: 'Suzuki',
    models: 'Access 125 · Burgman',
    vehicle: null,
    typeLabel: 'Bikes & Scooters',
  },
  {
    brand: 'Hero',
    models: 'Splendor · Xtreme · Destini',
    vehicle: null,
    typeLabel: 'Bikes & Scooters',
  },
  {
    brand: 'KTM',
    models: 'Duke · RC · Adventure',
    vehicle: 'Bike',
    typeLabel: 'Performance',
  },
  {
    brand: 'Triumph',
    models: 'Speed 400 · Scrambler',
    vehicle: 'Bike',
    typeLabel: 'Modern Classics',
  },
  {
    brand: 'Aprilia',
    models: 'SR 125 · SR 160 · RS 457',
    vehicle: null,
    typeLabel: 'Sport & Scooters',
  },
  {
    brand: 'Vespa',
    models: 'ZX 125 · VXL 150',
    vehicle: 'Scooter',
    typeLabel: 'Classic Scooters',
  },
  {
    brand: 'Jawa',
    models: 'Classic · 42 · Perak',
    vehicle: 'Bike',
    typeLabel: 'Heritage Bikes',
  },
];

interface BrandLogoMarkProps {
  brand: string;
}

const renderCompanyLogoSvg = (brand: string) => {
  switch (brand) {
    case 'Honda':
      return (
        <svg viewBox="0 0 132 48" className="w-full h-full" aria-hidden="true">
          {/* Honda iconic wing silhouette in racing crimson */}
          <g fill="#CC0000">
            <path d="M40 23.2c12-1.8 28-8.2 44-16.8l3.2 2.4c-14.6 8.2-30.2 14.3-45.6 16.5L40 23.2Z" />
            <path d="M45 25.4c11.2-1.5 25.2-6.6 40.2-13.8l2 2.1C73.4 20.6 59.8 25.4 46.5 27.2L45 25.4Z" />
            <path d="M51 27.4c9.8-1.2 21.8-5.1 34.4-10.7l1.4 2C75 24 63.4 27.7 52.3 29.1L51 27.4Z" />
            <path d="M58 29c7.5-.9 16.5-3.5 26.2-7.3l1 1.8c-9.2 3.6-17.8 6.1-26.1 7L58 29Z" />
            <text
              x="66"
              y="42.5"
              textAnchor="middle"
              fontSize="14.5"
              fontWeight="900"
              letterSpacing="1.6"
              fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
            >
              HONDA
            </text>
          </g>
        </svg>
      );

    case 'Royal Enfield':
      return (
        <svg viewBox="0 0 132 48" className="w-full h-full" aria-hidden="true">
          {/* Classic heritage winged gold & crimson crest */}
          <path d="M10 10h112M18 39h96" stroke="#B8860B" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.65" />
          <path d="M44 10l4-4h36l4 4" fill="none" stroke="#B8860B" strokeWidth="1.2" />
          <text
            x="66"
            y="24.5"
            textAnchor="middle"
            fill="#991B1B"
            fontSize="15.5"
            fontWeight="900"
            letterSpacing="2.4"
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            ROYAL
          </text>
          <text
            x="66"
            y="36.2"
            textAnchor="middle"
            fill="#18181B"
            fontSize="12.5"
            fontWeight="800"
            letterSpacing="3.4"
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            ENFIELD
          </text>
          <circle cx="24" cy="24" r="2.2" fill="#B8860B" />
          <circle cx="108" cy="24" r="2.2" fill="#B8860B" />
        </svg>
      );

    case 'TVS':
      return (
        <svg viewBox="0 0 132 48" className="w-full h-full" aria-hidden="true">
          {/* Dynamic red speed crest + bold royal blue TVS wordmark */}
          <g fill="#E31E24">
            <path d="M22 15.5c12-6.2 28-8.6 46-7.6-8.4 1.8-15.4 4.1-22 6.8 9.2-1 17.8-.6 25.2 1-13 .6-26.6 2.8-41.2 6.6l-8-6.8Z" />
            <path d="M30 18.8c10.5-3.2 22.8-5.1 35.8-5.2-9.5 2-18.8 4.4-28.4 7.2l-7.4-2Z" fillOpacity="0.82" />
          </g>
          <text
            x="78"
            y="36.5"
            textAnchor="middle"
            fill="#1A368B"
            fontSize="26"
            fontWeight="900"
            fontStyle="italic"
            letterSpacing="1.2"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            TVS
          </text>
        </svg>
      );

    case 'Bajaj':
      return (
        <svg viewBox="0 0 132 48" className="w-full h-full" aria-hidden="true">
          {/* Iconic geometric blue flying-B badge + crisp BAJAJ wordmark */}
          <g transform="translate(10, 6)">
            <rect width="36" height="36" rx="7" fill="#00529B" />
            <path
              d="M9 9.5h11.5c3.8 0 6 1.8 6 4.4 0 1.8-1.1 3.1-2.8 3.7 2.2.5 3.6 2 3.6 4.2 0 3-2.4 4.7-6.5 4.7H9l2.6-4.1h7.9c1.5 0 2.3-.5 2.3-1.4s-.8-1.3-2.3-1.3h-7.8l2-3.2h5.5c1.3 0 2.1-.5 2.1-1.3 0-.8-.8-1.3-2.1-1.3h-7.1L9 9.5Z"
              fill="#FFFFFF"
            />
            <path d="M6.5 26.5 15.2 9.5h3.2L9.7 26.5H6.5Z" fill="#7DD3FC" />
          </g>
          <text
            x="88"
            y="30.5"
            textAnchor="middle"
            fill="#00529B"
            fontSize="20"
            fontWeight="900"
            letterSpacing="0.9"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            BAJAJ
          </text>
        </svg>
      );

    case 'Yamaha':
      return (
        <svg viewBox="0 0 132 48" className="w-full h-full" aria-hidden="true">
          {/* Iconic crimson tuning-fork medallion + bold Yamaha wordmark */}
          <g transform="translate(24, 24)">
            <circle r="15.5" fill="#E60012" />
            <circle r="12.8" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
            <g stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="0" y1="-10.8" x2="0" y2="10.8" />
              <line x1="-2.1" y1="-9.8" x2="-2.1" y2="-2.2" />
              <line x1="2.1" y1="-9.8" x2="2.1" y2="-2.2" />
              <path d="M-2.1 -2.2c0 1.2.9 2 2.1 2s2.1-.8 2.1-2" fill="none" />
            </g>
            <g stroke="#FFFFFF" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" transform="rotate(120)">
              <line x1="0" y1="-10.8" x2="0" y2="10.8" />
              <line x1="-2.1" y1="-9.8" x2="-2.1" y2="-2.2" />
              <line x1="2.1" y1="-9.8" x2="2.1" y2="-2.2" />
              <path d="M-2.1 -2.2c0 1.2.9 2 2.1 2s2.1-.8 2.1-2" fill="none" />
            </g>
            <g stroke="#FFFFFF" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" transform="rotate(240)">
              <line x1="0" y1="-10.8" x2="0" y2="10.8" />
              <line x1="-2.1" y1="-9.8" x2="-2.1" y2="-2.2" />
              <line x1="2.1" y1="-9.8" x2="2.1" y2="-2.2" />
              <path d="M-2.1 -2.2c0 1.2.9 2 2.1 2s2.1-.8 2.1-2" fill="none" />
            </g>
          </g>
          <text
            x="84.5"
            y="29.8"
            textAnchor="middle"
            fill="#0A2E73"
            fontSize="16.2"
            fontWeight="900"
            letterSpacing="0.8"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            YAMAHA
          </text>
        </svg>
      );

    case 'Suzuki':
      return (
        <svg viewBox="0 0 132 48" className="w-full h-full" aria-hidden="true">
          {/* Razor-sharp symmetric red S emblem + deep navy SUZUKI wordmark */}
          <g transform="translate(8, 7)">
            <path
              d="M27.8 9.2 17 2.5 5.8 9.5c-.9.6-.8 1.5.1 2l10.6 6.7-3.4 2.1-6.5-4.1-3.1 1.9L17.2 27l11-7c.9-.6.8-1.5-.1-2.1l-10.6-6.6 3.5-2.2 6.4 4.1 3-1.9-2.6-2.1Z"
              fill="#E31E24"
            />
            <path d="M6.2 24.4 17 31.2l10.8-6.8-4.1-2.6-6.7 4.2-6.7-4.2-4.1 2.6Z" fill="#E31E24" />
          </g>
          <text
            x="84"
            y="30.2"
            textAnchor="middle"
            fill="#003B8E"
            fontSize="17.8"
            fontWeight="900"
            letterSpacing="0.9"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            SUZUKI
          </text>
        </svg>
      );

    case 'Hero':
      return (
        <svg viewBox="0 0 132 48" className="w-full h-full" aria-hidden="true">
          {/* Sculptural red & black twin-chevron H emblem + bold Hero wordmark */}
          <g transform="translate(18, 7)">
            <path d="M0 3 7.4 7.5v22.2L0 25.4V3Z" fill="#E31E24" />
            <path d="M23 3 15.6 7.5v22.2L23 25.4V3Z" fill="#18181B" />
            <path d="M7.4 14 15.6 9.2v7.2l-8.2 4.8V14Z" fill="#E31E24" />
            <path d="M7.4 21.2 15.6 16.4v3.4l-8.2 4.8v-3.4Z" fill="#991B1B" />
          </g>
          <text
            x="82.5"
            y="32"
            textAnchor="middle"
            fill="#18181B"
            fontSize="24"
            fontWeight="900"
            letterSpacing="-0.5"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            Hero
          </text>
        </svg>
      );

    case 'KTM':
      return (
        <svg viewBox="0 0 132 48" className="w-full h-full" aria-hidden="true">
          {/* Signature orange high-contrast KTM wordmark */}
          <text
            x="66"
            y="34.5"
            textAnchor="middle"
            fill="#FF6600"
            fontSize="35"
            fontWeight="900"
            fontStyle="italic"
            letterSpacing="-1.4"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            KTM
          </text>
          <path d="M24 38.5h84" stroke="#18181B" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'Triumph':
      return (
        <svg viewBox="0 0 132 48" className="w-full h-full" aria-hidden="true">
          {/* British jet-black TRIUMPH wordmark with iconic curved baseline */}
          <text
            x="66"
            y="29.5"
            textAnchor="middle"
            fill="#111111"
            fontSize="19.5"
            fontWeight="900"
            letterSpacing="1.1"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            TRIUMPH
          </text>
          <path d="M16 33.8c33 3 67 3 100 0" stroke="#111111" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M52 10.5h28" stroke="#A16207" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.6" />
        </svg>
      );

    case 'Aprilia':
      return (
        <svg viewBox="0 0 132 48" className="w-full h-full" aria-hidden="true">
          {/* Signature Italian red racing box with crisp white lowercase aprilia */}
          <rect x="10" y="7" width="112" height="34" rx="4" fill="#DC2626" />
          <text
            x="66"
            y="30.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="24"
            fontWeight="900"
            fontStyle="italic"
            letterSpacing="0.4"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
          >
            aprilia
          </text>
        </svg>
      );

    case 'Vespa':
      return (
        <svg viewBox="0 0 132 48" className="w-full h-full" aria-hidden="true">
          {/* Classic Italian vintage slanted script mark */}
          <g transform="rotate(-7 66 24)">
            <rect
              x="22"
              y="9.5"
              width="88"
              height="29"
              rx="14.5"
              fill="#0F766E"
            />
            <text
              x="66"
              y="30.2"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="20.5"
              fontWeight="800"
              fontStyle="italic"
              letterSpacing="0.4"
              fontFamily="Georgia, 'Times New Roman', serif"
            >
              Vespa
            </text>
          </g>
        </svg>
      );

    case 'Jawa':
    default:
      return (
        <svg viewBox="0 0 132 48" className="w-full h-full" aria-hidden="true">
          {/* Classic maroon & antique gold oval heritage medallion */}
          <ellipse cx="66" cy="24" rx="46" ry="17.5" fill="#6B131C" stroke="#C89B3C" strokeWidth="2.2" />
          <ellipse cx="66" cy="24" rx="40.5" ry="13.5" fill="none" stroke="#F5D77A" strokeWidth="0.9" strokeOpacity="0.8" />
          <text
            x="66"
            y="29.6"
            textAnchor="middle"
            fill="#FCE7A2"
            fontSize="18.5"
            fontWeight="900"
            letterSpacing="3.2"
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            JAWA
          </text>
        </svg>
      );
  }
};

export const BrandLogoMark: React.FC<BrandLogoMarkProps> = ({ brand }) => {
  return (
    <div
      className="w-full h-14 sm:h-[60px] rounded-lg bg-white border border-zinc-200/90 dark:border-zinc-700/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(0,0,0,0.04)] flex items-center justify-center px-3 py-1.5 overflow-hidden transition-transform duration-150 ease-out group-hover:scale-[1.02]"
      aria-hidden="true"
    >
      {renderCompanyLogoSvg(brand)}
    </div>
  );
};
