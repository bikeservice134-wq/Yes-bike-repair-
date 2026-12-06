import express from 'express';
import compression from 'compression';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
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
    if (/\.(webp|jpg|jpeg|png|svg|ico|woff2)$/i.test(req.path)) {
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

  let cachedAi: GoogleGenAI | null = null;
  const getAiClient = () => {
    if (!cachedAi) {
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

  // Automatic Message & Booking Dispatch Endpoint
  app.post('/api/send-booking', async (req, res) => {
    try {
      const {
        bookingId,
        fullName,
        phone,
        location,
        vehicle,
        service,
        date,
        time,
        message,
      } = req.body;

      console.log(`[AUTOMATIC MESSAGE DISPATCH] Received booking ${bookingId} for ${fullName} (${phone})`);

      // Save booking permanently to server database file first
      try {
        const raw = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
        const list = JSON.parse(raw || '[]');
        const existingIdx = list.findIndex((b: any) => b.id === bookingId);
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
          createdAt: new Date().toISOString(),
        };
        if (existingIdx >= 0) {
          list[existingIdx] = { ...list[existingIdx], ...record };
        } else {
          list.unshift(record);
        }
        fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(list, null, 2), 'utf-8');
      } catch (fileErr) {
        console.warn('[Server Disk DB Notice] Failed to save booking to disk:', fileErr);
      }

      // Automatically dispatch email notification in background without blocking customer response
      const payload = {
        _subject: `🔔 NEW BOOKING RECEIVED! (${bookingId}) - ${fullName}`,
        _template: 'box',
        _captcha: 'false',
        Admin_Notification:
          '🔔 NEW BOOKING RECEIVED!\n\nHello Admin! 👋\n\nYou have received a new bike service booking.\n\n📢 A new customer booking has arrived.\n\nPlease check the Admin Panel and accept the booking.',
        Booking_ID: bookingId,
        Customer_Name: fullName,
        Customer_Phone: phone,
        Customer_Location: location,
        Vehicle_Model: vehicle,
        Service_Name: service,
        Booking_Date: date,
        Service_Time: time,
        Mechanic_Status: 'Assignment in Progress',
        Automatic_Dispatch: 'SUCCESSFUL',
        Message: message,
      };

      fetch('https://formsubmit.co/ajax/bikeservice134@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(10000),
      }).catch((err) => {
        console.warn('[FormSubmit Backend Dispatch Notice]', err?.message);
      });

      return res.json({
        success: true,
        bookingId,
        status: 'AUTOMATIC_MESSAGE_SENT',
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      console.error('Error in /api/send-booking:', err);
      return res.status(500).json({ error: err.message || 'Dispatch failed' });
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

      const response = await getAiClient().models.generateContent({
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
    app.use(express.static('dist', {
      maxAge: '1y',
      immutable: true,
      etag: true,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
        } else if (/\.(jpg|jpeg|png|webp|svg|txt|xml)$/i.test(filePath) && !filePath.includes('/assets/')) {
          res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
        }
      }
    }));
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      res.sendFile('dist/index.html', { root: '.' });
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
