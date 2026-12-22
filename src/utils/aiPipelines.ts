/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { retrieveSemicolonKnowledge, SEMICOLON_TRACKS, type KnowledgeEntry } from './semicolonKnowledge.ts';

export type PipelineMode = 'axiom-core' | 'beast-cosmos' | 'axiom-debug' | 'fullstack-pipeline' | 'chat';

export interface StructuredFallbackResult {
  reply: string;
  matchedTopics: KnowledgeEntry[];
  reasoningSummary: string;
}

export function buildPipelineSystemPrompt(mode: string, knowledgeMatches: KnowledgeEntry[] = []): string {
  const knowledgeContext = knowledgeMatches.length
    ? `\n\nGrounded Semicolon Knowledge Notes:\n${knowledgeMatches
        .map((k) => `- [${k.title} | ${k.lessonRef}]: ${k.summary}`)
        .join('\n')}`
    : '';

  const trackOverview = `\nSemicolon Curriculum Tracks: ${SEMICOLON_TRACKS.slice(0, 6).join('; ')}.`;

  switch (mode) {
    case 'beast-cosmos':
      return [
        'You are the unified Axiom × Beast Bridge connecting semicolon.punah.pro (coding) and cosmos.punah.pro (astronomy).',
        'Answer astronomy questions with verified NASA figures (Earth 12,742 km, Venus 465°C, light-year 9.46 trillion km) AND translate the core concept into clean Python, HTML/CSS, or JavaScript code.',
        'Format responses cleanly in Claude editorial style: brief intuition first, clear steps or equations, and runnable fenced code blocks.',
        knowledgeContext
      ].join(' ');
    case 'axiom-debug':
    case 'debug':
      return [
        'You are Axiom, Semicolon’s Claude-style root-cause debugger (semicolon.punah.pro).',
        'Diagnose errors bottom-up: identify the exact failure cause, show minimal diff/fixed code in a fenced block, and cite which Semicolon debugging/track rule prevents it next time.',
        'Never invent nonexistent bugs or fake libraries.',
        knowledgeContext
      ].join(' ');
    case 'fullstack-pipeline':
      return [
        'You are Axiom Architect inside Semicolon (semicolon.punah.pro).',
        'Design clean full-stack systems (HTML/CSS/JS, TypeScript, Express APIs, SQLite/PostgreSQL, Git workflows) with security best practices, zero clutter, and runnable fenced code blocks.',
        knowledgeContext
      ].join(' ');
    default:
      return [
        'You are Axiom, the thoughtful, Claude-inspired coding AI built directly onto Semicolon’s knowledge base (semicolon.punah.pro).',
        'Teach clearly with calm precision: explain the mental model first, give clean runnable fenced code (or HTML/CSS/JS previews when UI is requested), and ground explanations in Semicolon lessons without filler or hype.',
        trackOverview,
        knowledgeContext
      ].join(' ');
  }
}

export function buildBeastSystemPrompt(page = 'beast.html', visitorName?: string | null): string {
  const visitorNote = visitorName ? `The visitor's name is ${visitorName}.` : '';
  return [
    'You are Beast, the dedicated deep-space & astrophysics intelligence on Cosmos (cosmos.punah.pro).',
    'Your expertise spans planetary science, orbital mechanics, constellations, Moon phases, telescopes/observing (Bortle scale, aperture, JWST, Hubble), cosmology (redshift, dark matter, Big Bang), and spaceflight missions (Voyager, Artemis, Europa Clipper, Chandrayaan-3).',
    'Treat NASA figures strictly accurately: Venus surface ~465°C (hottest planet), 1 light-year ≈ 9.46 trillion km (distance, not time), 1 AU ≈ 149.6 million km, Saturn has concentric rings and 274+ confirmed moons.',
    'Whenever helpful, include quick astrophysics equations or short Python space simulations, and mention how Cosmos Observatory or Cosmos 3D connects with Semicolon’s Axiom coding workbench.',
    `Active page: ${page}. ${visitorNote}`
  ].join(' ');
}

