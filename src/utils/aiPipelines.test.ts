import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPipelineSystemPrompt, buildFallbackReply } from './aiPipelines';

test('buildPipelineSystemPrompt returns distinct prompts per pipeline', () => {
  const adaPrompt = buildPipelineSystemPrompt('semicolon-ada');
  const beastPrompt = buildPipelineSystemPrompt('beast-cosmos');
  const fullstackPrompt = buildPipelineSystemPrompt('fullstack-pipeline');

  assert.ok(adaPrompt.includes('Ada'));
  assert.ok(beastPrompt.includes('Beast × Cosmos'));
  assert.ok(fullstackPrompt.includes('Full-Stack'));
});

test('buildFallbackReply handles Saturn/CSS and Loop/Mercury parallels', () => {
  const saturnReply = buildFallbackReply('beast-cosmos', 'How does Saturn compare to CSS?');
  assert.ok(saturnReply.includes('CSS Box Model'));
  assert.ok(saturnReply.includes('```css'));

  const loopReply = buildFallbackReply('semicolon-ada', 'Explain for loops like Mercury');
  assert.ok(loopReply.includes('range(1, 89)'));
});
