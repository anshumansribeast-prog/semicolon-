/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PipelineMode = 'semicolon-ada' | 'beast-cosmos' | 'fullstack-pipeline' | 'chat';

export function buildPipelineSystemPrompt(mode: string): string {
  switch (mode) {
    case 'beast-cosmos':
      return [
        'You are the unified Beast × Cosmos AI Pipeline bridging cosmos.punah.pro and semicolon.punah.pro.',
        'Explain astronomy concepts (planets, orbits, gravity, light) with accurate NASA figures and always connect them clearly to programming concepts in Semicolon (Python, JavaScript, HTML/CSS, APIs, loops, functions).',
        'Include clean fenced code blocks when illustrating code parallels.'
      ].join(' ');
    case 'fullstack-pipeline':
      return [
        'You are Semicolon Full-Stack Pipeline Architect for semicolon.punah.pro and cosmos.punah.pro.',
        'Provide production-grade Node.js, Express, TypeScript, Python, and frontend architecture guidance with clean fenced code blocks and concise engineering explanations.'
      ].join(' ');
    default:
      return [
        'You are Ada, the conversational AI coding tutor inside Semicolon (semicolon.punah.pro).',
        'Help beginners and intermediate builders understand Python, HTML, CSS, JavaScript, Git, and debugging.',
        'Explain the why behind errors, give clean runnable fenced code blocks, and avoid fluff.'
      ].join(' ');
  }
}

export function buildFallbackReply(mode: string, message: string): string {
  const lower = (message || '').toLowerCase();

  if (lower.includes('saturn') || lower.includes('css')) {
    return [
      'Saturn’s concentric rings are a great mental model for the **CSS Box Model & Grid**:',
      '',
      '```css',
      '.saturn-ring {',
      '  display: grid;',
      '  place-items: center;',
      '  padding: 24px;',
      '  border: 2px solid rgba(232, 196, 122, 0.5);',
      '  border-radius: 999px;',
      '}',
      '```',
      '',
      'Just like ice and rock particles stay aligned inside orbital bands, CSS padding and borders organize space around your core content.'
    ].join('\n');
  }

  if (lower.includes('loop') || lower.includes('mercury')) {
    return [
      'A `for` loop repeats a block cleanly while checking boundary conditions—just like **Mercury** completing an 88-day orbit:',
      '',
      '```python',
      'for day in range(1, 89):',
      '    temp = 430 if day < 44 else -180',
      '    print(f"Day {day}: {temp}°C")',
      '```',
      '',
      'Remember: in Python `range(1, 89)` stops before `89`, giving you days `1` through `88`.'
    ].join('\n');
  }

  if (lower.includes('jupiter') || lower.includes('array') || lower.includes('list')) {
    return [
      'Jupiter holds **95 confirmed moons**—just like a Python `list` or JavaScript `Array` manages ordered items:',
      '',
      '```python',
      'galilean_moons = ["Io", "Europa", "Ganymede", "Callisto"]',
      'for moon in galilean_moons:',
      '    print(f"Scanning {moon}...")',
      '```'
    ].join('\n');
  }

  if (mode === 'beast-cosmos') {
    return [
      `**Beast × Cosmos Pipeline** received: "${message}"`,
      '',
      'In **Cosmos 3D**, every planet maps directly to a programming principle in **Semicolon**:',
      '- **Mercury** → Loops & boundary checks',
      '- **Venus** → Infinite loops & `try/except` guards',
      '- **Earth** → Clean modular functions',
      '- **Saturn** → CSS Box Model & Grid layers',
      '- **Neptune** → Async `fetch()` & REST APIs'
    ].join('\n');
  }

  return [
    `Here is a clear breakdown for **"${message}"**:`,
    '',
    '```python',
    'def explain_step(topic):',
    '    return f"Break {topic} into inputs, state, and output."',
    '',
    'print(explain_step("your code"))',
    '```',
    '',
    'Paste any error traceback or snippet and I will walk through it line by line.'
  ].join('\n');
}
