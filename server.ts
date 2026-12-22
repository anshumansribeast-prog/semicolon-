/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { buildPipelineSystemPrompt, buildBeastSystemPrompt, buildFallbackReply } from './src/utils/aiPipelines.ts';
import { retrieveSemicolonKnowledge, SEMICOLON_KNOWLEDGE } from './src/utils/semicolonKnowledge.ts';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

// Initialize Gemini AI per @google/genai SDK guidelines
const aiApiKey = process.env.GEMINI_API_KEY || '';
const gemini = aiApiKey
  ? new GoogleGenAI({
      apiKey: aiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    })
  : null;

const GEMINI_TEXT_MODEL = 'gemini-helium';

// In-Memory Enterprise Store for cosmos.punah.pro & semicolon.punah.pro
const store = {
  system: {
    uptime: 99.98,
    activeNodes: 12,
    totalRequests24h: 4892150,
    avgLatencyMs: 24.5,
    errorRate: 0.02,
    regions: [
      { name: 'us-east-1 (N. Virginia)', status: 'healthy', latency: '14ms', load: '42%' },
      { name: 'eu-central-1 (Frankfurt)', status: 'healthy', latency: '28ms', load: '68%' },
      { name: 'ap-south-1 (Mumbai)', status: 'healthy', latency: '35ms', load: '51%' },
      { name: 'us-west-2 (Oregon)', status: 'healthy', latency: '21ms', load: '44%' }
    ]
  },
  services: [
    { id: 'cosmos-site', name: 'Cosmos Observatory + 3D Explorer', domain: 'cosmos.punah.pro', status: 'Operational', qps: '14,250 req/s', version: 'v4.0.0' },
    { id: 'cosmos-beast', name: 'Beast Astronomy Intelligence', domain: 'cosmos.punah.pro', status: 'Operational', qps: '4,890 req/s', version: 'v3.2.0' },
    { id: 'semicolon-site', name: 'Semicolon Coding School', domain: 'semicolon.punah.pro', status: 'Operational', qps: '9,840 req/s', version: 'v4.0.0' },
    { id: 'semicolon-axiom', name: 'Axiom (Claude-Style Semicolon AI)', domain: 'semicolon.punah.pro', status: 'Operational', qps: '7,410 runs/s', version: 'v4.0.0' }
  ],
  logs: [
    { id: 'log-101', timestamp: new Date(Date.now() - 120000).toISOString(), domain: 'cosmos.punah.pro', method: 'GET', path: '/cosmos/explore-3d.html', status: 200, latency: '11ms', ip: '192.168.1.45', region: 'us-east-1' },
    { id: 'log-102', timestamp: new Date(Date.now() - 95000).toISOString(), domain: 'semicolon.punah.pro', method: 'POST', path: '/api/axiom', status: 200, latency: '118ms', ip: '10.0.4.12', region: 'eu-central-1' },
    { id: 'log-103', timestamp: new Date(Date.now() - 60000).toISOString(), domain: 'cosmos.punah.pro', method: 'POST', path: '/api/beast', status: 200, latency: '84ms', ip: '172.16.8.99', region: 'ap-south-1' }
  ],
  knowledgeAccount: {
    visitor: 'Explorer',
    cosmos: { beast: 120, explored3d: 9, observatory: 12 },
    semicolon: { axiom: SEMICOLON_KNOWLEDGE.length * 10, helper: 15 }
  },
  beastLearned: 120,
  visits: [] as any[],
  clientErrors: [] as any[]
};

function recordLog(domain: string, method: string, reqPath: string, status: number, latencyMs: number) {
  store.logs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    timestamp: new Date().toISOString(),
    domain,
    method,
    path: reqPath,
    status,
    latency: `${latencyMs}ms`,
    ip: '127.0.0.1',
    region: 'us-east-1'
  });
  if (store.logs.length > 50) store.logs.length = 50;
}

// ---- Unified Site Static Mounts ----
const cosmosDir = path.resolve(__dirname, 'sites', 'cosmos');
const semicolonDir = path.resolve(__dirname, 'sites', 'semicolon');
const patchesDir = path.resolve(__dirname, 'public', 'patches');

app.get('/cosmos', (_req, res) => res.redirect(301, '/cosmos/'));
app.get('/semicolon', (_req, res) => res.redirect(301, '/semicolon/'));

if (fs.existsSync(cosmosDir)) {
  app.use('/cosmos', express.static(cosmosDir));
}
if (fs.existsSync(semicolonDir)) {
  app.use('/semicolon', express.static(semicolonDir));
}
if (fs.existsSync(patchesDir)) {
  app.use('/patches', express.static(patchesDir));
}

// ---- Company Backend APIs ----
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '5.0.0-enterprise',
    environment: process.env.NODE_ENV || 'development',
    aiConnected: Boolean(gemini),
    system: store.system
  });
});

app.get('/api/services', (_req, res) => {
  res.json({ services: store.services });
});

