/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface KnowledgeEntry {
  id: string;
  category: 'Python' | 'Web' | 'Debugging' | 'Tools' | 'Architecture' | 'Cosmos Bridge';
  title: string;
  keywords: string[];
  summary: string;
  codeLang: string;
  codeExample: string;
  lessonRef: string;
}

export const SEMICOLON_TRACKS = [
  'Your First Program (Python setup, print, input, int)',
  'Thinking in Loops (for loops, while loops, stopping conditions)',
  'Build Your First Web Page (Semantic HTML, CSS Box Model, Flexbox & Grid)',
  'Making Pages Interactive (JavaScript DOM, events, localStorage)',
  'Files, Folders and Data (pathlib, safe file I/O, JSON & CSV)',
  'Version Control with Git (init, commit, branches, .gitignore, restore)',
  'Debugging: Finding Why It Broke (reading tracebacks bottom-up, bisection)',
  'Ship a Real Project (static vs dynamic hosting, APIs, HTTP status codes)',
  'Secret Messages (Caesar cipher, ASCII codes, cryptography basics)',
  'Databases & SQL (SQLite tables, parameterized queries, CRUD)'
];

export const SEMICOLON_KNOWLEDGE: KnowledgeEntry[] = [
  {
    id: 'variables-state',
    category: 'Python',
    title: 'Variables as Labelled Boxes',
    keywords: ['variable', 'variables', 'assign', 'box', 'state', 'score'],
    summary:
      'In math x = 5 is a permanent statement; in code = is an assignment instruction storing a value in a named box so later lines can update it (e.g. score = score + 10).',
    codeLang: 'python',
    codeExample: 'planet = "Mars"\norbit_days = 687\norbit_days = orbit_days + 1\nprint(f"{planet} telemetry updated: {orbit_days} days")',
    lessonRef: 'Track 1 · Your First Program'
  },
  {
    id: 'loops-iteration',
    category: 'Python',
    title: 'For Loops, While Loops & Infinite Loop Guards',
    keywords: ['loop', 'for', 'while', 'range', 'iterate', 'infinite', 'repeat'],
    summary:
      'Use for loops when iterating a known count or list (range(1, 89) stops before 89), and while loops until a boundary state changes so the loop cannot run forever.',
    codeLang: 'python',
    codeExample: 'for day in range(1, 89):\n    temp = 430 if day < 44 else -180\n    if day % 20 == 0:\n        print(f"Mercury Day {day}: {temp} C")',
    lessonRef: 'Track 2 · Thinking in Loops'
  },
  {
    id: 'functions-scope',
    category: 'Python',
    title: 'Functions, Return Values & Scope',
    keywords: ['function', 'def', 'return', 'parameter', 'argument', 'scope', 'none'],
    summary:
      'print() displays text to a human; return passes data back to the caller. A variable created inside a function stays local unless returned cleanly.',
    codeLang: 'python',
    codeExample: 'def orbital_speed_km_s(distance_km, period_days):\n    circumference = 2 * 3.14159 * distance_km\n    return round(circumference / (period_days * 86400), 2)\n\nprint(orbital_speed_km_s(149_600_000, 365.25), "km/s")',
    lessonRef: 'Track 1 & Core Skills'
  },
  {
    id: 'python-errors',
    category: 'Debugging',
    title: 'Decoding Python Tracebacks Bottom-Up',
    keywords: ['error', 'traceback', 'typeerror', 'nameerror', 'valueerror', 'indexerror', 'keyerror', 'indentation', 'debug', 'bug', 'fix'],
    summary:
      'Read tracebacks from the bottom line up: the exception type (TypeError = wrong types like "5"+2; NameError = typo/out-of-scope; IndexError = off-by-one; ValueError = int("abc")), then the line above it.',
    codeLang: 'python',
    codeExample: 'raw = "42"  # input() always returns str\nminutes = int(raw)\nprint(f"Light-travel check: {minutes * 60} seconds")',
    lessonRef: 'Track 7 · Debugging'
  },
  {
    id: 'css-layout',
    category: 'Web',
    title: 'HTML Semantics, CSS Box Model, Flexbox & Grid',
    keywords: ['html', 'css', 'flexbox', 'grid', 'box model', 'layout', 'card', 'responsive', 'saturn'],
    summary:
      'Use semantic HTML (<main>, <article>, <button>), CSS custom properties for themes, Flexbox for 1D alignment, and CSS Grid for 2D tracks like Saturn’s ordered rings.',
    codeLang: 'html',
    codeExample: '<style>\n  .planet-card {\n    display: grid;\n    gap: 10px;\n    padding: 20px;\n    border-radius: 16px;\n    background: #181715;\n    color: #f5f2eb;\n    border: 1px solid #d97757;\n    font-family: system-ui, sans-serif;\n  }\n</style>\n<div class="planet-card">\n  <strong>Saturn · CSS Grid Rings</strong>\n  <span>Concentric padding, border & responsive columns</span>\n</div>',
    lessonRef: 'Track 3 · Build Your First Web Page'
  },
  {
    id: 'js-dom-async',
    category: 'Web',
    title: 'JavaScript DOM, Events & Async Fetch',
    keywords: ['javascript', 'js', 'dom', 'fetch', 'async', 'await', 'api', 'event', 'localstorage', 'json', 'neptune'],
    summary:
      'Query elements cleanly, bind event listeners with preventDefault() on forms, persist small browser state with JSON.stringify/parse, and check resp.ok on async fetch() calls.',
    codeLang: 'javascript',
    codeExample: 'async function loadTelemetry(url) {\n  const resp = await fetch(url);\n  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);\n  return resp.json();\n}',
    lessonRef: 'Track 4 · Making Pages Interactive'
  },
  {
    id: 'git-workflow',
    category: 'Tools',
    title: 'Git Commits, Branches & Safe Recovery',
    keywords: ['git', 'github', 'commit', 'branch', 'merge', 'gitignore', 'restore', 'revert', 'patch'],
    summary:
      'Always add .gitignore before the first commit, isolate experiments in feature branches (git checkout -b), and use git restore or git diff patches safely.',
    codeLang: 'bash',
    codeExample: 'git checkout -b feat/axiom-workbench\ngit add .\ngit commit -m "Upgrade Semicolon AI to Axiom"\ngit diff main > upgrade.patch',
    lessonRef: 'Track 6 · Version Control with Git'
  },
  {
    id: 'sql-backend',
    category: 'Architecture',
    title: 'REST APIs, HTTP Status Codes & Parameterized SQL',
    keywords: ['api', 'rest', 'express', 'server', 'http', 'status', 'sql', 'database', 'backend', 'security'],
    summary:
      'Use GET to read, POST to create/query, validate every request body, return semantic HTTP status codes (200, 400, 404, 500), and always parameterize SQL queries with placeholders.',
    codeLang: 'typescript',
    codeExample: 'app.post("/api/axiom", (req, res) => {\n  const message = String(req.body?.message || "").trim();\n  if (!message) return res.status(400).json({ error: "Empty prompt" });\n  res.json({ ok: true, mode: req.body?.mode || "axiom-core" });\n});',
    lessonRef: 'Track 8 & 10 · Full-Stack & SQL'
  },
  {
    id: 'cosmos-bridge',
    category: 'Cosmos Bridge',
    title: 'Cosmos Planet Parallels in Code',
    keywords: ['cosmos', 'planet', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'sun', 'beast', 'orbit', 'gravity'],
    summary:
      'Every world in Cosmos mirrors software engineering: Sun = Global CSS/Tokens, Mercury = Loops, Venus = Try/Catch & Infinite-Loop Guards, Earth = Pure Functions, Mars = State/Logging, Jupiter = Collections/Arrays, Saturn = CSS Box Model & Grid, Uranus = Modular Inheritance/Rotation, Neptune = Async Network APIs.',
    codeLang: 'python',
    codeExample: 'PLANET_PARALLELS = {\n    "Mercury": "Bounded for/while loops",\n    "Earth": "Modular pure functions",\n    "Jupiter": "95 moons -> Python lists / JS arrays",\n    "Saturn": "Concentric rings -> CSS Box Model & Grid",\n    "Neptune": "Deep signal -> Async fetch() & REST APIs",\n}',
    lessonRef: 'Cosmos 3D × Semicolon Unified Map'
  }
];

export function retrieveSemicolonKnowledge(query: string, hint = '', limit = 3): KnowledgeEntry[] {
  const tokens = `${query} ${hint}`
    .toLowerCase()
    .replace(/[^a-z0-9_+]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!tokens.length) {
    return SEMICOLON_KNOWLEDGE.slice(0, limit);
  }

  const scored = SEMICOLON_KNOWLEDGE.map((entry) => {
    let score = 0;
    const lowerHint = hint.toLowerCase();
    if (lowerHint && entry.category.toLowerCase().includes(lowerHint)) score += 4;
    for (const kw of entry.keywords) {
      for (const tok of tokens) {
        if (kw === tok) score += 5;
        else if (kw.includes(tok) || tok.includes(kw)) score += 2;
      }
    }
    return { entry, score };
  })
    .sort((a, b) => b.score - a.score);

  const hits = scored.filter((s) => s.score > 0).slice(0, limit).map((s) => s.entry);
  return hits.length ? hits : SEMICOLON_KNOWLEDGE.slice(0, limit);
}
