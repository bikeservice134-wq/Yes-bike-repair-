import React, { useState, useMemo, useEffect, useRef, useDeferredValue, startTransition, Suspense } from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  Clock,
  UserCheck,
  MapPin,
  Wrench,
  CheckCircle2,
  IndianRupee,
  Search,
  Filter,
  Download,
  Phone,
  MessageCircle,
  Eye,
  Plus,
  ArrowRight,
  ExternalLink,
  Bell,
  LogOut,
  Users,
  Tag,
  Receipt,
  FileCheck2,
  QrCode,
  BarChart3,
  Settings,
  Star,
  Check,
  X,
  Volume2,
  VolumeX,
  Play,
  BellRing,
  Sparkles,
  Radio,
  Trash2,
  Menu,
  Edit3,
  Save,
  SlidersHorizontal,
  Sun,
  Moon
} from 'lucide-react';
import {
  Booking,
  BookingStatus,
  Mechanic,
  Customer,
  Invoice,
  JobCard,
  DashboardStats
} from '../../types/admin';
import {
  INITIAL_BOOKINGS,
  INITIAL_MECHANICS,
  INITIAL_CUSTOMERS,
  INITIAL_INVOICES,
  INITIAL_JOB_CARDS
} from '../../data/mockAdminData';
import {
  seedInitialDataIfEmpty,
  saveBookingPermanently,
  updateBookingPermanently,
  deleteBookingPermanently,
  updateBookingStatusPermanently,
  assignMechanicPermanently,
  saveMechanicPermanently,
  updateMechanicPermanently,
  deleteMechanicPermanently,
  saveInvoicePermanently,
  saveJobCardPermanently,
  subscribeToBookings,
  subscribeToMechanics,
  subscribeToInvoices,
  subscribeToJobCards
} from '../../services/persistenceService';
import { AdminLogin, AdminUser } from './AdminLogin';
import { auth } from '../../firebase';
import { signOut } from 'firebase/auth';
import {
  soundService,
  AlertSoundTone,
  VoiceAlertScript,
  VoiceAlertGender,
  VOICE_ALERT_SCRIPTS,
  SoundConfig,
  BrowserNotificationConfig,
  ExtendedNotificationPermission,
  BOOKING_RINGTONE_FILE,
  URGENT_RINGTONE_FILE,
  BABY_RINGTONE_FILE,
  detectBookingPriority
} from '../../services/soundService';
import {
  ADMIN_NEW_BOOKING_ALERT,
  AdminBusinessSettings,
  BENGALURU_ZONES,
  BOOKING_STATUS_META,
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_SERVICE_PACKAGES,
  ServicePackageItem,
  buildCustomerWhatsAppUrl,
  buildMechanicWhatsAppUrl,
  normalizePhone
} from './adminConstants';
const loadNewBookingModal = () => import('./NewBookingModal');
const loadBookingDetailModal = () => import('./BookingDetailModal');
const loadDocumentModals = () => import('./DocumentModals');
const loadAnalyticsViews = () => import('./AdminAnalyticsViews');
const loadLiveAlertsView = () => import('./AdminLiveAlertsView');

const NewBookingModal = React.lazy(() =>
  loadNewBookingModal().then((m) => ({ default: m.NewBookingModal }))
);
const BookingDetailModal = React.lazy(() =>
  loadBookingDetailModal().then((m) => ({ default: m.BookingDetailModal }))
);
const AssignMechanicModal = React.lazy(() =>
  loadDocumentModals().then((m) => ({ default: m.AssignMechanicModal }))
);
const MechanicFormModal = React.lazy(() =>
  loadDocumentModals().then((m) => ({ default: m.MechanicFormModal }))
);
const InvoiceModal = React.lazy(() =>
  loadDocumentModals().then((m) => ({ default: m.InvoiceModal }))
);
const JobCardModal = React.lazy(() =>
  loadDocumentModals().then((m) => ({ default: m.JobCardModal }))
);
const AdminReportsView = React.lazy(() =>
  loadAnalyticsViews().then((m) => ({ default: m.AdminReportsView }))
);
const AdminServicesView = React.lazy(() =>
  loadAnalyticsViews().then((m) => ({ default: m.AdminServicesView }))
);
const AdminQRRecordsView = React.lazy(() =>
  loadAnalyticsViews().then((m) => ({ default: m.AdminQRRecordsView }))
);
const AdminLiveAlertsView = React.lazy(() =>
  loadLiveAlertsView().then((m) => ({ default: m.AdminLiveAlertsView }))
);

import type { LiveAlert } from './AdminLiveAlertsView';
export type { LiveAlert };

const AdminTabFallback: React.FC = () => (
  <div className="py-16 flex flex-col items-center justify-center gap-2.5 text-zinc-400">
    <div className="w-6 h-6 rounded-full border-2 border-white/15 border-t-[#FFC107] animate-spin" />
    <span className="text-xs font-medium">Loading view…</span>
  </div>
);

interface AdminDashboardProps {
  onReturnToHome: () => void;
}

type AdminTab =
  | 'dashboard'
  | 'all_bookings'
  | 'new_bookings'
  | 'mechanics'
  | 'customers'
  | 'services'
  | 'invoices'
  | 'job_cards'
  | 'qr_records'
  | 'reports'
  | 'notifications'
  | 'settings';

