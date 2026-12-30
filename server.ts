import express from 'express';
import compression from 'compression';
import crypto from 'crypto';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
dotenv.config();

const isProd = process.env.NODE_ENV === 'production';
const PORT = 3000;
const DATA_DIR = path.join(process.cwd(), 'data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');
if (!fs.existsSync(BOOKINGS_FILE)) {
  fs.writeFileSync(BOOKINGS_FILE, '[]', 'utf-8');
}

// Fast in-memory bookings cache with serialized async disk flush for <1ms API latency
let cachedBookingsList: any[] | null = null;
let diskWriteChain: Promise<void> = Promise.resolve();

const readBookingsStore = (): any[] => {
  if (cachedBookingsList) return cachedBookingsList;
  try {
    const raw = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
    const parsed = JSON.parse(raw || '[]');
    cachedBookingsList = Array.isArray(parsed) ? parsed : [];
  } catch {
    cachedBookingsList = [];
  }
  return cachedBookingsList;
};

const writeBookingsStore = (nextList: any[]) => {
  cachedBookingsList = nextList;
  const serialized = JSON.stringify(nextList);
  diskWriteChain = diskWriteChain
    .then(() => fs.promises.writeFile(BOOKINGS_FILE, serialized, 'utf-8'))
    .catch((err) => {
      console.warn('[Server Disk DB Notice] Failed to flush bookings:', err);
    });
};

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), payment=(), geolocation=(self)');
    next();
  });
  app.use((req, res, next) => {
    if (!req.path.startsWith('/assets/') && /\.(webp|jpg|jpeg|png|svg|ico|woff2)$/i.test(req.path)) {
      res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
    } else if (/^\/(robots\.txt|sitemap\.xml)$/i.test(req.path)) {
      res.setHeader('Cache-Control', 'public, max-age=3600');
    }
    next();
  });
  app.use(compression({
    level: 6,
    threshold: 512,
    filter: (req, res) => {
      if (req.path === '/api/bookings/stream') return false;
      return compression.filter(req, res);
    },
  }));
  app.use(express.json());

  // Real-time Server-Sent Events (SSE) clients for instant Admin browser notifications (even in background tabs)
  const sseClients = new Set<express.Response>();
  const broadcastNewBooking = (booking: Record<string, any>) => {
    if (sseClients.size === 0) return;
    const payload = `event: booking:created\ndata: ${JSON.stringify(booking)}\n\n`;
    for (const client of sseClients) {
      try {
        client.write(payload);
      } catch {
        sseClients.delete(client);
      }
    }
  };

  app.get('/api/bookings/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();
    res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, ts: Date.now() })}\n\n`);
    sseClients.add(res);

    const heartbeat = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(heartbeat);
        sseClients.delete(res);
      }
    }, 25000);
    heartbeat.unref?.();

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(res);
    });
  });

  // Persistent Server API: Get all saved bookings
  app.get('/api/bookings', (_req, res) => {
    try {
      return res.json(readBookingsStore());
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to read bookings', details: err.message });
    }
  });

  // Persistent Server API: Save or update booking
  app.post('/api/bookings', (req, res) => {
    try {
      const newBooking = req.body;
      if (!newBooking || !newBooking.id) {
        return res.status(400).json({ error: 'Valid booking object with id is required' });
      }
      const list = readBookingsStore();
      const isBrandNew = !list.some((b: any) => b.id === newBooking.id);
      const updated = [newBooking, ...list.filter((b: any) => b.id !== newBooking.id)];
      writeBookingsStore(updated);
      if (isBrandNew) {
        broadcastNewBooking(newBooking);
      }
      return res.json({ success: true, booking: newBooking });
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed to save booking', details: err.message });
    }
  });

  let cachedAi: any = null;
  const getAiClient = async () => {
    if (!cachedAi) {
      const { GoogleGenAI } = await import('@google/genai');
      cachedAi = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return cachedAi;
  };

  const ADMIN_BOOKING_EMAIL = (process.env.ADMIN_BOOKING_EMAIL || 'bikeservice134@gmail.com').trim();
  const dispatchedEmailIds = new Set<string>();
  let serverFormSubmitBlocked = false;
  let resendAuthInvalid = false;
  let gmailAuthInvalid = false;
  let cachedGmailTransporter: any = null;
  let cachedGmailPort: 465 | 587 = 465;

  const stripQuotes = (val: string): string => val.trim().replace(/^['"]|['"]$/g, '').trim();

  const getGmailCredentials = (): { user: string; pass: string } | null => {
    if (gmailAuthInvalid) return null;
    const user = stripQuotes(process.env.GMAIL_USER || ADMIN_BOOKING_EMAIL);
    // Google displays 16-character App Passwords with spaces ("xxxx xxxx xxxx xxxx"); strip spaces cleanly
    const pass = stripQuotes(process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');
    if (!user || !user.includes('@') || pass.length < 12) return null;
    if (/^(your|my_|placeholder|example)/i.test(pass)) return null;
    return { user, pass };
  };

  const getGmailTransporter = async (port: 465 | 587 = 465) => {
    const creds = getGmailCredentials();
    if (!creds) return null;
    if (cachedGmailTransporter && cachedGmailPort === port) {
      return { transporter: cachedGmailTransporter, user: creds.user };
    }
    const nodemailer = (await import('nodemailer')).default;
    cachedGmailPort = port;
    // Use persistent TLS connection pooling so bookings send in ~150-350ms without repeating SMTP handshakes
    cachedGmailTransporter = nodemailer.createTransport({
      pool: true,
      maxConnections: 3,
      maxMessages: 100,
      host: 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: {
        user: creds.user,
        pass: creds.pass,
      },
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
    });
    return { transporter: cachedGmailTransporter, user: creds.user };
  };

  // Silently pre-warm pooled Gmail SMTP connection after boot when GMAIL_APP_PASSWORD is set
  setTimeout(() => {
    if (!getGmailCredentials()) return;
    void getGmailTransporter(465)
      .then((smtp) => smtp?.transporter.verify())
      .then((ok) => {
        if (ok) console.log('[BACKGROUND EMAIL] Gmail SMTP pooled connection pre-warmed and ready.');
      })
      .catch(() => {
        cachedGmailTransporter = null;
      });
  }, 1500).unref();

  const getConfiguredResendKey = (): string => {
    if (resendAuthInvalid) return '';
    const raw = stripQuotes(process.env.RESEND_API_KEY || '');
    // Valid Resend API keys always start with "re_" followed by alphanumeric/underscore characters
    if (!/^re_[A-Za-z0-9_]{16,}$/.test(raw)) return '';
    return raw;
  };

  const getConfiguredWeb3FormsKey = (): string => {
    const raw = stripQuotes(process.env.WEB3FORMS_ACCESS_KEY || '');
    if (raw.length < 16 || /^(your|my_|placeholder|example)/i.test(raw)) return '';
    return raw;
  };

  const getActiveServerProvider = (): 'gmail-smtp' | 'resend' | 'web3forms' | null => {
    if (getGmailCredentials()) return 'gmail-smtp';
    if (getConfiguredResendKey()) return 'resend';
    if (getConfiguredWeb3FormsKey()) return 'web3forms';
    return null;
  };

  const cleanField = (val: unknown, maxLen = 300): string =>
    typeof val === 'string' ? val.trim().slice(0, maxLen) : '';

  const escapeHtml = (str: string): string =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const isBookingEmailAlreadySent = (bookingId: string): boolean => {
    try {
      const existing = readBookingsStore().find((b: any) => b.id === bookingId);
      return existing?.emailStatus === 'sent';
    } catch {
      return false;
    }
  };

  type EmailDeliveryStatus = 'queued' | 'dispatched_client' | 'unverified' | 'sent' | 'failed';

  const updateBookingEmailStatus = (
    bookingId: string,
    emailStatus: EmailDeliveryStatus,
    meta: { emailProvider?: string; emailError?: string; emailSentAt?: string } = {}
  ) => {
    try {
      const list = readBookingsStore();
      const idx = list.findIndex((b: any) => b.id === bookingId);
      if (idx >= 0) {
        // Never downgrade a booking whose email was already confirmed delivered
        if (list[idx].emailStatus === 'sent' && emailStatus !== 'sent') {
          return;
        }
        const next: Record<string, any> = { ...list[idx], emailStatus, ...meta };
        if (emailStatus === 'sent' || emailStatus === 'dispatched_client') {
          delete next.emailError;
        }
        const updated = list.slice();
        updated[idx] = next;
        writeBookingsStore(updated);
      }
    } catch {
      // Non-fatal disk status update error
    }
  };

  const buildBookingEmailPayload = (record: {
    id: string;
    customerName: string;
    phone: string;
    location: string;
    vehicle: string;
    service: string;
    date: string;
    time: string;
    message: string;
  }) => {
    const subject = `🔔 NEW BOOKING RECEIVED! (${record.id}) - ${record.customerName}`;
    const adminAlert =
      '🔔 NEW BOOKING RECEIVED!\n\nHello Admin! 👋\n\nYou have received a new bike service booking.\n\n📢 A new customer booking has arrived.\n\nPlease check the Admin Panel and accept the booking.';
    const digits = record.phone.replace(/\D/g, '');
    const waDigits = digits.length === 10 ? `91${digits}` : digits;
    const text = `${adminAlert}\n\nBooking ID: ${record.id}\nCustomer: ${record.customerName}\nPhone: ${record.phone}\nLocation: ${record.location}\nVehicle: ${record.vehicle}\nService: ${record.service}\nDate: ${record.date}\nTime: ${record.time}\n\n${record.message}`;
    const html = `
      <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:14px;background:#ffffff;color:#111827;">
        <div style="border-bottom:2px solid #f59e0b;padding-bottom:10px;margin-bottom:14px;">
          <h2 style="margin:0;color:#b45309;font-size:20px;">🔔 NEW BOOKING RECEIVED!</h2>
          <p style="margin:4px 0 0;color:#6b7280;font-size:12px;">Yes Bike Service • Doorstep Bengaluru</p>
        </div>
        <p style="margin:0 0 14px;font-size:14px;line-height:1.5;">Hello Admin! 👋 You have received a new bike service booking. Please check the Admin Panel and confirm with the customer.</p>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:7px 0;color:#6b7280;width:130px;border-bottom:1px solid #f3f4f6;"><strong>Booking ID</strong></td><td style="padding:7px 0;font-weight:700;border-bottom:1px solid #f3f4f6;">${escapeHtml(record.id)}</td></tr>
          <tr><td style="padding:7px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;"><strong>Customer</strong></td><td style="padding:7px 0;font-weight:700;border-bottom:1px solid #f3f4f6;">${escapeHtml(record.customerName)}</td></tr>
          <tr><td style="padding:7px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;"><strong>Phone</strong></td><td style="padding:7px 0;border-bottom:1px solid #f3f4f6;"><a href="tel:${escapeHtml(record.phone.replace(/\s+/g, ''))}" style="color:#b45309;font-weight:700;text-decoration:none;">${escapeHtml(record.phone)}</a></td></tr>
          <tr><td style="padding:7px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;"><strong>Location</strong></td><td style="padding:7px 0;border-bottom:1px solid #f3f4f6;">${escapeHtml(record.location)}</td></tr>
          <tr><td style="padding:7px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;"><strong>Vehicle</strong></td><td style="padding:7px 0;border-bottom:1px solid #f3f4f6;">${escapeHtml(record.vehicle)}</td></tr>
          <tr><td style="padding:7px 0;color:#6b7280;border-bottom:1px solid #f3f4f6;"><strong>Service</strong></td><td style="padding:7px 0;font-weight:700;border-bottom:1px solid #f3f4f6;">${escapeHtml(record.service)}</td></tr>
          <tr><td style="padding:7px 0;color:#6b7280;"><strong>Date &amp; Time</strong></td><td style="padding:7px 0;">${escapeHtml(record.date)} • ${escapeHtml(record.time)}</td></tr>
        </table>
        ${waDigits ? `<div style="margin-top:16px;"><a href="tel:+${escapeHtml(waDigits)}" style="display:inline-block;padding:9px 16px;background:#f59e0b;color:#09090b;font-weight:700;font-size:13px;border-radius:8px;text-decoration:none;margin-right:8px;">Call Customer</a><a href="https://wa.me/${escapeHtml(waDigits)}" style="display:inline-block;padding:9px 16px;background:#10b981;color:#ffffff;font-weight:700;font-size:13px;border-radius:8px;text-decoration:none;">WhatsApp Customer</a></div>` : ''}
        ${record.message ? `<pre style="margin-top:16px;padding:12px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;white-space:pre-wrap;font-size:12px;font-family:inherit;">${escapeHtml(record.message)}</pre>` : ''}
      </div>
    `;
    return { subject, adminAlert, text, html };
  };

  const dispatchEmailInBackground = async (
    record: {
      id: string;
      customerName: string;
      phone: string;
      location: string;
      vehicle: string;
      service: string;
      date: string;
      time: string;
      message: string;
    },
    siteOrigin: string,
    clientEmailDispatched = false
  ): Promise<{ sent: boolean; provider?: string; error?: string }> => {
    const { subject, adminAlert, text, html } = buildBookingEmailPayload(record);
    const fromEmail = stripQuotes(process.env.BOOKING_FROM_EMAIL || 'Yes Bike Service <onboarding@resend.dev>');
    let lastError = 'No email provider configured (set GMAIL_APP_PASSWORD or RESEND_API_KEY secret)';

    // 1. Direct Gmail SMTP (primary — sends directly to bikeservice134@gmail.com inbox)
    if (getGmailCredentials()) {
      const portsToTry: Array<465 | 587> = [465, 587];
      for (const port of portsToTry) {
        try {
          const smtp = await getGmailTransporter(port);
          if (!smtp) break;
          await smtp.transporter.sendMail({
            from: `"Yes Bike Service" <${smtp.user}>`,
            to: ADMIN_BOOKING_EMAIL,
            subject,
            text,
            html,
          });
          updateBookingEmailStatus(record.id, 'sent', {
            emailProvider: 'gmail-smtp',
            emailSentAt: new Date().toISOString(),
          });
          console.log(`[BACKGROUND EMAIL] Sent booking ${record.id} via Gmail SMTP (${port}) to ${ADMIN_BOOKING_EMAIL}`);
          return { sent: true, provider: 'gmail-smtp' };
        } catch (err: any) {
          const code = String(err?.code || '');
          const responseCode = Number(err?.responseCode || 0);
          lastError = `Gmail SMTP (${port}): ${String(err?.message || 'Send failed').slice(0, 180)}`;
          cachedGmailTransporter = null;
          if (code === 'EAUTH' || responseCode === 534 || responseCode === 535) {
            gmailAuthInvalid = true;
            console.log(`[BACKGROUND EMAIL] Gmail SMTP auth rejected (check GMAIL_APP_PASSWORD secret). Falling back for ${record.id}.`);
            break;
          }
        }
      }
    }

    // 2. Resend transactional email API (when valid re_... key is configured)
    const resendApiKey = getConfiguredResendKey();
    if (resendApiKey) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        try {
          const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: fromEmail,
              to: [ADMIN_BOOKING_EMAIL],
              subject,
              text,
              html,
            }),
            signal: AbortSignal.timeout(6000),
          });

          if (res.ok) {
            updateBookingEmailStatus(record.id, 'sent', {
              emailProvider: 'resend',
              emailSentAt: new Date().toISOString(),
            });
            console.log(`[BACKGROUND EMAIL] Sent booking ${record.id} via Resend to ${ADMIN_BOOKING_EMAIL}`);
            return { sent: true, provider: 'resend' };
          }
          const errText = await res.text().catch(() => String(res.status));
          lastError = `Resend HTTP ${res.status}: ${errText.slice(0, 180)}`;
          if (res.status === 401 || res.status === 403) {
            resendAuthInvalid = true;
            console.log(`[BACKGROUND EMAIL] Resend skipped (HTTP ${res.status} — update RESEND_API_KEY secret). Falling back for ${record.id}.`);
            break;
          }
        } catch (err: any) {
          lastError = `Resend error: ${String(err?.message || 'Network timeout').slice(0, 160)}`;
        }
        if (attempt < 2) await new Promise((r) => setTimeout(r, 600));
      }
    }

    // 3. Web3Forms relay (optional alternative when WEB3FORMS_ACCESS_KEY is configured)
    const web3FormsKey = getConfiguredWeb3FormsKey();
    if (web3FormsKey) {
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: web3FormsKey,
            subject,
            from_name: 'Yes Bike Service',
            Booking_ID: record.id,
            Customer_Name: record.customerName,
            Customer_Phone: record.phone,
            Customer_Location: record.location,
            Vehicle_Model: record.vehicle,
            Service_Name: record.service,
            Booking_Date: record.date,
            Service_Time: record.time,
            message: text,
          }),
          signal: AbortSignal.timeout(10000),
        });
        const data: any = await res.json().catch(() => null);
        if (res.ok && data?.success) {
          updateBookingEmailStatus(record.id, 'sent', {
            emailProvider: 'web3forms',
            emailSentAt: new Date().toISOString(),
          });
          console.log(`[BACKGROUND EMAIL] Sent booking ${record.id} via Web3Forms to ${ADMIN_BOOKING_EMAIL}`);
          return { sent: true, provider: 'web3forms' };
        }
        lastError = `Web3Forms HTTP ${res.status}: ${String(data?.message || '').slice(0, 160)}`;
      } catch (err: any) {
        lastError = `Web3Forms error: ${String(err?.message || 'Network timeout').slice(0, 160)}`;
      }
    }

    if (isBookingEmailAlreadySent(record.id)) {
      return { sent: true, provider: 'client' };
    }

    // 4. FormSubmit AJAX fallback (only when server isn't relying on client browser relay)
    if (!clientEmailDispatched) {
      try {
        const safeOrigin = /^https:\/\//i.test(siteOrigin) ? siteOrigin : 'https://yesbikeservice.in';
        const formSubmitTarget = stripQuotes(process.env.FORMSUBMIT_TOKEN || 'aec7b4f27db93e41fabe16efbecddbb7');
        const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(formSubmitTarget)}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Origin: safeOrigin,
            Referer: `${safeOrigin}/`,
            'User-Agent': 'Mozilla/5.0 (compatible; YesBikeService/1.0; +https://yesbikeservice.in)',
          },
          body: JSON.stringify({
            _subject: subject,
            _template: 'box',
            _captcha: 'false',
            Admin_Notification: adminAlert,
            Booking_ID: record.id,
            Customer_Name: record.customerName,
            Customer_Phone: record.phone,
            Customer_Location: record.location,
            Vehicle_Model: record.vehicle,
            Service_Name: record.service,
            Booking_Date: record.date,
            Service_Time: record.time,
            Mechanic_Status: 'Assignment in Progress',
            Automatic_Dispatch: 'SUCCESSFUL',
            Message: record.message,
          }),
          signal: AbortSignal.timeout(5000),
        });

        const rawText = await res.text().catch(() => '');
        let parsed: any = null;
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = null;
        }

        if (res.ok && (parsed?.success === true || parsed?.success === 'true')) {
          serverFormSubmitBlocked = false;
          updateBookingEmailStatus(record.id, 'sent', {
            emailProvider: 'formsubmit',
            emailSentAt: new Date().toISOString(),
          });
          console.log(`[BACKGROUND EMAIL] Sent booking ${record.id} via FormSubmit to ${ADMIN_BOOKING_EMAIL}`);
          return { sent: true, provider: 'formsubmit' };
        }

        if (res.status === 403 || res.status >= 500 || rawText.includes('Just a moment') || rawText.includes('Activate Form')) {
          serverFormSubmitBlocked = true;
        }
        lastError = `FormSubmit HTTP ${res.status}`;
      } catch (err: any) {
        serverFormSubmitBlocked = true;
        lastError = `FormSubmit unreachable: ${String(err?.message || 'timeout').slice(0, 120)}`;
      }
    }

    if (clientEmailDispatched) {
      updateBookingEmailStatus(record.id, 'dispatched_client');
      console.log(`[BACKGROUND EMAIL] Booking ${record.id} saved (${lastError}). Add GMAIL_APP_PASSWORD secret for direct Gmail inbox delivery.`);
      return { sent: false, error: lastError };
    }

    updateBookingEmailStatus(record.id, 'unverified', { emailError: lastError });
    console.log(`[BACKGROUND EMAIL] Booking ${record.id} saved but email unverified (${lastError}). Add GMAIL_APP_PASSWORD secret for direct Gmail delivery.`);
    return { sent: false, error: lastError };
  };

  // Automatic Message & Background Email Booking Dispatch Endpoint
  app.post('/api/send-booking', async (req, res) => {
    try {
      const bookingId = cleanField(req.body?.bookingId, 40) || `ID-${Math.floor(10000 + Math.random() * 90000)}`;
      const fullName = cleanField(req.body?.fullName, 120);
      const phone = cleanField(req.body?.phone, 32);
      const location = cleanField(req.body?.location, 200) || 'Bengaluru';
      const vehicle = cleanField(req.body?.vehicle, 140) || 'Two-Wheeler';
      const service = cleanField(req.body?.service, 200) || 'Basic General Service - ₹699';
      const date = cleanField(req.body?.date, 40);
      const time = cleanField(req.body?.time, 40);
      const message = cleanField(req.body?.message, 2500);

      if (!fullName || !phone) {
        return res.status(400).json({ error: 'Customer name and phone number are required' });
      }

      const activeProvider = getActiveServerProvider();
      const authenticatedProvider = activeProvider !== null;
      const clientEmailDispatched = req.body?.clientEmailDispatched === true;
      const shouldDispatchFromServer = authenticatedProvider || !clientEmailDispatched;

      const record = {
        id: bookingId,
        customerName: fullName,
        phone,
        location,
        vehicle,
        service,
        date,
        time,
        message,
        status: 'pending',
        emailStatus: (shouldDispatchFromServer ? 'queued' : 'dispatched_client') as EmailDeliveryStatus,
        createdAt: new Date().toISOString(),
      };

      console.log(`[AUTOMATIC MESSAGE DISPATCH] Received booking ${bookingId} for ${fullName} (${phone})`);

      const siteOrigin = cleanField(req.headers.origin, 200) || cleanField(process.env.APP_URL, 200) || 'https://yesbikeservice.in';

      // Trigger server background email immediately at ms 0 (in parallel with saving to disk) for fastest Gmail delivery
      let isNewServerBooking = true;
      if (shouldDispatchFromServer && !dispatchedEmailIds.has(bookingId)) {
        dispatchedEmailIds.add(bookingId);
        if (dispatchedEmailIds.size > 500) {
          const oldest = dispatchedEmailIds.values().next().value;
          if (oldest) dispatchedEmailIds.delete(oldest);
        }
        void dispatchEmailInBackground(record, siteOrigin, clientEmailDispatched);
      }

      // Save booking permanently to server store (instant RAM update + async disk flush)
      try {
        const list = readBookingsStore();
        const existingIdx = list.findIndex((b: any) => b.id === bookingId);
        let updated: any[];
        if (existingIdx >= 0) {
          isNewServerBooking = false;
          const prev = list[existingIdx];
          updated = list.slice();
          updated[existingIdx] = {
            ...prev,
            ...record,
            // Preserve already-verified sent status if PATCH arrived first
            ...(prev.emailStatus === 'sent' ? { emailStatus: 'sent', emailProvider: prev.emailProvider, emailSentAt: prev.emailSentAt } : {}),
          };
        } else {
          updated = [record, ...list];
        }
        writeBookingsStore(updated);
      } catch (fileErr) {
        console.warn('[Server Disk DB Notice] Failed to save booking:', fileErr);
      }

      // Immediately push real-time SSE alert to any open Admin Panel tabs (including background tabs)
      if (isNewServerBooking) {
        broadcastNewBooking(record);
      }

      return res.json({
        success: true,
        bookingId,
        status: 'AUTOMATIC_MESSAGE_SENT',
        emailQueued: true,
        authenticatedProvider,
        channel: activeProvider || (clientEmailDispatched ? 'client-formsubmit' : 'formsubmit'),
        fallbackToClient: !authenticatedProvider,
        serverFormSubmitBlocked,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error('Error in /api/send-booking:', err);
      return res.status(500).json({ error: err.message || 'Dispatch failed' });
    }
  });

  // Lightweight safe check so browser can fire FormSubmit immediately at 0ms when no direct server provider is configured
  app.get('/api/email-mode', (_req, res) => {
    const activeProvider = getActiveServerProvider();
    res.setHeader('Cache-Control', 'no-store');
    return res.json({
      directProvider: activeProvider !== null,
      channel: activeProvider || 'formsubmit',
      formSubmitEnabled: true,
    });
  });

  // On-demand resend endpoint for any saved booking (e.g. after updating GMAIL_APP_PASSWORD or RESEND_API_KEY)
  app.post('/api/bookings/:id/resend-email', async (req, res) => {
    try {
      const bookingId = cleanField(req.params?.id, 40);
      if (!bookingId) return res.status(400).json({ error: 'Booking ID is required' });
      const existing = readBookingsStore().find((b: any) => b.id === bookingId);
      if (!existing) return res.status(404).json({ error: 'Booking not found' });

      const siteOrigin = cleanField(req.headers.origin, 200) || cleanField(process.env.APP_URL, 200) || 'https://yesbikeservice.in';
      const result = await dispatchEmailInBackground(
        {
          id: existing.id,
          customerName: existing.customerName || 'Customer',
          phone: existing.phone || '',
          location: existing.location || 'Bengaluru',
          vehicle: existing.vehicle || 'Two-Wheeler',
          service: existing.service || 'Basic General Service - ₹699',
          date: existing.date || '',
          time: existing.time || '',
          message: existing.message || '',
        },
        siteOrigin,
        false
      );
      return res.json({ success: result.sent, bookingId, ...result });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Failed to resend booking email' });
    }
  });

  app.patch('/api/bookings/:id/email-status', (req, res) => {
    try {
      const bookingId = cleanField(req.params?.id, 40);
      const rawStatus = cleanField(req.body?.emailStatus, 24);
      const emailProvider = cleanField(req.body?.emailProvider, 40);
      const emailError = cleanField(req.body?.emailError, 200);
      if (!bookingId || (rawStatus !== 'sent' && rawStatus !== 'unverified' && rawStatus !== 'failed')) {
        return res.status(400).json({ error: 'Valid bookingId and emailStatus (sent|unverified|failed) required' });
      }
      updateBookingEmailStatus(bookingId, rawStatus, {
        ...(emailProvider ? { emailProvider } : {}),
        ...(rawStatus === 'sent' ? { emailSentAt: new Date().toISOString() } : {}),
        ...(rawStatus !== 'sent' && emailError ? { emailError } : {}),
      });
      return res.json({ success: true });
    } catch {
      return res.status(500).json({ error: 'Failed to update email status' });
    }
  });

  // Automatic background catch-up queue: delivers any pending/unverified booking emails (last 48h)
  // as soon as GMAIL_APP_PASSWORD / RESEND_API_KEY is added or FormSubmit recovers from outage.
  let isFlushingQueue = false;
  const flushPendingBookingEmails = async () => {
    if (isFlushingQueue) return;
    isFlushingQueue = true;
    try {
      const list: any[] = readBookingsStore();
      const now = Date.now();
      const maxAgeMs = 48 * 60 * 60 * 1000;
      const pending = list.filter((b) => {
        if (!b?.id || b.emailStatus === 'sent') return false;
        const created = Date.parse(b.createdAt || '');
        if (!Number.isFinite(created) || now - created > maxAgeMs) return false;
        const attempts = Number(b.emailRetryCount || 0);
        return attempts < 12;
      });
      if (pending.length === 0) return;

      const defaultOrigin = cleanField(process.env.APP_URL, 200) || 'https://yesbikeservice.in';
      const hasDirect = getActiveServerProvider() !== null;

      for (const b of pending) {
        // Without a direct SMTP/API key, only probe once per cycle so we don't hammer FormSubmit while it's down
        const result = await dispatchEmailInBackground(
          {
            id: b.id,
            customerName: b.customerName || 'Customer',
            phone: b.phone || '',
            location: b.location || 'Bengaluru',
            vehicle: b.vehicle || 'Two-Wheeler',
            service: b.service || 'Basic General Service - ₹699',
            date: b.date || '',
            time: b.time || '',
            message: b.message || '',
          },
          defaultOrigin,
          false
        );

        try {
          const latestList = readBookingsStore();
          const idx = latestList.findIndex((item) => item.id === b.id);
          if (idx >= 0 && latestList[idx].emailStatus !== 'sent') {
            const updated = latestList.slice();
            updated[idx] = {
              ...updated[idx],
              emailRetryCount: Number(updated[idx].emailRetryCount || 0) + 1,
            };
            writeBookingsStore(updated);
          }
        } catch {
          // Ignore non-fatal counter update error
        }

        if (!result.sent && !hasDirect) {
          break;
        }
      }
    } catch {
      // Non-fatal retry queue error
    } finally {
      isFlushingQueue = false;
    }
  };

  setTimeout(() => {
    void flushPendingBookingEmails();
  }, 4000).unref();
  setInterval(() => {
    void flushPendingBookingEmails();
  }, 5 * 60 * 1000).unref();

  app.post('/api/ai-book', async (req, res) => {
    try {
      const { userPrompt, vehiclePreference } = req.body;
      if (!userPrompt || typeof userPrompt !== 'string') {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({ error: 'GEMINI_API_KEY not configured' });
      }

      const prompt = `You are the AI Booking Assistant for "YES BIKE SERVICE", a premier doorstep two-wheeler service in Bengaluru, India.
