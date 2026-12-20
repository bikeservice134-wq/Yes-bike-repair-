import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  Sparkles,
  CheckCheck,
  Trash2,
  BellRing,
  Radio,
  Bell,
  Search,
  Eye,
  UserCheck,
  MessageCircle,
  Phone,
  Wrench,
  CheckCircle2,
  Play,
  Mic,
  Repeat,
  Shuffle,
  ChevronDown,
  ChevronUp,
  Music,
  Square,
  X
} from 'lucide-react';
import { Booking, Mechanic } from '../../types/admin';
import {
  BABY_RINGTONE_FILE,
  BOOKING_CHIME_PROFILES,
  SequencePreviewPhase,
  SoundConfig,
  soundService,
  VOICE_ALERT_SCRIPTS,
  VoiceAlertScript
} from '../../services/soundService';
import {
  ADMIN_NEW_BOOKING_ALERT,
  buildCustomerWhatsAppUrl,
  buildMechanicWhatsAppUrl
} from './adminConstants';

export interface LiveAlert {
  id: string;
  bookingId?: string;
  customerName: string;
  phone: string;
  location: string;
  vehicle: string;
  service: string;
  amount: number;
  time: string;
  timestamp: number;
  read: boolean;
  type: 'new_booking' | 'mechanic_assigned' | 'status_change' | 'service_completed' | 'system';
  priority?: 'normal' | 'urgent';
  title: string;
  message: string;
}

interface AdminLiveAlertsViewProps {
  alerts: LiveAlert[];
  unreadCount: number;
  bookings: Booking[];
  mechanics: Mechanic[];
  fallbackWhatsApp: string;
  desktopPermission: string;
  soundEnabled: boolean;
  soundConfig?: SoundConfig;
  onUpdateSoundConfig?: (partial: Partial<SoundConfig>) => void;
  onApplyBestSettings?: () => void;
  filterType: string;
  searchQuery: string;
  onChangeFilterType: (val: string) => void;
  onChangeSearchQuery: (val: string) => void;
  onTestSound: () => void;
  onTestUrgentSound?: () => void;
  onToggleAutoAlert?: () => void;
  onSimulateBooking: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onRequestDesktopPermission: () => void;
  onTestBrowserNotification?: () => void;
  ringingCount?: number;
  onAcknowledgeAll?: () => void;
  onToggleAlertRead: (id: string) => void;
  onDeleteAlert: (id: string) => void;
  onOpenBooking: (booking: Booking) => void;
  onOpenAssign: (booking: Booking) => void;
  onAcceptBooking?: (booking: Booking) => void;
}

