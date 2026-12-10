/**
 * YES BIKE SERVICE - Admin Audio & Browser Notification Service
 * - Synthesizes loud, high-clarity notification ringtones using native Web Audio API
 *   with a DynamicsCompressorNode for crisp loudness without clipping.
 * - Recommended default ringtone: Loud professional two-tone chime + optional voice
 *   announcement ("New Booking Received"), repeating until acknowledged by the admin.
 * - Unlocks audio automatically on the admin's first gesture (autoplay policy compliant)
 *   and plays any queued alert immediately once unlocked.
 * - Persists lastNotifiedBookingId + rolling notified ID history to prevent duplicate alerts.
 */

export type AlertSoundTone =
  | 'baby_ringtone'
  | 'chime_sequence'
  | 'two_tone'
  | 'doorstep'
  | 'arpeggio'
  | 'dispatch';
export type VoiceAlertScript = 'recommended' | 'sequence' | 'short' | 'full';
export type VoiceAlertGender = 'female' | 'male' | 'auto';
export type SequencePreviewPhase = 'idle' | 'intro' | 'voice' | 'confirm';

export const VOICE_ALERT_SCRIPTS: Record<
  VoiceAlertScript,
  {
    label: string;
    badge: string;
    text: string;
    speechText: string;
    urgentSpeechText: string;
  }
> = {
  recommended: {
    label: 'Recommended Voice Script',
    badge: 'Recommended',
    text: 'Attention! New booking received. YES BIKE SERVICE. Please check your admin panel.',
    speechText:
      'Attention! New booking received. Yes Bike Service. Please check your admin panel.',
    urgentSpeechText:
      'Attention! Urgent booking received. Yes Bike Service. Please check your admin panel immediately.'
  },
  sequence: {
    label: 'Quick Sequence Voice',
    badge: 'Ultra crisp',
    text: 'New Booking Received!',
    speechText: 'New Booking Received!',
    urgentSpeechText: 'Urgent Booking Received!'
  },
  short: {
    label: 'Short Repeat',
    badge: 'Admin ringtone',
    text: 'New Booking Received! New Booking Received! Please check your admin panel.',
    speechText: 'New Booking Received! New Booking Received! Please check your admin panel.',
    urgentSpeechText:
      'Urgent Booking Received! Urgent Booking Received! Please check your admin panel immediately.'
  },
  full: {
    label: 'Full Detailed Alert',
    badge: 'Detailed',
    text: 'Attention! New Booking Received! A customer has just booked a service with YES BIKE SERVICE. Please check the booking details and respond immediately!',
    speechText:
      'Attention! New Booking Received! A customer has just booked a service with Yes Bike Service. Please check the booking details and respond immediately!',
    urgentSpeechText:
      'Attention! Urgent Booking Received! A customer needs immediate assistance with Yes Bike Service. Please check the booking details and respond immediately!'
  }
};

export interface BookingChimeProfile {
  name: string;
  introNotes: [number, number, number]; // Three quick notification chimes
  confirmNotes: [number, number]; // Two confirmation chimes after voice
}

export const BOOKING_CHIME_PROFILES: BookingChimeProfile[] = [
  {
    name: 'Crystal C',
    introNotes: [523.25, 659.25, 783.99],
    confirmNotes: [783.99, 1046.5]
  },
  {
    name: 'Bright D',
    introNotes: [587.33, 739.99, 880.0],
    confirmNotes: [880.0, 1174.66]
  },
  {
    name: 'Warm F',
    introNotes: [698.46, 880.0, 1046.5],
    confirmNotes: [880.0, 1046.5]
  },
  {
    name: 'Crisp G',
    introNotes: [783.99, 987.77, 1174.66],
    confirmNotes: [987.77, 1567.98]
  },
  {
    name: 'Royal E',
    introNotes: [659.25, 830.61, 987.77],
    confirmNotes: [987.77, 1318.51]
  }
];

export interface SoundConfig {
  enabled: boolean;
  volume: number; // 0.0 to 1.0
  tone: AlertSoundTone;
  repeatUntilAck: boolean;
  voiceAnnounce: boolean;
  voiceScript: VoiceAlertScript;
  voiceGender: VoiceAlertGender;
  varyPerBooking: boolean; // Play a different chime profile for every new booking
}

export type BookingAlertPriority = 'normal' | 'urgent';

export const BOOKING_RINGTONE_FILE = 'new-booking-alert.mp3';
export const BOOKING_RINGTONE_URL = '/new-booking-alert.mp3';
export const URGENT_RINGTONE_FILE = 'urgent-booking-alert.mp3';
export const URGENT_RINGTONE_URL = '/urgent-booking-alert.mp3';
export const BABY_RINGTONE_FILE = 'baby_ringtone_justin_38190f3e.mp3';
export const BABY_RINGTONE_URL = '/assets/aistudio/baby_ringtone_justin_38190f3e.mp3';