Analyze the user's natural language booking request and extract all details into a clean structured JSON.

Available services:
- "Basic General Service - ₹699" (Standard 12-point doorstep service)
- "General Service with Engine Oil - ₹1,349" (General service with fresh 4T engine oil replacement)
- "Royal Enfield 350cc–500cc General Service with Engine Oil - ₹3,499" (For Classic 350, Hunter 350, Bullet 350, Meteor 350, Himalayan)
- "Royal Enfield 650cc General Service + Engine Oil - ₹3,999" (For Continental GT 650, Interceptor 650)
- "Jump Start Service - ₹449" (Battery jump start emergency assistance)
- "Puncture Repair - ₹599" (Tubeless / tube tyre puncture repair)
- "Inspection & Repair - ₹399" (Breakdown diagnosis, general vehicle checkup, minor fixes)

Common vehicle brands in India: Honda, Royal Enfield, Yamaha, TVS, Bajaj, Suzuki, KTM, Hero, Ather, Ola, Jawa, Yezdi.
Vehicle types: "Bike" or "Scooter".

User prompt: "${userPrompt}"
User selected vehicle type: "${vehiclePreference || ''}"

Return ONLY a JSON object with this exact shape:
{
  "vehicleType": "Bike" or "Scooter",
  "brand": string (e.g. "Honda"),
  "model": string (e.g. "Activa 6G"),
  "service": string (one of the 5 exact service strings above),
  "location": string (locality in Bengaluru, e.g. "Koramangala"),
  "date": string (YYYY-MM-DD or readable date like "Tomorrow"),
  "time": string (e.g. "10:00 AM", "04:30 PM", or "ASAP"),
  "customerName": string (if provided, else ""),
  "phone": string (10 digit phone number if provided, else ""),
  "friendlyReply": string (a short, enthusiastic confirmation message from YES BIKE SERVICE AI assistant)
}`;

      const aiClient = await getAiClient();
      const response = await aiClient.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const responseText = response.text || '{}';
      const parsed = JSON.parse(responseText);
      return res.json(parsed);
    } catch (err: any) {
      console.error('Gemini API error in /api/ai-book:', err);
      return res.status(500).json({ error: err.message || 'AI processing error' });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        host: '0.0.0.0',
        port: PORT,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexPath = path.join(distDir, 'index.html');
    const mimeByExt: Record<string, string> = {
      '.js': 'application/javascript; charset=utf-8',
      '.mjs': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.svg': 'image/svg+xml',
      '.json': 'application/json; charset=utf-8',
      '.xml': 'application/xml; charset=utf-8',
      '.txt': 'text/plain; charset=utf-8',
    };

    // Pre-cache dist/index.html (+ Brotli/Gzip buffers, ETag, and Link preload headers) in memory for instant TTFB
    let cachedIndex: {
      raw: Buffer;
      br: Buffer;
      gz: Buffer;
      etag: string;
      linkHeader: string;
    } | null = null;

    if (fs.existsSync(indexPath)) {
      const raw = fs.readFileSync(indexPath);
      const htmlStr = raw.toString('utf-8');
      const brPath = `${indexPath}.br`;
      const gzPath = `${indexPath}.gz`;
      const br = fs.existsSync(brPath)
        ? fs.readFileSync(brPath)
        : zlib.brotliCompressSync(raw, {
            params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 6 },
          });
      const gz = fs.existsSync(gzPath) ? fs.readFileSync(gzPath) : zlib.gzipSync(raw, { level: 9 });
      const etag = `W/"${crypto.createHash('sha1').update(raw).digest('hex').slice(0, 16)}"`;

      const preloadHints: string[] = [];
      for (const m of htmlStr.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="(\/assets\/[^"]+)"/g)) {
        preloadHints.push(`<${m[1]}>; rel=preload; as=style`);
      }
      for (const m of htmlStr.matchAll(/<script[^>]+type="module"[^>]+src="(\/assets\/[^"]+)"/g)) {
        preloadHints.push(`<${m[1]}>; rel=modulepreload; crossorigin`);
      }
      cachedIndex = { raw, br, gz, etag, linkHeader: preloadHints.slice(0, 4).join(', ') };
    }

    // Serve pre-compressed .br / .gz static assets directly with zero runtime compression CPU
    app.get(/\.(js|mjs|css|svg|json|xml|txt)$/i, (req, res, next) => {
      const acceptEncoding = String(req.headers['accept-encoding'] || '');
      const cleanRel = req.path.replace(/^\/+/, '');
      const target = path.resolve(distDir, cleanRel);
      if (!target.startsWith(`${distDir}${path.sep}`)) {
        return res.status(403).end();
      }
      const ext = path.extname(target).toLowerCase();
      const contentType = mimeByExt[ext];
      if (!contentType) return next();

      const useBr = acceptEncoding.includes('br') && fs.existsSync(`${target}.br`);
      const useGz = !useBr && acceptEncoding.includes('gzip') && fs.existsSync(`${target}.gz`);
      if (!useBr && !useGz) return next();

      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Encoding', useBr ? 'br' : 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      if (req.path.startsWith('/assets/')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      }
      return res.sendFile(useBr ? `${target}.br` : `${target}.gz`);
    });

    app.use(express.static(distDir, {
      maxAge: '1y',
      immutable: true,
      etag: true,
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache, must-revalidate');
        } else if (/\.(jpg|jpeg|png|webp|svg|txt|xml)$/i.test(filePath) && !filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
        }
      }
    }));
    app.get('/assets/*', (_req, res) => {
      res.status(404).end();
    });
    app.get('*', (req, res) => {
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      res.setHeader('Vary', 'Accept-Encoding');
      if (!cachedIndex) {
        return res.sendFile(indexPath);
      }
      res.setHeader('ETag', cachedIndex.etag);
      if (cachedIndex.linkHeader) {
        res.setHeader('Link', cachedIndex.linkHeader);
      }
      if (req.headers['if-none-match'] === cachedIndex.etag) {
        return res.status(304).end();
      }
      const acceptEncoding = String(req.headers['accept-encoding'] || '');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      if (acceptEncoding.includes('br')) {
        res.setHeader('Content-Encoding', 'br');
        return res.end(cachedIndex.br);
      }
      if (acceptEncoding.includes('gzip')) {
        res.setHeader('Content-Encoding', 'gzip');
        return res.end(cachedIndex.gz);
      }
      return res.end(cachedIndex.raw);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YES BIKE SERVICE server running on port ${PORT}`);
  });

  const altPort = process.env.PORT ? Number(process.env.PORT) : null;
  if (altPort && altPort !== PORT) {
    try {
      app.listen(altPort, '0.0.0.0', () => {
        console.log(`YES BIKE SERVICE server also listening on port ${altPort}`);
      });
    } catch (e) {
      console.warn('Could not bind to alt port:', e);
    }
  }
}

startServer();