app.get('/api/logs', (req, res) => {
  const { domain, status } = req.query;
  let filtered = store.logs;
  if (domain && domain !== 'all') {
    filtered = filtered.filter((l) => l.domain === domain);
  }
  if (status && status !== 'all') {
    filtered = filtered.filter((l) => String(l.status) === String(status));
  }
  res.json({ logs: filtered });
});

app.get('/api/database/records', (_req, res) => {
  res.json({
    tables: {
      knowledgeAccount: store.knowledgeAccount,
      visits: store.visits.slice(0, 20),
      clientErrors: store.clientErrors.slice(0, 20)
    }
  });
});

// Semicolon Knowledge Index Endpoint (directly exposes Semicolon knowledge to Axiom AI)
app.get('/api/semicolon/knowledge', (_req, res) => {
  res.json({
    assistant: 'Axiom',
    entries: SEMICOLON_KNOWLEDGE
  });
});

// Shared handler for Axiom (/api/axiom + compatibility alias /api/ada)
async function handleAxiomRequest(req: express.Request, res: express.Response) {
  const start = Date.now();
  const { message, history = [], mode = 'axiom-core', contextTopic = '' } = req.body || {};
  const cleanMsg = String(message || '').trim();
  if (!cleanMsg) {
    return res.status(400).json({ error: 'Message is required', reply: 'Please enter a message.' });
  }

  const matchedKnowledge = retrieveSemicolonKnowledge(cleanMsg, String(contextTopic || ''), 3);
  const fallback = buildFallbackReply(mode, cleanMsg, String(contextTopic || ''));
  let reply = '';
  let source = 'semicolon-knowledge';

  if (gemini) {
    try {
      const systemInstruction = buildPipelineSystemPrompt(mode, matchedKnowledge);
      const historyBlock = Array.isArray(history)
        ? history
            .slice(-10)
            .map((h: any) => `${h.role === 'user' ? 'User' : 'Axiom'}: ${h.content || ''}`)
            .join('\n')
        : '';

      const topicPrefix = contextTopic ? `[Attached Semicolon Knowledge Context: ${contextTopic}]\n` : '';
      const prompt = historyBlock
        ? `${historyBlock}\nUser: ${topicPrefix}${cleanMsg}\nAxiom:`
        : `${topicPrefix}${cleanMsg}`;

      const interaction = await gemini.interactions.create({
        model: GEMINI_TEXT_MODEL,
        input: prompt,
        system_instruction: systemInstruction,
        store: false
      });
      reply = (interaction.output_text || '').trim();
      if (!reply) reply = fallback.reply;
      else source = 'api';
    } catch (err: any) {
      console.error('[api/axiom] Gemini fallback triggered:', err?.message || err);
      reply = fallback.reply;
    }
  } else {
    reply = fallback.reply;
  }

  const latency = Date.now() - start;
  recordLog('semicolon.punah.pro', 'POST', '/api/axiom', 200, latency);
  res.json({
    ok: true,
    assistant: 'Axiom',
    reply,
    source,
    mode,
    reasoningSummary: fallback.reasoningSummary,
    knowledgeTopics: matchedKnowledge.map((k) => ({
      id: k.id,
      title: k.title,
      category: k.category,
      lessonRef: k.lessonRef
    }))
  });
}

function getAxiomStatus(_req: express.Request, res: express.Response) {
  res.json({
    ok: true,
    assistant: 'Axiom',
    api: Boolean(gemini),
    model: gemini ? GEMINI_TEXT_MODEL : 'semicolon-knowledge-engine',
    pipelines: ['axiom-core', 'beast-cosmos', 'axiom-debug', 'fullstack-pipeline'],
    knowledgeCount: SEMICOLON_KNOWLEDGE.length
  });
}

app.get('/api/axiom', getAxiomStatus);
app.post('/api/axiom', handleAxiomRequest);
app.get('/api/ada', getAxiomStatus);
app.post('/api/ada', handleAxiomRequest);

// Cosmos Beast Endpoints
app.get('/api/beast/learned', (_req, res) => {
  res.json({
    count: store.beastLearned,
    summary: `Beast tracks ${store.beastLearned} verified NASA, astrophysics, and space mission facts today.`
  });
});