export const AdminLiveAlertsView: React.FC<AdminLiveAlertsViewProps> = ({
  alerts,
  unreadCount,
  bookings,
  mechanics,
  fallbackWhatsApp,
  desktopPermission,
  soundEnabled,
  soundConfig,
  onUpdateSoundConfig,
  onApplyBestSettings,
  filterType,
  searchQuery,
  onChangeFilterType,
  onChangeSearchQuery,
  onTestSound,
  onTestUrgentSound,
  onToggleAutoAlert,
  onSimulateBooking,
  onMarkAllRead,
  onClearAll,
  onRequestDesktopPermission,
  onTestBrowserNotification,
  ringingCount = 0,
  onAcknowledgeAll,
  onToggleAlertRead,
  onDeleteAlert,
  onOpenBooking,
  onOpenAssign,
  onAcceptBooking
}) => {
  const [studioOpen, setStudioOpen] = useState(true);
  const [previewPhase, setPreviewPhase] = useState<SequencePreviewPhase>('idle');
  const [activeProfileIdx, setActiveProfileIdx] = useState<number>(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const effectiveConfig: SoundConfig = soundConfig || {
    enabled: soundEnabled,
    volume: 0.85,
    tone: 'chime_sequence',
    repeatUntilAck: true,
    voiceAnnounce: true,
    voiceScript: 'recommended',
    voiceGender: 'female',
    varyPerBooking: true
  };

  const isBestSettingActive =
    effectiveConfig.enabled &&
    effectiveConfig.tone === 'chime_sequence' &&
    effectiveConfig.voiceAnnounce &&
    effectiveConfig.repeatUntilAck &&
    effectiveConfig.varyPerBooking;

  const handlePlaySequence = (scriptKey?: VoiceAlertScript, variantOverride?: number) => {
    const chosenScript = scriptKey ?? effectiveConfig.voiceScript;
    const chosenVariant =
      typeof variantOverride === 'number'
        ? variantOverride
        : effectiveConfig.varyPerBooking
        ? (activeProfileIdx + 1) % BOOKING_CHIME_PROFILES.length
        : 0;
    setActiveProfileIdx(chosenVariant);
    if (scriptKey && onUpdateSoundConfig) {
      onUpdateSoundConfig({
        enabled: true,
        tone: 'chime_sequence',
        voiceAnnounce: true,
        voiceScript: scriptKey
      });
    }
    soundService.previewVoiceAlert(
      chosenScript,
      effectiveConfig.voiceGender,
      'normal',
      chosenVariant,
      (phase) => {
        if (mountedRef.current) setPreviewPhase(phase);
      }
    );
  };

  const filteredAlerts = alerts.filter((a) => {
    if (filterType === 'unread' && a.read) return false;
    if (filterType !== 'all' && filterType !== 'unread' && a.type !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        a.customerName.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q) ||
        (a.bookingId || '').toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q) ||
        a.vehicle.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FFC107]/15 border border-[#FFC107]/30 flex items-center justify-center shrink-0 mt-0.5">
            <Radio className="w-5 h-5 text-[#FFC107]" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Live Booking Alerts &amp; Dispatch Stream
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
              Real-time incoming customer bookings with instant dispatch, mechanic WhatsApp forwarding, and chime monitoring.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ringingCount > 0 && onAcknowledgeAll && (
            <button
              type="button"
              onClick={onAcknowledgeAll}
              className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold transition-colors cursor-pointer animate-pulse whitespace-nowrap shrink-0"
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>Acknowledge &amp; Silence ({ringingCount})</span>
            </button>
          )}

          {onToggleAutoAlert && (
            <button
              type="button"
              onClick={onToggleAutoAlert}
              className={`min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                soundEnabled
                  ? 'bg-emerald-500/12 hover:bg-emerald-500/20 border-emerald-500/35 text-emerald-300'
                  : 'bg-[#141417] hover:bg-white/10 border-white/15 text-zinc-400 hover:text-white'
              }`}
              title="Toggle automatic ringtone alerts for new bookings"
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  soundEnabled ? 'bg-emerald-500' : 'bg-zinc-500'
                }`}
              />
              <span>Sound: {soundEnabled ? 'ON' : 'OFF'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onTestSound}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141417] hover:bg-[#FFC107]/15 border border-[#FFC107]/35 text-xs font-semibold text-[#FFC107] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Test Ringtone</span>
          </button>

          {onTestUrgentSound && (
            <button
              type="button"
              onClick={onTestUrgentSound}
              className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141417] hover:bg-red-500/15 border border-red-500/35 text-xs font-semibold text-red-300 transition-all cursor-pointer whitespace-nowrap shrink-0"
              title="Preview the separate ringtone played for urgent / breakdown bookings"
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>Test Urgent</span>
            </button>
          )}

          <button
            type="button"
            onClick={onSimulateBooking}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFC107] hover:bg-amber-300 text-black text-xs font-bold border border-amber-500/45 shadow-[0_2px_10px_rgba(255,193,7,0.25)] active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Simulate Live Booking</span>
          </button>

          <button
            type="button"
            onClick={onMarkAllRead}
            disabled={unreadCount === 0}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141417] hover:bg-white/10 border border-white/10 hover:border-emerald-500/40 text-xs font-semibold text-white active:scale-[0.97] transition-all cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Mark All Read</span>
          </button>

          <button
            type="button"
            onClick={onClearAll}
            disabled={alerts.length === 0}
            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141417] hover:bg-red-500/15 border border-white/10 hover:border-red-500/40 text-xs font-semibold text-zinc-400 hover:text-red-400 active:scale-[0.97] transition-all cursor-pointer disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>

          {desktopPermission === 'default' && (
            <button
              type="button"
              onClick={onRequestDesktopPermission}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#141417] hover:bg-white/10 border border-[#FFC107]/40 text-xs font-semibold text-[#FFC107] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>Enable Browser Alerts</span>
            </button>
          )}

          {desktopPermission === 'granted' && onTestBrowserNotification && (
            <button
              type="button"
              onClick={onTestBrowserNotification}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/35 text-xs font-semibold text-emerald-300 transition-all cursor-pointer whitespace-nowrap shrink-0"
              title="Send a test browser notification (works even in another tab)"
            >
              <BellRing className="w-3.5 h-3.5" />
              <span>Test Browser Alert</span>
            </button>
          )}

          {desktopPermission === 'denied' && (
            <span
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-semibold text-red-300 whitespace-nowrap shrink-0"
              title="Notifications are blocked in your browser site settings. Click the lock icon in the address bar to allow."
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Alerts Blocked in Browser</span>
            </span>
          )}
        </div>
      </div>

      {/* 4 Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="admin-card-lift bg-[#141417] p-3.5 sm:p-5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-semibold text-zinc-400">Total Logged</span>
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-500/12 flex items-center justify-center shrink-0">
              <Radio className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
            </span>
          </div>
          <div className="text-xl sm:text-3xl font-extrabold text-white mt-2 tracking-tight tabular-nums">
            {alerts.length}
          </div>
          <div className="text-[10px] sm:text-[11px] font-medium text-emerald-400 mt-1">Firestore listener active</div>
        </div>

        <div className="admin-card-lift bg-[#141417] p-3.5 sm:p-5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-semibold text-zinc-400">Unread Alerts</span>
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-red-500/12 flex items-center justify-center shrink-0">
              <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400" />
            </span>
          </div>
          <div
            className={`text-xl sm:text-3xl font-extrabold mt-2 tracking-tight tabular-nums ${
              unreadCount > 0 ? 'text-red-400' : 'text-white'
            }`}
          >
            {unreadCount}
          </div>
          <div className="text-[10px] sm:text-[11px] text-zinc-400 mt-1">
            {unreadCount > 0 ? 'Pending review' : 'All caught up'}
          </div>
        </div>

        <div className="admin-card-lift bg-[#141417] p-3.5 sm:p-5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-semibold text-zinc-400">New Bookings</span>
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#FFC107]/15 flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFC107]" />
            </span>
          </div>
          <div className="text-xl sm:text-3xl font-extrabold text-[#FFC107] mt-2 tracking-tight tabular-nums">
            {alerts.filter((a) => a.type === 'new_booking').length}
          </div>
          <div className="text-[10px] sm:text-[11px] text-zinc-400 mt-1">Incoming jobs</div>
        </div>

        <div className="admin-card-lift bg-[#141417] p-3.5 sm:p-5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] sm:text-xs font-semibold text-zinc-400">Audio Monitor</span>
            <span
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center shrink-0 ${
                soundEnabled ? 'bg-[#FFC107]/15' : 'bg-white/5'
              }`}
            >
              <Volume2 className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${soundEnabled ? 'text-[#FFC107]' : 'text-zinc-500'}`} />
            </span>
          </div>
          <div className="text-xl sm:text-3xl font-extrabold text-white mt-2 tracking-tight">
            {soundEnabled ? 'Active' : 'Muted'}
          </div>
          <div className="text-[10px] sm:text-[11px] text-zinc-400 mt-1">3 chimes · Voice · 2 chimes</div>
        </div>
      </div>

      {/* Live Booking Ringtone Studio & Specification Card */}
      <section className="bg-[#141417] rounded-2xl border border-white/10 overflow-hidden">
        <div className="h-1 w-full bg-[#FFC107]" />
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold tracking-wide text-[#FFC107]">
              Live Booking Alert
            </div>
            <h2 className="text-sm sm:text-lg font-extrabold text-white tracking-tight">
              YES BIKE SERVICE – Live Booking Ringtone
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handlePlaySequence()}
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-[#FFC107] hover:bg-amber-300 text-black text-xs font-bold border border-amber-500/45 shadow-[0_2px_10px_rgba(255,193,7,0.22)] active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
            >
              <Play className="w-3.5 h-3.5 fill-black" />
              <span>{previewPhase === 'idle' ? 'Play Ringtone Sequence' : 'Playing Sequence...'}</span>
            </button>

            {onApplyBestSettings && (
              <button
                type="button"
                onClick={onApplyBestSettings}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  isBestSettingActive
                    ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-300'
                    : 'bg-[#0B0B0D] hover:bg-white/10 border-white/10 text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isBestSettingActive ? 'Best Settings Active' : 'Apply Best Settings'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setStudioOpen((v) => !v)}
              aria-label={studioOpen ? 'Collapse ringtone studio' : 'Expand ringtone studio'}
              className="p-2 rounded-xl bg-[#0B0B0D] hover:bg-white/10 border border-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              {studioOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {studioOpen && (
          <>
            <div className="p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
              {/* Left Column: Notification Card Preview + Voice Alert Scripts */}
              <div className="lg:col-span-6 space-y-4">
                {/* Live Popup Preview */}
                <div className="p-4 rounded-xl bg-[#0B0B0D] border border-white/10 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#FFC107] text-black flex items-center justify-center shrink-0">
                        <BellRing className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold text-white tracking-tight">
                          {ADMIN_NEW_BOOKING_ALERT.title}
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed mt-0.5">
                          {ADMIN_NEW_BOOKING_ALERT.subtitle}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onSimulateBooking}
                      className="px-2.5 py-1.5 rounded-lg bg-[#141417] hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-zinc-200 hover:text-white transition-colors cursor-pointer shrink-0"
                    >
                      Test Popup
                    </button>
                  </div>
                  <div className="pt-2 border-t border-white/5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-400">
                    <span>
                      <strong className="font-semibold text-zinc-200">Includes:</strong> Customer
                    </span>
                    <span>·</span>
                    <span>Phone</span>
                    <span>·</span>
                    <span>Vehicle</span>
                    <span>·</span>
                    <span>Service</span>
                    <span>·</span>
                    <span>Location</span>
                  </div>
                </div>

                {/* Recommended Voice Announcement */}
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold text-zinc-400">
                    Recommended voice announcement
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePlaySequence('sequence')}
                    className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      effectiveConfig.voiceScript === 'sequence'
                        ? 'bg-[#FFC107]/12 border-[#FFC107]'
                        : 'bg-[#0B0B0D] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Mic className="w-4 h-4 text-[#FFC107] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-white truncate">
                          {VOICE_ALERT_SCRIPTS.sequence.text}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          Short sequence voice cue · Click to select &amp; play
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#141417] border border-white/10 text-[11px] font-semibold text-[#FFC107] shrink-0">
                      <Play className="w-3 h-3 fill-[#FFC107]" />
                      <span>Play</span>
                    </span>
                  </button>
                </div>

                {/* Full Recommended Voice Alert Script */}
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Voice Alert Script
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePlaySequence('recommended')}
                    className={`w-full text-left p-3.5 rounded-xl border flex items-start justify-between gap-3 transition-all cursor-pointer ${
                      effectiveConfig.voiceScript === 'recommended'
                        ? 'bg-[#FFC107]/12 border-[#FFC107]'
                        : 'bg-[#0B0B0D] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs sm:text-[13px] font-semibold text-white leading-relaxed">
                        &ldquo;{VOICE_ALERT_SCRIPTS.recommended.text}&rdquo;
                      </p>
                      <div className="text-[11px] text-zinc-400">
                        {effectiveConfig.voiceScript === 'recommended'
                          ? 'Active default voice script'
                          : 'Click to set active & preview'}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#141417] border border-white/10 text-[11px] font-semibold text-[#FFC107] shrink-0 mt-0.5">
                      <Play className="w-3 h-3 fill-[#FFC107]" />
                      <span>Play</span>
                    </span>
                  </button>
                </div>

                {/* Custom MP3 Ringtone: Baby Ringtone */}
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Custom Ringtone MP3
                  </div>
                  <div
                    className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-2.5 transition-all ${
                      effectiveConfig.tone === 'baby_ringtone'
                        ? 'bg-[#FFC107]/12 border-[#FFC107]'
                        : 'bg-[#0B0B0D] border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Music className="w-4 h-4 text-[#FFC107] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-bold text-white truncate">
                          Baby Ringtone (Justin)
                        </div>
                        <div className="text-[10.5px] font-mono text-zinc-400 truncate">
                          {BABY_RINGTONE_FILE}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          void soundService.unlockAudio();
                          onUpdateSoundConfig?.({ enabled: true, tone: 'baby_ringtone' });
                          soundService.playNewBookingSound('baby_ringtone', false, 'normal');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFC107] hover:bg-amber-300 text-black text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-black" />
                        <span>{effectiveConfig.tone === 'baby_ringtone' ? 'Active · Play' : 'Set & Play'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => soundService.stopRepeatingAlert()}
                        className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#141417] hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer"
                        title="Stop ringtone playback"
                      >
                        <Square className="w-3 h-3 fill-current" />
                        <span>Stop</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Recommended Ringtone Sequence + Interactive Admin Features */}
              <div className="lg:col-span-6 space-y-4">
                {/* 3-Step Live Sequence */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-zinc-400">Recommended ringtone sequence</span>
                    <span className="font-mono text-zinc-500">
                      Profile: {BOOKING_CHIME_PROFILES[activeProfileIdx]?.name || 'Crystal C'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      {
                        step: '1',
                        phase: 'intro' as SequencePreviewPhase,
                        title: 'Three quick notification chimes',
                        sub: 'Crisp opening triad'
                      },
                      {
                        step: '2',
                        phase: 'voice' as SequencePreviewPhase,
                        title: 'Voice: "New Booking Received!"',
                        sub:
                          effectiveConfig.voiceScript === 'sequence'
                            ? 'Short voice active'
                            : 'Full script active'
                      },
                      {
                        step: '3',
                        phase: 'confirm' as SequencePreviewPhase,
                        title: 'Two confirmation chimes',
                        sub: 'Clean closing duo'
                      }
                    ].map((item) => {
                      const isPlayingStep = previewPhase === item.phase;
                      return (
                        <button
                          key={item.step}
                          type="button"
                          onClick={() => handlePlaySequence()}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            isPlayingStep
                              ? 'bg-[#FFC107]/18 border-[#FFC107] shadow-2xs'
                              : 'bg-[#0B0B0D] border-white/10 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-[10px] font-mono font-bold tabular-nums ${
                                isPlayingStep ? 'text-[#FFC107]' : 'text-zinc-500'
                              }`}
                            >
                              STEP 0{item.step}
                            </span>
                            {item.phase === 'voice' ? (
                              <Mic className="w-3.5 h-3.5 text-[#FFC107]" />
                            ) : (
                              <BellRing className="w-3.5 h-3.5 text-[#FFC107]" />
                            )}
                          </div>
                          <div className="text-xs font-semibold text-white leading-snug mt-1.5">
                            {item.title}
                          </div>
                          <div className="text-[10px] text-zinc-400 mt-0.5">{item.sub}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Admin Panel Features (Interactive Toggles) */}
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold text-zinc-400">Admin panel features</div>
                  <div className="rounded-xl bg-[#0B0B0D] border border-white/10 divide-y divide-white/5 text-xs">
                    {[
                      {
                        label: 'Instant live booking sound',
                        icon: <Volume2 className="w-3.5 h-3.5 text-[#FFC107]" />,
                        checked: effectiveConfig.enabled,
                        onToggle: () => {
                          const next = !effectiveConfig.enabled;
                          if (next) void soundService.unlockAudio();
                          if (onUpdateSoundConfig) onUpdateSoundConfig({ enabled: next });
                          else onToggleAutoAlert?.();
                        }
                      },
                      {
                        label: 'Automatic voice announcement',
                        icon: <Mic className="w-3.5 h-3.5 text-[#FFC107]" />,
                        checked: effectiveConfig.voiceAnnounce,
                        onToggle: () =>
                          onUpdateSoundConfig?.({ voiceAnnounce: !effectiveConfig.voiceAnnounce })
                      },
                      {
                        label: 'Repeat alert until booking is acknowledged',
                        icon: <Repeat className="w-3.5 h-3.5 text-[#FFC107]" />,
                        checked: effectiveConfig.repeatUntilAck,
                        onToggle: () =>
                          onUpdateSoundConfig?.({ repeatUntilAck: !effectiveConfig.repeatUntilAck })
                      },
                      {
                        label: 'New booking popup with customer details',
                        icon: <BellRing className="w-3.5 h-3.5 text-emerald-400" />,
                        checked: true,
                        alwaysOn: true
                      },
                      {
                        label: 'Different alert for every new booking',
                        icon: <Shuffle className="w-3.5 h-3.5 text-[#FFC107]" />,
                        checked: effectiveConfig.varyPerBooking,
                        onToggle: () =>
                          onUpdateSoundConfig?.({ varyPerBooking: !effectiveConfig.varyPerBooking })
                      }
                    ].map((feat) => (
                      <div
                        key={feat.label}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                      >
                        <span className="flex items-center gap-2.5 text-zinc-200 font-medium min-w-0">
                          <span className="shrink-0">{feat.icon}</span>
                          <span className="leading-snug">{feat.label}</span>
                        </span>
                        {feat.alwaysOn ? (
                          <span className="text-[11px] font-semibold text-emerald-400 shrink-0">
                            Active
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={feat.onToggle}
                            disabled={!onUpdateSoundConfig && feat.label !== 'Instant live booking sound'}
                            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border transition-colors cursor-pointer shrink-0 ${
                              feat.checked
                                ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-300'
                                : 'bg-[#141417] border-white/10 text-zinc-500 hover:text-white'
                            }`}
                          >
                            {feat.checked ? 'ON' : 'OFF'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Quick Audition for 5 Rotating Per-Booking Chime Profiles */}
                  {effectiveConfig.varyPerBooking && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                      <span className="text-zinc-500 font-medium mr-0.5">Audition booking tones:</span>
                      {BOOKING_CHIME_PROFILES.map((profile, idx) => (
                        <button
                          key={profile.name}
                          type="button"
                          onClick={() => handlePlaySequence(undefined, idx)}
                          className={`px-2 py-0.5 rounded-md border font-medium transition-colors cursor-pointer ${
                            activeProfileIdx === idx
                              ? 'bg-[#FFC107]/15 border-[#FFC107] text-[#FFC107]'
                              : 'bg-[#0B0B0D] border-white/10 text-zinc-400 hover:text-white'
                          }`}
                        >
                          {idx + 1}. {profile.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Best Setting Background-Tab Footer Bar */}
            <div className="px-3.5 sm:px-5 py-3 bg-[#0B0B0D] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
              <div className="text-zinc-300 leading-relaxed">
                <span className="font-semibold text-white">Best setting:</span> Play the alert automatically whenever a new booking arrives, even when the admin panel is open in the background.
              </div>
              {desktopPermission === 'granted' ? (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Background alerts active</span>
                </span>
              ) : desktopPermission === 'default' ? (
                <button
                  type="button"
                  onClick={onRequestDesktopPermission}
                  className="min-h-[38px] sm:min-h-0 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFC107] hover:bg-amber-300 text-black text-[11px] font-bold transition-all cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  <BellRing className="w-3.5 h-3.5" />
                  <span>Enable Background Alerts</span>
                </button>
              ) : (
                <span className="text-[11px] font-semibold text-red-400 shrink-0 leading-snug">
                  Allow browser notifications in site settings
                </span>
              )}
            </div>
          </>
        )}
      </section>

      {/* Segmented Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#141417] p-2.5 rounded-2xl border border-white/10">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B0B0D] border border-white/5 text-xs overflow-x-auto sm:flex-wrap no-scrollbar">
          {[
            { id: 'all', label: `All (${alerts.length})` },
            { id: 'unread', label: `Unread (${unreadCount})` },
            { id: 'new_booking', label: 'New Bookings' },
            { id: 'mechanic_assigned', label: 'Assigned' },
            { id: 'service_completed', label: 'Completed' }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeFilterType(tab.id)}
              className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg font-semibold transition-all cursor-pointer tabular-nums whitespace-nowrap shrink-0 ${
                filterType === tab.id
                  ? 'bg-[#FFC107] text-black shadow-2xs'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Filter alerts..."
            value={searchQuery}
            onChange={(e) => onChangeSearchQuery(e.target.value)}
            className="w-full min-h-[42px] sm:min-h-0 bg-[#0B0B0D] border border-white/10 rounded-xl pl-8.5 pr-8 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#FFC107]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Alert Cards */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="bg-[#141417] rounded-2xl border border-white/10 py-16 text-center space-y-2.5">
            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto">
              <BellRing className="w-5 h-5 text-zinc-500" />
            </div>
            <p className="text-sm font-bold text-white">No alerts match your current filter</p>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
              Incoming customer bookings will trigger an instant chime and appear here automatically.
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const relatedBooking = bookings.find((b) => b.id === alert.bookingId);
            const fallbackBooking = (relatedBooking || {
              id: alert.bookingId || 'ID-BOOKING',
              customerName: alert.customerName,
              phone: alert.phone,
              location: alert.location,
              vehicleType: 'Bike',
              brand: alert.vehicle.split(' ')[0] || 'Bike',
              model: alert.vehicle.split(' ').slice(1).join(' ') || '',
              serviceType: alert.service,
              date: new Date().toISOString().split('T')[0],
              time: alert.time,
              amount: alert.amount,
              advancePaid: 0,
              remainingBalance: alert.amount,
              paymentMethod: 'Pending',
              paymentStatus: 'Unpaid',
              status: 'pending',
              createdAt: new Date().toISOString()
            }) as Booking;

            return (
              <div
                key={alert.id}
                className={`admin-card-lift p-3.5 sm:p-5 rounded-2xl border ${
                  alert.read
                    ? 'bg-[#141417] border-white/10'
                    : alert.priority === 'urgent'
                    ? 'bg-[#141417] border-red-500/45'
                    : 'bg-[#141417] border-[#FFC107]/50'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-2 min-w-0 flex-1">
                    {alert.type === 'new_booking' && (
                      <div className="text-[11px] font-semibold tracking-wide text-zinc-400">
                        {ADMIN_NEW_BOOKING_ALERT.eyebrow}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`px-2.5 py-0.5 rounded-md font-bold text-[11px] tracking-tight ${
                          alert.type === 'new_booking'
                            ? alert.priority === 'urgent'
                              ? 'bg-red-500 text-white'
                              : 'bg-[#FFC107] text-black'
                            : alert.type === 'mechanic_assigned'
                            ? 'bg-blue-500/15 text-blue-300'
                            : 'bg-emerald-500/15 text-emerald-300'
                        }`}
                      >
                        {alert.type === 'new_booking'
                          ? alert.priority === 'urgent'
                            ? ADMIN_NEW_BOOKING_ALERT.urgentTitle
                            : ADMIN_NEW_BOOKING_ALERT.title
                          : alert.title}
                      </span>
                      {alert.type === 'new_booking' && alert.priority === 'urgent' && (
                        <span className="text-[11px] font-bold text-red-400">
                          · Urgent
                        </span>
                      )}
                      {alert.bookingId && (
                        <span className="font-mono font-semibold text-[#FFC107] tabular-nums">
                          {alert.bookingId}
                        </span>
                      )}
                      {!alert.read && (
                        <span className="text-[11px] font-semibold text-red-400">· Unread</span>
                      )}
                      <span className="text-[11px] text-zinc-500">· {alert.time}</span>
                    </div>

                    {alert.type === 'new_booking' ? (
                      <div className="space-y-2 pt-0.5">
                        <p className="text-sm font-semibold text-white leading-snug">
                          {alert.priority === 'urgent'
                            ? ADMIN_NEW_BOOKING_ALERT.urgentSubtitle
                            : ADMIN_NEW_BOOKING_ALERT.subtitle}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 pt-2 border-t border-white/5 text-xs text-zinc-200 max-w-2xl">
                          <div className="flex items-baseline gap-2 min-w-0">
                            <span className="text-zinc-500 font-medium w-16 shrink-0">Customer</span>
                            <span className="font-semibold text-white truncate">
                              {alert.customerName}
                              {alert.phone && (
                                <span className="font-mono font-medium text-[#FFC107] tabular-nums ml-1.5">
                                  {alert.phone}
                                </span>
                              )}
                            </span>
                          </div>
                          {alert.vehicle && (
                            <div className="flex items-baseline gap-2 min-w-0">
                              <span className="text-zinc-500 font-medium w-16 shrink-0">Vehicle</span>
                              <span className="truncate">{alert.vehicle}</span>
                            </div>
                          )}
                          <div className="flex items-baseline gap-2 min-w-0">
                            <span className="text-zinc-500 font-medium w-16 shrink-0">Service</span>
                            <span className="truncate">{alert.service}</span>
                          </div>
                          <div className="flex items-baseline gap-2 min-w-0">
                            <span className="text-zinc-500 font-medium w-16 shrink-0">Location</span>
                            <span className="truncate">{alert.location}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 pt-0.5">
                          <Volume2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              alert.priority === 'urgent' ? 'text-red-400' : 'text-[#FFC107]'
                            }`}
                          />
                          <span>
                            {alert.priority === 'urgent'
                              ? ADMIN_NEW_BOOKING_ALERT.urgentFooter
                              : ADMIN_NEW_BOOKING_ALERT.footer}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm font-semibold text-white">{alert.message}</p>

                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-400">
                          <span>{alert.vehicle}</span>
                          <span>·</span>
                          <span>{alert.location}</span>
                          <span>·</span>
                          <span className="font-mono text-zinc-300 tabular-nums">{alert.phone}</span>
                          {alert.amount > 0 && (
                            <>
                              <span>·</span>
                              <span className="font-mono font-semibold text-[#FFC107] tabular-nums">
                                ₹{alert.amount.toLocaleString('en-IN')}
                              </span>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {relatedBooking && (
                      <>
                        {relatedBooking.status === 'pending' && onAcceptBooking && (
                          <button
                            type="button"
                            onClick={() => {
                              onAcceptBooking(relatedBooking);
                              if (!alert.read) onToggleAlertRead(alert.id);
                            }}
                            className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold active:scale-[0.97] cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Accept Booking</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onOpenBooking(relatedBooking);
                            if (!alert.read) onToggleAlertRead(alert.id);
                          }}
                          className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFC107] hover:bg-amber-300 text-black text-xs font-bold border border-amber-500/40 shadow-[0_2px_8px_rgba(255,193,7,0.22)] active:scale-[0.97] cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onOpenAssign(relatedBooking);
                            if (!alert.read) onToggleAlertRead(alert.id);
                          }}
                          className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B0B0D] hover:bg-white/10 border border-white/10 hover:border-[#FFC107]/45 text-xs font-semibold text-white active:scale-[0.97] cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC107]"
                        >
                          <UserCheck className="w-3.5 h-3.5 text-[#FFC107]" />
                          <span>Assign</span>
                        </button>
                      </>
                    )}

                    <a
                      href={buildMechanicWhatsAppUrl(fallbackBooking, mechanics, fallbackWhatsApp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] sm:min-h-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#22C55E]/12 hover:bg-[#22C55E] text-[#22C55E] hover:text-white border border-[#22C55E]/30 text-xs font-semibold transition-colors"
                      title="WhatsApp mechanic send"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>WhatsApp mechanic send</span>
                    </a>

                    <a
                      href={buildCustomerWhatsAppUrl(fallbackBooking)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 flex items-center justify-center sm:p-2 rounded-xl bg-[#0B0B0D] hover:bg-[#22C55E] text-emerald-400 hover:text-white border border-white/10 transition-colors"
                      title="WhatsApp Customer"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </a>

                    <a
                      href={`tel:${alert.phone.replace(/[^0-9+]/g, '')}`}
                      className="min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 flex items-center justify-center sm:p-2 rounded-xl bg-[#0B0B0D] hover:bg-white/10 text-zinc-300 border border-white/10 transition-colors"
                      title="Call Customer"
                    >
                      <Phone className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => onToggleAlertRead(alert.id)}
                      className="min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 flex items-center justify-center sm:p-2 rounded-xl bg-[#0B0B0D] hover:bg-white/10 text-zinc-400 hover:text-white border border-white/10 cursor-pointer transition-colors"
                      title={alert.read ? 'Mark unread' : 'Mark read'}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteAlert(alert.id)}
                      className="min-w-[40px] min-h-[40px] sm:min-w-0 sm:min-h-0 flex items-center justify-center sm:p-2 rounded-xl bg-[#0B0B0D] hover:bg-red-500/15 text-zinc-500 hover:text-red-400 border border-white/10 cursor-pointer transition-colors"
                      title="Delete alert"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