const URGENT_KEYWORDS_REGEX =
  /\b(urgent|emergency|breakdown|jump\s*start|puncture|flat\s*tyre|flat\s*tire|tow|towing|stuck|roadside|recovery|battery\s*dead|won'?t\s*start|not\s*starting|asap|immediate)\b/i;

/**
 * Automatically classify whether a booking requires the urgent priority ringtone.
 */
export function detectBookingPriority(booking: {
  serviceType?: string;
  service?: string;
  time?: string;
  customerNotes?: string;
  customerComplaint?: string;
}): BookingAlertPriority {
  const combined = [
    booking.serviceType || '',
    booking.service || '',
    booking.time || '',
    booking.customerNotes || '',
    booking.customerComplaint || ''
  ].join(' ');
  return URGENT_KEYWORDS_REGEX.test(combined) ? 'urgent' : 'normal';
}

const STORAGE_KEY_SOUND_CONFIG = 'yesbike_admin_sound_config_v4';
const LEGACY_STORAGE_KEY_SOUND_CONFIG_V3 = 'yesbike_admin_sound_config_v3';
const LEGACY_STORAGE_KEY_SOUND_CONFIG = 'yesbike_admin_sound_config_v2';
const STORAGE_KEY_LAST_NOTIFIED_ID = 'yesbike_admin_last_notified_booking_id';
const STORAGE_KEY_NOTIFIED_IDS = 'yesbike_admin_notified_booking_ids';
const MAX_STORED_NOTIFIED_IDS = 200;
const REPEAT_INTERVAL_NO_VOICE_MS = 4200; // Chime-only repeat interval when voice is muted
const REPEAT_PAUSE_SHORT_VOICE_MS = 2200; // Calm pause after short/recommended voice + 2 confirmation chimes
const REPEAT_PAUSE_FULL_VOICE_MS = 2800; // Calm pause after full voice alert + 2 confirmation chimes
const REPEAT_SAFETY_SHORT_MS = 9500; // Fallback timer if SpeechSynthesis onend does not fire (incl. background tabs)
const REPEAT_SAFETY_FULL_MS = 14200; // Fallback timer for full voice script
const MAX_REPEAT_CYCLES = 120; // Safety cap

const FEMALE_VOICE_REGEX =
  /\b(neerja|heera|priya|kavya|swara|ananya|isha|aditi|raveena|veena|female|woman|samantha|victoria|karen|moira|tessa|serena|susan|allison|ava|kate|fiona|zira|hazel|aria|jenny|sonia|libby|natasha|clara|emma|olivia|amy|joanna|salli|kimberly|kendra|ivy|nicole)\b|google\s+uk\s+english\s+female|google\s+us\s+english/i;

const MALE_VOICE_REGEX =
  /\b(prabhat|ravi|rishi|madhur|arjun|kabir|hemant|male|man|daniel|david|guy|ryan|alex|george|james|mark|arthur|oliver|thomas|lee|fred|aaron|matthew|joey|justin|brian|russell|liam|eric|andrew|christopher)\b|google\s+uk\s+english\s+male/i;

const QUALITY_VOICE_REGEX = /\b(neural|natural|online|enhanced|premium|google|microsoft|siri)\b/i;

const DEFAULT_CONFIG: SoundConfig = {
  enabled: true,
  volume: 0.85, // Crisp, premium, energetic alert — audible even in background tabs
  tone: 'chime_sequence', // 3 quick notification chimes -> Voice -> 2 confirmation chimes
  repeatUntilAck: true,
  voiceAnnounce: true,
  voiceScript: 'recommended',
  voiceGender: 'female',
  varyPerBooking: true
};

export interface BrowserNotificationConfig {
  enabled: boolean;
  onlyWhenBackground: boolean;
}

export type ExtendedNotificationPermission = NotificationPermission | 'unsupported';

const STORAGE_KEY_BROWSER_NOTIF = 'yesbike_admin_browser_notif_config';
const DEFAULT_BROWSER_NOTIF_CONFIG: BrowserNotificationConfig = {
  enabled: true,
  onlyWhenBackground: false
};

export interface DesktopNotificationOptions {
  tag?: string;
  requireInteraction?: boolean;
  onClick?: () => void;
  force?: boolean;
}

class SoundService {
  private audioCtx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private ringtoneAudio: HTMLAudioElement | null = null;
  private urgentRingtoneAudio: HTMLAudioElement | null = null;
  private babyRingtoneAudio: HTMLAudioElement | null = null;
  private ringtoneUnlocked = false;
  private voiceTimer: number | null = null;
  private confirmTimer: number | null = null;
  private config: SoundConfig = { ...DEFAULT_CONFIG };
  private browserNotifConfig: BrowserNotificationConfig = { ...DEFAULT_BROWSER_NOTIF_CONFIG };
  private userInteracted = false;
  private audioUnlocked = false;
  private unlockListeners: Set<(unlocked: boolean) => void> = new Set();

  // Persistent duplicate-alert guards
  private lastNotifiedBookingId: string | null = null;
  private notifiedIds: string[] = [];

  // Per-booking distinct chime variant rotation
  private bookingVariantMap: Map<string, number> = new Map();
  private nextVariantCounter = 0;
  private activeVariantIndex = 0;

  // Repeating alert until acknowledged (tracks booking priority: normal vs urgent)
  private activeRingingIds: Map<string, BookingAlertPriority> = new Map();
  private pendingUnlockReplay = false;
  private repeatTimer: number | null = null;
  private repeatCycles = 0;
  private repeatSessionId = 0;
  private ringingListeners: Set<(ids: string[]) => void> = new Set();
  private lastNotifiedListeners: Set<(id: string | null) => void> = new Set();

  // Cached SpeechSynthesis voices (loaded asynchronously in Chrome/Edge/Safari)
  private availableVoices: SpeechSynthesisVoice[] = [];
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private voiceListListeners: Set<() => void> = new Set();

  // Inline Web Worker timer so repeating alerts stay timely in background tabs
  private bgWorker: Worker | null = null;
  private bgCallbacks: Map<number, () => void> = new Map();
  private bgNextId = 1;
  private repeatBgTimerId: number | null = null;
  private voiceSafetyTimerId: number | null = null;

  constructor() {
    this.loadConfig();
    this.loadBrowserNotifConfig();
    this.loadNotifiedState();
    this.initInteractionListener();
    this.initVoices();
    this.initBackgroundTimer();
    this.initVisibilityListener();
  }

  private initBackgroundTimer() {
    if (typeof window === 'undefined' || typeof Worker === 'undefined' || typeof Blob === 'undefined') {
      return;
    }
    try {
      const workerCode = `
        const timers = new Map();
        self.onmessage = function(e) {
          const { cmd, id, delay } = e.data || {};
          if (cmd === 'set') {
            if (timers.has(id)) clearTimeout(timers.get(id));
            const t = setTimeout(() => {
              timers.delete(id);
              self.postMessage({ id });
            }, Math.max(0, Number(delay) || 0));
            timers.set(id, t);
          } else if (cmd === 'clear') {
            if (timers.has(id)) {
              clearTimeout(timers.get(id));
              timers.delete(id);
            }
          }
        };
      `;
      const blob = new Blob([workerCode], { type: 'application/javascript' });
      const url = URL.createObjectURL(blob);
      const worker = new Worker(url);
      URL.revokeObjectURL(url);
      worker.onmessage = (ev: MessageEvent<{ id?: number }>) => {
        const id = ev.data?.id;
        if (typeof id !== 'number') return;
        const cb = this.bgCallbacks.get(id);
        if (cb) {
          this.bgCallbacks.delete(id);
          cb();
        }
      };
      worker.onerror = () => {
        this.bgWorker = null;
      };
      this.bgWorker = worker;
    } catch {
      this.bgWorker = null;
    }
  }

  private setBgTimeout(cb: () => void, delayMs: number): number {
    if (this.bgWorker) {
      const id = this.bgNextId++;
      this.bgCallbacks.set(id, cb);
      this.bgWorker.postMessage({ cmd: 'set', id, delay: delayMs });
      return id;
    }
    if (typeof window !== 'undefined') {
      return -window.setTimeout(cb, delayMs);
    }
    return 0;
  }

  private clearBgTimeout(timerId: number | null) {
    if (timerId === null || timerId === 0) return;
    if (timerId > 0) {
      this.bgCallbacks.delete(timerId);
      try {
        this.bgWorker?.postMessage({ cmd: 'clear', id: timerId });
      } catch {
        // ignore
      }
    } else if (typeof window !== 'undefined') {
      window.clearTimeout(Math.abs(timerId));
    }
  }

  private initVisibilityListener() {
    if (typeof document === 'undefined') return;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.activeRingingIds.size > 0 && this.config.enabled) {
        if (this.audioCtx && this.audioCtx.state === 'suspended' && this.userInteracted) {
          this.audioCtx.resume().catch(() => {});
        }
      }
    });
  }

  private loadConfig() {
    const validTone = (val: unknown): AlertSoundTone =>
      val === 'baby_ringtone' ||
      val === 'chime_sequence' ||
      val === 'two_tone' ||
      val === 'doorstep' ||
      val === 'arpeggio' ||
      val === 'dispatch'
        ? val
        : DEFAULT_CONFIG.tone;

    const validScript = (val: unknown): VoiceAlertScript =>
      val === 'recommended' || val === 'sequence' || val === 'short' || val === 'full'
        ? val
        : DEFAULT_CONFIG.voiceScript;

    const validGender = (val: unknown): VoiceAlertGender =>
      val === 'female' || val === 'male' || val === 'auto' ? val : DEFAULT_CONFIG.voiceGender;

    try {
      const savedV4 = localStorage.getItem(STORAGE_KEY_SOUND_CONFIG);
      if (savedV4) {
        const parsed = JSON.parse(savedV4);
        this.config = {
          ...DEFAULT_CONFIG,
          ...parsed,
          tone: validTone(parsed.tone),
          voiceScript: validScript(parsed.voiceScript),
          voiceGender: validGender(parsed.voiceGender),
          varyPerBooking:
            typeof parsed.varyPerBooking === 'boolean'
              ? parsed.varyPerBooking
              : DEFAULT_CONFIG.varyPerBooking
        };
        return;
      }
      const savedV3 = localStorage.getItem(LEGACY_STORAGE_KEY_SOUND_CONFIG_V3);
      if (savedV3) {
        const parsed = JSON.parse(savedV3);
        this.config = {
          ...DEFAULT_CONFIG,
          enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : DEFAULT_CONFIG.enabled,
          volume: typeof parsed.volume === 'number' ? parsed.volume : DEFAULT_CONFIG.volume,
          repeatUntilAck:
            typeof parsed.repeatUntilAck === 'boolean'
              ? parsed.repeatUntilAck
              : DEFAULT_CONFIG.repeatUntilAck,
          voiceAnnounce:
            typeof parsed.voiceAnnounce === 'boolean'
              ? parsed.voiceAnnounce
              : DEFAULT_CONFIG.voiceAnnounce,
          voiceGender: validGender(parsed.voiceGender)
        };
        return;
      }
      const legacy = localStorage.getItem(LEGACY_STORAGE_KEY_SOUND_CONFIG);
      if (legacy) {
        const parsed = JSON.parse(legacy);
        this.config = {
          ...DEFAULT_CONFIG,
          enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : DEFAULT_CONFIG.enabled,
          volume: typeof parsed.volume === 'number' ? Math.max(parsed.volume, 0.85) : DEFAULT_CONFIG.volume
        };
      }
    } catch {
      this.config = { ...DEFAULT_CONFIG };
    }
  }

  private getOrAssignBookingVariant(bookingId?: string): number {
    if (!this.config.varyPerBooking) return 0;
    if (bookingId && this.bookingVariantMap.has(bookingId)) {
      return this.bookingVariantMap.get(bookingId) ?? 0;
    }
    const idx = this.nextVariantCounter % BOOKING_CHIME_PROFILES.length;
    this.nextVariantCounter += 1;
    if (bookingId) {
      this.bookingVariantMap.set(bookingId, idx);
      if (this.bookingVariantMap.size > MAX_STORED_NOTIFIED_IDS) {
        const firstKey = this.bookingVariantMap.keys().next().value;
        if (firstKey) this.bookingVariantMap.delete(firstKey);
      }
    }
    return idx;
  }

  public getBookingVariantLabel(bookingId?: string): string {
    const idx =
      bookingId && this.bookingVariantMap.has(bookingId)
        ? this.bookingVariantMap.get(bookingId) ?? 0
        : this.activeVariantIndex;
    return BOOKING_CHIME_PROFILES[idx % BOOKING_CHIME_PROFILES.length].name;
  }

  private initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const refresh = () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length > 0) {
          this.availableVoices = list;
          this.voiceListListeners.forEach((cb) => {
            try {
              cb();
            } catch {
              // ignore
            }
          });
        }
      } catch {
        // ignore
      }
    };
    refresh();
    try {
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', refresh);
      } else {
        window.speechSynthesis.onvoiceschanged = refresh;
      }
    } catch {
      // ignore
    }
  }

  public onVoicesChange(cb: () => void): () => void {
    this.voiceListListeners.add(cb);
    return () => this.voiceListListeners.delete(cb);
  }

  private selectVoice(gender: VoiceAlertGender): {
    voice: SpeechSynthesisVoice | null;
    exactGenderMatch: boolean;
  } {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return { voice: null, exactGenderMatch: false };
    }
    if (this.availableVoices.length === 0) {
      try {
        this.availableVoices = window.speechSynthesis.getVoices() || [];
      } catch {
        return { voice: null, exactGenderMatch: false };
      }
    }
    const englishVoices = this.availableVoices.filter((v) => /^en([-_]|$)/i.test(v.lang));
    const pool = englishVoices.length > 0 ? englishVoices : this.availableVoices;
    if (pool.length === 0) return { voice: null, exactGenderMatch: false };

    let best: SpeechSynthesisVoice | null = null;
    let bestScore = -Infinity;
    let bestExact = false;

    for (const v of pool) {
      const name = v.name || '';
      const lang = (v.lang || '').toLowerCase();
      let score = 0;

      if (lang === 'en-in' || lang === 'en_in') score += 45;
      else if (lang === 'en-gb' || lang === 'en-us' || lang === 'en-au') score += 25;
      else if (lang.startsWith('en')) score += 12;

      if (QUALITY_VOICE_REGEX.test(name)) score += 18;
      if (v.default) score += 4;

      const isFemale = FEMALE_VOICE_REGEX.test(name);
      const isMale = MALE_VOICE_REGEX.test(name);
      let exact = false;

      if (gender === 'female') {
        if (isFemale && !isMale) {
          score += 120;
          exact = true;
        } else if (isMale && !isFemale) {
          score -= 100;
        }
      } else if (gender === 'male') {
        if (isMale && !isFemale) {
          score += 120;
          exact = true;
        } else if (isFemale && !isMale) {
          score -= 100;
        }
      } else {
        // Auto prefers clearest en-IN / neural voice
        if (isFemale || isMale) score += 8;
        exact = true;
      }

      if (score > bestScore) {
        bestScore = score;
        best = v;
        bestExact = exact;
      }
    }

    return { voice: best, exactGenderMatch: bestExact };
  }

  public getMatchedVoiceLabel(gender?: VoiceAlertGender): string {
    const targetGender = gender ?? this.config.voiceGender;
    const { voice, exactGenderMatch } = this.selectVoice(targetGender);
    if (!voice) {
      return targetGender === 'auto'
        ? 'System Default Voice'
        : `System Voice (${targetGender === 'female' ? 'Female' : 'Male'} pitch)`;
    }
    const cleanName = voice.name
      .replace(/\s*\(Natural\)\s*/i, ' ')
      .replace(/^Microsoft\s+/i, '')
      .replace(/\s+Online.*$/i, '')
      .replace(/\s+-\s+English.*$/i, '')
      .trim();
    const langTag = voice.lang ? ` · ${voice.lang}` : '';
    if (targetGender !== 'auto' && !exactGenderMatch) {
      return `${cleanName}${langTag} (tuned ${targetGender})`;
    }
    return `${cleanName}${langTag}`;
  }

  private loadBrowserNotifConfig() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BROWSER_NOTIF);
      if (saved) {
        this.browserNotifConfig = { ...DEFAULT_BROWSER_NOTIF_CONFIG, ...JSON.parse(saved) };
      }
    } catch {
      this.browserNotifConfig = { ...DEFAULT_BROWSER_NOTIF_CONFIG };
    }
  }

  private loadNotifiedState() {
    try {
      const lastId = localStorage.getItem(STORAGE_KEY_LAST_NOTIFIED_ID);
      if (lastId) this.lastNotifiedBookingId = lastId;

      const rawIds = localStorage.getItem(STORAGE_KEY_NOTIFIED_IDS);
      if (rawIds) {
        const parsed = JSON.parse(rawIds);
        if (Array.isArray(parsed)) {
          this.notifiedIds = parsed.filter((x): x is string => typeof x === 'string').slice(-MAX_STORED_NOTIFIED_IDS);
        }
      }
      if (this.lastNotifiedBookingId && !this.notifiedIds.includes(this.lastNotifiedBookingId)) {
        this.notifiedIds.push(this.lastNotifiedBookingId);
      }
    } catch {
      this.lastNotifiedBookingId = null;
      this.notifiedIds = [];
    }
  }

  private persistNotifiedState() {
    try {
      if (this.lastNotifiedBookingId) {
        localStorage.setItem(STORAGE_KEY_LAST_NOTIFIED_ID, this.lastNotifiedBookingId);
      }
      localStorage.setItem(
        STORAGE_KEY_NOTIFIED_IDS,
        JSON.stringify(this.notifiedIds.slice(-MAX_STORED_NOTIFIED_IDS))
      );
    } catch {
      // ignore storage errors
    }
  }

  /**
   * Returns the most recently notified booking ID stored in localStorage.
   */
  public getLastNotifiedBookingId(): string | null {
    return this.lastNotifiedBookingId;
  }

  /**
   * Check whether an alert has already been fired for this booking ID (across reloads & tabs).
   */
  public hasNotifiedBooking(bookingId: string): boolean {
    if (!bookingId) return false;
    try {
      const latestStored = localStorage.getItem(STORAGE_KEY_LAST_NOTIFIED_ID);
      if (latestStored === bookingId) return true;
    } catch {
      // ignore
    }
    return this.lastNotifiedBookingId === bookingId || this.notifiedIds.includes(bookingId);
  }

  /**
   * Record a booking ID as notified and save it as the last notified booking ID.
   */
  public markBookingNotified(bookingId: string) {
    if (!bookingId) return;
    this.lastNotifiedBookingId = bookingId;
    if (!this.notifiedIds.includes(bookingId)) {
      this.notifiedIds.push(bookingId);
      if (this.notifiedIds.length > MAX_STORED_NOTIFIED_IDS) {
        this.notifiedIds = this.notifiedIds.slice(-MAX_STORED_NOTIFIED_IDS);
      }
    }
    this.persistNotifiedState();
    this.emitLastNotifiedChange();
  }

  /**
   * Record existing booking IDs loaded on initial Firestore snapshot so they never trigger audio.
   * Preserves an existing lastNotifiedBookingId if already saved; otherwise stores the newest ID.
   */
  public seedKnownBookingIds(ids: string[]) {
    if (!ids.length) return;
    let changed = false;
    ids.forEach((id) => {
      if (id && !this.notifiedIds.includes(id)) {
        this.notifiedIds.push(id);
        changed = true;
      }
    });
    if (this.notifiedIds.length > MAX_STORED_NOTIFIED_IDS) {
      this.notifiedIds = this.notifiedIds.slice(-MAX_STORED_NOTIFIED_IDS);
    }
    if (!this.lastNotifiedBookingId && ids[0]) {
      this.lastNotifiedBookingId = ids[0];
      changed = true;
      this.emitLastNotifiedChange();
    }
    if (changed) {
      this.persistNotifiedState();
    }
  }

  public onLastNotifiedChange(cb: (id: string | null) => void): () => void {
    this.lastNotifiedListeners.add(cb);
    return () => this.lastNotifiedListeners.delete(cb);
  }

  private emitLastNotifiedChange() {
    this.lastNotifiedListeners.forEach((cb) => {
      try {
        cb(this.lastNotifiedBookingId);
      } catch {
        // ignore
      }
    });
  }

  public saveConfig(newConfig: Partial<SoundConfig>) {
    this.config = { ...this.config, ...newConfig };
    if (newConfig.enabled === false) {
      this.stopRepeatingAlert();
    }
    try {
      localStorage.setItem(STORAGE_KEY_SOUND_CONFIG, JSON.stringify(this.config));
    } catch {
      // ignore
    }
  }

  public getConfig(): SoundConfig {
    return { ...this.config };
  }

  public getBrowserNotifConfig(): BrowserNotificationConfig {
    return { ...this.browserNotifConfig };
  }

  public saveBrowserNotifConfig(updates: Partial<BrowserNotificationConfig>) {
    this.browserNotifConfig = { ...this.browserNotifConfig, ...updates };
    try {
      localStorage.setItem(STORAGE_KEY_BROWSER_NOTIF, JSON.stringify(this.browserNotifConfig));
    } catch {
      // ignore
    }
  }

  public getNotificationPermission(): ExtendedNotificationPermission {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  }

  public async requestNotificationPermission(): Promise<ExtendedNotificationPermission> {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    try {
      const res = await Notification.requestPermission();
      if (res === 'granted') {
        this.saveBrowserNotifConfig({ enabled: true });
      }
      return res;
    } catch {
      return Notification.permission || 'denied';
    }
  }

  /**
   * Display native browser notification (persists across tabs, focuses admin panel when clicked)
   */
  public triggerDesktopNotification(
    title: string,
    body: string,
    options: DesktopNotificationOptions = {}
  ): boolean {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    if (Notification.permission !== 'granted') return false;
    if (!options.force && !this.browserNotifConfig.enabled) return false;
    if (!options.force && this.browserNotifConfig.onlyWhenBackground && !document.hidden && document.hasFocus()) {
      return false;
    }

    const notifOptions: NotificationOptions & { renotify?: boolean; vibrate?: number[] } = {
      body,
      icon: '/logo.webp',
      badge: '/logo.webp',
      tag: options.tag || `ybs-booking-${Date.now()}`,
      renotify: true,
      requireInteraction: options.requireInteraction ?? true,
      silent: false,
      vibrate: [250, 120, 250, 120, 350]
    };

    try {
      const n = new Notification(title, notifOptions);
      n.onclick = () => {
        try {
          window.focus();
          options.onClick?.();
        } finally {
          n.close();
        }
      };
      return true;
    } catch {
      try {
        if ('serviceWorker' in navigator) {
          void navigator.serviceWorker.getRegistration().then((reg) => {
            if (reg?.showNotification) {
              void reg.showNotification(title, notifOptions);
            }
          });
          return true;
        }
      } catch {
        // ignore
      }
      return false;
    }
  }

  public sendTestNotification(onClick?: () => void): boolean {
    return this.triggerDesktopNotification(
      'YES BIKE SERVICE – 🔔 New Booking!',
      'A customer has placed a new service booking. Please check the admin panel and respond immediately.\nCustomer: Test Customer (+91 98440 55123)\nService: Basic General Service - ₹699\nLocation: Indiranagar, Bengaluru',
      {
        tag: 'ybs-test-notification',
        requireInteraction: false,
        force: true,
        onClick
      }
    );
  }

  /**
   * Audio autoplay unlock handling (required by modern browsers before sound can play).
   */
  public isAudioUnlocked(): boolean {
    if (this.audioUnlocked && this.audioCtx && this.audioCtx.state === 'running') {
      return true;
    }
    return this.audioUnlocked;
  }

  public onAudioUnlockChange(cb: (unlocked: boolean) => void): () => void {
    this.unlockListeners.add(cb);
    return () => this.unlockListeners.delete(cb);
  }

  private setAudioUnlocked(val: boolean) {
    if (this.audioUnlocked === val) return;
    this.audioUnlocked = val;
    this.unlockListeners.forEach((cb) => {
      try {
        cb(val);
      } catch {
        // ignore
      }
    });
  }

  private getBabyRingtoneAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.babyRingtoneAudio) {
      const audio = new Audio(BABY_RINGTONE_URL);
      audio.preload = 'auto';
      audio.loop = false;
      this.babyRingtoneAudio = audio;
    }
    return this.babyRingtoneAudio;
  }

  private playBabyRingtone(
    volume: number,
    onEnded?: () => void,
    onFallback?: () => void
  ) {
    const audio = this.getBabyRingtoneAudio();
    if (!audio) {
      onFallback?.();
      return;
    }
    try {
      for (const other of [this.ringtoneAudio, this.urgentRingtoneAudio]) {
        if (other && !other.paused) {
          other.pause();
          other.currentTime = 0;
        }
      }
      audio.muted = false;
      audio.volume = Math.max(0.1, Math.min(1, volume));
      audio.currentTime = 0;
      audio.onended = () => {
        audio.onended = null;
        onEnded?.();
      };
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            this.ringtoneUnlocked = true;
            this.setAudioUnlocked(true);
          })
          .catch(() => {
            audio.onended = null;
            onFallback?.();
          });
      }
    } catch {
      onFallback?.();
    }
  }

  private getRingtoneAudio(priority: BookingAlertPriority = 'normal'): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (priority === 'urgent') {
      if (!this.urgentRingtoneAudio) {
        const audio = new Audio(URGENT_RINGTONE_URL);
        audio.preload = 'auto';
        audio.loop = false;
        this.urgentRingtoneAudio = audio;
      }
      return this.urgentRingtoneAudio;
    }
    if (!this.ringtoneAudio) {
      const audio = new Audio(BOOKING_RINGTONE_URL);
      audio.preload = 'auto';
      audio.loop = false;
      this.ringtoneAudio = audio;
    }
    return this.ringtoneAudio;
  }

  private playMp3Ringtone(
    volume: number,
    priority: BookingAlertPriority,
    onFallback?: () => void
  ) {
    const audio = this.getRingtoneAudio(priority);
    if (!audio) {
      onFallback?.();
      return;
    }
    try {
      // Pause other channels so normal, urgent & baby ringtones never overlap
      const otherChannels = [
        priority === 'urgent' ? this.ringtoneAudio : this.urgentRingtoneAudio,
        this.babyRingtoneAudio
      ];
      for (const other of otherChannels) {
        if (other && !other.paused) {
          other.pause();
          other.currentTime = 0;
        }
      }
      audio.muted = false;
      audio.volume = Math.max(0.1, Math.min(1, volume));
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            this.ringtoneUnlocked = true;
            this.setAudioUnlocked(true);
          })
          .catch(() => {
            onFallback?.();
          });
      }
    } catch {
      onFallback?.();
    }
  }

  public async unlockAudio(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    this.userInteracted = true;
    let unlocked = false;

    try {
      const ctx = this.getAudioContext();
      if (ctx) {
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
        if (ctx.state === 'running') {
          unlocked = true;
        }
      }
    } catch {
      // ignore Web Audio unlock errors
    }

    // Also unlock HTMLAudioElements during the same user gesture
    try {
      if (!this.ringtoneUnlocked) {
        const audios: Array<HTMLAudioElement | null> = [
          this.getRingtoneAudio('normal'),
          this.getRingtoneAudio('urgent'),
          this.getBabyRingtoneAudio()
        ];
        for (const audio of audios) {
          if (!audio) continue;
          audio.muted = true;
          const p = audio.play();
          if (p && typeof p.then === 'function') {
            await p.catch(() => {});
          }
          audio.pause();
          audio.currentTime = 0;
          audio.muted = false;
        }
        this.ringtoneUnlocked = true;
        unlocked = true;
      }
    } catch {
      // ignore HTMLAudio unlock errors
    }

    if (unlocked) {
      this.setAudioUnlocked(true);
      if (this.pendingUnlockReplay && this.activeRingingIds.size > 0 && this.config.enabled) {
        this.pendingUnlockReplay = false;
        this.playAlertCycle(this.repeatSessionId);
      }
    }
    return unlocked;
  }

  private initInteractionListener() {
    if (typeof window === 'undefined') return;
    const events: Array<keyof WindowEventMap> = ['pointerdown', 'click', 'keydown', 'touchstart'];
    const handleGesture = () => {
      this.userInteracted = true;
      void this.unlockAudio().then((ok) => {
        if (ok) {
          events.forEach((evt) => window.removeEventListener(evt, handleGesture));
        }
      });
    };
    events.forEach((evt) => window.addEventListener(evt, handleGesture, { passive: true }));
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
        this.compressor = this.audioCtx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-14, this.audioCtx.currentTime);
        this.compressor.knee.setValueAtTime(12, this.audioCtx.currentTime);
        this.compressor.ratio.setValueAtTime(6, this.audioCtx.currentTime);
        this.compressor.attack.setValueAtTime(0.003, this.audioCtx.currentTime);
        this.compressor.release.setValueAtTime(0.15, this.audioCtx.currentTime);
        this.compressor.connect(this.audioCtx.destination);
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended' && this.userInteracted) {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  private getOutputNode(ctx: AudioContext): AudioNode {
    return this.compressor || ctx.destination;
  }

  private clearVoiceAndConfirmTimers() {
    if (typeof window === 'undefined') return;
    if (this.voiceTimer !== null) {
      window.clearTimeout(this.voiceTimer);
      this.voiceTimer = null;
    }
    if (this.confirmTimer !== null) {
      window.clearTimeout(this.confirmTimer);
      this.confirmTimer = null;
    }
    if (this.voiceSafetyTimerId !== null) {
      this.clearBgTimeout(this.voiceSafetyTimerId);
      this.voiceSafetyTimerId = null;
    }
  }

  /**
   * Energetic, clear professional voice announcement (female / male / auto)
   * using the selected Recommended / Quick / Short / Full Voice Alert script.
   */
  private speakNewBooking(
    volumeOverride?: number,
    priority: BookingAlertPriority = 'normal',
    scriptOverride?: VoiceAlertScript,
    genderOverride?: VoiceAlertGender,
    onComplete?: () => void
  ) {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      onComplete?.();
    };

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      finish();
      return;
    }
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
      const scriptKey = scriptOverride ?? this.config.voiceScript ?? 'recommended';
      const genderKey = genderOverride ?? this.config.voiceGender ?? 'female';
      const scriptDef = VOICE_ALERT_SCRIPTS[scriptKey] || VOICE_ALERT_SCRIPTS.recommended;
      const phrase = priority === 'urgent' ? scriptDef.urgentSpeechText : scriptDef.speechText;

      const utter = new SpeechSynthesisUtterance(phrase);
      const { voice, exactGenderMatch } = this.selectVoice(genderKey);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || 'en-IN';
      } else {
        utter.lang = 'en-IN';
      }

      if (genderKey === 'female') {
        utter.rate = 1.04;
        utter.pitch = exactGenderMatch ? 1.06 : 1.13;
      } else if (genderKey === 'male') {
        utter.rate = 1.03;
        utter.pitch = exactGenderMatch ? 0.94 : 0.85;
      } else {
        utter.rate = 1.03;
        utter.pitch = 1.03;
      }

      utter.volume = Math.max(0.15, Math.min(1, volumeOverride ?? this.config.volume));
      const estimatedMs = Math.max(2400, Math.min(10500, phrase.length * 95 + 1400));
      if (this.voiceSafetyTimerId !== null) {
        this.clearBgTimeout(this.voiceSafetyTimerId);
      }
      this.voiceSafetyTimerId = this.setBgTimeout(() => {
        this.voiceSafetyTimerId = null;
        if (this.activeUtterance === utter) this.activeUtterance = null;
        finish();
      }, estimatedMs);

      const completeUtterance = () => {
        if (this.voiceSafetyTimerId !== null) {
          this.clearBgTimeout(this.voiceSafetyTimerId);
          this.voiceSafetyTimerId = null;
        }
        if (this.activeUtterance === utter) this.activeUtterance = null;
        finish();
      };
      utter.onend = completeUtterance;
      utter.onerror = completeUtterance;
      this.activeUtterance = utter;
      window.speechSynthesis.speak(utter);
    } catch {
      finish();
    }
  }

  /**
   * Play the full recommended preview sequence:
   * 3 quick notification chimes -> Voice announcement -> 2 confirmation chimes.
   */
  public previewVoiceAlert(
    script?: VoiceAlertScript,
    gender?: VoiceAlertGender,
    priority: BookingAlertPriority = 'normal',
    variantIndexOverride?: number,
    onPhaseChange?: (phase: SequencePreviewPhase) => void
  ) {
    this.userInteracted = true;
    const masterVol = Math.max(0.15, Math.min(1, this.config.volume));
    const variantIdx =
      typeof variantIndexOverride === 'number'
        ? ((variantIndexOverride % BOOKING_CHIME_PROFILES.length) + BOOKING_CHIME_PROFILES.length) %
          BOOKING_CHIME_PROFILES.length
        : this.getOrAssignBookingVariant();
    this.activeVariantIndex = variantIdx;

    this.clearVoiceAndConfirmTimers();
    onPhaseChange?.('intro');

    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore
    }

    try {
      const ctx = this.getAudioContext();
      if (ctx) {
        const triggerIntro = () => {
          this.setAudioUnlocked(true);
          this.playThreeQuickChimes(ctx, masterVol, variantIdx, priority);
        };
        if (ctx.state === 'suspended') {
          ctx.resume().then(triggerIntro).catch(() => {});
        } else {
          triggerIntro();
        }
      }
    } catch {
      // ignore Web Audio failure and still speak
    }

    const introDelayMs = priority === 'urgent' ? 540 : 580;
    if (typeof window !== 'undefined') {
      this.voiceTimer = window.setTimeout(() => {
        this.voiceTimer = null;
        onPhaseChange?.('voice');
        this.speakNewBooking(masterVol, priority, script, gender, () => {
          this.confirmTimer = window.setTimeout(() => {
            this.confirmTimer = null;
            onPhaseChange?.('confirm');
            const ctx = this.getAudioContext();
            if (ctx && ctx.state === 'running') {
              this.playTwoConfirmationChimes(ctx, masterVol, variantIdx, priority);
            }
            this.confirmTimer = window.setTimeout(() => {
              this.confirmTimer = null;
              onPhaseChange?.('idle');
            }, 620);
          }, 120);
        });
      }, introDelayMs);
    }
  }

  /**
   * Play a single notification ringtone sequence:
   * Default (chime_sequence): 3 quick notification chimes -> Voice announcement -> 2 confirmation chimes.
   * Uses a rotating harmonic chime profile per booking when varyPerBooking is ON.
   */
  public playNewBookingSound(
    toneOverride?: AlertSoundTone,
    includeVoice?: boolean,
    priority: BookingAlertPriority = 'normal',
    onCycleComplete?: () => void,
    variantIndexOverride?: number
  ) {
    if (!this.config.enabled && !toneOverride && priority === 'normal') {
      onCycleComplete?.();
      return;
    }

    try {
      const selectedTone = toneOverride || this.config.tone;
      const masterVol = Math.max(0.1, Math.min(1, this.config.volume));
      const variantIdx =
        typeof variantIndexOverride === 'number'
          ? variantIndexOverride
          : this.getOrAssignBookingVariant();
      this.activeVariantIndex = variantIdx;

      const isSequenceTone = selectedTone === 'chime_sequence';

      const triggerConfirmationAndFinish = () => {
        if (!isSequenceTone || typeof window === 'undefined') {
          onCycleComplete?.();
          return;
        }
        this.confirmTimer = window.setTimeout(() => {
          this.confirmTimer = null;
          try {
            const ctx = this.getAudioContext();
            if (ctx) {
              if (ctx.state === 'suspended' && this.userInteracted) {
                ctx
                  .resume()
                  .then(() => {
                    this.playTwoConfirmationChimes(ctx, masterVol, variantIdx, priority);
                  })
                  .catch(() => {});
              } else if (ctx.state === 'running') {
                this.playTwoConfirmationChimes(ctx, masterVol, variantIdx, priority);
              }
            }
          } catch {
            // ignore
          }
          this.confirmTimer = window.setTimeout(() => {
            this.confirmTimer = null;
            onCycleComplete?.();
          }, 480);
        }, 120);
      };

      const playSynthChime = () => {
        const ctx = this.getAudioContext();
        if (!ctx) {
          this.playMp3Ringtone(masterVol, priority);
          return;
        }
        const runNotes = () => {
          this.setAudioUnlocked(true);
          if (isSequenceTone) {
            this.playThreeQuickChimes(ctx, masterVol, variantIdx, priority);
            return;
          }
          if (priority === 'urgent') {
            this.playUrgentPriorityChime(ctx, masterVol);
            return;
          }
          switch (selectedTone) {
            case 'two_tone':
              this.playPremiumDoubleDingDong(ctx, masterVol);
              break;
            case 'doorstep':
              this.playDoorstepChime(ctx, masterVol);
              break;
            case 'arpeggio':
              this.playArpeggio(ctx, masterVol);
              break;
            case 'dispatch':
              this.playDispatchBeep(ctx, masterVol);
              break;
            default:
              this.playThreeQuickChimes(ctx, masterVol, variantIdx, priority);
          }
        };

        if (ctx.state === 'suspended') {
          if (!this.userInteracted && !toneOverride) {
            this.pendingUnlockReplay = true;
            // Fallback attempt via pre-unlocked HTMLAudio for background tabs
            if (this.ringtoneUnlocked) {
              this.playMp3Ringtone(masterVol, priority);
            }
            return;
          }
          ctx
            .resume()
            .then(() => {
              if (ctx.state === 'running') {
                runNotes();
              } else if (this.ringtoneUnlocked) {
                this.playMp3Ringtone(masterVol, priority);
              }
            })
            .catch(() => {
              this.pendingUnlockReplay = true;
              if (this.ringtoneUnlocked) {
                this.playMp3Ringtone(masterVol, priority);
              }
            });
        } else if (ctx.state === 'running') {
          runNotes();
        }
      };

      if (selectedTone !== 'baby_ringtone' && this.babyRingtoneAudio && !this.babyRingtoneAudio.paused) {
        this.babyRingtoneAudio.pause();
        this.babyRingtoneAudio.currentTime = 0;
        this.babyRingtoneAudio.onended = null;
      }

      if (selectedTone === 'baby_ringtone') {
        if (!this.userInteracted && !toneOverride && !this.ringtoneUnlocked) {
          this.pendingUnlockReplay = true;
        }
        this.clearVoiceAndConfirmTimers();
        this.playBabyRingtone(masterVol, () => onCycleComplete?.(), () => {
          playSynthChime();
          onCycleComplete?.();
        });
        return;
      }

      if (selectedTone === 'two_tone' || (priority === 'urgent' && !isSequenceTone)) {
        if (!this.userInteracted && !toneOverride && !this.ringtoneUnlocked) {
          this.pendingUnlockReplay = true;
        }
        this.playMp3Ringtone(masterVol, priority, playSynthChime);
      } else {
        playSynthChime();
      }

      const shouldSpeak =
        typeof includeVoice === 'boolean' ? includeVoice : this.config.voiceAnnounce;
      this.clearVoiceAndConfirmTimers();

      if (shouldSpeak && (this.userInteracted || Boolean(toneOverride))) {
        const voiceDelayMs = isSequenceTone
          ? priority === 'urgent'
            ? 540
            : 580
          : priority === 'urgent'
            ? 1240
            : selectedTone === 'two_tone'
              ? 1480
              : 680;
        this.voiceTimer = window.setTimeout(() => {
          this.voiceTimer = null;
          this.speakNewBooking(
            masterVol,
            priority,
            undefined,
            undefined,
            triggerConfirmationAndFinish
          );
        }, voiceDelayMs);
      } else if (isSequenceTone && typeof window !== 'undefined') {
        // Voice muted: play 3 quick chimes -> brief beat -> 2 confirmation chimes
        this.voiceTimer = window.setTimeout(() => {
          this.voiceTimer = null;
          triggerConfirmationAndFinish();
        }, 620);
      } else {
        onCycleComplete?.();
      }
    } catch (err) {
      console.warn('[Audio Alert] Error playing ringtone:', err);
      onCycleComplete?.();
    }
  }

  /**
   * Preview the distinct urgent/breakdown ringtone on demand.
   */
  public playUrgentBookingSound(includeVoice?: boolean) {
    this.playNewBookingSound(this.config.tone, includeVoice ?? this.config.voiceAnnounce, 'urgent');
  }

  private getCurrentActivePriority(): BookingAlertPriority {
    for (const prio of this.activeRingingIds.values()) {
      if (prio === 'urgent') return 'urgent';
    }
    return 'normal';
  }

  private getLatestActiveBookingId(): string | undefined {
    let last: string | undefined;
    for (const id of this.activeRingingIds.keys()) {
      last = id;
    }
    return last;
  }

  private scheduleNextRepeat(sessionId: number, delayMs: number) {
    if (typeof window === 'undefined') return;
    if (sessionId !== this.repeatSessionId) return;
    if (!this.config.enabled || this.activeRingingIds.size === 0) return;

    if (this.repeatTimer !== null) {
      window.clearTimeout(this.repeatTimer);
      this.repeatTimer = null;
    }
    if (this.repeatBgTimerId !== null) {
      this.clearBgTimeout(this.repeatBgTimerId);
      this.repeatBgTimerId = null;
    }

    this.repeatBgTimerId = this.setBgTimeout(() => {
      this.repeatBgTimerId = null;
      if (sessionId !== this.repeatSessionId) return;
      if (!this.config.enabled || this.activeRingingIds.size === 0) {
        this.stopRepeatingAlert();
        return;
      }
      this.repeatCycles += 1;
      if (this.repeatCycles >= MAX_REPEAT_CYCLES) {
        this.stopRepeatingAlert();
        return;
      }
      this.playAlertCycle(sessionId);
    }, delayMs);
  }

  private playAlertCycle(sessionId: number) {
    if (!this.config.enabled || this.activeRingingIds.size === 0) return;
    if (sessionId !== this.repeatSessionId) return;

    const priority = this.getCurrentActivePriority();
    if (
      !this.userInteracted &&
      !this.ringtoneUnlocked &&
      (!this.audioCtx || this.audioCtx.state !== 'running')
    ) {
      this.pendingUnlockReplay = true;
      return;
    }

    const latestBookingId = this.getLatestActiveBookingId();
    const variantIdx = this.getOrAssignBookingVariant(latestBookingId);
    const isBabyRingtone = this.config.tone === 'baby_ringtone';
    const speakThisCycle = !isBabyRingtone && this.config.voiceAnnounce;
    const isFullScript = this.config.voiceScript === 'full';

    // Safety fallback timer in case SpeechSynthesis/Audio onend never fires (e.g. background tab throttling)
    const safetyDelayMs = isBabyRingtone
      ? 31500
      : !speakThisCycle
        ? REPEAT_INTERVAL_NO_VOICE_MS
        : isFullScript
          ? REPEAT_SAFETY_FULL_MS
          : REPEAT_SAFETY_SHORT_MS;
    this.scheduleNextRepeat(sessionId, safetyDelayMs);

    this.playNewBookingSound(
      undefined,
      speakThisCycle,
      priority,
      () => {
        if (sessionId !== this.repeatSessionId) return;
        if (!this.config.enabled || this.activeRingingIds.size === 0) return;
        const pauseMs = isBabyRingtone
          ? 1800
          : !speakThisCycle
            ? REPEAT_INTERVAL_NO_VOICE_MS
            : isFullScript
              ? REPEAT_PAUSE_FULL_VOICE_MS
              : REPEAT_PAUSE_SHORT_VOICE_MS;
        this.scheduleNextRepeat(sessionId, pauseMs);
      },
      variantIdx
    );
  }

  /**
   * Start a repeating alert for a newly created booking ID until acknowledged.
   * Assigns a fresh chime profile for every new booking when varyPerBooking is ON
   * and uses a chained timeout after voice + confirmation chimes so alerts never overlap.
   */
  public startRepeatingAlert(bookingId: string, priority: BookingAlertPriority = 'normal') {
    if (!bookingId) return;
    if (!this.config.enabled) return;

    const variantIdx = this.getOrAssignBookingVariant(bookingId);

    if (!this.config.repeatUntilAck) {
      this.playNewBookingSound(undefined, this.config.voiceAnnounce, priority, undefined, variantIdx);
      return;
    }

    const isNewBookingEntry = !this.activeRingingIds.has(bookingId);
    this.activeRingingIds.set(bookingId, priority);
    this.repeatCycles = 0;
    this.emitRingingChange();

    if (!this.audioUnlocked) {
      this.pendingUnlockReplay = true;
    }

    // Play immediately with this booking's distinct chime profile
    if (isNewBookingEntry || priority === 'urgent') {
      this.repeatSessionId += 1;
      if (this.repeatTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(this.repeatTimer);
        this.repeatTimer = null;
      }
      if (this.repeatBgTimerId !== null) {
        this.clearBgTimeout(this.repeatBgTimerId);
        this.repeatBgTimerId = null;
      }
      this.clearVoiceAndConfirmTimers();
      this.playAlertCycle(this.repeatSessionId);
    }
  }

  /**
   * Acknowledge and silence either one specific booking alert or all ringing alerts.
   */
  public stopRepeatingAlert(bookingId?: string) {
    if (bookingId) {
      this.activeRingingIds.delete(bookingId);
    } else {
      this.activeRingingIds.clear();
    }

    if (this.activeRingingIds.size === 0) {
      this.repeatSessionId += 1;
      this.pendingUnlockReplay = false;
      this.repeatCycles = 0;
      if (this.repeatTimer !== null && typeof window !== 'undefined') {
        window.clearTimeout(this.repeatTimer);
        this.repeatTimer = null;
      }
      if (this.repeatBgTimerId !== null) {
        this.clearBgTimeout(this.repeatBgTimerId);
        this.repeatBgTimerId = null;
      }
      this.clearVoiceAndConfirmTimers();
      for (const audio of [this.ringtoneAudio, this.urgentRingtoneAudio, this.babyRingtoneAudio]) {
        try {
          if (audio) {
            audio.onended = null;
            audio.pause();
            audio.currentTime = 0;
          }
        } catch {
          // ignore
        }
      }
      try {
        this.activeUtterance = null;
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // ignore
      }
    }
    this.emitRingingChange();
  }

  public getActiveRingingIds(): string[] {
    return Array.from(this.activeRingingIds.keys());
  }

  public isRinging(): boolean {
    return this.activeRingingIds.size > 0;
  }

  public onRingingChange(cb: (ids: string[]) => void): () => void {
    this.ringingListeners.add(cb);
    return () => this.ringingListeners.delete(cb);
  }

  private emitRingingChange() {
    const ids = Array.from(this.activeRingingIds.keys());
    this.ringingListeners.forEach((cb) => {
      try {
        cb(ids);
      } catch {
        // ignore
      }
    });
  }

  /**
   * Sequence Step 1: Three quick crisp notification chimes (distinct musical key per booking).
   */
  private playThreeQuickChimes(
    ctx: AudioContext,
    volume: number,
    variantIndex = 0,
    priority: BookingAlertPriority = 'normal'
  ) {
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);
    const v = volume * 0.86;
    if (priority === 'urgent') {
      const notes: [number, number, number] = [698.46, 880.0, 1174.66];
      notes.forEach((freq, idx) => {
        this.createBellHarmonic(ctx, out, freq, now + idx * 0.11, 0.28, v * (0.88 + idx * 0.06));
      });
      return;
    }
    const profile = BOOKING_CHIME_PROFILES[variantIndex % BOOKING_CHIME_PROFILES.length];
    profile.introNotes.forEach((freq, idx) => {
      const dur = idx === 2 ? 0.38 : 0.24;
      this.createBellHarmonic(ctx, out, freq, now + idx * 0.13, dur, v * (0.85 + idx * 0.07));
    });
  }

  /**
   * Sequence Step 3: Two crisp confirmation chimes played cleanly after the voice announcement.
   */
  private playTwoConfirmationChimes(
    ctx: AudioContext,
    volume: number,
    variantIndex = 0,
    priority: BookingAlertPriority = 'normal'
  ) {
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);
    const v = volume * 0.78;
    if (priority === 'urgent') {
      this.createBellHarmonic(ctx, out, 1046.5, now, 0.24, v * 0.92);
      this.createBellHarmonic(ctx, out, 1396.91, now + 0.14, 0.36, v);
      return;
    }
    const profile = BOOKING_CHIME_PROFILES[variantIndex % BOOKING_CHIME_PROFILES.length];
    this.createBellHarmonic(ctx, out, profile.confirmNotes[0], now, 0.24, v * 0.86);
    this.createBellHarmonic(ctx, out, profile.confirmNotes[1], now + 0.15, 0.4, v * 0.98);
  }

  /**
   * Short crisp pre-announcement notification chime played right before voice alerts.
   */
  private playShortPreChime(
    ctx: AudioContext,
    volume: number,
    priority: BookingAlertPriority = 'normal'
  ) {
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);
    const v = volume * 0.78;
    if (priority === 'urgent') {
      this.createBellHarmonic(ctx, out, 698.46, now, 0.22, v * 0.85);
      this.createBellHarmonic(ctx, out, 880.0, now + 0.1, 0.24, v * 0.92);
      this.createBellHarmonic(ctx, out, 1174.66, now + 0.2, 0.36, v);
      return;
    }
    this.createBellHarmonic(ctx, out, 783.99, now, 0.28, v * 0.85);
    this.createBellHarmonic(ctx, out, 1046.5, now + 0.14, 0.42, v * 0.96);
  }

  /**
   * Recommended Synth Fallback: Premium Double "Ding-Dong! Ding-Dong!" (warm, crisp, non-irritating)
   * Pair 1: G5 (783.99Hz) -> E5 (659.25Hz) + soft C5 body
   * Pair 2: G5 (783.99Hz) -> E5 (659.25Hz) + gentle C6 bloom
   */
  private playPremiumDoubleDingDong(ctx: AudioContext, volume: number) {
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);
    const v = volume * 0.82;

    // Ding-Dong 1
    this.createBellHarmonic(ctx, out, 783.99, now, 0.52, v * 0.9);
    this.createBellHarmonic(ctx, out, 659.25, now + 0.22, 0.64, v);
    this.createBellHarmonic(ctx, out, 523.25, now + 0.22, 0.55, v * 0.24);

    // Ding-Dong 2
    this.createBellHarmonic(ctx, out, 783.99, now + 0.74, 0.52, v * 0.95);
    this.createBellHarmonic(ctx, out, 659.25, now + 0.96, 0.86, v * 1.04);
    this.createBellHarmonic(ctx, out, 1046.5, now + 0.96, 0.54, v * 0.18);
  }

  /**
   * Urgent Synth Fallback: Crisp Ascending Priority Chime (F5 -> A5 -> C6, then F5 -> A5 -> D6)
   */
  private playUrgentPriorityChime(ctx: AudioContext, volume: number) {
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);
    const v = volume * 0.88;

    this.createBellHarmonic(ctx, out, 698.46, now, 0.28, v * 0.85);
    this.createBellHarmonic(ctx, out, 880.0, now + 0.12, 0.28, v * 0.92);
    this.createBellHarmonic(ctx, out, 1046.5, now + 0.24, 0.42, v);

    this.createBellHarmonic(ctx, out, 698.46, now + 0.66, 0.28, v * 0.88);
    this.createBellHarmonic(ctx, out, 880.0, now + 0.78, 0.28, v * 0.95);
    this.createBellHarmonic(ctx, out, 1174.66, now + 0.9, 0.62, v * 1.05);
  }

  /**
   * Tone 2: Doorstep Chime (Classic rich "Ding-Dong" arrival bell)
   */
  private playDoorstepChime(ctx: AudioContext, volume: number) {
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);
    this.createBellHarmonic(ctx, out, 783.99, now, 0.45, volume);
    this.createBellHarmonic(ctx, out, 659.25, now + 0.26, 0.75, volume * 1.05);
  }

  /**
   * Tone 3: Harmonic Arpeggio (C5 -> E5 -> G5 -> C6)
   */
  private playArpeggio(ctx: AudioContext, volume: number) {
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.createBellHarmonic(ctx, out, freq, now + idx * 0.11, 0.38, volume * 0.9);
    });
  }

  /**
   * Tone 4: Express Dispatch Alert (Fast crisp electronic triple pulse)
   */
  private playDispatchBeep(ctx: AudioContext, volume: number) {
    const now = ctx.currentTime;
    const out = this.getOutputNode(ctx);
    this.createTrianglePulse(ctx, out, 987.77, now, 0.12, volume);
    this.createTrianglePulse(ctx, out, 1318.51, now + 0.14, 0.14, volume);
    this.createTrianglePulse(ctx, out, 1567.98, now + 0.3, 0.28, volume);
  }

  private createProfessionalTone(
    ctx: AudioContext,
    out: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    vol: number
  ) {
    // Primary body (triangle + sine blend for loud clarity on laptop & phone speakers)
    const gainMain = ctx.createGain();
    gainMain.gain.setValueAtTime(0.0001, startTime);
    gainMain.gain.linearRampToValueAtTime(vol * 0.85, startTime + 0.012);
    gainMain.gain.setValueAtTime(vol * 0.72, startTime + duration * 0.45);
    gainMain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    gainMain.connect(out);

    const oscSine = ctx.createOscillator();
    oscSine.type = 'sine';
    oscSine.frequency.setValueAtTime(freq, startTime);
    oscSine.connect(gainMain);
    oscSine.start(startTime);
    oscSine.stop(startTime + duration + 0.02);

    const gainEdge = ctx.createGain();
    gainEdge.gain.setValueAtTime(0.0001, startTime);
    gainEdge.gain.linearRampToValueAtTime(vol * 0.32, startTime + 0.01);
    gainEdge.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.85);
    gainEdge.connect(out);

    const oscTri = ctx.createOscillator();
    oscTri.type = 'triangle';
    oscTri.frequency.setValueAtTime(freq * 1.998, startTime);
    oscTri.connect(gainEdge);
    oscTri.start(startTime);
    oscTri.stop(startTime + duration + 0.02);
  }

  private createBellHarmonic(
    ctx: AudioContext,
    out: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    vol: number
  ) {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, startTime);
    masterGain.gain.linearRampToValueAtTime(vol * 0.75, startTime + 0.015);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    masterGain.connect(out);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc1.connect(masterGain);
    osc1.start(startTime);
    osc1.stop(startTime + duration + 0.02);

    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(vol * 0.32, startTime);
    gain2.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.7);
    gain2.connect(out);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2.01, startTime);
    osc2.connect(gain2);
    osc2.start(startTime);
    osc2.stop(startTime + duration * 0.7 + 0.02);
  }

  private createTrianglePulse(
    ctx: AudioContext,
    out: AudioNode,
    freq: number,
    startTime: number,
    duration: number,
    vol: number
  ) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(vol * 0.75, startTime + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    gain.connect(out);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    osc.connect(gain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
}

export const soundService = new SoundService();
