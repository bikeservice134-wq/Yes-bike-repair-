import React, { useState, useEffect, Suspense } from 'react';
import { 
  Wrench, Clock, Shield, ThumbsUp, Star, CheckCircle2, ChevronDown, MapPin, 
  PhoneCall, User, Smartphone, Settings, Tag, Bike, X, ArrowRight, ArrowUp, Mail, Sun, Moon, Calendar, Banknote, Wallet, Zap, Cog, Check, Navigation, Home, Quote, RotateCcw, Menu, Send,
  ClipboardList, LayoutDashboard
} from 'lucide-react';
import { YesBikeLogo } from './components/YesBikeLogo';
import engineOilIcon from './assets/images/engine_oil_opt.webp';
import jumpStartIcon from './assets/images/jump_start_opt.webp';
import punctureRepairIcon from './assets/images/puncture_repair_opt.webp';

const AdminDashboard = React.lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

// Reusable FadeIn Component (snappy transition & generous rootMargin for fast scrolling)
export const FadeIn = ({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) => {
  const [isVisible, setIsVisible] = useState(false);
  const domRef = React.useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setIsVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '160px 0px' });
    if (domRef.current) observer.observe(domRef.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div 
      ref={domRef} 
      className={`transition-all duration-250 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`} 
      style={delay ? { transitionDelay: `${Math.min(delay, 120)}ms` } : undefined}
    >
      {children}
    </div>
  );
};



const MODELS_BY_BRAND: Record<string, string[]> = {
  Bajaj: ["Pulsar 125", "Pulsar 150", "Pulsar 180", "Pulsar 220F", "Pulsar NS200", "Pulsar RS200", "Pulsar N160", "Dominar 250", "Dominar 400", "Platina 100", "CT 110", "Avenger Cruise 220"],
  Hero: ["Splendor Plus", "Super Splendor", "HF Deluxe", "Passion Pro", "Glamour", "Xtreme 160R", "Destini 125", "Pleasure Plus"],
  Honda: [
    "Activa 3G",
    "Activa 4G",
    "Activa 5G",
    "Activa 6G",
    "Activa 110",
    "Activa 125",
    "Activa 125 BS6",
    "Activa 125 H-Smart",
    "Dio",
    "Dio 3G",
    "Dio 4G",
    "Dio 5G",
    "Dio 110",
    "Dio 125",
    "Grazia",
    "Grazia 125",
    "Shine 100",
    "Shine 125",
    "CB Shine",
    "CB Shine SP",
    "SP 125",
    "SP 125 Sports Edition",
    "SP160",
    "Livo",
    "Livo BS6",
    "Unicorn",
    "CB Unicorn 150",
    "CB Unicorn 160",
    "Hornet 160R",
    "Hornet 2.0",
    "CBR150",
    "CBR250",
    "H'ness CB350"
  ],
  KTM: ["Duke 200", "Duke 250", "Duke 390", "RC 200", "RC 390", "Adventure 390"],
  TVS: [
    "TVS Wego",
    "Jupiter",
    "Jupiter 110",
    "Jupiter 125",
    "Ntorq 125",
    "Zest 110",
    "Scooty Pep+",
    "Apache RTR 160",
    "Apache RTR 160 4V",
    "Apache RTR 180",
    "Apache RTR 200",
    "Apache RTR 200 4V",
    "Apache RTR 310",
    "Apache RR 310",
    "Raider",
    "Raider 125",
    "Raider 125 iGO",
    "Ronin 225",
    "Star City+",
    "Star City+ Sports",
    "Radeon",
    "Sport",
    "XL100"
  ],
  "Royal Enfield": ["Classic 350", "Hunter 350", "Bullet 350", "Meteor 350", "Himalayan 450", "Himalayan 411", "Guerrilla 450", "Scram 411", "Classic 500", "Bullet 500", "Continental GT 650", "Interceptor 650", "Super Meteor 650", "Shotgun 650", "Bear 650"],
  Vespa: ["Vespa ZX 125", "Vespa VXL 150", "Vespa SXL 150"],
  Mahindra: ["Mojo 300", "Gusto 125", "Centuro", "Rodeo RZ", "Flyte"],
  Yamaha: ["FZ-S FI", "R15 V4", "MT-15 V2", "Fascino 125", "RayZR 125", "Aerox 155", "FZ 25"],
  Suzuki: ["Access 125", "Burgman Street", "Avenis", "Gixxer SF", "Gixxer", "V-Strom SX"],
  Triumph: ["Speed 400", "Scrambler 400 X", "Trident 660", "Street Twin", "Bonneville T100"],
  Jawa: ["Jawa Classic", "42", "Perak", "42 Bobber"],
  Kawasaki: ["Ninja 300", "Ninja 400", "Ninja 650", "Z650", "Z900"],
  Yezdi: ["Roadster", "Scrambler", "Adventure"],
  BMW: ["G 310 R", "G 310 GS", "S 1000 RR", "R 1250 GS"],
  "Harley-Davidson": ["X440", "Iron 883", "Street 750", "Fat Boy"],
  Aprilia: ["SR 125", "SR 160", "SXR 160", "RS 457"],
  Piaggio: ["Ape", "Beverly"],
  Benelli: ["Imperiale 400", "TRK 502", "Leoncino 500"],
  Ducati: ["Monster", "Scrambler", "Panigale V2", "Multistrada V2", "Hypermotard", "Diavel"],
  Husqvarna: ["Svartpilen 250", "Vitpilen 250", "Svartpilen 401"],
  Other: ["Other Model"]
};

const POPULAR_BENGALURU_AREAS = [
  "Indiranagar",
  "Koramangala",
  "HSR Layout",
  "Whitefield",
  "Jayanagar",
  "Electronic City",
  "Marathahalli",
  "BTM Layout"
];

const BENGALURU_LOCALITY_COORDS: Array<{ name: string; lat: number; lng: number }> = [
  { name: "Indiranagar", lat: 12.9784, lng: 77.6408 },
  { name: "Koramangala", lat: 12.9352, lng: 77.6245 },
  { name: "HSR Layout", lat: 12.9121, lng: 77.6446 },
  { name: "Whitefield", lat: 12.9698, lng: 77.7500 },
  { name: "Jayanagar", lat: 12.9308, lng: 77.5838 },
  { name: "Electronic City", lat: 12.8452, lng: 77.6602 },
  { name: "Marathahalli", lat: 12.9592, lng: 77.6974 },
  { name: "BTM Layout", lat: 12.9166, lng: 77.6101 },
  { name: "JP Nagar", lat: 12.9063, lng: 77.5857 },
  { name: "Bellandur", lat: 12.9279, lng: 77.6762 },
  { name: "Sarjapur Road", lat: 12.9089, lng: 77.6972 },
  { name: "Hebbal", lat: 13.0354, lng: 77.5988 },
  { name: "Yelahanka", lat: 13.1007, lng: 77.5963 },
  { name: "Malleshwaram", lat: 13.0055, lng: 77.5692 },
  { name: "Rajajinagar", lat: 12.9982, lng: 77.5530 },
  { name: "Banashankari", lat: 12.9255, lng: 77.5468 },
  { name: "MG Road", lat: 12.9756, lng: 77.6066 },
  { name: "Frazer Town", lat: 12.9981, lng: 77.6130 },
  { name: "KR Puram", lat: 13.0075, lng: 77.6959 },
  { name: "Bannerghatta Road", lat: 12.8886, lng: 77.5973 },
  { name: "Kalyan Nagar", lat: 13.0280, lng: 77.6409 },
  { name: "Basavanagudi", lat: 12.9406, lng: 77.5738 }
];

// India Standard Time (IST - Asia/Kolkata) Helpers (cached formatters avoid re-creating Intl instances on every render)
const istDateFormatter = (() => {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  } catch {
    return null;
  }
})();

const istTime12Formatter = (() => {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  } catch {
    return null;
  }
})();

const istTime24Formatter = (() => {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  } catch {
    return null;
  }
})();

export const getTodayIST = (): string => {
  try {
    if (istDateFormatter) return istDateFormatter.format(new Date());
  } catch {}
  return new Date().toISOString().split('T')[0];
};

export const getCurrentISTTime = (): string => {
  try {
    if (istTime12Formatter) return `${istTime12Formatter.format(new Date())} IST`;
  } catch {}
  return `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} IST`;
};

