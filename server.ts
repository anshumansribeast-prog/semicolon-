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
import { buildPipelineSystemPrompt, buildFallbackReply } from './src/utils/aiPipelines.ts';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

// Initialize Gemini AI if key is present
const aiApiKey = process.env.GEMINI_API_KEY || '';
const gemini = aiApiKey ? new GoogleGenAI({ apiKey: aiApiKey }) : null;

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
    { id: 'cosmos-site', name: 'Cosmos Astronomy + 3D Explorer', domain: 'cosmos.punah.pro', status: 'Operational', qps: '14,250 req/s', version: 'v3.0.0' },
    { id: 'cosmos-beast', name: 'Beast AI Astronomy Brain', domain: 'cosmos.punah.pro', status: 'Operational', qps: '4,120 req/s', version: 'v2.5.0' },
    { id: 'semicolon-site', name: 'Semicolon Coding School', domain: 'semicolon.punah.pro', status: 'Operational', qps: '9,840 req/s', version: 'v3.0.0' },
    { id: 'semicolon-ada', name: 'Semicolon AI (ChatGPT & Pipeline)', domain: 'semicolon.punah.pro', status: 'Operational', qps: '6,310 runs/s', version: 'v3.0.0' }
  ],
  logs: [
    { id: 'log-101', timestamp: new Date(Date.now() - 120000).toISOString(), domain: 'cosmos.punah.pro', method: 'GET', path: '/cosmos/explore-3d.html', status: 200, latency: '11ms', ip: '192.168.1.45', region: 'us-east-1' },
    { id: 'log-102', timestamp: new Date(Date.now() - 95000).toISOString(), domain: 'semicolon.punah.pro', method: 'POST', path: '/api/ada', status: 200, latency: '142ms', ip: '10.0.4.12', region: 'eu-central-1' },
    { id: 'log-103', timestamp: new Date(Date.now() - 60000).toISOString(), domain: 'cosmos.punah.pro', method: 'POST', path: '/api/beast', status: 200, latency: '89ms', ip: '172.16.8.99', region: 'ap-south-1' }
  ],
  knowledgeAccount: {
    visitor: 'Explorer',
    cosmos: { beast: 105, explored3d: 9, helper: 12 },
    semicolon: { ada: 81, helper: 15 }
  },
  beastLearned: 105,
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
    version: '4.4.0-enterprise',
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

// Semicolon Ada ChatGPT & Pipeline Endpoint
app.get('/api/ada', (_req, res) => {
  res.json({
    ok: true,
    api: Boolean(gemini),
    model: gemini ? 'gemini-2.5-flash' : 'semicolon-offline-knowledge',
    pipelines: ['semicolon-ada', 'beast-cosmos', 'fullstack-pipeline']
  });
});

app.post('/api/ada', async (req, res) => {
  const start = Date.now();
  const { message, history = [], mode = 'semicolon-ada' } = req.body || {};
  const cleanMsg = String(message || '').trim();
  if (!cleanMsg) {
    return res.status(400).json({ error: 'Message is required', reply: 'Please enter a message.' });
  }

  let reply = '';
  let source = 'notes';

  if (gemini) {
    try {
      const systemInstruction = buildPipelineSystemPrompt(mode);
      const historyBlock = Array.isArray(history)
        ? history
            .slice(-10)
            .map((h: any) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.content || ''}`)
            .join('\n')
        : '';

      const prompt = historyBlock ? `${historyBlock}\nUser: ${cleanMsg}\nAssistant:` : cleanMsg;

      const result = await gemini.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { systemInstruction }
      });
      reply = (result.text || '').trim();
      source = 'api';
    } catch (err: any) {
      console.error('[api/ada] Gemini fallback triggered:', err?.message || err);
      reply = buildFallbackReply(mode, cleanMsg);
    }
  } else {
    reply = buildFallbackReply(mode, cleanMsg);
  }

  const latency = Date.now() - start;
  recordLog('semicolon.punah.pro', 'POST', '/api/ada', 200, latency);
  res.json({ ok: true, reply, source, mode });
});

// Cosmos Beast Endpoints
app.get('/api/beast/learned', (_req, res) => {
  res.json({ count: store.beastLearned });
});

app.get('/api/beast/apod', (_req, res) => {
  res.json({
    title: 'Carina Nebula — Cosmic Cliffs',
    date: new Date().toISOString().slice(0, 10),
    explanation:
      'Captured in infrared light, young massive stars carve towering valleys of interstellar gas and dust across the edge of NGC 3324.',
    url: 'https://apod.nasa.gov/apod/astropix.html'
  });
});

app.post('/api/beast', async (req, res) => {
  const start = Date.now();
  const { message, history = [] } = req.body || {};
  const cleanMsg = String(message || '').trim();
  if (!cleanMsg) {
    return res.status(400).json({ error: { code: 'empty_message', message: 'Empty message.' } });
  }

  let reply = '';
  let source = 'notes';

  if (gemini) {
    try {
      const historyBlock = Array.isArray(history)
        ? history
            .slice(-6)
            .map((h: any) => `${h.role === 'user' ? 'Visitor' : 'Beast'}: ${h.content || ''}`)
            .join('\n')
        : '';
      const prompt = historyBlock ? `${historyBlock}\nVisitor: ${cleanMsg}\nBeast:` : cleanMsg;
      const result = await gemini.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction:
            'You are Beast, the concise, scientifically accurate astronomy guide for cosmos.punah.pro. Answer with real NASA figures and connect concepts clearly.'
        }
      });
      reply = (result.text || '').trim();
      source = 'api';
      store.beastLearned += 1;
    } catch (err: any) {
      console.error('[api/beast] Gemini fallback triggered:', err?.message || err);
      reply = buildFallbackReply('beast-cosmos', cleanMsg);
    }
  } else {
    reply = buildFallbackReply('beast-cosmos', cleanMsg);
  }

  const latency = Date.now() - start;
  recordLog('cosmos.punah.pro', 'POST', '/api/beast', 200, latency);
  res.json({ reply, source });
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
  console.log(`Punah Enterprise Backend serving Cosmos, Semicolon & APIs on http://localhost:${PORT}`);
});