const CARINA_SVG_URI =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#071324"/>
          <stop offset="55%" stop-color="#1b3048"/>
          <stop offset="100%" stop-color="#3b2016"/>
        </linearGradient>
        <radialGradient id="neb" cx="62%" cy="32%" r="55%">
          <stop offset="0%" stop-color="#f7b267" stop-opacity="0.72"/>
          <stop offset="45%" stop-color="#c96442" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#0b1323" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="360" fill="url(#sky)"/>
      <rect width="800" height="360" fill="url(#neb)"/>
      <path d="M0 245 Q130 165 245 215 T490 185 T720 140 L800 160 L800 360 L0 360 Z" fill="#6d3a24" opacity="0.88"/>
      <path d="M0 280 Q180 215 350 250 T640 205 L800 225 L800 360 L0 360 Z" fill="#2c1710" opacity="0.95"/>
      <circle cx="150" cy="70" r="2.2" fill="#fff7d6"/><circle cx="310" cy="52" r="3" fill="#ffd9a0"/>
      <circle cx="520" cy="84" r="2.5" fill="#ffffff"/><circle cx="670" cy="48" r="2" fill="#bfe0ff"/>
      <circle cx="420" cy="115" r="1.8" fill="#ffe2b8"/><circle cx="615" cy="112" r="2.2" fill="#ffffff"/>
      <text x="24" y="334" fill="#f7dec0" font-family="system-ui,sans-serif" font-size="14" font-weight="600">JWST NIRCam · Carina Nebula Cosmic Cliffs (NGC 3324)</text>
    </svg>`
  );

let cachedApod: { date: string; title: string; summary: string; url: string } | null = null;

app.get('/api/beast/apod', async (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  if (cachedApod && cachedApod.date === today) {
    return res.json({ ...cachedApod, explanation: cachedApod.summary, data: cachedApod });
  }
  let apodData = {
    title: 'Carina Nebula — Cosmic Cliffs (JWST NIRCam)',
    date: today,
    summary:
      'Captured in infrared light by JWST, young massive stars carve towering 7-light-year valleys of interstellar gas and dust across NGC 3324.',
    url: CARINA_SVG_URI
  };
  try {
    const resp = await fetch('https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY', {
      signal: AbortSignal.timeout(2500)
    });
    if (resp.ok) {
      const json: any = await resp.json();
      if (json && json.media_type === 'image' && typeof json.url === 'string') {
        apodData = {
          title: json.title || apodData.title,
          date: json.date || today,
          summary: json.explanation ? String(json.explanation).slice(0, 280) + '…' : apodData.summary,
          url: json.url
        };
      }
    }
  } catch {
    // Keep CARINA_SVG_URI fallback when offline or rate-limited
  }
  cachedApod = apodData;
  res.json({ ...apodData, explanation: apodData.summary, data: apodData });
});

app.post('/api/beast', async (req, res) => {
  const start = Date.now();
  const { message, history = [], visitor = null, page = 'beast.html' } = req.body || {};
  const cleanMsg = String(message || '').trim();
  if (!cleanMsg) {
    return res.status(400).json({ error: { code: 'empty_message', message: 'Empty message.' } });
  }

  let reply = '';
  let source = 'cosmos-data';

  if (gemini) {
    try {
      const historyBlock = Array.isArray(history)
        ? history
            .slice(-8)
            .map((h: any) => `${h.role === 'user' ? 'Explorer' : 'Beast'}: ${h.content || ''}`)
            .join('\n')
        : '';
      const prompt = historyBlock ? `${historyBlock}\nExplorer: ${cleanMsg}\nBeast:` : cleanMsg;

      const interaction = await gemini.interactions.create({
        model: GEMINI_TEXT_MODEL,
        input: prompt,
        system_instruction: buildBeastSystemPrompt(String(page), visitor),
        store: false
      });
      reply = (interaction.output_text || '').trim();
      if (reply) {
        source = 'api';
        store.beastLearned += 1;
      } else {
        reply = buildFallbackReply('beast-cosmos', cleanMsg).reply;
      }
    } catch (err: any) {
      console.error('[api/beast] Gemini fallback triggered:', err?.message || err);
      reply = buildFallbackReply('beast-cosmos', cleanMsg).reply;
    }
  } else {
    reply = buildFallbackReply('beast-cosmos', cleanMsg).reply;
  }

  const latency = Date.now() - start;
  recordLog('cosmos.punah.pro', 'POST', '/api/beast', 200, latency);
  res.json({ reply, source, assistant: 'Beast' });
});

// Knowledge Account & Telemetry Endpoints
app.get('/api/knowledge-account', (_req, res) => {
  res.json({ data: store.knowledgeAccount });
});

app.post('/api/knowledge-account', (req, res) => {
  const { visitor } = req.body || {};
  if (visitor) {
    store.knowledgeAccount.visitor = String(visitor).slice(0, 48);
  }
  res.json({ data: store.knowledgeAccount });
});

app.post('/api/stats/visit', (req, res) => {
  store.visits.unshift({ page: req.body?.page || '/', at: new Date().toISOString() });
  if (store.visits.length > 50) store.visits.length = 50;
  res.json({ ok: true });
});

app.post('/api/stats/error', (req, res) => {
  store.clientErrors.unshift({ ...req.body, at: new Date().toISOString() });
  if (store.clientErrors.length > 50) store.clientErrors.length = 50;
  res.json({ ok: true });
});

// Setup Vite middleware in development or serve static in production
if (process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa'
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.resolve(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Punah Enterprise Backend serving Cosmos (Beast + Observatory), Semicolon (Axiom) & APIs on http://localhost:${PORT}`);
});