export const getCurrentTimeHHMM = (): string => {
  try {
    if (istTime24Formatter) return istTime24Formatter.format(new Date());
  } catch {}
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export const formatTime12Hour = (hhmm: string): string => {
  if (!hhmm) return "Select Time (ASAP)";
  try {
    const [hStr, mStr] = hhmm.split(':');
    let h = parseInt(hStr, 10);
    const m = mStr ? mStr.slice(0, 2) : '00';
    if (isNaN(h)) return hhmm;
    const period = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return `${String(h).padStart(2, '0')}:${m} ${period}`;
  } catch {
    return hhmm;
  }
};

export const parseTime12Hour = (hhmm: string): { hour: number; minute: string; period: 'AM' | 'PM' } => {
  let h = 10;
  let m = "00";
  let p: 'AM' | 'PM' = 'AM';
  if (hhmm && hhmm.includes(':')) {
    const [hStr, mStr] = hhmm.split(':');
    const rawH = parseInt(hStr, 10);
    if (!isNaN(rawH)) {
      p = rawH >= 12 ? 'PM' : 'AM';
      h = rawH % 12;
      if (h === 0) h = 12;
    }
    m = mStr ? mStr.slice(0, 2) : "00";
  }
  return { hour: h, minute: m, period: p };
};

export const ROYAL_ENFIELD_CATALOG = [
  {
    categoryTitle: "350cc–500cc Models",
    rangeBadge: "350cc–500cc",
    serviceName: "Royal Enfield 350cc–500cc General Service with Engine Oil",
    price: "₹2,399/-",
    originalPrice: "₹2,999",
    savings: "Save ₹600 (20% OFF)",
    oilSpec: "Includes Engine Oil Replacement & Oil Filter Cleaning / Replacement",
    features: [
      "Engine Oil Replacement",
      "Oil Filter Cleaning / Replacement",
      "Air Filter Cleaning & Spark Plug Cleaning",
      "Brake Inspection & Adjustment",
      "Clutch Adjustment & Cable & Lever Adjustment",
      "Chain Cleaning & Lubrication & Chain Tension Adjustment",
      "Battery Check-up & Electrical Check-up",
      "Nut & Bolt Tightening, Engine Leakage & Full Bike Inspection",
      "General Lubrication & Dry Wash"
    ],
    models: [
      { number: 1, name: "Classic 350", tag: "Iconic Thumper", displacement: "349cc J-Series", popular: true },
      { number: 2, name: "Hunter 350", tag: "Urban Roadster", displacement: "349cc J-Series", popular: true },
      { number: 3, name: "Bullet 350", tag: "Timeless Legend", displacement: "349cc J-Series", popular: false },
      { number: 4, name: "Meteor 350", tag: "Highway Cruiser", displacement: "349cc J-Series", popular: false },
      { number: 5, name: "Himalayan", tag: "All-Terrain Adventure", displacement: "411cc / 450cc Sherpa", popular: false },
    ]
  },
  {
    categoryTitle: "650cc Models",
    rangeBadge: "648cc Parallel-Twin",
    serviceName: "Royal Enfield 650 cc General Service with Engine Oil Twin",
    price: "₹3,999",
    originalPrice: "₹4,999",
    savings: "Save ₹1,000 (20% OFF)",
    oilSpec: "16-Point Service Includes Engine Oil Replacement & Twin Filter Care",
    features: [
      "Engine Oil Replacement & Oil Filter Cleaning / Replacement",
      "Air Filter Cleaning & Spark Plug Cleaning",
      "Brake Inspection & Adjustment & Clutch Adjustment",
      "Chain Cleaning & Lubrication & Chain Tension Adjustment",
      "Battery Check-up, Electrical Check-up & Cable & Lever Adjustment",
      "Nut & Bolt Tightening & Engine Leakage Inspection",
      "General Lubrication, Full Bike Inspection & Dry Wash"
    ],
    models: [
      { number: 6, name: "Continental GT 650", tag: "Cafe Racer Twin", displacement: "648cc Twin", popular: true },
      { number: 7, name: "Interceptor 650", tag: "Classic Twin Roadster", displacement: "648cc Twin", popular: true },
    ]
  }
];

const QUICK_SERVICE_OPTIONS = [
  { id: "Basic General Service - ₹699", name: "Basic General Service", price: "₹699", note: "12-point doorstep service, dry wash & warranty", badge: "Most Popular" },
  { id: "General Service with Engine Oil - ₹1,349", name: "General Service with Engine Oil", price: "₹1,349", note: "Doorstep service, 500 Kms/1 Mo warranty, 12 checks + oil", badge: "Best Value" },
  { id: "Royal Enfield 350cc–500cc General Service with Engine Oil - ₹2,399", name: "Royal Enfield 350cc–500cc General Service with Engine Oil", price: "₹2,399/-", note: "16-Point Service: Engine Oil & Filter, Air Filter, Spark Plug, Brake, Clutch, Chain, Battery & Dry Wash", badge: "RE 350-500" },
  { id: "Royal Enfield 650 cc General Service with Engine Oil Twin (₹3,999)", name: "Royal Enfield 650 cc General Service with Engine Oil Twin", price: "₹3,999", note: "16-Point Service: Engine Oil & Filter, Air Filter, Spark Plug, Brake, Clutch, Chain, Battery & Dry Wash", badge: "RE 650 Twins" },
  { id: "Jump Start Service - ₹449", name: "Jump Start Service", price: "₹449", note: "Available at Doorstep • 30 Mins • For Bikes & Scooters", badge: "Express" },
  { id: "Puncture Repair - ₹599", name: "Puncture Repair", price: "₹599", note: "Doorstep tyre puncture fix at your location", badge: "Express" },
];

const findMatchingQuickServiceId = (name?: string | null): string => {
  if (!name) return QUICK_SERVICE_OPTIONS[0].id;
  const lower = name.toLowerCase();
  const exact = QUICK_SERVICE_OPTIONS.find(
    (opt) => opt.id.toLowerCase() === lower || opt.name.toLowerCase() === lower
  );
  if (exact) return exact.id;
  const partial = QUICK_SERVICE_OPTIONS.find(
    (opt) => lower.includes(opt.name.toLowerCase()) || opt.name.toLowerCase().includes(lower)
  );
  return partial ? partial.id : QUICK_SERVICE_OPTIONS[0].id;
};

type ServiceDetailsMap = Record<string, { title: string; steps: string[] }>;
let cachedServiceDetails: ServiceDetailsMap | null = null;
const loadServiceDetails = async (): Promise<ServiceDetailsMap> => {
  if (cachedServiceDetails) return cachedServiceDetails;
  const mod = await import('./data/serviceDetails');
  cachedServiceDetails = mod.SERVICE_DETAILS_DATA;
  return cachedServiceDetails;
};

let persistenceModulePromise: Promise<typeof import('./services/persistenceService')> | null = null;
const prefetchPersistence = () => {
  if (!persistenceModulePromise) {
    persistenceModulePromise = import('./services/persistenceService').catch((err) => {
      persistenceModulePromise = null;
      throw err;
    });
  }
  return persistenceModulePromise;
};

const Toast = ({ message, onClose }: { message: string, onClose: () => void }) => {
  useEffect(() => { const timer = setTimeout(onClose, 3000); return () => clearTimeout(timer); }, [onClose]);
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-3 right-3 sm:left-auto sm:bottom-6 sm:right-6 bg-zinc-900 border border-zinc-800 text-white px-4 sm:px-6 py-3 rounded-xl shadow-2xl flex items-center justify-between sm:justify-start gap-3 animate-in slide-in-from-bottom-5 z-[90]"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
        <span className="font-semibold text-xs sm:text-sm leading-snug">{message}</span>
      </div>
      <button type="button" onClick={onClose} aria-label="Dismiss notification" className="text-zinc-400 hover:text-white cursor-pointer p-1.5 -mr-1 shrink-0">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export default function App() {
  const [heroSuccess, setHeroSuccess] = useState(false);
  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<{name: string, price: string} | null>(null);
  const [packageSuccess, setPackageSuccess] = useState(false);
  const [heroVehicle, setHeroVehicle] = useState("Bike");
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [activePricingCategory, setActivePricingCategory] = useState<'all' | 'general' | 'rescue' | 'royal-enfield'>('all');
  const [pricingHighlight, setPricingHighlight] = useState(false);
  const [currentView, setCurrentView] = useState<"home" | "privacy" | "terms" | "admin">("home");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigateToServicePackages = (category: 'all' | 'general' | 'rescue' | 'royal-enfield' = 'all') => {
    setIsMobileMenuOpen(false);
    setActivePricingCategory(category);
    setPricingHighlight(true);
    setTimeout(() => setPricingHighlight(false), 1100);

    const scrollToPricing = () => {
      const el = document.getElementById('pricing');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (currentView !== 'home') {
      setCurrentView('home');
      setTimeout(scrollToPricing, 140);
    } else {
      requestAnimationFrame(scrollToPricing);
    }
  };

  const openQuickBookPackage = (
    name: string,
    price: string,
    opts?: { vehicle?: 'Bike' | 'Scooter'; brand?: string; model?: string }
  ) => {
    setSelectedPackage({ name, price });

    if (opts?.vehicle) {
      setModalVehicle(opts.vehicle);
    } else if (name.includes('Royal Enfield')) {
      setModalVehicle('Bike');
    } else if (heroVehicle === 'Scooter' || heroVehicle === 'Bike') {
      setModalVehicle(heroVehicle);
    }

    if (opts?.brand !== undefined) {
      setModalBrand(opts.brand);
      setModalModel(opts.model ?? '');
    } else if (name.includes('Royal Enfield')) {
      setModalBrand('Royal Enfield');
      setModalModel(opts?.model || (name.includes('650 cc') ? 'Interceptor 650' : 'Classic 350'));
    } else if (heroBrand && heroBrand !== 'Royal Enfield') {
      setModalBrand(heroBrand);
      setModalModel(heroModel || '');
    } else if (modalBrand === 'Royal Enfield') {
      setModalBrand('');
      setModalModel('');
    }

    setModalFormError(null);
    setIsPackageModalOpen(true);
  };
  const [isDark, setIsDark] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('theme');
        if (saved) return saved === 'dark';
      }
    } catch {
      // Restricted WebView / private mode may block localStorage
    }
    return false;
  });
  
  const [isTechnicalDetailsOpen, setIsTechnicalDetailsOpen] = useState(false);
  const [showTechDetails, setShowTechDetails] = useState(false);
  const [technicalDetailsContent, setTechnicalDetailsContent] = useState({ title: '', steps: [] as string[] });

  const openServiceDetails = async (...keys: string[]) => {
    const map = await loadServiceDetails();
    const matched = keys.map((k) => map[k]).find(Boolean) || map['General Service'];
    if (matched) {
      setTechnicalDetailsContent(matched);
      setIsTechnicalDetailsOpen(true);
    }
  };

  const hasDirectServerEmailRef = React.useRef<boolean>(false);

  useEffect(() => {
    const prefetch = () => {
      void loadServiceDetails();
      fetch('/api/email-mode', { headers: { Accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d && typeof d.directProvider === 'boolean') {
            hasDirectServerEmailRef.current = d.directProvider;
          }
        })
        .catch(() => {});
    };
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(prefetch, { timeout: 3000 });
      return () => win.cancelIdleCallback?.(id);
    }
    const t = setTimeout(prefetch, 1800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted in-app browsers
    }
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDark]);

  // Admin sample data seeding runs lazily inside AdminDashboard when #admin is opened,
  // avoiding downloading the Firebase SDK bundle on initial customer homepage load.

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPackageModalOpen(false);
        setIsConfirmationModalOpen(false);
        setShowTechDetails(false);
        setIsTechnicalDetailsOpen(false);
        setIsTimePickerOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#admin') {
        setCurrentView('admin');
      } else if (hash === '#privacy') {
        setCurrentView('privacy');
      } else if (hash === '#terms') {
        setCurrentView('terms');
      }
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const parseServiceValueINR = (serviceText?: string): number => {
    if (!serviceText) return 1.0;
    const cleaned = serviceText.replace(/,/g, '');
    const rupeeMatch = cleaned.match(/₹\s*(\d+(?:\.\d+)?)/);
    if (rupeeMatch) {
      const parsed = parseFloat(rupeeMatch[1]);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
    }
    return 1.0;
  };

  const fireLeadConversion = (options?: {
    value?: number;
    currency?: string;
    transactionId?: string;
    isLeadFormSubmit?: boolean;
  }) => {
    if (typeof window === 'undefined') return;
    const convValue =
      typeof options?.value === 'number' && Number.isFinite(options.value) && options.value > 0
        ? options.value
        : 1.0;
    const convCurrency = options?.currency || 'INR';
    const gtagFn =
      typeof window.gtag === 'function'
        ? window.gtag
        : (...args: unknown[]) => {
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push(args);
          };

    if (options?.isLeadFormSubmit) {
      gtagFn('event', 'conversion', {
        send_to: 'AW-17586403307/OuGDCIvZkcsdEOvv7MFB',
        value: convValue,
        currency: convCurrency,
        ...(options.transactionId ? { transaction_id: options.transactionId } : {}),
      });
    }

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'conversion', {
        send_to: 'AW-17586403307/v2iuCP_DnIIdEOvv7MFB',
        value: convValue,
        currency: convCurrency,
      });
      window.gtag('event', 'conversion', {
        send_to: 'AW-18313979172/doJMCNeauYkdEKTK5JxE',
        value: convValue,
        currency: convCurrency,
      });
      window.gtag('event', 'conversion', {
        send_to: 'AW-18313979172/_0_OCPnK0okdEKTK5JxE',
        value: convValue,
        currency: convCurrency,
      });
      window.gtag('event', 'conversion', {
        send_to: 'AW-17586403307/EvEbCPiDm4IdEOvv7MFB',
        value: convValue,
        currency: convCurrency,
      });
      window.gtag('event', 'conversion', {
        send_to: 'AW-18313979172/gVmhCI-SzP8cEKTK5JxE',
        value: convValue,
        currency: convCurrency,
      });
      window.gtag('event', 'conversion', {
        send_to: 'AW-18313979172/mupQCP_io-4cEKTK5JxE',
        value: convValue,
        currency: convCurrency,
      });
      window.gtag('event', 'conversion', {
        send_to: 'AW-17586403307/D8AlCOPU7-scEOvv7MFB',
        value: convValue,
        currency: convCurrency,
      });
      window.gtag('event', 'conversion', {
        send_to: 'AW-17586403307/_HFpCPKBlbYdEOvv7MFB',
        value: convValue,
        currency: convCurrency,
      });
      window.gtag('event', 'conversion', {
        send_to: 'AW-17586403307/Cz5lCL23i7cdEOvv7MFB',
        value: convValue,
        currency: convCurrency,
      });
      window.gtag('event', 'conversion', {
        send_to: 'AW-17586403307/1aw0CNu6xLcdEOvv7MFB',
        value: convValue,
        currency: convCurrency,
      });
    }
    if (typeof window.gtag_report_conversion === 'function') {
      window.gtag_report_conversion(undefined, convValue, convCurrency, options?.transactionId);
    }
  };
  
  const [locationSearch, setLocationSearch] = useState('');
  const [heroBrand, setHeroBrand] = useState("");
  const [heroModel, setHeroModel] = useState("");
  const [heroName, setHeroName] = useState("");
  const [heroPhone, setHeroPhone] = useState("");
  const [heroService, setHeroService] = useState("Basic General Service - ₹699");
  const [bookingDate, setBookingDate] = useState(() => getTodayIST());
  const [bookingTime, setBookingTime] = useState(() => getCurrentTimeHHMM());
  const [modalWatchTime, setModalWatchTime] = useState(() => getCurrentTimeHHMM());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingFormError, setBookingFormError] = useState<string | null>(null);
  const [modalFormError, setModalFormError] = useState<string | null>(null);
  const [lastConfirmedBooking, setLastConfirmedBooking] = useState<{
    bookingId: string;
    fullName: string;
    phone: string;
    vehicleModel: string;
    location: string;
    service: string;
    price: string;
    date: string;
    time: string;
    whatsappUrl: string;
  } | null>(null);
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const heroFormRef = React.useRef<HTMLFormElement | null>(null);
  const quickFormRef = React.useRef<HTMLFormElement | null>(null);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [gpsDetected, setGpsDetected] = useState(false);
  const lastGpsAreaRef = React.useRef<{ area: string; ts: number } | null>(null);
  const gpsResetTimerRef = React.useRef<number | null>(null);

  const handleGpsAutoDetect = () => {
    if (isDetectingLocation) return;

    const applyArea = (areaName: string, cacheResult = true) => {
      const clean = areaName.replace(/,\s*(Bengaluru|Bangalore).*$/i, '').trim() || activeLocation || 'Indiranagar';
      setLocationSearch(`${clean}, Bengaluru`);
      setActiveLocation(clean);
      setIsDetectingLocation(false);
      setGpsDetected(true);
      if (cacheResult) {
        lastGpsAreaRef.current = { area: clean, ts: Date.now() };
      }
      if (gpsResetTimerRef.current) window.clearTimeout(gpsResetTimerRef.current);
      gpsResetTimerRef.current = window.setTimeout(() => setGpsDetected(false), 1800);
    };

    // Instant 0ms return if GPS was already resolved in the last 2 minutes
    if (lastGpsAreaRef.current && Date.now() - lastGpsAreaRef.current.ts < 120000) {
      applyArea(lastGpsAreaRef.current.area, false);
      return;
    }

    setIsDetectingLocation(true);
    setGpsDetected(false);

    const getNearestBengaluruHub = (lat: number, lng: number): string | null => {
      if (lat < 12.65 || lat > 13.30 || lng < 77.30 || lng > 77.90) return null;
      let nearest = BENGALURU_LOCALITY_COORDS[0];
      let minDist = Number.POSITIVE_INFINITY;
      for (const hub of BENGALURU_LOCALITY_COORDS) {
        const dLat = lat - hub.lat;
        const dLng = lng - hub.lng;
        const dist = dLat * dLat + dLng * dLng;
        if (dist < minDist) {
          minDist = dist;
          nearest = hub;
        }
      }
      return nearest.name;
    };

    if (!navigator.geolocation) {
      applyArea(activeLocation || 'Indiranagar');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const nearestHub = getNearestBengaluruHub(latitude, longitude);

        // Instant zero-wait fill from local Bengaluru hub coordinates
        if (nearestHub) {
          applyArea(nearestHub);
        }

        // Silent background reverse-geocode refinement (never blocks the UI when nearestHub matched)
        try {
          const controller = new AbortController();
          const timer = window.setTimeout(() => controller.abort(), 1800);
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=16`,
            { signal: controller.signal, headers: { 'Accept-Language': 'en' } }
          );
          window.clearTimeout(timer);
          if (res.ok) {
            const data = await res.json();
            const addr = data?.address || {};
            const locality =
              addr.suburb ||
              addr.neighbourhood ||
              addr.city_district ||
              addr.town ||
              addr.village ||
              addr.road;
            if (locality && typeof locality === 'string' && !/bengaluru|bangalore/i.test(locality)) {
              applyArea(locality);
              return;
            }
          }
        } catch {
          // Nearest Bengaluru hub already applied cleanly
        }

        if (!nearestHub) {
          applyArea(activeLocation || 'Indiranagar');
        }
      },
      () => {
        applyArea(activeLocation || 'Indiranagar', false);
      },
      { enableHighAccuracy: false, timeout: 2200, maximumAge: 300000 }
    );
  };

  // SEO Deep-Linking & Dynamic Title for Bengaluru Local Search Intent (?area=, ?brand=, ?service=, ?q=)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const areaParam = params.get('area')?.trim();
    const brandParam = params.get('brand')?.trim();
    const serviceParam = params.get('service')?.trim();
    const qParam = params.get('q')?.trim();

    if (areaParam) {
      setLocationSearch(`${areaParam}, Bengaluru`);
      setActiveLocation(areaParam);
    }
    if (brandParam) {
      const matchedBrand = Object.keys(MODELS_BY_BRAND).find(
        (b) => b.toLowerCase() === brandParam.toLowerCase()
      );
      if (matchedBrand) setHeroBrand(matchedBrand);
    }
    if (serviceParam) {
      const matchedOpt = QUICK_SERVICE_OPTIONS.find(
        (o) =>
          o.id.toLowerCase().includes(serviceParam.toLowerCase()) ||
          o.name.toLowerCase().includes(serviceParam.toLowerCase())
      );
      if (matchedOpt) setHeroService(matchedOpt.id);
    }
    if (qParam && !areaParam && !brandParam) {
      setLocationSearch(qParam);
    }
  }, []);

  useEffect(() => {
    const cleanArea = locationSearch.split(',')[0].trim();
    if (currentView === 'admin') {
      document.title = 'Admin Portal | Yes Bike Service Bengaluru';
    } else if (currentView === 'privacy') {
      document.title = 'Privacy Policy | Yes Bike Service Bengaluru';
    } else if (currentView === 'terms') {
      document.title = 'Terms of Service | Yes Bike Service Bengaluru';
    } else if (cleanArea && heroBrand) {
      document.title = `${heroBrand} Service in ${cleanArea}, Bengaluru | Yes Bike Service`;
    } else if (cleanArea) {
      document.title = `Doorstep Bike Service in ${cleanArea}, Bengaluru | Yes Bike Service`;
    } else if (heroBrand) {
      document.title = `${heroBrand} Doorstep Service in Bengaluru | Yes Bike Service`;
    } else {
      document.title = 'Yes Bike Service – Doorstep Bike Service in Bengaluru';
    }
  }, [currentView, locationSearch, heroBrand]);

  // Exact Booking Confirmation Message Generator
  const generateBookingConfirmationMessage = (data: {
    bookingId: string;
    customerName: string;
    phone: string;
    location: string;
    vehicleModel: string;
    serviceName: string;
    bookingDate: string;
    serviceTime: string;
  }) => {
    const cleanPhone = data.phone.trim();
    const formattedPhone = cleanPhone.startsWith('+91')
      ? cleanPhone
      : cleanPhone.startsWith('91') && cleanPhone.length === 12
      ? `+${cleanPhone}`
      : `+91 ${cleanPhone}`;

    return `🏍️🛵 BOOKING CONFIRMED!

Hello ${data.customerName}! 👋

Thank you for choosing YES BIKE SERVICE. Your booking has been received! ✅

📋 BOOKING DETAILS
🆔 ID: ${data.bookingId}
👤 Name: ${data.customerName}
📞 Phone: ${formattedPhone}
📍 Location: ${data.location}
🏍️ Vehicle: ${data.vehicleModel}
🔧 Service: ${data.serviceName}
📅 Date: ${data.bookingDate}
⏰ Time: ${data.serviceTime}

🔧 MECHANIC ASSIGNMENT IN PROGRESS
📞 Our mechanic will call you within 10 minutes to confirm your service.

🙏 Thank you for trusting us!

🏍️ YES BIKE SERVICE | BENGALURU
Expert Bike & Scooter Care, Right at Your Doorstep.
Sit back and relax. We've got your bike covered!`;
  };

  // Live IST Clock that ticks every 10 seconds
  const [liveClockTime, setLiveClockTime] = useState<string>(() => formatTime12Hour(getCurrentTimeHHMM()));
  const [timeMode, setTimeMode] = useState<'same_time' | 'custom'>('same_time');
  const [isSameTimeActive, setIsSameTimeActive] = useState<boolean>(true);
  const [sameTimeNotice, setSameTimeNotice] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.hidden) return;
      const next = formatTime12Hour(getCurrentTimeHHMM());
      setLiveClockTime((prev) => (prev === next ? prev : next));
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  // Time Picker Modal State (Mobile-responsive dialog with Same Time, Clear, Cancel, Set)
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const [timePickerTarget, setTimePickerTarget] = useState<'hero' | 'package'>('hero');
  const [pickerNotice, setPickerNotice] = useState<string | null>(null);
  const [pickerHour, setPickerHour] = useState<number>(() => {
    const parsed = parseTime12Hour(getCurrentTimeHHMM());
    return parsed.hour;
  });
  const [pickerMinute, setPickerMinute] = useState<string>(() => {
    const parsed = parseTime12Hour(getCurrentTimeHHMM());
    return parsed.minute;
  });
  const [pickerPeriod, setPickerPeriod] = useState<'AM' | 'PM'>(() => {
    const parsed = parseTime12Hour(getCurrentTimeHHMM());
    return parsed.period;
  });

  const applySameTime = (target?: 'hero' | 'package' | 'picker') => {
    const now = getCurrentTimeHHMM();
    const today = getTodayIST();
    setBookingTime(now);
    setModalWatchTime(now);
    setBookingDate(today);
    setIsSameTimeActive(true);
    setTimeMode('same_time');
    const formatted = formatTime12Hour(now);

    const parsed = parseTime12Hour(now);
    setPickerHour(parsed.hour);
    setPickerMinute(parsed.minute);
    setPickerPeriod(parsed.period);

    setSameTimeNotice(`⚡ Simple Same Time: Today at ${formatted} (Instant Doorstep Dispatch)`);
    setPickerNotice(`⚡ Simple Same Time: ${formatted} (Ready for ASAP booking)`);

    setTimeout(() => {
      setSameTimeNotice(null);
    }, 3500);
  };

  const openTimePicker = (target: 'hero' | 'package') => {
    setTimePickerTarget(target);
    const currentTimeStr = bookingTime || getCurrentTimeHHMM();
    const parsed = parseTime12Hour(currentTimeStr);
    setPickerHour(parsed.hour);
    setPickerMinute(parsed.minute);
    setPickerPeriod(parsed.period);
    setPickerNotice(null);
    setIsTimePickerOpen(true);
  };

  const getFormattedPickerTime24 = (h: number, m: string, p: 'AM' | 'PM'): string => {
    let hour24 = h % 12;
    if (p === 'PM') hour24 += 12;
    return `${String(hour24).padStart(2, '0')}:${m.padStart(2, '0')}`;
  };

  const handlePickerSameTime = () => {
    applySameTime(timePickerTarget);
  };

  const handlePickerClear = () => {
    setBookingTime('');
    setModalWatchTime('');
    setIsSameTimeActive(false);
    setIsTimePickerOpen(false);
  };

  const handlePickerCancel = () => {
    setIsTimePickerOpen(false);
  };

  const handlePickerSet = () => {
    const time24 = getFormattedPickerTime24(pickerHour, pickerMinute, pickerPeriod);
    setBookingTime(time24);
    setModalWatchTime(time24);
    const now = getCurrentTimeHHMM();
    if (time24 === now && bookingDate === getTodayIST()) {
      setIsSameTimeActive(true);
    } else {
      setIsSameTimeActive(false);
    }
    setIsTimePickerOpen(false);
  };

  const handlePresetOffset = (minsToAdd: number) => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + minsToAdd);
    const h24 = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    const p: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
    let h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    setPickerHour(h12);
    setPickerMinute(m);
    setPickerPeriod(p);
  };

  const [modalBrand, setModalBrand] = useState("");
  const [modalModel, setModalModel] = useState("");
  const [modalVehicle, setModalVehicle] = useState<'Bike' | 'Scooter'>('Bike');
  const [modalService, setModalService] = useState<string>(QUICK_SERVICE_OPTIONS[0].id);
  const [activeLocation, setActiveLocation] = useState('Indiranagar');

  useEffect(() => {
    if (isPackageModalOpen) {
      setModalService(findMatchingQuickServiceId(selectedPackage?.name));
      setModalFormError(null);
      if (selectedPackage?.name.includes('Royal Enfield')) {
        setModalVehicle('Bike');
      }
    }
  }, [isPackageModalOpen, selectedPackage]);

  const dispatchBookingAutomatically = (
    message: string,
    details: {
      bookingId: string;
      fullName: string;
      phone: string;
      vehicle: string;
      brand: string;
      model: string;
      location: string;
      service: string;
      date: string;
      time: string;
    },
    preOpenedWindow?: Window | null
  ) => {
    const conversionValue = parseServiceValueINR(details.service);
    fireLeadConversion({
      value: conversionValue,
      currency: 'INR',
      transactionId: details.bookingId,
      isLeadFormSubmit: true,
    });

    // 1. Automatically send booking details in background via AJAX
    const formattedPhone = details.phone.startsWith('+91') ? details.phone : `+91 ${details.phone}`;
    const vehicleModel = `${details.vehicle} - ${details.brand} ${details.model}`.trim();
    const payload = {
      _subject: `🔔 NEW BOOKING RECEIVED! (${details.bookingId}) - ${details.fullName}`,
      _template: "box",
      _captcha: "false",
      Admin_Notification: "🔔 NEW BOOKING RECEIVED! Hello Admin! 👋 You have received a new bike service booking. 📢 A new customer booking has arrived. Please check the Admin Panel and accept the booking.",
      Booking_ID: details.bookingId,
      Customer_Name: details.fullName,
      Customer_Phone: formattedPhone,
      Customer_Location: details.location,
      Vehicle_Model: vehicleModel,
      Service_Name: details.service,
      Booking_Date: details.date,
      Service_Time: details.time,
      Mechanic_Status: "Assignment in Progress",
      Message: message,
    };

    const reportEmailStatus = (emailStatus: 'sent' | 'unverified' | 'failed', emailProvider: string, emailError?: string) => {
      try {
        fetch(`/api/bookings/${encodeURIComponent(details.bookingId)}/email-status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ emailStatus, emailProvider, emailError }),
          keepalive: true,
        }).catch(() => {});
      } catch {
        // Non-fatal status update
      }
    };

    let browserRelayStarted = false;
    const runBrowserFormSubmitFallback = () => {
      if (browserRelayStarted) return;
      browserRelayStarted = true;

      const formSubmitToken = (import.meta.env.VITE_FORMSUBMIT_TOKEN || "aec7b4f27db93e41fabe16efbecddbb7").trim();

      const sendFormDataFallback = (ajaxReason: string) => {
        try {
          const fd = new FormData();
          Object.entries(payload).forEach(([k, v]) => fd.append(k, String(v ?? "")));
          fd.append("_honey", "");
          fetch(`https://formsubmit.co/${encodeURIComponent(formSubmitToken)}`, {
            method: "POST",
            mode: "no-cors",
            body: fd,
            keepalive: true,
          })
            // mode: 'no-cors' returns an opaque response even on HTTP 521/500, so record honestly as unverified
            .then(() => reportEmailStatus("unverified", "formsubmit-formdata", ajaxReason))
            .catch((err) => reportEmailStatus("failed", "formsubmit-formdata", err?.message || ajaxReason));
        } catch {
          reportEmailStatus("failed", "formsubmit-formdata", ajaxReason);
        }
      };

      try {
        fetch(`https://formsubmit.co/ajax/${encodeURIComponent(formSubmitToken)}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
          keepalive: true,
        })
          .then(async (res) => {
            const data = await res.json().catch(() => null);
            const msg = String(data?.message || "");
            if (res.ok && (data?.success === true || data?.success === "true")) {
              reportEmailStatus("sent", "formsubmit-ajax");
            } else if (/activat/i.test(msg)) {
              reportEmailStatus(
                "unverified",
                "formsubmit-activation",
                "Open the FormSubmit email in bikeservice134@gmail.com and click Activate Form for this URL."
              );
            } else {
              sendFormDataFallback(`FormSubmit AJAX HTTP ${res.status}`);
            }
          })
          .catch((err) => {
            sendFormDataFallback(err?.message || "FormSubmit AJAX unreachable");
          });
      } catch {
        sendFormDataFallback("FormSubmit AJAX error");
      }
    };

    // 1. Keep FormSubmit ON synchronously at 0ms (before WhatsApp opens) whenever no direct Gmail SMTP / Resend key is configured.
    //    Uses keepalive: true so delivery completes even if mobile browser switches immediately to WhatsApp.
    if (!hasDirectServerEmailRef.current) {
      runBrowserFormSubmitFallback();
    }

    // 2. Save booking permanently on server and dispatch directly via Gmail SMTP / Resend / Web3Forms when configured.
    const serverBody = JSON.stringify({
      bookingId: details.bookingId,
      fullName: details.fullName,
      phone: formattedPhone,
      location: details.location,
      vehicle: vehicleModel,
      service: details.service,
      date: details.date,
      time: details.time,
      message,
      clientEmailDispatched: true,
    });

    const sendServerBeaconBackup = () => {
      try {
        if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
          navigator.sendBeacon("/api/send-booking", new Blob([serverBody], { type: "application/json" }));
        }
      } catch {
        // Ignore beacon errors
      }
    };

    try {
      fetch("/api/send-booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: serverBody,
        keepalive: true,
      })
        .then(async (res) => {
          const data = await res.json().catch(() => null);
          hasDirectServerEmailRef.current = Boolean(data?.authenticatedProvider);
          if (!data?.authenticatedProvider) {
            runBrowserFormSubmitFallback();
          }
        })
        .catch(() => {
          sendServerBeaconBackup();
          runBrowserFormSubmitFallback();
        });
    } catch {
      sendServerBeaconBackup();
      runBrowserFormSubmitFallback();
    }

    // 3. Copy confirmation text & persist booking asynchronously so submit button & WhatsApp open with zero lag
    queueMicrotask(() => {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(message).catch(() => {});
        }
      } catch {
        // Ignore clipboard errors
      }

      try {
        const savedBookings = localStorage.getItem('yesbike_admin_bookings');
        const list = savedBookings ? JSON.parse(savedBookings) : [];
        const priceMatch = details.service.replace(/,/g, '').match(/₹\s*(\d+)/);
        const serviceAmount = priceMatch ? parseInt(priceMatch[1], 10) : 699;
        const nowIso = new Date().toISOString();
        const newBookingRecord = {
          id: details.bookingId,
          customerName: details.fullName,
          phone: formattedPhone,
          location: details.location,
          addressDetails: `${details.location}, Bengaluru`,
          googleMapsUrl: `https://maps.google.com/?q=${encodeURIComponent(details.location + ' Bengaluru')}`,
          vehicleType: (details.vehicle === 'Scooter' ? 'Scooter' : 'Bike'),
          brand: details.brand,
          model: details.model,
          serviceType: details.service,
          date: details.date,
          time: details.time,
          amount: serviceAmount,
          advancePaid: 0,
          remainingBalance: serviceAmount,
          paymentMethod: 'UPI / GPay',
          paymentStatus: 'Unpaid',
          status: 'pending',
          createdAt: nowIso,
          isNew: true,
          history: [
            {
              timestamp: nowIso.replace('T', ' ').substring(0, 16),
              status: 'pending',
              note: 'Customer submitted doorstep booking',
              updatedBy: 'Storefront Portal'
            }
          ]
        };
        const updatedList = [newBookingRecord, ...list.filter((b: any) => b.id !== details.bookingId)];
        localStorage.setItem('yesbike_admin_bookings', JSON.stringify(updatedList));
        window.dispatchEvent(new Event('storage'));
        window.dispatchEvent(new CustomEvent('yesbike_new_booking', { detail: newBookingRecord }));
        try {
          if (typeof BroadcastChannel !== 'undefined') {
            const ch = new BroadcastChannel('yesbike_bookings');
            ch.postMessage({ type: 'booking:created', booking: newBookingRecord });
            ch.close();
          }
        } catch {
          // Ignore BroadcastChannel errors
        }

        // Persist permanently into Firestore database (uses pre-warmed dynamic module)
        prefetchPersistence()
          .then(({ saveBookingPermanently }) => saveBookingPermanently(newBookingRecord as any))
          .catch((err) => {
            console.warn('[Firestore] Booking persist notice:', err);
          });
      } catch {
        // Ignore storage errors
      }
    });
  };

  const getHeroBookingData = () => {
    const fullName = heroName.trim() || 'Rider';
    const cleanPhone = heroPhone.trim().replace(/\D/g, '');
    const formattedPhone = cleanPhone.length === 10
      ? `+91 ${cleanPhone}`
      : cleanPhone.startsWith('91') && cleanPhone.length === 12
      ? `+${cleanPhone}`
      : cleanPhone ? `+91 ${cleanPhone}` : '+91 9999999999';
    const brand = heroBrand || 'Hero';
    const model = heroModel || MODELS_BY_BRAND[brand]?.[0] || '';
    const location = locationSearch.trim() || 'Bengaluru';
    const service = heroService || 'Basic General Service - ₹699';
    const date = bookingDate || getTodayIST();
    let time = bookingTime || formatTime12Hour(getCurrentTimeHHMM());
    if (time && time.includes(':') && !time.includes('AM') && !time.includes('PM')) {
      try {
        const [h, m] = time.split(':');
        const hour = parseInt(h, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const formattedHour = hour % 12 || 12;
        time = `${String(formattedHour).padStart(2, '0')}:${m} ${ampm}`;
      } catch {}
    }
    const bookingId = `ID-${Math.floor(10000 + Math.random() * 90000)}`;
    const vehicleModel = `${heroVehicle} - ${brand} ${model}`.trim();

    const message = generateBookingConfirmationMessage({
      bookingId,
      customerName: fullName,
      phone: formattedPhone,
      location,
      vehicleModel,
      serviceName: service,
      bookingDate: date,
      serviceTime: time,
    });

    return {
      bookingId,
      fullName,
      phone: formattedPhone,
      location,
      vehicleModel,
      brand,
      model,
      service,
      date,
      time,
      message,
    };
  };

  const normalizeIndianPhoneDigits = (raw: string): string => {
    const trimmed = raw.trim();
    const withoutPrefix = trimmed.replace(/^\+?91[\s-]*/, '');
    const digits = withoutPrefix.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
    return digits;
  };

  const handlePhoneInputChange = (raw: string) => {
    setHeroPhone(normalizeIndianPhoneDigits(raw).slice(0, 10));
    if (bookingFormError) setBookingFormError(null);
    if (modalFormError) setModalFormError(null);
  };

  const orderedVehicleBrands = React.useMemo(() => {
    const allBrands = Object.keys(MODELS_BY_BRAND);
    if (heroVehicle !== 'Scooter') return allBrands;
    const scooterPriority = ['Honda', 'TVS', 'Suzuki', 'Yamaha', 'Hero', 'Aprilia', 'Vespa', 'Mahindra', 'Piaggio', 'Other'];
    const prioritySet = new Set(scooterPriority);
    return [
      ...scooterPriority.filter((b) => allBrands.includes(b)),
      ...allBrands.filter((b) => !prioritySet.has(b)),
    ];
  }, [heroVehicle]);

  const orderedModalVehicleBrands = React.useMemo(() => {
    const allBrands = Object.keys(MODELS_BY_BRAND);
    if (modalVehicle !== 'Scooter') return allBrands;
    const scooterPriority = ['Honda', 'TVS', 'Suzuki', 'Yamaha', 'Hero', 'Aprilia', 'Vespa', 'Mahindra', 'Piaggio', 'Other'];
    const prioritySet = new Set(scooterPriority);
    return [
      ...scooterPriority.filter((b) => allBrands.includes(b)),
      ...allBrands.filter((b) => !prioritySet.has(b)),
    ];
  }, [modalVehicle]);

  const selectedHeroServiceOption =
    QUICK_SERVICE_OPTIONS.find((opt) => opt.id === heroService) || QUICK_SERVICE_OPTIONS[0];

  const selectedModalServiceOption =
    QUICK_SERVICE_OPTIONS.find((opt) => opt.id === modalService) || QUICK_SERVICE_OPTIONS[0];

  const heroCompletionCount =
    (heroName.trim().length >= 2 ? 1 : 0) +
    (heroPhone.length === 10 ? 1 : 0) +
    (heroBrand && (heroModel || (MODELS_BY_BRAND[heroBrand]?.length || 0) === 0) ? 1 : 0) +
    (locationSearch.trim().length >= 2 ? 1 : 0);
  const heroCompletionPercent = heroCompletionCount * 25;

  const modalCompletionCount =
    (heroName.trim().length >= 2 ? 1 : 0) +
    (heroPhone.length === 10 ? 1 : 0) +
    (modalBrand && (modalModel || (MODELS_BY_BRAND[modalBrand]?.length || 0) === 0) ? 1 : 0) +
    (locationSearch.trim().length >= 2 ? 1 : 0);
  const modalCompletionPercent = modalCompletionCount * 25;

  const submitBookingForm = (formEl?: HTMLFormElement | null) => {
    const scope: ParentNode = formEl || document;
    const cleanPhone = normalizeIndianPhoneDigits(heroPhone);
    const trimmedName = heroName.trim();
    const trimmedLocation = locationSearch.trim();

    if (trimmedName.length < 2) {
      setBookingFormError('Please enter your name so the mechanic can reach you.');
      const input = scope.querySelector('input[name="name"]') as HTMLInputElement | null;
      input?.focus();
      return;
    }

    if (cleanPhone.length !== 10) {
      setBookingFormError('Please enter a valid 10-digit mobile number.');
      const input = scope.querySelector('input[name="phone"]') as HTMLInputElement | null;
      input?.focus();
      return;
    }

    if (!heroBrand) {
      setBookingFormError('Please select your two-wheeler brand.');
      const select = scope.querySelector('select[name="brand"]') as HTMLSelectElement | null;
      select?.focus();
      return;
    }

    if (!heroModel && (MODELS_BY_BRAND[heroBrand]?.length || 0) > 0) {
      setBookingFormError(`Please select your ${heroBrand} model.`);
      const select = scope.querySelector('select[name="model"]') as HTMLSelectElement | null;
      select?.focus();
      return;
    }

    if (trimmedLocation.length < 2) {
      setBookingFormError('Enter your Bengaluru locality or tap GPS to auto-detect.');
      const input = scope.querySelector('input[name="location"]') as HTMLInputElement | null;
      input?.focus();
      return;
    }

    setBookingFormError(null);
    setIsSubmitting(true);

    const bookingData = getHeroBookingData();
    const whatsappUrl = `https://wa.me/917090400617?text=${encodeURIComponent(bookingData.message)}`;

    // Queue background email & persist booking BEFORE switching to WhatsApp so mobile browsers never drop it
    dispatchBookingAutomatically(bookingData.message, {
      bookingId: bookingData.bookingId,
      fullName: bookingData.fullName,
      phone: cleanPhone,
      vehicle: heroVehicle,
      brand: bookingData.brand,
      model: bookingData.model,
      location: bookingData.location,
      service: bookingData.service,
      date: bookingData.date,
      time: bookingData.time,
    });

    try {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    } catch {}

    setLastConfirmedBooking({
      bookingId: bookingData.bookingId,
      fullName: bookingData.fullName,
      phone: bookingData.phone,
      vehicleModel: bookingData.vehicleModel,
      location: bookingData.location,
      service: selectedHeroServiceOption.name,
      price: selectedHeroServiceOption.price,
      date: bookingData.date,
      time: bookingData.time,
      whatsappUrl,
    });
    setIsConfirmationModalOpen(true);
    setHeroSuccess(true);
    setTimeout(() => setIsSubmitting(false), 220);
  };

  const handleHeroSubmitClick = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    submitBookingForm(heroFormRef.current);
  };

  const handleBookService = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitBookingForm(e.currentTarget);
  };
  
  useEffect(() => {
    const locations = ['Indiranagar', 'Koramangala', 'HSR Layout', 'Whitefield', 'Jayanagar'];
    const interval = setInterval(() => {
      if (document.hidden) return;
      setActiveLocation((prev) => {
        const candidates = locations.filter((l) => l !== prev);
        return candidates[Math.floor(Math.random() * candidates.length)] || locations[0];
      });
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const faqItems = [
    {
      q: "1. What is doorstep bike service?",
      schemaQ: "What is doorstep bike service?",
      a: "Doorstep bike service brings certified two-wheeler mechanics directly to your home, office, or roadside across Bengaluru. Mechanics arrive in ~30 minutes fully equipped with professional tools, diagnostic equipment, and genuine spare parts.",
      icon: Home
    },
    {
      q: "2. Which two-wheeler brands do you service in Bengaluru?",
      schemaQ: "Which two-wheeler brands do you service in Bengaluru?",
      a: "We service all major bike and scooter brands in Bengaluru including Honda (Activa, Dio, Shine), Royal Enfield (Classic 350, Hunter 350, Interceptor 650), TVS (Jupiter, Ntorq, Apache), Bajaj (Pulsar, Dominar), Yamaha, Suzuki (Access 125), Hero, KTM, Vespa, and Jawa.",
      icon: Bike
    },
    {
      q: "3. How do I book a doorstep bike mechanic in Bengaluru?",
      schemaQ: "How do I book a doorstep bike mechanic in Bengaluru?",
      a: "Simply enter your name, phone number, bike brand and model, Bengaluru locality, and preferred date and time in our booking form, then submit to schedule a verified mechanic at your doorstep.",
      icon: Calendar
    },
    {
      q: "4. Do I need to provide tools or equipment?",
      schemaQ: "Do I need to provide tools or equipment?",
      a: "No, our mechanics carry a full mobile workshop with all necessary professional tools, diagnostics, battery jump-starters, and genuine consumables. You only need to provide space to park and work on the vehicle.",
      icon: Wrench
    },
    {
      q: "5. How long does a doorstep bike service take?",
      schemaQ: "How long does a doorstep bike service take?",
      a: "A standard general service typically takes between 60 to 90 minutes. Quick emergency jump-start and puncture repair services take approximately 20 to 30 minutes.",
      icon: Clock
    },
    {
      q: "6. What doorstep bike services are available and what are the prices?",
      schemaQ: "What doorstep bike services are available and what are the prices?",
      a: "We offer Basic General Service at ₹699, General Service with Engine Oil at ₹1,349, Royal Enfield 350cc–500cc General Service at ₹2,399/-, Royal Enfield 650cc Twin Service at ₹3,999, Jump Start Service at ₹449, and Puncture Repair at ₹599.",
      icon: Shield
    },
    {
      q: "7. Is there any advance payment required?",
      schemaQ: "Is there any advance payment required?",
      a: "No advance payment is required. You pay via UPI, Google Pay, PhonePe, Paytm, or cash only after your bike or scooter service is completed with a 30-day / 500 km warranty.",
      icon: CheckCircle2
    },
    {
      q: "8. Which areas in Bengaluru do you cover?",
      schemaQ: "Which areas in Bengaluru do you cover?",
      a: "We cover all major Bengaluru localities including Koramangala, Indiranagar, HSR Layout, Whitefield, Marathahalli, Bellandur, Electronic City, Jayanagar, JP Nagar, BTM Layout, Hebbal, Yelahanka, Malleshwaram, Rajajinagar, Banashankari, Sarjapur Road, and KR Puram.",
      icon: MapPin
    }
  ];

  if (currentView === "admin") {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-white text-zinc-950 font-bold text-sm">
            Loading Admin Portal...
          </div>
        }
      >
        <AdminDashboard
          onReturnToHome={() => {
            if (window.location.hash === '#admin') {
              window.history.pushState(null, '', window.location.pathname);
            }
            setCurrentView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-950 dark:text-zinc-100 font-sans transition-colors duration-300">
      
      {/* HEADER */}
      <header className="fixed top-0 w-full z-50 bg-white/95 dark:bg-zinc-950/95 border-b border-amber-300/60 dark:border-amber-500/25 backdrop-blur-xl shadow-[0_4px_20px_rgba(24,24,27,0.05)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
        {/* Top brand accent hairline */}
        <div className="h-[2.5px] w-full bg-gradient-to-r from-amber-400 via-amber-500 to-emerald-500" aria-hidden="true"></div>
        <div className="max-w-7xl mx-auto px-2.5 sm:px-5 h-12 sm:h-14 flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Brand Logo Lockup */}
          <button 
            type="button"
            onClick={() => { 
              setCurrentView('home'); 
              setIsMobileMenuOpen(false); 
              window.scrollTo({ top: 0, behavior: 'smooth' }); 
            }} 
            className="group flex items-center gap-1.5 sm:gap-2.5 text-left cursor-pointer min-w-0 shrink-0 focus:outline-none"
          >
            <YesBikeLogo priority={true} className="w-7 h-7 sm:w-9 sm:h-9 lg:w-10 lg:h-10 ring-2 ring-amber-400/70 group-hover:scale-105 transition-transform duration-200 shrink-0" />
            <span className="text-[13px] min-[375px]:text-[14.5px] sm:text-lg lg:text-[21px] font-black tracking-[-0.02em] leading-none whitespace-nowrap">
              <span className="text-amber-600 dark:text-amber-400">Yes</span>{' '}
              <span className="text-zinc-950 dark:text-white">Bike Service</span>
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2 lg:gap-3.5 xl:gap-5">
            {[
              { label: 'Home', href: '#home' },
              { label: 'Packages', href: '#pricing' },
              { label: 'Jump Start', href: '#jump-start-services' },
              { label: 'Brands', href: '#brands' },
              { label: 'How It Works', href: '#how-it-works' },
              { label: 'Reviews', href: '#reviews' },
              { label: 'FAQ', href: '#faq' }
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => {
                  if (currentView !== 'home') setCurrentView('home');
                }}
                className="relative py-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:text-amber-700 dark:hover:text-amber-400 transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0.5 after:h-[2px] after:rounded-full after:bg-gradient-to-r after:from-amber-500 after:to-emerald-500 after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-sm"
              >
                {item.label}
              </a>
            ))}
          </nav>
          
          {/* Right Actions & Header Service Packages CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigateToServicePackages('all')}
              className="group inline-flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-zinc-950 px-2.5 sm:px-3.5 lg:px-4 py-1.5 rounded-xl font-black text-[10px] min-[390px]:text-[11px] sm:text-xs leading-none tracking-tight shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_3px_12px_rgba(245,158,11,0.28)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_6px_18px_rgba(245,158,11,0.38)] border border-amber-500/60 transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.96] min-h-[34px] sm:min-h-[36px] whitespace-nowrap cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
              aria-label="Explore Our Packages"
            >
              <Wrench className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-zinc-950 shrink-0 transition-transform duration-150 group-hover:-rotate-12 group-active:rotate-0" />
              <span>Explore Our Packages</span>
              <ArrowRight className="hidden sm:inline-block w-3.5 h-3.5 text-zinc-950 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
            </button>

            <button 
              onClick={() => setIsDark(!isDark)} 
              className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-amber-400 transition-colors cursor-pointer flex items-center justify-center text-zinc-800 dark:text-zinc-200 shrink-0" 
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" /> : <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-zinc-700" />}
            </button>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-amber-400 hover:text-zinc-950 dark:hover:text-zinc-950 transition-colors cursor-pointer flex items-center justify-center shrink-0"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-zinc-200 dark:border-zinc-800 bg-white/98 dark:bg-zinc-950/98 max-h-[calc(100dvh-3.5rem)] overflow-y-auto animate-in slide-in-from-top-2 duration-200 shadow-2xl">
            <div className="max-w-7xl mx-auto px-4 py-4 space-y-3">
              {/* Mobile Drawer Brand Header */}
              <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-200/80 dark:border-zinc-800">
                <YesBikeLogo className="w-10 h-10 sm:w-12 sm:h-12 shrink-0" />
                <div className="min-w-0">
                  <span className="text-base font-black tracking-tight leading-tight block text-zinc-950 dark:text-white">
                    <span className="text-amber-600 dark:text-amber-400">Yes</span> Bike Service
                  </span>
                  <span className="text-[10px] sm:text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                    Bengaluru's Trusted Two-Wheeler Care • Doorstep Service
                  </span>
                </div>
              </div>

              <nav className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2 text-sm font-bold">
                {[
                  { label: 'Home', href: '#home' },
                  { label: 'Packages', href: '#pricing' },
                  { label: 'Bike Brands', href: '#brands' },
                  { label: 'How It Works', href: '#how-it-works' },
                  { label: 'Reviews', href: '#reviews' },
                  { label: 'FAQ', href: '#faq' },
                  { label: 'Jump Start Services', href: '#jump-start-services', fullSpan: true }
                ].map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      if (currentView !== 'home') setCurrentView('home');
                    }}
                    className={`group p-3 rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-amber-400 hover:text-zinc-950 dark:hover:text-zinc-950 hover:border-amber-400 transition-all flex items-center justify-between min-h-[44px] ${
                      'fullSpan' in item && item.fullSpan ? 'min-[340px]:col-span-2' : ''
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-amber-500 group-hover:text-zinc-950 text-xs">›</span>
                  </a>
                ))}
              </nav>

              <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigateToServicePackages('all')}
                  className="group flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-zinc-950 text-xs sm:text-sm font-black shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_3px_12px_rgba(245,158,11,0.28)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_6px_18px_rgba(245,158,11,0.38)] border border-amber-500/60 transition-all duration-150 ease-out active:scale-[0.97] min-h-[46px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <Wrench className="w-4 h-4 text-zinc-950 shrink-0 transition-transform duration-150 group-hover:-rotate-12" />
                  <span>Explore Our Packages</span>
                  <ArrowRight className="w-4 h-4 text-zinc-950 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
                <a
                  href="tel:+917090400617"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    fireLeadConversion();
                  }}
                  className="flex items-center justify-center gap-2 p-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white border border-zinc-800 dark:border-zinc-700 text-xs sm:text-sm font-black shadow-md min-h-[46px] cursor-pointer transition-colors"
                >
                  <PhoneCall className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Call Now</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </header>

      {currentView === "home" && (
        <main>
          {/* HERO SECTION */}
          <section id="home" className="relative overflow-x-clip pt-14 sm:pt-17 md:pt-19 pb-8 lg:pb-12 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white transition-colors duration-300">
            {/* Background: Clean white canvas with subtle amber top aura */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
              <div className="absolute inset-0 bg-white dark:bg-zinc-950"></div>
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.08),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.12),transparent_55%)]"></div>
              <div className="absolute top-0 left-1/4 w-96 h-72 bg-amber-200/30 dark:bg-amber-500/10 blur-[110px] rounded-full pointer-events-none"></div>
            </div>
            
            <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="md:grid md:grid-cols-12 md:gap-6 lg:gap-8 xl:gap-12 md:items-start">
                
                {/* Left Column: Hero Editorial & Quick Select */}
                <div className="md:col-span-7 flex flex-col items-center md:items-start text-center md:text-left mb-2 sm:mb-2.5 md:mb-0">
                  <div>
                  {/* Tagline / Brand Header - Positioned comfortably below navbar */}
                  <div className="hero-anim-tagline relative overflow-hidden inline-flex items-center justify-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50/90 dark:bg-zinc-900/90 border border-amber-300/70 dark:border-amber-500/30 text-zinc-900 dark:text-amber-200 mt-1.5 sm:mt-2 mb-2 shadow-2xs max-w-full backdrop-blur-md transition-all duration-300 hover:border-amber-400">
                      <span className="relative flex h-1.5 w-1.5 shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500"></span>
                      </span>
                      <span className="relative font-black text-[7.5px] min-[390px]:text-[8px] sm:text-[9px] uppercase tracking-wide text-amber-700 dark:text-amber-400 shrink-0 whitespace-nowrap">
                        YES BIKE SERVICE
                      </span>
                      <span className="relative text-amber-500/60 dark:text-amber-400/60 font-bold text-[9px] leading-none select-none shrink-0">•</span>
                      <span className="relative text-[7.5px] min-[390px]:text-[8px] sm:text-[9.5px] font-semibold text-zinc-700 dark:text-zinc-300 tracking-tight truncate">
                        Expert Bike &amp; Scooter Care, Right at Your Doorstep.
                      </span>
                    </div>

                    {/* Main Headline */}
                    <h1 className="text-2xl sm:text-3xl md:text-3xl lg:text-[42px] xl:text-5xl font-black text-zinc-950 dark:text-white tracking-tight leading-tight md:leading-tight lg:leading-[1.15] mb-2.5">
                      <span className="hero-anim-title inline-block">
                        Doorstep Bike Service &amp; Repair
                      </span>{' '}
                      <span className="hero-anim-city inline-block relative pb-0.5">
                        <span className="animate-gradient-flow bg-gradient-to-r from-amber-700 via-amber-500 to-amber-700 dark:from-amber-300 dark:via-amber-400 dark:to-amber-300 bg-clip-text text-transparent font-black">
                          in Bengaluru
                        </span>
                        <span
                          aria-hidden="true"
                          className="hero-anim-underline absolute left-0 right-3 -bottom-0.5 h-[3px] rounded-full bg-gradient-to-r from-amber-400 to-amber-500"
                        ></span>
                        {/* Live location pulse ping */}
                        <span className="inline-flex relative ml-1 sm:ml-1.5 -top-2.5 sm:-top-3.5">
                          <span className="animate-ping absolute inline-flex h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-amber-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-amber-500 shadow-sm shadow-amber-500/50"></span>
                        </span>
                      </span>
                    </h1>

                    {/* 30-Minute Mechanic Banner Pill */}
                    <div className="hero-anim-banner mb-2.5 inline-flex max-w-full rounded-2xl sm:rounded-full p-[1.5px] bg-gradient-to-r from-amber-400 via-amber-300 to-emerald-400 shadow-[0_6px_22px_rgba(245,158,11,0.22)] dark:shadow-[0_6px_24px_rgba(245,158,11,0.28)] transition-transform duration-300 hover:scale-[1.015]">
                      <div className="relative overflow-hidden flex items-center justify-center rounded-[14.5px] sm:rounded-full bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-bold text-white w-full">
                        <span className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-amber-300/20 to-transparent animate-badge-shimmer pointer-events-none"></span>
                        <span className="relative flex items-center gap-1.5 sm:gap-2 text-center sm:text-left">
                          <span className="animate-bolt-spark flex items-center justify-center w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 text-zinc-950 text-[10px] font-black shrink-0 shadow-xs shadow-amber-400/60">
                            ⚡
                          </span>
                          <strong className="font-black text-zinc-100 text-[11px] sm:text-xs md:text-sm tracking-tight">
                            Get a Trusted Mechanic at Your Doorstep in{' '}
                            <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent font-black">
                              Just 30 Minutes!
                            </span>
                          </strong>
                          <span className="relative flex h-2 w-2 shrink-0">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Subtitle Description */}
                    <p className="hero-anim-subtitle max-w-lg mb-2.5 text-center md:text-left text-[10.5px] sm:text-[11.5px] lg:text-xs text-zinc-600 dark:text-zinc-300 font-medium leading-snug">
                      Get professional bike and scooter servicing right at your doorstep in Bengaluru. Enjoy hassle-free booking, transparent pricing, and trusted mechanics for reliable repairs at your home or office.
                    </p>

                    {/* 4 Trust Highlights */}
                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center md:justify-start gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-bold mb-3 w-full">
                      <span className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50/90 dark:bg-emerald-950/45 border border-emerald-200/90 dark:border-emerald-500/30 text-emerald-950 dark:text-emerald-100 shadow-2xs transition-colors">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        Expert Mechanics
                      </span>
                      <span className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50/95 dark:bg-amber-950/40 border border-amber-300/80 dark:border-amber-500/30 text-amber-950 dark:text-amber-100 shadow-2xs transition-colors">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                        Genuine Spare Parts
                      </span>
                      <span className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50/90 dark:bg-emerald-950/45 border border-emerald-200/90 dark:border-emerald-500/30 text-emerald-950 dark:text-emerald-100 shadow-2xs transition-colors">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        Verified Mechanics
                      </span>
                      <span className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50/95 dark:bg-sky-950/45 border border-sky-300/80 dark:border-sky-500/35 text-sky-950 dark:text-sky-100 shadow-2xs transition-colors">
                        <Shield className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                        30-Day Service Warranty
                      </span>
                    </div>

                    {/* 5. Quick Services Selector - Small Size Buttons */}
                    <div className="w-full max-w-[336px] sm:max-w-[372px] mb-2">
                      <div className="grid grid-cols-4 gap-1 sm:gap-1.5 w-full">
                        {[
                          {
                            id: "Basic General Service - ₹699",
                            icon: "🛠️",
                            iconImg: "",
                            iconAlt: "",
                            iconAnim: "qs-icon-tools",
                            label: "Basic General Service",
                            price: "₹699",
                            isSmall: true,
                            cardAnim: "qs-card-0",
                            selectedClass: "qs-selected-glow bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 text-zinc-950 border-amber-600/60 font-black shadow-[0_3px_10px_rgba(245,158,11,0.3)] ring-1 ring-amber-400/60 scale-[1.02]",
                            unselectedClass: "bg-amber-50/85 dark:bg-amber-950/35 border-amber-300/75 dark:border-amber-500/35 text-zinc-950 dark:text-amber-50 hover:border-amber-500 hover:bg-amber-100/80 dark:hover:bg-amber-900/45 hover:-translate-y-0.5 hover:shadow-sm font-bold shadow-2xs",
                            selectedPriceClass: "text-zinc-950 bg-zinc-950/10 px-1 rounded",
                            unselectedPriceClass: "text-amber-700 dark:text-amber-300"
                          },
                          {
                            id: "General Service with Engine Oil - ₹1,349",
                            icon: "",
                            iconImg: engineOilIcon,
                            iconAlt: "Bosch Josh 4T Prime Engine Oil",
                            iconAnim: "qs-icon-oil",
                            label: "Service + Oil",
                            price: "₹1,349",
                            cardAnim: "qs-card-1",
                            isSquareIcon: true,
                            isLargerSquare: true,
                            selectedClass: "qs-selected-glow bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-white border-amber-400 font-black shadow-[0_3px_12px_rgba(24,24,27,0.28)] ring-1 ring-amber-400/60 scale-[1.02]",
                            unselectedClass: "bg-zinc-50 dark:bg-zinc-900 border-zinc-300/90 dark:border-zinc-700 text-zinc-950 dark:text-zinc-100 hover:border-amber-500 hover:bg-amber-50/60 dark:hover:bg-zinc-800 hover:-translate-y-0.5 hover:shadow-sm font-bold shadow-2xs",
                            selectedPriceClass: "text-amber-300 bg-amber-400/15 px-1 rounded",
                            unselectedPriceClass: "text-amber-700 dark:text-amber-400"
                          },
                          {
                            id: "Jump Start Service - ₹449",
                            icon: "",
                            iconImg: jumpStartIcon,
                            iconAlt: "Yes Bike Service Jump Start Battery",
                            iconAnim: "qs-icon-bolt",
                            label: "Jump Start",
                            price: "₹449",
                            cardAnim: "qs-card-2",
                            isSquareIcon: true,
                            isLargerSquare: true,
                            selectedClass: "qs-selected-glow bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-emerald-700/60 font-black shadow-[0_3px_10px_rgba(16,185,129,0.3)] ring-1 ring-emerald-400/60 scale-[1.02]",
                            unselectedClass: "bg-emerald-50/85 dark:bg-emerald-950/35 border-emerald-300/75 dark:border-emerald-500/35 text-emerald-950 dark:text-emerald-50 hover:border-emerald-500 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/45 hover:-translate-y-0.5 hover:shadow-sm font-bold shadow-2xs",
                            selectedPriceClass: "text-white bg-white/20 px-1 rounded",
                            unselectedPriceClass: "text-emerald-700 dark:text-emerald-300"
                          },
                          {
                            id: "Puncture Repair - ₹599",
                            icon: "",
                            iconImg: punctureRepairIcon,
                            iconAlt: "Puncture Repair",
                            iconAnim: "qs-icon-tyre",
                            label: "Puncture Repair",
                            price: "₹599",
                            isSmall: true,
                            cardAnim: "qs-card-3",
                            isSquareIcon: true,
                            isZoomedTyre: true,
                            selectedClass: "qs-selected-glow bg-gradient-to-br from-sky-500 to-sky-600 text-white border-sky-700/60 font-black shadow-[0_3px_10px_rgba(14,165,233,0.3)] ring-1 ring-sky-400/60 scale-[1.02]",
                            unselectedClass: "bg-sky-50/85 dark:bg-sky-950/35 border-sky-300/75 dark:border-sky-500/35 text-sky-950 dark:text-sky-50 hover:border-sky-500 hover:bg-sky-100/80 dark:hover:bg-sky-900/45 hover:-translate-y-0.5 hover:shadow-sm font-bold shadow-2xs",
                            selectedPriceClass: "text-white bg-white/20 px-1 rounded",
                            unselectedPriceClass: "text-sky-700 dark:text-sky-300"
                          },
                        ].map((srv) => {
                          const isSelected = heroService === srv.id;
                          return (
                            <div key={srv.id} className={srv.cardAnim}>
                              <button
                                type="button"
                                onClick={() => setHeroService(srv.id)}
                                className={`group relative overflow-hidden w-full min-h-[42px] sm:min-h-[44px] px-0.5 py-1 rounded-lg text-center border transition-all duration-200 cursor-pointer flex flex-col items-center justify-between gap-0.5 active:scale-95 ${
                                  isSelected ? srv.selectedClass : srv.unselectedClass
                                }`}
                              >
                                {isSelected && (
                                  <span
                                    aria-hidden="true"
                                    className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-badge-shimmer pointer-events-none"
                                  ></span>
                                )}
                                <div className="relative h-3.5 sm:h-4 flex items-center justify-center shrink-0">
                                  {srv.iconImg ? (
                                    srv.isZoomedTyre ? (
                                      <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-[3px] bg-white overflow-hidden flex items-center justify-center drop-shadow-2xs transition-transform duration-200 group-hover:scale-110">
                                        <img
                                          src={srv.iconImg}
                                          alt={srv.iconAlt}
                                          width={16}
                                          height={16}
                                          loading="eager"
                                          decoding="async"
                                          className={`w-[138%] h-[138%] max-w-none object-contain select-none pointer-events-none ${srv.iconAnim}`}
                                        />
                                      </span>
                                    ) : srv.isLargerSquare ? (
                                      <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-[3px] bg-white overflow-hidden flex items-center justify-center drop-shadow-2xs transition-transform duration-200 group-hover:scale-110">
                                        <img
                                          src={srv.iconImg}
                                          alt={srv.iconAlt}
                                          width={16}
                                          height={16}
                                          loading="eager"
                                          decoding="async"
                                          className={`w-full h-full object-contain select-none pointer-events-none ${srv.iconAnim}`}
                                        />
                                      </span>
                                    ) : (
                                      <img
                                        src={srv.iconImg}
                                        alt={srv.iconAlt}
                                        width={14}
                                        height={14}
                                        loading="eager"
                                        decoding="async"
                                        className={`h-3 sm:h-3.5 w-auto object-contain select-none pointer-events-none drop-shadow-2xs transition-transform duration-200 group-hover:scale-115 ${srv.isSquareIcon ? 'rounded-[3px] bg-white/95 p-[1px]' : ''} ${srv.iconAnim}`}
                                      />
                                    )
                                  ) : srv.icon ? (
                                    <span className={`text-[10px] sm:text-[11px] leading-none transition-transform duration-200 group-hover:scale-115 ${srv.iconAnim}`}>
                                      {srv.icon}
                                    </span>
                                  ) : (
                                    <span className="text-[10px] sm:text-[11px] leading-none opacity-0 select-none">🛠️</span>
                                  )}
                                </div>
                                <span className={`relative leading-[1.05] text-center max-w-full px-0.5 font-bold ${
                                  srv.isSmall 
                                    ? 'text-[6.5px] sm:text-[7.5px] tracking-tight' 
                                    : 'text-[7.5px] sm:text-[8px]'
                                }`}>
                                  {srv.label}
                                </span>
                                <span className={`relative font-black text-[8px] sm:text-[9px] leading-none tabular-nums transition-transform duration-200 group-hover:scale-105 ${
                                  isSelected ? srv.selectedPriceClass : srv.unselectedPriceClass
                                }`}>
                                  {srv.price}
                                </span>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Desktop Live Dispatch & Google Rating Ticker */}
                    <div className="hidden md:flex items-center gap-3 lg:gap-4 mt-4 lg:mt-5 pt-3.5 lg:pt-4 border-t border-zinc-200/80 dark:border-zinc-800 text-xs w-full">
                      <div className="flex items-center gap-2.5">
                        <div className="flex -space-x-1.5 overflow-hidden">
                          <span className="inline-flex w-7 h-7 rounded-full ring-2 ring-white dark:ring-zinc-900 bg-amber-400 text-zinc-950 font-black text-xs items-center justify-center">★</span>
                          <span className="inline-flex w-7 h-7 rounded-full ring-2 ring-white dark:ring-zinc-900 bg-emerald-600 text-white font-black text-xs items-center justify-center">✓</span>
                          <span className="inline-flex w-7 h-7 rounded-full ring-2 ring-white dark:ring-zinc-900 bg-zinc-900 dark:bg-zinc-800 text-amber-400 font-black text-xs items-center justify-center">⚡</span>
                        </div>
                        <div>
                          <p className="font-extrabold text-zinc-950 dark:text-white">4.8 / 5 Rating</p>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400">100,000+ Happy Riders</p>
                        </div>
                      </div>
                      <div className="h-7 w-px bg-zinc-200 dark:bg-zinc-800"></div>
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-2.5 w-2.5 shrink-0">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                        </span>
                        <p className="text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                          Mechanics on duty near <span className="text-amber-700 dark:text-amber-400 font-extrabold">{activeLocation || 'Bengaluru'}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                  </div>

                  {/* Right Column: Compact Sticky Booking Form Card */}
                  <div className="md:col-span-5 w-full flex justify-center md:justify-end mt-1 sm:mt-2 md:-mt-8 lg:-mt-12 xl:-mt-14">
                    <div id="booking-form" className="scroll-mt-16 sm:scroll-mt-20 w-full max-w-[316px] sm:max-w-[330px] lg:max-w-[342px] md:sticky md:top-13 lg:top-15 relative z-20 text-left">
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-400/15 via-amber-200/25 to-transparent blur-xl rounded-2xl pointer-events-none opacity-55"></div>

                  <div className="bk-card-enter bg-white dark:bg-zinc-900/95 backdrop-blur-xl rounded-2xl p-3 sm:p-3.5 shadow-xl border border-zinc-200 dark:border-zinc-800 relative overflow-hidden">
                    {/* Top Completion Momentum Bar */}
                    <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-100 dark:bg-zinc-800 z-10" aria-hidden="true">
                      <div
                        className={`h-full transition-all duration-300 ${
                          heroCompletionPercent === 100
                            ? 'bg-emerald-500'
                            : 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500'
                        }`}
                        style={{ width: `${lastConfirmedBooking ? 100 : heroCompletionPercent}%` }}
                      />
                    </div>

                    {/* Card Header */}
                    <div className="-mx-3 sm:-mx-3.5 -mt-3 sm:-mt-3.5 px-3 sm:px-3.5 pt-3 sm:pt-3.5 pb-2 mb-2.5 bg-gradient-to-r from-amber-100/85 via-amber-50/95 to-emerald-50/75 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800/90 border-b border-amber-300/70 dark:border-amber-500/30 flex items-center justify-between gap-1.5 relative overflow-hidden">
                      <div className="flex items-center gap-1.5 flex-1 min-w-0 relative z-10">
                        <YesBikeLogo priority={true} size={18} className="w-4.5 h-4.5 shrink-0 ring-amber-400/70" />
                        <div className="min-w-0">
                          <h2 className="text-[10.5px] sm:text-[11px] font-black tracking-tight leading-tight text-zinc-950 dark:text-white">
                            Quick &amp;{' '}
                            <span className="text-amber-700 dark:text-amber-400">Easy Booking</span>
                          </h2>
                          <p className="text-[7.5px] sm:text-[8.5px] text-zinc-700 dark:text-zinc-300 font-semibold leading-tight">
                            Doorstep Bike &amp; Scooter Service Across{' '}
                            <span className="text-emerald-700 dark:text-emerald-400 font-bold">Bengaluru</span>
                          </p>
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-1 ml-auto px-1.5 py-0.5 rounded-full bg-white/95 dark:bg-emerald-500/15 border border-emerald-400/60 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-300 text-[8.5px] sm:text-[9px] font-bold shrink-0 whitespace-nowrap leading-none shadow-2xs relative z-10">
                        <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                        </span>
                        <span>Mechanic Available Today</span>
                      </div>
                    </div>

                    {lastConfirmedBooking ? (
                      <div className="space-y-2.5 py-1">
                        <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 flex items-start gap-2.5">
                          <span className="relative w-8 h-8 rounded-full bg-emerald-600 ring-4 ring-emerald-600/20 flex items-center justify-center shrink-0 mt-0.5 confirm-ring-pop" aria-hidden="true">
                            <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center confirm-circle-pop">
                              <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5 text-emerald-600" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M5 13l4 4L19 7" className="confirm-check-draw" />
                              </svg>
                            </span>
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-zinc-950 dark:text-white leading-tight">
                              Booking Request Received! 🎉
                            </p>
                            <p className="text-[10.5px] text-zinc-600 dark:text-zinc-300 mt-0.5 leading-snug">
                              Booking Reference ID:{' '}
                              <span className="font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-300">{lastConfirmedBooking.bookingId}</span>
                            </p>
                            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                              Our dispatch team will call you within 10 minutes to confirm your booking.
                            </p>
                          </div>
                        </div>

                        <div className="rounded-xl bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700 p-2.5 space-y-1.5 text-[11px]">
                          <div className="flex justify-between gap-2">
                            <span className="text-zinc-500 dark:text-zinc-400">Vehicle</span>
                            <span className="font-bold text-zinc-950 dark:text-white text-right truncate">{lastConfirmedBooking.vehicleModel}</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-zinc-500 dark:text-zinc-400">Package</span>
                            <span className="font-bold text-amber-700 dark:text-amber-400 text-right tabular-nums truncate">
                              {lastConfirmedBooking.service} · {lastConfirmedBooking.price}
                            </span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-zinc-500 dark:text-zinc-400">Location</span>
                            <span className="font-semibold text-zinc-950 dark:text-white text-right truncate">{lastConfirmedBooking.location}</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-zinc-500 dark:text-zinc-400">Schedule</span>
                            <span className="font-semibold text-zinc-950 dark:text-white text-right tabular-nums">
                              {lastConfirmedBooking.date} · {lastConfirmedBooking.time}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="grid grid-cols-2 gap-1.5">
                            <a
                              href={lastConfirmedBooking.whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => fireLeadConversion()}
                              className="h-9 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                            >
                              <span>WhatsApp</span>
                              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                            </a>
                            <a
                              href="tel:+917090400617"
                              onClick={() => fireLeadConversion()}
                              className="h-9 px-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white font-bold text-[11px] flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                            >
                              <PhoneCall className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span>Call Now</span>
                            </a>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setIsConfirmationModalOpen(true)}
                              className="h-8 px-2.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/20 dark:hover:bg-amber-500/30 text-amber-800 dark:text-amber-300 font-bold text-[11px] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              View Confirmation
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setLastConfirmedBooking(null);
                                setIsConfirmationModalOpen(false);
                              }}
                              className="h-8 px-2.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white font-bold text-[11px] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Book Another
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                        <form ref={heroFormRef} className="space-y-2 relative z-10" onFocusCapture={() => { void prefetchPersistence(); }} onSubmit={handleBookService} noValidate>
                          {/* Vehicle Type Switch */}
                          <div className="flex p-0.5 bg-zinc-100 dark:bg-zinc-800/80 rounded-lg border border-zinc-200/80 dark:border-zinc-700">
                            <button
                              type="button"
                              onClick={() => {
                                setHeroVehicle('Bike');
                                if (bookingFormError) setBookingFormError(null);
                              }}
                              className={`flex-1 h-8 text-[11.5px] font-bold rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                                heroVehicle === 'Bike'
                                  ? 'bg-amber-400 text-zinc-950 font-extrabold shadow-xs border border-amber-500/50'
                                  : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                              }`}
                            >
                              <span aria-hidden="true">🏍️</span> <span>Bike</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setHeroVehicle('Scooter');
                                if (bookingFormError) setBookingFormError(null);
                              }}
                              className={`flex-1 h-8 text-[11.5px] font-bold rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                                heroVehicle === 'Scooter'
                                  ? 'bg-amber-400 text-zinc-950 font-extrabold shadow-xs border border-amber-500/50'
                                  : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                              }`}
                            >
                              <span aria-hidden="true">🛵</span> <span>Scooter</span>
                            </button>
                          </div>

                          {/* Name & Phone */}
                          <div className="grid grid-cols-2 gap-1.5">
                            <div className="relative group min-w-0">
                              <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-amber-500 transition-colors">
                                <User className="h-3.5 w-3.5" />
                              </div>
                              <input
                                type="text"
                                name="name"
                                aria-label="Your Name"
                                required
                                autoCapitalize="words"
                                value={heroName}
                                onChange={(e) => {
                                  setHeroName(e.target.value);
                                  if (bookingFormError) setBookingFormError(null);
                                }}
                                placeholder="Your Name"
                                autoComplete="name"
                                className={`input-compact-sm w-full h-8.5 pl-7 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 focus:bg-white dark:focus:bg-zinc-800 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 text-[11.5px] font-medium placeholder:text-[11px] placeholder:text-zinc-500 dark:placeholder:text-zinc-400 transition-all ${
                                  heroName.trim().length >= 2 ? 'pr-6 ring-emerald-500/45' : 'pr-2'
                                }`}
                              />
                              {heroName.trim().length >= 2 && (
                                <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                </div>
                              )}
                            </div>
                            
                            <div className="relative group min-w-0">
                              <div className="absolute inset-y-0 left-0 pl-1 flex items-center pointer-events-none">
                                <span className="flex items-center gap-0.5 text-[8.5px] sm:text-[9px] font-bold text-zinc-900 dark:text-zinc-200 pr-1 border-r border-zinc-200 dark:border-zinc-700">
                                  <span className="text-[8.5px] sm:text-[9px]" role="img" aria-label="India">🇮🇳</span>
                                  <span>+91</span>
                                </span>
                              </div>
                              <input 
                                type="tel" 
                                name="phone" 
                                aria-label="Enter 10-Digit Mobile Number"
                                required 
                                inputMode="numeric"
                                autoComplete="tel"
                                pattern="[0-9]{10}"
                                maxLength={14}
                                value={heroPhone}
                                onChange={(e) => handlePhoneInputChange(e.target.value)}
                                placeholder="Enter 10-Digit Mobile Number" 
                                className={`input-compact-sm w-full h-8.5 pl-[39px] sm:pl-[41px] py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 focus:bg-white dark:focus:bg-zinc-800 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 text-[11px] font-semibold tabular-nums placeholder:text-[6.5px] min-[390px]:placeholder:text-[7px] sm:placeholder:text-[7.5px] lg:placeholder:text-[8px] placeholder:tracking-tight placeholder:font-medium placeholder:text-zinc-500 dark:placeholder:text-zinc-400 transition-all ${
                                  heroPhone.length > 0 ? 'pr-6' : 'pr-1.5'
                                } ${heroPhone.length === 10 ? 'ring-emerald-500/50' : ''}`}
                              />
                              {heroPhone.length === 10 && (
                                <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                </div>
                              )}
                              {heroPhone.length > 0 && heroPhone.length < 10 && (
                                <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none">
                                  <span className="text-[9.5px] font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                                    {10 - heroPhone.length}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Brand & Model in 2-Columns */}
                          <div className="grid grid-cols-2 gap-1.5">
                            <div className="relative group min-w-0">
                              <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-amber-500 transition-colors">
                                <Tag className="h-3 w-3" />
                              </div>
                              <select 
                                name="brand" 
                                aria-label="Select Your Brand"
                                required 
                                value={heroBrand} 
                                onChange={(e) => {
                                  setHeroBrand(e.target.value);
                                  setHeroModel("");
                                  if (bookingFormError) setBookingFormError(null);
                                }} 
                                className={`select-compact-sm w-full h-8.5 pl-6 pr-5 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 outline-none focus:ring-2 focus:ring-amber-500 text-[11.5px] leading-tight font-medium appearance-none cursor-pointer truncate transition-all ${
                                  heroBrand ? 'text-zinc-950 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'
                                }`}
                              >
                                <option value="" disabled className="bg-white text-zinc-950 dark:bg-zinc-900 dark:text-white">Select Your Brand</option>
                                {orderedVehicleBrands.map(brand => (
                                  <option key={brand} value={brand} className="text-zinc-950 bg-white dark:text-white dark:bg-zinc-900">{brand}</option>
                                ))}
                              </select>
                              <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none text-zinc-400">
                                <ChevronDown className="h-3.5 w-3.5" />
                              </div>
                            </div>

                            <div className="relative group min-w-0">
                              <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-amber-500 transition-colors">
                                <Bike className="h-3 w-3" />
                              </div>
                              <select 
                                name="model" 
                                aria-label="Select Your Model"
                                required 
                                value={heroModel} 
                                onChange={(e) => {
                                  setHeroModel(e.target.value);
                                  if (bookingFormError) setBookingFormError(null);
                                }} 
                                className={`select-compact-sm w-full h-8.5 pl-6 pr-5 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 outline-none focus:ring-2 focus:ring-amber-500 text-[11.5px] leading-tight font-medium appearance-none cursor-pointer disabled:opacity-50 truncate transition-all ${
                                  heroModel ? 'text-zinc-950 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'
                                }`} 
                                disabled={!heroBrand}
                              >
                                <option value="" disabled className="bg-white text-zinc-950 dark:bg-zinc-900 dark:text-white">Select Your Model</option>
                                {heroBrand && MODELS_BY_BRAND[heroBrand]?.map(model => (
                                  <option key={model} value={model} className="text-zinc-950 bg-white dark:text-white dark:bg-zinc-900">{model}</option>
                                ))}
                              </select>
                              <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none text-zinc-400">
                                <ChevronDown className="h-3.5 w-3.5" />
                              </div>
                            </div>
                          </div>
                          
                          {/* Location Input with Auto-Fill */}
                          <div className="space-y-1">
                            <div className="relative group">
                              <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-amber-500 dark:text-amber-400 transition-colors">
                                <MapPin className="h-3.5 w-3.5" />
                              </div>
                              <input
                                type="text"
                                name="location"
                                list="bengaluru-areas-list"
                                aria-label="Enter Your Location in Bengaluru"
                                required
                                placeholder="Location in Bengaluru"
                                className={`input-compact-sm w-full h-8.5 pl-7 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 focus:bg-white dark:focus:bg-zinc-800 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 text-[11.5px] font-semibold placeholder:text-[11px] placeholder:font-medium placeholder:text-zinc-500 dark:placeholder:text-zinc-400 transition-all ${
                                  locationSearch ? 'pr-[76px]' : 'pr-[60px]'
                                }`}
                                value={locationSearch} 
                                onChange={(e) => {
                                  setLocationSearch(e.target.value);
                                  if (bookingFormError) setBookingFormError(null);
                                }} 
                              />
                              <datalist id="bengaluru-areas-list">
                                {BENGALURU_LOCALITY_COORDS.map((loc) => (
                                  <option key={loc.name} value={`${loc.name}, Bengaluru`} />
                                ))}
                              </datalist>
                              {locationSearch && (
                                <button
                                  type="button"
                                  aria-label="Clear location"
                                  onClick={() => setLocationSearch('')}
                                  className="absolute right-[56px] top-1/2 -translate-y-1/2 p-1 rounded text-zinc-400 hover:text-zinc-950 dark:hover:text-white cursor-pointer transition-colors"
                                  title="Clear location"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={isDetectingLocation}
                                aria-label="Auto-fill current location using GPS"
                                onClick={() => {
                                  if (bookingFormError) setBookingFormError(null);
                                  handleGpsAutoDetect();
                                }}
                                className={`absolute right-1 top-1 bottom-1 px-2 rounded-md text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all border whitespace-nowrap ${
                                  gpsDetected
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                                    : 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border-amber-300/70 dark:border-amber-500/30'
                                } disabled:opacity-70`}
                                title="Detect my current Bengaluru location"
                              >
                                {gpsDetected ? (
                                  <>
                                    <Check className="w-2.5 h-2.5" />
                                    <span>Set</span>
                                  </>
                                ) : (
                                  <>
                                    <Navigation className={`w-2.5 h-2.5 ${isDetectingLocation ? 'animate-spin' : ''}`} />
                                    <span>{isDetectingLocation ? '...' : 'GPS'}</span>
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Quick locality chips */}
                            <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
                              {POPULAR_BENGALURU_AREAS.slice(0, 5).map((area) => (
                                <button
                                  key={area}
                                  type="button"
                                  onClick={() => {
                                    setLocationSearch(`${area}, Bengaluru`);
                                    setActiveLocation(area);
                                    if (bookingFormError) setBookingFormError(null);
                                  }}
                                  className={`px-2 py-0.5 rounded-md text-[10px] border transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                                    locationSearch.toLowerCase().includes(area.toLowerCase())
                                      ? 'bg-amber-400 text-zinc-950 border-amber-500 font-bold shadow-2xs'
                                      : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-amber-400 font-medium'
                                  }`}
                                >
                                  {area}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Service Dropdown & Service Details Quick Link */}
                          <div className="space-y-1">
                            <div className="relative group">
                              <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-amber-500 dark:text-amber-400 transition-colors">
                                <Wrench className="h-3.5 w-3.5" />
                              </div>
                              <select
                                name="service"
                                aria-label="Select Service Package"
                                required
                                value={heroService}
                                onChange={(e) => setHeroService(e.target.value)}
                                className="select-compact-sm w-full h-8.5 pl-7 pr-6 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 text-[11.5px] font-medium appearance-none cursor-pointer truncate transition-all"
                              >
                                {QUICK_SERVICE_OPTIONS.map(opt => (
                                  <option key={opt.id} value={opt.id} className="text-zinc-950 bg-white dark:text-white dark:bg-zinc-900">
                                    {opt.id.includes("Engine Oil") ? "🛢️ " : opt.id.startsWith("General Service") ? "🛠️ " : opt.id.startsWith("Jump Start") ? "⚡ " : opt.id.includes("Puncture") ? "🛞 " : "🏍️ "}
                                    {opt.name} ({opt.price})
                                  </option>
                                ))}
                              </select>
                              <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-zinc-400">
                                <ChevronDown className="h-3.5 w-3.5" />
                              </div>
                            </div>

                            {/* Package Summary & Checklist Link */}
                            <div className="flex items-center justify-between gap-2 px-0.5">
                              <span className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                                {selectedHeroServiceOption.note}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  void openServiceDetails(heroService, 'General Service');
                                }}
                                className="inline-flex items-center gap-1 text-[10.5px] font-bold text-amber-700 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors cursor-pointer shrink-0 whitespace-nowrap group"
                              >
                                <ClipboardList className="w-3 h-3 text-amber-500 dark:text-amber-400 group-hover:scale-110 transition-transform" />
                                <span>Checklist</span>
                              </button>
                            </div>
                          </div>

                          {/* Calendar & Time Inputs */}
                          <div className="grid grid-cols-2 gap-1.5">
                            <div className="relative group min-w-0">
                              <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-amber-500 dark:text-amber-400 group-focus-within:text-amber-600 transition-colors">
                                <Calendar className="h-3 w-3 shrink-0" />
                              </div>
                              <input
                                type="date"
                                name="date"
                                aria-label="Preferred Service Date"
                                required
                                min={getTodayIST()}
                                value={bookingDate}
                                onChange={(e) => setBookingDate(e.target.value)}
                                className="w-full h-8.5 pl-6.5 pr-1.5 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 text-[11px] font-semibold tabular-nums cursor-pointer transition-all"
                                title="Select Service Date"
                              />
                            </div>
                            <div className="relative group min-w-0">
                              <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-amber-500 dark:text-amber-400 group-focus-within:text-amber-600 transition-colors">
                                <Clock className="h-3 w-3 shrink-0" />
                              </div>
                              <input
                                type="time"
                                name="time"
                                aria-label="Preferred Service Time"
                                required
                                value={bookingTime}
                                onChange={(e) => setBookingTime(e.target.value)}
                                className="w-full h-8.5 pl-6.5 pr-1.5 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 text-[11px] font-semibold tabular-nums cursor-pointer transition-all"
                                title="Select Service Time"
                              />
                            </div>
                          </div>

                          {/* Inline Validation Message */}
                          {bookingFormError && (
                            <div
                              role="alert"
                              className="px-2.5 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-[11px] font-semibold leading-snug"
                            >
                              {bookingFormError}
                            </div>
                          )}

                          {/* Value & Risk-Reversal Summary Row */}
                          <div className="pt-1.5 border-t border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between gap-2 text-[10.5px]">
                            <div className="truncate">
                              <span className="font-bold text-emerald-700 dark:text-emerald-400">Doorstep Visit: FREE</span>
                              <span className="text-zinc-500 dark:text-zinc-400"> · Pay after service</span>
                            </div>
                            <span className="font-extrabold text-zinc-950 dark:text-white tabular-nums shrink-0">
                              Total: {selectedHeroServiceOption.price}
                            </span>
                          </div>

                          {/* Submit Action Button */}
                          <button
                            type="submit"
                            onClick={handleHeroSubmitClick}
                            disabled={isSubmitting}
                            className="w-full relative group overflow-hidden bg-amber-400 hover:bg-amber-300 text-zinc-950 font-extrabold text-xs tracking-tight h-9.5 py-1.5 px-3 rounded-lg border border-amber-500/50 shadow-[0_4px_14px_rgba(245,158,11,0.3)] hover:shadow-[0_6px_20px_rgba(245,158,11,0.42)] transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] disabled:opacity-80 whitespace-nowrap"
                          >
                            {isSubmitting ? (
                              <div className="relative z-10 flex items-center justify-center gap-1.5">
                                <Check className="w-3.5 h-3.5 text-zinc-950 animate-bounce" />
                                <span>Confirming Booking...</span>
                              </div>
                            ) : (
                              <div className="relative z-10 flex items-center justify-center gap-1.5">
                                <Wrench className="w-3.5 h-3.5 text-zinc-950 shrink-0 group-hover:rotate-12 transition-transform duration-300" />
                                <span>Submit Booking Request</span>
                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300 shrink-0" />
                              </div>
                            )}
                          </button>
                          <p className="text-[10px] text-center text-zinc-500 dark:text-zinc-400 font-medium leading-tight">
                            4.8★ (5k+ Reviews) · 30-Day Warranty · Zero Prepayment
                          </p>
                        </form>
                    )}
                      </div>
                    </div>
                  </div>

              </div>
            </div>
          </section>
      {/* WHY CHOOSE US SECTION */}

      {/* TRUST STATS SECTION */}
      <section className="py-8 sm:py-10 bg-zinc-50 dark:bg-zinc-900/50 border-y border-zinc-200/80 dark:border-zinc-800/80 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl h-24 bg-amber-400/[0.06] blur-3xl pointer-events-none rounded-full"></div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            
            {/* Stat 1: 4.8/5 Customer Rating */}
            <div className="group relative bg-white dark:bg-zinc-900 rounded-2xl p-5 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md hover:border-amber-400/70 dark:hover:border-amber-500/50 transition-all duration-300 flex items-start gap-4">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-amber-50 dark:bg-amber-500/15 text-amber-500 dark:text-amber-400 flex items-center justify-center shrink-0 ring-1 ring-amber-400/30 group-hover:scale-105 group-hover:rotate-3 transition-transform duration-300">
                <Star className="w-7 h-7 fill-amber-400 text-amber-400" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1 text-amber-500 dark:text-amber-400 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                  <span className="ml-1.5 text-[11px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-300/70 dark:border-amber-500/30">
                    Google Reviews
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white tracking-tight leading-tight">
                  4.8/5 <span className="text-base sm:text-lg font-bold text-zinc-600 dark:text-zinc-300">Customer Rating</span>
                </p>
                <p className="text-xs sm:text-sm font-semibold text-zinc-500 dark:text-zinc-400 mt-0.5 flex items-center gap-1.5">
                  <span>From 5,000+ reviews</span>
                  <span className="w-1 h-1 rounded-full bg-emerald-500"></span>
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">98% 5★</span>
                </p>
              </div>
            </div>

            {/* Stat 2: 100,000+ Customers */}
            <div className="group relative bg-white dark:bg-zinc-900 rounded-2xl p-5 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md hover:border-amber-400/70 dark:hover:border-amber-500/50 transition-all duration-300 flex items-start gap-4">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-amber-50 dark:bg-amber-500/15 text-amber-500 dark:text-amber-400 flex items-center justify-center shrink-0 ring-1 ring-amber-400/30 group-hover:scale-105 group-hover:-rotate-3 transition-transform duration-300">
                <Bike className="w-7 h-7" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1 mb-1">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-300/70 dark:border-amber-500/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    Trusted Service
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white tracking-tight leading-tight">
                  100,000+ <span className="text-base sm:text-lg font-bold text-zinc-600 dark:text-zinc-300">Customers</span>
                </p>
                <p className="text-xs sm:text-sm font-semibold text-zinc-500 dark:text-zinc-400 mt-0.5 flex items-center gap-1.5">
                  <span>Trusted across India</span>
                  <span className="w-1 h-1 rounded-full bg-amber-500"></span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-bold">Doorstep Care</span>
                </p>
              </div>
            </div>

            {/* Stat 3: Verified Mechanics */}
            <div className="group relative bg-white dark:bg-zinc-900 rounded-2xl p-5 sm:p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md hover:border-amber-400/70 dark:hover:border-amber-500/50 transition-all duration-300 flex items-start gap-4">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-amber-50 dark:bg-amber-500/15 text-amber-500 dark:text-amber-400 flex items-center justify-center shrink-0 ring-1 ring-amber-400/30 group-hover:scale-105 group-hover:rotate-3 transition-transform duration-300">
                <Shield className="w-7 h-7" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1 mb-1">
                  <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300 bg-emerald-500/10 dark:bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    Rapid On-Site Doorstep
                  </span>
                </div>
                <p className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white tracking-tight leading-tight">
                  Verified Mechanics
                </p>
                <p className="text-xs sm:text-sm font-semibold text-zinc-500 dark:text-zinc-400 mt-0.5 flex items-center gap-1.5">
                  <span>Fastest in the city</span>
                  <span className="w-1 h-1 rounded-full bg-emerald-500"></span>
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">Certified Pros</span>
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* TRUSTED BY 100,000+ CUSTOMERS SECTION */}
      <section id="brands" className="scroll-mt-14 sm:scroll-mt-16 py-14 sm:py-20 relative bg-white dark:bg-zinc-950 overflow-hidden border-t border-zinc-200/80 dark:border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <FadeIn>
            <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10">
              <p className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold tracking-wide text-amber-800 dark:text-amber-300 mb-2.5">
                <Shield className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Verified Doorstep Service</span>
              </p>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-zinc-950 dark:text-white text-balance leading-[1.1]">
                Trusted by{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-800 via-amber-600 to-orange-700 dark:from-amber-200 dark:via-amber-400 dark:to-amber-300">
                  100,000+ Customers
                </span>
              </h2>
              <div className="w-16 h-1 mx-auto mt-3.5 mb-4 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-500" aria-hidden="true"></div>
              <p className="text-base sm:text-lg text-zinc-800 dark:text-zinc-200 font-bold leading-snug max-w-2xl mx-auto mb-2 text-balance">
                Reliable two-wheeler care trusted by bike and scooter riders across Bengaluru.
              </p>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed max-w-2xl mx-auto">
                Transparent pricing and certified doorstep mechanics at your home, office, or roadside.
              </p>

              {/* Unboxed Trust Metadata Strip */}
              <div className="mt-5 py-2.5 px-4 inline-flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 border-y border-zinc-200/80 dark:border-zinc-800/80 text-xs sm:text-sm font-bold tabular-nums">
                <span className="text-amber-800 dark:text-amber-300">100,000+ Customers</span>
                <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                <span className="text-emerald-700 dark:text-emerald-400">Verified Mechanics</span>
                <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                <span className="text-sky-700 dark:text-sky-400">Trusted Doorstep Service</span>
              </div>
            </div>

            {/* Interactive Brand Coverage Grid for Bengaluru Local SEO & Quick Brand Booking */}
            <div className="max-w-5xl mx-auto mb-9">
              <div className="text-center mb-5">
                <h3 className="text-base sm:text-lg font-black tracking-tight text-zinc-950 dark:text-white text-balance">
                  Two-Wheeler Brands We Service at Your Doorstep in Bengaluru
                </h3>
                <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mt-1">
                  Tap any brand below to pre-select it and book in seconds
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3">
                {[
                  { brand: 'Honda', models: 'Activa · Dio · Shine', vehicle: null },
                  { brand: 'Royal Enfield', models: 'Classic 350 · Hunter', vehicle: 'Bike' as const },
                  { brand: 'TVS', models: 'Jupiter · Ntorq · Apache', vehicle: null },
                  { brand: 'Bajaj', models: 'Pulsar · Dominar · Chetak', vehicle: null },
                  { brand: 'Yamaha', models: 'FZ · R15 · Fascino', vehicle: null },
                  { brand: 'Suzuki', models: 'Access 125 · Burgman', vehicle: null },
                  { brand: 'Hero', models: 'Splendor · Xtreme · Destini', vehicle: null },
                  { brand: 'KTM', models: 'Duke · RC · Adventure', vehicle: 'Bike' as const },
                  { brand: 'Triumph', models: 'Speed 400 · Scrambler', vehicle: 'Bike' as const },
                  { brand: 'Aprilia', models: 'SR 125 · SR 160 · RS 457', vehicle: null },
                  { brand: 'Vespa', models: 'ZX 125 · VXL 150', vehicle: 'Scooter' as const },
                  { brand: 'Jawa', models: 'Classic · 42 · Perak', vehicle: 'Bike' as const }
                ].map((item) => {
                  const isActive = heroBrand === item.brand;
                  return (
                    <button
                      key={item.brand}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        if (item.vehicle) setHeroVehicle(item.vehicle);
                        setHeroBrand(item.brand);
                        setHeroModel('');
                        if (bookingFormError) setBookingFormError(null);
                        const bookingForm = document.getElementById('booking-form') || document.getElementById('home');
                        if (bookingForm) bookingForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                      title={`Book ${item.brand} doorstep service in Bengaluru`}
                      className={`group min-h-[64px] p-3 rounded-xl border text-left transition-all duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.96] cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                        isActive
                          ? 'bg-gradient-to-br from-amber-50 to-amber-100/70 dark:from-amber-500/20 dark:to-amber-500/10 border-amber-500 dark:border-amber-400 shadow-sm ring-1 ring-amber-400/50'
                          : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-amber-400 dark:hover:border-amber-500/60 hover:bg-amber-50/40 dark:hover:bg-zinc-800/80 hover:shadow-sm'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-1.5 w-full">
                        <span className={`text-xs sm:text-sm font-black tracking-tight transition-colors truncate ${
                          isActive
                            ? 'text-amber-800 dark:text-amber-300'
                            : 'text-zinc-950 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-400'
                        }`}>
                          {item.brand}
                        </span>
                        <ArrowRight className={`w-3 h-3 shrink-0 transition-all duration-150 ${
                          isActive
                            ? 'text-amber-700 dark:text-amber-300 opacity-100'
                            : 'text-zinc-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-amber-600 dark:group-hover:text-amber-400'
                        }`} />
                      </span>
                      <span className="block text-[10.5px] font-medium text-zinc-500 dark:text-zinc-400 mt-1 truncate">
                        {item.models}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* CTA Button */}
            <div className="text-center">
              <a
                href="#booking-form"
                onClick={(e) => {
                  e.preventDefault();
                  const bookingForm = document.getElementById('booking-form') || document.getElementById('home');
                  if (bookingForm) {
                    bookingForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                }}
                className="group inline-flex items-center gap-2.5 bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-zinc-950 font-black text-sm sm:text-base py-3.5 px-7 rounded-xl border border-amber-500/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_4px_16px_rgba(245,158,11,0.3)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_6px_22px_rgba(245,158,11,0.44)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
              >
                <Wrench className="w-4 h-4 text-zinc-950 shrink-0 group-hover:-rotate-12 transition-transform duration-150" />
                <span>Book Your Service Today</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-150" />
              </a>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-14 sm:py-20 md:py-24 relative bg-zinc-50 dark:bg-zinc-900/50 overflow-hidden border-t border-zinc-200/80 dark:border-zinc-800/80">
        {/* Subtle decorative radial light */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[350px] bg-amber-400/[0.06] blur-[120px] rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 dark:bg-amber-500/15 border border-amber-300/70 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 font-extrabold text-xs tracking-wider uppercase mb-4 shadow-sm">
              <span>Simple & Hassle-Free</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-zinc-950 dark:text-white mb-4">
              How It <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-700 via-amber-500 to-amber-700 dark:from-amber-300 dark:via-amber-400 dark:to-amber-300">Works</span>
            </h2>
            <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 font-medium leading-relaxed">
              Get your bike fixed in three simple steps without stepping out of your home.
            </p>
          </div>
          
          {/* 3 Step Cards Grid with Connecting Pipeline */}
          <div className="relative">
            {/* Desktop Connector Track */}
            <div className="hidden md:block absolute top-[90px] left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-amber-400/20 via-amber-400 to-amber-400/20 z-0"></div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 relative z-10 items-stretch">
              
              {/* STEP 1 */}
              <div className="group relative bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/70 dark:hover:border-amber-500/50 shadow-lg hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-300 flex flex-col hover:-translate-y-1.5 overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-100/50 dark:bg-amber-500/10 rounded-bl-full pointer-events-none transition-transform group-hover:scale-125"></div>
                
                {/* Step Pill Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5 sm:mb-6">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400 text-zinc-950 font-black text-xs uppercase tracking-wider shadow-xs border border-amber-500/50">
                    Step 1
                  </span>
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                    ⚡ Under 60 Sec
                  </span>
                </div>

                {/* Step Icon */}
                <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300/70 dark:border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-6 group-hover:scale-110 group-hover:rotate-2 transition-transform duration-300">
                  <Smartphone className="w-8 h-8" />
                </div>

                {/* Step Title & Description */}
                <h3 className="text-2xl font-black text-zinc-950 dark:text-white tracking-tight mb-3">
                  Book Online
                </h3>
                <p className="text-zinc-600 dark:text-zinc-300 text-sm leading-relaxed mb-6 flex-grow">
                  Select your service, choose a time slot, and provide your location in under 60 seconds.
                </p>

                {/* Micro Perks List */}
                <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-zinc-700 dark:text-zinc-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>No advance payment required</span>
                  </div>
                </div>
              </div>

              {/* STEP 2 */}
              <div className="group relative bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl p-5 sm:p-8 border-2 border-amber-400 dark:border-amber-500/70 hover:border-amber-500 dark:hover:border-amber-400 shadow-xl hover:shadow-2xl hover:shadow-amber-500/15 transition-all duration-300 flex flex-col hover:-translate-y-1.5 overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-100/70 dark:bg-amber-500/15 rounded-bl-full pointer-events-none transition-transform group-hover:scale-125"></div>
                
                {/* Step Pill Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5 sm:mb-6">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400 text-zinc-950 font-black text-xs uppercase tracking-wider shadow-xs border border-amber-500/50">
                    Step 2
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 font-extrabold text-[11px] border border-emerald-500/30">
                    Fast Response
                  </span>
                </div>

                {/* Step Icon */}
                <div className="w-16 h-16 rounded-2xl bg-amber-100/80 dark:bg-amber-500/20 border border-amber-400/60 dark:border-amber-500/40 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-6 group-hover:scale-110 group-hover:-rotate-2 transition-transform duration-300">
                  <Navigation className="w-8 h-8" />
                </div>

                {/* Step Title & Description */}
                <h3 className="text-2xl font-black text-zinc-950 dark:text-white tracking-tight mb-3">
                  Mechanic Arrives
                </h3>
                <p className="text-zinc-600 dark:text-zinc-300 text-sm leading-relaxed mb-6 flex-grow">
                  Our verified expert mechanic reaches your location fully equipped in 30 mins.
                </p>

                {/* Micro Perks List */}
                <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-zinc-700 dark:text-zinc-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Specialized diagnostic & repair toolkit</span>
                  </div>
                  <div className="flex items-center gap-2 font-semibold text-zinc-700 dark:text-zinc-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Background-verified two-wheeler pro</span>
                  </div>
                </div>
              </div>

              {/* STEP 3 */}
              <div className="group relative bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/70 dark:hover:border-amber-500/50 shadow-lg hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-300 flex flex-col hover:-translate-y-1.5 overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-100/50 dark:bg-amber-500/10 rounded-bl-full pointer-events-none transition-transform group-hover:scale-125"></div>
                
                {/* Step Pill Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5 sm:mb-6">
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-400 text-zinc-950 font-black text-xs uppercase tracking-wider shadow-xs border border-amber-500/50">
                    Step 3
                  </span>
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                    🛡️ Guaranteed Peace of Mind
                  </span>
                </div>

                {/* Step Icon */}
                <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300/70 dark:border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-6 group-hover:scale-110 group-hover:rotate-2 transition-transform duration-300">
                  <ThumbsUp className="w-8 h-8" />
                </div>

                {/* Step Title & Description */}
                <h3 className="text-2xl font-black text-zinc-950 dark:text-white tracking-tight mb-3">
                  Ride Happy
                </h3>
                <p className="text-zinc-600 dark:text-zinc-300 text-sm leading-relaxed mb-6 flex-grow">
                  Review the service, pay via cash or UPI, and get back on the road with complete peace of mind.
                </p>

                {/* Micro Perks List */}
                <div className="pt-4 border-t border-zinc-200/80 dark:border-zinc-800 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-zinc-700 dark:text-zinc-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Free post-service test ride inspection</span>
                  </div>
                  <div className="flex items-center gap-2 font-semibold text-zinc-700 dark:text-zinc-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Easy payment via UPI, GPay, or Cash</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Quick Action Strip below the 3 steps */}
          <div className="mt-12 p-4 sm:p-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 max-w-4xl mx-auto">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 border border-amber-300/70 dark:border-amber-500/30">
                <Bike className="w-5 h-5" />
              </div>
              <div>
                <p className="font-extrabold text-sm text-zinc-950 dark:text-white">Ready for doorstep service?</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Doorstep mechanics dispatched across all Bengaluru locations in ~30 mins.</p>
              </div>
            </div>
            <button
              onClick={() => {
                document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs sm:text-sm tracking-wide border border-amber-500/50 shadow-[0_4px_14px_rgba(245,158,11,0.3)] hover:shadow-[0_6px_18px_rgba(245,158,11,0.42)] transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer group"
            >
              <Wrench className="w-4 h-4 text-zinc-950 shrink-0 group-hover:rotate-12 transition-transform duration-300" />
              <span>Book Your Service Today</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
            </button>
          </div>
        </div>
      </section>

      <div id="services"></div>
      <section id="pricing" className="scroll-mt-14 sm:scroll-mt-16 py-16 sm:py-24 relative bg-white dark:bg-zinc-950 overflow-hidden border-t border-zinc-200/80 dark:border-zinc-800/80">
        {/* Background Accents */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-amber-400/[0.05] blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-400/[0.05] blur-[120px] rounded-full pointer-events-none"></div>

        <div className="max-w-[92rem] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
            <p className="text-xs sm:text-sm font-bold tracking-wide text-amber-800 dark:text-amber-300 mb-2.5">
              Transparent Doorstep Pricing · Pay After Service
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-zinc-950 dark:text-white text-balance leading-[1.1]">
              Bike &amp; Scooter{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-800 via-amber-600 to-orange-700 dark:from-amber-200 dark:via-amber-400 dark:to-amber-300">
                Service Packages
              </span>
            </h2>
            <div className="w-16 h-1 mx-auto mt-3.5 mb-4 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-500" aria-hidden="true"></div>
            <p className="text-sm sm:text-base md:text-lg text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto font-medium leading-relaxed">
              Doorstep care for commuter bikes, scooters, and Royal Enfield motorcycles across Bengaluru.
            </p>

            {/* Unboxed Trust Metadata Strip */}
            <div className="mt-4 py-2 px-4 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-y border-zinc-200/80 dark:border-zinc-800/80 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <span>Zero Advance Booking</span>
              <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
              <span>Genuine OEM Spares &amp; Oil</span>
              <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-400">~30 Min Doorstep Arrival</span>
              <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
              <span className="font-bold text-sky-700 dark:text-sky-400">30-Day Service Warranty</span>
            </div>

            {/* Interactive Package Category Filter */}
            <div className={`mt-6 inline-flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-zinc-100/95 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm transition-all duration-300 ${pricingHighlight ? 'ring-2 ring-amber-400/90 shadow-[0_0_24px_rgba(245,158,11,0.3)] scale-[1.01]' : ''}`}>
              {(
                [
                  { id: 'all', label: 'All Packages', count: 6, activeTheme: 'from-amber-400 via-amber-300 to-amber-400 text-zinc-950 border-amber-500/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_2px_10px_rgba(245,158,11,0.3)]', countActive: 'bg-zinc-950/15 text-zinc-950' },
                  { id: 'general', label: 'General Service', count: 2, activeTheme: 'from-amber-400 via-amber-300 to-amber-400 text-zinc-950 border-amber-500/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_2px_10px_rgba(245,158,11,0.3)]', countActive: 'bg-zinc-950/15 text-zinc-950' },
                  { id: 'rescue', label: 'Breakdown & Rescue', count: 2, activeTheme: 'from-emerald-500 to-emerald-600 text-white border-emerald-700/60 shadow-[0_2px_10px_rgba(16,185,129,0.3)]', countActive: 'bg-white/20 text-white' },
                  { id: 'royal-enfield', label: 'Royal Enfield', count: 2, activeTheme: 'from-zinc-900 to-zinc-950 text-amber-300 border-amber-400/70 shadow-[0_2px_12px_rgba(24,24,27,0.3)]', countActive: 'bg-amber-400/20 text-amber-300' },
                ] as const
              ).map((tab) => {
                const isActive = activePricingCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActivePricingCategory(tab.id)}
                    className={`min-h-[40px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150 ease-out active:scale-[0.95] cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                      isActive
                        ? `bg-gradient-to-r ${tab.activeTheme} font-black border`
                        : 'text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-white dark:hover:bg-zinc-800/90 border border-transparent'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className={`text-[10.5px] font-black tabular-nums px-1.5 py-0.5 rounded-md ${
                      isActive
                        ? tab.countActive
                        : 'bg-zinc-200/80 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400'
                    }`}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CATEGORY 1: PERIODIC MAINTENANCE (₹699 & ₹1,349) */}
          {(activePricingCategory === 'all' || activePricingCategory === 'general') && (
          <div className="mb-14 sm:mb-16">
              <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-zinc-950 dark:text-white tracking-tight">
                    01. Periodic Maintenance
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-medium mt-0.5">
                    12-point doorstep inspection, tuning, dry wash, and optional fresh engine oil replacement.
                  </p>
                </div>
                <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 shrink-0">
                  Bikes &amp; Scooters · Pay After Service
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto items-stretch">
                {/* Pkg 1: Basic General Service */}
                <div className="bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/80 dark:hover:border-amber-500/60 p-5 sm:p-7 flex flex-col shadow-lg hover:shadow-xl transition-all duration-200 h-full relative group">
                  {/* Top Metadata Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs font-bold">
                    <span className="text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                      Doorstep Standard
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                      Save ₹200 · 22% OFF
                    </span>
                  </div>

                  {/* Card Title */}
                  <div className="flex items-start gap-3.5 mb-4">
                    <div className="w-12 h-12 bg-amber-50 dark:bg-amber-500/15 rounded-2xl flex items-center justify-center text-amber-600 dark:text-amber-400 border border-amber-300/60 dark:border-amber-500/25 shrink-0">
                      <Wrench className="w-6 h-6" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-white leading-tight">
                        Basic General Service
                      </h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-1">
                        Complete 12-point general checkup &amp; tune-up for bikes and scooters
                      </p>
                    </div>
                  </div>

                  {/* Standardized Price Row */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-zinc-200/80 dark:border-zinc-800 tabular-nums">
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl sm:text-4xl font-black text-zinc-950 dark:text-white tracking-tight">₹699</span>
                      <span className="text-sm font-semibold text-zinc-400 dark:text-zinc-500 line-through">₹899</span>
                    </div>
                    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      All-inclusive · Zero Advance
                    </span>
                  </div>

                  {/* Clean Hairline 2x2 Spec Strip */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 border-b border-zinc-200/80 dark:border-zinc-800 text-xs">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mb-0.5">
                        <MapPin className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />
                        Location
                      </span>
                      <span className="text-zinc-950 dark:text-zinc-100 font-bold leading-snug block">
                        Available at Your Doorstep
                      </span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mb-0.5">
                        <Shield className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        Warranty
                      </span>
                      <span className="text-zinc-950 dark:text-zinc-100 font-bold leading-snug block">
                        500 km or 1-Month Warranty
                      </span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mb-0.5">
                        <Wrench className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />
                        Interval
                      </span>
                      <span className="text-zinc-950 dark:text-zinc-100 font-bold leading-snug block">
                        Every 3,000 km or 3 Months
                      </span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mb-0.5">
                        <Clock className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />
                        Duration
                      </span>
                      <span className="text-zinc-950 dark:text-zinc-100 font-bold leading-snug block">
                        Approx. 2 Hours
                      </span>
                    </div>
                  </div>

                  {/* Service Includes: 12-Point Checklist */}
                  <div className="py-4 flex-grow">
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                      <span>Service Includes</span>
                      <span className="text-emerald-700 dark:text-emerald-400 normal-case font-extrabold">12 Core Checks</span>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                      {[
                        "Air Filter Cleaning",
                        "Battery Voltage Check",
                        "Brake Check & Service",
                        "Cables & Levers Adjustment",
                        "Chain Tension Check",
                        "Clutch Greasing",
                        "Dry Wash",
                        "Electrical Check-up",
                        "Engine Oil Check",
                        "Greasing & Lubrication",
                        "Oil Leakage Check",
                        "Spark Plug Cleaning"
                      ].map((serviceItem, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span className="text-zinc-700 dark:text-zinc-200 font-medium text-xs leading-snug">
                            {serviceItem}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Actions */}
                  <div className="mt-auto flex flex-col gap-2.5 pt-4 border-t border-zinc-200/80 dark:border-zinc-800">
                    <button 
                      type="button"
                      onClick={() => openQuickBookPackage('Basic General Service', '₹699')} 
                      className="w-full relative group/btn overflow-hidden bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-zinc-950 font-extrabold text-xs sm:text-sm py-3 px-4 rounded-xl border border-amber-500/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_4px_14px_rgba(245,158,11,0.28)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_6px_20px_rgba(245,158,11,0.42)] transition-all duration-150 ease-out flex items-center justify-between gap-2.5 cursor-pointer hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900"
                    >
                      <span className="font-black tracking-tight text-left truncate">
                        Book Basic General Service
                      </span>
                      <span className="flex items-center gap-1.5 bg-zinc-950 text-amber-400 font-black tabular-nums text-xs sm:text-sm px-3 py-1 rounded-lg shrink-0 group-hover/btn:bg-zinc-900 transition-colors">
                        <span>₹699</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform duration-150" />
                      </span>
                    </button>
                    <button 
                      type="button"
                      onClick={() => {
                        void openServiceDetails('Basic General Service', 'General Service');
                      }} 
                      className="w-full text-center text-xs font-bold text-zinc-700 hover:text-amber-800 dark:text-zinc-200 dark:hover:text-amber-300 transition-all duration-150 ease-out active:scale-[0.98] min-h-[42px] sm:min-h-[40px] py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/80 dark:hover:border-amber-500/50 hover:bg-amber-50/80 dark:hover:bg-zinc-800 cursor-pointer flex items-center justify-center gap-1.5 group/details focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      aria-label="View Service Details for Basic General Service"
                    >
                      <ClipboardList className="w-4 h-4 text-amber-600 dark:text-amber-400 group-hover/details:scale-110 transition-transform duration-150 shrink-0" />
                      <span>View Service Details (12 Points)</span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-60 group-hover/details:translate-y-0.5 transition-transform duration-150 shrink-0" />
                    </button>
                  </div>
                </div>

                {/* Pkg 2: General Service with Engine Oil (Most Popular Flagship) */}
                <div className="bg-zinc-950 dark:bg-zinc-900 rounded-2xl sm:rounded-3xl border-2 border-amber-400 p-5 sm:p-7 flex flex-col shadow-2xl shadow-amber-500/10 h-full relative group overflow-hidden">
                  {/* Top Featured Highlight Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-amber-400 uppercase tracking-wider">
                      Most Popular · Engine Oil Included
                    </span>
                    <span className="text-emerald-400 tabular-nums">
                      Save ₹151 · 10% OFF
                    </span>
                  </div>

                  {/* Card Title */}
                  <div className="flex items-start gap-3.5 mb-4">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center p-0.5 border border-amber-400/50 shrink-0 overflow-hidden">
                      <img
                        src={engineOilIcon}
                        alt="Bosch Josh 4T Prime Engine Oil"
                        width={48}
                        height={48}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain qs-icon-oil"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-tight">
                        General Service with Engine Oil
                      </h4>
                      <p className="text-xs text-zinc-300 font-medium mt-1">
                        Full 12-point service + fresh Bosch 4T Prime engine oil replacement
                      </p>
                    </div>
                  </div>

                  {/* Standardized Price Row */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-white/10 tabular-nums">
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl sm:text-4xl font-black text-white tracking-tight">₹1,349</span>
                      <span className="text-sm font-semibold text-zinc-400 line-through">₹1,500</span>
                    </div>
                    <span className="text-xs font-semibold text-amber-200">
                      4T Oil Included · Zero Advance
                    </span>
                  </div>

                  {/* Clean Hairline 2x2 Spec Strip */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 border-b border-white/10 text-xs">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1 mb-0.5">
                        <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                        Location
                      </span>
                      <span className="text-white font-bold leading-snug block">
                        Available at Your Doorstep
                      </span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1 mb-0.5">
                        <Shield className="w-3 h-3 text-emerald-400 shrink-0" />
                        Warranty
                      </span>
                      <span className="text-white font-bold leading-snug block">
                        500 km or 1-Month Warranty
                      </span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1 mb-0.5">
                        <Wrench className="w-3 h-3 text-amber-400 shrink-0" />
                        Interval
                      </span>
                      <span className="text-white font-bold leading-snug block">
                        Every 3,000 km or 3 Months
                      </span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1 mb-0.5">
                        <Clock className="w-3 h-3 text-amber-400 shrink-0" />
                        Duration
                      </span>
                      <span className="text-white font-bold leading-snug block">
                        Approx. 2 Hours
                      </span>
                    </div>
                  </div>

                  {/* Service Includes: 12-Point Checklist */}
                  <div className="py-4 flex-grow">
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-400 mb-3">
                      <span>Service Includes</span>
                      <span className="text-amber-400 normal-case font-extrabold">12 Core Checks</span>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                      {[
                        { name: "Air Filter Cleaning", isOil: false },
                        { name: "Battery Voltage Check", isOil: false },
                        { name: "Brake Inspection & Servicing", isOil: false },
                        { name: "Cables & Levers Adjustment", isOil: false },
                        { name: "Chain Tension Check & Adjustment", isOil: false },
                        { name: "Clutch Cable Greasing", isOil: false },
                        { name: "Dry Wash", isOil: false },
                        { name: "Electrical System Check-up", isOil: false },
                        { name: "Engine Oil Replacement (Included)", isOil: true },
                        { name: "Greasing & Lubrication", isOil: false },
                        { name: "Engine Oil Leakage Check", isOil: false },
                        { name: "Spark Plug Cleaning & Inspection", isOil: false },
                      ].map((item, idx) => (
                        <li key={idx} className="flex items-center gap-2">
                          <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${item.isOil ? 'text-amber-400' : 'text-emerald-400'}`} />
                          <span className={`text-xs leading-snug ${item.isOil ? 'text-amber-200 font-bold' : 'text-zinc-200 font-medium'}`}>
                            {item.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Actions */}
                  <div className="mt-auto flex flex-col gap-2.5 pt-4 border-t border-white/10">
                    <button 
                      type="button"
                      onClick={() => openQuickBookPackage('General Service with Engine Oil', '₹1,349')} 
                      className="w-full relative group/btn overflow-hidden bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-zinc-950 font-extrabold text-xs sm:text-sm py-3 px-4 rounded-xl border border-amber-300/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_4px_18px_rgba(245,158,11,0.35)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_6px_24px_rgba(245,158,11,0.5)] transition-all duration-150 ease-out flex items-center justify-between gap-2.5 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] min-h-[48px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
                    >
                      <span className="font-black tracking-tight text-left truncate">
                        Book General Service + Oil
                      </span>
                      <span className="flex items-center gap-1.5 bg-zinc-950 text-amber-400 font-black tabular-nums text-xs sm:text-sm px-3 py-1 rounded-lg shrink-0 group-hover/btn:bg-zinc-900 transition-colors">
                        <span>₹1,349</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform duration-150" />
                      </span>
                    </button>
                    <button 
                      type="button"
                      onClick={() => {
                        void openServiceDetails('General Service with Engine Oil');
                      }} 
                      className="w-full text-center text-xs font-bold text-zinc-200 hover:text-amber-300 transition-all duration-150 ease-out active:scale-[0.98] min-h-[42px] sm:min-h-[40px] py-2 rounded-xl border border-white/15 hover:border-amber-400/60 hover:bg-white/10 cursor-pointer flex items-center justify-center gap-1.5 group/details focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                      aria-label="View Service Details for General Service with Engine Oil"
                    >
                      <ClipboardList className="w-4 h-4 text-amber-400 group-hover/details:scale-110 transition-transform duration-150 shrink-0" />
                      <span>View Service Details (12 Points)</span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-60 group-hover/details:translate-y-0.5 transition-transform duration-150 shrink-0" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CATEGORY 2: BREAKDOWN & RESCUE (₹449 & ₹599) */}
          {(activePricingCategory === 'all' || activePricingCategory === 'rescue') && (
          <div className="mb-14 sm:mb-16">
              <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-zinc-950 dark:text-white tracking-tight">
                    02. Breakdown &amp; Emergency Rescue
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-medium mt-0.5">
                    Rapid ~30 min doorstep or roadside assistance across Bengaluru for dead batteries and flat tyres.
                  </p>
                </div>
                <span className="text-xs font-bold text-amber-700 dark:text-amber-400 shrink-0">
                  Priority ~30 Min Arrival
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto items-stretch">
                {/* Pkg 3: Jump Start Service */}
                <div className="bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/80 dark:hover:border-amber-500/60 p-5 sm:p-7 flex flex-col shadow-lg hover:shadow-xl transition-all duration-200 h-full relative group">
                  {/* Top Metadata Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs font-bold">
                    <span className="text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                      Quick Assistance · ~30 Mins
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                      Save ₹151 · 25% OFF
                    </span>
                  </div>

                  {/* Header */}
                  <div className="flex items-start gap-3.5 mb-4">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center p-0.5 border border-zinc-200 dark:border-zinc-800 shrink-0 overflow-hidden">
                      <img
                        src={jumpStartIcon}
                        alt="Yes Bike Service Jump Start Battery"
                        width={48}
                        height={48}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain qs-icon-bolt"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-white leading-tight">
                        Jump Start Service
                      </h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-1">
                        Safe 12V ECU-protected battery jump start for bikes, scooters &amp; EVs
                      </p>
                    </div>
                  </div>

                  {/* Price Banner */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-zinc-200/80 dark:border-zinc-800 tabular-nums">
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl sm:text-4xl font-black text-zinc-950 dark:text-white tracking-tight">₹449</span>
                      <span className="text-sm font-semibold text-zinc-400 dark:text-zinc-500 line-through">₹600</span>
                    </div>
                    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      Home, Office &amp; Roadside
                    </span>
                  </div>

                  {/* Clean Hairline Spec Row */}
                  <div className="grid grid-cols-3 gap-3 py-4 border-b border-zinc-200/80 dark:border-zinc-800 text-xs">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-0.5">Location</span>
                      <span className="font-bold text-zinc-950 dark:text-white block">Doorstep / Road</span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-0.5">ETA</span>
                      <span className="font-bold text-zinc-950 dark:text-white block">~30 Minutes</span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-0.5">Coverage</span>
                      <span className="font-bold text-zinc-950 dark:text-white block">All 2-Wheelers</span>
                    </div>
                  </div>

                  {/* Features List */}
                  <div className="py-4 flex-grow">
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                      <span>What&apos;s Included</span>
                      <span className="text-emerald-700 dark:text-emerald-400 normal-case font-extrabold">Priority Rescue</span>
                    </div>
                    <ul className="space-y-2.5">
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-zinc-950 dark:text-white font-bold text-xs block">Available at Your Doorstep</span>
                          <span className="text-[11.5px] text-zinc-500 dark:text-zinc-400">Technician reaches your home, office, or roadside breakdown spot</span>
                        </div>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-zinc-950 dark:text-white font-bold text-xs block">30 Minutes Priority Dispatch</span>
                          <span className="text-[11.5px] text-zinc-500 dark:text-zinc-400">Fast rider dispatch across all Bengaluru neighbourhoods</span>
                        </div>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-zinc-950 dark:text-white font-bold text-xs block">Safe 12V High-Discharge Booster</span>
                          <span className="text-[11.5px] text-zinc-500 dark:text-zinc-400">Surge-protected jump start plus alternator charging &amp; voltage test</span>
                        </div>
                      </li>
                    </ul>
                  </div>

                  {/* Actions */}
                  <div className="mt-auto flex flex-col gap-2.5 pt-4 border-t border-zinc-200/80 dark:border-zinc-800">
                    <button 
                      type="button"
                      onClick={() => openQuickBookPackage('Jump Start Service', '₹449')} 
                      className="w-full relative group/btn overflow-hidden bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-zinc-950 font-extrabold text-xs sm:text-sm py-3 px-4 rounded-xl border border-amber-500/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_4px_14px_rgba(245,158,11,0.28)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_6px_20px_rgba(245,158,11,0.42)] transition-all duration-150 ease-out flex items-center justify-between gap-2.5 cursor-pointer hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900"
                    >
                      <span className="font-black tracking-tight text-left truncate">
                        Book Jump Start Service
                      </span>
                      <span className="flex items-center gap-1.5 bg-zinc-950 text-emerald-400 font-black tabular-nums text-xs sm:text-sm px-3 py-1 rounded-lg shrink-0 group-hover/btn:bg-zinc-900 transition-colors">
                        <span>₹449</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform duration-150" />
                      </span>
                    </button>
                    <button 
                      type="button"
                      onClick={() => {
                        void openServiceDetails('Jump Start Service');
                      }} 
                      className="w-full text-center text-xs font-bold text-zinc-700 hover:text-amber-800 dark:text-zinc-200 dark:hover:text-amber-300 transition-all duration-150 ease-out active:scale-[0.98] min-h-[42px] sm:min-h-[40px] py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/80 dark:hover:border-amber-500/50 hover:bg-amber-50/80 dark:hover:bg-zinc-800 cursor-pointer flex items-center justify-center gap-1.5 group/details focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      aria-label="View Service Details for Jump Start Service"
                    >
                      <ClipboardList className="w-4 h-4 text-amber-600 dark:text-amber-400 group-hover/details:scale-110 transition-transform duration-150 shrink-0" />
                      <span>View Service Details</span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-60 group-hover/details:translate-y-0.5 transition-transform duration-150 shrink-0" />
                    </button>
                  </div>
                </div>

                {/* Pkg 4: Puncture Repair */}
                <div className="bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/80 dark:hover:border-amber-500/60 p-5 sm:p-7 flex flex-col shadow-lg hover:shadow-xl transition-all duration-200 h-full relative group">
                  {/* Top Metadata Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs font-bold">
                    <span className="text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                      Quick Assistance · ~30 Mins
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                      Save ₹151 · 20% OFF
                    </span>
                  </div>

                  {/* Header */}
                  <div className="flex items-start gap-3.5 mb-4">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center border border-zinc-200 dark:border-zinc-800 shrink-0 overflow-hidden">
                      <img
                        src={punctureRepairIcon}
                        alt="Puncture Repair"
                        width={48}
                        height={48}
                        loading="lazy"
                        decoding="async"
                        className="w-[138%] h-[138%] max-w-none object-contain qs-icon-tyre"
                      />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 dark:text-white leading-tight">
                        Puncture Repair
                      </h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-1">
                        Tubeless plug &amp; vulcanized tube repair with digital PSI inflation
                      </p>
                    </div>
                  </div>

                  {/* Price Banner */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-zinc-200/80 dark:border-zinc-800 tabular-nums">
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl sm:text-4xl font-black text-zinc-950 dark:text-white tracking-tight">₹599</span>
                      <span className="text-sm font-semibold text-zinc-400 dark:text-zinc-500 line-through">₹750</span>
                    </div>
                    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      1 Tyre Puncture · Tubeless &amp; Tube
                    </span>
                  </div>

                  {/* Clean Hairline Spec Row */}
                  <div className="grid grid-cols-3 gap-3 py-4 border-b border-zinc-200/80 dark:border-zinc-800 text-xs">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-0.5">Location</span>
                      <span className="font-bold text-zinc-950 dark:text-white block">Doorstep / Road</span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-0.5">ETA</span>
                      <span className="font-bold text-zinc-950 dark:text-white block">~30 Minutes</span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block mb-0.5">Included</span>
                      <span className="font-bold text-zinc-950 dark:text-white block">1 Tyre Fix</span>
                    </div>
                  </div>

                  {/* What's Included */}
                  <div className="py-4 flex-grow">
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
                      <span>What&apos;s Included</span>
                      <span className="text-emerald-700 dark:text-emerald-400 normal-case font-extrabold">Emergency Fix</span>
                    </div>
                    <ul className="space-y-2.5">
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-zinc-950 dark:text-white font-bold text-xs block">1 Tyre Puncture Included</span>
                          <span className="text-[11.5px] text-zinc-500 dark:text-zinc-400">Heavy-duty vulcanizing plug or patch for tubeless and tube tyres</span>
                        </div>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-zinc-950 dark:text-white font-bold text-xs block">₹100 per Additional Puncture</span>
                          <span className="text-[11.5px] text-zinc-500 dark:text-zinc-400">Transparent ₹100 add-on for any extra punctures on the same tyre</span>
                        </div>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-zinc-950 dark:text-white font-bold text-xs block">PSI Air Inflation &amp; Valve Check</span>
                          <span className="text-[11.5px] text-zinc-500 dark:text-zinc-400">Digital tyre pressure calibration and rim/valve leak inspection</span>
                        </div>
                      </li>
                    </ul>
                  </div>

                  {/* Actions */}
                  <div className="mt-auto flex flex-col gap-2.5 pt-4 border-t border-zinc-200/80 dark:border-zinc-800">
                    <button 
                      type="button"
                      onClick={() => openQuickBookPackage('Puncture Repair', '₹599')} 
                      className="w-full relative group/btn overflow-hidden bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-zinc-950 font-extrabold text-xs sm:text-sm py-3 px-4 rounded-xl border border-amber-500/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_4px_14px_rgba(245,158,11,0.28)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_6px_20px_rgba(245,158,11,0.42)] transition-all duration-150 ease-out flex items-center justify-between gap-2.5 cursor-pointer hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900"
                    >
                      <span className="font-black tracking-tight text-left truncate">
                        Book Puncture Repair
                      </span>
                      <span className="flex items-center gap-1.5 bg-zinc-950 text-sky-400 font-black tabular-nums text-xs sm:text-sm px-3 py-1 rounded-lg shrink-0 group-hover/btn:bg-zinc-900 transition-colors">
                        <span>₹599</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform duration-150" />
                      </span>
                    </button>
                    <button 
                      type="button"
                      onClick={() => {
                        void openServiceDetails('Puncture Repair');
                      }} 
                      className="w-full text-center text-xs font-bold text-zinc-700 hover:text-amber-800 dark:text-zinc-200 dark:hover:text-amber-300 transition-all duration-150 ease-out active:scale-[0.98] min-h-[42px] sm:min-h-[40px] py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/80 dark:hover:border-amber-500/50 hover:bg-amber-50/80 dark:hover:bg-zinc-800 cursor-pointer flex items-center justify-center gap-1.5 group/details focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      aria-label="View Service Details for Puncture Repair"
                    >
                      <ClipboardList className="w-4 h-4 text-amber-600 dark:text-amber-400 group-hover/details:scale-110 transition-transform duration-150 shrink-0" />
                      <span>View Service Details (8 Points)</span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-60 group-hover/details:translate-y-0.5 transition-transform duration-150 shrink-0" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CATEGORY 3: ROYAL ENFIELD SPECIALIZED PACKAGES (₹2,399/- & ₹3,999) */}
          {(activePricingCategory === 'all' || activePricingCategory === 'royal-enfield') && (
          <div>
              <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6 pb-3 border-b border-zinc-200 dark:border-zinc-800">
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-zinc-950 dark:text-white tracking-tight">
                    03. Royal Enfield Specialized Care
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-medium mt-0.5">
                    Genuine OEM filters, semi-synthetic &amp; fully synthetic oils serviced by Royal Enfield specialists.
                  </p>
                </div>
                <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 shrink-0">
                  Singles &amp; 650 Twins · 16-Point Care
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto items-stretch">
                {/* Package 1: Royal Enfield 350cc–500cc General Service with Engine Oil (₹2,399/-) */}
                <div className="bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/80 dark:hover:border-amber-500/60 p-5 sm:p-7 flex flex-col shadow-lg hover:shadow-xl transition-all duration-200 h-full relative group">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs font-bold">
                    <span className="text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                      350cc–500cc Singles (J-Series &amp; UCE)
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                      Save ₹600 · 20% OFF
                    </span>
                  </div>

                  <div className="mb-4">
                    <h4 className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white leading-tight">
                      Royal Enfield 350cc–500cc General Service with Engine Oil
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 font-medium leading-relaxed">
                      Classic 350, Hunter 350, Bullet 350, Meteor 350, Himalayan, Classic 500 &amp; Bullet 500
                    </p>
                  </div>

                  {/* Standardized Price Display */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-zinc-200/80 dark:border-zinc-800 tabular-nums">
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl sm:text-4xl font-black text-zinc-950 dark:text-white tracking-tight">₹2,399/-</span>
                      <span className="text-sm font-semibold text-zinc-400 dark:text-zinc-500 line-through">₹2,999</span>
                    </div>
                    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                      Oil &amp; Filter Included
                    </span>
                  </div>

                  {/* Clean Hairline Highlights */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 border-b border-zinc-200/80 dark:border-zinc-800 text-xs">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mb-0.5">
                        <MapPin className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />
                        Location
                      </span>
                      <span className="font-bold text-zinc-950 dark:text-white leading-tight block">Doorstep Service Available</span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mb-0.5">
                        <Shield className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        Warranty
                      </span>
                      <span className="font-bold text-zinc-950 dark:text-white leading-tight block">500 km or 1-Month Warranty</span>
                    </div>
                  </div>

                  {/* Service Includes (16 Points) */}
                  <div className="py-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3 flex items-center justify-between">
                      <span>Service Includes</span>
                      <span className="text-amber-700 dark:text-amber-400 font-extrabold normal-case">16-Point Care</span>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                      {[
                        { name: "Engine Oil Replacement", highlight: true },
                        { name: "Oil Filter Cleaning / Replacement", highlight: true },
                        { name: "Air Filter Cleaning", highlight: false },
                        { name: "Spark Plug Cleaning", highlight: false },
                        { name: "Brake Inspection & Adjustment", highlight: false },
                        { name: "Clutch Adjustment", highlight: false },
                        { name: "Chain Cleaning & Lubrication", highlight: false },
                        { name: "Chain Tension Adjustment", highlight: false },
                        { name: "Battery Check-up", highlight: false },
                        { name: "Electrical Check-up", highlight: false },
                        { name: "Cable & Lever Adjustment", highlight: false },
                        { name: "Nut & Bolt Tightening", highlight: false },
                        { name: "Engine Leakage Inspection", highlight: false },
                        { name: "General Lubrication", highlight: false },
                        { name: "Full Bike Inspection", highlight: false },
                        { name: "Dry Wash", highlight: false },
                      ].map((item, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${item.highlight ? 'text-amber-500 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`} />
                          <span className={`text-[12px] leading-snug ${item.highlight ? 'font-bold text-zinc-950 dark:text-white' : 'font-medium'}`}>
                            {item.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Model Quick Select */}
                  <div className="mb-4">
                    <span className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400 block mb-2 uppercase tracking-wider">
                      Tap a model to quick-book:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {['Classic 350', 'Hunter 350', 'Bullet 350', 'Meteor 350', 'Himalayan 450', 'Classic 500', 'Bullet 500'].map((model) => (
                        <button
                          key={model}
                          type="button"
                          onClick={() =>
                            openQuickBookPackage(
                              'Royal Enfield 350cc–500cc General Service with Engine Oil (₹2,399/-)',
                              '₹2,399/-',
                              { vehicle: 'Bike', brand: 'Royal Enfield', model }
                            )
                          }
                          className="text-[11px] font-bold px-3 py-1.5 min-h-[34px] rounded-lg bg-zinc-100 hover:bg-amber-400 hover:text-zinc-950 dark:bg-zinc-800 dark:hover:bg-amber-400 dark:hover:text-zinc-950 text-zinc-900 dark:text-zinc-200 border border-zinc-200 hover:border-amber-500/70 dark:border-zinc-700 transition-all duration-150 ease-out active:scale-[0.95] cursor-pointer"
                          title={`Book doorstep service for ${model}`}
                        >
                          {model}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-auto flex flex-col gap-2.5 pt-4 border-t border-zinc-200/80 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() =>
                        openQuickBookPackage(
                          'Royal Enfield 350cc–500cc General Service with Engine Oil (₹2,399/-)',
                          '₹2,399/-',
                          { vehicle: 'Bike', brand: 'Royal Enfield', model: 'Classic 350' }
                        )
                      }
                      className="w-full relative group/btn overflow-hidden bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-zinc-950 font-extrabold text-sm sm:text-base py-3 px-4 rounded-xl sm:rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_4px_16px_rgba(245,158,11,0.3)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_6px_22px_rgba(245,158,11,0.45)] transition-all duration-150 ease-out flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] border border-amber-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-zinc-950/10 flex items-center justify-center shrink-0 border border-zinc-950/15 group-hover/btn:scale-105 transition-transform duration-150">
                          <Bike className="w-4.5 h-4.5 text-zinc-950" />
                        </span>
                        <span className="font-black text-xs sm:text-sm md:text-base tracking-tight truncate text-left">
                          Book Royal Enfield 350cc–500cc Service
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5 bg-zinc-950 text-amber-400 font-black tabular-nums text-xs sm:text-sm px-3.5 py-1.5 rounded-xl shrink-0 shadow-inner group-hover/btn:bg-zinc-900 transition-colors">
                        <span>₹2,399/-</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform duration-150" />
                      </span>
                    </button>

                    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 text-center">
                      <span>~30 Min Arrival across Bengaluru</span>
                      <span aria-hidden="true">·</span>
                      <span>Zero Advance</span>
                      <span aria-hidden="true">·</span>
                      <span>Pay After Service</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        void openServiceDetails('Royal Enfield 350cc–500cc General Service with Engine Oil');
                      }}
                      className="w-full text-center text-xs font-bold text-zinc-700 hover:text-amber-800 dark:text-zinc-200 dark:hover:text-amber-300 transition-all duration-150 ease-out active:scale-[0.98] min-h-[42px] sm:min-h-[40px] py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/80 dark:hover:border-amber-500/50 hover:bg-amber-50/80 dark:hover:bg-zinc-800 cursor-pointer flex items-center justify-center gap-1.5 group/details focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      <ClipboardList className="w-4 h-4 text-amber-600 dark:text-amber-400 group-hover/details:scale-110 transition-transform duration-150 shrink-0" />
                      <span>View Service Includes &amp; Checklist (16 Points)</span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-60 group-hover/details:translate-y-0.5 transition-transform duration-150 shrink-0" />
                    </button>
                  </div>
                </div>

                {/* Package 2: Royal Enfield 650 cc General Service with Engine Oil Twin (₹3,999) */}
                <div className="bg-white dark:bg-zinc-900 rounded-2xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/80 dark:hover:border-amber-500/60 p-5 sm:p-7 flex flex-col shadow-lg hover:shadow-xl transition-all duration-200 h-full relative group">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs font-bold">
                    <span className="text-amber-700 dark:text-amber-400 uppercase tracking-wider">
                      648cc Parallel-Twin Series
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                      Save ₹1,000 · 20% OFF
                    </span>
                  </div>

                  <div className="mb-4">
                    <h4 className="text-xl sm:text-2xl font-black text-zinc-950 dark:text-white leading-tight">
                      Royal Enfield 650 cc General Service with Engine Oil Twin
                    </h4>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 font-medium leading-relaxed">
                      Continental GT 650, Interceptor 650, Super Meteor 650, Shotgun 650 &amp; Bear 650
                    </p>
                  </div>

                  {/* Standardized Price Display */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-zinc-200/80 dark:border-zinc-800 tabular-nums">
                    <div className="flex items-baseline gap-2.5">
                      <span className="text-3xl sm:text-4xl font-black text-zinc-950 dark:text-white tracking-tight">₹3,999</span>
                      <span className="text-sm font-semibold text-zinc-400 dark:text-zinc-500 line-through">₹4,999</span>
                    </div>
                    <span className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                      10W-50 Synthetic (3.1L) + Twin Filter
                    </span>
                  </div>

                  {/* Clean Hairline Highlights */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 border-b border-zinc-200/80 dark:border-zinc-800 text-xs">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mb-0.5">
                        <MapPin className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />
                        Location
                      </span>
                      <span className="font-bold text-zinc-950 dark:text-white leading-tight block">Doorstep Service Available</span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mb-0.5">
                        <Shield className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        Warranty
                      </span>
                      <span className="font-bold text-zinc-950 dark:text-white leading-tight block">500 km or 1-Month Warranty</span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mb-0.5">
                        <Wrench className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />
                        Interval
                      </span>
                      <span className="font-bold text-zinc-950 dark:text-white leading-tight block">Every 3,000 km or 3 Months</span>
                    </div>
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mb-0.5">
                        <CheckCircle2 className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />
                        Oil &amp; Filter
                      </span>
                      <span className="font-bold text-zinc-950 dark:text-white leading-tight block">100% Synthetic 10W-50 + Filter</span>
                    </div>
                  </div>

                  {/* Service Includes (16 Points) */}
                  <div className="py-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3 flex items-center justify-between">
                      <span>Service Includes</span>
                      <span className="text-amber-700 dark:text-amber-400 font-extrabold normal-case">16-Point Care</span>
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                      {[
                        { name: "Engine Oil Replacement", highlight: true },
                        { name: "Oil Filter Cleaning / Replacement", highlight: true },
                        { name: "Air Filter Cleaning", highlight: false },
                        { name: "Spark Plug Cleaning", highlight: false },
                        { name: "Brake Inspection & Adjustment", highlight: false },
                        { name: "Clutch Adjustment", highlight: false },
                        { name: "Chain Cleaning & Lubrication", highlight: false },
                        { name: "Chain Tension Adjustment", highlight: false },
                        { name: "Battery Check-up", highlight: false },
                        { name: "Electrical Check-up", highlight: false },
                        { name: "Cable & Lever Adjustment", highlight: false },
                        { name: "Nut & Bolt Tightening", highlight: false },
                        { name: "Engine Leakage Inspection", highlight: false },
                        { name: "General Lubrication", highlight: false },
                        { name: "Full Bike Inspection", highlight: false },
                        { name: "Dry Wash", highlight: false },
                      ].map((item, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${item.highlight ? 'text-amber-500 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`} />
                          <span className={`text-[12px] leading-snug ${item.highlight ? 'font-bold text-zinc-950 dark:text-white' : 'font-medium'}`}>
                            {item.name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Model Quick Select */}
                  <div className="mb-4">
                    <span className="text-[10.5px] font-bold text-zinc-500 dark:text-zinc-400 block mb-2 uppercase tracking-wider">
                      Tap a 650 Twin model to quick-book:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {['Interceptor 650', 'Continental GT 650', 'Super Meteor 650', 'Shotgun 650', 'Bear 650'].map((model) => (
                        <button
                          key={model}
                          type="button"
                          onClick={() =>
                            openQuickBookPackage(
                              'Royal Enfield 650 cc General Service with Engine Oil Twin (₹3,999)',
                              '₹3,999',
                              { vehicle: 'Bike', brand: 'Royal Enfield', model }
                            )
                          }
                          className="text-[11px] font-bold px-3 py-1.5 min-h-[34px] rounded-lg bg-zinc-100 hover:bg-amber-400 hover:text-zinc-950 dark:bg-zinc-800 dark:hover:bg-amber-400 dark:hover:text-zinc-950 text-zinc-900 dark:text-zinc-200 border border-zinc-200 hover:border-amber-500/70 dark:border-zinc-700 transition-all duration-150 ease-out active:scale-[0.95] cursor-pointer"
                          title={`Book doorstep service for ${model}`}
                        >
                          {model}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-auto flex flex-col gap-2.5 pt-4 border-t border-zinc-200/80 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() =>
                        openQuickBookPackage(
                          'Royal Enfield 650 cc General Service with Engine Oil Twin (₹3,999)',
                          '₹3,999',
                          { vehicle: 'Bike', brand: 'Royal Enfield', model: 'Interceptor 650' }
                        )
                      }
                      className="w-full relative group/btn overflow-hidden bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 hover:from-amber-300 hover:to-amber-200 text-zinc-950 font-extrabold text-sm sm:text-base py-3 px-4 rounded-xl sm:rounded-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_4px_16px_rgba(245,158,11,0.3)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_6px_22px_rgba(245,158,11,0.45)] transition-all duration-150 ease-out flex items-center justify-between gap-3 cursor-pointer hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] border border-amber-500/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-zinc-950/10 flex items-center justify-center shrink-0 border border-zinc-950/15 group-hover/btn:scale-105 transition-transform duration-150">
                          <Bike className="w-4.5 h-4.5 text-zinc-950" />
                        </span>
                        <span className="font-black text-xs sm:text-sm md:text-base tracking-tight truncate text-left">
                          Book Royal Enfield 650 cc Twin Service now
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5 bg-zinc-950 text-amber-400 font-black tabular-nums text-xs sm:text-sm px-3.5 py-1.5 rounded-xl shrink-0 shadow-inner group-hover/btn:bg-zinc-900 transition-colors">
                        <span>₹3,999</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform duration-150" />
                      </span>
                    </button>

                    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 text-center">
                      <span>~30 Min Arrival across Bengaluru</span>
                      <span aria-hidden="true">·</span>
                      <span>Zero Advance</span>
                      <span aria-hidden="true">·</span>
                      <span>Pay After Service</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        void openServiceDetails('Royal Enfield 650 cc General Service with Engine Oil Twin');
                      }}
                      className="w-full text-center text-xs font-bold text-zinc-700 hover:text-amber-800 dark:text-zinc-200 dark:hover:text-amber-300 transition-all duration-150 ease-out active:scale-[0.98] min-h-[42px] sm:min-h-[40px] py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-amber-400/80 dark:hover:border-amber-500/50 hover:bg-amber-50/80 dark:hover:bg-zinc-800 cursor-pointer flex items-center justify-center gap-1.5 group/details focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      <ClipboardList className="w-4 h-4 text-amber-600 dark:text-amber-400 group-hover/details:scale-110 transition-transform duration-150 shrink-0" />
                      <span>View Full Service Details &amp; Checklist (16 Points)</span>
                      <ChevronDown className="w-3.5 h-3.5 opacity-60 group-hover/details:translate-y-0.5 transition-transform duration-150 shrink-0" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* DEDICATED JUMP START SERVICES SECTION */}
      <section id="jump-start-services" className="py-14 sm:py-20 relative bg-gradient-to-b from-amber-50/70 via-white to-amber-50/40 dark:from-zinc-900 dark:via-zinc-950 dark:to-zinc-900 overflow-hidden border-t border-amber-200/70 dark:border-zinc-800">
        {/* Subtle ambient glows */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-400/[0.08] blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-emerald-400/[0.05] blur-[120px] rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/90 dark:bg-amber-500/15 border border-amber-300/80 dark:border-amber-500/35 text-amber-900 dark:text-amber-300 text-xs font-black tracking-wider uppercase mb-3 shadow-2xs">
              <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>30-Minute Battery Rescue</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-zinc-950 dark:text-white mb-3">
              Doorstep{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-700 via-amber-500 to-amber-700 dark:from-amber-300 dark:via-amber-400 dark:to-amber-300">
                Jump Start Services
              </span>
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-zinc-600 dark:text-zinc-300 font-medium leading-relaxed">
              Stranded with a dead battery at home, office basement, or roadside? Our mechanics reach you in ~30 minutes with surge-protected 12V boosters and voltage diagnostics.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-8">
            {[
              {
                title: 'Bikes & Scooters Jump Start',
                subtitle: 'Activa, Jupiter, Splendor, Pulsar, Access 125',
                desc: 'Safe 12V ECU-protected cranking boost for daily commuter motorcycles and gearless scooters in any parking spot.',
                tag: 'Most Requested',
                cardAccent: 'hover:border-amber-400 dark:hover:border-amber-400/70',
                iconWrap: 'bg-amber-100/90 dark:bg-amber-500/15 border-amber-300/80 dark:border-amber-500/35 text-amber-600 dark:text-amber-400',
                tagClass: 'bg-amber-50 dark:bg-amber-500/15 text-amber-900 dark:text-amber-200 border-amber-300/80 dark:border-amber-500/35',
                subtitleClass: 'text-amber-700 dark:text-amber-400'
              },
              {
                title: 'Royal Enfield & Heavy Bikes',
                subtitle: 'Classic 350, Meteor, Himalayan, 650 Twins',
                desc: 'High-cranking-amp portable lithium jump starter engineered for high-compression 350cc–650cc engines.',
                tag: 'High-CCA Boost',
                cardAccent: 'hover:border-zinc-900 dark:hover:border-amber-400/70',
                iconWrap: 'bg-zinc-950 dark:bg-amber-400 border-zinc-800 dark:border-amber-500 text-amber-400 dark:text-zinc-950',
                tagClass: 'bg-zinc-900 dark:bg-zinc-800 text-amber-300 border-zinc-800 dark:border-zinc-700',
                subtitleClass: 'text-zinc-700 dark:text-amber-300'
              },
              {
                title: 'EV 12V Aux Battery Jump Start',
                subtitle: 'Ather, Ola Electric, TVS iQube, Bajaj Chetak',
                desc: 'Controlled auxiliary 12V battery wake-up and polarity-safe boost when your EV dashboard stays unresponsive.',
                tag: 'ECU & BMS Safe',
                cardAccent: 'hover:border-emerald-400 dark:hover:border-emerald-400/70',
                iconWrap: 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300/80 dark:border-emerald-500/35 text-emerald-600 dark:text-emerald-400',
                tagClass: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-500/35',
                subtitleClass: 'text-emerald-700 dark:text-emerald-400'
              },
              {
                title: 'Battery & Alternator Check',
                subtitle: 'Included with every Jump Start visit',
                desc: 'Multimeter resting voltage test, charging coil output check, RR unit inspection, and terminal corrosion cleaning.',
                tag: 'Full Diagnostic',
                cardAccent: 'hover:border-sky-400 dark:hover:border-sky-400/70',
                iconWrap: 'bg-sky-50 dark:bg-sky-500/15 border-sky-300/80 dark:border-sky-500/35 text-sky-600 dark:text-sky-400',
                tagClass: 'bg-sky-50 dark:bg-sky-500/15 text-sky-900 dark:text-sky-200 border-sky-200 dark:border-sky-500/35',
                subtitleClass: 'text-sky-700 dark:text-sky-400'
              }
            ].map((item) => (
              <div
                key={item.title}
                className={`bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-zinc-200/90 dark:border-zinc-800 ${item.cardAccent} shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between group`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${item.iconWrap}`}>
                      <Zap className="w-5 h-5" />
                    </div>
                    <span className={`text-[10.5px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${item.tagClass}`}>
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-zinc-950 dark:text-white tracking-tight mb-1">
                    {item.title}
                  </h3>
                  <p className={`text-[11px] font-bold mb-2 ${item.subtitleClass}`}>
                    {item.subtitle}
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs font-bold">
                  <span className="text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ~30 Min Arrival
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPackage({ name: 'Jump Start Service', price: '₹449' });
                      setIsPackageModalOpen(true);
                    }}
                    className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 font-extrabold text-[11.5px] border border-amber-500/50 shadow-2xs inline-flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <span>Book ₹449</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Jump Start Services Action Bar */}
          <div className="bg-zinc-950 dark:bg-zinc-900 rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-amber-400/35 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-center gap-3.5 text-center sm:text-left">
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center p-1 border border-amber-400/50 shrink-0 overflow-hidden shadow-md">
                <img
                  src={jumpStartIcon}
                  alt="Yes Bike Service Jump Start Battery"
                  width={44}
                  height={44}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain qs-icon-bolt"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="text-base sm:text-lg font-black text-white">
                    Flat Doorstep Jump Start Charge:
                  </span>
                  <span className="text-xl sm:text-2xl font-black text-amber-400 tabular-nums">
                    ₹449
                  </span>
                  <span className="text-xs font-semibold text-zinc-400 line-through tabular-nums">₹600</span>
                  <span className="text-[11px] font-extrabold text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-500/35">
                    Pay After Service
                  </span>
                </div>
                <p className="text-xs text-zinc-300 mt-0.5">
                  Includes doorstep/roadside visit, 12V surge-safe boost, terminal cleaning &amp; charging voltage check.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 w-full lg:w-auto shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSelectedPackage({ name: 'Jump Start Service', price: '₹449' });
                  setIsPackageModalOpen(true);
                }}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-extrabold text-xs sm:text-sm border border-amber-500/50 shadow-[0_4px_16px_rgba(245,158,11,0.35)] hover:shadow-[0_6px_22px_rgba(245,158,11,0.48)] transition-all cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-4 h-4 shrink-0" />
                <span>Book Jump Start Service</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => {
                  void openServiceDetails('Jump Start Service');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-100 font-bold text-xs border border-zinc-700 hover:border-amber-400/50 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ClipboardList className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Checklist</span>
              </button>
              <a
                href="tel:+917090400617"
                onClick={() => fireLeadConversion()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs border border-zinc-700 hover:border-amber-400/50 transition-colors whitespace-nowrap"
              >
                <PhoneCall className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Call Now</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER REVIEWS SECTION */}
      <section id="reviews" className="py-16 sm:py-24 relative bg-zinc-50 dark:bg-zinc-900/50 overflow-hidden border-t border-zinc-200 dark:border-zinc-800">
        {/* Subtle background ambient glows */}
        <div className="absolute top-1/2 left-0 w-80 h-80 bg-amber-400/[0.06] rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute top-1/3 right-0 w-80 h-80 bg-amber-500/[0.06] rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-10 sm:mb-16">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 text-xs font-black tracking-wider uppercase mb-4 border border-amber-300/70 dark:border-amber-500/30 shadow-2xs">
              <Star className="w-3.5 h-3.5 fill-current text-amber-500 dark:text-amber-400" /> Customer Reviews
            </div>
            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-zinc-950 dark:text-white mb-4">
              Loved by Riders. <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-700 via-amber-500 to-amber-700 dark:from-amber-300 dark:via-amber-400 dark:to-amber-300">Trusted Across Bengaluru.</span>
            </h2>
            <p className="text-base md:text-lg text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto font-medium">
              Real experiences from customers who chose expert doorstep service, transparent pricing, and zero workshop hassle.
            </p>

            {/* Google Reviews Trust Bar */}
            <div className="mt-7 inline-flex flex-wrap items-center justify-center gap-3 md:gap-6 py-2.5 px-5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black text-zinc-950 dark:text-white">4.8</span>
                <div className="flex text-amber-500 dark:text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
              </div>
              <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
              <span className="text-zinc-600 dark:text-zinc-300">From <strong className="text-zinc-950 dark:text-white">5,000+ reviews</strong> on Google</span>
              <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700">•</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" /> 100% Verified Customers
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {/* Review 1 - Rahul M. */}
            <div className="bg-white dark:bg-zinc-900 p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-xl hover:border-amber-400/70 dark:hover:border-amber-500/50 flex flex-col justify-between relative group hover:-translate-y-1.5 transition-all duration-300">
              <div className="absolute top-6 right-6 text-amber-500/15 group-hover:text-amber-500/30 transition-colors pointer-events-none">
                <Quote className="w-10 h-10 stroke-1 fill-current" />
              </div>

              <div>
                {/* Header tags: Vehicle & Locality */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-bold border border-amber-300/70 dark:border-amber-500/30">
                    🏍️ Royal Enfield
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-50 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 text-[11px] font-medium border border-zinc-200 dark:border-zinc-700">
                    <MapPin className="w-3 h-3 text-amber-500 dark:text-amber-400" /> Indiranagar
                  </span>
                </div>

                {/* Stars & Timing */}
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="flex items-center gap-1 text-amber-500 dark:text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">2 days ago</span>
                </div>

                {/* Quote Content */}
                <p className="text-zinc-700 dark:text-zinc-200 font-medium text-base mb-6 leading-relaxed">
                  "Absolutely brilliant service. The mechanic arrived on time and fixed my Classic 350's engine issue right in my parking lot. Very transparent pricing."
                </p>
              </div>

              {/* Author Footer */}
              <div className="pt-5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-amber-400 border border-amber-500/50 text-zinc-950 font-black flex items-center justify-center text-sm shadow-sm shadow-amber-500/20 shrink-0">
                    RM
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-1.5">
                      Rahul M.
                      <span className="inline-flex items-center text-emerald-600 dark:text-emerald-400" title="Verified Customer">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </span>
                    </h3>
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Royal Enfield Owner</p>
                  </div>
                </div>

                <span className="hidden sm:inline-flex text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  Verified
                </span>
              </div>
            </div>

            {/* Review 2 - Sneha K. */}
            <div className="bg-white dark:bg-zinc-900 p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-xl hover:border-amber-400/70 dark:hover:border-amber-500/50 flex flex-col justify-between relative group hover:-translate-y-1.5 transition-all duration-300">
              <div className="absolute top-6 right-6 text-amber-500/15 group-hover:text-amber-500/30 transition-colors pointer-events-none">
                <Quote className="w-10 h-10 stroke-1 fill-current" />
              </div>

              <div>
                {/* Header tags: Vehicle & Locality */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-bold border border-amber-300/70 dark:border-amber-500/30">
                    🛵 Honda Activa
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-50 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 text-[11px] font-medium border border-zinc-200 dark:border-zinc-700">
                    <MapPin className="w-3 h-3 text-amber-500 dark:text-amber-400" /> Koramangala
                  </span>
                </div>

                {/* Stars & Timing */}
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="flex items-center gap-1 text-amber-500 dark:text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">4 days ago</span>
                </div>

                {/* Quote Content */}
                <p className="text-zinc-700 dark:text-zinc-200 font-medium text-base mb-6 leading-relaxed">
                  "So convenient! Didn't have to spend my weekend at the garage. The general service was quick, and my scooter feels as good as new."
                </p>
              </div>

              {/* Author Footer */}
              <div className="pt-5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-amber-400 border border-amber-500/50 text-zinc-950 font-black flex items-center justify-center text-sm shadow-sm shadow-amber-500/20 shrink-0">
                    SK
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-1.5">
                      Sneha K.
                      <span className="inline-flex items-center text-emerald-600 dark:text-emerald-400" title="Verified Customer">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </span>
                    </h3>
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Honda Activa Rider</p>
                  </div>
                </div>

                <span className="hidden sm:inline-flex text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  Verified
                </span>
              </div>
            </div>

            {/* Review 3 - Vikram S. */}
            <div className="bg-white dark:bg-zinc-900 p-5 sm:p-8 rounded-2xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-xl hover:border-amber-400/70 dark:hover:border-amber-500/50 flex flex-col justify-between relative group hover:-translate-y-1.5 transition-all duration-300">
              <div className="absolute top-6 right-6 text-amber-500/15 group-hover:text-amber-500/30 transition-colors pointer-events-none">
                <Quote className="w-10 h-10 stroke-1 fill-current" />
              </div>

              <div>
                {/* Header tags: Vehicle & Locality */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-bold border border-amber-300/70 dark:border-amber-500/30">
                    🏁 KTM Duke
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-50 dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-200 text-[11px] font-medium border border-zinc-200 dark:border-zinc-700">
                    <MapPin className="w-3 h-3 text-amber-500 dark:text-amber-400" /> HSR Layout
                  </span>
                </div>

                {/* Stars & Timing */}
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="flex items-center gap-1 text-amber-500 dark:text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">1 week ago</span>
                </div>

                {/* Quote Content */}
                <p className="text-zinc-700 dark:text-zinc-200 font-medium text-base mb-6 leading-relaxed">
                  "I was stuck with a dead battery in the middle of nowhere. Booked the jump start service, and they reached me in 15 mins. Lifesavers!"
                </p>
              </div>

              {/* Author Footer */}
              <div className="pt-5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-amber-400 border border-amber-500/50 text-zinc-950 font-black flex items-center justify-center text-sm shadow-sm shadow-amber-500/20 shrink-0">
                    VS
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-950 dark:text-white flex items-center gap-1.5">
                      Vikram S.
                      <span className="inline-flex items-center text-emerald-600 dark:text-emerald-400" title="Verified Customer">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </span>
                    </h3>
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">KTM Duke Owner</p>
                  </div>
                </div>

                <span className="hidden sm:inline-flex text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  Verified
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Trust Guarantees */}
          <div className="mt-10 sm:mt-12 p-4 sm:p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-extrabold transition-all shadow-[0_4px_14px_rgba(245,158,11,0.3)] border border-amber-500/50 shrink-0"
            >
              Book Mechanic Now <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS SECTION */}
      <section id="faq" className="py-14 sm:py-20 relative bg-white dark:bg-zinc-950 overflow-hidden border-t border-zinc-200 dark:border-zinc-800">
        <div className="max-w-4xl mx-auto px-4 relative z-10">
          <div className="text-center mb-10 sm:mb-16">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-zinc-950 dark:text-white mb-4">
              Frequently Asked <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-700 via-amber-500 to-amber-700 dark:from-amber-300 dark:via-amber-400 dark:to-amber-300">Questions</span>
            </h2>
            <p className="text-base md:text-lg text-zinc-600 dark:text-zinc-300 font-medium">
              Everything you need to know about our doorstep service.
            </p>
          </div>

          <div className="space-y-4">
            {faqItems.map((faq, index) => {
              const isOpen = activeFaq === index;
              const IconComponent = faq.icon;
              return (
                <div 
                  key={index}
                  className={`rounded-2xl border overflow-hidden transition-all duration-300 ${
                    isOpen 
                      ? 'bg-white dark:bg-zinc-900 border-amber-400/80 dark:border-amber-500/60 shadow-md ring-1 ring-amber-400/25'
                      : 'bg-zinc-50 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 hover:border-amber-400/60 dark:hover:border-amber-500/40'
                  }`}
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="w-full text-left p-4 sm:p-5 md:p-6 flex justify-between items-center gap-3 sm:gap-4 font-bold text-sm sm:text-base md:text-lg text-zinc-950 dark:text-white hover:text-amber-700 dark:hover:text-amber-400 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 sm:gap-3.5 md:gap-4 min-w-0">
                      <div className={`shrink-0 w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-xl flex items-center justify-center transition-all duration-300 ${
                        isOpen 
                          ? 'bg-amber-400 text-zinc-950 shadow-md shadow-amber-500/25 scale-105 border border-amber-500/50' 
                          : 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 group-hover:bg-amber-100 dark:group-hover:bg-amber-500/25 group-hover:scale-105 border border-amber-300/70 dark:border-amber-500/30'
                      }`}>
                        <IconComponent className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2.2]" />
                      </div>
                      <span className={`transition-colors duration-200 leading-snug ${isOpen ? 'text-amber-700 dark:text-amber-400' : ''}`}>
                        {faq.q}
                      </span>
                    </div>

                    <span className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isOpen 
                        ? 'rotate-180 bg-amber-400 text-zinc-950 shadow-sm border border-amber-500/50' 
                        : 'rotate-0 bg-white dark:bg-zinc-800 text-zinc-500 dark:text-zinc-300 group-hover:text-zinc-950 dark:group-hover:text-white border border-zinc-200 dark:border-zinc-700'
                    }`}>
                      <ChevronDown className="w-5 h-5 transition-transform duration-300" />
                    </span>
                  </button>
                  
                  {/* Smooth animated accordion drawer */}
                  <div 
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-4 sm:px-5 md:px-6 pb-4 sm:pb-6 text-sm md:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed border-t border-zinc-100 dark:border-zinc-800 pt-3.5 sm:pt-4 pl-4 md:pl-[4.25rem]">
                        {faq.a}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DEDICATED QUICK & EASY BOOKING SECTION (COMPACT) */}
      <section id="quick-booking" className="py-5 sm:py-6 relative bg-zinc-50 dark:bg-zinc-900/50 overflow-hidden border-t border-zinc-200 dark:border-zinc-800">
        <div className="max-w-lg mx-auto px-3 relative z-10">
          <div className="bg-white dark:bg-zinc-900/95 backdrop-blur-xl rounded-2xl p-3 sm:p-3.5 shadow-md border border-zinc-200 dark:border-zinc-800 relative overflow-hidden">
            {/* Top Completion Momentum Bar */}
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-amber-100 dark:bg-zinc-800 z-10" aria-hidden="true">
              <div
                className={`h-full transition-all duration-300 ${
                  heroCompletionPercent === 100
                    ? 'bg-emerald-500'
                    : 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500'
                }`}
                style={{ width: `${lastConfirmedBooking ? 100 : heroCompletionPercent}%` }}
              />
            </div>

            {/* Compact Header */}
            <div className="-mx-3 sm:-mx-3.5 -mt-3 sm:-mt-3.5 px-3 sm:px-3.5 pt-3 sm:pt-3.5 pb-2 mb-2.5 bg-gradient-to-r from-amber-100/85 via-amber-50/95 to-emerald-50/75 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800/90 border-b border-amber-300/70 dark:border-amber-500/30 flex items-center justify-between gap-1.5 relative overflow-hidden">
              <div className="flex items-center gap-1.5 flex-1 min-w-0 relative z-10">
                <YesBikeLogo size={18} className="w-4.5 h-4.5 shrink-0 ring-amber-400/70" />
                <div className="min-w-0">
                  <h2 className="text-[10.5px] sm:text-xs font-black tracking-tight leading-tight text-zinc-950 dark:text-white">
                    Quick &amp;{' '}
                    <span className="text-amber-700 dark:text-amber-400">Easy Booking</span>
                  </h2>
                  <p className="text-[8px] sm:text-[9px] text-zinc-700 dark:text-zinc-300 font-semibold leading-tight">
                    Doorstep Bike &amp; Scooter Service Across{' '}
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold">Bengaluru</span>
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 ml-auto px-1.5 py-0.5 rounded-full bg-white/95 dark:bg-emerald-500/15 border border-emerald-400/60 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-300 text-[8.5px] sm:text-[9.5px] font-bold shrink-0 whitespace-nowrap leading-none shadow-2xs relative z-10">
                <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                <span>Mechanic Available Today</span>
              </div>
            </div>

            {lastConfirmedBooking ? (
              <div className="space-y-2.5 py-1">
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-start gap-2.5">
                  <span className="relative w-9 h-9 rounded-full bg-emerald-600 ring-4 ring-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5 confirm-ring-pop" aria-hidden="true">
                    <span className="w-5.5 h-5.5 rounded-full bg-white flex items-center justify-center confirm-circle-pop">
                      <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5 text-emerald-600" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 13l4 4L19 7" className="confirm-check-draw" />
                      </svg>
                    </span>
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-extrabold text-zinc-950 dark:text-white leading-tight">
                      Booking Request Received! 🎉
                    </p>
                    <p className="text-[11px] text-zinc-700 dark:text-zinc-200 mt-0.5 font-semibold">
                      Booking Reference ID:{' '}
                      <span className="font-mono font-black tabular-nums text-emerald-700 dark:text-emerald-300">{lastConfirmedBooking.bookingId}</span>
                    </p>
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-300 mt-0.5 leading-snug">
                      {lastConfirmedBooking.vehicleModel} · {lastConfirmedBooking.service} ({lastConfirmedBooking.price}) at {lastConfirmedBooking.location}. Our dispatch team will call you within 10 minutes.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <a
                    href={lastConfirmedBooking.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <span>WhatsApp</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setIsConfirmationModalOpen(true)}
                    className="h-9 px-2.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLastConfirmedBooking(null);
                      setIsConfirmationModalOpen(false);
                    }}
                    className="h-9 px-2.5 rounded-lg bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-950 dark:text-white border border-zinc-200 dark:border-zinc-700 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Book Another
                  </button>
                </div>
              </div>
            ) : (
            <form ref={quickFormRef} className="space-y-2 relative z-10" onFocusCapture={() => { void prefetchPersistence(); }} onSubmit={handleBookService} noValidate>
              {/* Vehicle Type Switch + Quick Area Chips */}
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex p-0.5 bg-zinc-100 dark:bg-zinc-800/80 rounded-lg border border-zinc-200 dark:border-zinc-700 w-full sm:w-44">
                  <button
                    type="button"
                    onClick={() => {
                      setHeroVehicle('Bike');
                      if (bookingFormError) setBookingFormError(null);
                    }}
                    className={`flex-1 h-8 text-[11.5px] font-bold rounded-md transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                      heroVehicle === 'Bike'
                        ? 'bg-amber-400 text-zinc-950 font-extrabold shadow-xs'
                        : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    <span aria-hidden="true">🏍️</span> <span>Bike</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHeroVehicle('Scooter');
                      if (bookingFormError) setBookingFormError(null);
                    }}
                    className={`flex-1 h-8 text-[11.5px] font-bold rounded-md transition-all flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap ${
                      heroVehicle === 'Scooter'
                        ? 'bg-amber-400 text-zinc-950 font-extrabold shadow-xs'
                        : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    <span aria-hidden="true">🛵</span> <span>Scooter</span>
                  </button>
                </div>

                <div className="flex items-center gap-1 overflow-x-auto scrollbar-none max-w-full pb-0.5 sm:pb-0">
                  {POPULAR_BENGALURU_AREAS.slice(0, 4).map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => {
                        setLocationSearch(`${area}, Bengaluru`);
                        setActiveLocation(area);
                        if (bookingFormError) setBookingFormError(null);
                      }}
                      className={`px-2 py-0.5 rounded-md text-[10px] border transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                        locationSearch.toLowerCase().includes(area.toLowerCase())
                          ? 'bg-amber-400 text-zinc-950 border-amber-500/50 font-bold'
                          : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700 hover:border-amber-400 font-medium'
                      }`}
                    >
                      {area}
                    </button>
                  ))}
                </div>
              </div>

              {/* Row 1: Name & Phone */}
              <div className="grid grid-cols-2 gap-1.5">
                <div className="relative group min-w-0">
                  <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-amber-500 dark:group-focus-within:text-amber-400 transition-colors">
                    <User className="h-3.5 w-3.5" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    aria-label="Your Name"
                    required
                    autoCapitalize="words"
                    value={heroName}
                    onChange={(e) => {
                      setHeroName(e.target.value);
                      if (bookingFormError) setBookingFormError(null);
                    }}
                    placeholder="Your Name"
                    autoComplete="name"
                    className={`input-compact-sm w-full h-8.5 pl-7 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 focus:bg-white dark:focus:bg-zinc-800 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 text-[11.5px] font-medium placeholder:text-[11px] placeholder:text-zinc-500 dark:placeholder:text-zinc-400 transition-all ${
                      heroName.trim().length >= 2 ? 'pr-6 ring-emerald-500/45' : 'pr-2'
                    }`}
                  />
                  {heroName.trim().length >= 2 && (
                    <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                  )}
                </div>

                <div className="relative group min-w-0">
                  <div className="absolute inset-y-0 left-0 pl-1 flex items-center pointer-events-none">
                    <span className="flex items-center gap-0.5 text-[8.5px] sm:text-[9px] font-bold text-zinc-900 dark:text-zinc-200 pr-1 border-r border-zinc-200 dark:border-zinc-700">
                      <span className="text-[8.5px] sm:text-[9px]" role="img" aria-label="India">🇮🇳</span>
                      <span>+91</span>
                    </span>
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    aria-label="Enter 10-Digit Mobile Number"
                    required
                    inputMode="numeric"
                    autoComplete="tel"
                    pattern="[0-9]{10}"
                    maxLength={14}
                    value={heroPhone}
                    onChange={(e) => handlePhoneInputChange(e.target.value)}
                    placeholder="Enter 10-Digit Mobile Number"
                    className={`input-compact-sm w-full h-8.5 pl-[39px] sm:pl-[41px] py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 focus:bg-white dark:focus:bg-zinc-800 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 text-[11px] font-semibold tabular-nums placeholder:text-[7px] min-[390px]:placeholder:text-[7.5px] sm:placeholder:text-[9px] placeholder:tracking-tight placeholder:font-medium placeholder:text-zinc-500 dark:placeholder:text-zinc-400 transition-all ${
                      heroPhone.length > 0 ? 'pr-6' : 'pr-1.5'
                    } ${heroPhone.length === 10 ? 'ring-emerald-500/50' : ''}`}
                  />
                  {heroPhone.length === 10 && (
                    <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                  )}
                  {heroPhone.length > 0 && heroPhone.length < 10 && (
                    <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none">
                      <span className="text-[9.5px] font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                        {10 - heroPhone.length}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Select Brand & Select Model */}
              <div className="grid grid-cols-2 gap-1.5">
                <div className="relative group min-w-0">
                  <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400 group-focus-within:text-amber-500 dark:group-focus-within:text-amber-400 transition-colors">
                    <Tag className="h-3 w-3" />
                  </div>
                  <select
                    name="brand"
                    aria-label="Select Your Brand"
                    required
                    value={heroBrand}
                    onChange={(e) => {
                      setHeroBrand(e.target.value);
                      setHeroModel("");
                      if (bookingFormError) setBookingFormError(null);
                    }}
                    className={`select-compact-sm w-full h-8.5 pl-6 pr-5 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 outline-none focus:ring-2 focus:ring-amber-500 text-[11.5px] leading-tight font-medium appearance-none cursor-pointer truncate transition-all ${
                      heroBrand ? 'text-zinc-950 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    <option value="" disabled className="bg-white text-zinc-950 dark:bg-zinc-900 dark:text-white">Select Your Brand</option>
                    {orderedVehicleBrands.map(brand => (
                      <option key={brand} value={brand} className="text-zinc-950 bg-white dark:text-white dark:bg-zinc-900">{brand}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400">
                    <ChevronDown className="h-3.5 w-3.5" />
                  </div>
                </div>

                <div className="relative group min-w-0">
                  <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400 group-focus-within:text-amber-500 dark:group-focus-within:text-amber-400 transition-colors">
                    <Bike className="h-3 w-3" />
                  </div>
                  <select
                    name="model"
                    aria-label="Select Your Model"
                    required
                    value={heroModel}
                    onChange={(e) => {
                      setHeroModel(e.target.value);
                      if (bookingFormError) setBookingFormError(null);
                    }}
                    className={`select-compact-sm w-full h-8.5 pl-6 pr-5 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 outline-none focus:ring-2 focus:ring-amber-500 text-[11.5px] leading-tight font-medium appearance-none cursor-pointer disabled:opacity-50 truncate transition-all ${
                      heroModel ? 'text-zinc-950 dark:text-white' : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                    disabled={!heroBrand}
                  >
                    <option value="" disabled className="bg-white text-zinc-950 dark:bg-zinc-900 dark:text-white">Select Your Model</option>
                    {heroBrand && MODELS_BY_BRAND[heroBrand]?.map(model => (
                      <option key={model} value={model} className="text-zinc-950 bg-white dark:text-white dark:bg-zinc-900">{model}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400">
                    <ChevronDown className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>

              {/* Location Row */}
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-amber-500 dark:text-amber-400">
                  <MapPin className="h-3.5 w-3.5" />
                </div>
                <input
                  type="text"
                  name="location"
                  list="bengaluru-areas-list"
                  aria-label="Enter Your Location in Bengaluru"
                  required
                  placeholder="Location in Bengaluru"
                  className={`input-compact-sm w-full h-8.5 pl-7 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 focus:bg-white dark:focus:bg-zinc-800 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 text-[11.5px] font-semibold placeholder:text-[11px] placeholder:font-medium placeholder:text-zinc-500 dark:placeholder:text-zinc-400 transition-all ${
                    locationSearch ? 'pr-[76px]' : 'pr-[60px]'
                  }`}
                  value={locationSearch}
                  onChange={(e) => {
                    setLocationSearch(e.target.value);
                    if (bookingFormError) setBookingFormError(null);
                  }}
                />
                {locationSearch && (
                  <button
                    type="button"
                    aria-label="Clear location"
                    onClick={() => setLocationSearch('')}
                    className="absolute right-[56px] top-1/2 -translate-y-1/2 p-1 rounded text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 cursor-pointer transition-colors"
                    title="Clear location"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
                <button
                  type="button"
                  disabled={isDetectingLocation}
                  aria-label="Auto-fill current location using GPS"
                  onClick={() => {
                    if (bookingFormError) setBookingFormError(null);
                    handleGpsAutoDetect();
                  }}
                  className={`absolute right-1 top-1 bottom-1 px-2 rounded-md text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all border whitespace-nowrap ${
                    gpsDetected
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                      : 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border-amber-300/70 dark:border-amber-500/30'
                  } disabled:opacity-70`}
                  title="Detect my current Bengaluru location"
                >
                  {gpsDetected ? (
                    <>
                      <Check className="w-2.5 h-2.5" />
                      <span>Set</span>
                    </>
                  ) : (
                    <>
                      <Navigation className={`w-2.5 h-2.5 ${isDetectingLocation ? 'animate-spin' : ''}`} />
                      <span>{isDetectingLocation ? '...' : 'GPS'}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Service Selector + 1-Tap Arrival Slot */}
              <div className="space-y-1.5">
                <div className="relative group min-w-0">
                  <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-amber-500 dark:text-amber-400">
                    <Wrench className="h-3.5 w-3.5" />
                  </div>
                  <select
                    name="service"
                    aria-label="Select Service Package"
                    required
                    value={heroService}
                    onChange={(e) => setHeroService(e.target.value)}
                    className="select-compact-sm w-full h-8.5 pl-7 pr-6 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 text-[11.5px] font-medium appearance-none cursor-pointer truncate transition-all"
                  >
                    {QUICK_SERVICE_OPTIONS.map(opt => (
                      <option key={opt.id} value={opt.id} className="text-zinc-950 bg-white dark:text-white dark:bg-zinc-900">
                        {opt.id.includes("Engine Oil") ? "🛢️ " : opt.id.startsWith("General Service") ? "🛠️ " : opt.id.startsWith("Jump Start") ? "⚡ " : opt.id.includes("Puncture") ? "🛞 " : "🏍️ "}
                        {opt.name} ({opt.price})
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400">
                    <ChevronDown className="h-3 w-3" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div className="relative group min-w-0">
                    <div className="absolute inset-y-0 left-0 pl-1.5 flex items-center pointer-events-none text-amber-500 dark:text-amber-400">
                      <Calendar className="h-3 w-3 shrink-0" />
                    </div>
                    <input
                      type="date"
                      name="date"
                      aria-label="Preferred Service Date"
                      required
                      min={getTodayIST()}
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full h-8.5 pl-6 pr-1 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 text-[11px] font-semibold tabular-nums cursor-pointer transition-all"
                    />
                  </div>
                  <div className="relative group min-w-0">
                    <div className="absolute inset-y-0 left-0 pl-1.5 flex items-center pointer-events-none text-amber-500 dark:text-amber-400">
                      <Clock className="h-3 w-3 shrink-0" />
                    </div>
                    <input
                      type="time"
                      name="time"
                      aria-label="Preferred Service Time"
                      required
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full h-8.5 pl-6 pr-1 py-1 rounded-lg border-0 ring-1 ring-zinc-200 dark:ring-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 text-[11px] font-semibold tabular-nums cursor-pointer transition-all"
                    />
                  </div>
                </div>
              </div>

              {bookingFormError && (
                <div
                  role="alert"
                  className="px-2.5 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-[11px] font-semibold leading-snug"
                >
                  {bookingFormError}
                </div>
              )}

              {/* Compact Footer Bar: Checklist + Value Anchor + Outcome Submit CTA */}
              <div className="pt-1 border-t border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center justify-between sm:justify-start gap-2 text-[10.5px] text-zinc-500 dark:text-zinc-400 font-medium">
                  <button
                    type="button"
                    onClick={() => {
                      void openServiceDetails(heroService, 'General Service');
                    }}
                    className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-400 hover:text-amber-600 transition-colors cursor-pointer py-0.5 sm:py-0 whitespace-nowrap"
                  >
                    <ClipboardList className="w-3 h-3" />
                    <span>Checklist</span>
                  </button>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                    Free Visit · {selectedHeroServiceOption.price}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto relative group overflow-hidden bg-amber-400 hover:bg-amber-300 text-zinc-950 font-extrabold text-xs tracking-tight h-9.5 py-1.5 px-3.5 rounded-lg border border-amber-500/50 shadow-[0_4px_14px_rgba(245,158,11,0.3)] transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] disabled:opacity-80 whitespace-nowrap"
                >
                  {isSubmitting ? (
                    <div className="flex items-center justify-center gap-1">
                      <Check className="w-3.5 h-3.5 text-zinc-950 animate-bounce" />
                      <span>Confirming...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-zinc-950 shrink-0 group-hover:rotate-12 transition-transform duration-300" />
                      <span>Submit Booking Request</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300 shrink-0" />
                    </div>
                  )}
                </button>
              </div>
            </form>
            )}
          </div>
        </div>
      </section>

      {/* THANK YOU & WHATSAPP CLOSING SECTION */}
      <section className="py-10 sm:py-14 bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 relative overflow-hidden">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <div className="rounded-2xl sm:rounded-3xl bg-amber-50/70 dark:bg-zinc-900 border border-amber-200/80 dark:border-zinc-800 px-5 py-7 sm:px-10 sm:py-10 shadow-sm">
            <h2 className="text-xl sm:text-3xl font-black text-zinc-950 dark:text-white tracking-tight">
              Thank You for Choosing{' '}
              <span className="text-amber-600 dark:text-amber-400">YES BIKE SERVICE!</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto leading-relaxed">
              Your convenience is our priority. Get fast, reliable two-wheeler service from trusted mechanics right at your doorstep.
            </p>
            <p className="mt-3 text-xs sm:text-sm font-extrabold text-zinc-950 dark:text-amber-300 tracking-wide">
              Fast Booking. Expert Mechanics. Hassle-Free Doorstep Service.
            </p>

            <div className="mt-5 pt-5 border-t border-amber-200/70 dark:border-zinc-800 flex flex-col items-center gap-3.5">
              <p className="text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-300">
                Share your experience or booking details with us on WhatsApp.
              </p>
              <a
                href={
                  lastConfirmedBooking
                    ? lastConfirmedBooking.whatsappUrl
                    : 'https://wa.me/917090400617?text=Hi%20Yes%20Bike%20Service%2C%20I%20would%20like%20to%20share%20my%20booking%20details%20or%20experience.'
                }
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => fireLeadConversion()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md shadow-emerald-600/20 hover:shadow-lg transition-all active:scale-[0.98] whitespace-nowrap group"
              >
                <svg aria-hidden="true" className="w-4.5 h-4.5 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
                <span>WhatsApp Us</span>
                <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-zinc-950 text-zinc-300 pt-14 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-16 lg:pb-20 border-t border-zinc-800 relative overflow-hidden shadow-2xl">
        {/* Sleek luminous amber accent line at top */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-400 to-transparent opacity-85 pointer-events-none"></div>

        {/* Subtle background ambient glows */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-amber-400/[0.06] blur-[140px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-amber-500/[0.04] blur-[140px] rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          
          {/* Pre-Footer Fast-Assistance Banner */}
          <div className="mb-10 sm:mb-14 p-4 sm:p-8 rounded-2xl sm:rounded-3xl bg-zinc-900 border border-amber-400/30 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-5 sm:gap-6 backdrop-blur-sm">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
              <div className="w-14 h-14 rounded-2xl bg-amber-400 border border-amber-500/50 text-zinc-950 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/20">
                <Bike className="w-7 h-7 stroke-[2.2]" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 text-[11px] font-black uppercase tracking-wider mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Instant Doorstep Mechanic in Bangalore
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Stuck with bike breakdown or need scheduled service?
                </h3>
                <p className="text-sm text-zinc-300 font-medium mt-0.5">
                  Our certified mechanics reach your location within ~20 minutes with genuine tools & spares.
                </p>
              </div>
            </div>

            <div className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 shrink-0">
              <button
                onClick={() => {
                  const form = document.getElementById('booking-form') || document.getElementById('home');
                  if (form) form.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs sm:text-sm font-black border border-amber-500/50 transition-all shadow-[0_4px_14px_rgba(245,158,11,0.3)] transform hover:-translate-y-0.5 cursor-pointer group"
              >
                <Wrench className="w-4 h-4 text-zinc-950 shrink-0 group-hover:rotate-12 transition-transform duration-300" />
                <span>Book Your Service Today</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
              </button>
              <a
                href="tel:+917090400617"
                onClick={() => fireLeadConversion()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs sm:text-sm font-black transition-all border border-zinc-700 hover:border-amber-400/50 transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                <PhoneCall className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Call Now</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 mb-14">
            
            {/* Column 1: Brand & Bio (lg:col-span-5) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="flex items-center gap-3">
                <YesBikeLogo className="w-14 h-14 sm:w-16 sm:h-16" />
                <div>
                  <span className="text-2xl font-black tracking-tight text-white block leading-tight">
                    <span className="text-amber-400">Yes</span> Bike Service
                  </span>
                  <span className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-1.5 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                    Doorstep Two-Wheeler Care
                  </span>
                </div>
              </div>

              <p className="text-zinc-300 text-sm leading-relaxed max-w-sm font-normal">
                Bengaluru's trusted doorstep two-wheeler service network. Certified mechanics bring the garage to your home, office, or roadside with 100% genuine spares and transparent pricing.
              </p>

              {/* Direct Actions */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const form = document.getElementById('booking-form') || document.getElementById('home');
                    if (form) form.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 border border-amber-500/50 text-xs font-extrabold transition-all shadow-[0_4px_14px_rgba(245,158,11,0.3)] transform hover:-translate-y-0.5 cursor-pointer group"
                >
                  <Wrench className="w-3.5 h-3.5 text-zinc-950 shrink-0 group-hover:rotate-12 transition-transform duration-300" />
                  <span>Book Your Service Today</span>
                </button>
                <a
                  href="tel:+917090400617"
                  onClick={() => fireLeadConversion()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 hover:border-amber-400/50 text-xs font-extrabold transition-all shadow-sm transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Call Now</span>
                </a>
              </div>

              {/* Trust Badges */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-zinc-200 pt-1">
                <span className="inline-flex items-center gap-1.5 bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800 shadow-sm">
                  <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Verified Mechanics
                </span>
                <span className="inline-flex items-center gap-1.5 bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800 shadow-sm">
                  <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ~30 Min Arrival
                </span>
                <span className="inline-flex items-center gap-1.5 bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800 shadow-sm">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  Transparent Pricing
                </span>
              </div>

              {/* Payment Methods Accepted */}
              <div className="pt-2 border-t border-zinc-800">
                <p className="text-[11px] font-bold text-zinc-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-amber-400" />
                  100% Pay After Service • All Modes Accepted
                </p>
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-black text-zinc-200">
                  <span className="px-2 py-1 rounded bg-zinc-900 border border-zinc-800">UPI</span>
                  <span className="px-2 py-1 rounded bg-zinc-900 border border-zinc-800">Google Pay</span>
                  <span className="px-2 py-1 rounded bg-zinc-900 border border-zinc-800">PhonePe</span>
                  <span className="px-2 py-1 rounded bg-zinc-900 border border-zinc-800">Paytm</span>
                  <span className="px-2 py-1 rounded bg-zinc-900 border border-zinc-800">Cash on Service</span>
                </div>
              </div>
            </div>
            
            {/* Column 2: Quick Links (lg:col-span-3) */}
            <div className="lg:col-span-3">
              <div className="flex items-center gap-2 mb-5 pb-2 border-b border-zinc-800">
                <span className="w-2 h-2 rounded-full bg-amber-400 shadow-xs shadow-amber-400/50"></span>
                <h3 className="font-extrabold text-white uppercase tracking-wider text-xs">
                  Quick Links
                </h3>
              </div>
              <ul className="space-y-3 text-sm font-medium">
                {[
                  { label: 'Home', href: '#home' },
                  { label: 'Service Packages', href: '#pricing' },
                  { label: 'Jump Start Services', href: '#jump-start-services' },
                  { label: 'Bike Brands', href: '#brands' },
                  { label: 'How It Works', href: '#how-it-works' },
                  { label: 'Customer Reviews', href: '#reviews' },
                  { label: 'FAQ', href: '#faq' }
                ].map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      className="group inline-flex items-center gap-2 text-zinc-300 hover:text-amber-400 transition-all hover:translate-x-1"
                    >
                      <span className="text-amber-400 font-bold text-base leading-none">›</span>
                      <span>{item.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Contact & Dispatch (lg:col-span-4) */}
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2 mb-5 pb-2 border-b border-zinc-800">
                <span className="w-2 h-2 rounded-full bg-amber-400 shadow-xs shadow-amber-400/50"></span>
                <h3 className="font-extrabold text-white uppercase tracking-wider text-xs">
                  Contact &amp; Dispatch
                </h3>
              </div>
              <ul className="space-y-3.5 text-sm">
                <li className="flex items-start gap-3 text-zinc-300">
                  <div className="w-8 h-8 rounded-lg bg-amber-400/15 text-amber-400 flex items-center justify-center shrink-0 mt-0.5 border border-amber-400/25">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-white block text-sm">Bangalore, Karnataka, India</span>
                    <span className="text-xs text-zinc-400 font-medium">Serving 50+ Localities City-wide</span>
                  </div>
                </li>

                <li className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-400/15 text-amber-400 flex items-center justify-center shrink-0 border border-amber-400/25">
                    <Wrench className="w-4 h-4" />
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        const form = document.getElementById('booking-form') || document.getElementById('home');
                        if (form) form.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="font-black text-amber-400 hover:text-amber-300 transition-colors block text-sm cursor-pointer text-left group flex items-center gap-1.5"
                    >
                      <span>Book Your Service Today</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform shrink-0" />
                    </button>
                    <span className="text-[11px] font-semibold text-emerald-400">Instant doorstep mechanic dispatch</span>
                  </div>
                </li>

                <li className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-400/15 text-amber-400 flex items-center justify-center shrink-0 border border-amber-400/25">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <a
                      href="mailto:help@yesbikeservice.in"
                      className="font-bold text-white hover:text-amber-400 transition-colors block text-sm"
                    >
                      help@yesbikeservice.in
                    </a>
                    <span className="text-[11px] font-medium text-zinc-400">24/7 email response</span>
                  </div>
                </li>

                <li className="flex items-center gap-3 text-zinc-300">
                  <div className="w-8 h-8 rounded-lg bg-amber-400/15 text-amber-400 flex items-center justify-center shrink-0 border border-amber-400/25">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-white block text-sm">Everyday: 7:00 AM - 10:00 PM</span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                      <span className="text-[11px] font-bold text-emerald-400">Mechanics on duty now</span>
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Popular Bangalore Localities Covered Strip */}
          <div className="mb-12 pt-8 pb-4 border-t border-zinc-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-black uppercase tracking-wider text-white">
                  Popular Bangalore Localities Covered (Click to Select)
                </span>
              </div>
              <span className="text-xs text-zinc-400 font-medium">
                ~30 Minute Mechanic Dispatch to all 50+ areas
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                "Indiranagar", "Koramangala", "HSR Layout", "Whitefield",
                "Jayanagar", "Electronic City", "Marathahalli", "BTM Layout",
                "Bellandur", "Hebbal", "JP Nagar", "Malleshwaram",
                "Bannerghatta Road", "Sarjapur Road", "Yelahanka", "Rajajinagar",
                "Banashankari", "Vijayanagar", "KR Puram", "Madiwala",
                "Ulsoor", "Basavanagudi", "RT Nagar", "Kengeri"
              ].map((locality) => (
                <button
                  key={locality}
                  type="button"
                  onClick={() => {
                    setLocationSearch(`${locality}, Bengaluru`);
                    setActiveLocation(locality);
                    const form = document.getElementById('booking-form') || document.getElementById('home');
                    if (form) form.scrollIntoView({ behavior: 'smooth' });
                  }}
                  title={`Book doorstep bike service in ${locality}, Bengaluru`}
                  className="px-3 py-2 sm:py-1.5 min-h-[38px] sm:min-h-0 rounded-lg text-xs font-semibold bg-zinc-900 text-zinc-200 border border-zinc-800 hover:border-amber-400 hover:text-amber-300 hover:bg-zinc-800 transition-all hover:scale-105 shadow-xs cursor-pointer"
                >
                  📍 {locality}
                </button>
              ))}
            </div>
          </div>
          
          {/* Bottom Bar: Legal, Copyright & Back to Top */}
          <div className="pt-8 border-t border-zinc-800 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-zinc-400">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 sm:gap-3 text-center md:text-left">
              <span className="font-bold text-zinc-200">
                © {new Date().getFullYear()} YES BIKE SERVICE. All rights reserved.
              </span>
              <span className="hidden sm:inline text-zinc-700">•</span>
              <span className="text-zinc-400 font-medium">Bengaluru's Trusted Doorstep Two-Wheeler Care</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
              <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 font-semibold">
                <button
                  onClick={() => { setCurrentView('privacy'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="text-zinc-300 hover:text-amber-400 underline-offset-4 hover:underline transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
                <span className="text-zinc-700">|</span>
                <button
                  onClick={() => { setCurrentView('terms'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="text-zinc-300 hover:text-amber-400 underline-offset-4 hover:underline transition-colors cursor-pointer"
                >
                  Terms of Service
                </button>
                <span className="text-zinc-700">|</span>
                <button
                  onClick={() => {
                    setCurrentView('admin');
                    window.location.hash = '#admin';
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-amber-400 hover:text-amber-300 font-bold underline-offset-4 hover:underline transition-colors cursor-pointer inline-flex items-center gap-1"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Admin Portal</span>
                </button>
              </div>

              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-amber-400 hover:text-zinc-950 text-zinc-200 font-bold transition-all shadow-sm border border-zinc-800 cursor-pointer"
                aria-label="Back to top"
              >
                <span>Top</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* QUICK CONTACT BOTTOM BAR (MOBILE) */}
      {/* PACKAGE BOOKING MODAL */}
      {isPackageModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Book Service Package"
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-zinc-950/70 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div className="bg-white dark:bg-zinc-900 w-full max-w-[480px] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200 border border-zinc-200 dark:border-zinc-800 flex flex-col max-h-[92dvh] sm:max-h-[90vh] relative">
            {/* Top Completion Momentum Bar */}
            <div className="h-[3px] w-full bg-zinc-100 dark:bg-zinc-800 shrink-0" aria-hidden="true">
              <div
                className={`h-full transition-all duration-300 ${
                  modalCompletionPercent === 100 ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
                style={{ width: `${modalCompletionPercent}%` }}
              />
            </div>
            <div className="sm:hidden w-12 h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full mx-auto mt-2.5 mb-0.5 shrink-0" />
            {selectedPackage?.name.includes('Royal Enfield') ? (
              <div className="p-3.5 sm:p-4.5 bg-amber-50/70 dark:bg-zinc-950/60 border-b border-amber-200/70 dark:border-zinc-800">
                {/* Top Row: Icon, Badges, Title & Close Button */}
                <div className="flex items-start justify-between gap-2.5 mb-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-300/70 dark:border-amber-500/30 shadow-xs">
                      <Bike className="w-5 h-5 text-amber-700 dark:text-amber-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-500/30">
                          {selectedPackage.name.includes('650 cc') ? '648cc Parallel-Twin' : '350cc–500cc Singles'}
                        </span>
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 tabular-nums">
                          {selectedPackage.name.includes('650 cc') ? 'Save ₹1,000 (20% OFF)' : 'Save ₹600 (20% OFF)'}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-black tracking-tight text-zinc-950 dark:text-white mt-1 leading-snug">
                        {selectedPackage.name.includes('650 cc')
                          ? 'Royal Enfield 650 cc General Service with Engine Oil Twin (₹3,999)'
                          : 'Royal Enfield 350cc–500cc General Service with Engine Oil (₹2,399/-)'}
                      </h3>
                    </div>
                  </div>
                  <button 
                    type="button"
                    onClick={() => {
                      setModalFormError(null);
                      setIsPackageModalOpen(false);
                    }} 
                    className="text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white transition-colors bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-2 rounded-full cursor-pointer shrink-0 min-w-[38px] min-h-[38px] flex items-center justify-center"
                    aria-label="Close modal"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Price Display & Service Details Action */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-white/95 dark:bg-zinc-900 p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl sm:text-3xl font-black text-zinc-950 dark:text-white tracking-tight tabular-nums">
                      {selectedPackage.name.includes('650 cc') ? '₹3,999' : '₹2,399/-'}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-zinc-500 dark:text-zinc-400 line-through tabular-nums">
                      {selectedPackage.name.includes('650 cc') ? '₹4,999' : '₹2,999'}
                    </span>
                    <span className="text-[10px] sm:text-[11px] font-extrabold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/15 px-2 py-0.5 rounded-md border border-amber-300/70 dark:border-amber-500/30">
                      🛢️ 16-Point Service + Oil &amp; Filter
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const key = selectedPackage.name.includes('650 cc')
                        ? 'Royal Enfield 650 cc General Service with Engine Oil Twin'
                        : 'Royal Enfield 350cc–500cc General Service with Engine Oil';
                      void openServiceDetails(key, selectedPackage.name, 'General Service');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-400 hover:text-zinc-950 dark:bg-amber-500/15 dark:hover:bg-amber-400 dark:hover:text-zinc-950 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-500/30 transition-all cursor-pointer shrink-0 group shadow-2xs min-h-[36px]"
                    title="View 16-Point Service Details Checklist"
                  >
                    <ClipboardList className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 group-hover:text-zinc-950 group-hover:scale-110 transition-transform" />
                    <span>Service Details</span>
                    <ArrowRight className="w-3 h-3 opacity-60 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>

                {/* Specialist Reassurance Banner */}
                <div className="mt-2.5 p-2 rounded-xl bg-white/80 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true"></span>
                    <span className="text-zinc-950 dark:text-zinc-100 font-extrabold text-[11px] sm:text-xs leading-tight">
                      Doorstep Royal Enfield Specialist · Genuine Oil &amp; OEM Filter Included
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 shrink-0 bg-amber-50 dark:bg-amber-500/15 px-2 py-0.5 rounded-md border border-amber-300/70 dark:border-amber-500/30">
                    Zero Advance
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex justify-between items-center p-3.5 sm:p-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50">
                <div className="flex items-center gap-2.5 w-full pr-2 min-w-0">
                  <YesBikeLogo className="w-9 h-9 sm:w-10 sm:h-10 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base sm:text-lg font-black tracking-tight text-zinc-950 dark:text-white mb-0.5">Book Service Package</h3>
                    <div className="flex flex-wrap items-center justify-between gap-1.5 mt-1">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-amber-50 dark:bg-amber-500/15 rounded-md border border-amber-300/70 dark:border-amber-500/30 text-xs max-w-full">
                        <span className="font-extrabold text-zinc-950 dark:text-white truncate">
                          {selectedModalServiceOption.name.includes("Jump Start") ? "⚡ Jump Start Service" : selectedModalServiceOption.name}
                        </span>
                        {selectedModalServiceOption.name.includes("Jump Start") ? (
                          <span className="flex items-center gap-1 shrink-0 tabular-nums">
                            <span className="line-through text-zinc-500 dark:text-zinc-400 font-semibold text-[10px]">₹600</span>
                            <span className="font-black text-amber-700 dark:text-amber-400">{selectedModalServiceOption.price}</span>
                          </span>
                        ) : (
                          <span className="font-black text-amber-700 dark:text-amber-400 shrink-0 tabular-nums">{selectedModalServiceOption.price}</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          void openServiceDetails(selectedModalServiceOption.name, 'General Service');
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 dark:text-amber-400 hover:text-amber-600 dark:hover:text-amber-300 transition-colors cursor-pointer py-1 group shrink-0"
                        title="View Service Details"
                      >
                        <ClipboardList className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform" />
                        <span>Service Details</span>
                      </button>
                    </div>
                  </div>
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    setModalFormError(null);
                    setIsPackageModalOpen(false);
                  }} 
                  className="text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white transition-colors self-start bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 p-2 rounded-full cursor-pointer shrink-0 min-w-[38px] min-h-[38px] flex items-center justify-center"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            
            <form onSubmit={(e) => { 
              e.preventDefault(); 
              const formData = new FormData(e.currentTarget);
              const fullName = (formData.get('fullName') as string)?.trim() || '';
              const cleanPhone = normalizeIndianPhoneDigits((formData.get('phone') as string) || '');
              const location = (formData.get('location') as string)?.trim() || '';
              const vehicleType = modalVehicle;
              const date = (formData.get('date') as string)?.trim() || getTodayIST();
              const time = (formData.get('time') as string)?.trim() || getCurrentTimeHHMM();
              const brand = (formData.get('brand') as string) || modalBrand || '';
              const model = (formData.get('model') as string)?.trim() || MODELS_BY_BRAND[brand]?.[0] || '';

              if (fullName.length < 2) {
                setModalFormError('Please enter your name.');
                (e.currentTarget.querySelector('input[name="fullName"]') as HTMLInputElement | null)?.focus();
                return;
              }
              if (cleanPhone.length !== 10) {
                setModalFormError('Please enter a valid 10-digit mobile number.');
                (e.currentTarget.querySelector('input[name="phone"]') as HTMLInputElement | null)?.focus();
                return;
              }
              if (!brand) {
                setModalFormError('Please select your two-wheeler brand.');
                (e.currentTarget.querySelector('select[name="brand"]') as HTMLSelectElement | null)?.focus();
                return;
              }
              if (!location || location.length < 2) {
                setModalFormError('Please enter your Bengaluru location.');
                (e.currentTarget.querySelector('input[name="location"]') as HTMLInputElement | null)?.focus();
                return;
              }
              setModalFormError(null);
              
              const pkgName = selectedModalServiceOption.name;
              const pkgPrice = selectedModalServiceOption.price;
              const bookingId = `ID-${Math.floor(10000 + Math.random() * 90000)}`;
              const formattedTime = formatTime12Hour(time);
              const formattedPhone = `+91 ${cleanPhone}`;

              const vehicleModel = `${vehicleType} - ${brand} ${model}`.trim();
              const serviceName = `${pkgName} (${pkgPrice})`;

              const message = generateBookingConfirmationMessage({
                bookingId,
                customerName: fullName,
                phone: formattedPhone,
                location,
                vehicleModel,
                serviceName,
                bookingDate: date,
                serviceTime: formattedTime,
              });
              
              // Queue background email & persist booking BEFORE switching to WhatsApp so mobile browsers never drop it
              dispatchBookingAutomatically(
                message,
                {
                  bookingId,
                  fullName,
                  phone: formattedPhone,
                  vehicle: vehicleType,
                  brand,
                  model,
                  location,
                  service: serviceName,
                  date,
                  time: formattedTime,
                }
              );

              const whatsappUrl = `https://wa.me/917090400617?text=${encodeURIComponent(message)}`;
              try {
                window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
              } catch {}

              setLastConfirmedBooking({
                bookingId,
                fullName,
                phone: formattedPhone,
                vehicleModel,
                location,
                service: pkgName,
                price: pkgPrice,
                date,
                time: formattedTime,
                whatsappUrl,
              });
              setIsConfirmationModalOpen(true);
              setHeroSuccess(true);
              setIsPackageModalOpen(false);
            }} onFocusCapture={() => { void prefetchPersistence(); }} noValidate className="p-3 sm:p-3.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-3.5 space-y-2 overflow-y-auto">
              
              {/* Vehicle Type Switch */}
              <div className="flex bg-zinc-100 dark:bg-zinc-950 p-0.5 rounded-lg border border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => {
                    setModalVehicle('Bike');
                    if (modalFormError) setModalFormError(null);
                  }}
                  className={`flex-1 h-7.5 py-1 flex items-center justify-center gap-1.5 text-[11px] font-bold rounded-md transition-all cursor-pointer whitespace-nowrap ${
                    modalVehicle === 'Bike'
                      ? 'bg-amber-400 text-zinc-950 font-extrabold shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  <span aria-hidden="true">🏍️</span> <span>Bike</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModalVehicle('Scooter');
                    if (modalFormError) setModalFormError(null);
                  }}
                  className={`flex-1 h-7.5 py-1 flex items-center justify-center gap-1.5 text-[11px] font-bold rounded-md transition-all cursor-pointer whitespace-nowrap ${
                    modalVehicle === 'Scooter'
                      ? 'bg-amber-400 text-zinc-950 font-extrabold shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  <span aria-hidden="true">🛵</span> <span>Scooter</span>
                </button>
              </div>

              <div className="space-y-1.5">
                {/* Brand & Model */}
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="relative group min-w-0">
                    <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400 group-focus-within:text-amber-500 dark:group-focus-within:text-amber-400 transition-colors">
                      <Tag className="h-3 w-3" />
                    </div>
                    <select 
                      name="brand" 
                      aria-label="Select Your Brand"
                      required 
                      value={modalBrand} 
                      onChange={(e) => {
                        setModalBrand(e.target.value);
                        setModalModel("");
                        if (modalFormError) setModalFormError(null);
                      }} 
                      className="select-compact-sm w-full h-8 sm:h-7.5 pl-6 pr-5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all text-[11px] leading-tight font-medium appearance-none cursor-pointer truncate"
                    >
                      <option value="" disabled>Select Your Brand</option>
                      {orderedModalVehicleBrands.map(brand => (
                        <option key={brand} value={brand}>{brand}</option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400">
                      <ChevronDown className="h-3 w-3" />
                    </div>
                  </div>

                  <div className="relative group min-w-0">
                    <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400 group-focus-within:text-amber-500 dark:group-focus-within:text-amber-400 transition-colors">
                      <Bike className="h-3 w-3" />
                    </div>
                    <select 
                      name="model" 
                      aria-label="Select Your Model"
                      required 
                      value={modalModel} 
                      onChange={(e) => {
                        setModalModel(e.target.value);
                        if (modalFormError) setModalFormError(null);
                      }} 
                      className="select-compact-sm w-full h-8 sm:h-7.5 pl-6 pr-5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all text-[11px] leading-tight font-medium appearance-none cursor-pointer disabled:opacity-50 truncate" 
                      disabled={!modalBrand}
                    >
                      <option value="" disabled>Select Your Model</option>
                      {modalBrand && MODELS_BY_BRAND[modalBrand]?.map(model => (
                        <option key={model} value={model}>{model}</option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400">
                      <ChevronDown className="h-3 w-3" />
                    </div>
                  </div>
                </div>

                {/* Customer Name & Phone */}
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="relative group min-w-0">
                    <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400 group-focus-within:text-amber-500 dark:group-focus-within:text-amber-400 transition-colors">
                      <User className="h-3.5 w-3.5" />
                    </div>
                    <input
                      type="text"
                      name="fullName"
                      aria-label="Your Name"
                      required
                      autoCapitalize="words"
                      autoComplete="name"
                      value={heroName}
                      onChange={(e) => {
                        setHeroName(e.target.value);
                        if (modalFormError) setModalFormError(null);
                      }}
                      placeholder="Your Name"
                      className={`input-compact-sm w-full h-8.5 sm:h-8 pl-7 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 focus:bg-white dark:focus:bg-zinc-800 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all text-[11.5px] font-semibold placeholder:text-[11px] placeholder:text-zinc-500 dark:placeholder:text-zinc-400 ${
                        heroName.trim().length >= 2 ? 'pr-6 border-emerald-500/40' : 'pr-2'
                      }`}
                    />
                    {heroName.trim().length >= 2 && (
                      <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      </div>
                    )}
                  </div>
                  <div className="relative group min-w-0">
                    <div className="absolute inset-y-0 left-0 pl-1 flex items-center pointer-events-none">
                      <span className="flex items-center gap-0.5 text-[8.5px] sm:text-[9px] font-bold text-zinc-900 dark:text-zinc-200 pr-1 border-r border-zinc-200 dark:border-zinc-700">
                        <span className="text-[8.5px] sm:text-[9px]" role="img" aria-label="India">🇮🇳</span>
                        <span>+91</span>
                      </span>
                    </div>
                    <input
                      type="tel"
                      name="phone"
                      aria-label="Enter 10-Digit Mobile Number"
                      required
                      inputMode="numeric"
                      autoComplete="tel"
                      pattern="[0-9]{10}"
                      maxLength={14}
                      value={heroPhone}
                      onChange={(e) => handlePhoneInputChange(e.target.value)}
                      placeholder="Enter 10-Digit Mobile Number"
                      className={`input-compact-sm w-full h-8.5 sm:h-8 pl-[39px] sm:pl-[41px] py-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white dark:focus:bg-zinc-800 transition-all text-[11px] font-semibold tabular-nums placeholder:text-[7px] min-[390px]:placeholder:text-[7.5px] sm:placeholder:text-[9px] placeholder:tracking-tight placeholder:font-medium placeholder:text-zinc-500 dark:placeholder:text-zinc-400 ${
                        heroPhone.length > 0 ? 'pr-6' : 'pr-1.5'
                      } ${heroPhone.length === 10 ? 'border-emerald-500/50' : ''}`}
                    />
                    {heroPhone.length === 10 && (
                      <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                      </div>
                    )}
                    {heroPhone.length > 0 && heroPhone.length < 10 && (
                      <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none">
                        <span className="text-[9px] font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                          {10 - heroPhone.length}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Location / Address + Popular Bengaluru Area Quick-Picks */}
                <div className="space-y-1">
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-amber-500 dark:text-amber-400 transition-colors">
                      <MapPin className="h-3.5 w-3.5" />
                    </div>
                    <input 
                      type="text" 
                      name="location" 
                      list="bengaluru-areas-list"
                      aria-label="Enter Your Location in Bengaluru"
                      required 
                      value={locationSearch}
                      onChange={(e) => {
                        setLocationSearch(e.target.value);
                        if (modalFormError) setModalFormError(null);
                      }}
                      placeholder="Location in Bengaluru"
                      className={`input-compact-sm w-full h-8.5 sm:h-8 pl-7 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 focus:bg-white dark:focus:bg-zinc-800 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all text-[11.5px] font-semibold placeholder:text-[11px] placeholder:font-medium placeholder:text-zinc-500 dark:placeholder:text-zinc-400 ${
                        locationSearch ? 'pr-[76px]' : 'pr-[60px]'
                      }`}
                    />
                    {locationSearch && (
                      <button
                        type="button"
                        aria-label="Clear location"
                        onClick={() => setLocationSearch('')}
                        className="absolute right-[54px] top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 cursor-pointer transition-colors"
                        title="Clear location"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isDetectingLocation}
                      aria-label="Auto-fill current location using GPS"
                      onClick={() => {
                        if (modalFormError) setModalFormError(null);
                        handleGpsAutoDetect();
                      }}
                      className={`absolute right-1 top-1 bottom-1 px-2 rounded text-[9.5px] font-bold flex items-center gap-0.5 cursor-pointer transition-all border ${
                        gpsDetected
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                          : 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border-amber-300/70 dark:border-amber-500/30'
                      } disabled:opacity-70`}
                      title="Detect my current Bengaluru location"
                    >
                      {gpsDetected ? (
                        <>
                          <Check className="w-2.5 h-2.5" />
                          <span>Set</span>
                        </>
                      ) : (
                        <>
                          <Navigation className={`w-2.5 h-2.5 ${isDetectingLocation ? 'animate-spin' : ''}`} />
                          <span>{isDetectingLocation ? '...' : 'GPS'}</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
                    {POPULAR_BENGALURU_AREAS.slice(0, 5).map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => {
                          setLocationSearch(`${area}, Bengaluru`);
                          setActiveLocation(area);
                          if (modalFormError) setModalFormError(null);
                        }}
                        className={`px-2 py-0.5 rounded-md text-[10px] border transition-all shrink-0 cursor-pointer whitespace-nowrap ${
                          locationSearch.toLowerCase().includes(area.toLowerCase())
                            ? 'bg-amber-400 text-zinc-950 border-amber-500/50 font-bold shadow-2xs'
                            : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border-zinc-200 dark:border-zinc-700 hover:border-amber-400 font-medium'
                        }`}
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Controlled Service Dropdown */}
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-amber-500 dark:text-amber-400 transition-colors">
                    <Wrench className="h-3 w-3" />
                  </div>
                  <select
                    name="service"
                    aria-label="Select Service Package"
                    required
                    value={modalService}
                    onChange={(e) => setModalService(e.target.value)}
                    className="select-compact-sm w-full h-8.5 sm:h-8 pl-7 pr-5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all text-[11.5px] font-semibold appearance-none cursor-pointer truncate"
                  >
                    {QUICK_SERVICE_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>{opt.name} - {opt.price}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-1.5 flex items-center pointer-events-none text-zinc-500 dark:text-zinc-400">
                    <ChevronDown className="h-3 w-3" />
                  </div>
                </div>
                
                {/* Calendar & Time Inputs */}
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="relative group min-w-0">
                    <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-amber-500 dark:text-amber-400 group-focus-within:text-amber-600 transition-colors">
                      <Calendar className="h-3 w-3 shrink-0" />
                    </div>
                    <input
                      type="date"
                      name="date"
                      aria-label="Preferred Service Date"
                      required
                      min={getTodayIST()}
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full h-8.5 sm:h-8 pl-6.5 pr-1 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all text-[11px] font-semibold tabular-nums cursor-pointer"
                      title="Calendar (Select Service Date)"
                    />
                  </div>

                  <div className="relative group min-w-0">
                    <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-amber-500 dark:text-amber-400 group-focus-within:text-amber-600 transition-colors">
                      <Clock className="h-3 w-3 shrink-0" />
                    </div>
                    <input
                      type="time"
                      name="time"
                      aria-label="Preferred Service Time"
                      required
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full h-8.5 sm:h-8 pl-6.5 pr-1 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 text-zinc-950 dark:text-white outline-none focus:ring-2 focus:ring-amber-500 transition-all text-[11px] font-semibold tabular-nums cursor-pointer"
                      title="Time (Select Service Time)"
                    />
                  </div>
                </div>
              </div>
              
              {modalFormError && (
                <div
                  role="alert"
                  className="px-2.5 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-[11px] font-semibold leading-snug"
                >
                  {modalFormError}
                </div>
              )}

              {/* Value & Risk-Reversal Anchor */}
              <div className="pt-1.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2 text-[10.5px]">
                <div className="truncate">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">Doorstep Visit: FREE</span>
                  <span className="text-zinc-500 dark:text-zinc-400"> · Pay after service</span>
                </div>
                <span className="font-extrabold text-zinc-950 dark:text-white tabular-nums shrink-0">
                  Total: {selectedModalServiceOption.price}
                </span>
              </div>

              <button
                type="submit"
                className="w-full relative group overflow-hidden bg-amber-400 hover:bg-amber-300 text-zinc-950 font-extrabold text-xs tracking-tight h-9.5 py-1.5 px-3 rounded-lg border border-amber-500/50 shadow-[0_4px_14px_rgba(245,158,11,0.3)] transition-all flex items-center justify-between gap-2 cursor-pointer mt-0.5 active:scale-[0.98] whitespace-nowrap"
              >
                <div className="relative z-10 flex items-center gap-1.5 min-w-0">
                  <Bike className="w-3.5 h-3.5 text-zinc-950 shrink-0 group-hover:rotate-12 transition-transform duration-300" />
                  <span className="truncate">Submit Booking Request</span>
                </div>
                <div className="relative z-10 flex items-center gap-1 bg-zinc-950 text-amber-400 font-black text-[11px] px-2 py-0.5 rounded-md shrink-0 shadow-inner tabular-nums">
                  <span>{selectedModalServiceOption.price}</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform shrink-0" />
                </div>
              </button>
              <p className="text-[10px] text-center text-zinc-500 dark:text-zinc-400 font-medium mt-0.5">
                4.8★ Rated · 30-Day Warranty · Cancel Anytime
              </p>
            </form>
          </div>
        </div>
      )}
      
      {/* TECHNICAL DETAILS MODAL */}
      {(showTechDetails || isTechnicalDetailsOpen) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={technicalDetailsContent.title || "Service Details & Specifications"}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-zinc-950/65 backdrop-blur-sm animate-in fade-in"
            onClick={() => {
              setShowTechDetails(false);
              setIsTechnicalDetailsOpen(false);
            }}
          />
          
          {/* Modal Content */}
          <div className="relative bg-white dark:bg-zinc-900 w-full max-w-2xl rounded-t-3xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200 overflow-hidden flex flex-col max-h-[90dvh] sm:max-h-[85vh]">
            <div className="sm:hidden w-12 h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full mx-auto mt-2.5 mb-0.5 shrink-0" />
            <div className="p-4 sm:p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center gap-2 bg-zinc-50 dark:bg-zinc-950/50">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="p-2 sm:p-2.5 bg-amber-50 dark:bg-amber-500/15 border border-amber-300/70 dark:border-amber-500/30 rounded-xl text-amber-700 dark:text-amber-400 shrink-0">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-xl font-black text-zinc-950 dark:text-white leading-tight">
                    {technicalDetailsContent.title || "Service Details & Specifications"}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Doorstep checklist, technical specifications & warranty terms
                  </p>
                </div>
              </div>
              <button 
                type="button"
                aria-label="Close service details modal"
                onClick={() => {
                  setShowTechDetails(false);
                  setIsTechnicalDetailsOpen(false);
                }}
                className="p-2 text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer min-w-[38px] min-h-[38px] flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-4 sm:p-6 overflow-y-auto space-y-5 sm:space-y-6">
              {/* If package specific steps exist */}
              {technicalDetailsContent.steps && technicalDetailsContent.steps.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-black tracking-wider text-zinc-950 dark:text-white uppercase flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-amber-500 dark:text-amber-400" /> Included Service Checklist
                    </h4>
                    <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                      {technicalDetailsContent.steps.length} Inspection Points
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {technicalDetailsContent.steps.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span className="text-zinc-950 dark:text-zinc-200 font-semibold">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Genuine Spares */}
              <div>
                <h4 className="text-xs font-black tracking-wider text-zinc-950 dark:text-white uppercase mb-3 flex items-center gap-2">
                  <Cog className="w-4 h-4 text-amber-500 dark:text-amber-400" /> 100% Genuine Parts & Consumables
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                  <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50">
                    <p className="font-bold text-zinc-950 dark:text-white text-xs mb-0.5">Engine Oil Standards</p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Motul / Castrol (API SN, JASO MA2)</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50">
                    <p className="font-bold text-zinc-950 dark:text-white text-xs mb-0.5">Brake Pads & Liners</p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">OEM / Brembo / ByBre certified</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50">
                    <p className="font-bold text-zinc-950 dark:text-white text-xs mb-0.5">Spark Plugs</p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">NGK / Bosch Iridium & Copper</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50">
                    <p className="font-bold text-zinc-950 dark:text-white text-xs mb-0.5">Filters & Cables</p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">OEM High-Flow filtration specs</p>
                  </div>
                </div>
              </div>
              
              {/* Mechanic Certification & Warranty */}
              <div>
                <h4 className="text-xs font-black tracking-wider text-zinc-950 dark:text-white uppercase mb-3 flex items-center gap-2">
                  <User className="w-4 h-4 text-amber-500 dark:text-amber-400" /> Mechanic Certification & 1-Month Warranty
                </h4>
                <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/60 dark:bg-emerald-900/10">
                  <ul className="space-y-2.5">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-xs text-emerald-950 dark:text-emerald-100 font-medium">
                        <strong>1 Month / 1000 KM Warranty</strong> on all tuning, adjustments & workmanship.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-xs text-emerald-950 dark:text-emerald-100 font-medium">
                        Certified technicians with minimum 5+ years multi-brand workshop experience.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-xs text-emerald-950 dark:text-emerald-100 font-medium">
                        Background verified, police-cleared, equipped with specialized toolkit and digital torque wrenches.
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="p-3.5 sm:p-5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:pb-5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
              <button 
                onClick={() => {
                  setShowTechDetails(false);
                  setIsTechnicalDetailsOpen(false);
                  setSelectedPackage({ name: 'Basic General Service', price: '₹699' });
                  setIsPackageModalOpen(true);
                }}
                className="w-full sm:w-auto sm:flex-1 min-h-[44px] py-2.5 px-4 bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs uppercase tracking-wider rounded-xl border border-amber-500/50 transition-all flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(245,158,11,0.3)] cursor-pointer"
              >
                <span>🚀 Book Basic General Service (₹699)</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
              <button 
                onClick={() => {
                  setShowTechDetails(false);
                  setIsTechnicalDetailsOpen(false);
                }}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 font-bold text-xs rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* MOBILE RESPONSIVE TIME PICKER MODAL */}
      {isTimePickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Select Service Time"
          className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-zinc-950/75 backdrop-blur-sm animate-in fade-in duration-200"
        >
          {/* Backdrop dismiss */}
          <div 
            className="absolute inset-0"
            onClick={handlePickerCancel}
          />
          
          <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[88vh] z-10 animate-in slide-in-from-bottom-6 sm:zoom-in-95 duration-200">
            {/* Mobile Drag Indicator */}
            <div className="sm:hidden w-12 h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-full mx-auto mt-2.5 mb-1 shrink-0"></div>

            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between bg-zinc-50 dark:bg-zinc-950/50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-300/70 dark:border-amber-500/30 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-zinc-950 dark:text-white">
                    Select Service Time
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium">
                    Bangalore doorstep mechanic arrival slot
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handlePickerCancel}
                className="w-8 h-8 rounded-full bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
              
              {/* Fast-Track Instant Simple Same Time Banner */}
              <button
                type="button"
                onClick={() => {
                  applySameTime(timePickerTarget);
                  setIsTimePickerOpen(false);
                }}
                className="w-full p-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs sm:text-sm flex items-center justify-between shadow-[0_4px_14px_rgba(245,158,11,0.3)] transition-all active:scale-[0.98] cursor-pointer group text-left border border-amber-500/50"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-zinc-950/10 flex items-center justify-center shrink-0">
                    <Zap className="w-4 h-4 text-zinc-950 fill-zinc-950" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-black text-xs sm:text-sm text-zinc-950">
                      <span>⚡ Simple Same Time (Right Now)</span>
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-zinc-950 opacity-50"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-zinc-950"></span>
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-zinc-800">
                      Today at {liveClockTime} • Mechanic arrives in ~30 mins
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-zinc-950 text-amber-400 px-2.5 py-1.5 rounded-xl text-xs font-black shrink-0 transition-colors">
                  <span>1-Tap</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>

              {/* Feedback banner when Same Time is tapped */}
              {pickerNotice && (
                <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300/70 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold text-center flex items-center justify-center gap-1.5 animate-in fade-in duration-150">
                  <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{pickerNotice}</span>
                </div>
              )}

              {/* Big Digital Clock Display & AM/PM Toggle */}
              <div className="flex items-center justify-center gap-3 p-3.5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200 dark:border-zinc-800 shadow-inner">
                <div className="flex items-center gap-1.5">
                  <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm text-center">
                    <span className="text-2xl sm:text-3xl font-black font-mono text-zinc-950 dark:text-white tracking-tight">
                      {String(pickerHour).padStart(2, '0')}
                    </span>
                    <span className="block text-[9px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest">Hour</span>
                  </div>
                  
                  <span className="text-2xl font-black text-amber-500 dark:text-amber-400 animate-pulse">:</span>

                  <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm text-center">
                    <span className="text-2xl sm:text-3xl font-black font-mono text-zinc-950 dark:text-white tracking-tight">
                      {pickerMinute}
                    </span>
                    <span className="block text-[9px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-widest">Min</span>
                  </div>
                </div>

                {/* AM / PM Toggle */}
                <div className="flex flex-col gap-1 bg-white dark:bg-zinc-900 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
                  <button
                    type="button"
                    onClick={() => setPickerPeriod('AM')}
                    className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                      pickerPeriod === 'AM'
                        ? 'bg-amber-400 text-zinc-950 shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    AM
                  </button>
                  <button
                    type="button"
                    onClick={() => setPickerPeriod('PM')}
                    className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                      pickerPeriod === 'PM'
                        ? 'bg-amber-400 text-zinc-950 shadow-sm'
                        : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                    }`}
                  >
                    PM
                  </button>
                </div>
              </div>

              {/* Quick Presets */}
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 block mb-2">
                  Quick Shortcuts
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      applySameTime(timePickerTarget);
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-500/30 transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 shadow-2xs"
                  >
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    <span>⚡ Simple Same Time ({liveClockTime})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetOffset(30)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-50 dark:bg-zinc-800 hover:bg-amber-50 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition-all cursor-pointer"
                  >
                    +30 Mins
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetOffset(60)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-50 dark:bg-zinc-800 hover:bg-amber-50 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition-all cursor-pointer"
                  >
                    +1 Hour
                  </button>
                  <button
                    type="button"
                    onClick={() => { setPickerHour(10); setPickerMinute('00'); setPickerPeriod('AM'); }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-50 dark:bg-zinc-800 hover:bg-amber-50 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition-all cursor-pointer"
                  >
                    10:00 AM
                  </button>
                  <button
                    type="button"
                    onClick={() => { setPickerHour(2); setPickerMinute('00'); setPickerPeriod('PM'); }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-50 dark:bg-zinc-800 hover:bg-amber-50 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition-all cursor-pointer"
                  >
                    02:00 PM
                  </button>
                  <button
                    type="button"
                    onClick={() => { setPickerHour(5); setPickerMinute('00'); setPickerPeriod('PM'); }}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-50 dark:bg-zinc-800 hover:bg-amber-50 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 transition-all cursor-pointer"
                  >
                    05:00 PM
                  </button>
                </div>
              </div>

              {/* Hour Selection (1 to 12) */}
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 block mb-1.5">
                  Select Hour
                </span>
                <div className="grid grid-cols-6 gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((h) => {
                    const isSelected = pickerHour === h;
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setPickerHour(h)}
                        className={`h-10 rounded-xl font-bold font-mono text-sm transition-all cursor-pointer flex items-center justify-center ${
                          isSelected
                            ? 'bg-amber-400 text-zinc-950 font-black shadow-md ring-2 ring-amber-400/50'
                            : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-200 hover:bg-amber-50 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700'
                        }`}
                      >
                        {String(h).padStart(2, '0')}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Minute Selection */}
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 block mb-1.5">
                  Select Minutes
                </span>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
                  {['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'].map((m) => {
                    const isSelected = pickerMinute === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPickerMinute(m)}
                        className={`h-9 rounded-xl font-bold font-mono text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center ${
                          isSelected
                            ? 'bg-amber-400 text-zinc-950 font-black shadow-md ring-2 ring-amber-400/50'
                            : 'bg-zinc-50 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-200 hover:bg-amber-50 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700'
                        }`}
                      >
                        :{m}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* THE 4 ACTION COMMAND BUTTONS: Same Time, Clear, Cancel, Set */}
            <div className="p-3.5 sm:p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {/* 1. Simple Same Time */}
                <button
                  type="button"
                  onClick={handlePickerSameTime}
                  className="min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 font-black text-xs sm:text-sm border border-amber-300/70 dark:border-amber-500/30 transition-all active:scale-[0.98] cursor-pointer shadow-xs"
                  title="Sync to current live system time"
                >
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span className="truncate">Simple Same Time</span>
                </button>

                {/* 2. Clear */}
                <button
                  type="button"
                  onClick={handlePickerClear}
                  className="min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-white hover:bg-zinc-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-200 font-black text-xs sm:text-sm border border-zinc-200 dark:border-zinc-700 transition-all active:scale-[0.98] cursor-pointer"
                  title="Clear time (ASAP arrival)"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span>Clear</span>
                </button>

                {/* 3. Cancel */}
                <button
                  type="button"
                  onClick={handlePickerCancel}
                  className="min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-white hover:bg-red-500/10 dark:bg-zinc-800 dark:hover:bg-red-950/30 text-zinc-900 hover:text-red-600 dark:text-zinc-200 dark:hover:text-red-400 font-black text-xs sm:text-sm border border-zinc-200 dark:border-zinc-700 hover:border-red-500/40 transition-all active:scale-[0.98] cursor-pointer"
                  title="Discard changes and close"
                >
                  <X className="w-4 h-4 shrink-0" />
                  <span>Cancel</span>
                </button>

                {/* 4. Set */}
                <button
                  type="button"
                  onClick={handlePickerSet}
                  className="min-h-[44px] flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black text-xs sm:text-sm border border-amber-500/50 shadow-[0_4px_14px_rgba(245,158,11,0.3)] transition-all active:scale-[0.98] cursor-pointer"
                  title="Apply and set selected time"
                >
                  <Check className="w-4 h-4 stroke-[3] shrink-0" />
                  <span>Set</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}




      {/* FLOATING CALL & WHATSAPP BUTTONS (DESKTOP ONLY) */}
      <div className="hidden md:flex fixed z-[85] right-6 bottom-6 flex-col items-end gap-2.5">
        {/* Desktop Floating Call Now Button */}
        <a
          href="tel:+917090400617"
          onClick={() => fireLeadConversion()}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-white text-xs font-black shadow-xl border border-zinc-800 hover:border-amber-400 transition-all cursor-pointer group hover:-translate-y-0.5 whitespace-nowrap"
          title="Call Now"
          aria-label="Call Now"
        >
          <span className="w-6 h-6 rounded-full bg-amber-400 text-zinc-950 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
            <PhoneCall className="w-3.5 h-3.5 shrink-0" />
          </span>
          <span>Call Now</span>
        </a>

        <div className="flex items-center">
        {/* Desktop Help Label Bubble */}
        <a
          href="https://wa.me/917090400617?text=Hi%20Yes%20Bike%20Service,%20I%20need%20doorstep%20mechanic%20service%20in%20Bengaluru."
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => fireLeadConversion()}
          className="flex items-center gap-2 px-3.5 py-2 mr-2.5 rounded-full bg-white dark:bg-zinc-900 text-zinc-950 dark:text-white text-xs font-black shadow-xl border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all cursor-pointer group hover:-translate-y-0.5"
          title="Chat on WhatsApp"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span>WhatsApp Chat</span>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded-full font-extrabold border border-emerald-500/30">Online</span>
        </a>

        {/* Circular Floating WhatsApp Icon */}
        <a
          href="https://wa.me/917090400617?text=Hi%20Yes%20Bike%20Service,%20I%20need%20doorstep%20mechanic%20service%20in%20Bengaluru."
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => fireLeadConversion()}
          className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_4px_22px_rgba(16,185,129,0.45)] hover:shadow-[0_8px_32px_rgba(16,185,129,0.6)] hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer group"
          aria-label="Chat on WhatsApp"
          title="Chat on WhatsApp"
        >
          {/* Subtle pulse ring */}
          <span className="absolute -inset-1 rounded-full bg-emerald-500/30 animate-pulse pointer-events-none"></span>
          
          <svg aria-hidden="true" className="w-7 h-7 fill-current shrink-0 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
          </svg>
        </a>
        </div>
      </div>

      {/* MOBILE STICKY BOTTOM ACTION BAR */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-[80] bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 py-2 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_25px_rgba(0,0,0,0.12)] flex items-center gap-2 sm:gap-2.5">
        {/* Left: Green Squircle WhatsApp Icon Button */}
        <a
          href="https://wa.me/917090400617?text=Hi%20Yes%20Bike%20Service,%20I%20need%20doorstep%20mechanic%20service%20in%20Bengaluru."
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => fireLeadConversion()}
          className="w-[42px] h-[42px] sm:w-[46px] sm:h-[46px] aspect-square rounded-[13px] sm:rounded-[15px] bg-emerald-600 hover:bg-emerald-700 text-white shadow-[0_4px_14px_rgba(16,185,129,0.35)] flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-all"
          aria-label="Chat on WhatsApp"
          title="Chat on WhatsApp"
        >
          <svg aria-hidden="true" className="w-5.5 h-5.5 sm:w-6 sm:h-6 fill-white shrink-0" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
          </svg>
        </a>

        {/* Middle: Call Now Action Button */}
        <a
          href="tel:+917090400617"
          onClick={() => fireLeadConversion()}
          className="h-[42px] sm:h-[46px] px-3 sm:px-3.5 rounded-[13px] sm:rounded-[15px] bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-white border border-zinc-800 shadow-md flex items-center justify-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition-all whitespace-nowrap"
          aria-label="Call Now"
          title="Call Now"
        >
          <PhoneCall className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-[11.5px] sm:text-[13px] font-black">Call Now</span>
        </a>

        {/* Right: Rounded Amber CTA Button */}
        <button
          type="button"
          onClick={() => {
            const el = document.getElementById('booking-form') || document.getElementById('home');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth' });
            } else {
              setCurrentView('home');
              setTimeout(() => {
                (document.getElementById('booking-form') || document.getElementById('home'))?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }
          }}
          className="flex-1 min-w-0 h-[42px] sm:h-[46px] px-2.5 sm:px-4 rounded-[13px] sm:rounded-[15px] bg-amber-400 hover:bg-amber-300 text-zinc-950 font-black border border-amber-500/50 shadow-[0_4px_18px_rgba(245,158,11,0.35)] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5 group"
        >
          <Wrench className="w-3.5 h-3.5 min-[390px]:w-4 sm:w-4.5 sm:h-4.5 text-zinc-950 shrink-0 stroke-[2.5] group-hover:rotate-12 transition-transform duration-300" />
          <span className="text-[10px] min-[390px]:text-[11px] sm:text-[13.5px] font-black text-zinc-950 tracking-tight whitespace-nowrap truncate">
            Book Your Service Today
          </span>
        </button>
      </div>

      </main>
      )}

      {/* PRIVACY POLICY VIEW */}
      {currentView === "privacy" && (
        <main className="pt-20 sm:pt-28 pb-24 md:pb-20 max-w-4xl mx-auto px-4 sm:px-6 animate-in fade-in duration-300">
          <button
            onClick={() => { setCurrentView('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="inline-flex items-center gap-2 mb-6 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-amber-400 hover:text-zinc-950 dark:bg-zinc-800 dark:hover:bg-amber-400 dark:hover:text-zinc-950 text-zinc-950 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm font-black transition-all cursor-pointer shadow-sm active:scale-95"
          >
            ← Back to Home
          </button>
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl sm:rounded-3xl p-5 sm:p-10 shadow-xl space-y-6">
            <div className="border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <h1 className="text-2xl sm:text-4xl font-black text-zinc-950 dark:text-white tracking-tight">Privacy Policy</h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-medium">Last updated: September 2026 • Yes Bike Service Bengaluru</p>
            </div>
            <div className="space-y-4 text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
              <p>At Yes Bike Service, we are committed to safeguarding your privacy. This privacy policy explains how we collect, store, and utilize your personal information when you book our doorstep two-wheeler service in Bengaluru.</p>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-white pt-2">1. Information We Collect</h2>
              <p>When you book a service, we collect minimal information necessary for fulfillment: your name, phone number, vehicle make and model, service location/locality in Bengaluru, and chosen date and time.</p>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-white pt-2">2. How We Use Your Data</h2>
              <p>Your information is used strictly to dispatch our certified mechanics, send live dispatch confirmations via WhatsApp or SMS, and provide transparent service billing.</p>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-white pt-2">3. Data Protection & Security</h2>
              <p>We respect customer privacy and do not sell, rent, or trade your personal information to third parties or marketing brokers. All communication is securely handled.</p>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-white pt-2">4. Contact & Inquiries</h2>
              <p>For any privacy-related questions, reach out to our team at <a href="mailto:help@yesbikeservice.in" className="text-amber-700 dark:text-amber-400 font-bold underline">help@yesbikeservice.in</a>.</p>
            </div>
            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
              <button
                onClick={() => { setCurrentView('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 border border-amber-500/50 font-black text-sm cursor-pointer shadow-[0_4px_14px_rgba(245,158,11,0.3)] transition-all active:scale-95"
              >
                Return to Homepage
              </button>
            </div>
          </div>
        </main>
      )}

      {/* TERMS OF SERVICE VIEW */}
      {currentView === "terms" && (
        <main className="pt-20 sm:pt-28 pb-24 md:pb-20 max-w-4xl mx-auto px-4 sm:px-6 animate-in fade-in duration-300">
          <button
            onClick={() => { setCurrentView('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="inline-flex items-center gap-2 mb-6 px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-amber-400 hover:text-zinc-950 dark:bg-zinc-800 dark:hover:bg-amber-400 dark:hover:text-zinc-950 text-zinc-950 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 text-xs sm:text-sm font-black transition-all cursor-pointer shadow-sm active:scale-95"
          >
            ← Back to Home
          </button>
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl sm:rounded-3xl p-5 sm:p-10 shadow-xl space-y-6">
            <div className="border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <h1 className="text-2xl sm:text-4xl font-black text-zinc-950 dark:text-white tracking-tight">Terms of Service</h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 font-medium">Last updated: September 2026 • Yes Bike Service Bengaluru</p>
            </div>
            <div className="space-y-4 text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
              <p>Welcome to Yes Bike Service. By booking a doorstep two-wheeler service or accessing our platform, you agree to these Terms of Service.</p>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-white pt-2">1. Scope of Doorstep Services</h2>
              <p>Yes Bike Service provides doorstep two-wheeler maintenance, general servicing, engine oil changes, battery jump starts, and repair inspections across Bengaluru. Services are performed at your home, office, or accessible roadside parking location.</p>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-white pt-2">2. Pricing & Transparent Payment</h2>
              <p>All service package prices are transparently displayed without hidden charges. Payment is due only after your bike service is completed and verified. We accept UPI (Google Pay, PhonePe, Paytm), cash, and digital payments.</p>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-white pt-2">3. Service Warranty</h2>
              <p>Qualifying general services carry a 500 km or 1-month warranty on workmanship for inspected components. The warranty applies under standard riding conditions.</p>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-950 dark:text-white pt-2">4. Support & Rescheduling</h2>
              <p>Need to reschedule or have questions? Email us at <a href="mailto:help@yesbikeservice.in" className="text-amber-700 dark:text-amber-400 font-bold underline">help@yesbikeservice.in</a> or book online anytime.</p>
            </div>
            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
              <button
                onClick={() => { setCurrentView('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-950 border border-amber-500/50 font-black text-sm cursor-pointer shadow-[0_4px_14px_rgba(245,158,11,0.3)] transition-all active:scale-95"
              >
                Return to Homepage
              </button>
            </div>
          </div>
        </main>
      )}

      {/* Booking Confirmation Modal */}
      {isConfirmationModalOpen && lastConfirmedBooking && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 bg-zinc-950/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-confirmation-title"
          onClick={() => setIsConfirmationModalOpen(false)}
        >
          <div
            className="confirm-modal-enter relative w-full max-w-[360px] sm:max-w-sm rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Compact Green Concentric Checkmark Header */}
            <div className="relative bg-emerald-600 px-4 py-2.5 flex flex-col items-center justify-center text-center overflow-hidden">
              <button
                type="button"
                onClick={() => setIsConfirmationModalOpen(false)}
                aria-label="Close booking confirmation"
                className="absolute top-2 right-2.5 z-10 w-7 h-7 rounded-full bg-black/15 hover:bg-black/25 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
              <div className="relative flex items-center justify-center" aria-hidden="true">
                <span className="absolute w-12 h-12 rounded-full bg-emerald-300/35 confirm-halo-ripple pointer-events-none" />
                <div className="w-12 h-12 rounded-full bg-emerald-400/25 flex items-center justify-center shadow-inner confirm-ring-pop">
                  <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center shadow-md confirm-circle-pop">
                    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-emerald-600" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 13l4 4L19 7" className="confirm-check-draw" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Compact Confirmation Body */}
            <div className="confirm-content-rise p-3.5 sm:p-4 space-y-2">
              <div className="text-center space-y-0.5">
                <h2 id="booking-confirmation-title" className="text-base sm:text-lg font-black text-zinc-950 dark:text-white tracking-tight leading-tight">
                  Booking Request Received! 🎉
                </h2>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-300 leading-snug">
                  Your booking request has been successfully submitted.
                </p>
              </div>

              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 text-center">
                <p className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-300">
                  Booking Reference ID:{' '}
                  <span className="font-mono font-black text-xs sm:text-sm tabular-nums text-emerald-700 dark:text-emerald-300">
                    {lastConfirmedBooking.bookingId}
                  </span>
                </p>
              </div>

              <div className="rounded-lg bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200 dark:border-zinc-700 p-2 grid grid-cols-2 gap-x-2.5 gap-y-1 text-[10.5px]">
                <div className="min-w-0">
                  <span className="text-zinc-500 dark:text-zinc-400 block leading-none mb-0.5">Vehicle</span>
                  <span className="font-bold text-zinc-950 dark:text-white block truncate">{lastConfirmedBooking.vehicleModel}</span>
                </div>
                <div className="min-w-0 text-right">
                  <span className="text-zinc-500 dark:text-zinc-400 block leading-none mb-0.5">Service</span>
                  <span className="font-bold text-amber-700 dark:text-amber-400 block tabular-nums truncate">
                    {lastConfirmedBooking.service} · {lastConfirmedBooking.price}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="text-zinc-500 dark:text-zinc-400 block leading-none mb-0.5">Location</span>
                  <span className="font-semibold text-zinc-950 dark:text-white block truncate">{lastConfirmedBooking.location}</span>
                </div>
                <div className="min-w-0 text-right">
                  <span className="text-zinc-500 dark:text-zinc-400 block leading-none mb-0.5">Schedule</span>
                  <span className="font-semibold text-zinc-950 dark:text-white block tabular-nums truncate">
                    {lastConfirmedBooking.date} · {lastConfirmedBooking.time}
                  </span>
                </div>
              </div>

              <div className="rounded-lg bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/25 p-2 space-y-1 text-left">
                <h3 className="text-xs font-extrabold text-zinc-950 dark:text-white leading-tight">
                  What&apos;s Next?
                </h3>
                <p className="text-[10.5px] text-zinc-700 dark:text-zinc-200 leading-snug">
                  Our dispatch team will call you within 10 minutes to confirm your booking, verify service details, and arrange a mechanic at your doorstep.
                </p>
                <p className="text-[10px] text-zinc-700 dark:text-zinc-200 leading-snug font-medium">
                  Sit back and relax — we&apos;re getting your bike or scooter the care it deserves!
                </p>
              </div>

              <div className="text-center space-y-0.5">
                <p className="text-[11px] font-extrabold text-zinc-950 dark:text-white leading-tight">
                  Thank you for choosing YES BIKE SERVICE.
                </p>
                <p className="text-[9.5px] font-semibold text-zinc-500 dark:text-zinc-400 leading-tight">
                  Fast Booking. Trusted Mechanics. Service at Your Doorstep.
                </p>
              </div>

              <div className="space-y-1.5 pt-0.5">
                <div className="grid grid-cols-2 gap-1.5">
                  <a
                    href={lastConfirmedBooking.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => fireLeadConversion()}
                    className="h-9 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <span>WhatsApp</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </a>
                  <a
                    href="tel:+917090400617"
                    onClick={() => fireLeadConversion()}
                    className="h-9 px-2.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Call Now</span>
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => setIsConfirmationModalOpen(false)}
                  className="w-full h-8 px-3 rounded-lg bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-950 dark:text-white border border-zinc-200 dark:border-zinc-700 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {heroSuccess && !isConfirmationModalOpen && (
        <Toast
          message="Booking confirmed! Our team will call you within 10 minutes."
          onClose={() => setHeroSuccess(false)}
        />
      )}
    </div>
  );
}