const TAB_TITLES: Record<AdminTab, string> = {
  dashboard: 'Operations Dashboard',
  all_bookings: 'Booking Management',
  new_bookings: 'New Bookings Inbox',
  mechanics: 'Mechanic Fleet',
  customers: 'Customer Directory',
  services: 'Services & Tariffs',
  invoices: 'Invoices & Payments',
  job_cards: 'Digital Job Cards',
  qr_records: 'QR Service Tags',
  reports: 'Reports & Analytics',
  notifications: 'Live Booking Alerts',
  settings: 'System Settings'
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onReturnToHome }) => {
  // Authentication Session
  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    try {
      const saved = localStorage.getItem('yesbike_admin_session');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return null;
  });

  const handleLogout = () => {
    try {
      localStorage.removeItem('yesbike_admin_session');
      signOut(auth).catch(() => {});
    } catch {
      // ignore
    }
    setAdminUser(null);
  };

  // Persistent Datasets
  const [bookings, setBookings] = useState<Booking[]>(() => {
    try {
      const saved = localStorage.getItem('yesbike_admin_bookings');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_BOOKINGS;
  });

  const [mechanics, setMechanics] = useState<Mechanic[]>(() => {
    try {
      const saved = localStorage.getItem('yesbike_admin_mechanics');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_MECHANICS;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    try {
      const saved = localStorage.getItem('yesbike_admin_invoices');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_INVOICES;
  });

  const [jobCards, setJobCards] = useState<JobCard[]>(() => {
    try {
      const saved = localStorage.getItem('yesbike_admin_jobcards');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_JOB_CARDS;
  });

  const [servicePackages, setServicePackages] = useState<ServicePackageItem[]>(() => {
    try {
      const saved = localStorage.getItem('yesbike_admin_packages_v5');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return DEFAULT_SERVICE_PACKAGES;
  });

  const [businessSettings, setBusinessSettings] = useState<AdminBusinessSettings>(() => {
    try {
      const saved = localStorage.getItem('yesbike_admin_business_settings');
      if (saved) return { ...DEFAULT_BUSINESS_SETTINGS, ...JSON.parse(saved) };
    } catch {
      // fallback
    }
    return DEFAULT_BUSINESS_SETTINGS;
  });

  // Navigation & UI State
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLocation, setFilterLocation] = useState('all');
  const [filterService, setFilterService] = useState('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPayment, setFilterPayment] = useState<string>('all');
  const [filterDate, setFilterDate] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'amount_desc' | 'date_asc'>('newest');
  const [visibleBookingsLimit, setVisibleBookingsLimit] = useState(50);
  const [selectedBookingIds, setSelectedBookingIds] = useState<string[]>([]);
  const [mechanicZoneFilter, setMechanicZoneFilter] = useState('all');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<'all' | 'Paid' | 'Unpaid'>('all');
  const [actionToast, setActionToast] = useState<string | null>(null);
  const [confirmDeleteMechId, setConfirmDeleteMechId] = useState<string | null>(null);
  const deferredSearchQuery = useDeferredValue(searchQuery);

  // Modals
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showNewBookingModal, setShowNewBookingModal] = useState(false);
  const [preselectedPkg, setPreselectedPkg] = useState<ServicePackageItem | null>(null);
  const [showAssignModal, setShowAssignModal] = useState<Booking | null>(null);
  const [showMechanicModal, setShowMechanicModal] = useState(false);
  const [editingMechanic, setEditingMechanic] = useState<Mechanic | null>(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState<Invoice | null>(null);
  const [showJobCardModal, setShowJobCardModal] = useState<JobCard | null>(null);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [showSoundMenu, setShowSoundMenu] = useState(false);
  const [adminTheme, setAdminTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('yesbike_admin_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  useEffect(() => {
    try {
      localStorage.setItem('yesbike_admin_theme', adminTheme);
    } catch {
      // ignore storage errors
    }
  }, [adminTheme]);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const triggerToast = (msg: string) => {
    setActionToast(msg);
  };

  useEffect(() => {
    if (!actionToast) return;
    const t = setTimeout(() => setActionToast(null), 3200);
    return () => clearTimeout(t);
  }, [actionToast]);

  // Keyboard shortcuts: "/" focuses search, "Escape" closes popovers/drawer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setShowNotificationCenter(false);
        setShowSoundMenu(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Live Booking Alerts State
  const [alerts, setAlerts] = useState<LiveAlert[]>(() => {
    try {
      const saved = localStorage.getItem('yesbike_admin_live_alerts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return [
      {
        id: 'alert-1',
        bookingId: 'ID-11082',
        customerName: 'Priya Nambiar',
        phone: '+91 98440 55123',
        location: 'BTM Layout, Bengaluru',
        vehicle: 'TVS Jupiter 125',
        service: 'Basic General Service - ₹699',
        amount: 699,
        time: 'Just now',
        timestamp: Date.now() - 60000,
        read: false,
        type: 'new_booking',
        title: ADMIN_NEW_BOOKING_ALERT.title,
        message: ADMIN_NEW_BOOKING_ALERT.subtitle
      },
      {
        id: 'alert-2',
        bookingId: 'ID-11079',
        customerName: 'Rahul Mehta',
        phone: '+91 98451 98122',
        location: 'Indiranagar, Bengaluru',
        vehicle: 'Royal Enfield Classic 350',
        service: 'Standard General Service - ₹999',
        amount: 999,
        time: '14 mins ago',
        timestamp: Date.now() - 840000,
        read: false,
        type: 'mechanic_assigned',
        title: 'Mechanic Assigned',
        message: 'Ramesh Kumar assigned to Royal Enfield Classic 350 (ID-11079)'
      },
      {
        id: 'alert-3',
        bookingId: 'ID-11081',
        customerName: 'Vikram Sundaram',
        phone: '+91 99011 87654',
        location: 'Whitefield, Bengaluru',
        vehicle: 'Bajaj Pulsar NS200',
        service: 'Breakdown & Emergency Repair - ₹499',
        amount: 799,
        time: '45 mins ago',
        timestamp: Date.now() - 2700000,
        read: true,
        type: 'service_completed',
        title: 'Service Completed',
        message: 'Doorstep service completed in Whitefield. Invoice INV-2026-0891 paid.'
      }
    ];
  });

  const unreadAlertsCount = useMemo(() => alerts.filter((a) => !a.read).length, [alerts]);
  const [alertsDropdownFilter, setAlertsDropdownFilter] = useState<'all' | 'unread' | 'bookings'>('all');
  const [alertFilterType, setAlertFilterType] = useState<string>('all');
  const [alertSearchQuery, setAlertSearchQuery] = useState('');
  const [desktopPermission, setDesktopPermission] = useState<ExtendedNotificationPermission>(() =>
    soundService.getNotificationPermission()
  );
  const [browserNotifConfig, setBrowserNotifConfig] = useState<BrowserNotificationConfig>(() =>
    soundService.getBrowserNotifConfig()
  );
  const [hiddenNewBookingsCount, setHiddenNewBookingsCount] = useState(0);

  // Sound & repeating alert state
  const [soundConfig, setSoundConfig] = useState<SoundConfig>(() => soundService.getConfig());
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(() => soundService.isAudioUnlocked());
  const [ringingIds, setRingingIds] = useState<string[]>(() => soundService.getActiveRingingIds());
  const [lastNotifiedBookingId, setLastNotifiedBookingId] = useState<string | null>(() =>
    soundService.getLastNotifiedBookingId()
  );
  const [voicesTick, setVoicesTick] = useState(0);
  const [newBookingToast, setNewBookingToast] = useState<Booking | null>(null);
  const knownBookingIdsRef = useRef<Set<string>>(new Set(bookings.map((b) => b.id)));
  const isInitialLoadRef = useRef(true);
  const baseTitleRef = useRef<string>(
    typeof document !== 'undefined' && document.title ? document.title : 'Admin Portal | Yes Bike Service'
  );

  // Subscribe to soundService unlock, ringing, last-notified-ID, and speech voice updates
  useEffect(() => {
    const unsubUnlock = soundService.onAudioUnlockChange(setAudioUnlocked);
    const unsubRinging = soundService.onRingingChange(setRingingIds);
    const unsubLastId = soundService.onLastNotifiedChange(setLastNotifiedBookingId);
    const unsubVoices = soundService.onVoicesChange(() => setVoicesTick((t) => t + 1));
    return () => {
      unsubUnlock();
      unsubRinging();
      unsubLastId();
      unsubVoices();
    };
  }, []);

  const matchedVoiceLabel = useMemo(
    () => soundService.getMatchedVoiceLabel(soundConfig.voiceGender),
    [soundConfig.voiceGender, voicesTick]
  );

  // Keep incoming booking banner pinned while its repeating ringtone is unacknowledged
  useEffect(() => {
    if (!newBookingToast) return;
    if (soundConfig.repeatUntilAck && ringingIds.includes(newBookingToast.id)) {
      return;
    }
    const timer = setTimeout(() => setNewBookingToast(null), 12000);
    return () => clearTimeout(timer);
  }, [newBookingToast, soundConfig.repeatUntilAck, ringingIds]);

  // Debounced localStorage cache writes so snapshot bursts & rapid edits never stall the UI thread
  const storageTimersRef = useRef<Record<string, number>>({});
  const scheduleStorageWrite = (key: string, value: unknown) => {
    const existingTimer = storageTimersRef.current[key];
    if (existingTimer) window.clearTimeout(existingTimer);
    storageTimersRef.current[key] = window.setTimeout(() => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // ignore storage quota errors
      }
      delete storageTimersRef.current[key];
    }, 350);
  };

  useEffect(() => {
    return () => {
      Object.values(storageTimersRef.current).forEach((id) => window.clearTimeout(id as number));
    };
  }, []);

  useEffect(() => {
    scheduleStorageWrite('yesbike_admin_live_alerts', alerts);
  }, [alerts]);

  useEffect(() => {
    scheduleStorageWrite('yesbike_admin_bookings', bookings);
  }, [bookings]);

  useEffect(() => {
    scheduleStorageWrite('yesbike_admin_mechanics', mechanics);
  }, [mechanics]);

  useEffect(() => {
    scheduleStorageWrite('yesbike_admin_invoices', invoices);
  }, [invoices]);

  useEffect(() => {
    scheduleStorageWrite('yesbike_admin_jobcards', jobCards);
  }, [jobCards]);

  useEffect(() => {
    scheduleStorageWrite('yesbike_admin_packages_v5', servicePackages);
  }, [servicePackages]);

  const handleUpdateSoundConfig = (updates: Partial<SoundConfig>) => {
    soundService.saveConfig(updates);
    setSoundConfig(soundService.getConfig());
  };

  const handleUpdateBrowserNotifConfig = (updates: Partial<BrowserNotificationConfig>) => {
    soundService.saveBrowserNotifConfig(updates);
    setBrowserNotifConfig(soundService.getBrowserNotifConfig());
  };

  const handleRequestDesktopPermission = async () => {
    const res = await soundService.requestNotificationPermission();
    setDesktopPermission(res);
    setBrowserNotifConfig(soundService.getBrowserNotifConfig());
    if (res === 'granted') {
      triggerToast('Browser notifications enabled. Alerts will appear even in another tab.');
      soundService.sendTestNotification(() => setActiveTab('notifications'));
    } else if (res === 'denied') {
      triggerToast('Notifications blocked. Allow them from your browser address bar site settings.');
    } else if (res === 'unsupported') {
      triggerToast('This browser does not support desktop notifications.');
    }
  };

  const handleTestBrowserNotification = () => {
    const perm = soundService.getNotificationPermission();
    setDesktopPermission(perm);
    if (perm !== 'granted') {
      void handleRequestDesktopPermission();
      return;
    }
    const ok = soundService.sendTestNotification(() => setActiveTab('notifications'));
    triggerToast(
      ok
        ? 'Test browser alert sent! Check your system notifications.'
        : 'Could not display browser notification. Check OS Do Not Disturb settings.'
    );
  };

  const handleTestSound = (tone?: AlertSoundTone) => {
    void soundService.unlockAudio();
    soundService.playNewBookingSound(tone || soundConfig.tone, soundConfig.voiceAnnounce, 'normal');
  };

  const handleTestUrgentSound = () => {
    void soundService.unlockAudio();
    soundService.playUrgentBookingSound(soundConfig.voiceAnnounce);
  };

  const handleUnlockAudio = async () => {
    const ok = await soundService.unlockAudio();
    setAudioUnlocked(ok || soundService.isAudioUnlocked());
    if (ok) {
      soundService.playNewBookingSound(undefined, false);
      triggerToast('Booking alert sound enabled.');
    }
  };

  const acknowledgeBookingAlert = (bookingId?: string, broadcast = true) => {
    soundService.stopRepeatingAlert(bookingId);
    if (bookingId) {
      setAlerts((prev) =>
        prev.map((a) => (a.bookingId === bookingId ? { ...a, read: true } : a))
      );
      setNewBookingToast((prev) => (prev?.id === bookingId ? null : prev));
    } else {
      setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
      setNewBookingToast(null);
      setHiddenNewBookingsCount(0);
    }
    if (broadcast) {
      try {
        if (typeof BroadcastChannel !== 'undefined') {
          const ch = new BroadcastChannel('yesbike_bookings');
          ch.postMessage({ type: 'alert:acknowledged', bookingId: bookingId || null });
          ch.close();
        }
      } catch {
        // ignore BroadcastChannel errors
      }
    }
  };

  // Sync browser notification permission live when user changes it in browser settings
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let permStatus: PermissionStatus | null = null;

    const syncPermission = () => {
      setDesktopPermission(soundService.getNotificationPermission());
      if (!document.hidden) {
        setHiddenNewBookingsCount(0);
      }
    };

    const handleFocus = () => setHiddenNewBookingsCount(0);

    document.addEventListener('visibilitychange', syncPermission);
    window.addEventListener('focus', handleFocus);

    if (navigator.permissions && typeof navigator.permissions.query === 'function') {
      navigator.permissions
        .query({ name: 'notifications' as PermissionName })
        .then((status) => {
          permStatus = status;
          setDesktopPermission(soundService.getNotificationPermission());
          status.onchange = () => {
            setDesktopPermission(soundService.getNotificationPermission());
          };
        })
        .catch(() => {
          // Permissions API unavailable in some browsers
        });
    }

    return () => {
      document.removeEventListener('visibilitychange', syncPermission);
      window.removeEventListener('focus', handleFocus);
      if (permStatus) {
        permStatus.onchange = null;
      }
    };
  }, []);

  // Flash browser tab title when new bookings arrive while admin panel is in another tab
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const restoreTitle = baseTitleRef.current || 'Admin Portal | Yes Bike Service';

    if (hiddenNewBookingsCount <= 0) {
      document.title = restoreTitle;
      return;
    }

    let showAlertTitle = true;
    const alertTitle = `(${hiddenNewBookingsCount}) 🔔 New Booking${hiddenNewBookingsCount > 1 ? 's' : ''}! | Yes Bike Service`;
    document.title = alertTitle;

    const interval = window.setInterval(() => {
      if (!document.hidden) {
        setHiddenNewBookingsCount(0);
        document.title = restoreTitle;
        return;
      }
      showAlertTitle = !showAlertTitle;
      document.title = showAlertTitle ? alertTitle : restoreTitle;
    }, 1500);

    return () => {
      window.clearInterval(interval);
      document.title = restoreTitle;
    };
  }, [hiddenNewBookingsCount]);

  const mapIncomingBookingPayload = (raw: any): Booking | null => {
    if (!raw || typeof raw !== 'object' || !raw.id) return null;
    if (raw.brand && raw.serviceType && typeof raw.amount === 'number') {
      return raw as Booking;
    }

    const vehicleStr = String(raw.vehicle || '').trim();
    const isScooter = /scooter|activa|jupiter|access|ntorq|dio|burgman|fascino|ray\s?zr|pleasure|destini|maestro|chetak|vespa|aprilia/i.test(
      vehicleStr
    );
    const cleanedVehicle = vehicleStr.replace(/^(Bike|Scooter)\s*[-–:]\s*/i, '').trim();
    const multiWordBrand = /^(Royal Enfield|Harley Davidson|Hero Electric|CF Moto|Moto Morini)\s*/i.exec(
      cleanedVehicle
    );
    let brand = String(raw.brand || '').trim();
    let model = String(raw.model || '').trim();
    if (!brand) {
      if (multiWordBrand) {
        brand = multiWordBrand[1];
        model = cleanedVehicle.slice(multiWordBrand[0].length).trim();
      } else {
        const parts = cleanedVehicle.split(/\s+/).filter(Boolean);
        brand = parts[0] || 'Two-Wheeler';
        model = parts.slice(1).join(' ');
      }
    }

    const serviceStr = String(raw.serviceType || raw.service || 'General Service').trim();
    const priceMatch = serviceStr.match(/₹\s*([\d,]+)/);
    const parsedAmount =
      typeof raw.amount === 'number'
        ? raw.amount
        : priceMatch
        ? parseInt(priceMatch[1].replace(/,/g, ''), 10) || 699
        : 699;

    const createdAt = String(raw.createdAt || new Date().toISOString());

    return {
      id: String(raw.id),
      customerName: String(raw.customerName || 'Rider'),
      phone: String(raw.phone || ''),
      location: String(raw.location || 'Bengaluru'),
      vehicleType: raw.vehicleType === 'Scooter' || isScooter ? 'Scooter' : 'Bike',
      brand,
      model,
      serviceType: serviceStr,
      customerNotes: raw.customerNotes || raw.message || undefined,
      date: String(raw.date || createdAt.slice(0, 10)),
      time: String(raw.time || 'Immediate'),
      amount: parsedAmount,
      advancePaid: typeof raw.advancePaid === 'number' ? raw.advancePaid : 0,
      remainingBalance: typeof raw.remainingBalance === 'number' ? raw.remainingBalance : parsedAmount,
      paymentMethod: raw.paymentMethod || 'UPI / GPay',
      paymentStatus: raw.paymentStatus || 'Unpaid',
      status: raw.status && raw.status !== 'New' ? raw.status : 'pending',
      createdAt,
      isNew: true,
      history: Array.isArray(raw.history)
        ? raw.history
        : [
            {
              timestamp: createdAt.replace('T', ' ').substring(0, 16),
              status: 'pending',
              note: 'Customer submitted doorstep booking',
              updatedBy: 'Storefront Portal'
            }
          ]
    };
  };

  const createAlertForBooking = (b: Booking) => {
    // Persist the last notified booking ID to prevent duplicate alerts across reloads/tabs
    soundService.markBookingNotified(b.id);

    const vehicleLabel = `${b.brand} ${b.model}`.trim();
    const priority = detectBookingPriority(b);
    const isUrgent = priority === 'urgent';
    const alertTitle = isUrgent ? ADMIN_NEW_BOOKING_ALERT.urgentTitle : ADMIN_NEW_BOOKING_ALERT.title;
    const alertSubtitle = isUrgent
      ? ADMIN_NEW_BOOKING_ALERT.urgentSubtitle
      : ADMIN_NEW_BOOKING_ALERT.subtitle;
    const alertFooter = isUrgent
      ? ADMIN_NEW_BOOKING_ALERT.urgentFooter
      : ADMIN_NEW_BOOKING_ALERT.footer;

    const newAlert: LiveAlert = {
      id: `alert-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      bookingId: b.id,
      customerName: b.customerName,
      phone: b.phone,
      location: b.location,
      vehicle: vehicleLabel,
      service: b.serviceType,
      amount: b.amount,
      time: 'Just now',
      timestamp: Date.now(),
      read: false,
      type: 'new_booking',
      priority,
      title: alertTitle,
      message: alertSubtitle
    };

    setAlerts((prev) => [newAlert, ...prev]);
    soundService.startRepeatingAlert(b.id, priority);
    soundService.triggerDesktopNotification(
      `${ADMIN_NEW_BOOKING_ALERT.brand} – ${alertTitle}`,
      `${alertSubtitle}\nCustomer: ${b.customerName}${b.phone ? ` (${b.phone})` : ''}${vehicleLabel ? `\nVehicle: ${vehicleLabel}` : ''}\nService: ${b.serviceType}\nLocation: ${b.location}`,
      {
        tag: `ybs-booking-${b.id}`,
        requireInteraction: true,
        onClick: () => {
          acknowledgeBookingAlert(b.id);
          setActiveTab('bookings');
          setSelectedBooking(b);
          setHiddenNewBookingsCount(0);
        }
      }
    );
    if (typeof document !== 'undefined' && document.hidden) {
      setHiddenNewBookingsCount((c) => c + 1);
    }
    setNewBookingToast(b);
  };

  const createAlertRef = useRef(createAlertForBooking);
  createAlertRef.current = createAlertForBooking;

  const isAdminAuthenticated = Boolean(adminUser);

  // Idle-prefetch secondary Admin tabs and modals after login so switching views is instant
  useEffect(() => {
    if (!isAdminAuthenticated || typeof window === 'undefined') return;
    const warm = () => {
      void loadLiveAlertsView();
      void loadAnalyticsViews();
      void loadBookingDetailModal();
      void loadNewBookingModal();
      void loadDocumentModals();
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(warm, { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(warm, 900);
    return () => window.clearTimeout(timer);
  }, [isAdminAuthenticated]);

  // Real-time Subscriptions (gated on auth so login screen stays instantaneous & avoids unauthenticated reads)
  useEffect(() => {
    if (!isAdminAuthenticated) return;
    seedInitialDataIfEmpty().catch(() => {});

    const ingestExternalBooking = (raw: any) => {
      const normalized = mapIncomingBookingPayload(raw);
      if (!normalized) return;
      if (
        knownBookingIdsRef.current.has(normalized.id) ||
        soundService.hasNotifiedBooking(normalized.id)
      ) {
        knownBookingIdsRef.current.add(normalized.id);
        return;
      }
      knownBookingIdsRef.current.add(normalized.id);
      setBookings((prev) =>
        prev.some((existing) => existing.id === normalized.id) ? prev : [normalized, ...prev]
      );
      createAlertRef.current(normalized);
    };

    const unsubBookings = subscribeToBookings((liveBookings, meta) => {
      const currentKnown = knownBookingIdsRef.current;

      if (meta.isInitialSnapshot || isInitialLoadRef.current) {
        // Seed existing booking IDs silently — NEVER play audio for existing records
        liveBookings.forEach((b) => currentKnown.add(b.id));
        soundService.seedKnownBookingIds(liveBookings.map((b) => b.id));
        isInitialLoadRef.current = false;
        if (liveBookings.length > 0) {
          setBookings(liveBookings);
        }
        return;
      }

      // Detect strictly newly added booking IDs from Firestore docChanges()
      const brandNewBookings = meta.addedBookings.filter(
        (b) => b.id && !currentKnown.has(b.id) && !soundService.hasNotifiedBooking(b.id)
      );

      liveBookings.forEach((b) => currentKnown.add(b.id));
      if (liveBookings.length > 0) {
        setBookings(liveBookings);
      }

      brandNewBookings.slice(0, 3).forEach((b) => {
        createAlertRef.current(b);
      });
    });

    const handleCustomNewBooking = (e: Event) => {
      const customEvent = e as CustomEvent<Booking>;
      if (customEvent.detail) {
        ingestExternalBooking(customEvent.detail);
      }
    };
    window.addEventListener('yesbike_new_booking', handleCustomNewBooking);

    // Cross-tab BroadcastChannel listener (instant notifications + cross-tab ring silence sync)
    let broadcastChannel: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        broadcastChannel = new BroadcastChannel('yesbike_bookings');
        broadcastChannel.onmessage = (event) => {
          const payload = event.data;
          if (payload?.type === 'booking:created' && payload.booking) {
            ingestExternalBooking(payload.booking);
          } else if (payload?.type === 'alert:acknowledged') {
            soundService.stopRepeatingAlert(payload.bookingId || undefined);
            if (payload.bookingId) {
              setNewBookingToast((prev) => (prev?.id === payload.bookingId ? null : prev));
            } else {
              setNewBookingToast(null);
            }
          }
        };
      }
    } catch {
      broadcastChannel = null;
    }

    // Cross-tab localStorage storage event fallback
    const handleStorageEvent = (e: StorageEvent) => {
      if (e.key !== 'yesbike_admin_bookings' || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        if (!Array.isArray(parsed)) return;
        const unseen = parsed.filter(
          (item) =>
            item?.id &&
            !knownBookingIdsRef.current.has(item.id) &&
            !soundService.hasNotifiedBooking(item.id)
        );
        unseen.slice(0, 3).forEach((item) => ingestExternalBooking(item));
      } catch {
        // ignore malformed storage payloads
      }
    };
    window.addEventListener('storage', handleStorageEvent);

    // Server-Sent Events stream for bookings from any customer device/browser
    let eventSource: EventSource | null = null;
    try {
      if (typeof EventSource !== 'undefined') {
        eventSource = new EventSource('/api/bookings/stream');
        eventSource.addEventListener('booking:created', (event) => {
          try {
            const data = JSON.parse((event as MessageEvent).data);
            ingestExternalBooking(data);
          } catch {
            // ignore malformed SSE payload
          }
        });
      }
    } catch {
      eventSource = null;
    }

    const unsubMechanics = subscribeToMechanics((liveMechanics) => setMechanics(liveMechanics));
    const unsubInvoices = subscribeToInvoices((liveInvoices) => setInvoices(liveInvoices));
    const unsubJobCards = subscribeToJobCards((liveJobCards) => setJobCards(liveJobCards));

    return () => {
      soundService.stopRepeatingAlert();
      window.removeEventListener('yesbike_new_booking', handleCustomNewBooking);
      window.removeEventListener('storage', handleStorageEvent);
      try {
        broadcastChannel?.close();
      } catch {
        // ignore
      }
      try {
        eventSource?.close();
      } catch {
        // ignore
      }
      unsubBookings();
      unsubMechanics();
      unsubInvoices();
      unsubJobCards();
    };
  }, [isAdminAuthenticated]);

  // Compute Stats & Live Financial Metrics in a single O(N) pass
  const stats: DashboardStats & {
    collectedRevenue: number;
    pendingDues: number;
    availableMechanics: number;
    onJobMechanics: number;
    offDutyMechanics: number;
    mechanicReached: number;
    serviceStarted: number;
  } = useMemo(() => {
    let newCount = 0;
    let pendingCount = 0;
    let acceptedCount = 0;
    let mechanicAssignedCount = 0;
    let onTheWayCount = 0;
    let mechanicReachedCount = 0;
    let serviceStartedCount = 0;
    let completedCount = 0;
    let cancelledCount = 0;
    let revenue = 0;
    let collected = 0;

    for (let i = 0; i < bookings.length; i++) {
      const b = bookings[i];
      if (b.isNew) newCount++;
      if (b.status === 'pending') pendingCount++;
      else if (b.status === 'accepted') acceptedCount++;
      else if (b.status === 'mechanic_assigned') mechanicAssignedCount++;
      else if (b.status === 'on_the_way') onTheWayCount++;
      else if (b.status === 'mechanic_reached') mechanicReachedCount++;
      else if (b.status === 'service_started') serviceStartedCount++;
      else if (b.status === 'completed') completedCount++;
      else if (b.status === 'cancelled') cancelledCount++;

      if (b.status !== 'cancelled') {
        revenue += b.amount || 0;
        collected += b.paymentStatus === 'Paid' ? b.amount || 0 : b.advancePaid || 0;
      }
    }

    let availMech = 0;
    let onJobMech = 0;
    let offDutyMech = 0;
    for (let i = 0; i < mechanics.length; i++) {
      const st = mechanics[i].status;
      if (st === 'available') availMech++;
      else if (st === 'on_job') onJobMech++;
      else offDutyMech++;
    }

    return {
      totalBookings: bookings.length,
      newBookings: newCount,
      pendingBookings: pendingCount,
      acceptedBookings: acceptedCount,
      mechanicAssigned: mechanicAssignedCount,
      onTheWay: onTheWayCount,
      serviceInProgress: mechanicReachedCount + serviceStartedCount,
      mechanicReached: mechanicReachedCount,
      serviceStarted: serviceStartedCount,
      completedBookings: completedCount,
      cancelledBookings: cancelledCount,
      totalRevenue: revenue,
      collectedRevenue: collected,
      pendingDues: Math.max(0, revenue - collected),
      availableMechanics: availMech,
      onJobMechanics: onJobMech,
      offDutyMechanics: offDutyMech
    };
  }, [bookings, mechanics]);

  // Dynamic Customer Directory — single O(N) pass (replaces O(N^2) nested filter)
  const { dynamicCustomers, totalLifetimeRevenue, repeatRidersCount } = useMemo(() => {
    const liveStats = new Map<string, { count: number; spent: number }>();
    for (let i = 0; i < bookings.length; i++) {
      const b = bookings[i];
      if (b.status === 'cancelled') continue;
      const key = normalizePhone(b.phone);
      const prev = liveStats.get(key);
      if (prev) {
        prev.count += 1;
        prev.spent += b.amount || 0;
      } else {
        liveStats.set(key, { count: 1, spent: b.amount || 0 });
      }
    }

    const map = new Map<string, Customer>();
    for (let i = 0; i < INITIAL_CUSTOMERS.length; i++) {
      const c = INITIAL_CUSTOMERS[i];
      map.set(normalizePhone(c.phone), { ...c });
    }

    for (let i = 0; i < bookings.length; i++) {
      const b = bookings[i];
      const key = normalizePhone(b.phone);
      const existing = map.get(key);
      const vehicleLabel = `${b.brand} ${b.model}`.trim();
      const agg = liveStats.get(key);
      if (existing) {
        map.set(key, {
          ...existing,
          name: b.customerName || existing.name,
          location: b.location || existing.location,
          vehicle: vehicleLabel || existing.vehicle,
          totalBookings: Math.max(existing.totalBookings, agg?.count || 0),
          totalSpent: Math.max(existing.totalSpent, agg?.spent || 0),
          lastBookingDate: b.date > existing.lastBookingDate ? b.date : existing.lastBookingDate
        });
      } else {
        map.set(key, {
          id: `CUST-${String(map.size + 1).padStart(3, '0')}`,
          name: b.customerName,
          phone: b.phone,
          location: b.location,
          totalBookings: agg?.count || 1,
          totalSpent: agg?.spent || 0,
          lastBookingDate: b.date,
          vehicle: vehicleLabel
        });
      }
    }

    const allCustomers = Array.from(map.values());
    const trimmedQuery = deferredSearchQuery.trim().toLowerCase();
    const list =
      !trimmedQuery || activeTab !== 'customers'
        ? allCustomers
        : allCustomers.filter(
            (c) =>
              c.name.toLowerCase().includes(trimmedQuery) ||
              c.phone.toLowerCase().includes(trimmedQuery) ||
              c.location.toLowerCase().includes(trimmedQuery) ||
              c.vehicle.toLowerCase().includes(trimmedQuery)
          );

    let revenueSum = 0;
    let repeatCount = 0;
    for (let i = 0; i < list.length; i++) {
      revenueSum += list[i].totalSpent;
      if (list[i].totalBookings > 1) repeatCount++;
    }

    return {
      dynamicCustomers: list,
      totalLifetimeRevenue: revenueSum,
      repeatRidersCount: repeatCount
    };
  }, [bookings, deferredSearchQuery, activeTab]);

  // Filtered & Sorted Bookings (uses deferredSearchQuery for lag-free typing)
  const filteredBookings = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
    const locFilter = filterLocation === 'all' ? '' : filterLocation.toLowerCase();
    const svcFilter = filterService === 'all' ? '' : filterService.toLowerCase();

    const list = bookings.filter((b) => {
      if (activeTab === 'new_bookings' && !b.isNew && b.status !== 'pending') return false;
      if (filterStatus !== 'all' && b.status !== filterStatus) return false;
      if (filterPayment !== 'all' && b.paymentStatus !== filterPayment) return false;
      if (locFilter && !b.location.toLowerCase().includes(locFilter)) return false;
      if (svcFilter && !b.serviceType.toLowerCase().includes(svcFilter)) return false;
      if (filterDate && b.date !== filterDate) return false;
      if (q) {
        const hit =
          b.id.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.phone.toLowerCase().includes(q) ||
          b.location.toLowerCase().includes(q) ||
          `${b.brand} ${b.model}`.toLowerCase().includes(q) ||
          (b.registrationNumber || '').toLowerCase().includes(q) ||
          (b.mechanicName || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    if (sortBy === 'amount_desc') {
      return [...list].sort((a, b) => (b.amount || 0) - (a.amount || 0));
    }
    if (sortBy === 'date_asc') {
      return [...list].sort((a, b) => a.date.localeCompare(b.date));
    }
    return list;
  }, [
    bookings,
    activeTab,
    filterStatus,
    filterPayment,
    filterLocation,
    filterService,
    filterDate,
    deferredSearchQuery,
    sortBy
  ]);

  // Reset pagination cap when switching tabs or filters
  useEffect(() => {
    setVisibleBookingsLimit(50);
  }, [activeTab, filterStatus, filterPayment, filterLocation, filterService, filterDate, deferredSearchQuery, sortBy]);

  const visibleBookings = useMemo(
    () => filteredBookings.slice(0, visibleBookingsLimit),
    [filteredBookings, visibleBookingsLimit]
  );

  // CRUD Handlers
  const handleCreateManualBooking = (booking: Booking) => {
    knownBookingIdsRef.current.add(booking.id);
    soundService.markBookingNotified(booking.id);
    setBookings((prev) => [booking, ...prev]);
    saveBookingPermanently(booking).catch(() => {});
    if (booking.mechanicId) {
      setMechanics((prev) =>
        prev.map((m) =>
          m.id === booking.mechanicId ? { ...m, status: 'on_job', activeBookingId: booking.id } : m
        )
      );
      updateMechanicPermanently(booking.mechanicId, {
        status: 'on_job',
        activeBookingId: booking.id
      }).catch(() => {});
    }
    triggerToast(`Booking ${booking.id} created and saved.`);
  };

  const handleUpdateBooking = (bookingId: string, updates: Partial<Booking>, auditNote?: string) => {
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId) return b;
        const nextHistory = auditNote
          ? [
              ...(b.history || []),
              {
                timestamp,
                status: updates.status || b.status,
                note: auditNote,
                updatedBy: adminUser?.name || 'Admin'
              }
            ]
          : b.history;
        const updated = { ...b, ...updates, history: nextHistory };
        updateBookingPermanently(bookingId, { ...updates, history: nextHistory }).catch(() => {});
        return updated;
      })
    );
    setSelectedBooking((prev) => {
      if (!prev || prev.id !== bookingId) return prev;
      const nextHistory = auditNote
        ? [
            ...(prev.history || []),
            {
              timestamp,
              status: updates.status || prev.status,
              note: auditNote,
              updatedBy: adminUser?.name || 'Admin'
            }
          ]
        : prev.history;
      return { ...prev, ...updates, history: nextHistory };
    });
    triggerToast(`Booking ${bookingId} updated.`);
  };

  const handleDeleteBooking = (bookingId: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    setSelectedBookingIds((prev) => prev.filter((id) => id !== bookingId));
    deleteBookingPermanently(bookingId).catch(() => {});
    triggerToast(`Booking ${bookingId} deleted.`);
  };

  const handleUpdateStatus = (bookingId: string, newStatus: BookingStatus, note?: string) => {
    acknowledgeBookingAlert(bookingId);
    const actor = adminUser?.name || 'Admin';
    updateBookingStatusPermanently(bookingId, newStatus, note, actor).catch(() => {});

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const historyItem = {
      timestamp,
      status: newStatus,
      note: note || `Status changed to ${BOOKING_STATUS_META[newStatus].label}`,
      updatedBy: actor
    };

    const targetBooking = bookings.find((b) => b.id === bookingId);

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, status: newStatus, isNew: false, history: [...(b.history || []), historyItem] }
          : b
      )
    );

    if (selectedBooking?.id === bookingId) {
      setSelectedBooking((prev) =>
        prev
          ? { ...prev, status: newStatus, isNew: false, history: [...(prev.history || []), historyItem] }
          : null
      );
    }

    // If completed or cancelled, free assigned mechanic automatically
    if ((newStatus === 'completed' || newStatus === 'cancelled') && targetBooking?.mechanicId) {
      const mech = mechanics.find((m) => m.id === targetBooking.mechanicId);
      if (mech) {
        const nextCompleted = newStatus === 'completed' ? mech.completedJobs + 1 : mech.completedJobs;
        setMechanics((prev) =>
          prev.map((m) =>
            m.id === mech.id
              ? { ...m, status: 'available', activeBookingId: undefined, completedJobs: nextCompleted }
              : m
          )
        );
        updateMechanicPermanently(mech.id, {
          status: 'available',
          activeBookingId: '',
          completedJobs: nextCompleted
        }).catch(() => {});
      }
    }

    triggerToast(`${bookingId} marked as ${BOOKING_STATUS_META[newStatus].label}.`);
  };

  const handleBulkStatusUpdate = (newStatus: BookingStatus) => {
    selectedBookingIds.forEach((id) => handleUpdateStatus(id, newStatus, 'Bulk updated by Admin'));
    setSelectedBookingIds([]);
  };

  const handleAssignMechanic = (bookingId: string, mechanicId: string) => {
    const mech = mechanics.find((m) => m.id === mechanicId);
    if (!mech) return;

    acknowledgeBookingAlert(bookingId);
    assignMechanicPermanently(bookingId, mech).catch(() => {});
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const historyItem = {
      timestamp,
      status: 'mechanic_assigned' as BookingStatus,
      note: `Assigned to mechanic ${mech.name} (${mech.phone})`,
      updatedBy: adminUser?.name || 'Admin'
    };

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              mechanicId: mech.id,
              mechanicName: mech.name,
              status: 'mechanic_assigned',
              isNew: false,
              history: [...(b.history || []), historyItem]
            }
          : b
      )
    );

    setMechanics((prev) =>
      prev.map((m) => (m.id === mechanicId ? { ...m, status: 'on_job', activeBookingId: bookingId } : m))
    );

    if (selectedBooking?.id === bookingId) {
      setSelectedBooking((prev) =>
        prev
          ? {
              ...prev,
              mechanicId: mech.id,
              mechanicName: mech.name,
              status: 'mechanic_assigned',
              isNew: false,
              history: [...(prev.history || []), historyItem]
            }
          : null
      );
    }

    setShowAssignModal(null);
    triggerToast(`Assigned ${mech.name} to ${bookingId}.`);
  };

  const handleSaveMechanic = (mechanic: Mechanic, isEdit: boolean) => {
    if (isEdit) {
      setMechanics((prev) => prev.map((m) => (m.id === mechanic.id ? mechanic : m)));
      triggerToast(`Updated ${mechanic.name}.`);
    } else {
      setMechanics((prev) => [mechanic, ...prev]);
      triggerToast(`Added mechanic ${mechanic.name}.`);
    }
    saveMechanicPermanently(mechanic).catch(() => {});
  };

  const handleMechanicStatusChange = (mechanicId: string, status: Mechanic['status']) => {
    setMechanics((prev) => prev.map((m) => (m.id === mechanicId ? { ...m, status } : m)));
    updateMechanicPermanently(mechanicId, { status }).catch(() => {});
    triggerToast('Mechanic duty status saved.');
  };

  const handleDeleteMechanic = (mechanicId: string) => {
    setMechanics((prev) => prev.filter((m) => m.id !== mechanicId));
    deleteMechanicPermanently(mechanicId).catch(() => {});
    setConfirmDeleteMechId(null);
    triggerToast('Mechanic removed from fleet.');
  };

  const handleGenerateInvoice = (booking: Booking) => {
    const existing = invoices.find((inv) => inv.bookingId === booking.id);
    if (existing) {
      setShowInvoiceModal(existing);
      return;
    }

    const newInvoice: Invoice = {
      invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      bookingId: booking.id,
      date: booking.date || new Date().toISOString().split('T')[0],
      customerName: booking.customerName,
      phone: booking.phone,
      location: booking.location,
      vehicle: `${booking.vehicleType} - ${booking.brand} ${booking.model}${
        booking.registrationNumber ? ` (${booking.registrationNumber})` : ''
      }`,
      serviceName: booking.serviceType,
      items: [
        {
          description: `${booking.serviceType} (Doorstep Package)`,
          quantity: 1,
          unitPrice: booking.amount,
          total: booking.amount
        },
        {
          description: 'Doorstep Convenience & Inspection Fee',
          quantity: 1,
          unitPrice: 0,
          total: 0
        }
      ],
      subtotal: booking.amount,
      tax: 0,
      total: booking.amount,
      paymentMethod: booking.paymentMethod || 'UPI / GPay',
      paymentStatus: booking.paymentStatus === 'Paid' ? 'Paid' : 'Unpaid'
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    saveInvoicePermanently(newInvoice).catch(() => {});
    setShowInvoiceModal(newInvoice);
  };

  const handleToggleInvoicePaid = (invoice: Invoice) => {
    const nextStatus: Invoice['paymentStatus'] = invoice.paymentStatus === 'Paid' ? 'Unpaid' : 'Paid';
    const updatedInvoice: Invoice = { ...invoice, paymentStatus: nextStatus };

    setInvoices((prev) =>
      prev.map((inv) => (inv.invoiceNumber === invoice.invoiceNumber ? updatedInvoice : inv))
    );
    setShowInvoiceModal((prev) =>
      prev?.invoiceNumber === invoice.invoiceNumber ? updatedInvoice : prev
    );
    saveInvoicePermanently(updatedInvoice).catch(() => {});

    // Keep linked booking payment status in sync
    const linked = bookings.find((b) => b.id === invoice.bookingId);
    if (linked) {
      handleUpdateBooking(
        linked.id,
        {
          paymentStatus: nextStatus,
          advancePaid: nextStatus === 'Paid' ? linked.amount : 0,
          remainingBalance: nextStatus === 'Paid' ? 0 : linked.amount
        },
        `Invoice ${invoice.invoiceNumber} marked ${nextStatus}`
      );
    }
  };

  const handleGenerateJobCard = (booking: Booking) => {
    const existing = jobCards.find((jc) => jc.bookingId === booking.id);
    if (existing) {
      setShowJobCardModal(existing);
      return;
    }

    const newJobCard: JobCard = {
      jobCardNumber: `JC-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      bookingId: booking.id,
      date: booking.date,
      mechanicName: booking.mechanicName || 'Unassigned',
      customerName: booking.customerName,
      phone: booking.phone,
      vehicle: `${booking.vehicleType} - ${booking.brand} ${booking.model}`,
      odometerReading: '18,500 km',
      fuelLevel: 'Half Tank',
      checklist: [
        { item: 'Engine Oil Level & Quality Inspection', checked: true, condition: 'Good' },
        { item: 'Front & Rear Brake Pad / Cable Tension', checked: true, condition: 'Adjusted' },
        { item: 'Drive Chain Slackness & Lubrication', checked: true, condition: 'Adjusted' },
        { item: 'Spark Plug Gap & Ignition Terminal', checked: true, condition: 'Good' },
        { item: 'Air Filter Cleaning & Dust Removal', checked: true, condition: 'Good' },
        { item: 'Battery Voltage & Starter Health', checked: true, condition: 'Good' },
        { item: 'Tyre Pressure Calibration (Cold PSI)', checked: true, condition: 'Adjusted' },
        { item: 'Carburetor / Throttle Body Idle Check', checked: true, condition: 'Good' },
        { item: 'Clutch Lever Free-play & Smoothness', checked: true, condition: 'Adjusted' },
        { item: 'Indicator, Horn & High-Beam Testing', checked: true, condition: 'Good' },
        { item: 'Chassis Bolts, Axle Nuts & Stands', checked: true, condition: 'Good' },
        { item: 'Road Test Drive & Final Cleaning', checked: true, condition: 'Good' }
      ],
      mechanicNotes: booking.customerComplaint
        ? `Complaints addressed: ${booking.customerComplaint}. Vehicle running smooth and tested.`
        : 'General doorstep periodic maintenance completed as per standard 12-point checklist.',
      customerSignOff: false
    };

    setJobCards((prev) => [newJobCard, ...prev]);
    saveJobCardPermanently(newJobCard).catch(() => {});
    setShowJobCardModal(newJobCard);
  };

  const handleSaveJobCard = (updated: JobCard) => {
    setJobCards((prev) =>
      prev.map((jc) => (jc.jobCardNumber === updated.jobCardNumber ? updated : jc))
    );
    setShowJobCardModal(updated);
    saveJobCardPermanently(updated).catch(() => {});
    triggerToast(`Job Card ${updated.jobCardNumber} saved.`);
  };

  const handleSimulateNewBooking = () => {
    const randomId = `ID-${Math.floor(11100 + Math.random() * 800)}`;
    const mockCandidates = [
      {
        name: 'Arun Varma',
        phone: '+91 98452 11980',
        loc: 'Indiranagar, Bengaluru',
        bike: 'Royal Enfield Classic 350',
        svc: 'Royal Enfield 350cc–500cc General Service with Engine Oil (₹2,399/-)',
        amt: 2399
      },
      {
        name: 'Siddharth Nair',
        phone: '+91 99002 55410',
        loc: 'Koramangala, Bengaluru',
        bike: 'Royal Enfield Interceptor 650',
        svc: 'Royal Enfield 650 cc General Service with Engine Oil Twin (₹3,999)',
        amt: 3999
      },
      {
        name: 'Sneha Rao',
        phone: '+91 97422 66311',
        loc: 'Koramangala, Bengaluru',
        bike: 'Yamaha FZ-S',
        svc: 'General Service with Engine Oil (₹1,349)',
        amt: 1349
      },
      {
        name: 'Kiran Deep',
        phone: '+91 96118 44023',
        loc: 'Whitefield, Bengaluru',
        bike: 'TVS Jupiter 125',
        svc: 'Basic General Service (₹699)',
        amt: 699
      },
      {
        name: 'Vikram Seth',
        phone: '+91 98860 32145',
        loc: 'HSR Layout, Bengaluru',
        bike: 'Honda Activa 6G',
        svc: 'Jump Start Service (₹449)',
        amt: 449
      },
      {
        name: 'Meera Menon',
        phone: '+91 98451 77230',
        loc: 'BTM Layout, Bengaluru',
        bike: 'Suzuki Access 125',
        svc: 'Puncture Repair (₹599)',
        amt: 599
      }
    ];
    const picked = mockCandidates[Math.floor(Math.random() * mockCandidates.length)];

    const simulatedBooking: Booking = {
      id: randomId,
      customerName: picked.name,
      phone: picked.phone,
      location: picked.loc,
      addressDetails: picked.loc,
      googleMapsUrl: `https://maps.google.com/?q=${encodeURIComponent(picked.loc)}`,
      vehicleType: picked.bike.includes('Jupiter') ? 'Scooter' : 'Bike',
      brand: picked.bike.split(' ')[0],
      model: picked.bike.split(' ').slice(1).join(' '),
      serviceType: picked.svc,
      date: new Date().toISOString().split('T')[0],
      time: '11:00 AM',
      amount: picked.amt,
      advancePaid: 0,
      remainingBalance: picked.amt,
      paymentMethod: 'UPI / GPay',
      paymentStatus: 'Unpaid',
      status: 'pending',
      createdAt: new Date().toISOString(),
      isNew: true,
      history: [
        {
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          status: 'pending',
          note: 'Simulated incoming doorstep booking',
          updatedBy: 'Alert Simulator'
        }
      ]
    };

    knownBookingIdsRef.current.add(simulatedBooking.id);
    setBookings((prev) => [simulatedBooking, ...prev]);
    createAlertForBooking(simulatedBooking);
  };

  // Exports
  const handleExportCSV = (subset?: Booking[]) => {
    const source = subset && subset.length > 0 ? subset : filteredBookings;
    const headers = [
      'Booking ID',
      'Customer Name',
      'Phone',
      'Location',
      'Vehicle Type',
      'Brand',
      'Model',
      'Reg Number',
      'Service Type',
      'Date',
      'Time',
      'Mechanic',
      'Amount (INR)',
      'Paid',
      'Balance',
      'Payment Method',
      'Payment Status',
      'Status',
      'Complaint'
    ];

    const rows = source.map((b) => [
      `"${b.id}"`,
      `"${b.customerName}"`,
      `"${b.phone}"`,
      `"${b.location}"`,
      `"${b.vehicleType}"`,
      `"${b.brand}"`,
      `"${b.model}"`,
      `"${b.registrationNumber || ''}"`,
      `"${b.serviceType}"`,
      `"${b.date}"`,
      `"${b.time}"`,
      `"${b.mechanicName || 'Unassigned'}"`,
      b.amount,
      b.advancePaid,
      b.remainingBalance,
      `"${b.paymentMethod}"`,
      `"${b.paymentStatus}"`,
      `"${b.status}"`,
      `"${(b.customerComplaint || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `YES_BIKE_BOOKINGS_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerToast(`Exported ${source.length} bookings to CSV.`);
  };

  const handleExportJSONBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      businessSettings,
      bookings,
      mechanics,
      invoices,
      jobCards,
      servicePackages
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `YES_BIKE_BACKUP_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    triggerToast('Full JSON backup downloaded.');
  };

  const handleSaveBusinessSettings = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem('yesbike_admin_business_settings', JSON.stringify(businessSettings));
    } catch {
      // ignore
    }
    triggerToast('Business configuration saved.');
  };

  const renderStatusBadge = (status: BookingStatus) => {
    const meta = BOOKING_STATUS_META[status];
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold border whitespace-nowrap ${meta.badgeClass}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
        {meta.label}
      </span>
    );
  };

  if (!adminUser) {
    return (
      <div className={adminTheme === 'light' ? 'admin-white-theme' : ''}>
        <AdminLogin
          onLoginSuccess={(user) => setAdminUser(user)}
          onReturnToHome={onReturnToHome}
        />
      </div>
    );
  }

  // Grouped Sidebar Navigation
  const navGroups: {
    label: string;
    items: { id: AdminTab; label: string; icon: React.ReactNode; count?: number; urgent?: boolean }[];
  }[] = [
    {
      label: 'Operations',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        {
          id: 'all_bookings',
          label: 'All Bookings',
          icon: <CalendarCheck className="w-4 h-4" />,
          count: bookings.length
        },
        {
          id: 'new_bookings',
          label: 'New Inbox',
          icon: <Clock className="w-4 h-4" />,
          count: stats.pendingBookings + stats.newBookings > 0 ? stats.newBookings || stats.pendingBookings : 0,
          urgent: stats.newBookings > 0
        },
        {
          id: 'notifications',
          label: 'Live Alerts',
          icon: <Bell className="w-4 h-4" />,
          count: unreadAlertsCount > 0 ? unreadAlertsCount : alerts.length,
          urgent: unreadAlertsCount > 0
        }
      ]
    },
    {
      label: 'Fleet & CRM',
      items: [
        {
          id: 'mechanics',
          label: 'Mechanics',
          icon: <UserCheck className="w-4 h-4" />,
          count: stats.availableMechanics
        },
        {
          id: 'customers',
          label: 'Customers',
          icon: <Users className="w-4 h-4" />,
          count: dynamicCustomers.length
        },
        { id: 'services', label: 'Services & Tariffs', icon: <Tag className="w-4 h-4" /> }
      ]
    },
    {
      label: 'Billing & Records',
      items: [
        {
          id: 'invoices',
          label: 'Invoices',
          icon: <Receipt className="w-4 h-4" />,
          count: invoices.length
        },
        {
          id: 'job_cards',
          label: 'Job Cards',
          icon: <FileCheck2 className="w-4 h-4" />,
          count: jobCards.length
        },
        { id: 'qr_records', label: 'QR Service Tags', icon: <QrCode className="w-4 h-4" /> },
        { id: 'reports', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> }
      ]
    },
    {
      label: 'System',
      items: [{ id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> }]
    }
  ];

  const handleSelectNav = (tab: AdminTab) => {
    setMobileNavOpen(false);
    startTransition(() => {
      setActiveTab(tab);
      if (tab === 'all_bookings') setFilterStatus('all');
    });
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between">
      <div className="p-4 space-y-6 overflow-y-auto">
        {/* Brand Block (Sidebar Header) */}
        <div className="flex items-center justify-between px-1.5 py-0.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FFC107] text-black font-black flex items-center justify-center text-sm tracking-tight shrink-0 shadow-xs">
              YB
            </div>
            <div className="leading-tight">
              <div className="font-bold text-white text-[13px] tracking-tight">YES BIKE SERVICE</div>
              <div className="text-[11px] text-zinc-400">Bengaluru Dispatch</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="md:hidden p-1.5 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              <div className="px-3 pb-0.5 text-[11px] font-semibold tracking-wide text-zinc-500">
                {group.label}
              </div>
              {group.items.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`w-full flex items-center justify-between px-3 md:px-3.5 py-2 md:py-2.5 rounded-xl text-[13px] transition-all duration-150 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] ${
                      isActive
                        ? 'bg-[#FFC107] text-black font-bold shadow-[0_4px_14px_rgba(255,193,7,0.28)] ring-1 ring-amber-500/40'
                        : 'text-zinc-400 font-medium hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.count === 'number' && item.count > 0 && (
                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          item.urgent && !isActive
                            ? 'px-1.5 py-0.5 rounded-md bg-red-500 text-white font-bold text-[10px]'
                            : isActive
                            ? 'font-bold text-black/80'
                            : 'font-medium text-zinc-500'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="flex items-center gap-2.5 px-1.5">
          {adminUser.avatarUrl ? (
            <img
              src={adminUser.avatarUrl}
              alt={adminUser.name}
              className="w-8 h-8 rounded-full border border-[#FFC107]/50 shrink-0 object-cover"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-[#FFC107]/15 border border-[#FFC107]/35 text-[#FFC107] font-bold text-xs flex items-center justify-center shrink-0">
              {adminUser.email ? adminUser.email[0].toUpperCase() : 'A'}
            </div>
          )}
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{adminUser.email}</div>
            <div className="text-[11px] text-zinc-500">
              {adminUser.role === 'super_admin' ? 'Master Admin' : 'Dispatcher'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onReturnToHome}
            className="h-9 flex items-center justify-center gap-1.5 px-2.5 rounded-xl bg-[#0B0B0D] hover:bg-white/10 border border-white/10 hover:border-[#FFC107]/45 text-[11px] font-semibold text-zinc-300 hover:text-white shadow-2xs transition-all duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#FFC107] shrink-0" />
            <span>Website</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="h-9 flex items-center justify-center gap-1.5 px-2.5 rounded-xl bg-[#0B0B0D] hover:bg-red-500/15 border border-white/10 hover:border-red-500/45 text-[11px] font-semibold text-zinc-300 hover:text-red-400 shadow-2xs transition-all duration-150 active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  // Memoized Filtered Mechanics
  const visibleMechanics = useMemo(() => {
    const zoneFilter = mechanicZoneFilter === 'all' ? '' : mechanicZoneFilter.toLowerCase();
    const q = activeTab === 'mechanics' ? deferredSearchQuery.trim().toLowerCase() : '';
    return mechanics.filter((m) => {
      if (zoneFilter && !m.assignedArea.toLowerCase().includes(zoneFilter)) return false;
      if (q) {
        return (
          m.name.toLowerCase().includes(q) ||
          m.assignedArea.toLowerCase().includes(q) ||
          m.phone.toLowerCase().includes(q) ||
          m.specialties.some((s) => s.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [mechanics, mechanicZoneFilter, activeTab, deferredSearchQuery]);

  // Memoized Filtered Invoices & Paid Total
  const { visibleInvoices, paidInvoicesTotal } = useMemo(() => {
    const q = activeTab === 'invoices' ? deferredSearchQuery.trim().toLowerCase() : '';
    let paidSum = 0;
    const filtered: Invoice[] = [];
    for (let i = 0; i < invoices.length; i++) {
      const inv = invoices[i];
      if (inv.paymentStatus === 'Paid') paidSum += inv.total;
      if (invoiceStatusFilter !== 'all' && inv.paymentStatus !== invoiceStatusFilter) continue;
      if (q) {
        const hit =
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.bookingId.toLowerCase().includes(q) ||
          inv.customerName.toLowerCase().includes(q) ||
          inv.vehicle.toLowerCase().includes(q);
        if (!hit) continue;
      }
      filtered.push(inv);
    }
    return { visibleInvoices: filtered, paidInvoicesTotal: paidSum };
  }, [invoices, invoiceStatusFilter, activeTab, deferredSearchQuery]);

  // O(N+M) Set lookups instead of O(N*M) nested .some()
  const bookingsWithoutInvoice = useMemo(() => {
    const invoicedIds = new Set<string>();
    for (let i = 0; i < invoices.length; i++) invoicedIds.add(invoices[i].bookingId);
    return bookings.filter((b) => b.status !== 'cancelled' && !invoicedIds.has(b.id));
  }, [bookings, invoices]);

  const bookingsWithoutJobCard = useMemo(() => {
    const jobCardIds = new Set<string>();
    for (let i = 0; i < jobCards.length; i++) jobCardIds.add(jobCards[i].bookingId);
    return bookings.filter((b) => b.status !== 'cancelled' && !jobCardIds.has(b.id));
  }, [bookings, jobCards]);

  return (
    <div
      className={`${
        adminTheme === 'light' ? 'admin-white-theme ' : ''
      }min-h-[100dvh] bg-[#0B0B0D] text-white flex font-sans antialiased selection:bg-[#FFC107] selection:text-black`}
    >
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 lg:w-64 bg-[#141417] border-r border-white/10 flex-col shrink-0 sticky top-0 h-[100dvh]">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#141417] border-r border-white/10 h-full overflow-y-auto">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Contextual Frosted Top Bar */}
        <header className="h-14 sm:h-16 bg-[#141417]/90 backdrop-blur-md border-b border-white/10 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-[#0B0B0D] border border-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-zinc-500">
                <span className="hidden sm:inline font-medium">Operations</span>
                <span className="hidden sm:inline text-zinc-600">/</span>
                <span className="text-xs sm:text-sm font-bold text-white tracking-tight truncate">
                  {TAB_TITLES[activeTab]}
                </span>
              </div>
            </div>
          </div>

          {/* Search + Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Global Search */}
            <div className="relative hidden lg:block w-64 xl:w-72">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search bookings, phones, bikes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0B0B0D] border border-white/10 rounded-xl pl-8.5 pr-8 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFC107]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="hidden xl:inline-flex items-center justify-center w-5 h-5 rounded-md border border-white/10 bg-white/5 text-[10px] font-mono text-zinc-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                  /
                </kbd>
              )}
            </div>

            {/* Active Ringing Silence Button */}
            {ringingIds.length > 0 && (
              <button
                type="button"
                onClick={() => acknowledgeBookingAlert()}
                className="h-9 sm:h-10 inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold shadow-[0_2px_12px_rgba(239,68,68,0.35)] transition-all duration-150 active:scale-[0.97] cursor-pointer animate-pulse whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                title="Acknowledge and stop the repeating booking ringtone"
              >
                <BellRing className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Silence Ring ({ringingIds.length})</span>
                <span className="sm:hidden">Stop ({ringingIds.length})</span>
              </button>
            )}

            {/* First-Interaction Audio Unlock Prompt (browser autoplay policy) */}
            {!audioUnlocked && soundConfig.enabled && ringingIds.length === 0 && (
              <button
                type="button"
                onClick={() => void handleUnlockAudio()}
                className="h-9 sm:h-10 inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-[#FFC107]/15 hover:bg-[#FFC107]/25 border border-[#FFC107]/45 text-[#FFC107] text-xs font-bold shadow-2xs transition-all duration-150 active:scale-[0.97] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                title="Browsers require one click before booking ringtones can autoplay"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Enable Sound</span>
              </button>
            )}

            {/* Theme Toggle (White / Dark) */}
            <button
              type="button"
              onClick={() => setAdminTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl bg-[#0B0B0D] hover:bg-white/10 border border-white/10 hover:border-[#FFC107]/45 text-zinc-400 hover:text-white shadow-2xs transition-all duration-150 active:scale-[0.96] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
              title={adminTheme === 'light' ? 'Switch to dark mode' : 'Switch to white mode'}
              aria-label={adminTheme === 'light' ? 'Switch to dark mode' : 'Switch to white mode'}
            >
              {adminTheme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-[#FFC107]" />}
            </button>

            {/* Sound Control + Auto Alert ON/OFF */}
            <div className="relative flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const next = !soundConfig.enabled;
                  if (next) void soundService.unlockAudio();
                  handleUpdateSoundConfig({ enabled: next });
                  triggerToast(`Auto Alert turned ${next ? 'ON' : 'OFF'}.`);
                }}
                className={`hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  soundConfig.enabled
                    ? 'bg-emerald-500/12 hover:bg-emerald-500/20 border-emerald-500/35 text-emerald-300'
                    : 'bg-[#0B0B0D] hover:bg-white/10 border-white/10 text-zinc-400 hover:text-white'
                }`}
                title="Toggle automatic ringtone alerts when a new booking arrives"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    soundConfig.enabled ? 'bg-emerald-500' : 'bg-zinc-500'
                  }`}
                />
                <span>Sound {soundConfig.enabled ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowSoundMenu(!showSoundMenu);
                  setShowNotificationCenter(false);
                }}
                className={`min-w-[40px] min-h-[40px] rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-1.5 text-xs font-semibold ${
                  soundConfig.enabled
                    ? 'bg-[#0B0B0D] border-[#FFC107]/40 text-[#FFC107]'
                    : 'bg-[#0B0B0D] border-white/10 text-zinc-500 hover:text-white'
                }`}
                title="Live Booking Alert Ringtone Settings"
              >
                {soundConfig.enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              {showSoundMenu && (
                <div className="fixed inset-x-3 top-16 sm:inset-x-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-80 max-h-[calc(100dvh-5rem)] overflow-y-auto bg-[#141417] border border-white/15 rounded-xl shadow-2xl z-50 p-4 space-y-3.5">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <div>
                      <span className="text-xs font-black text-white uppercase tracking-wider block">
                        Booking Alert Ringtone
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400">
                        {BOOKING_RINGTONE_FILE}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowSoundMenu(false)}
                      className="text-zinc-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white block">
                        Auto Alert ({soundConfig.enabled ? 'ON' : 'OFF'})
                      </span>
                      <span className="text-[10px] text-zinc-400">Instant ring on new bookings</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = !soundConfig.enabled;
                        if (next) void soundService.unlockAudio();
                        handleUpdateSoundConfig({ enabled: next });
                      }}
                      className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                        soundConfig.enabled ? 'bg-[#FFC107]' : 'bg-zinc-700'
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-black transition-transform absolute top-1 ${
                          soundConfig.enabled ? 'left-6' : 'left-1'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="space-y-1.5 pt-0.5">
                    <label className="flex items-center justify-between gap-2 text-[11px] text-zinc-200 cursor-pointer">
                      <span>Repeat until acknowledged</span>
                      <input
                        type="checkbox"
                        checked={soundConfig.repeatUntilAck}
                        onChange={(e) =>
                          handleUpdateSoundConfig({ repeatUntilAck: e.target.checked })
                        }
                        className="w-3.5 h-3.5 accent-[#FFC107] cursor-pointer"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 text-[11px] text-zinc-200 cursor-pointer">
                      <span>Different chime per booking</span>
                      <input
                        type="checkbox"
                        checked={soundConfig.varyPerBooking}
                        onChange={(e) =>
                          handleUpdateSoundConfig({ varyPerBooking: e.target.checked })
                        }
                        className="w-3.5 h-3.5 accent-[#FFC107] cursor-pointer shrink-0"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 text-[11px] text-zinc-200 cursor-pointer">
                      <span className="leading-tight">Voice alert (3 chimes → Voice → 2 chimes)</span>
                      <input
                        type="checkbox"
                        checked={soundConfig.voiceAnnounce}
                        onChange={(e) =>
                          handleUpdateSoundConfig({ voiceAnnounce: e.target.checked })
                        }
                        className="w-3.5 h-3.5 accent-[#FFC107] cursor-pointer shrink-0"
                      />
                    </label>
                    {soundConfig.voiceAnnounce && (
                      <div className="mt-1.5 p-2 rounded-lg bg-[#0B0B0D] border border-white/10 space-y-2">
                        <div>
                          <div className="text-[10px] font-semibold text-zinc-400 mb-1">
                            Voice Script
                          </div>
                          <div className="grid grid-cols-2 gap-1">
                            {(
                              [
                                { id: 'recommended', label: 'Recommended ★' },
                                { id: 'sequence', label: 'Quick Voice' },
                                { id: 'short', label: 'Short Repeat' },
                                { id: 'full', label: 'Full Alert' }
                              ] as Array<{ id: VoiceAlertScript; label: string }>
                            ).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  handleUpdateSoundConfig({ voiceScript: item.id });
                                  soundService.previewVoiceAlert(item.id, soundConfig.voiceGender);
                                }}
                                className={`px-2 py-1 rounded text-[10px] font-bold border transition-colors cursor-pointer truncate ${
                                  soundConfig.voiceScript === item.id
                                    ? 'bg-[#FFC107]/15 border-[#FFC107] text-[#FFC107]'
                                    : 'bg-[#141417] border-white/10 text-zinc-400 hover:text-white'
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-semibold text-zinc-400 mb-1">
                            Voice Style
                          </div>
                          <div className="grid grid-cols-3 gap-1">
                            {(
                              [
                                { id: 'female', label: 'Female' },
                                { id: 'male', label: 'Male' },
                                { id: 'auto', label: 'Auto' }
                              ] as Array<{ id: VoiceAlertGender; label: string }>
                            ).map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  handleUpdateSoundConfig({ voiceGender: item.id });
                                  soundService.previewVoiceAlert(soundConfig.voiceScript, item.id);
                                }}
                                className={`px-1.5 py-1 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                                  soundConfig.voiceGender === item.id
                                    ? 'bg-[#FFC107]/15 border-[#FFC107] text-[#FFC107]'
                                    : 'bg-[#141417] border-white/10 text-zinc-400 hover:text-white'
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'chime_sequence', name: '3+Voice+2 ★', full: true },
                      { id: 'baby_ringtone', name: '🎵 Baby Ringtone', full: true },
                      { id: 'two_tone', name: 'Ding-Dong ×2', full: false },
                      { id: 'doorstep', name: 'Classic Bell', full: false },
                      { id: 'arpeggio', name: 'Arpeggio', full: false },
                      { id: 'dispatch', name: 'Express Alert', full: false }
                    ].map((tone) => (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => {
                          handleUpdateSoundConfig({ tone: tone.id as AlertSoundTone });
                          handleTestSound(tone.id as AlertSoundTone);
                        }}
                        className={`${tone.full ? 'col-span-2' : ''} px-2.5 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-between border cursor-pointer ${
                          soundConfig.tone === tone.id
                            ? 'bg-[#FFC107]/15 border-[#FFC107] text-[#FFC107]'
                            : 'bg-[#0B0B0D] border-white/10 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <span className="truncate">{tone.name}</span>
                        {soundConfig.tone === tone.id && <Check className="w-3 h-3 shrink-0" />}
                      </button>
                    ))}
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                      <span>Volume</span>
                      <span className="font-mono text-white tabular-nums">
                        {Math.round(soundConfig.volume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.05"
                      value={soundConfig.volume}
                      onChange={(e) => handleUpdateSoundConfig({ volume: parseFloat(e.target.value) })}
                      className="w-full accent-[#FFC107] cursor-pointer"
                    />
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleTestSound()}
                      className="flex-1 py-2 rounded-lg bg-[#FFC107] hover:bg-amber-300 text-black font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-black" />
                      <span>Test Ringtone</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleTestUrgentSound}
                      className="px-2.5 py-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/35 text-red-300 font-bold text-[11px] cursor-pointer shrink-0"
                      title={`Preview urgent ringtone (${URGENT_RINGTONE_FILE})`}
                    >
                      Urgent
                    </button>
                    {(ringingIds.length > 0 || soundConfig.tone === 'baby_ringtone') && (
                      <button
                        type="button"
                        onClick={() => acknowledgeBookingAlert()}
                        className="px-2.5 py-2 rounded-lg bg-red-500 hover:bg-red-400 text-white font-black text-xs cursor-pointer shrink-0"
                      >
                        Stop
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Live Alerts Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotificationCenter(!showNotificationCenter);
                  setShowSoundMenu(false);
                }}
                className={`relative min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                  unreadAlertsCount > 0
                    ? 'bg-[#0B0B0D] border-[#FFC107]/45 text-[#FFC107]'
                    : 'bg-[#0B0B0D] border-white/10 text-zinc-400 hover:text-white'
                }`}
                title="Live Booking Alerts"
              >
                <Bell className="w-4 h-4" />
                {unreadAlertsCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-[10px] font-black flex items-center justify-center text-white ring-2 ring-[#141417] font-mono tabular-nums">
                    {unreadAlertsCount}
                  </span>
                )}
              </button>

              {showNotificationCenter && (
                <div className="fixed inset-x-3 top-16 sm:inset-x-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 sm:w-96 max-h-[calc(100dvh-5rem)] flex flex-col bg-[#141417] border border-white/15 rounded-2xl shadow-2xl z-50 overflow-hidden">
                  <div className="px-4 py-3 bg-[#0B0B0D] border-b border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span className="text-xs font-black text-white uppercase tracking-wider">
                        Live Alerts
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px]">
                      <button
                        type="button"
                        onClick={() => acknowledgeBookingAlert()}
                        className="text-[#FFC107] hover:underline font-semibold cursor-pointer"
                      >
                        Read all
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowNotificationCenter(false)}
                        className="text-zinc-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {desktopPermission === 'default' && (
                    <div className="px-3.5 py-2.5 bg-[#FFC107]/10 border-b border-[#FFC107]/25 flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2 text-zinc-200 leading-tight">
                        <BellRing className="w-3.5 h-3.5 text-[#FFC107] shrink-0" />
                        <span>Get alerts even when this tab is in the background.</span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRequestDesktopPermission}
                        className="px-2.5 py-1 rounded-md bg-[#FFC107] hover:bg-amber-300 text-black font-black shrink-0 cursor-pointer"
                      >
                        Enable
                      </button>
                    </div>
                  )}

                  {desktopPermission === 'denied' && (
                    <div className="px-3.5 py-2 bg-red-500/10 border-b border-red-500/25 text-[11px] text-red-300 leading-tight">
                      Browser alerts are blocked. Click the lock icon in your address bar to allow notifications.
                    </div>
                  )}

                  <div className="px-3 py-2 border-b border-white/10 flex items-center gap-1.5 text-[11px]">
                    {(
                      [
                        { id: 'all', label: `All (${alerts.length})` },
                        { id: 'unread', label: `Unread (${unreadAlertsCount})` },
                        { id: 'bookings', label: 'Bookings' }
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setAlertsDropdownFilter(f.id)}
                        className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${
                          alertsDropdownFilter === f.id
                            ? 'bg-[#FFC107] text-black'
                            : 'text-zinc-400 hover:text-white bg-[#0B0B0D]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex-1 min-h-0 max-h-80 overflow-y-auto p-2 space-y-1.5">
                    {alerts
                      .filter((a) => {
                        if (alertsDropdownFilter === 'unread') return !a.read;
                        if (alertsDropdownFilter === 'bookings') return a.type === 'new_booking';
                        return true;
                      })
                      .map((alert) => {
                        const rel = bookings.find((b) => b.id === alert.bookingId);
                        return (
                          <div
                            key={alert.id}
                            className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                              alert.read
                                ? 'bg-[#0B0B0D]/70 border-white/5'
                                : 'bg-[#0B0B0D] border-[#FFC107]/40'
                            }`}
                          >
                            {alert.type === 'new_booking' && (
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[9px] font-black uppercase tracking-widest text-zinc-400">
                                  {ADMIN_NEW_BOOKING_ALERT.brand}
                                </span>
                                <span className="text-[10px] text-zinc-500 shrink-0">{alert.time}</span>
                              </div>
                            )}
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="font-black uppercase tracking-wider text-[#FFC107] text-[10px]">
                                  {alert.type === 'new_booking' ? ADMIN_NEW_BOOKING_ALERT.title : alert.title}
                                </span>
                                {alert.bookingId && (
                                  <span className="font-mono font-semibold text-zinc-400 text-[10px]">
                                    {alert.bookingId}
                                  </span>
                                )}
                              </div>
                              {alert.type !== 'new_booking' && (
                                <span className="text-[10px] text-zinc-500 shrink-0">{alert.time}</span>
                              )}
                            </div>
                            {alert.type === 'new_booking' ? (
                              <div className="space-y-1">
                                <p className="font-bold text-white text-[11px] leading-snug">
                                  {ADMIN_NEW_BOOKING_ALERT.subtitle}
                                </p>
                                <div className="space-y-0.5 text-[11px] text-zinc-300 leading-snug">
                                  <p className="truncate">
                                    <span className="text-zinc-500">Customer:</span>{' '}
                                    <span className="font-semibold text-white">{alert.customerName}</span>
                                  </p>
                                  <p className="truncate">
                                    <span className="text-zinc-500">Service:</span>{' '}
                                    <span className="text-zinc-200">{alert.service}</span>
                                  </p>
                                  <p className="truncate">
                                    <span className="text-zinc-500">Location:</span>{' '}
                                    <span className="text-zinc-200">{alert.location}</span>
                                  </p>
                                </div>
                                <p className="text-[10px] text-zinc-500 pt-0.5">
                                  {ADMIN_NEW_BOOKING_ALERT.footer}
                                </p>
                              </div>
                            ) : (
                              <p className="font-semibold text-white leading-snug">{alert.message}</p>
                            )}
                            <div className="flex items-center justify-between pt-1">
                              <div className="flex items-center gap-1.5">
                                {rel && (
                                  <>
                                    {rel.status === 'pending' && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          handleUpdateStatus(rel.id, 'accepted', 'Accepted via Admin Notification Center');
                                          setAlerts((prev) =>
                                            prev.map((x) => (x.id === alert.id ? { ...x, read: true } : x))
                                          );
                                          setShowNotificationCenter(false);
                                        }}
                                        className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-[11px] font-bold shadow-2xs transition-all active:scale-95 cursor-pointer"
                                      >
                                        Accept
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedBooking(rel);
                                        setAlerts((prev) =>
                                          prev.map((x) => (x.id === alert.id ? { ...x, read: true } : x))
                                        );
                                        setShowNotificationCenter(false);
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-[#FFC107] hover:bg-amber-300 text-black text-[11px] font-bold shadow-2xs transition-all active:scale-95 cursor-pointer"
                                    >
                                      Inspect
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setShowAssignModal(rel);
                                        setAlerts((prev) =>
                                          prev.map((x) => (x.id === alert.id ? { ...x, read: true } : x))
                                        );
                                        setShowNotificationCenter(false);
                                      }}
                                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-white text-[11px] font-semibold transition-all active:scale-95 cursor-pointer"
                                    >
                                      Assign
                                    </button>
                                  </>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => setAlerts((prev) => prev.filter((x) => x.id !== alert.id))}
                                className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                                title="Dismiss"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    {alerts.length === 0 && (
                      <div className="py-8 text-center text-xs text-zinc-500">No active alerts.</div>
                    )}
                  </div>

                  <div className="p-2.5 bg-[#0B0B0D] border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('notifications');
                        setShowNotificationCenter(false);
                      }}
                      className="w-full h-9 rounded-xl bg-white/5 hover:bg-[#FFC107] hover:text-black border border-white/10 hover:border-[#FFC107] text-xs font-bold text-white transition-all duration-150 active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                    >
                      <Radio className="w-3.5 h-3.5" />
                      <span>Open Live Alerts Hub</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Primary CTA: New Walk-in / Phone Booking */}
            <button
              type="button"
              onClick={() => {
                setPreselectedPkg(null);
                setShowNewBookingModal(true);
              }}
              className="h-9 sm:h-10 inline-flex items-center gap-1.5 px-3 sm:px-4 rounded-xl bg-[#FFC107] hover:bg-amber-300 text-black font-bold text-xs sm:text-[13px] border border-amber-500/50 shadow-[0_2px_10px_rgba(255,193,7,0.3)] hover:shadow-[0_4px_16px_rgba(255,193,7,0.42)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="hidden min-[400px]:inline">New Booking</span>
              <span className="min-[400px]:hidden">New</span>
            </button>
          </div>
        </header>

        {/* Action Feedback Toast */}
        {actionToast && (
          <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-5 left-3 right-3 sm:left-auto sm:right-5 sm:max-w-sm z-50 px-4 py-3 rounded-2xl bg-[#141417] border border-[#FFC107]/45 text-xs font-semibold text-white shadow-2xl flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#FFC107] shrink-0" />
            <span>{actionToast}</span>
          </div>
        )}

        {/* Floating Live Incoming Booking Alert Banner */}
        {newBookingToast && (() => {
          const isUrgentToast = detectBookingPriority(newBookingToast) === 'urgent';
          const isToastRinging = ringingIds.includes(newBookingToast.id);
          return (
          <div
            className={`fixed top-16 sm:top-20 left-3 right-3 sm:left-auto sm:right-6 z-50 max-w-md sm:w-full max-h-[calc(100dvh-5rem)] overflow-y-auto bg-[#141417] border rounded-2xl shadow-2xl ${
              isUrgentToast ? 'border-red-500/70' : 'border-[#FFC107]/60'
            }`}
          >
            <div className={`h-1 w-full ${isUrgentToast ? 'bg-red-500' : 'bg-[#FFC107]'}`} />
            <div className="p-4 sm:p-5 flex items-start gap-3.5">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                  isUrgentToast ? 'bg-red-500 text-white' : 'bg-[#FFC107] text-black'
                } ${isToastRinging ? 'animate-bounce' : ''}`}
              >
                <BellRing className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold tracking-wide text-zinc-400 truncate">
                    {ADMIN_NEW_BOOKING_ALERT.eyebrow}
                  </span>
                  <button
                    type="button"
                    onClick={() => acknowledgeBookingAlert(newBookingToast.id)}
                    className="p-1 -mr-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    title="Acknowledge and silence alert"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2 min-w-0 mt-0.5">
                  <span
                    className={`text-base font-extrabold tracking-tight truncate ${
                      isUrgentToast ? 'text-red-400' : 'text-[#FFC107]'
                    }`}
                  >
                    {isUrgentToast
                      ? ADMIN_NEW_BOOKING_ALERT.urgentTitle
                      : ADMIN_NEW_BOOKING_ALERT.title}
                  </span>
                  {isUrgentToast && (
                    <span className="px-1.5 py-0.5 rounded-md bg-red-500/15 border border-red-500/35 text-[10px] font-bold text-red-300 shrink-0">
                      Urgent
                    </span>
                  )}
                  {isToastRinging && (
                    <span className="px-1.5 py-0.5 rounded-md bg-red-500/15 border border-red-500/35 text-[10px] font-bold text-red-300 animate-pulse shrink-0">
                      Ringing
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed mt-1">
                  {isUrgentToast
                    ? ADMIN_NEW_BOOKING_ALERT.urgentSubtitle
                    : ADMIN_NEW_BOOKING_ALERT.subtitle}
                </p>

                <div className="mt-3 pt-2.5 border-t border-white/10 space-y-1.5 text-xs">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="text-zinc-500 font-medium w-16 shrink-0">Customer</span>
                    <span className="font-semibold text-white truncate">
                      {newBookingToast.customerName}
                    </span>
                  </div>
                  {newBookingToast.phone && (
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="text-zinc-500 font-medium w-16 shrink-0">Phone</span>
                      <span className="font-mono font-semibold text-[#FFC107] tabular-nums truncate">
                        {newBookingToast.phone}
                      </span>
                    </div>
                  )}
                  {(newBookingToast.brand || newBookingToast.model) && (
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span className="text-zinc-500 font-medium w-16 shrink-0">Vehicle</span>
                      <span className="text-zinc-200 font-medium truncate">
                        {newBookingToast.brand} {newBookingToast.model}
                      </span>
                    </div>
                  )}
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="text-zinc-500 font-medium w-16 shrink-0">Service</span>
                    <span className="text-zinc-200 font-medium truncate">
                      {newBookingToast.serviceType}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="text-zinc-500 font-medium w-16 shrink-0">Location</span>
                    <span className="text-zinc-200 font-medium truncate">
                      {newBookingToast.location}
                    </span>
                  </div>
                </div>

                <p className="mt-3 pt-2 border-t border-white/5 flex items-center justify-between gap-2 text-[10px] font-medium text-zinc-400">
                  <span className="flex items-center gap-1.5 min-w-0">
                    <Volume2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isUrgentToast ? 'text-red-400' : 'text-[#FFC107]'
                      }`}
                    />
                    <span className="truncate">
                      {isUrgentToast
                        ? ADMIN_NEW_BOOKING_ALERT.urgentFooter
                        : ADMIN_NEW_BOOKING_ALERT.footer}
                    </span>
                  </span>
                  {soundConfig.varyPerBooking && !isUrgentToast && (
                    <span className="font-mono text-[10px] text-zinc-500 shrink-0">
                      {soundService.getBookingVariantLabel(newBookingToast.id)}
                    </span>
                  )}
                </p>

                <div className="mt-3 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                  {isToastRinging && (
                    <button
                      type="button"
                      onClick={() => acknowledgeBookingAlert(newBookingToast.id)}
                      className="col-span-2 sm:col-span-1 h-9 px-3.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold shadow-[0_2px_10px_rgba(239,68,68,0.35)] active:scale-[0.97] cursor-pointer transition-all text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      Acknowledge &amp; Silence
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      handleUpdateStatus(newBookingToast.id, 'accepted', 'Accepted via Live Alert Banner');
                      acknowledgeBookingAlert(newBookingToast.id);
                    }}
                    className="h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs active:scale-[0.97] cursor-pointer transition-all text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    Accept Booking
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBooking(newBookingToast);
                      acknowledgeBookingAlert(newBookingToast.id);
                    }}
                    className="h-9 px-3.5 rounded-xl bg-[#FFC107] hover:bg-amber-300 text-black text-xs font-bold border border-amber-500/40 shadow-xs active:scale-[0.97] cursor-pointer transition-all text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                  >
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAssignModal(newBookingToast);
                      acknowledgeBookingAlert(newBookingToast.id);
                    }}
                    className="h-9 px-3.5 rounded-xl bg-[#0B0B0D] hover:bg-white/10 border border-white/10 hover:border-[#FFC107]/45 text-white text-xs font-semibold active:scale-[0.97] cursor-pointer transition-all text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                  >
                    Assign
                  </button>
                  <a
                    href={buildMechanicWhatsAppUrl(
                      newBookingToast,
                      mechanics,
                      businessSettings.whatsappNumber
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => acknowledgeBookingAlert(newBookingToast.id)}
                    className="h-9 inline-flex items-center justify-center px-3.5 rounded-xl bg-[#22C55E]/15 hover:bg-[#22C55E] border border-[#22C55E]/35 text-[#22C55E] hover:text-black text-xs font-bold active:scale-[0.97] transition-all text-center truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  >
                    WhatsApp mechanic
                  </a>
                </div>
              </div>
            </div>
          </div>
          );
        })()}

        {/* Main Scrollable Workspace */}
        <main className="flex-1 p-3 sm:p-6 pb-24 md:pb-6 space-y-5 sm:space-y-6 max-w-[1600px] w-full mx-auto">
          {/* Mobile Search Input (shown on mobile/tablet where top bar search hides) */}
          <div className="lg:hidden relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search ID, customer, phone, bike..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[42px] bg-[#141417] border border-white/10 rounded-xl pl-9 pr-9 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFC107]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-zinc-400 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* ============================================================== */}
          {/* VIEW 1: OPERATIONS DASHBOARD OVERVIEW                          */}
          {/* ============================================================== */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold text-white tracking-tight">
                    Operations Overview
                  </h1>
                  <p className="text-xs text-zinc-400 mt-1">
                    Real-time doorstep dispatch, fleet readiness, and revenue tracking across Bengaluru.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleSimulateNewBooking}
                    className="h-9 sm:h-10 inline-flex items-center gap-2 px-4 rounded-xl bg-[#141417] hover:bg-white/10 border border-white/10 hover:border-[#FFC107]/45 text-xs font-semibold text-zinc-200 hover:text-white shadow-2xs hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#FFC107]" />
                    <span>Simulate Alert</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportCSV()}
                    className="h-9 sm:h-10 inline-flex items-center gap-2 px-4 rounded-xl bg-[#141417] hover:bg-white/10 border border-white/10 hover:border-[#FFC107]/45 text-xs font-semibold text-zinc-200 hover:text-white shadow-2xs hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                  >
                    <Download className="w-3.5 h-3.5 text-[#FFC107]" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* Primary 4 KPI Cards (Single-Elevation, High-Contrast, Tabular Numerals) */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                <div
                  onClick={() => setActiveTab('reports')}
                  className="admin-card-lift bg-[#141417] p-3.5 sm:p-5 rounded-2xl border border-white/10 hover:border-[#FFC107]/50 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-semibold text-zinc-400 leading-tight">Total Revenue</span>
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#FFC107]/15 flex items-center justify-center shrink-0">
                      <IndianRupee className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFC107]" />
                    </span>
                  </div>
                  <div className="text-xl sm:text-3xl font-extrabold text-white mt-2.5 sm:mt-3 tracking-tight tabular-nums">
                    ₹{stats.totalRevenue.toLocaleString('en-IN')}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-[11px] font-medium tabular-nums">
                    <span className="text-emerald-400">
                      ₹{stats.collectedRevenue.toLocaleString('en-IN')} collected
                    </span>
                    <span className="text-amber-300">
                      ₹{stats.pendingDues.toLocaleString('en-IN')} due
                    </span>
                  </div>
                </div>

                <div
                  onClick={() => setActiveTab('new_bookings')}
                  className="admin-card-lift bg-[#141417] p-3.5 sm:p-5 rounded-2xl border border-white/10 hover:border-[#FFC107]/50 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-semibold text-zinc-400 leading-tight">Pending &amp; New</span>
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-400/15 flex items-center justify-center shrink-0">
                      <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
                    </span>
                  </div>
                  <div className="text-xl sm:text-3xl font-extrabold text-white mt-2.5 sm:mt-3 tracking-tight tabular-nums">
                    {stats.pendingBookings + stats.acceptedBookings}
                  </div>
                  <div className="mt-2 text-[10px] sm:text-[11px] text-zinc-400 tabular-nums">
                    {stats.newBookings} new · {stats.pendingBookings} review
                  </div>
                </div>

                <div
                  onClick={() => {
                    setActiveTab('all_bookings');
                    setFilterStatus('completed');
                  }}
                  className="admin-card-lift bg-[#141417] p-3.5 sm:p-5 rounded-2xl border border-white/10 hover:border-emerald-400/50 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-semibold text-zinc-400 leading-tight">Completed Jobs</span>
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-500/12 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
                    </span>
                  </div>
                  <div className="text-xl sm:text-3xl font-extrabold text-white mt-2.5 sm:mt-3 tracking-tight tabular-nums">
                    {stats.completedBookings}
                    <span className="text-xs sm:text-base font-semibold text-zinc-500"> / {stats.totalBookings}</span>
                  </div>
                  <div className="mt-2 text-[10px] sm:text-[11px] text-zinc-400 tabular-nums">
                    {stats.mechanicAssigned + stats.onTheWay + stats.serviceInProgress} jobs in field
                  </div>
                </div>

                <div
                  onClick={() => setActiveTab('mechanics')}
                  className="admin-card-lift bg-[#141417] p-3.5 sm:p-5 rounded-2xl border border-white/10 hover:border-[#FFC107]/50 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-semibold text-zinc-400 leading-tight">Mechanics Ready</span>
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#FFC107]/15 flex items-center justify-center shrink-0">
                      <UserCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFC107]" />
                    </span>
                  </div>
                  <div className="text-xl sm:text-3xl font-extrabold text-white mt-2.5 sm:mt-3 tracking-tight tabular-nums">
                    {stats.availableMechanics}
                    <span className="text-xs sm:text-base font-semibold text-zinc-500"> / {mechanics.length}</span>
                  </div>
                  <div className="mt-2 text-[10px] sm:text-[11px] text-zinc-400 tabular-nums">
                    {stats.onJobMechanics} on doorstep jobs
                  </div>
                </div>
              </div>

              {/* Interactive Dispatch Stage Strip (Live Counts per Stage) */}
              <div className="bg-[#141417] p-3.5 sm:p-5 rounded-2xl border border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-1 mb-3.5">
                  <span className="text-sm font-bold text-white tracking-tight">
                    Live Dispatch Pipeline
                  </span>
                  <span className="text-[11px] text-zinc-500">Tap any stage to filter bookings</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-2.5">
                  {(
                    [
                      { id: 'pending', count: stats.pendingBookings },
                      { id: 'accepted', count: stats.acceptedBookings },
                      { id: 'mechanic_assigned', count: stats.mechanicAssigned },
                      { id: 'on_the_way', count: stats.onTheWay },
                      { id: 'mechanic_reached', count: stats.mechanicReached },
                      { id: 'service_started', count: stats.serviceStarted },
                      { id: 'completed', count: stats.completedBookings },
                      { id: 'cancelled', count: stats.cancelledBookings }
                    ] as { id: BookingStatus; count: number }[]
                  ).map((stage) => {
                    const meta = BOOKING_STATUS_META[stage.id];
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => {
                          setFilterStatus(stage.id);
                          setActiveTab('all_bookings');
                        }}
                        className="p-3 min-h-[64px] rounded-xl bg-[#0B0B0D] hover:bg-white/5 border border-white/8 hover:border-[#FFC107]/50 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                      >
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotClass}`} />
                          <span className="truncate">{meta.shortLabel}</span>
                        </div>
                        <div className="text-xl font-extrabold text-white tracking-tight tabular-nums mt-1.5">
                          {stage.count}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dispatch Queue + Fleet Readiness */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Active Dispatch Feed (2 cols) */}
                <div className="lg:col-span-2 bg-[#141417] rounded-2xl border border-white/10 overflow-hidden">
                  <div className="px-3.5 sm:px-5 py-3.5 sm:py-4 border-b border-white/10 flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                      <CalendarCheck className="w-4 h-4 text-[#FFC107]" />
                      <span>Active Dispatch Queue</span>
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setFilterStatus('all');
                        setActiveTab('all_bookings');
                      }}
                      className="text-xs text-[#FFC107] hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <span>View all ({bookings.length})</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="divide-y divide-white/5">
                    {bookings.slice(0, 6).map((b) => {
                      const nextMeta = BOOKING_STATUS_META[b.status];
                      return (
                        <div
                          key={b.id}
                          className="px-3.5 sm:px-5 py-3.5 hover:bg-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-mono font-bold text-[#FFC107] tabular-nums">
                                {b.id}
                              </span>
                              <span className="font-bold text-white">{b.customerName}</span>
                              {b.isNew && (
                                <span className="px-1.5 py-0.5 rounded bg-red-500 text-white text-[9px] font-black">
                                  NEW
                                </span>
                              )}
                              {renderStatusBadge(b.status)}
                            </div>
                            <div className="text-[11px] text-zinc-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span>
                                {b.brand} {b.model}
                              </span>
                              <span>·</span>
                              <span>{b.location}</span>
                              <span>·</span>
                              <span className="font-mono text-zinc-300 tabular-nums">
                                ₹{b.amount.toLocaleString('en-IN')}
                              </span>
                              {b.mechanicName && (
                                <>
                                  <span>·</span>
                                  <span className="text-purple-300">{b.mechanicName}</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {nextMeta.nextStatus && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (nextMeta.nextStatus === 'mechanic_assigned') {
                                    setShowAssignModal(b);
                                  } else {
                                    handleUpdateStatus(b.id, nextMeta.nextStatus!);
                                  }
                                }}
                                className="h-9 sm:h-8 px-3 rounded-lg bg-[#FFC107]/15 hover:bg-[#FFC107] border border-[#FFC107]/35 hover:border-[#FFC107] text-[#FFC107] hover:text-black text-[11px] font-bold shadow-2xs active:scale-[0.97] transition-all duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                              >
                                {nextMeta.nextLabel}
                              </button>
                            )}
                            <a
                              href={buildMechanicWhatsAppUrl(
                                b,
                                mechanics,
                                businessSettings.whatsappNumber
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="WhatsApp mechanic send"
                              className="w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg bg-[#22C55E]/15 hover:bg-[#22C55E] border border-[#22C55E]/30 hover:border-[#22C55E] text-[#22C55E] hover:text-black active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                            >
                              <Wrench className="w-3.5 h-3.5" />
                            </a>
                            <button
                              type="button"
                              onClick={() => setSelectedBooking(b)}
                              className="w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-[#FFC107] border border-white/10 hover:border-[#FFC107] text-zinc-300 hover:text-black active:scale-95 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                              title="Inspect booking"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Mechanics On Duty (1 col) */}
                <div className="bg-[#141417] rounded-2xl border border-white/10 flex flex-col justify-between overflow-hidden">
                  <div>
                    <div className="px-3.5 sm:px-5 py-3.5 sm:py-4 border-b border-white/10 flex items-center justify-between gap-2">
                      <h2 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-[#FFC107]" />
                        <span>Mechanics On Duty</span>
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('mechanics')}
                        className="text-xs text-[#FFC107] hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <span>Manage</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="divide-y divide-white/5">
                      {mechanics.slice(0, 5).map((m) => (
                        <div
                          key={m.id}
                          className="px-3.5 sm:px-5 py-3 hover:bg-white/[0.02] flex items-center justify-between gap-2 text-xs transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-white flex items-center gap-1.5">
                              <span className="truncate">{m.name}</span>
                              <span className="text-[11px] font-mono text-[#FFC107] inline-flex items-center gap-0.5 shrink-0">
                                <Star className="w-3 h-3 fill-[#FFC107]" /> {m.rating}
                              </span>
                            </div>
                            <div className="text-[11px] text-zinc-400 truncate">{m.assignedArea}</div>
                          </div>

                          <select
                            value={m.status}
                            onChange={(e) =>
                              handleMechanicStatusChange(m.id, e.target.value as Mechanic['status'])
                            }
                            aria-label={`Status for ${m.name}`}
                            className={`min-h-[38px] sm:min-h-0 text-[11px] font-bold rounded-lg px-2.5 py-1 border bg-[#0B0B0D] focus:outline-none focus:ring-2 focus:ring-[#FFC107]/40 cursor-pointer transition-colors ${
                              m.status === 'available'
                                ? 'text-emerald-400 border-emerald-500/35'
                                : m.status === 'on_job'
                                ? 'text-amber-300 border-amber-400/35'
                                : 'text-zinc-400 border-white/10'
                            }`}
                          >
                            <option value="available">Available</option>
                            <option value="on_job">On Job</option>
                            <option value="off_duty">Off Duty</option>
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-3.5 sm:p-4 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMechanic(null);
                        setShowMechanicModal(true);
                      }}
                      className="w-full h-9 rounded-xl bg-[#0B0B0D] hover:bg-white/10 border border-white/10 hover:border-[#FFC107]/45 text-xs font-semibold text-white flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#FFC107]" />
                      <span>Add Field Mechanic</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 2: BOOKING MANAGEMENT & NEW BOOKINGS INBOX                */}
          {/* ============================================================== */}
          {(activeTab === 'all_bookings' || activeTab === 'new_bookings') && (
            <div className="space-y-4">
              {/* Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-black text-white tracking-tight">
                    {activeTab === 'new_bookings' ? 'New Bookings Inbox' : 'Booking Management'}
                  </h1>
                  <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
                    Showing {filteredBookings.length} of {bookings.length} doorstep bookings.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTestSound()}
                    className="h-9 sm:h-10 inline-flex items-center gap-2 px-3.5 rounded-xl bg-[#141417] hover:bg-white/10 border border-white/10 hover:border-[#FFC107]/45 text-xs font-semibold text-[#FFC107] shadow-2xs hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Test Chime</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSimulateNewBooking}
                    className="h-9 sm:h-10 inline-flex items-center gap-2 px-3.5 rounded-xl bg-[#141417] hover:bg-white/10 border border-white/10 hover:border-[#FFC107]/45 text-xs font-semibold text-white shadow-2xs hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#FFC107]" />
                    <span>Simulate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportCSV()}
                    className="h-9 sm:h-10 inline-flex items-center gap-2 px-3.5 rounded-xl bg-[#141417] hover:bg-white/10 border border-white/10 hover:border-[#FFC107]/45 text-xs font-semibold text-white shadow-2xs hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                  >
                    <Download className="w-3.5 h-3.5 text-[#FFC107]" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* Filter & Sort Toolbar */}
              <div className="p-3 bg-[#141417] rounded-xl border border-white/10 grid grid-cols-1 min-[380px]:grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 text-xs">
                <div className="min-[380px]:col-span-2 sm:col-span-1 inline-flex items-center justify-between sm:justify-start gap-1.5 text-zinc-400 font-semibold pr-1">
                  <span className="inline-flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5 text-[#FFC107]" />
                    <span>Filter Bookings</span>
                  </span>
                  {(filterStatus !== 'all' ||
                    filterPayment !== 'all' ||
                    filterLocation !== 'all' ||
                    filterService !== 'all' ||
                    filterDate ||
                    searchQuery) && (
                    <button
                      type="button"
                      onClick={() => {
                        setFilterStatus('all');
                        setFilterPayment('all');
                        setFilterLocation('all');
                        setFilterService('all');
                        setFilterDate('');
                        setSearchQuery('');
                      }}
                      className="sm:hidden px-2 py-1 text-[11px] text-red-400 hover:underline font-semibold cursor-pointer"
                    >
                      Reset all
                    </button>
                  )}
                </div>

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full sm:w-auto min-h-[42px] sm:min-h-0 bg-[#0B0B0D] border border-white/10 rounded-lg px-2.5 py-2 sm:py-1.5 text-xs text-white focus:outline-none focus:border-[#FFC107]"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="accepted">Accepted</option>
                  <option value="mechanic_assigned">Mechanic Assigned</option>
                  <option value="on_the_way">On The Way</option>
                  <option value="mechanic_reached">Mechanic Reached</option>
                  <option value="service_started">Service Started</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>

                <select
                  value={filterPayment}
                  onChange={(e) => setFilterPayment(e.target.value)}
                  className="w-full sm:w-auto min-h-[42px] sm:min-h-0 bg-[#0B0B0D] border border-white/10 rounded-lg px-2.5 py-2 sm:py-1.5 text-xs text-white focus:outline-none focus:border-[#FFC107]"
                >
                  <option value="all">All Payments</option>
                  <option value="Paid">Paid</option>
                  <option value="Partial">Partial</option>
                  <option value="Unpaid">Unpaid</option>
                </select>

                <select
                  value={filterLocation}
                  onChange={(e) => setFilterLocation(e.target.value)}
                  className="w-full sm:w-auto min-h-[42px] sm:min-h-0 bg-[#0B0B0D] border border-white/10 rounded-lg px-2.5 py-2 sm:py-1.5 text-xs text-white focus:outline-none focus:border-[#FFC107]"
                >
                  <option value="all">All Bengaluru Zones</option>
                  {BENGALURU_ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>

                <select
                  value={filterService}
                  onChange={(e) => setFilterService(e.target.value)}
                  className="w-full sm:w-auto min-h-[42px] sm:min-h-0 bg-[#0B0B0D] border border-white/10 rounded-lg px-2.5 py-2 sm:py-1.5 text-xs text-white focus:outline-none focus:border-[#FFC107]"
                >
                  <option value="all">All Packages</option>
                  <option value="Basic General Service">Basic General Service (₹699)</option>
                  <option value="General Service with Engine Oil">General Service with Engine Oil (₹1,349)</option>
                  <option value="Royal Enfield 350cc">Royal Enfield 350cc–500cc with Engine Oil (₹2,399/-)</option>
                  <option value="Royal Enfield 650">Royal Enfield 650 cc Twin (₹3,999)</option>
                  <option value="Jump Start">Jump Start Service (₹449)</option>
                  <option value="Puncture Repair">Puncture Repair (₹599)</option>
                </select>

                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="w-full sm:w-auto min-h-[42px] sm:min-h-0 bg-[#0B0B0D] border border-white/10 rounded-lg px-2.5 py-2 sm:py-1.5 text-xs text-white font-mono focus:outline-none focus:border-[#FFC107]"
                />

                <div className="flex items-center gap-1.5 w-full sm:w-auto sm:ml-auto">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500 shrink-0 hidden sm:block" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="w-full sm:w-auto min-h-[42px] sm:min-h-0 bg-[#0B0B0D] border border-white/10 rounded-lg px-2.5 py-2 sm:py-1.5 text-xs text-white focus:outline-none focus:border-[#FFC107]"
                  >
                    <option value="newest">Newest First</option>
                    <option value="amount_desc">Highest Amount</option>
                    <option value="date_asc">Earliest Date</option>
                  </select>
                </div>

                {(filterStatus !== 'all' ||
                  filterPayment !== 'all' ||
                  filterLocation !== 'all' ||
                  filterService !== 'all' ||
                  filterDate ||
                  searchQuery) && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilterStatus('all');
                      setFilterPayment('all');
                      setFilterLocation('all');
                      setFilterService('all');
                      setFilterDate('');
                      setSearchQuery('');
                    }}
                    className="hidden sm:inline-block px-2.5 py-1 text-xs text-red-400 hover:underline font-semibold cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* Bulk Selection Action Bar */}
              {selectedBookingIds.length > 0 && (
                <div className="px-4 py-2.5 rounded-xl bg-[#FFC107]/10 border border-[#FFC107]/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#FFC107] tabular-nums">
                    {selectedBookingIds.length} bookings selected
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleBulkStatusUpdate('accepted')}
                      className="h-8 px-3 rounded-lg bg-blue-500/20 border border-blue-500/35 text-blue-300 font-bold hover:bg-blue-500 hover:text-white active:scale-[0.97] transition-all cursor-pointer"
                    >
                      Mark Accepted
                    </button>
                    <button
                      type="button"
                      onClick={() => handleBulkStatusUpdate('completed')}
                      className="h-8 px-3 rounded-lg bg-emerald-500/20 border border-emerald-500/35 text-emerald-300 font-bold hover:bg-emerald-500 hover:text-black active:scale-[0.97] transition-all cursor-pointer"
                    >
                      Mark Completed
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleExportCSV(bookings.filter((b) => selectedBookingIds.includes(b.id)))
                      }
                      className="h-8 px-3 rounded-lg bg-white/10 border border-white/15 text-white font-semibold hover:bg-white/15 active:scale-[0.97] transition-all cursor-pointer"
                    >
                      Export Selected
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedBookingIds([])}
                      className="h-8 px-2.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 font-semibold transition-colors cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}

              {/* Responsive Bookings Cards (Mobile) + High-Density Table (Desktop) */}
              <div className="bg-[#141417] rounded-2xl border border-white/10 overflow-hidden">
                {/* Mobile Card List (< md) */}
                <div className="md:hidden divide-y divide-white/10">
                  {filteredBookings.length === 0 ? (
                    <div className="py-14 px-4 text-center space-y-2.5">
                      <div className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
                        <CalendarCheck className="w-5 h-5 text-zinc-500" />
                      </div>
                      <p className="text-sm font-bold text-white">No bookings found</p>
                      <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                        Try adjusting your filters or create a new phone/walk-in booking.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowNewBookingModal(true)}
                        className="mt-2 h-9 inline-flex items-center gap-1.5 px-4 rounded-xl bg-[#FFC107] hover:bg-amber-300 text-black font-bold text-xs border border-amber-500/40 shadow-[0_2px_10px_rgba(255,193,7,0.25)] active:scale-[0.97] transition-all cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>New Booking</span>
                      </button>
                    </div>
                  ) : (
                    visibleBookings.map((b) => {
                      const isChecked = selectedBookingIds.includes(b.id);
                      return (
                        <div
                          key={b.id}
                          className={`p-3.5 space-y-3 ${isChecked ? 'bg-[#FFC107]/[0.05]' : ''}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                aria-label={`Select booking ${b.id}`}
                                onChange={() =>
                                  setSelectedBookingIds((prev) =>
                                    prev.includes(b.id)
                                      ? prev.filter((id) => id !== b.id)
                                      : [...prev, b.id]
                                  )
                                }
                                className="w-4 h-4 accent-[#FFC107] cursor-pointer shrink-0"
                              />
                              <button
                                type="button"
                                onClick={() => setSelectedBooking(b)}
                                className="font-mono font-bold text-xs text-[#FFC107] hover:underline flex items-center gap-1.5 cursor-pointer truncate tabular-nums"
                              >
                                <span>{b.id}</span>
                                {b.isNew && (
                                  <span className="px-1.5 py-0.5 rounded bg-red-500 text-white text-[9px] font-black leading-none">
                                    NEW
                                  </span>
                                )}
                              </button>
                            </div>

                            <select
                              value={b.status}
                              onChange={(e) =>
                                handleUpdateStatus(b.id, e.target.value as BookingStatus)
                              }
                              aria-label={`Status for ${b.id}`}
                              className="min-h-[38px] bg-[#0B0B0D] border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-white focus:outline-none focus:border-[#FFC107] cursor-pointer shrink-0"
                            >
                              <option value="pending">Pending</option>
                              <option value="accepted">Accepted</option>
                              <option value="mechanic_assigned">Assigned</option>
                              <option value="on_the_way">On The Way</option>
                              <option value="mechanic_reached">Reached</option>
                              <option value="service_started">Service Started</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </div>

                          <div className="flex items-start justify-between gap-2 text-xs">
                            <div className="min-w-0 space-y-0.5">
                              <div className="font-bold text-white truncate">{b.customerName}</div>
                              <div className="text-[11px] font-mono text-zinc-400 tabular-nums">
                                {b.phone}
                              </div>
                            </div>
                            <div className="text-right shrink-0 font-mono tabular-nums">
                              <div className="font-black text-white text-sm">
                                ₹{b.amount.toLocaleString('en-IN')}
                              </div>
                              <span
                                className={`text-[10px] font-sans font-bold ${
                                  b.paymentStatus === 'Paid'
                                    ? 'text-emerald-400'
                                    : b.paymentStatus === 'Partial'
                                    ? 'text-amber-300'
                                    : 'text-zinc-500'
                                }`}
                              >
                                {b.paymentStatus}
                              </span>
                            </div>
                          </div>

                          <div className="p-2.5 rounded-lg bg-[#0B0B0D] border border-white/8 text-[11px] space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-white truncate">
                                {b.brand} {b.model}
                              </span>
                              <span className="text-zinc-400 font-mono shrink-0 tabular-nums">
                                {b.date} · {b.time}
                              </span>
                            </div>
                            <div className="text-zinc-300 truncate">{b.serviceType.split('-')[0]}</div>
                            <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/5">
                              <span className="inline-flex items-center gap-1 text-zinc-400 min-w-0">
                                <MapPin className="w-3 h-3 text-[#FFC107] shrink-0" />
                                <span className="truncate">{b.location}</span>
                              </span>
                              {b.mechanicName ? (
                                <button
                                  type="button"
                                  onClick={() => setShowAssignModal(b)}
                                  className="inline-flex items-center gap-1 text-purple-300 font-semibold shrink-0 cursor-pointer"
                                >
                                  <UserCheck className="w-3 h-3" />
                                  <span>{b.mechanicName}</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setShowAssignModal(b)}
                                  className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#FFC107]/15 text-[#FFC107] border border-[#FFC107]/40 hover:bg-[#FFC107] hover:text-black shrink-0 active:scale-[0.97] transition-all cursor-pointer"
                                >
                                  + Assign
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-5 gap-1.5">
                            <a
                              href={`tel:${b.phone.replace(/[^0-9+]/g, '')}`}
                              className="min-h-[42px] py-2 rounded-xl bg-[#0B0B0D] hover:bg-white/10 border border-white/10 text-zinc-200 flex items-center justify-center active:scale-95 transition-all"
                              title="Call Customer"
                            >
                              <Phone className="w-4 h-4 text-[#FFC107]" />
                            </a>
                            <a
                              href={buildCustomerWhatsAppUrl(b)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[42px] py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 border border-emerald-500/30 text-emerald-400 hover:text-black flex items-center justify-center active:scale-95 transition-all"
                              title="WhatsApp Customer"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                            <a
                              href={buildMechanicWhatsAppUrl(
                                b,
                                mechanics,
                                businessSettings.whatsappNumber
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-h-[42px] py-2 rounded-xl bg-[#22C55E]/15 hover:bg-[#22C55E] border border-[#22C55E]/30 text-[#22C55E] hover:text-black flex items-center justify-center active:scale-95 transition-all"
                              title="WhatsApp mechanic send"
                            >
                              <Wrench className="w-4 h-4" />
                            </a>
                            <button
                              type="button"
                              onClick={() => handleGenerateInvoice(b)}
                              className="min-h-[42px] py-2 rounded-xl bg-[#0B0B0D] hover:bg-white/10 border border-white/10 text-zinc-200 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
                              title="Invoice"
                            >
                              <Receipt className="w-4 h-4 text-emerald-400" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedBooking(b)}
                              className="min-h-[42px] py-2 rounded-xl bg-[#FFC107] hover:bg-amber-300 border border-amber-500/40 text-black flex items-center justify-center font-bold text-[11px] active:scale-95 transition-all cursor-pointer"
                              title="Inspect Booking"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#0B0B0D] text-zinc-400 uppercase text-[11px] font-semibold tracking-wider border-b border-white/10">
                        <th className="py-3.5 px-3 w-8">
                          <input
                            type="checkbox"
                            aria-label="Select all visible bookings"
                            checked={
                              filteredBookings.length > 0 &&
                              filteredBookings.every((b) => selectedBookingIds.includes(b.id))
                            }
                            onChange={(e) =>
                              setSelectedBookingIds(
                                e.target.checked ? filteredBookings.map((b) => b.id) : []
                              )
                            }
                            className="accent-[#FFC107] cursor-pointer"
                          />
                        </th>
                        <th className="py-3.5 px-3">Booking</th>
                        <th className="py-3.5 px-3">Customer &amp; Contact</th>
                        <th className="py-3.5 px-3">Location</th>
                        <th className="py-3.5 px-3">Vehicle &amp; Service</th>
                        <th className="py-3.5 px-3">Schedule</th>
                        <th className="py-3.5 px-3">Mechanic</th>
                        <th className="py-3.5 px-3 text-right">Amount</th>
                        <th className="py-3.5 px-3">Status</th>
                        <th className="py-3.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredBookings.length === 0 ? (
                        <tr>
                          <td colSpan={10} className="py-16 text-center space-y-2.5">
                            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
                              <CalendarCheck className="w-5 h-5 text-zinc-500" />
                            </div>
                            <p className="text-sm font-bold text-white">No bookings found</p>
                            <p className="text-xs text-zinc-400">
                              Try adjusting your filters or create a new phone/walk-in booking.
                            </p>
                            <button
                              type="button"
                              onClick={() => setShowNewBookingModal(true)}
                              className="mt-2 h-9 inline-flex items-center gap-1.5 px-4 rounded-xl bg-[#FFC107] hover:bg-amber-300 text-black font-bold text-xs border border-amber-500/40 shadow-[0_2px_10px_rgba(255,193,7,0.25)] active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>New Booking</span>
                            </button>
                          </td>
                        </tr>
                      ) : (
                        visibleBookings.map((b) => {
                          const isChecked = selectedBookingIds.includes(b.id);
                          return (
                            <tr
                              key={b.id}
                              className={`hover:bg-white/[0.02] transition-colors ${
                                isChecked ? 'bg-[#FFC107]/[0.04]' : ''
                              }`}
                            >
                              <td className="py-3 px-3">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() =>
                                    setSelectedBookingIds((prev) =>
                                      prev.includes(b.id)
                                        ? prev.filter((id) => id !== b.id)
                                        : [...prev, b.id]
                                    )
                                  }
                                  className="accent-[#FFC107] cursor-pointer"
                                />
                              </td>

                              <td className="py-3 px-3 font-mono font-bold text-[#FFC107] whitespace-nowrap tabular-nums">
                                <button
                                  type="button"
                                  onClick={() => setSelectedBooking(b)}
                                  className="hover:underline flex items-center gap-1.5 cursor-pointer"
                                >
                                  <span>{b.id}</span>
                                  {b.isNew && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500" title="New" />
                                  )}
                                </button>
                              </td>

                              <td className="py-3 px-3 whitespace-nowrap">
                                <div className="font-bold text-white">{b.customerName}</div>
                                <div className="flex items-center gap-1 mt-0.5">
                                  <span className="text-[11px] text-zinc-400 font-mono tabular-nums mr-0.5">
                                    {b.phone}
                                  </span>
                                  <a
                                    href={`tel:${b.phone.replace(/[^0-9+]/g, '')}`}
                                    className="w-6 h-6 inline-flex items-center justify-center rounded-md bg-white/5 hover:bg-[#FFC107] border border-white/10 hover:border-[#FFC107] text-zinc-400 hover:text-black transition-all"
                                    title="Call Customer"
                                  >
                                    <Phone className="w-3 h-3" />
                                  </a>
                                  <a
                                    href={buildCustomerWhatsAppUrl(b)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-6 h-6 inline-flex items-center justify-center rounded-md bg-emerald-500/15 hover:bg-emerald-500 border border-emerald-500/30 hover:border-emerald-500 text-emerald-400 hover:text-black transition-all"
                                    title="WhatsApp Customer"
                                  >
                                    <MessageCircle className="w-3 h-3" />
                                  </a>
                                </div>
                              </td>

                              <td
                                className="py-3 px-3 text-zinc-300 max-w-[150px] truncate"
                                title={b.location}
                              >
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3 text-[#FFC107] shrink-0" />
                                  <span className="truncate">{b.location}</span>
                                </span>
                              </td>

                              <td className="py-3 px-3 whitespace-nowrap">
                                <div className="font-semibold text-white">
                                  {b.brand} {b.model}
                                </div>
                                <div className="text-[11px] text-zinc-400 max-w-[200px] truncate">
                                  {b.serviceType.split('-')[0]}
                                </div>
                              </td>

                              <td className="py-3 px-3 whitespace-nowrap font-mono text-[11px] text-zinc-300 tabular-nums">
                                <div>{b.date}</div>
                                <div className="text-zinc-500">{b.time}</div>
                              </td>

                              <td className="py-3 px-3 whitespace-nowrap">
                                {b.mechanicName ? (
                                  <button
                                    type="button"
                                    onClick={() => setShowAssignModal(b)}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#FFC107]/45 text-white hover:text-[#FFC107] font-medium transition-all active:scale-[0.97] cursor-pointer"
                                    title="Change mechanic"
                                  >
                                    <UserCheck className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                                    <span>{b.mechanicName}</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setShowAssignModal(b)}
                                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#FFC107]/15 text-[#FFC107] border border-[#FFC107]/40 hover:bg-[#FFC107] hover:text-black hover:border-[#FFC107] shadow-2xs active:scale-[0.97] transition-all cursor-pointer"
                                  >
                                    + Assign
                                  </button>
                                )}
                              </td>

                              <td className="py-3 px-3 text-right whitespace-nowrap font-mono tabular-nums">
                                <div className="font-bold text-white">
                                  ₹{b.amount.toLocaleString('en-IN')}
                                </div>
                                <span
                                  className={`text-[10px] font-sans font-bold ${
                                    b.paymentStatus === 'Paid'
                                      ? 'text-emerald-400'
                                      : b.paymentStatus === 'Partial'
                                      ? 'text-amber-300'
                                      : 'text-zinc-500'
                                  }`}
                                >
                                  {b.paymentStatus}
                                </span>
                              </td>

                              <td className="py-3 px-3 whitespace-nowrap">
                                <select
                                  value={b.status}
                                  onChange={(e) =>
                                    handleUpdateStatus(b.id, e.target.value as BookingStatus)
                                  }
                                  className="bg-[#0B0B0D] border border-white/10 rounded-md px-2 py-1 text-[11px] font-semibold text-white focus:outline-none focus:border-[#FFC107] cursor-pointer"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="accepted">Accepted</option>
                                  <option value="mechanic_assigned">Assigned</option>
                                  <option value="on_the_way">On The Way</option>
                                  <option value="mechanic_reached">Reached</option>
                                  <option value="service_started">Service Started</option>
                                  <option value="completed">Completed</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                              </td>

                              <td className="py-3 px-3 text-right whitespace-nowrap">
                                <div className="flex items-center justify-end gap-1.5">
                                  <a
                                    href={buildMechanicWhatsAppUrl(
                                      b,
                                      mechanics,
                                      businessSettings.whatsappNumber
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#22C55E]/15 hover:bg-[#22C55E] border border-[#22C55E]/30 hover:border-[#22C55E] text-[#22C55E] hover:text-black active:scale-95 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                                    title="WhatsApp mechanic send"
                                  >
                                    <Wrench className="w-3.5 h-3.5" />
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => setSelectedBooking(b)}
                                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-[#FFC107] border border-white/10 hover:border-[#FFC107] text-white hover:text-black active:scale-95 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                                    title="Inspect & Edit Booking"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleGenerateInvoice(b)}
                                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-emerald-500 border border-white/10 hover:border-emerald-500 text-white hover:text-black active:scale-95 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                                    title="Invoice"
                                  >
                                    <Receipt className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleGenerateJobCard(b)}
                                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-sky-500 border border-white/10 hover:border-sky-500 text-white hover:text-black active:scale-95 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                                    title="Job Card"
                                  >
                                    <FileCheck2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {filteredBookings.length > visibleBookings.length && (
                  <div className="px-4 py-3 border-t border-white/10 bg-[#0B0B0D]/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-zinc-400 tabular-nums">
                      Showing <strong className="text-white">{visibleBookings.length}</strong> of{' '}
                      <strong className="text-white">{filteredBookings.length}</strong> bookings
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setVisibleBookingsLimit((prev) => prev + 50)}
                        className="h-8 px-3 rounded-lg bg-[#FFC107] hover:bg-amber-300 text-black font-bold active:scale-[0.97] transition-all cursor-pointer"
                      >
                        Load 50 More
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisibleBookingsLimit(filteredBookings.length)}
                        className="h-8 px-3 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-zinc-200 font-semibold active:scale-[0.97] transition-all cursor-pointer"
                      >
                        Show All
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 3: MECHANIC FLEET MANAGEMENT                              */}
          {/* ============================================================== */}
          {activeTab === 'mechanics' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-black text-white tracking-tight">
                    Mechanic Fleet Management
                  </h1>
                  <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
                    {stats.availableMechanics} available · {stats.onJobMechanics} on doorstep jobs ·{' '}
                    {stats.offDutyMechanics} off duty
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={mechanicZoneFilter}
                    onChange={(e) => setMechanicZoneFilter(e.target.value)}
                    className="h-10 bg-[#141417] border border-white/10 rounded-xl px-3 text-xs font-semibold text-white focus:outline-none focus:border-[#FFC107] cursor-pointer"
                  >
                    <option value="all">All Bengaluru Zones</option>
                    {BENGALURU_ZONES.map((z) => (
                      <option key={z} value={z}>
                        {z}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMechanic(null);
                      setShowMechanicModal(true);
                    }}
                    className="h-10 inline-flex items-center gap-2 px-4 rounded-xl bg-[#FFC107] hover:bg-amber-300 text-black font-bold text-xs sm:text-[13px] border border-amber-500/50 shadow-[0_2px_10px_rgba(255,193,7,0.28)] hover:shadow-[0_4px_16px_rgba(255,193,7,0.4)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Mechanic</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {visibleMechanics.map((m) => {
                  const activeJob = bookings.find((b) => b.id === m.activeBookingId);
                  return (
                    <div
                      key={m.id}
                      className="admin-card-lift bg-[#141417] p-4 sm:p-5 rounded-2xl border border-white/10 space-y-4 flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="font-black text-white text-base truncate">{m.name}</h3>
                              <span className="font-mono text-[10px] text-zinc-500">{m.id}</span>
                            </div>
                            <p className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5">
                              <MapPin className="w-3 h-3 text-[#FFC107] shrink-0" />
                              <span className="truncate">{m.assignedArea}</span>
                            </p>
                          </div>

                          <select
                            value={m.status}
                            onChange={(e) =>
                              handleMechanicStatusChange(m.id, e.target.value as Mechanic['status'])
                            }
                            className={`min-h-[38px] sm:min-h-0 text-[11px] font-bold rounded-lg px-2.5 py-1 border bg-[#0B0B0D] focus:outline-none focus:ring-2 focus:ring-[#FFC107]/40 cursor-pointer ${
                              m.status === 'available'
                                ? 'text-emerald-400 border-emerald-500/35'
                                : m.status === 'on_job'
                                ? 'text-amber-300 border-amber-400/35'
                                : 'text-zinc-400 border-white/10'
                            }`}
                          >
                            <option value="available">Available</option>
                            <option value="on_job">On Job</option>
                            <option value="off_duty">Off Duty</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-[#0B0B0D] border border-white/8 text-center text-xs">
                          <div>
                            <div className="text-[10px] text-zinc-500 uppercase font-semibold">Jobs Done</div>
                            <div className="font-black text-white text-sm font-mono tabular-nums mt-0.5">
                              {m.completedJobs}
                            </div>
                          </div>
                          <div className="border-x border-white/8">
                            <div className="text-[10px] text-zinc-500 uppercase font-semibold">Rating</div>
                            <div className="font-black text-[#FFC107] text-sm font-mono tabular-nums mt-0.5 inline-flex items-center gap-0.5">
                              <Star className="w-3 h-3 fill-[#FFC107]" /> {m.rating}
                            </div>
                          </div>
                          <div>
                            <div className="text-[10px] text-zinc-500 uppercase font-semibold">Experience</div>
                            <div className="font-black text-white text-sm mt-0.5">{m.experience}</div>
                          </div>
                        </div>

                        <div className="text-xs text-zinc-400 leading-relaxed">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">
                            Specialties
                          </span>
                          <span className="text-zinc-200">{m.specialties.join(' · ')}</span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-white/10 space-y-2.5">
                        <div className="flex items-center justify-between text-xs gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <a
                              href={`tel:${m.phone.replace(/[^0-9+]/g, '')}`}
                              className="inline-flex items-center gap-1 text-zinc-300 hover:text-[#FFC107] font-mono tabular-nums truncate"
                            >
                              <Phone className="w-3.5 h-3.5 text-[#FFC107] shrink-0" />
                              <span className="truncate">{m.phone}</span>
                            </a>
                            <a
                              href={`https://wa.me/${normalizePhone(m.phone)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 flex items-center justify-center sm:p-1 rounded-lg bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500 hover:text-black transition-colors shrink-0"
                              title="WhatsApp Mechanic"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMechanic(m);
                                setShowMechanicModal(true);
                              }}
                              className="w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 hover:border-[#FFC107]/45 text-zinc-400 hover:text-white active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                              title="Edit mechanic"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {confirmDeleteMechId === m.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteMechanic(m.id)}
                                className="h-9 sm:h-8 px-3 rounded-lg bg-red-500 hover:bg-red-600 text-white text-[11px] font-bold shadow-xs active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteMechId(m.id)}
                                className="w-9 h-9 sm:w-8 sm:h-8 flex items-center justify-center rounded-lg bg-white/5 hover:bg-red-500/20 border border-white/10 hover:border-red-500/40 text-zinc-500 hover:text-red-400 active:scale-95 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                                title="Remove mechanic"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        {activeJob && (
                          <button
                            type="button"
                            onClick={() => setSelectedBooking(activeJob)}
                            className="w-full h-9 px-3 rounded-xl bg-[#0B0B0D] hover:bg-[#FFC107]/12 border border-amber-400/35 hover:border-[#FFC107] text-[11px] text-amber-300 font-semibold flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                          >
                            <span>Active Job: {activeJob.id}</span>
                            <span className="truncate ml-2 text-zinc-300">{activeJob.customerName}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 4: DYNAMIC CUSTOMER DIRECTORY (CRM)                       */}
          {/* ============================================================== */}
          {activeTab === 'customers' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h1 className="text-xl font-black text-white tracking-tight">
                    Customer Directory &amp; Lifetime Value
                  </h1>
                  <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
                    {dynamicCustomers.length} customers synced automatically from live bookings.
                  </p>
                </div>
              </div>

              {/* Customer Summary KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="admin-card-lift bg-[#141417] p-4 sm:p-5 rounded-2xl border border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-400">Total Customers</span>
                    <span className="w-8 h-8 rounded-lg bg-[#FFC107]/15 flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4 text-[#FFC107]" />
                    </span>
                  </div>
                  <div className="text-2xl font-extrabold text-white mt-2 font-mono tabular-nums">
                    {dynamicCustomers.length}
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1">Unique phone records</div>
                </div>

                <div className="admin-card-lift bg-[#141417] p-4 sm:p-5 rounded-2xl border border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-400">Lifetime Revenue</span>
                    <span className="w-8 h-8 rounded-lg bg-emerald-500/12 flex items-center justify-center shrink-0">
                      <IndianRupee className="w-4 h-4 text-emerald-400" />
                    </span>
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-400 mt-2 font-mono tabular-nums">
                    ₹{totalLifetimeRevenue.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1">Combined customer value</div>
                </div>

                <div className="admin-card-lift bg-[#141417] p-4 sm:p-5 rounded-2xl border border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-400">Repeat Riders</span>
                    <span className="w-8 h-8 rounded-lg bg-sky-500/12 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-sky-400" />
                    </span>
                  </div>
                  <div className="text-2xl font-extrabold text-white mt-2 font-mono tabular-nums">
                    {repeatRidersCount}
                  </div>
                  <div className="text-[11px] text-zinc-400 mt-1">2+ doorstep bookings</div>
                </div>
              </div>

              <div className="bg-[#141417] rounded-2xl border border-white/10 overflow-hidden">
                {dynamicCustomers.length === 0 ? (
                  <div className="py-16 px-4 text-center space-y-2.5">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
                      <Users className="w-5 h-5 text-zinc-500" />
                    </div>
                    <p className="text-sm font-bold text-white">No customers recorded yet</p>
                    <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                      Customers appear here automatically as bookings come in or are added manually.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Mobile Customer Cards (< md) */}
                    <div className="md:hidden divide-y divide-white/10">
                      {dynamicCustomers.map((c) => (
                        <div key={c.id} className="p-4 space-y-2.5 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="font-mono text-[10px] text-[#FFC107] font-bold tabular-nums">
                                {c.id}
                              </span>
                              <div className="font-bold text-white text-sm truncate">{c.name}</div>
                              <a
                                href={`tel:${c.phone.replace(/[^0-9+]/g, '')}`}
                                className="text-[11px] font-mono text-zinc-400 hover:text-[#FFC107] tabular-nums"
                              >
                                {c.phone}
                              </a>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-mono font-black text-emerald-400 text-sm tabular-nums">
                                ₹{c.totalSpent.toLocaleString('en-IN')}
                              </div>
                              <div className="text-[10px] text-zinc-400 tabular-nums">
                                {c.totalBookings} booking{c.totalBookings === 1 ? '' : 's'}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-300 bg-[#0B0B0D] px-2.5 py-2 rounded-lg border border-white/8">
                            <span className="font-semibold text-white">{c.vehicle}</span>
                            <span className="text-zinc-500">·</span>
                            <span className="inline-flex items-center gap-1 text-zinc-400">
                              <MapPin className="w-3 h-3 text-[#FFC107]" />
                              <span>{c.location}</span>
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSearchQuery(c.phone);
                                setFilterStatus('all');
                                setActiveTab('all_bookings');
                              }}
                              className="h-9 rounded-xl bg-white/5 hover:bg-[#FFC107] border border-white/10 hover:border-[#FFC107] hover:text-black text-zinc-200 font-semibold text-xs active:scale-[0.97] transition-all cursor-pointer"
                            >
                              Booking History
                            </button>
                            <a
                              href={`https://wa.me/${normalizePhone(c.phone)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-9 rounded-xl bg-emerald-500/15 hover:bg-emerald-500 border border-emerald-500/30 hover:border-emerald-500 text-emerald-400 hover:text-black font-semibold text-xs inline-flex items-center justify-center gap-1.5 active:scale-[0.97] transition-all"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#0B0B0D] text-zinc-400 text-[11px] font-semibold tracking-wider uppercase border-b border-white/10">
                          <tr>
                            <th className="py-3.5 px-4">ID</th>
                            <th className="py-3.5 px-4">Customer</th>
                            <th className="py-3.5 px-4">Phone</th>
                            <th className="py-3.5 px-4">Location</th>
                            <th className="py-3.5 px-4">Vehicle</th>
                            <th className="py-3.5 px-4 text-right">Bookings</th>
                            <th className="py-3.5 px-4 text-right">Lifetime Spend</th>
                            <th className="py-3.5 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {dynamicCustomers.map((c) => (
                            <tr key={c.id} className="hover:bg-white/[0.02] transition-colors">
                              <td className="py-3 px-4 font-mono font-semibold text-[#FFC107] tabular-nums">{c.id}</td>
                              <td className="py-3 px-4 font-bold text-white">{c.name}</td>
                              <td className="py-3 px-4 text-zinc-300 font-mono tabular-nums">{c.phone}</td>
                              <td className="py-3 px-4 text-zinc-400">{c.location}</td>
                              <td className="py-3 px-4 text-zinc-200">{c.vehicle}</td>
                              <td className="py-3 px-4 text-right font-mono font-bold text-white tabular-nums">
                                {c.totalBookings}
                              </td>
                              <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400 tabular-nums">
                                ₹{c.totalSpent.toLocaleString('en-IN')}
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSearchQuery(c.phone);
                                      setFilterStatus('all');
                                      setActiveTab('all_bookings');
                                    }}
                                    className="h-8 px-3 rounded-lg bg-white/5 hover:bg-[#FFC107] border border-white/10 hover:border-[#FFC107] hover:text-black text-zinc-200 font-semibold text-[11px] active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                                  >
                                    History
                                  </button>
                                  <a
                                    href={`https://wa.me/${normalizePhone(c.phone)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="h-8 inline-flex items-center gap-1 px-3 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 border border-emerald-500/30 hover:border-emerald-500 text-emerald-400 hover:text-black font-semibold text-[11px] active:scale-[0.97] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                                  >
                                    <MessageCircle className="w-3 h-3" />
                                    <span>WhatsApp</span>
                                  </a>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 5: SERVICES & PRICING MASTER                              */}
          {/* ============================================================== */}
          {activeTab === 'services' && (
            <Suspense fallback={<AdminTabFallback />}>
              <AdminServicesView
                packages={servicePackages}
                onUpdatePackage={(updated) => {
                  setServicePackages((prev) =>
                    prev.map((p) => (p.id === updated.id ? updated : p))
                  );
                  triggerToast(`Updated tariff for ${updated.name}.`);
                }}
                onBookPackage={(pkg) => {
                  setPreselectedPkg(pkg);
                  setShowNewBookingModal(true);
                }}
              />
            </Suspense>
          )}

          {/* ============================================================== */}
          {/* VIEW 6: INVOICES & PAYMENTS                                    */}
          {/* ============================================================== */}
          {activeTab === 'invoices' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-xl font-black text-white tracking-tight">
                    Digital Invoices & Billing
                  </h1>
                  <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
                    {invoices.length} invoices generated · ₹{paidInvoicesTotal.toLocaleString('en-IN')} collected
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(['all', 'Paid', 'Unpaid'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setInvoiceStatusFilter(st)}
                      className={`h-9 px-3.5 rounded-xl text-xs font-bold transition-all active:scale-[0.97] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107] ${
                        invoiceStatusFilter === st
                          ? 'bg-[#FFC107] text-black shadow-[0_2px_10px_rgba(255,193,7,0.25)] border border-amber-500/40'
                          : 'bg-[#141417] text-zinc-400 border border-white/10 hover:text-white hover:border-[#FFC107]/45'
                      }`}
                    >
                      {st === 'all' ? 'All' : st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Generate Invoice Strip for unbilled bookings */}
              {bookingsWithoutInvoice.length > 0 && (
                <div className="p-3.5 sm:p-4 rounded-2xl bg-[#141417] border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-zinc-300">
                    <strong className="text-[#FFC107] font-mono tabular-nums">
                      {bookingsWithoutInvoice.length}
                    </strong>{' '}
                    active bookings do not have an invoice yet.
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {bookingsWithoutInvoice.slice(0, 3).map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => handleGenerateInvoice(b)}
                        className="h-8 px-3 rounded-lg bg-[#0B0B0D] hover:bg-[#FFC107] hover:text-black border border-white/10 hover:border-[#FFC107] text-zinc-200 font-semibold active:scale-[0.97] transition-all cursor-pointer"
                      >
                        + Invoice {b.id}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-[#141417] rounded-2xl border border-white/10 overflow-hidden">
                {visibleInvoices.length === 0 ? (
                  <div className="py-16 px-4 text-center space-y-2.5">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
                      <Receipt className="w-5 h-5 text-zinc-500" />
                    </div>
                    <p className="text-sm font-bold text-white">No invoices match this filter</p>
                    <p className="text-xs text-zinc-400">
                      Generate an invoice from any booking to view and print billing records.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Mobile Invoice Cards (< md) */}
                    <div className="md:hidden divide-y divide-white/10">
                      {visibleInvoices.map((inv) => (
                        <div key={inv.invoiceNumber} className="p-4 space-y-2.5 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-[#FFC107] tabular-nums">
                                  {inv.invoiceNumber}
                                </span>
                                <span className="font-mono text-[10px] text-zinc-500 tabular-nums">
                                  {inv.bookingId}
                                </span>
                              </div>
                              <div className="font-bold text-white text-sm truncate mt-0.5">
                                {inv.customerName}
                              </div>
                              <div className="text-[11px] text-zinc-400 truncate">
                                {inv.vehicle} · {inv.date}
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="font-mono font-black text-white text-sm tabular-nums">
                                ₹{inv.total.toLocaleString('en-IN')}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleToggleInvoicePaid(inv)}
                                className={`mt-1 px-2.5 py-0.5 rounded-lg text-[10px] font-bold border transition-all active:scale-95 cursor-pointer ${
                                  inv.paymentStatus === 'Paid'
                                    ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                                    : 'bg-amber-400/15 border-amber-400/30 text-amber-300'
                                }`}
                              >
                                {inv.paymentStatus}
                              </button>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setShowInvoiceModal(inv)}
                            className="w-full h-9 rounded-xl bg-[#0B0B0D] hover:bg-[#FFC107] hover:text-black border border-white/10 hover:border-[#FFC107] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 active:scale-[0.97] transition-all cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Open Invoice &amp; Print</span>
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-[#0B0B0D] text-zinc-400 text-[11px] font-semibold tracking-wider uppercase border-b border-white/10">
                          <tr>
                            <th className="py-3.5 px-4">Invoice #</th>
                            <th className="py-3.5 px-4">Date</th>
                            <th className="py-3.5 px-4">Booking Ref</th>
                            <th className="py-3.5 px-4">Customer</th>
                            <th className="py-3.5 px-4">Vehicle</th>
                            <th className="py-3.5 px-4 text-right">Amount</th>
                            <th className="py-3.5 px-4">Status</th>
                            <th className="py-3.5 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {visibleInvoices.map((inv) => (
                            <tr key={inv.invoiceNumber} className="hover:bg-white/[0.02] transition-colors">
                              <td className="py-3 px-4 font-mono font-bold text-[#FFC107] tabular-nums">
                                {inv.invoiceNumber}
                              </td>
                              <td className="py-3 px-4 font-mono text-zinc-400 tabular-nums">
                                {inv.date}
                              </td>
                              <td className="py-3 px-4 font-mono text-white tabular-nums">
                                {inv.bookingId}
                              </td>
                              <td className="py-3 px-4 font-semibold text-white">{inv.customerName}</td>
                              <td className="py-3 px-4 text-zinc-400">{inv.vehicle}</td>
                              <td className="py-3 px-4 text-right font-mono font-bold text-white tabular-nums">
                                ₹{inv.total.toLocaleString('en-IN')}
                              </td>
                              <td className="py-3 px-4">
                                <button
                                  type="button"
                                  onClick={() => handleToggleInvoicePaid(inv)}
                                  className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold border transition-all active:scale-95 cursor-pointer ${
                                    inv.paymentStatus === 'Paid'
                                      ? 'bg-emerald-500/15 border-emerald-500/30 hover:border-emerald-400/60 text-emerald-400'
                                      : 'bg-amber-400/15 border-amber-400/30 hover:border-amber-300/60 text-amber-300'
                                  }`}
                                  title="Click to toggle Paid / Unpaid"
                                >
                                  {inv.paymentStatus}
                                </button>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <button
                                  type="button"
                                  onClick={() => setShowInvoiceModal(inv)}
                                  className="h-8 inline-flex items-center gap-1.5 px-3 rounded-lg bg-white/5 hover:bg-[#FFC107] border border-white/10 hover:border-[#FFC107] hover:text-black text-white text-xs font-semibold active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Open</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 7: DIGITAL JOB CARDS                                      */}
          {/* ============================================================== */}
          {activeTab === 'job_cards' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-xl font-black text-white tracking-tight">
                  Digital 12-Point Job Cards
                </h1>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Interactive mechanic inspection checklists and customer sign-off certificates.
                </p>
              </div>

              {bookingsWithoutJobCard.length > 0 && (
                <div className="p-3.5 sm:p-4 rounded-2xl bg-[#141417] border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span className="text-zinc-300">
                    Create a 12-point inspection card for active bookings:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {bookingsWithoutJobCard.slice(0, 3).map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => handleGenerateJobCard(b)}
                        className="h-8 px-3 rounded-lg bg-[#0B0B0D] hover:bg-[#FFC107] hover:text-black border border-white/10 hover:border-[#FFC107] text-zinc-200 font-semibold active:scale-[0.97] transition-all cursor-pointer"
                      >
                        + Job Card {b.id}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobCards.map((jc) => {
                  const doneCount = jc.checklist.filter((c) => c.checked).length;
                  const pct = jc.checklist.length > 0 ? Math.round((doneCount / jc.checklist.length) * 100) : 0;
                  return (
                    <div
                      key={jc.jobCardNumber}
                      className="admin-card-lift bg-[#141417] p-5 rounded-2xl border border-white/10 space-y-3.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-[#FFC107] tabular-nums">
                          {jc.jobCardNumber} · {jc.bookingId}
                        </span>
                        <span className="font-mono text-zinc-400 tabular-nums">{jc.date}</span>
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-base">{jc.customerName}</h3>
                        <p className="text-xs text-zinc-400">
                          {jc.vehicle} · Mechanic: {jc.mechanicName}
                        </p>
                      </div>
                      <p className="text-xs text-zinc-300 bg-[#0B0B0D] p-3 rounded-xl border border-white/8 leading-relaxed">
                        {jc.mechanicNotes}
                      </p>
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-zinc-400 font-medium">Inspection Progress</span>
                          <span className="font-mono font-bold text-white tabular-nums">
                            {doneCount}/{jc.checklist.length} points ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              pct === 100 ? 'bg-emerald-400' : 'bg-[#FFC107]'
                            }`}
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-2.5 border-t border-white/10 text-xs">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            jc.customerSignOff ? 'text-emerald-400' : 'text-amber-300'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {jc.customerSignOff ? 'Signed Off' : 'Pending Sign-Off'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowJobCardModal(jc)}
                          className="h-9 px-3.5 rounded-xl bg-[#FFC107] hover:bg-amber-300 text-black font-bold text-xs border border-amber-500/40 shadow-[0_2px_10px_rgba(255,193,7,0.22)] active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                        >
                          Edit / Print
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW 8: QR SERVICE RECORDS                                     */}
          {/* ============================================================== */}
          {activeTab === 'qr_records' && (
            <Suspense fallback={<AdminTabFallback />}>
              <AdminQRRecordsView
                bookings={bookings}
                onViewBooking={(b) => setSelectedBooking(b)}
              />
            </Suspense>
          )}

          {/* ============================================================== */}
          {/* VIEW 9: LIVE REPORTS & ANALYTICS                               */}
          {/* ============================================================== */}
          {activeTab === 'reports' && (
            <Suspense fallback={<AdminTabFallback />}>
              <AdminReportsView
                bookings={bookings}
                mechanics={mechanics}
                invoices={invoices}
                onExportCSV={() => handleExportCSV()}
                onExportJSON={handleExportJSONBackup}
              />
            </Suspense>
          )}

          {/* ============================================================== */}
          {/* VIEW 10: LIVE BOOKING ALERTS STREAM                            */}
          {/* ============================================================== */}
          {activeTab === 'notifications' && (
            <Suspense fallback={<AdminTabFallback />}>
              <AdminLiveAlertsView
                alerts={alerts}
                unreadCount={unreadAlertsCount}
                bookings={bookings}
                mechanics={mechanics}
                fallbackWhatsApp={businessSettings.whatsappNumber}
                desktopPermission={desktopPermission}
                soundEnabled={soundConfig.enabled}
                soundConfig={soundConfig}
                onUpdateSoundConfig={handleUpdateSoundConfig}
                onApplyBestSettings={() => {
                  void soundService.unlockAudio();
                  handleUpdateSoundConfig({
                    enabled: true,
                    volume: Math.max(soundConfig.volume, 0.85),
                    tone: 'chime_sequence',
                    voiceAnnounce: true,
                    repeatUntilAck: true,
                    varyPerBooking: true
                  });
                  if (desktopPermission === 'default') {
                    void handleRequestDesktopPermission();
                  }
                  triggerToast('Best live booking alert settings enabled (including background tabs).');
                }}
                filterType={alertFilterType}
                searchQuery={alertSearchQuery}
                onChangeFilterType={setAlertFilterType}
                onChangeSearchQuery={setAlertSearchQuery}
                onTestSound={() => handleTestSound()}
                onTestUrgentSound={handleTestUrgentSound}
                onToggleAutoAlert={() => {
                  const next = !soundConfig.enabled;
                  if (next) void soundService.unlockAudio();
                  handleUpdateSoundConfig({ enabled: next });
                  triggerToast(`Sound alerts turned ${next ? 'ON' : 'OFF'}.`);
                }}
                onSimulateBooking={handleSimulateNewBooking}
                onMarkAllRead={() => acknowledgeBookingAlert()}
                onClearAll={() => {
                  soundService.stopRepeatingAlert();
                  setAlerts([]);
                }}
                onRequestDesktopPermission={handleRequestDesktopPermission}
                onTestBrowserNotification={handleTestBrowserNotification}
                ringingCount={ringingIds.length}
                onAcknowledgeAll={() => acknowledgeBookingAlert()}
                onToggleAlertRead={(id) =>
                  setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: !a.read } : a)))
                }
                onDeleteAlert={(id) => setAlerts((prev) => prev.filter((a) => a.id !== id))}
                onOpenBooking={(b) => {
                  acknowledgeBookingAlert(b.id);
                  setSelectedBooking(b);
                }}
                onOpenAssign={(b) => {
                  acknowledgeBookingAlert(b.id);
                  setShowAssignModal(b);
                }}
                onAcceptBooking={(b) => handleUpdateStatus(b.id, 'accepted', 'Accepted via Live Alerts Hub')}
              />
            </Suspense>
          )}

          {/* ============================================================== */}
          {/* VIEW 11: SYSTEM SETTINGS                                       */}
          {/* ============================================================== */}
          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-4xl">
              <div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight">System Settings</h1>
                <p className="text-xs text-zinc-400 mt-1">
                  Configure audio dispatch alerts, business contact details, and data exports.
                </p>
              </div>

              {/* Audio Notification Settings */}
              <div className="bg-[#141417] p-4 sm:p-6 rounded-2xl border border-white/10 space-y-5 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between pb-4 border-b border-white/10 gap-3">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-white tracking-tight">
                      YES BIKE SERVICE – Live Booking Ringtone
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-mono text-zinc-400">
                      <span className="text-[#FFC107] font-semibold">3 Chimes → Voice → 2 Chimes</span>
                      <span>·</span>
                      <span>{BOOKING_RINGTONE_FILE}</span>
                      <span>·</span>
                      <span className="text-red-400">{URGENT_RINGTONE_FILE}</span>
                      <span>·</span>
                      <span className="text-emerald-400">{BABY_RINGTONE_FILE}</span>
                    </div>
                    <p className="text-xs text-zinc-400 pt-0.5 leading-relaxed">
                      Recommended sequence:{' '}
                      <span className="text-zinc-200 font-semibold">
                        Three quick notification chimes
                      </span>{' '}
                      → <span className="text-[#FFC107] font-semibold">Voice announcement</span> →{' '}
                      <span className="text-zinc-200 font-semibold">Two confirmation chimes</span>.
                      Plays automatically for every new booking, including in background tabs.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !soundConfig.enabled;
                      if (next) void soundService.unlockAudio();
                      handleUpdateSoundConfig({ enabled: next });
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer shrink-0 self-start ${
                      soundConfig.enabled
                        ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-300'
                        : 'bg-[#0B0B0D] border-white/10 text-zinc-400'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        soundConfig.enabled ? 'bg-emerald-500' : 'bg-zinc-500'
                      }`}
                    />
                    <span>Sound: {soundConfig.enabled ? 'ON' : 'OFF'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    {
                      id: 'chime_sequence',
                      name: '3 Quick Chimes → Voice → 2 Confirm (Recommended)',
                      desc: 'Three quick chimes, automatic voice announcement, then two confirmation chimes',
                      full: true
                    },
                    {
                      id: 'baby_ringtone',
                      name: '🎵 Baby Ringtone (Justin)',
                      desc: `Plays ${BABY_RINGTONE_FILE} · Custom MP3 booking ringtone`,
                      full: true
                    },
                    {
                      id: 'two_tone',
                      name: 'Double Ding-Dong!',
                      desc: `Plays ${BOOKING_RINGTONE_FILE} · Crisp, warm chime`,
                      full: false
                    },
                    { id: 'doorstep', name: 'Classic Bell', desc: 'Single rich arrival chime', full: false },
                    { id: 'arpeggio', name: 'Harmonic Arpeggio', desc: 'Ascending 4-note melody', full: false },
                    { id: 'dispatch', name: 'Express Dispatch', desc: 'Crisp triple-pulse alert', full: false }
                  ].map((tone) => (
                    <div
                      key={tone.id}
                      onClick={() => {
                        handleUpdateSoundConfig({ tone: tone.id as AlertSoundTone });
                        handleTestSound(tone.id as AlertSoundTone);
                      }}
                      className={`${tone.full ? 'sm:col-span-2' : ''} p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                        soundConfig.tone === tone.id
                          ? 'bg-[#FFC107]/12 border-[#FFC107] text-white'
                          : 'bg-[#0B0B0D] border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      <div>
                        <div className="font-bold text-xs text-white">{tone.name}</div>
                        <div className="text-[10px] text-zinc-400">{tone.desc}</div>
                      </div>
                      <Play className="w-3.5 h-3.5 text-[#FFC107] shrink-0" />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0B0B0D] border border-white/10 cursor-pointer">
                    <div>
                      <div className="font-bold text-white">Repeat until acknowledged</div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">
                        Re-rings cleanly after each chime + voice cycle finishes until silenced
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={soundConfig.repeatUntilAck}
                      onChange={(e) =>
                        handleUpdateSoundConfig({ repeatUntilAck: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#FFC107] cursor-pointer shrink-0"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0B0B0D] border border-white/10 cursor-pointer">
                    <div>
                      <div className="font-bold text-white">Voice Announcement</div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">
                        {soundConfig.voiceAnnounce
                          ? `${VOICE_ALERT_SCRIPTS[soundConfig.voiceScript].label} · ${
                              soundConfig.voiceGender === 'female'
                                ? 'Female'
                                : soundConfig.voiceGender === 'male'
                                  ? 'Male'
                                  : 'Auto'
                            } voice`
                          : 'Chime only (voice muted)'}
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={soundConfig.voiceAnnounce}
                      onChange={(e) =>
                        handleUpdateSoundConfig({ voiceAnnounce: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#FFC107] cursor-pointer shrink-0"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0B0B0D] border border-white/10 cursor-pointer">
                    <div>
                      <div className="font-bold text-white">Different alert for every new booking</div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">
                        Rotates 5 distinct chime profiles so back-to-back bookings stand out
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={soundConfig.varyPerBooking}
                      onChange={(e) =>
                        handleUpdateSoundConfig({ varyPerBooking: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#FFC107] cursor-pointer shrink-0"
                    />
                  </label>
                  <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0B0B0D] border border-white/10">
                    <div className="min-w-0">
                      <div className="font-bold text-white">Background tab alerts</div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">
                        {desktopPermission === 'granted'
                          ? 'Active — plays & notifies even when tab is in background'
                          : desktopPermission === 'denied'
                            ? 'Blocked in browser site settings'
                            : 'Allow browser alerts for background tab wake-up'}
                      </div>
                    </div>
                    {desktopPermission === 'granted' ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-black text-[10px] shrink-0">
                        ON
                      </span>
                    ) : desktopPermission === 'default' ? (
                      <button
                        type="button"
                        onClick={handleRequestDesktopPermission}
                        className="px-2.5 py-1 rounded-lg bg-[#FFC107] hover:bg-amber-300 text-black font-black text-[10px] cursor-pointer shrink-0"
                      >
                        Enable
                      </button>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/35 text-red-300 font-bold text-[10px] shrink-0">
                        Blocked
                      </span>
                    )}
                  </div>
                </div>

                {/* Voice Alert Script & Voice Style */}
                <div
                  className={`p-4 rounded-xl bg-[#0B0B0D] border border-white/10 space-y-3.5 transition-opacity ${
                    soundConfig.voiceAnnounce ? 'opacity-100' : 'opacity-55'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-black text-white text-xs uppercase tracking-wider">
                        Voice Alert Script
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">
                        Plays 3 quick notification chimes → selected voice announcement → 2 confirmation chimes.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (!soundConfig.voiceAnnounce) {
                          handleUpdateSoundConfig({ voiceAnnounce: true });
                        }
                        soundService.previewVoiceAlert(
                          soundConfig.voiceScript,
                          soundConfig.voiceGender
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FFC107]/15 hover:bg-[#FFC107]/25 border border-[#FFC107]/40 text-[#FFC107] font-bold text-[11px] cursor-pointer shrink-0"
                    >
                      <Play className="w-3 h-3 fill-[#FFC107]" />
                      <span>Preview Sequence</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {(['recommended', 'sequence', 'short', 'full'] as VoiceAlertScript[]).map(
                      (scriptKey) => {
                        const def = VOICE_ALERT_SCRIPTS[scriptKey];
                        const active = soundConfig.voiceScript === scriptKey;
                        return (
                          <div
                            key={scriptKey}
                            onClick={() => {
                              handleUpdateSoundConfig({
                                voiceAnnounce: true,
                                voiceScript: scriptKey
                              });
                              soundService.previewVoiceAlert(scriptKey, soundConfig.voiceGender);
                            }}
                            className={`p-3 rounded-xl border flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#FFC107]/10 border-[#FFC107]'
                                : 'bg-[#141417] border-white/10 hover:border-white/25'
                            }`}
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-xs text-white">{def.label}</span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${
                                    scriptKey === 'recommended'
                                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                      : scriptKey === 'sequence'
                                        ? 'bg-[#FFC107]/15 text-[#FFC107] border border-[#FFC107]/30'
                                        : 'bg-white/5 text-zinc-300 border border-white/10'
                                  }`}
                                >
                                  {def.badge}
                                </span>
                              </div>
                              <p className="text-[11px] text-zinc-300 leading-relaxed">
                                “{def.text}”
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-label={`Play ${def.label}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUpdateSoundConfig({
                                  voiceAnnounce: true,
                                  voiceScript: scriptKey
                                });
                                soundService.previewVoiceAlert(scriptKey, soundConfig.voiceGender);
                              }}
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#FFC107] border-[#FFC107] text-black'
                                  : 'bg-[#0B0B0D] border-white/15 text-[#FFC107] hover:border-[#FFC107]/60'
                              }`}
                            >
                              <Play className="w-3 h-3 fill-current" />
                            </button>
                          </div>
                        );
                      }
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-white/10">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-zinc-300 mr-1">Voice Style:</span>
                      {(
                        [
                          { id: 'female', label: 'Female (Professional)' },
                          { id: 'male', label: 'Male (Professional)' },
                          { id: 'auto', label: 'Auto' }
                        ] as Array<{ id: VoiceAlertGender; label: string }>
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            handleUpdateSoundConfig({
                              voiceAnnounce: true,
                              voiceGender: opt.id
                            });
                            soundService.previewVoiceAlert(soundConfig.voiceScript, opt.id);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                            soundConfig.voiceGender === opt.id
                              ? 'bg-[#FFC107]/15 border-[#FFC107] text-[#FFC107]'
                              : 'bg-[#141417] border-white/10 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                    <span className="text-[10px] text-zinc-400 font-mono truncate max-w-full">
                      Active: {matchedVoiceLabel}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#0B0B0D] border border-white/10 text-[11px]">
                  <span className="text-zinc-400">
                    Last notified booking ID (dedupe):{' '}
                    <span className="font-mono font-bold text-white">
                      {lastNotifiedBookingId || 'None yet'}
                    </span>
                  </span>
                  <span
                    className={`font-bold ${
                      audioUnlocked ? 'text-emerald-400' : 'text-[#FFC107]'
                    }`}
                  >
                    {audioUnlocked ? 'Audio unlocked' : 'Click once to unlock audio'}
                  </span>
                </div>

                <div>
                  <div className="flex justify-between font-bold mb-1.5">
                    <span className="text-white">Volume</span>
                    <span className="font-mono text-[#FFC107] tabular-nums">
                      {Math.round(soundConfig.volume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.05"
                    value={soundConfig.volume}
                    onChange={(e) => handleUpdateSoundConfig({ volume: parseFloat(e.target.value) })}
                    className="w-full accent-[#FFC107] cursor-pointer"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleTestSound()}
                    className="h-9 sm:h-10 inline-flex items-center gap-1.5 px-4 rounded-xl bg-[#FFC107] hover:bg-amber-300 text-black font-bold text-xs border border-amber-500/40 shadow-[0_2px_10px_rgba(255,193,7,0.25)] active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                  >
                    <Play className="w-3.5 h-3.5 fill-black" />
                    <span>Test Ringtone</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleTestUrgentSound}
                    className="h-9 sm:h-10 inline-flex items-center gap-1.5 px-4 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/35 text-red-300 font-bold text-xs active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                  >
                    <BellRing className="w-3.5 h-3.5" />
                    <span>Test Urgent Ringtone</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSimulateNewBooking}
                    className="h-9 sm:h-10 inline-flex items-center gap-1.5 px-4 rounded-xl bg-[#0B0B0D] hover:bg-white/10 border border-white/10 hover:border-[#FFC107]/45 text-white font-semibold text-xs active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#FFC107]" />
                    <span>Simulate Incoming Booking</span>
                  </button>
                  {ringingIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => acknowledgeBookingAlert()}
                      className="h-9 sm:h-10 inline-flex items-center gap-1.5 px-4 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold text-xs shadow-sm active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                      <BellRing className="w-3.5 h-3.5" />
                      <span>Acknowledge &amp; Silence</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Browser Notifications Settings (Cross-Tab Alerts) */}
              <div className="bg-[#141417] p-4 sm:p-6 rounded-2xl border border-white/10 space-y-4 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-black text-white">
                        Browser Notifications (Background Tab Alerts)
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                          desktopPermission === 'granted'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : desktopPermission === 'denied'
                            ? 'bg-red-500/15 text-red-300 border border-red-500/30'
                            : 'bg-zinc-800 text-zinc-300 border border-white/10'
                        }`}
                      >
                        {desktopPermission === 'granted'
                          ? 'Allowed'
                          : desktopPermission === 'denied'
                          ? 'Blocked'
                          : desktopPermission === 'unsupported'
                          ? 'Unsupported'
                          : 'Not Enabled'}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Show native desktop/mobile notifications and flash the tab title when a new booking arrives while this admin panel is in another tab. Click any alert to jump straight to the booking.
                    </p>
                  </div>
                  {desktopPermission === 'granted' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateBrowserNotifConfig({ enabled: !browserNotifConfig.enabled })
                      }
                      aria-label="Toggle browser notifications"
                      className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${
                        browserNotifConfig.enabled ? 'bg-[#FFC107]' : 'bg-zinc-700'
                      }`}
                    >
                      <span
                        className={`block w-4 h-4 rounded-full bg-black transition-transform absolute top-1 ${
                          browserNotifConfig.enabled ? 'left-7' : 'left-1'
                        }`}
                      />
                    </button>
                  )}
                </div>

                {desktopPermission === 'granted' && (
                  <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0B0B0D] border border-white/10 cursor-pointer">
                    <div>
                      <div className="font-bold text-white">Only notify when in another tab</div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">
                        Suppress OS popups while you are actively viewing this admin tab.
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={browserNotifConfig.onlyWhenBackground}
                      onChange={(e) =>
                        handleUpdateBrowserNotifConfig({ onlyWhenBackground: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#FFC107] cursor-pointer shrink-0"
                    />
                  </label>
                )}

                {desktopPermission === 'denied' && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-[11px] text-red-200 leading-relaxed">
                    Notifications are currently blocked by your browser. Click the site settings (lock/tune) icon in your browser&apos;s address bar, switch <strong className="text-white">Notifications</strong> to <strong className="text-white">Allow</strong>, and return here.
                  </div>
                )}

                {desktopPermission === 'unsupported' && (
                  <div className="p-3 rounded-xl bg-[#0B0B0D] border border-white/10 text-[11px] text-zinc-400">
                    Your current browser does not support the Notification API. Tab-title flashing and in-page sound chimes remain active.
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {desktopPermission === 'default' && (
                    <button
                      type="button"
                      onClick={handleRequestDesktopPermission}
                      className="h-9 sm:h-10 inline-flex items-center gap-1.5 px-4 rounded-xl bg-[#FFC107] hover:bg-amber-300 text-black font-bold text-xs border border-amber-500/40 shadow-[0_2px_10px_rgba(255,193,7,0.25)] active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                    >
                      <BellRing className="w-3.5 h-3.5" />
                      <span>Enable Browser Alerts</span>
                    </button>
                  )}
                  {desktopPermission === 'granted' && (
                    <button
                      type="button"
                      onClick={handleTestBrowserNotification}
                      className="h-9 sm:h-10 inline-flex items-center gap-1.5 px-4 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-bold text-xs active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    >
                      <BellRing className="w-3.5 h-3.5" />
                      <span>Send Test Alert</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Editable Business Configuration */}
              <form
                onSubmit={handleSaveBusinessSettings}
                className="bg-[#141417] p-4 sm:p-6 rounded-2xl border border-white/10 space-y-4 text-xs"
              >
                <h3 className="text-sm font-black text-white pb-2.5 border-b border-white/10">
                  Business &amp; Invoice Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-zinc-400 font-semibold mb-1">Helpline Number</label>
                    <input
                      type="text"
                      value={businessSettings.helpline}
                      onChange={(e) =>
                        setBusinessSettings({ ...businessSettings, helpline: e.target.value })
                      }
                      className="w-full min-h-[42px] sm:min-h-0 bg-[#0B0B0D] border border-white/10 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-[#FFC107]"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 font-semibold mb-1">
                      Default Dispatch WhatsApp
                    </label>
                    <input
                      type="text"
                      value={businessSettings.whatsappNumber}
                      onChange={(e) =>
                        setBusinessSettings({ ...businessSettings, whatsappNumber: e.target.value })
                      }
                      className="w-full min-h-[42px] sm:min-h-0 bg-[#0B0B0D] border border-white/10 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-[#FFC107]"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 font-semibold mb-1">Working Hours</label>
                    <input
                      type="text"
                      value={businessSettings.workingHours}
                      onChange={(e) =>
                        setBusinessSettings({ ...businessSettings, workingHours: e.target.value })
                      }
                      className="w-full min-h-[42px] sm:min-h-0 bg-[#0B0B0D] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#FFC107]"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-400 font-semibold mb-1">Invoice GSTIN</label>
                    <input
                      type="text"
                      value={businessSettings.gstin}
                      onChange={(e) =>
                        setBusinessSettings({ ...businessSettings, gstin: e.target.value })
                      }
                      className="w-full min-h-[42px] sm:min-h-0 bg-[#0B0B0D] border border-white/10 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-[#FFC107]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-zinc-400 font-semibold mb-1">Coverage Area</label>
                  <input
                    type="text"
                    value={businessSettings.coverageArea}
                    onChange={(e) =>
                      setBusinessSettings({ ...businessSettings, coverageArea: e.target.value })
                    }
                    className="w-full min-h-[42px] sm:min-h-0 bg-[#0B0B0D] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#FFC107]"
                  />
                </div>

                <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={handleExportJSONBackup}
                    className="h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-[#0B0B0D] hover:bg-white/10 border border-white/10 hover:border-[#FFC107]/45 text-zinc-200 font-semibold active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                  >
                    <Download className="w-3.5 h-3.5 text-[#FFC107]" />
                    <span>Download Full Backup (.json)</span>
                  </button>

                  <button
                    type="submit"
                    className="h-10 inline-flex items-center justify-center gap-1.5 px-5 rounded-xl bg-[#FFC107] hover:bg-amber-300 text-black font-bold border border-amber-500/50 shadow-[0_2px_10px_rgba(255,193,7,0.28)] hover:shadow-[0_4px_16px_rgba(255,193,7,0.4)] active:scale-[0.97] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Configuration</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>

        {/* Mobile Sticky Bottom Navigation Bar */}
        <nav
          aria-label="Mobile admin navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#141417]/95 backdrop-blur-md border-t border-white/10 px-1.5 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] grid grid-cols-5 gap-1 shadow-[0_-8px_24px_rgba(0,0,0,0.28)]"
        >
          <button
            type="button"
            onClick={() => handleSelectNav('dashboard')}
            className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-[#FFC107] text-black font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            <span className="truncate">Overview</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectNav('all_bookings')}
            className={`relative min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'all_bookings' || activeTab === 'new_bookings'
                ? 'bg-[#FFC107] text-black font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <CalendarCheck className="w-4 h-4 shrink-0" />
            <span className="truncate">Bookings</span>
            {stats.newBookings > 0 && activeTab !== 'all_bookings' && activeTab !== 'new_bookings' && (
              <span className="absolute top-1.5 right-3 w-2 h-2 rounded-full bg-red-500" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleSelectNav('notifications')}
            className={`relative min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'notifications'
                ? 'bg-[#FFC107] text-black font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Bell className="w-4 h-4 shrink-0" />
            <span className="truncate">Alerts</span>
            {unreadAlertsCount > 0 && (
              <span className="absolute top-1 right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-red-500 text-white text-[9px] font-black flex items-center justify-center font-mono tabular-nums">
                {unreadAlertsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleSelectNav('mechanics')}
            className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
              activeTab === 'mechanics'
                ? 'bg-[#FFC107] text-black font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <UserCheck className="w-4 h-4 shrink-0" />
            <span className="truncate">Fleet</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <Menu className="w-4 h-4 shrink-0" />
            <span className="truncate">More</span>
          </button>
        </nav>
      </div>

      {/* ================================================================== */}
      {/* MODALS (lazy-loaded & mounted strictly when open)                  */}
      {/* ================================================================== */}
      {showNewBookingModal && (
        <Suspense fallback={null}>
          <NewBookingModal
            isOpen={showNewBookingModal}
            onClose={() => {
              setShowNewBookingModal(false);
              setPreselectedPkg(null);
            }}
            onCreateBooking={handleCreateManualBooking}
            mechanics={mechanics}
            packages={servicePackages}
            preselectedPackage={preselectedPkg}
          />
        </Suspense>
      )}

      {selectedBooking && (
        <Suspense fallback={null}>
          <BookingDetailModal
            booking={selectedBooking}
            mechanics={mechanics}
            packages={servicePackages}
            fallbackWhatsApp={businessSettings.whatsappNumber}
            onClose={() => setSelectedBooking(null)}
            onUpdateStatus={handleUpdateStatus}
            onUpdateBooking={handleUpdateBooking}
            onDeleteBooking={handleDeleteBooking}
            onOpenAssign={(b) => setShowAssignModal(b)}
            onGenerateInvoice={handleGenerateInvoice}
            onGenerateJobCard={handleGenerateJobCard}
          />
        </Suspense>
      )}

      {showAssignModal && (
        <Suspense fallback={null}>
          <AssignMechanicModal
            booking={showAssignModal}
            mechanics={mechanics}
            fallbackWhatsApp={businessSettings.whatsappNumber}
            onClose={() => setShowAssignModal(null)}
            onAssign={handleAssignMechanic}
          />
        </Suspense>
      )}

      {showMechanicModal && (
        <Suspense fallback={null}>
          <MechanicFormModal
            isOpen={showMechanicModal}
            editingMechanic={editingMechanic}
            nextMechanicNumber={100 + mechanics.length + 1}
            onClose={() => {
              setShowMechanicModal(false);
              setEditingMechanic(null);
            }}
            onSave={handleSaveMechanic}
          />
        </Suspense>
      )}

      {showInvoiceModal && (
        <Suspense fallback={null}>
          <InvoiceModal
            invoice={showInvoiceModal}
            businessSettings={businessSettings}
            onClose={() => setShowInvoiceModal(null)}
            onTogglePaid={handleToggleInvoicePaid}
          />
        </Suspense>
      )}

      {showJobCardModal && (
        <Suspense fallback={null}>
          <JobCardModal
            jobCard={showJobCardModal}
            onClose={() => setShowJobCardModal(null)}
            onSaveJobCard={handleSaveJobCard}
          />
        </Suspense>
      )}
    </div>
  );
};