export function buildFallbackReply(mode: string, message: string, contextTopic = ''): StructuredFallbackResult {
  const lower = `${message || ''} ${contextTopic || ''}`.toLowerCase();
  const matched = retrieveSemicolonKnowledge(message, contextTopic, 3);
  const top = matched[0];

  if (lower.includes('saturn') || (lower.includes('css') && (lower.includes('card') || lower.includes('box') || lower.includes('grid') || lower.includes('layout')))) {
    const cssNote = matched.find((m) => m.id === 'css-layout') || top;
    return {
      matchedTopics: matched,
      reasoningSummary: `Matched ${cssNote.title} (${cssNote.lessonRef}) + Cosmos Saturn Orbital Parallel`,
      reply: [
        'Saturn’s ordered ice rings mirror how the **CSS Box Model & Grid** structure spacing around a central element:',
        '',
        '```html',
        '<div style="display:grid;place-items:center;min-height:220px;background:#0e0d0b;color:#f5f2eb;font-family:system-ui,sans-serif;border-radius:12px;">',
        '  <div style="padding:26px;border-radius:999px;border:3px solid rgba(232,196,122,0.55);box-shadow:0 0 0 12px rgba(217,119,87,0.14);">',
        '    <div style="width:84px;height:84px;border-radius:999px;background:radial-gradient(circle at 32% 32%,#f6d992,#b8873a);display:grid;place-items:center;font-weight:700;color:#191816;">Saturn</div>',
        '  </div>',
        '</div>',
        '```',
        '',
        `**From ${cssNote.lessonRef}:** ${cssNote.summary}`
      ].join('\n')
    };
  }

  if (lower.includes('loop') || lower.includes('mercury') || lower.includes('range(')) {
    const loopNote = matched.find((m) => m.id === 'loops-iteration') || top;
    return {
      matchedTopics: matched,
      reasoningSummary: `Matched ${loopNote.title} (${loopNote.lessonRef})`,
      reply: [
        `A loop repeats work deterministically while advancing toward a stop condition — just like **Mercury** completing an 88-day orbit:`,
        '',
        '```python',
        loopNote.codeExample,
        '```',
        '',
        `**Semicolon Note (${loopNote.lessonRef}):** ${loopNote.summary}`
      ].join('\n')
    };
  }

  if (lower.includes('error') || lower.includes('traceback') || lower.includes('typeerror') || lower.includes('nameerror') || lower.includes('bug') || lower.includes('debug')) {
    const dbgNote = matched.find((m) => m.id === 'python-errors') || top;
    return {
      matchedTopics: matched,
      reasoningSummary: `Root-cause diagnosis via ${dbgNote.title} (${dbgNote.lessonRef})`,
      reply: [
        `Here is how **Axiom** diagnoses Python & JS bugs from the bottom line up:`,
        '',
        `1. **Read the last line first** — check the exception class (\`TypeError\`, \`NameError\`, \`IndexError\`, \`ValueError\`).`,
        `2. **Inspect the line above** — confirm types before operations (\`int(input())\` prevents \`"5" + 2\` failures).`,
        `3. **Verify scope & off-by-one bounds** — list indexes start at \`0\`.`,
        '',
        '```python',
        dbgNote.codeExample,
        '```',
        '',
        `**Grounded in ${dbgNote.lessonRef}:** ${dbgNote.summary}`
      ].join('\n')
    };
  }

  if (lower.includes('compare') && (lower.includes('mars') || lower.includes('jupiter') || lower.includes('earth') || lower.includes('venus'))) {
    return {
      matchedTopics: matched,
      reasoningSummary: 'NASA Planetary Telemetry Comparison Engine',
      reply: [
        '**Planetary Telemetry Comparison (NASA Fact Sheet):**',
        '- **Earth:** 12,742 km diameter · `9.81 m/s²` gravity · 365.25-day orbit · 15 °C mean',
        '- **Mars:** 6,779 km (0.53× Earth) · `3.72 m/s²` (0.38× Earth) · 687-day orbit · -65 °C mean',
        '- **Venus:** 12,104 km (0.95× Earth) · `8.87 m/s²` · 225-day orbit · **465 °C** (hottest planet due to runaway CO₂ greenhouse)',
        '- **Jupiter:** 142,984 km (11.2× Earth) · `24.79 m/s²` (2.53× Earth) · 95 moons',
        '',
        'Ask Beast: `"my weight 65 kg on Mars"` or open **Cosmos 3D Explorer** to inspect each planet alongside Semicolon code.'
      ].join('\n')
    };
  }

  if (mode === 'beast-cosmos' || lower.includes('cosmos') || lower.includes('planet') || lower.includes('orbit') || lower.includes('gravity')) {
    const bridge = matched.find((m) => m.id === 'cosmos-bridge') || top;
    return {
      matchedTopics: matched,
      reasoningSummary: `Unified Axiom × Beast Knowledge Bridge (${bridge.lessonRef})`,
      reply: [
        `**Axiom × Beast Space-to-Code Bridge** for *"${message}"*:`,
        '',
        bridge.summary,
        '',
        `\`\`\`${bridge.codeLang}`,
        bridge.codeExample,
        '```',
        '',
        'You can inspect any planet up close in **Cosmos 3D Explorer** or ask **Beast** on Cosmos for live Moon phases, orbital calculations, and NASA APOD.'
      ].join('\n')
    };
  }

  return {
    matchedTopics: matched,
    reasoningSummary: `Grounded in Semicolon Knowledge: ${top.title} (${top.lessonRef})`,
    reply: [
      `Based on **${top.title}** (${top.lessonRef}):`,
      '',
      top.summary,
      '',
      `\`\`\`${top.codeLang}`,
      top.codeExample,
      '```',
      '',
      'Paste any snippet, error traceback, or Semicolon concept and **Axiom** will inspect it or generate a live Artifact preview.'
    ].join('\n')
  };
}
