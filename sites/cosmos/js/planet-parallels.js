/* ===================================================================
   planet-parallels.js — 3D Solar System data + Semicolon coding parallels
   Shared by Cosmos 3D Explorer and unit tests.
   =================================================================== */

export const COSMOS_PLANETS_3D = [
  {
    id: "sun",
    name: "The Sun",
    type: "star",
    orbitRadius: 0,
    size: 4.8,
    speed: 0,
    color: "#ffb347",
    accent: "#ff6a00",
    emissive: "#ff8c24",
    tilt: 0.12,
    stats: {
      diameter: "1,392,700 km",
      gravity: "274 m/s²",
      temp: "5,500 °C (surface)",
      day: "25 Earth days",
      moons: "0 (8 planets)"
    },
    fact: "Holds 99.86% of the entire solar system's mass and fuses 600 million tonnes of hydrogen every second.",
    semicolon: {
      concept: "The Main Event Loop & Core Runtime",
      topic: "Event Loop and Runtime",
      summary: "Just like the Sun anchors every planet's orbit with gravity, a program's runtime / main event loop drives every function, timer, and state update around a central source of truth.",
      codeSnippet: "while (runtime.isRunning) {\n  runtime.tick(clock.delta());\n  mesh.updateOrbits();\n}",
      lang: "javascript"
    }
  },
  {
    id: "mercury",
    name: "Mercury",
    type: "rocky",
    orbitRadius: 11,
    size: 0.95,
    speed: 0.55,
    color: "#b7b2aa",
    accent: "#7a756f",
    tilt: 0.03,
    stats: {
      diameter: "4,879 km",
      gravity: "3.7 m/s²",
      temp: "-180 to 430 °C",
      day: "58.6 Earth days",
      moons: "0"
    },
    fact: "The fastest planet, whipping around the Sun in just 88 Earth days with extreme hot-and-cold swings.",
    semicolon: {
      concept: "Tight Loops & Boundary Edge Cases",
      topic: "Loops and Boundary Conditions",
      summary: "Mercury races through the tightest loop in the solar system and swings between extreme temperatures—just like a fast `for` loop where off-by-one boundary checks prevent crashes.",
      codeSnippet: "for day in range(1, 89):\n    temp = 430 if day < 44 else -180\n    log_orbit(day, temp)",
      lang: "python"
    }
  },
  {
    id: "venus",
    name: "Venus",
    type: "rocky",
    orbitRadius: 17,
    size: 1.45,
    speed: 0.4,
    color: "#e8c47a",
    accent: "#c98b3c",
    tilt: 3.09,
    stats: {
      diameter: "12,104 km",
      gravity: "8.87 m/s²",
      temp: "465 °C",
      day: "243 Earth days (retrograde)",
      moons: "0"
    },
    fact: "Spins backwards compared to almost every other planet, trapped beneath a runaway carbon-dioxide greenhouse.",
    semicolon: {
      concept: "Infinite Loops & Error Handling",
      topic: "Infinite Loops and Try Except",
      summary: "Venus's runaway greenhouse is nature's infinite feedback loop—heat traps more heat. In code, a missing exit condition or unhandled exception behaves the same way until you guard it.",
      codeSnippet: "try:\n    while pressure < MAX_SAFE:\n        pressure = read_sensor()\nexcept OverheatError as err:\n    vent_safely(err)",
      lang: "python"
    }
  },
  {
    id: "earth",
    name: "Earth",
    type: "rocky",
    orbitRadius: 24,
    size: 1.55,
    speed: 0.31,
    color: "#4d9be6",
    accent: "#49b675",
    tilt: 0.41,
    hasMoon: true,
    stats: {
      diameter: "12,742 km",
      gravity: "9.81 m/s²",
      temp: "15 °C (mean)",
      day: "23h 56m",
      moons: "1 (The Moon)"
    },
    fact: "The only known world with liquid surface water, plate tectonics, and a protective magnetic shield.",
    semicolon: {
      concept: "Clean Functions & Modular Architecture",
      topic: "Functions and Clean Code",
      summary: "Earth works because atmosphere, water, and magnetic shield operate as balanced, self-contained subsystems—just like small, well-tested functions that pass clean inputs and outputs.",
      codeSnippet: "def sustain_life(water, shield_strength):\n    if not water or shield_strength < 0.5:\n        return False\n    return True",
      lang: "python"
    }
  },
  {
    id: "mars",
    name: "Mars",
    type: "rocky",
    orbitRadius: 32,
    size: 1.2,
    speed: 0.24,
    color: "#e0714f",
    accent: "#9e3d24",
    tilt: 0.44,
    stats: {
      diameter: "6,779 km",
      gravity: "3.72 m/s²",
      temp: "-65 °C (mean)",
      day: "24h 37m",
      moons: "2 (Phobos & Deimos)"
    },
    fact: "Home to Olympus Mons—three times taller than Everest—and NASA rovers sending daily JSON telemetry.",
    semicolon: {
      concept: "Variables, State & Rover Telemetry",
      topic: "Variables and JSON Data",
      summary: "Rovers on Mars store sensor readings in structured variables and JSON packets before beaming them back across millions of kilometers.",
      codeSnippet: "const roverState = {\n  sol: 4120,\n  tempC: -62,\n  batteryPct: 88,\n  status: 'scanning'\n};",
      lang: "javascript"
    }
  },
  {
    id: "jupiter",
    name: "Jupiter",
    type: "gas",
    orbitRadius: 44,
    size: 3.1,
    speed: 0.15,
    color: "#e3b98f",
    accent: "#b56a46",
    tilt: 0.05,
    stats: {
      diameter: "139,820 km",
      gravity: "24.79 m/s²",
      temp: "-110 °C (cloud tops)",
      day: "9h 56m",
      moons: "95 confirmed"
    },
    fact: "More massive than all other planets combined, with a Great Red Spot storm wider than Earth.",
    semicolon: {
      concept: "Arrays, Lists & High-Scale Collections",
      topic: "Lists and Data Structures",
      summary: "Jupiter manages 95 moons and massive swirling cloud bands—just like Python lists and JavaScript arrays organizing hundreds of items in one indexed collection.",
      codeSnippet: "jupiter_moons = ['Io', 'Europa', 'Ganymede', 'Callisto']\nfor moon in jupiter_moons:\n    print(f'Orbiting Jupiter: {moon}')",
      lang: "python"
    }
  },
  {
    id: "saturn",
    name: "Saturn",
    type: "gas",
    orbitRadius: 58,
    size: 2.6,
    speed: 0.11,
    color: "#ead39c",
    accent: "#b89b63",
    tilt: 0.47,
    hasRings: true,
    stats: {
      diameter: "116,460 km",
      gravity: "10.44 m/s²",
      temp: "-140 °C",
      day: "10h 42m",
      moons: "274 confirmed"
    },
    fact: "Its iconic rings span 282,000 km across yet are often thinner than a two-story house—and Saturn would float in water.",
    semicolon: {
      concept: "CSS Box Model, Flexbox & Grid Rings",
      topic: "CSS Layout and Box Model",
      summary: "Saturn's razor-sharp concentric rings mirror the CSS Box Model and Grid—nested layers of margin, border, padding, and alignment around a central element.",
      codeSnippet: ".saturn-system {\n  display: grid;\n  place-items: center;\n  border: 2px solid rgba(232, 196, 122, 0.4);\n}",
      lang: "css"
    }
  },
  {
    id: "uranus",
    name: "Uranus",
    type: "ice",
    orbitRadius: 71,
    size: 1.95,
    speed: 0.075,
    color: "#7fe0e6",
    accent: "#4aa6b5",
    tilt: 1.71,
    hasRings: true,
    ringOpacity: 0.28,
    stats: {
      diameter: "50,724 km",
      gravity: "8.69 m/s²",
      temp: "-195 °C",
      day: "17h 14m",
      moons: "28 confirmed"
    },
    fact: "Knocked sideways at a 98-degree tilt so it practically rolls around the Sun on its side.",
    semicolon: {
      concept: "Git Branching & Debugging Axis Flip",
      topic: "Debugging and Git",
      summary: "Uranus behaves differently from every assumption in the solar system—just like an unexpected coordinate flip in code where reading the stack trace and checking a Git diff saves the day.",
      codeSnippet: "git diff HEAD~1 -- js/orbit.js\n# Check why axialTilt flipped from 23.5 to 98.0 deg",
      lang: "bash"
    }
  },
  {
    id: "neptune",
    name: "Neptune",
    type: "ice",
    orbitRadius: 84,
    size: 1.9,
    speed: 0.055,
    color: "#4a78ff",
    accent: "#2846b8",
    tilt: 0.49,
    stats: {
      diameter: "49,244 km",
      gravity: "11.15 m/s²",
      temp: "-200 °C",
      day: "16h 6m",
      moons: "16 confirmed"
    },
    fact: "Found by mathematics before anyone saw it through a telescope, swept by 2,100 km/h supersonic winds.",
    semicolon: {
      concept: "APIs, Async Fetch & Network Streams",
      topic: "APIs and Async Fetch",
      summary: "Neptune was predicted purely by calculating unseen gravitational pulls—just like querying a remote API endpoint across the internet and awaiting the response.",
      codeSnippet: "const res = await fetch('/api/axiom', {\n  method: 'POST',\n  body: JSON.stringify({ topic: 'Neptune' })\n});",
      lang: "javascript"
    }
  }
];

export function findPlanetById(id) {
  return COSMOS_PLANETS_3D.find((p) => p.id === id) || null;
}

export function findNearestPlanet(position, maxScanDistance = 14) {
  if (!position || typeof position.x !== "number" || typeof position.z !== "number") {
    return null;
  }
  let closest = null;
  let bestDist = Infinity;
  for (const item of position.bodies || []) {
    const dx = position.x - item.x;
    const dy = (position.y || 0) - (item.y || 0);
    const dz = position.z - item.z;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const threshold = (item.size || 2) + maxScanDistance;
    if (dist <= threshold && dist < bestDist) {
      bestDist = dist;
      closest = { planet: item.planet, distance: dist };
    }
  }
  return closest;
}

export function buildSemicolonDeepLink(planet) {
  if (!planet || !planet.semicolon) return "/semicolon/pages/axiom.html";
  const params = new URLSearchParams({
    topic: planet.semicolon.topic,
    planet: planet.name,
    pipeline: "beast-cosmos"
  });
  return `/semicolon/pages/axiom.html?${params.toString()}`;
}
