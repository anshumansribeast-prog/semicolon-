/* ===================================================================
   semicolon-video.js — Playable interactive animated walkthrough player
   Embedded into Semicolon About & Learn pages.
   =================================================================== */

(function () {
  "use strict";

  var mounts = document.querySelectorAll("[data-semicolon-video]");
  if (!mounts.length) return;

  var CHAPTERS = [
    {
      id: "why",
      title: "01 · Why Semicolon Exists",
      duration: 12,
      caption: "Real programming means reading error messages and fixing broken code—not copying lines blindly. Every track teaches why code works and how to debug it.",
      draw: function (ctx, w, h, t) {
        ctx.fillStyle = "#0b1220";
        ctx.fillRect(0, 0, w, h);

        // Code editor card
        ctx.fillStyle = "#111a2e";
        ctx.strokeStyle = "#2b3b5c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(40, 48, w * 0.44, h - 96, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#94a3b8";
        ctx.font = "600 13px monospace";
        ctx.fillText("main.py", 58, 76);

        ctx.fillStyle = "#e2e8f0";
        ctx.font = "14px monospace";
        ctx.fillText("score = input('Score: ')", 58, 114);

        var fixed = t > 5.5;
        ctx.fillStyle = fixed ? "#4ade80" : "#f87171";
        ctx.fillText(fixed ? "print(int(score) + 10)" : "print(score + 10)  # TypeError!", 58, 146);

        // Right card: Live output / explanation
        ctx.fillStyle = "#111a2e";
        ctx.strokeStyle = fixed ? "#22c55e" : "#ef4444";
        ctx.beginPath();
        ctx.roundRect(w * 0.52, 48, w * 0.43, h - 96, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = fixed ? "#4ade80" : "#fca5a5";
        ctx.font = "600 14px monospace";
        ctx.fillText(fixed ? "✓ Output: 52" : "✗ TypeError: str + int", w * 0.52 + 20, 96);
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "13px sans-serif";
        ctx.fillText(
          fixed ? "Converted string input with int()." : "input() always returns text!",
          w * 0.52 + 20,
          132
        );

        ctx.fillStyle = "#ffffff";
        ctx.font = "700 16px sans-serif";
        ctx.fillText("Semicolon · Learn by Fixing Real Errors", 40, 32);
      }
    },
    {
      id: "loops",
      title: "02 · Variables & Loops in Motion",
      duration: 12,
      caption: "Variables are labelled boxes holding changing values, and loops repeat instructions step by step until a condition finishes.",
      draw: function (ctx, w, h, t) {
        ctx.fillStyle = "#0b1220";
        ctx.fillRect(0, 0, w, h);

        var step = Math.floor((t * 1.1) % 5) + 1;
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 16px sans-serif";
        ctx.fillText("Animated Loop Trace: for i in range(1, 6)", 40, 34);

        // Variable boxes
        var boxes = [
          { label: "i (counter)", val: String(step), color: "#3b82f6" },
          { label: "total", val: String((step * (step + 1)) / 2), color: "#10b981" },
          { label: "status", val: step === 5 ? "'done'" : "'running'", color: "#f59e0b" }
        ];

        boxes.forEach(function (b, idx) {
          var bx = 46 + idx * 240;
          var by = 82;
          ctx.fillStyle = "#152038";
          ctx.strokeStyle = b.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(bx, by, 210, 128, 12);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#94a3b8";
          ctx.font = "600 13px monospace";
          ctx.fillText(b.label, bx + 18, by + 32);

          ctx.fillStyle = "#ffffff";
          ctx.font = "700 30px monospace";
          ctx.fillText(b.val, bx + 18, by + 84);
        });

        // Progress bar at bottom
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(46, 245, w - 92, 16);
        ctx.fillStyle = "#3b82f6";
        ctx.fillRect(46, 245, ((w - 92) * step) / 5, 16);
      }
    },
    {
      id: "ai",
      title: "03 · Claude-Style Axiom & Knowledge Engine",
      duration: 12,
      caption: "Axiom writes in calm Claude style, grounds every reply in Semicolon's 10 curriculum tracks, and renders live HTML/CSS/JS Artifacts side-by-side.",
      draw: function (ctx, w, h, t) {
        ctx.fillStyle = "#191816";
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = "#f0ede6";
        ctx.font = "700 16px Georgia, serif";
        ctx.fillText("Axiom · Semicolon Knowledge + Live Artifacts", 40, 34);

        // User card (warm parchment)
        ctx.fillStyle = "#2a2824";
        ctx.strokeStyle = "#444038";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(w - 390, 58, 340, 50, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f0ede6";
        ctx.font = "13px sans-serif";
        ctx.fillText("Build Saturn's rings in CSS Grid!", w - 372, 88);

        // Knowledge grounding pills
        var pulse = Math.floor(t * 2) % 3;
        var nodes = ["Semicolon Knowledge", "Traceback Debugger", "Beast × Cosmos"];
        nodes.forEach(function (n, idx) {
          var nx = 46 + idx * 240;
          ctx.fillStyle = idx === pulse ? "#c96442" : "#22211e";
          ctx.strokeStyle = "#c96442";
          ctx.beginPath();
          ctx.roundRect(nx, 126, 214, 38, 999);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.font = "600 12px sans-serif";
          ctx.fillText(n, nx + 24, 150);
        });

        // Split response + Artifact preview
        ctx.fillStyle = "#22211e";
        ctx.strokeStyle = "#32302b";
        ctx.beginPath();
        ctx.roundRect(46, 184, 390, 120, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#da7756";
        ctx.font = "700 13px sans-serif";
        ctx.fillText("✦ Axiom · Matched CSS Box Model", 64, 212);
        ctx.fillStyle = "#e2ddd5";
        ctx.font = "13px monospace";
        ctx.fillText(".saturn { display: grid; padding: 24px; }", 64, 244);

        ctx.fillStyle = "#141311";
        ctx.strokeStyle = "#da7756";
        ctx.beginPath();
        ctx.roundRect(454, 184, 296, 120, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#da7756";
        ctx.font = "700 12px sans-serif";
        ctx.fillText("Live Artifact Preview", 472, 208);
        ctx.strokeStyle = "rgba(232, 196, 122, 0.7)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(602, 256, 56, 18, -0.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#e8c47a";
        ctx.beginPath();
        ctx.arc(602, 256, 18, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    {
      id: "cosmos",
      title: "04 · From Cosmos 3D Planets to Code",
      duration: 12,
      caption: "Pilot your spacecraft in Cosmos 3D Explorer, scan any planet, and jump straight into Semicolon AI to learn the code behind it.",
      draw: function (ctx, w, h, t) {
        ctx.fillStyle = "#080612";
        ctx.fillRect(0, 0, w, h);

        // Planet on left
        ctx.fillStyle = "#e8c47a";
        ctx.beginPath();
        ctx.arc(170, 175, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(232, 196, 122, 0.65)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(170, 175, 92, 26, -0.22, 0, Math.PI * 2);
        ctx.stroke();

        // Data beam
        var px = 270 + ((t * 110) % 180);
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(px, 175, 6, 0, Math.PI * 2);
        ctx.fill();

        // Semicolon terminal on right
        ctx.fillStyle = "#111a2e";
        ctx.strokeStyle = "#3b82f6";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(470, 92, 280, 166, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#4ade80";
        ctx.font = "600 13px monospace";
        ctx.fillText("?planet=Saturn", 492, 128);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText("-> CSS Box Model & Grid", 492, 158);
        ctx.fillText("-> 274 moons = array[]", 492, 188);

        ctx.fillStyle = "#ffffff";
        ctx.font = "700 16px sans-serif";
        ctx.fillText("Cosmos 3D + Semicolon Unified Learning", 40, 34);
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
      '<div class="semicolon-video-card">' +
        '<div class="sv-stage">' +
          '<canvas class="sv-canvas" width="800" height="340" aria-label="Semicolon interactive walkthrough video"></canvas>' +
          '<button type="button" class="sv-overlay-btn" aria-label="Play walkthrough video">▶ Watch Interactive Walkthrough</button>' +
        '</div>' +
        '<div class="sv-caption" data-sv-caption></div>' +
        '<div class="sv-controls">' +
          '<button type="button" class="btn btn--primary btn--sm sv-play-btn">▶ Play</button>' +
          '<input type="range" class="sv-scrubber" min="0" max="12" step="0.1" value="0" aria-label="Video timeline">' +
          '<span class="sv-time" data-sv-time>00:00 / 00:12</span>' +
          '<a class="btn btn--ghost btn--sm" href="axiom.html">Try in AI Chat →</a>' +
        '</div>' +
        '<div class="sv-chapters" data-sv-chapters></div>' +
      '</div>';

    var canvas = root.querySelector(".sv-canvas");
    var ctx = canvas.getContext("2d");
    var overlayBtn = root.querySelector(".sv-overlay-btn");
    var playBtn = root.querySelector(".sv-play-btn");
    var scrubber = root.querySelector(".sv-scrubber");
    var timeEl = root.querySelector("[data-sv-time]");
    var captionEl = root.querySelector("[data-sv-caption]");
    var chaptersEl = root.querySelector("[data-sv-chapters]");

    function renderChapterButtons() {
      chaptersEl.innerHTML = "";
      CHAPTERS.forEach(function (ch, idx) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "sv-ch-btn" + (idx === activeIdx ? " is-active" : "");
        b.textContent = ch.title;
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
      CHAPTERS[activeIdx].draw(ctx, canvas.width, canvas.height, elapsed);
    }

    function loop(ts) {
      if (!playing) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min((ts - lastTs) / 1000, 0.1);
      lastTs = ts;
      elapsed += dt;
      if (elapsed >= CHAPTERS[activeIdx].duration) {
        activeIdx = (activeIdx + 1) % CHAPTERS.length;
        elapsed = 0;
      }
      scrubber.value = String(elapsed.toFixed(1));
      timeEl.textContent = fmt(elapsed) + " / " + fmt(CHAPTERS[activeIdx].duration);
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
