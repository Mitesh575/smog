import express, { type Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { z } from 'zod';
import {
  chatRequestSchema,
  chatResponseSchema,
  dailyPlanSchema,
  planRequestSchema,
} from '../src/lib/schema.js';
import {
  DEFAULT_GEMINI_MODEL,
  MAX_PAYLOAD_SIZE,
  RATE_LIMIT_MAX,
  RATE_LIMIT_WINDOW_MIN,
} from '../src/lib/config.js';
import { CHAT_FALLBACKS, FALLBACK_PLANS } from './fallbacks.js';
import {
  buildChatSystemPrompt,
  buildPlanSystemPrompt,
  sanitizeUserField,
} from './prompts.js';

export { FALLBACK_PLANS };

dotenv.config();

const PORT = parseInt(process.env.PORT || '3001', 10);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

function getGeminiConfig(): { apiKey: string; modelName: string } {
  return {
    apiKey: process.env.GEMINI_API_KEY || '',
    modelName: process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
  };
}

/**
 * Call Gemini with JSON parsing + Zod validation. Retries once on malformed output.
 */
async function callGemini<T>(
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodType<T>,
  retries: number = 1,
): Promise<T> {
  const { apiKey, modelName } = getGeminiConfig();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const ai = new GoogleGenerativeAI(apiKey);
  const model = ai.getGenerativeModel({
    model: modelName,
    generationConfig: {
      temperature: 0.6,
      topP: 0.9,
      maxOutputTokens: 4096,
      responseMimeType: 'application/json',
    },
  });

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        systemInstruction: { role: 'system', parts: [{ text: systemPrompt }] },
      });

      const rawText = result.response.text().trim();
      const cleaned = rawText
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
      const parsed: unknown = JSON.parse(cleaned);
      return schema.parse(parsed);
    } catch (err) {
      if (attempt < retries) {
        console.warn(
          `Gemini attempt ${attempt + 1} failed, retrying:`,
          err instanceof Error ? err.message : err,
        );
        continue;
      }
      throw err;
    }
  }

  throw new Error('Gemini failed after retries');
}

export interface ServerOptions {
  rateLimitMax?: number;
  rateLimitWindowMs?: number;
}

/**
 * Create a configured Express application instance (also used directly in server tests).
 *
 * @param options - Optional rate limit overrides for testing
 * @returns Configured Express app
 */
export function createApp(options: ServerOptions = {}): Express {
  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = new Set(
    [
      CLIENT_ORIGIN,
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
      process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : '',
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : '',
    ].filter(Boolean),
  );

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          connectSrc: [
            "'self'",
            'https://air-quality-api.open-meteo.com',
            'https://geocoding-api.open-meteo.com',
          ],
          frameSrc: ["'self'", 'https://www.openstreetmap.org'],
        },
      },
    }),
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true);
        } else {
          callback(new Error('CORS origin not allowed'));
        }
      },
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type'],
    }),
  );

  app.use(express.json({ limit: MAX_PAYLOAD_SIZE }));

  const limiter = rateLimit({
    windowMs: options.rateLimitWindowMs ?? RATE_LIMIT_WINDOW_MIN * 60 * 1000,
    max: options.rateLimitMax ?? RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again later.' },
  });

  app.use('/api/', limiter);

  app.post('/api/plan', async (req, res) => {
    const parseResult = planRequestSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        error: 'Invalid request',
        details: parseResult.error.issues.map((i) => i.message),
      });
      return;
    }

    const data = parseResult.data;
    const safeCity = sanitizeUserField(data.city);
    const hasVulnerableMembers = data.children > 0 || data.elderly > 0;
    const summaryText = data.computedSummary
      ? `Code-computed impact figures (explain in plain language, do NOT change or invent numbers): Daily budget=${Math.round(data.computedSummary.budgetTotal)} µg·h/m³, Without plan=${Math.round(data.computedSummary.withoutExposure)} µg·h/m³, With plan=${Math.round(data.computedSummary.withExposure)} µg·h/m³, Saved=${Math.round(data.computedSummary.exposureSaved)} µg·h/m³, CO2 saved=${Math.round(data.computedSummary.co2Saved)} g.`
      : '';

    const forecastText = data.forecastWindow
      ? `Today's 24h hourly forecast windows: Cleanest outdoor window=${sanitizeUserField(data.forecastWindow.bestWindow)}; Peak smog window=${sanitizeUserField(data.forecastWindow.peakWindow)}.`
      : '';

    const userPrompt = `Create a practical daily smog-reduction plan.
${summaryText}
${forecastText}

<<<USER_DATA>>>
City: ${safeCity}
Current US AQI: ${data.aqi}
Current PM2.5: ${data.pm25} µg/m³
Household: ${data.adults} adults, ${data.children} children, ${data.elderly} elderly
Commute: ${data.commuteMode}, ${data.commuteDistanceKm} km one-way
Air purifier: ${data.hasPurifier ? 'Yes' : 'No'}
Cooking fuel: ${data.cookingFuel}
<<<END_USER_DATA>>>`;

    try {
      const plan = await callGemini(
        buildPlanSystemPrompt(data.language, hasVulnerableMembers),
        userPrompt,
        dailyPlanSchema,
        1,
      );
      if (!hasVulnerableMembers) {
        plan.kidElderlyPrecautions = [];
      }
      res.json(plan);
    } catch (err) {
      console.error(
        'Gemini plan generation failed, returning fallback:',
        err instanceof Error ? err.message : err,
      );
      const fallback = FALLBACK_PLANS[data.language];
      res.json(hasVulnerableMembers ? fallback : { ...fallback, kidElderlyPrecautions: [] });
    }
  });

  app.post('/api/chat', async (req, res) => {
    const parseResult = chatRequestSchema.safeParse(req.body);
    if (!parseResult.success) {
      res.status(400).json({
        error: 'Invalid request',
        details: parseResult.error.issues.map((i) => i.message),
      });
      return;
    }

    const data = parseResult.data;
    const userPrompt = `Current AQI context: US AQI ${data.aqi}, PM2.5 ${data.pm25} µg/m³, City: ${sanitizeUserField(data.city)}
Household context: ${sanitizeUserField(data.householdSummary)}

<<<USER_DATA>>>
${sanitizeUserField(data.message)}
<<<END_USER_DATA>>>`;

    try {
      const response = await callGemini(
        buildChatSystemPrompt(data.language),
        userPrompt,
        chatResponseSchema,
        1,
      );
      res.json(response);
    } catch (err) {
      console.error('Gemini chat failed:', err instanceof Error ? err.message : err);
      res.json(CHAT_FALLBACKS[data.language]);
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  return app;
}

export const app = createApp();

if (process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  app.listen(PORT, () => {
    console.warn(`Smog Budget server listening on port ${PORT}`);
  });
}
