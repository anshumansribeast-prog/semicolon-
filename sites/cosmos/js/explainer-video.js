/* ===================================================================
   explainer-video.js — Playable interactive animated video guide
   Embedded into Cosmos About & Observatory pages so visitors immediately
   understand Cosmos, scale, gravity, and how it connects to Semicolon.
   =================================================================== */

(function () {
  "use strict";

  var mounts = document.querySelectorAll("[data-cosmos-video]");
  if (!mounts.length) return;

  var CHAPTERS = [
    {
      id: "welcome",
      title: "01 · Welcome to Cosmos",
      duration: 12,
      caption: "Cosmos turns astronomy into an interactive night school: real NASA planet numbers, live Moon phases, constellations, and a 3D spacecraft you pilot yourself.",
      draw: function (ctx, w, h, t) {
        // Deep nebula background + rotating star rings
        ctx.fillStyle = "#07040d";
        ctx.fillRect(0, 0, w, h);

        var grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, w * 0.52);
        grad.addColorStop(0, "rgba(196, 161, 255, 0.25)");
        grad.addColorStop(0.55, "rgba(232, 196, 122, 0.10)");
        grad.addColorStop(1, "rgba(5, 3, 8, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Stars
        for (var i = 0; i < 65; i++) {
          var sx = ((i * 137.5) % w);
          var sy = ((i * 73.1 + t * 8) % h);
          ctx.fillStyle = i % 5 === 0 ? "#e8c47a" : "#f4efe6";
          ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i));
          ctx.beginPath();
          ctx.arc(sx, sy, (i % 3) + 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Center Sun + Orbiting Planet + Craft
        ctx.strokeStyle = "rgba(232, 196, 122, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, 86, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#ffb347";
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, 24, 0, Math.PI * 2);
        ctx.fill();

        var px = w * 0.5 + Math.cos(t * 1.1) * 86;
        var py = h * 0.5 + Math.sin(t * 1.1) * 86;
        ctx.fillStyle = "#7eb8ff";
        ctx.beginPath();
        ctx.arc(px, py, 11, 0, Math.PI * 2);
        ctx.fill();

        // Title watermark in video
        ctx.fillStyle = "#f4efe6";
        ctx.font = "600 18px Outfit, sans-serif";
        ctx.fillText("COSMOS · Interactive Night School", 26, 38);
      }
    },
    {
      id: "scale",
      title: "02 · True Scale & Orbits",
      duration: 12,
      caption: "Mercury races around the Sun in 88 days while Jupiter dwarfs Earth more than 11 times across. Use True Scale mode or fly between worlds in 3D.",
      draw: function (ctx, w, h, t) {
        ctx.fillStyle = "#080510";
        ctx.fillRect(0, 0, w, h);

        var cx = w * 0.16;
        var cy = h * 0.5;

        // Glowing Sun edge
        ctx.fillStyle = "#ff9a3c";
        ctx.beginPath();
        ctx.arc(cx - 50, cy, 78, 0, Math.PI * 2);
        ctx.fill();

        var planets = [
          { name: "Mercury", r: 4, x: 0.30, c: "#b7b2aa" },
          { name: "Venus", r: 7, x: 0.40, c: "#e8c47a" },
          { name: "Earth", r: 8, x: 0.51, c: "#4d9be6" },
          { name: "Mars", r: 5, x: 0.61, c: "#e0714f" },
          { name: "Jupiter", r: 28, x: 0.76, c: "#e3b98f" },
          { name: "Saturn", r: 23, x: 0.90, c: "#ead39c", ring: true }
        ];

        planets.forEach(function (p, idx) {
          var bob = Math.sin(t * 1.8 + idx) * 6;
          var px = w * p.x;
          var py = cy + bob;
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fill();

          if (p.ring) {
            ctx.strokeStyle = "rgba(234, 211, 156, 0.7)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.ellipse(px, py, p.r * 1.8, p.r * 0.5, -0.25, 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.fillStyle = "#b7a99a";
          ctx.font = "500 12px Outfit, sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(p.name, px, py + p.r + 22);
        });
        ctx.textAlign = "left";
        ctx.fillStyle = "#e8c47a";
        ctx.font = "600 16px Outfit, sans-serif";
        ctx.fillText("Relative Planetary Diameters (NASA Fact Sheets)", 26, 36);
      }
    },
    {
      id: "gravity",
      title: "03 · Light & Gravity",
      duration: 12,
      caption: "Light travels at 300,000 km/s—meaning sunlight takes 8 minutes to reach Earth. Gravity curves space so orbits keep missing the ground.",
      draw: function (ctx, w, h, t) {
        ctx.fillStyle = "#06040b";
        ctx.fillRect(0, 0, w, h);

        // Spacetime grid lines curved around center mass
        ctx.strokeStyle = "rgba(126, 184, 255, 0.24)";
        ctx.lineWidth = 1;
        for (var gx = 40; gx < w; gx += 48) {
          ctx.beginPath();
          for (var gy = 20; gy <= h - 20; gy += 12) {
            var dx = gx - w * 0.5;
            var dy = gy - h * 0.5;
            var dist = Math.sqrt(dx * dx + dy * dy) + 18;
            var pull = 620 / dist;
            var wx = gx - (dx / dist) * pull * 0.35;
            var wy = gy - (dy / dist) * pull * 0.35;
            if (gy === 20) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
          ctx.stroke();
        }

        // Photon pulse wave
        var pulseR = ((t * 55) % 210) + 12;
        ctx.strokeStyle = "rgba(232, 196, 122, " + (1 - pulseR / 225) + ")";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, pulseR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#e8c47a";
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#f4efe6";
        ctx.font = "600 16px Outfit, sans-serif";
        ctx.fillText("Spacetime Curvature & Photon Travel (c = 299,792 km/s)", 26, 36);
      }
    },
    {
      id: "semicolon",
      title: "04 · Cosmos ↔ Semicolon Bridge",
      duration: 12,
      caption: "Every world in Cosmos connects directly to a programming idea in Semicolon—explore planets in 3D, then inspect loops, functions, and APIs with Axiom.",
      draw: function (ctx, w, h, t) {
        ctx.fillStyle = "#06040c";
        ctx.fillRect(0, 0, w, h);

        // Left: Cosmos Planet
        ctx.fillStyle = "#4d9be6";
        ctx.beginPath();
        ctx.arc(w * 0.25, h * 0.52, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#e8c47a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(w * 0.25, h * 0.52, 68, 22, -0.25, 0, Math.PI * 2);
        ctx.stroke();

        // Data packets moving from Cosmos to Semicolon
        for (var i = 0; i < 5; i++) {
          var prog = ((t * 0.6 + i * 0.2) % 1);
          var x = w * 0.34 + prog * (w * 0.32);
          var y = h * 0.52 + Math.sin(prog * Math.PI * 2) * 14;
          ctx.fillStyle = i % 2 === 0 ? "#e8c47a" : "#c4a1ff";
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }

        // Right: Semicolon Code Card
        var bx = w * 0.66;
        var by = h * 0.30;
        ctx.fillStyle = "#140e1c";
        ctx.strokeStyle = "rgba(196, 161, 255, 0.5)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(bx, by, w * 0.26, h * 0.44, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#c4a1ff";
        ctx.font = "700 18px monospace";
        ctx.fillText("; Semicolon AI", bx + 16, by + 32);
        ctx.fillStyle = "#e6dcff";
        ctx.font = "13px monospace";
        ctx.fillText("def orbit(r, v):", bx + 16, by + 64);
        ctx.fillText("  return v*v / r", bx + 16, by + 86);

        ctx.fillStyle = "#f4efe6";
        ctx.font = "600 16px Outfit, sans-serif";
        ctx.fillText("Fly in Cosmos 3D · Build & Chat in Semicolon", 26, 36);
      }
    }
  ];

  mounts.forEach(function (root) {
    var activeIdx = 0;
    var playing = false;
    var elapsed = 0;
    var lastTs = 0;
    var raf = 0;

    root.innerHTML =
      '<div class="video-player-card">' +
        '<div class="video-stage">' +
          '<canvas class="video-canvas" width="760" height="320" aria-label="Cosmos interactive explainer video"></canvas>' +
          '<button type="button" class="video-overlay-play" aria-label="Play walkthrough video">▶ Watch Interactive Walkthrough</button>' +
        '</div>' +
        '<div class="video-caption-bar" data-video-caption></div>' +
        '<div class="video-controls">' +
          '<button type="button" class="btn btn-primary video-play-btn" style="padding:8px 16px;font-size:.84rem;">▶ Play</button>' +
          '<input type="range" class="video-scrubber" min="0" max="12" step="0.1" value="0" aria-label="Video timeline">' +
          '<span class="video-time" data-video-time>00:00 / 00:12</span>' +
        '</div>' +
        '<div class="video-chapters" data-video-chapters></div>' +
      '</div>';

    var canvas = root.querySelector(".video-canvas");
    var ctx = canvas.getContext("2d");
    var overlayBtn = root.querySelector(".video-overlay-play");
    var playBtn = root.querySelector(".video-play-btn");
    var scrubber = root.querySelector(".video-scrubber");
    var timeEl = root.querySelector("[data-video-time]");
    var captionEl = root.querySelector("[data-video-caption]");
    var chaptersEl = root.querySelector("[data-video-chapters]");

    function renderChapterButtons() {
      chaptersEl.innerHTML = "";
      CHAPTERS.forEach(function (ch, idx) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "chip" + (idx === activeIdx ? " is-active" : "");
        b.textContent = ch.title;
        b.setAttribute("aria-pressed", idx === activeIdx ? "true" : "false");
        b.addEventListener("click", function () {
          activeIdx = idx;
          elapsed = 0;
          syncUI();
          drawFrame();
        });
        chaptersEl.appendChild(b);
      });
    }

    function fmt(sec) {
      var s = Math.floor(sec);
      return "00:" + (s < 10 ? "0" + s : String(s));
    }

    function syncUI() {
      var ch = CHAPTERS[activeIdx];
      scrubber.max = String(ch.duration);
      scrubber.value = String(elapsed.toFixed(1));
      timeEl.textContent = fmt(elapsed) + " / " + fmt(ch.duration);
      captionEl.textContent = ch.caption;
      playBtn.textContent = playing ? "⏸ Pause" : "▶ Play";
      overlayBtn.style.display = playing ? "none" : "inline-flex";
      renderChapterButtons();
    }

    function drawFrame() {
      var ch = CHAPTERS[activeIdx];
      ch.draw(ctx, canvas.width, canvas.height, elapsed);
    }

    function loop(ts) {
      if (!playing) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min((ts - lastTs) / 1000, 0.1);
      lastTs = ts;
      elapsed += dt;
      var ch = CHAPTERS[activeIdx];
      if (elapsed >= ch.duration) {
        activeIdx = (activeIdx + 1) % CHAPTERS.length;
        elapsed = 0;
      }
      scrubber.value = String(elapsed.toFixed(1));
      timeEl.textContent = fmt(elapsed) + " / " + fmt(ch.duration);
      drawFrame();
      raf = requestAnimationFrame(loop);
    }

    function togglePlay() {
      playing = !playing;
      lastTs = 0;
      syncUI();
      if (playing) raf = requestAnimationFrame(loop);
      else cancelAnimationFrame(raf);
    }

    playBtn.addEventListener("click", togglePlay);
    overlayBtn.addEventListener("click", togglePlay);
    scrubber.addEventListener("input", function () {
      elapsed = parseFloat(scrubber.value) || 0;
      timeEl.textContent = fmt(elapsed) + " / " + fmt(CHAPTERS[activeIdx].duration);
      drawFrame();
    });

    syncUI();
    drawFrame();
  });
})();
