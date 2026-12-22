/* ===================================================================
   axiom-knowledge.js — Structured Semicolon Knowledge Bank for Axiom
   Syncs Semicolon's 10 curriculum tracks, error decoders, and Cosmos
   3D planet bridges directly into Semicolon's Claude-style AI.
   =================================================================== */
(function (w) {
  "use strict";

  var TOPICS = [
    {
      id: "variables",
      category: "Python",
      title: "Variables & Mutable State",
      lessonRef: "Track 1 · Your First Program",
      keywords: ["variable", "variables", "assign", "box", "state", "score"],
      summary:
        "In math x = 5 states an unchangeable fact. In Python and JS, = stores a value in a named box so later lines can update it cleanly (score = score + 10).",
      lang: "python",
      code: 'planet = "Mars"\norbit_days = 687\norbit_days += 1\nprint(f"{planet} day counter: {orbit_days}")'
    },
    {
      id: "loops",
      category: "Python",
      title: "For Loops, While Loops & Boundary Guards",
      lessonRef: "Track 2 · Thinking in Loops",
      keywords: ["loop", "for", "while", "range", "iterate", "infinite", "mercury"],
      summary:
        "Use `for` loops over known counts (`range(1, 89)` stops before 89) and `while` loops only when something inside the loop body guarantees the condition eventually becomes false.",
      lang: "python",
      code: 'for day in range(1, 89):\n    temp = 430 if day < 44 else -180\n    if day % 22 == 0:\n        print(f"Mercury Day {day}: {temp} C")'
    },
    {
      id: "functions",
      category: "Python",
      title: "Modular Functions, Return vs Print & Scope",
      lessonRef: "Track 1 & Core Skills",
      keywords: ["function", "def", "return", "print", "scope", "parameter", "earth"],
      summary:
        "`print()` displays text for a human; `return` passes a usable value back to your program. Keep variables scoped inside functions rather than mutating globals.",
      lang: "python",
      code: 'def escape_velocity_note(planet, km_s):\n    return f"{planet} requires {km_s} km/s to break orbit."\n\nprint(escape_velocity_note("Earth", 11.19))'
    },
    {
      id: "debugging",
      category: "Debugging",
      title: "Bottom-Up Traceback Decoder",
      lessonRef: "Track 7 · Debugging",
      keywords: ["error", "traceback", "typeerror", "nameerror", "valueerror", "indexerror", "indentation", "debug", "bug", "fix"],
      summary:
        "Read errors from the bottom line up: exception type -> failing line -> caller chain. Remember `input()` always returns text (`str`), so wrap numbers in `int()` or `float()`.",
      lang: "python",
      code: 'raw_au = "1.52"  # input() returns text\nau = float(raw_au)\nprint(f"Mars distance: {au * 149.6:.1f} million km")'
    },
    {
      id: "css-layout",
      category: "Web",
      title: "CSS Box Model, Flexbox & Grid (Interactive Artifact)",
      lessonRef: "Track 3 · Build Your First Web Page",
      keywords: ["html", "css", "flexbox", "grid", "box", "card", "layout", "responsive", "saturn"],
      summary:
        "Use Flexbox for 1D rows/columns and CSS Grid for 2D tracks. Every element obeys the Box Model (content -> padding -> border -> margin) like Saturn's concentric rings.",
      lang: "html",
      code: '<div style="display:grid;place-items:center;min-height:220px;background:#141311;color:#f5f2eb;font-family:system-ui,sans-serif;border-radius:14px;">\n  <div style="padding:26px;border-radius:999px;border:3px solid rgba(232,196,122,0.6);box-shadow:0 0 0 12px rgba(217,119,87,0.16);">\n    <div style="width:86px;height:86px;border-radius:999px;background:radial-gradient(circle at 30% 30%,#f7dc94,#b48036);display:grid;place-items:center;font-weight:700;color:#191816;">Saturn</div>\n  </div>\n</div>'
    },
    {
      id: "js-async",
      category: "Web",
      title: "JavaScript DOM, Events & Async Fetch",
      lessonRef: "Track 4 · Making Pages Interactive",
      keywords: ["javascript", "js", "dom", "fetch", "async", "await", "api", "localstorage", "json", "neptune"],
      summary:
        "Find elements with `querySelector`, react via `addEventListener`, persist small browser state with `JSON.stringify`/`JSON.parse`, and always verify `resp.ok` before parsing `fetch()` JSON.",
      lang: "javascript",
      code: 'async function fetchTelemetry(endpoint) {\n  const resp = await fetch(endpoint);\n  if (!resp.ok) throw new Error("HTTP " + resp.status);\n  return resp.json();\n}'
    },
    {
      id: "git-versioning",
      category: "Tools",
      title: "Git Branches, Commits & Safe Undo",
      lessonRef: "Track 6 · Version Control with Git",
      keywords: ["git", "github", "commit", "branch", "merge", "gitignore", "restore", "patch"],
      summary:
        "Write `.gitignore` before your first commit, isolate features on branches (`git checkout -b`), and recover mistakes cleanly with `git restore`.",
      lang: "bash",
      code: 'git checkout -b feat/axiom-claude-ui\ngit add .\ngit commit -m "Upgrade Semicolon AI to Axiom"\ngit diff main > semicolon-upgrade.patch'
    },
    {
      id: "cosmos-bridge",
      category: "Cosmos Bridge",
      title: "Cosmos 3D × Semicolon Concept Map",
      lessonRef: "Unified Space-to-Code Bridge",
      keywords: ["cosmos", "beast", "planet", "orbit", "gravity", "jupiter", "venus", "saturn", "mars", "neptune"],
      summary:
        "Every Cosmos world teaches a coding pattern: Sun = Global CSS Variables, Mercury = Bounded Loops, Venus = Try/Catch Guards, Earth = Pure Functions, Jupiter = Arrays/Lists (95 moons), Saturn = CSS Grid/Box Model, Neptune = Async APIs.",
      lang: "python",
      code: 'COSMOS_TO_CODE = {\n    "Mercury": "Bounded for/while loops",\n    "Earth": "Modular pure functions",\n    "Jupiter": "Ordered lists & arrays",\n    "Saturn": "CSS Box Model & Grid",\n    "Neptune": "Async fetch() pipelines",\n}'
    }
  ];

  function matchTopics(query, hint, limit) {
    var q = (String(query || "") + " " + String(hint || "")).toLowerCase();
    var max = limit || 3;
    var scored = TOPICS.map(function (t) {
      var score = 0;
      if (hint && t.id === hint) score += 20;
      t.keywords.forEach(function (kw) {
        if (q.indexOf(kw) !== -1) score += kw.length > 5 ? 4 : 2;
      });
      return { topic: t, score: score };
    }).sort(function (a, b) { return b.score - a.score; });

    var hits = scored.filter(function (s) { return s.score > 0; }).slice(0, max).map(function (s) { return s.topic; });
    return hits.length ? hits : TOPICS.slice(0, max);
  }

  w.SemicolonKnowledge = {
    topics: TOPICS,
    match: matchTopics
  };
})(window);
