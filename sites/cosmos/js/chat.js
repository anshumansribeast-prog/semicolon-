/* ===================================================================
   chat.js — the astronomy chat assistant.

   Beast answers using the SAME data every other page on this site
   renders from: PLANETS (planets.js), CONSTELLATIONS
   (constellations.js), FACTS (facts.js), and the real moon-phase
   maths in moon.js. None of that is duplicated here — if a number on
   the planets page changes, Beast's answer changes with it, because it
   reads the very same array.

   Beast lives on its own page (beast.html) rather than floating over
   every page as a corner popup — it used to be a self-injecting
   floating widget, but that meant it covered page content everywhere
   you went even when you didn't want it open. Now this script only
   renders anything if it finds beast.html's #beastChat container;
   on every other page it's a harmless no-op.
   =================================================================== */

(function () {
  "use strict";

  var container = document.getElementById("beastChat");
  if (!container) return;

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function hasWord(lower, phrase) {
    return new RegExp("\\b" + escapeRegExp(phrase) + "\\b").test(lower);
  }

  var QUICK_PROMPTS = [
    { label: "Compare Earth & Mars", prompt: "Compare Earth and Mars" },
    { label: "Weight 65 kg on Jupiter", prompt: "What is my weight of 65 kg on Jupiter?" },
    { label: "Light travel to Saturn", prompt: "Light travel time to Saturn" },
    { label: "Tonight's Moon", prompt: "What phase is tonight's Moon?" },
    { label: "JWST & Artemis", prompt: "Tell me about JWST and Artemis missions" },
    { label: "NASA Picture of the Day", prompt: "Show NASA picture of the day" }
  ];

  container.className = "beast-page";
  container.innerHTML =
    '<div class="beast-quick-bar" id="beastQuickBar" aria-label="Quick astronomy tools"></div>' +
    '<div class="beast-log" id="beastLog"></div>' +
    '<form class="beast-form" id="beastForm">' +
      '<input type="text" id="beastInput" placeholder="Ask Beast: compare planets, weight on Mars, light travel, Orion, JWST…" autocomplete="off">' +
      '<button type="submit" class="btn btn-primary beast-send">Send</button>' +
    '</form>';

  var quickBar = container.querySelector("#beastQuickBar");
  var log = container.querySelector("#beastLog");
  var form = container.querySelector("#beastForm");
  var input = container.querySelector("#beastInput");

  QUICK_PROMPTS.forEach(function (qp) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "beast-chip";
    b.textContent = qp.label;
    b.addEventListener("click", function () {
      input.value = qp.prompt;
      form.dispatchEvent(new Event("submit", { cancelable: true }));
    });
    quickBar.appendChild(b);
  });

  function formatBeastMarkdown(text) {
    if (!text) return "";
    var html = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Code blocks with language tag and copy button
    html = html.replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g, function (match, lang, code) {
      lang = lang || "code";
      return (
        '<div class="beast-code-block">' +
          '<div class="beast-code-head">' +
            '<span>' + lang + '</span>' +
            '<button type="button" class="beast-copy-btn">Copy</button>' +
          '</div>' +
          '<pre><code>' + code.trim() + '</code></pre>' +
        '</div>'
      );
    });

    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code class="beast-inline-code">$1</code>');

    // Bold & italic
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');

    // Format newlines outside code blocks
    var parts = html.split(/(<div class="beast-code-block">[\s\S]*?<\/div>)/g);
    html = parts.map(function (part) {
      if (part.startsWith('<div class="beast-code-block">')) return part;
      return part.replace(/\n\n/g, '<br><br>').replace(/\n/g, '<br>');
    }).join("");

    return html;
  }

  function addMessage(text, from, imageUrl, planetRef) {
    var bubble = document.createElement("div");
    bubble.className = "beast-bubble beast-" + from;

    if (from === "bot") {
      bubble.innerHTML = formatBeastMarkdown(text);
      bubble.querySelectorAll(".beast-copy-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var codeEl = btn.closest(".beast-code-block").querySelector("code");
          if (!codeEl) return;
          navigator.clipboard.writeText(codeEl.innerText || codeEl.textContent).then(function () {
            btn.textContent = "✓ Copied!";
            setTimeout(function () { btn.textContent = "Copy"; }, 2000);
          }).catch(function () {});
        });
      });
      if (planetRef) {
        var links = document.createElement("div");
        links.className = "beast-links";
        var a3d = document.createElement("a");
        a3d.className = "beast-link-btn";
        a3d.href = "explore-3d.html?planet=" + encodeURIComponent(planetRef.name.toLowerCase());
        a3d.textContent = "🚀 Fly to " + planetRef.name + " in 3D";
        var aAx = document.createElement("a");
        aAx.className = "beast-link-btn beast-link-btn--axiom";
        aAx.href = "/semicolon/pages/axiom.html?planet=" + encodeURIComponent(planetRef.name) + "&pipeline=beast-cosmos";
        aAx.textContent = "✦ Code " + planetRef.name + " in Axiom →";
        links.append(a3d, aAx);
        bubble.appendChild(links);
      }
    } else {
      bubble.textContent = text;
    }

    if (imageUrl) {
      var img = document.createElement("img");
      img.src = imageUrl;
      img.alt = "NASA Astronomy Picture of the Day";
      img.className = "beast-apod-img";
      bubble.appendChild(img);
    }
    log.appendChild(bubble);
    log.scrollTop = log.scrollHeight;
    return bubble;
  }

  function addTextNode(parent, text) {
    var parts = String(text).split("\n");
    parts.forEach(function (part, i) {
      if (i > 0) parent.appendChild(document.createElement("br"));
      parent.appendChild(document.createTextNode(part));
    });
  }

  function showThinking() {
    var thinking = document.createElement("div");
    thinking.className = "beast-bubble beast-bot beast-thinking";
    thinking.textContent = "Thinking…";
    log.appendChild(thinking);
    log.scrollTop = log.scrollHeight;
    return thinking;
  }

  var chatHistory = [];
  var currentUser = null;
  var greeted = false;
  var learnedSummary = null;
  var learnedReady = false;
  var accountReady = !window.AstroAccount;

  function visitorName(user) {
    if (user && window.AstroAccount) return window.AstroAccount.displayName(user);
    return null;
  }

  /* Pull a name out of chat text when the visitor explicitly gives one. */
  function nameInMessage(text) {
    var m = text.match(/\bbeast\b[,!]?\s+([A-Za-z0-9_]+)/i);
    if (m && !/^(here|hi|hey|hello)$/i.test(m[1])) return m[1];
    m = text.match(/\b([A-Za-z0-9_]+)\s+here\b/i);
    if (m && !/^(hi|hey|hello|beast|i|im|i'm|here)$/i.test(m[1])) return m[1];
    return null;
  }

  function resolveVisitorName(text) {
    return nameInMessage(text) || visitorName(currentUser);
  }

  function greet(user, learnedLine) {
    var name = visitorName(user);
    var learnBit = learnedLine ? " " + learnedLine : " I study something new about the sky every day.";
    var hello = name
      ? "Hey " + name + "!" + learnBit + " Today's NASA picture is below. Ask me about a planet, a constellation, the Moon, or say 'fact'."
      : "Hey, I'm Beast!" + learnBit + " Today's NASA picture is below. Ask me about a planet, a constellation, the Moon, or say 'fact'.";
    addMessage(hello, "bot");
  }

  function tryGreet() {
    if (greeted || !accountReady || !learnedReady) return;
    greeted = true;
    greet(currentUser, learnedSummary);
    input.focus();
    showTodaysApod(false);
    scheduleApodMidnightRefresh();
  }

  function loadDailyLearning() {
    fetch("/api/beast/learned")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        learnedSummary = (data && (data.summary || (data.data && data.data.summary))) || null;
        learnedReady = true;
        tryGreet();
      })
      .catch(function () {
        learnedSummary = null;
        learnedReady = true;
        tryGreet();
      });
  }

  if (window.AstroAccount) {
    window.AstroAccount.onChange(function (user) { currentUser = user; });
    window.AstroAccount.refresh().finally(function () {
      accountReady = true;
      tryGreet();
    });
  }
  loadDailyLearning();

  function findPlanets(lower) {
    if (typeof PLANETS === "undefined") return [];
    return PLANETS.filter(function (p) { return hasWord(lower, p.name.toLowerCase()); });
  }
  function findPlanet(lower) {
    return findPlanets(lower)[0] || null;
  }
  function planetReply(p) {
    var fact = p.facts[Math.floor(Math.random() * p.facts.length)];
    return "**" + p.name + "** — " + p.highlight + "\n" +
      "Diameter: `" + p.diameter.toLocaleString() + " km` · Sun Distance: `" + p.distanceKm.toLocaleString() + "M km (" + p.distanceAu + " AU)`\n" +
      "Year: `" + p.year + "` · Day: `" + p.day + "` · Gravity: `" + p.gravity + "` · Moons: `" +
      (p.moons === 0 ? "0" : p.moons.toLocaleString()) + "` · Temp: `" + p.temp + "`\n" + fact;
  }

  function comparePlanetsReply(p1, p2) {
    var sizeRatio = (Math.max(p1.diameter, p2.diameter) / Math.min(p1.diameter, p2.diameter)).toFixed(1);
    var larger = p1.diameter >= p2.diameter ? p1.name : p2.name;
    var g1 = parseFloat(p1.gravity) || 9.8;
    var g2 = parseFloat(p2.gravity) || 9.8;
    return "**" + p1.name + " vs " + p2.name + "** (NASA Planetary Fact Sheets)\n" +
      "- **Diameter**: " + p1.name + " `" + p1.diameter.toLocaleString() + " km` vs " + p2.name + " `" + p2.diameter.toLocaleString() + " km` (" + larger + " is **" + sizeRatio + "×** wider)\n" +
      "- **Gravity**: " + p1.name + " `" + p1.gravity + "` (" + (g1 / 9.8).toFixed(2) + "g) vs " + p2.name + " `" + p2.gravity + "` (" + (g2 / 9.8).toFixed(2) + "g)\n" +
      "- **Orbit & Distance**: " + p1.name + " `" + p1.distanceAu + " AU` (`" + p1.year + "`) vs " + p2.name + " `" + p2.distanceAu + " AU` (`" + p2.year + "`)\n" +
      "- **Moons & Temp**: " + p1.name + " `" + p1.moons + " moons`, `" + p1.temp + "` · " + p2.name + " `" + p2.moons + " moons`, `" + p2.temp + "`";
  }

  function weightCalcReply(p, lower) {
    var numMatch = lower.match(/(\d+(?:\.\d+)?)\s*(kg|kilograms|lb|lbs|pounds)?/);
    var mass = numMatch ? parseFloat(numMatch[1]) : 65;
    var unit = numMatch && numMatch[2] && /lb|pound/.test(numMatch[2]) ? "lbs" : "kg";
    var g = parseFloat(p.gravity);
    if (isNaN(g)) return null;
    var factor = g / 9.81;
    var onPlanet = (mass * factor).toFixed(1);
    return "**Surface Gravity on " + p.name + "** (`" + p.gravity + "`, `" + factor.toFixed(2) + "× Earth`)\n" +
      "An object weighing **" + mass + " " + unit + "** on Earth would weigh **" + onPlanet + " " + unit + "** at " + p.name + "'s surface/1-bar reference level.";
  }

  function lightTravelReply(p) {
    var distKm = p.distanceKm * 1e6;
    var sunSec = distKm / 299792.458;
    var sunMin = (sunSec / 60).toFixed(1);
    var earthDeltaKm = Math.abs(p.distanceKm - 149.6) * 1e6;
    var earthSec = earthDeltaKm / 299792.458;
    var earthStr = earthSec < 120
      ? Math.round(earthSec) + " seconds"
      : earthSec < 3600
      ? (earthSec / 60).toFixed(1) + " minutes"
      : (earthSec / 3600).toFixed(2) + " hours";
    return "**Light-Travel Delay to " + p.name + "** (`c = 299,792 km/s`)\n" +
      "- **Sun → " + p.name + "** (" + p.distanceAu + " AU): `" + sunMin + " minutes`\n" +
      "- **Earth → " + p.name + "** (at closest opposition): `" + earthStr + "`\n" +
      "Even at the speed of light, radio commands across the solar system arrive minutes or hours after launch.";
  }

  function findEarth() {
    if (typeof PLANETS === "undefined") return null;
    return PLANETS.find(function (p) { return p.name === "Earth"; });
  }
  var FIELD_QUERIES = [
    { keys: ["diameter", "size", "big", "large", "wide"], detail: function (p) {
      var earth = findEarth(); var cmp = "";
      if (earth && p.name !== "Earth") {
        cmp = p.diameter >= earth.diameter ? " — about " + (p.diameter / earth.diameter).toFixed(1) + "x wider than Earth." : " — about " + (earth.diameter / p.diameter).toFixed(1) + "x narrower than Earth.";
      }
      return p.name + " is " + p.diameter.toLocaleString() + " km across" + cmp;
    } },
    { keys: ["distance", "far", "away", "close"], detail: function (p) { return p.name + " orbits about " + p.distanceKm.toLocaleString() + " million km from the Sun on average (" + p.distanceAu + " AU — " + p.distanceAu + "x Earth's distance from the Sun)."; } },
    { keys: ["moon", "moons"], detail: function (p) { return p.moons === 0 ? p.name + " has no confirmed moons." : p.name + " has " + p.moons.toLocaleString() + " confirmed moon" + (p.moons === 1 ? "" : "s") + "."; } },
    { keys: ["year", "years", "orbit", "orbital period"], detail: function (p) { return "A year on " + p.name + " (one full orbit of the Sun) takes " + p.year + "."; } },
    { keys: ["day", "days", "rotation", "spin", "rotate"], detail: function (p) { return "A day on " + p.name + " (one full spin) takes " + p.day + "."; } },
    { keys: ["temperature", "temp", "hot", "cold"], detail: function (p) { return "Surface temperatures on " + p.name + " range " + p.temp + "."; } },
    { keys: ["gravity", "weight", "heavy"], detail: function (p) {
      var g = parseFloat(p.gravity); var cmp = p.name !== "Earth" && !isNaN(g) ? " — about " + (g / 9.8).toFixed(1) + "x Earth's gravity." : "";
      return "Gravity on " + p.name + " is " + p.gravity + cmp;
    } },
    { keys: ["type", "rocky", "gas giant", "made of"], detail: function (p) {
      var article = /^[aeiou]/i.test(p.type) ? "an" : "a";
      return p.name + " is " + article + " " + p.type + " planet (" + p.tag + ").";
    } }
  ];
  function fieldReply(p, lower) {
    if (/\b(light\s*travel|light\s*time|how long.*light|radio signal|ping)\b/.test(lower)) {
      return lightTravelReply(p);
    }
    if (/\b(weigh|weight)\b/.test(lower)) {
      return weightCalcReply(p, lower);
    }
    var hit = FIELD_QUERIES.find(function (fq) { return fq.keys.some(function (k) { return hasWord(lower, k); }); });
    return hit ? hit.detail(p) : null;
  }

  function findConstellation(lower) {
    if (typeof CONSTELLATIONS === "undefined") return null;
    return CONSTELLATIONS.find(function (c) { return hasWord(lower, c.name.toLowerCase()); });
  }
  function constellationReply(c) {
    return "**" + c.name + "** (*" + c.latin + "*) — best seen in " + c.season + ", " + c.hemisphere.toLowerCase() + " skies.\n" +
      "**How to find it**: " + c.find + "\n" + c.myth;
  }

  function randomFact() {
    if (typeof FACTS === "undefined") return null;
    var f = FACTS[Math.floor(Math.random() * FACTS.length)];
    return "(" + f.cat + ") " + f.text;
  }

  function moonReply() {
    if (typeof moonPhaseFraction !== "function") return "Check the Moon page for tonight's phase.";
    var frac = moonPhaseFraction(new Date());
    var name = moonPhaseName(frac);
    var illum = Math.round(moonIllumination(frac) * 100);
    var cycleDays = (frac * 29.530589).toFixed(1);
    var daysToFull = frac <= 0.5 ? ((0.5 - frac) * 29.530589).toFixed(1) : ((1.5 - frac) * 29.530589).toFixed(1);
    return "**Tonight's Moon**: **" + name + "** (`" + illum + "% illuminated`)\n" +
      "Lunar cycle age: `" + cycleDays + " / 29.5 days` · Next Full Moon in ~`" + daysToFull + " days`.\nCheck the Moon page to preview any past or future date.";
  }

  function isGreeting(lower) {
    return hasWord(lower, "hi") || hasWord(lower, "hello") || hasWord(lower, "hey");
  }
  function greetingReply(text, lower) {
    var mentionsBeast = hasWord(lower, "beast");
    var isHere = hasWord(lower, "here");
    if (!isGreeting(lower) && !mentionsBeast && !isHere) return null;
    var name = resolveVisitorName(text);
    if (name) return "Hey " + name + "! Good to have you here. Ask me about a planet, a constellation, the Moon, or say 'fact'.";
    if (isGreeting(lower) || mentionsBeast) return "Hey! I'm Beast — good to see you. Ask me about a planet, a constellation, the Moon, or say 'fact'.";
    return null;
  }

  var REPLIES = [
    { match: ["your name", "who are you"], reply: "I'm Beast! I answer from the same real numbers this site is built on, not made-up ones." },
    { match: ["quiz"], reply: "Head to the Quiz page — four levels, Stargazer through Astronomer, with 10 questions in each level." },
    { match: ["satellite"], reply: "A satellite is anything that orbits something else. The Moon is Earth's natural one; the ISS, Hubble and thousands of Starlinks are artificial ones. Geostationary satellites orbit once per day, so they hover over the same spot." },
    { match: ["iss", "space station"], reply: "The International Space Station orbits about 400 km up, circling Earth every 90 minutes at 28,000 km/h. Its crew sees 16 sunrises a day. Astronauts float because they're always falling around Earth, not because there's no gravity." },
    { match: ["spacex", "falcon", "rocket"], reply: "Rockets work by Newton's third law: throw gas down fast, get pushed up. SpaceX's Falcon 9 was the first orbital rocket to land and fly again, which slashed launch costs. Starship aims to be fully reusable." },
    { match: ["voyager"], reply: "Voyager 1 and 2 launched in 1977 and are now over 24 billion km away — the most distant human-made objects. Both carry golden records with sounds and images of Earth, just in case anyone ever finds them." },
    { match: ["hubble"], reply: "Hubble has orbited Earth since 1990, staring at visible and ultraviolet light above the atmosphere's blur. Its Deep Field images showed that a tiny dark patch of sky holds thousands of galaxies." },
    { match: ["solar system"], reply: "Our solar system is the Sun plus everything held by its gravity: 8 planets, their moons, dwarf planets like Pluto, and countless asteroids and comets — formed about 4.6 billion years ago." },
    { match: ["black hole", "blackhole"], reply: "A black hole is a region of space where gravity is so strong that nothing, not even light, can escape. They form when a massive star runs out of fuel and collapses in on itself." },
    { match: ["comet"], reply: "Comets are icy leftovers from the early solar system. As they swing close to the Sun the ice heats up and streams away, forming the glowing tail you see pointing away from the Sun." },
    { match: ["asteroid"], reply: "Asteroids are rocky leftovers from the solar system's formation, too small to become planets. Most orbit in the asteroid belt, between Mars and Jupiter." },
    { match: ["meteor", "shooting star"], reply: "A meteor is the streak of light you see when a bit of space rock or dust burns up in Earth's atmosphere. A piece that survives to the ground is called a meteorite." },
    { match: ["galaxy", "milky way"], reply: "A galaxy is a huge collection of stars, gas, and dust held together by gravity. We live in the Milky Way, home to somewhere between 100 and 400 billion stars." },
    { match: ["star"], reply: "Stars are giant balls of gas — mostly hydrogen — held together by their own gravity. They shine because nuclear fusion in their core turns hydrogen into helium, releasing huge amounts of light and heat." },
    { match: ["light year", "lightyear"], reply: "A light year is a unit of distance, not time — how far light travels in one year, about 9.46 trillion km." },
    { match: ["eclipse"], reply: "A solar eclipse happens when the Moon passes between the Sun and Earth, blocking its light. A lunar eclipse happens when Earth passes between the Sun and Moon instead, casting Earth's shadow on the Moon." },
    { match: ["sun"], reply: "The Sun is a star — the closest one to Earth, about 150 million km away. About 1.3 million Earths could fit inside it, and its gravity holds the whole solar system in orbit." },
    { match: ["telescope"], reply: "Telescopes like Hubble and the James Webb Space Telescope collect far more light than an eye can, which is what lets them see objects that are impossibly faint and distant." },
    { match: ["jwst", "james webb", "webb"], reply: "The James Webb Space Telescope sees infrared light from L2, 1.5 million km from Earth. That lets it look through dust and back toward some of the first galaxies." },
    { match: ["exoplanet"], reply: "An exoplanet orbits a star other than the Sun. Thousands are confirmed. The habitable zone is where liquid water could exist — atmosphere still decides if it actually does." },
    { match: ["parsec"], reply: "A parsec is about 3.26 light-years — the distance where a star shifts by one arcsecond as Earth orbits. It's the unit astronomers actually use; Han Solo misused it in Star Wars." },
    { match: ["redshift", "expanding universe"], reply: "Redshift is expanding space stretching light to longer wavelengths as it travels. The farther a galaxy, the faster it recedes and the redder it looks — that's the evidence that the universe is expanding." },
    { match: ["kuiper belt", "oort cloud"], reply: "The Kuiper Belt is a doughnut of icy bodies beyond Neptune — Pluto's home. Farther out, the spherical Oort Cloud of frozen leftovers stretches maybe a light-year from the Sun and is the source of long-period comets." },
    { match: ["habitable zone", "goldilocks"], reply: "A star's habitable zone is the orbital band where liquid water could exist on a surface. It's a rough guide — Venus sits near ours but is a furnace, while icy moons with underground oceans may host life far outside it." },
    { match: ["summer triangle", "orion", "constellation"], reply: "Ask me about any constellation by name — Orion the hunter, Ursa Major, Cassiopeia, Scorpius and more are on my Constellations page, each with its myth and the season to spot it." },
    { match: ["dark matter"], reply: "Dark matter does not give off light we can see, but its gravity holds galaxies together. Most of the mass in a galaxy is this unseen stuff." },
    { match: ["dark energy"], reply: "Dark energy is the name for whatever is making the universe's expansion speed up. We measure it. We do not yet know what it is." },
    { match: ["neutron star", "pulsar"], reply: "A neutron star packs more mass than the Sun into a city-sized sphere about 20 km across. A sugar-cube of it would weigh a billion tonnes. Pulsars are neutron stars that sweep radio beams past us as they spin, hundreds of times a second." },
    { match: ["supernova"], reply: "A supernova is the explosive death of a star. Type Ia happens when a white dwarf steals too much matter; core-collapse when a giant star runs out of fuel. For weeks one can outshine its entire galaxy — and it forges most of the heavy elements." },
    { match: ["white dwarf"], reply: "A white dwarf is the dense leftover core of a sun-like star: roughly a Sun's mass squeezed into an Earth-sized ball, held up by quantum pressure rather than fire. It will slowly cool for trillions of years." },
    { match: ["red giant", "sun die", "death of the sun"], reply: "In about 5 billion years the Sun will swell into a red giant, possibly engulfing Earth, then shed its outer layers and settle down as a white dwarf. Nothing to worry about this afternoon." },
    { match: ["aurora", "northern lights"], reply: "Auroras happen when charged particles from the Sun funnel down Earth's magnetic field lines and smack into air molecules, which glow green and red. On Jupiter and Saturn they're bigger and often invisible to us." },
    { match: ["gravity"], reply: "Gravity pulls every mass toward every other mass. Newton described the force; Einstein showed it's actually curved spacetime. It's the weakest force in nature but wins at large distances, which is why it rules the universe." },
    { match: ["orbit", "why don't planets fall"], reply: "An orbit is falling and missing. The Moon falls toward Earth constantly but moves sideways so fast it keeps missing. That balance between forward speed and gravitational pull is what keeps every planet, moon and satellite in place." },
    { match: ["pluto", "dwarf planet"], reply: "Pluto was reclassified as a dwarf planet in 2006 because it hasn't cleared its neighbourhood of other icy bodies — that's the rule Pluto broke, not size alone. It has five moons and a heart-shaped nitrogen glacier." },
    { match: ["europa", "enceladus", "ocean moon"], reply: "Europa hides a salty ocean under its icy crust, and Enceladus sprays that ocean into space from cracks at its pole. Both are top targets in the search for life — NASA's Europa Clipper is on its way." },
    { match: ["titan"], reply: "Titan is Saturn's biggest moon and the only body besides Earth with stable liquid on its surface — rivers and lakes of methane under an orange nitrogen haze. Its gravity is so low you could fly there by flapping strapped-on wings." },
    { match: ["mars colon", "live on mars", "settle mars"], reply: "Mars settlement faces real problems: no magnetic field, thin carbon-dioxide air, perchlorate-laced soil and half of Earth's sunlight. Hard, not impossible — which is exactly why people keep studying it." },
    { match: ["alien", "extraterrestrial", "life out there"], reply: "No life has been confirmed anywhere but Earth. But water, organic molecules and habitable-zone planets turn out to be everywhere — so the search continues carefully among thousands of worlds." },
    { match: ["artemis", "gateway", "chandrayaan"], reply: "**Artemis & Chandrayaan** focus on the Moon's south polar region, where permanently shadowed craters trap ancient water ice vital for propellant and life support. Explore active missions in our **Observatory** page." },
    { match: ["bortle", "light pollution", "binocular", "observing"], reply: "Under **Bortle 7–9** city skies you can still spot Jupiter's moons, Saturn's rings, and Orion's Trapezium. Step to **Bortle 4** or darker with 10×50 binoculars and 25 minutes of dark adaptation to see Andromeda and Milky Way dust lanes." },
    { match: ["spectral", "o b a f g k m", "o-type", "red dwarf"], reply: "Stars follow **O-B-A-F-G-K-M** from hot blue giants (30,000+ K) to cool red dwarfs (~3,000 K). Our Sun is a yellow **G2V** star at ~5,772 K; over 75% of Milky Way stars are long-lived M-type red dwarfs." },
    { match: ["observatory", "learn", "astronomy"], reply: "Open the **Observatory Field Manual** (`observatory.html`) — active space missions (JWST, Voyager, Europa Clipper), stellar spectral classes, Bortle observing scales, and 8 astrophysics chapters." },
    { match: ["nasa"], reply: "NASA is the USA's space agency — running missions from Apollo and Mars Perseverance to Europa Clipper and the James Webb Space Telescope. Every planetary measurement in Beast comes from NASA's planetary fact sheets." },
    { match: ["bye"], reply: "Clear skies!" }
  ];
  var DEFAULT_REPLY = "Not sure about that one — try comparing two planets (e.g. 'Compare Earth and Mars'), asking for weight on Jupiter, light travel to Saturn, Orion, tonight's Moon, or open Observatory.";

  function ruleReply(text) {
    var lower = text.toLowerCase();
    var matchedPlanets = findPlanets(lower);
    if (matchedPlanets.length >= 2) {
      return { text: comparePlanetsReply(matchedPlanets[0], matchedPlanets[1]), planet: matchedPlanets[0] };
    }
    if (matchedPlanets.length === 1) {
      return { text: fieldReply(matchedPlanets[0], lower) || planetReply(matchedPlanets[0]), planet: matchedPlanets[0] };
    }
    var constellation = findConstellation(lower);
    if (constellation) return { text: constellationReply(constellation), planet: null };
    if (hasWord(lower, "moon")) return { text: moonReply(), planet: null };
    if (hasWord(lower, "fact") || hasWord(lower, "random")) {
      var f = randomFact();
      if (f) return { text: f, planet: null };
    }
    var greet = greetingReply(text, lower);
    if (greet) return { text: greet, planet: null };
    var hit = REPLIES.find(function (r) { return r.match.some(function (phrase) { return hasWord(lower, phrase); }); });
    return hit ? { text: hit.reply, planet: null } : null;
  }

  var BEAST_SERVER_URL = "/api/beast";
  var OLLAMA_TIMEOUT_MS = 30000;
  function askOllama(text) {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, OLLAMA_TIMEOUT_MS);
    return fetch(BEAST_SERVER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        history: chatHistory.slice(-6),
        visitor: resolveVisitorName(text) || null,
        page: (window.location && window.location.pathname) || "beast.html"
      }),
      signal: controller.signal
    })
      .then(function (resp) { if (!resp.ok) throw new Error("Beast server HTTP " + resp.status); return resp.json(); })
      .then(function (data) { var reply = (data.reply || (data.data && data.data.reply) || "").trim(); return reply || null; })
      .catch(function () { return null; })
      .finally(function () { clearTimeout(timer); });
  }

  var APOD_TIMEOUT_MS = 15000;
  var APOD_CACHE_KEY = "cosmos_beast_apod_v1";
  var apodBubbleEl = null;
  var apodDateShown = null;
  var apodLoading = false;
  var apodMidnightTimer = null;
  var APOD_PHRASES = ["picture of the day", "photo of the day", "apod", "space picture", "nasa picture", "today's picture"];
  var APOD_REFRESH_PHRASES = ["refresh picture", "refresh apod", "new picture", "update picture", "reload picture"];

  function pad2(n) { return n < 10 ? "0" + n : String(n); }
  function todayDateString() { var d = new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function isApodRequest(lower) { return APOD_PHRASES.some(function (phrase) { return hasWord(lower, phrase); }); }
  function isApodRefreshRequest(lower) { return APOD_REFRESH_PHRASES.some(function (phrase) { return hasWord(lower, phrase); }); }

  function readApodCache() {
    try {
      var raw = localStorage.getItem(APOD_CACHE_KEY);
      if (!raw) return null;
      var cached = JSON.parse(raw);
      if (cached && cached.date === todayDateString()) return cached;
    } catch (err) {}
    return null;
  }
  function writeApodCache(result) {
    try { localStorage.setItem(APOD_CACHE_KEY, JSON.stringify({ date: result.date || todayDateString(), text: result.text, image: result.image || null })); } catch (err) {}
  }
  /* The picture comes from the site's own server (/api/beast/apod),
     which fetches NASA once per day server-side and caches it. This
     used to call api.nasa.gov directly with the public DEMO_KEY, which
     ran out of requests and showed "couldn't reach NASA" — the server
     route shares one fetch across every visitor instead. */
  function parseApodPayload(data) {
    var title = data.title || "NASA's Astronomy Picture of the Day";
    var text = title + (data.date ? " (" + data.date + ")" : "") + "\n" + (data.summary || "");
    return {
      date: data.date || todayDateString(),
      text: text,
      image: data.url || null
    };
  }
  function fetchApodFromServer() {
    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, APOD_TIMEOUT_MS);
    return fetch("/api/beast/apod", { signal: controller.signal })
      .then(function (resp) { if (!resp.ok) throw new Error("Beast server HTTP " + resp.status); return resp.json(); })
      .then(function (payload) { return parseApodPayload((payload && payload.data) || {}); })
      .catch(function () { return { date: todayDateString(), text: "Couldn't reach today's NASA picture right now — try again in a bit.", image: null }; })
      .finally(function () { clearTimeout(timer); });
  }
  function fetchApod(forceRefresh) {
    if (!forceRefresh) {
      var cached = readApodCache();
      if (cached && (cached.image || cached.text)) return Promise.resolve(cached);
    }
    return fetchApodFromServer().then(function (result) {
      if (result.image) writeApodCache(result);
      return result;
    });
  }
  function renderApodBubble(result) {
    if (!apodBubbleEl) {
      apodBubbleEl = document.createElement("div");
      apodBubbleEl.className = "beast-bubble beast-bot beast-apod-card";
      log.appendChild(apodBubbleEl);
    }
    apodBubbleEl.replaceChildren();
    var head = document.createElement("div");
    head.className = "beast-apod-head";
    var label = document.createElement("span");
    label.className = "beast-apod-label";
    label.textContent = "Picture of the day · " + (result.date || todayDateString());
    var refreshBtn = document.createElement("button");
    refreshBtn.type = "button";
    refreshBtn.className = "beast-apod-refresh";
    refreshBtn.textContent = "Refresh";
    refreshBtn.addEventListener("click", function () { showTodaysApod(true); });
    head.append(label, refreshBtn);
    apodBubbleEl.appendChild(head);
    var body = document.createElement("div");
    body.className = "beast-apod-body";
    addTextNode(body, result.text);
    apodBubbleEl.appendChild(body);
    if (result.image) {
      var img = document.createElement("img");
      img.src = result.image;
      img.alt = "NASA Astronomy Picture of the Day";
      img.className = "beast-apod-img";
      img.loading = "lazy";
      apodBubbleEl.appendChild(img);
    }
    apodDateShown = result.date || todayDateString();
    log.scrollTop = log.scrollHeight;
  }
  function showTodaysApod(forceRefresh) {
    if (apodLoading) return Promise.resolve();
    apodLoading = true;
    if (!forceRefresh && apodBubbleEl && apodDateShown === todayDateString()) { apodLoading = false; return Promise.resolve(); }
    var thinking = apodBubbleEl ? null : showThinking();
    return fetchApod(forceRefresh).then(function (result) { if (thinking) thinking.remove(); renderApodBubble(result); }).finally(function () { apodLoading = false; });
  }
  function msUntilNextMidnight() {
    var now = new Date(); var next = new Date(now); next.setHours(24, 0, 0, 0);
    return Math.max(1000, next.getTime() - now.getTime() + 1000);
  }
  function scheduleApodMidnightRefresh() {
    if (apodMidnightTimer) clearTimeout(apodMidnightTimer);
    apodMidnightTimer = setTimeout(function () { showTodaysApod(true).finally(scheduleApodMidnightRefresh); }, msUntilNextMidnight());
  }
  function maybeRefreshApodForNewDay() { if (apodDateShown !== todayDateString()) showTodaysApod(true); }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") maybeRefreshApodForNewDay(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    addMessage(text, "user");
    chatHistory.push({ role: "user", content: text });
    input.value = "";
    var lower = text.toLowerCase();
    if (isApodRequest(lower) || isApodRefreshRequest(lower)) { showTodaysApod(isApodRefreshRequest(lower)); return; }
    function finishReply(reply, planetRef) {
      addMessage(reply, "bot", null, planetRef || null);
      chatHistory.push({ role: "assistant", content: reply });
      if (window.ExplainVoices && window.ExplainVoices.isExplain(text)) {
        window.ExplainVoices.forChat(text, reply).forEach(function (line) {
          addMessage(line.text, "bot");
        });
      }
    }
    var matched = ruleReply(text);
    if (!matched && window.ExplainVoices && window.ExplainVoices.isExplain(text)) {
      matched = {
        text: "Beast: point me at a planet, mission, or sky phenomenon and I will keep NASA's canonical numbers. Axiom and the helper will translate the same idea into steps.",
        planet: null
      };
    }
    if (matched) {
      finishReply(matched.text, matched.planet);
      return;
    }
    var thinking = showThinking();
    askOllama(text).then(function (ollamaReply) {
      thinking.remove();
      finishReply(ollamaReply || DEFAULT_REPLY, null);
    });
  });
})();
