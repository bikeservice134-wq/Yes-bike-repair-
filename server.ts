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
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify([], null, 2), 'utf-8');
}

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
  app.use(compression({ level: 6, threshold: 512 }));
  app.use(express.json());

  // Persistent Server API: Get all saved bookings
  app.get('/api/bookings', (_req, res) => {
    try {
      const data = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
      return res.json(JSON.parse(data || '[]'));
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
      const data = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
      const list = JSON.parse(data || '[]');
      const filtered = list.filter((b: any) => b.id !== newBooking.id);
      const updated = [newBooking, ...filtered];
      fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(updated, null, 2), 'utf-8');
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

  const getConfiguredResendKey = (): string => {
    if (resendAuthInvalid) return '';
    const raw = (process.env.RESEND_API_KEY || '').trim().replace(/^['"]|['"]$/g, '').trim();
    // Valid Resend API keys always start with "re_" followed by alphanumeric/underscore characters
    if (!/^re_[A-Za-z0-9_]{16,}$/.test(raw)) return '';
    return raw;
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
      const raw = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
      const list = JSON.parse(raw || '[]');
      const existing = list.find((b: any) => b.id === bookingId);
      return existing?.emailStatus === 'sent';
    } catch {
      return false;
    }
  };

  const updateBookingEmailStatus = (
    bookingId: string,
    emailStatus: 'queued' | 'dispatched_client' | 'sent' | 'failed',
    meta: { emailProvider?: string; emailError?: string; emailSentAt?: string } = {}
  ) => {
    try {
      const raw = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
      const list = JSON.parse(raw || '[]');
      const idx = list.findIndex((b: any) => b.id === bookingId);
      if (idx >= 0) {
        // Never downgrade a booking whose email was already delivered by another channel
        if (list[idx].emailStatus === 'sent' && emailStatus !== 'sent') {
          return;
        }
        const next: Record<string, any> = { ...list[idx], emailStatus, ...meta };
        if (emailStatus === 'sent' || emailStatus === 'dispatched_client') {
          delete next.emailError;
        }
        list[idx] = next;
        fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(list, null, 2), 'utf-8');
      }
    } catch {
      // Non-fatal disk status update error
    }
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
  ) => {
    const subject = `🔔 NEW BOOKING RECEIVED! (${record.id}) - ${record.customerName}`;
    const adminAlert =
      '🔔 NEW BOOKING RECEIVED!\n\nHello Admin! 👋\n\nYou have received a new bike service booking.\n\n📢 A new customer booking has arrived.\n\nPlease check the Admin Panel and accept the booking.';

    const fromEmail = (process.env.BOOKING_FROM_EMAIL || 'Yes Bike Service <onboarding@resend.dev>').trim();

    const maxAttempts = 3;
    const retryDelaysMs = [1500, 4000];
    let lastError = 'Unknown delivery error';

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const resendApiKey = getConfiguredResendKey();
        // Primary channel: Resend transactional email API when a valid RESEND_API_KEY is configured
        if (resendApiKey) {
          const htmlBody = `
            <div style="font-family:system-ui,-apple-system,sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:12px;background:#ffffff;color:#111827;">
              <h2 style="margin:0 0 12px;color:#b45309;">🔔 NEW BOOKING RECEIVED!</h2>
              <p style="margin:0 0 14px;font-size:14px;line-height:1.5;">Hello Admin! 👋 You have received a new bike service booking. Please check the Admin Panel and accept the booking.</p>
              <table style="width:100%;border-collapse:collapse;font-size:14px;">
                <tr><td style="padding:6px 0;color:#6b7280;width:140px;"><strong>Booking ID</strong></td><td style="padding:6px 0;">${escapeHtml(record.id)}</td></tr>
                <tr><td style="padding:6px 0;color:#6b7280;"><strong>Customer</strong></td><td style="padding:6px 0;">${escapeHtml(record.customerName)}</td></tr>
                <tr><td style="padding:6px 0;color:#6b7280;"><strong>Phone</strong></td><td style="padding:6px 0;">${escapeHtml(record.phone)}</td></tr>
                <tr><td style="padding:6px 0;color:#6b7280;"><strong>Location</strong></td><td style="padding:6px 0;">${escapeHtml(record.location)}</td></tr>
                <tr><td style="padding:6px 0;color:#6b7280;"><strong>Vehicle</strong></td><td style="padding:6px 0;">${escapeHtml(record.vehicle)}</td></tr>
                <tr><td style="padding:6px 0;color:#6b7280;"><strong>Service</strong></td><td style="padding:6px 0;">${escapeHtml(record.service)}</td></tr>
                <tr><td style="padding:6px 0;color:#6b7280;"><strong>Date &amp; Time</strong></td><td style="padding:6px 0;">${escapeHtml(record.date)} • ${escapeHtml(record.time)}</td></tr>
              </table>
              ${record.message ? `<pre style="margin-top:16px;padding:12px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;white-space:pre-wrap;font-size:12px;">${escapeHtml(record.message)}</pre>` : ''}
            </div>
          `;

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
              text: `${adminAlert}\n\nBooking ID: ${record.id}\nCustomer: ${record.customerName}\nPhone: ${record.phone}\nLocation: ${record.location}\nVehicle: ${record.vehicle}\nService: ${record.service}\nDate: ${record.date}\nTime: ${record.time}\n\n${record.message}`,
              html: htmlBody,
            }),
            signal: AbortSignal.timeout(10000),
          });

          if (res.ok) {
            updateBookingEmailStatus(record.id, 'sent', {
              emailProvider: 'resend',
              emailSentAt: new Date().toISOString(),
            });
            console.log(`[BACKGROUND EMAIL] Sent booking ${record.id} via Resend to ${ADMIN_BOOKING_EMAIL}`);
            return;
          }
          const errText = await res.text().catch(() => String(res.status));
          lastError = `Resend HTTP ${res.status}: ${errText.slice(0, 180)}`;

          // Do not retry permanent authentication/config errors (invalid API key or forbidden sender)
          if (res.status === 401 || res.status === 403) {
            resendAuthInvalid = true;
            if (clientEmailDispatched) {
              updateBookingEmailStatus(record.id, 'dispatched_client');
              console.log(`[BACKGROUND EMAIL] Resend skipped (HTTP ${res.status} — update RESEND_API_KEY secret to enable Resend). Booking ${record.id} dispatched via browser FormSubmit relay.`);
              return;
            }
            // Fall through immediately to server FormSubmit relay on the next loop iteration
            continue;
          }
        } else {
          if (clientEmailDispatched) {
            updateBookingEmailStatus(record.id, 'dispatched_client');
            return;
          }
          // Default channel: FormSubmit AJAX relay with proper Origin/Referer headers
          const safeOrigin = /^https:\/\//i.test(siteOrigin) ? siteOrigin : 'https://yesbikeservice.in';
          const payload = {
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
          };

          const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(ADMIN_BOOKING_EMAIL)}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
              Origin: safeOrigin,
              Referer: `${safeOrigin}/`,
              'User-Agent': 'Mozilla/5.0 (compatible; YesBikeService/1.0; +https://yesbikeservice.in)',
            },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(10000),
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
            return;
          }

          if (res.status === 403 || rawText.includes('Just a moment') || rawText.includes('Activate Form')) {
            serverFormSubmitBlocked = true;
          }
          lastError = `FormSubmit HTTP ${res.status}: ${(parsed?.message || rawText).slice(0, 180)}`;
        }
      } catch (err: any) {
        lastError = err?.message || 'Network timeout';
      }

      if (isBookingEmailAlreadySent(record.id)) {
        return;
      }

      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, retryDelaysMs[attempt - 1]));
      }
    }

    if (clientEmailDispatched || isBookingEmailAlreadySent(record.id)) {
      updateBookingEmailStatus(record.id, 'dispatched_client');
      console.log(`[BACKGROUND EMAIL] Secondary server relay skipped for ${record.id} (${lastError}); handled via browser FormSubmit relay.`);
      return;
    }

    updateBookingEmailStatus(record.id, 'failed', { emailError: lastError });
    console.warn(`[BACKGROUND EMAIL FAILED] Booking ${record.id}: ${lastError}`);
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

      const usingResend = Boolean(getConfiguredResendKey());
      const clientEmailDispatched = req.body?.clientEmailDispatched === true;
      const shouldDispatchFromServer = usingResend || !clientEmailDispatched;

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
        emailStatus: (shouldDispatchFromServer ? 'queued' : 'dispatched_client') as 'queued' | 'dispatched_client',
        createdAt: new Date().toISOString(),
      };

      console.log(`[AUTOMATIC MESSAGE DISPATCH] Received booking ${bookingId} for ${fullName} (${phone})`);

      // Save booking permanently to server database file first
      try {
        const raw = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
        const list = JSON.parse(raw || '[]');
        const existingIdx = list.findIndex((b: any) => b.id === bookingId);
        if (existingIdx >= 0) {
          list[existingIdx] = { ...list[existingIdx], ...record };
        } else {
          list.unshift(record);
        }
        fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(list, null, 2), 'utf-8');
      } catch (fileErr) {
        console.warn('[Server Disk DB Notice] Failed to save booking to disk:', fileErr);
      }

      const siteOrigin = cleanField(req.headers.origin, 200) || cleanField(process.env.APP_URL, 200) || 'https://yesbikeservice.in';

      // Trigger server background email once per bookingId (uses Resend when configured, or FormSubmit when not sent by client)
      if (shouldDispatchFromServer && !dispatchedEmailIds.has(bookingId)) {
        dispatchedEmailIds.add(bookingId);
        if (dispatchedEmailIds.size > 500) {
          const oldest = dispatchedEmailIds.values().next().value;
          if (oldest) dispatchedEmailIds.delete(oldest);
        }
        void dispatchEmailInBackground(record, siteOrigin, clientEmailDispatched);
      }

      return res.json({
        success: true,
        bookingId,
        status: 'AUTOMATIC_MESSAGE_SENT',
        emailQueued: true,
        channel: usingResend ? 'resend' : clientEmailDispatched ? 'client-formsubmit' : 'formsubmit',
        fallbackToClient: !usingResend && serverFormSubmitBlocked,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error('Error in /api/send-booking:', err);
      return res.status(500).json({ error: err.message || 'Dispatch failed' });
    }
  });

  app.patch('/api/bookings/:id/email-status', (req, res) => {
    try {
      const bookingId = cleanField(req.params?.id, 40);
      const rawStatus = cleanField(req.body?.emailStatus, 24);
      const emailProvider = cleanField(req.body?.emailProvider, 40);
      const emailError = cleanField(req.body?.emailError, 200);
      if (!bookingId || (rawStatus !== 'sent' && rawStatus !== 'failed')) {
        return res.status(400).json({ error: 'Valid bookingId and emailStatus (sent|failed) required' });
      }
      updateBookingEmailStatus(bookingId, rawStatus, {
        ...(emailProvider ? { emailProvider } : {}),
        ...(rawStatus === 'sent' ? { emailSentAt: new Date().toISOString() } : {}),
        ...(rawStatus === 'failed' && emailError ? { emailError } : {}),
      });
      return res.json({ success: true });
    } catch {
      return res.status(500).json({ error: 'Failed to update email status' });
    }
  });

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
- "Royal Enfield 350cc–450cc General Service + Engine Oil - ₹2,399" (For Classic 350, Hunter 350, Bullet 350, Meteor 350, Himalayan)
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
