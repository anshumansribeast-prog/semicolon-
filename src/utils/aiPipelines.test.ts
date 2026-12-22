/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPipelineSystemPrompt, buildBeastSystemPrompt, buildFallbackReply } from './aiPipelines.ts';
import { retrieveSemicolonKnowledge } from './semicolonKnowledge.ts';

test('retrieveSemicolonKnowledge finds relevant tracks and errors', () => {
  const dbg = retrieveSemicolonKnowledge('Why do I get a TypeError with input()?', '');
  assert.ok(dbg.some((e) => e.id === 'python-errors'));

  const css = retrieveSemicolonKnowledge('Saturn concentric CSS grid rings', '');
  assert.ok(css.some((e) => e.id === 'css-layout' || e.id === 'cosmos-bridge'));
});

test('buildPipelineSystemPrompt names Axiom cleanly with no Ada branding', () => {
  const core = buildPipelineSystemPrompt('axiom-core', retrieveSemicolonKnowledge('loops', ''));
  assert.match(core, /Axiom/i);
  assert.doesNotMatch(core, /You are Ada/i);

  const bridge = buildPipelineSystemPrompt('beast-cosmos');
  assert.match(bridge, /Beast/i);
  assert.match(bridge, /Axiom/i);
});

test('buildBeastSystemPrompt guides Cosmos astronomy responses accurately', () => {
  const prompt = buildBeastSystemPrompt('planets.html', 'AnshX');
  assert.match(prompt, /Beast/);
  assert.match(prompt, /465/);
  assert.match(prompt, /AnshX/);
});

test('buildFallbackReply returns Semicolon knowledge-grounded output & artifacts', () => {
  const saturn = buildFallbackReply('beast-cosmos', 'Compare Saturn rings to CSS grid');
  assert.match(saturn.reply, /<div/);
  assert.ok(saturn.matchedTopics.length > 0);

  const loop = buildFallbackReply('axiom-core', 'Explain Python for loops');
  assert.match(loop.reply, /range\(1, 89\)/);
  assert.match(loop.reasoningSummary, /Loops/i);
});
