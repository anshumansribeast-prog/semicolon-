/* ===================================================================
   axiom-claude.js — Claude-Style Coding Workbench & Artifact Engine
   Grounded directly in Semicolon's Knowledge Bank & Beast Cosmos Bridge.
   =================================================================== */

(function () {
  "use strict";

  var shell = document.getElementById("main") || document.getElementById("axiomShell");
  var feed = document.getElementById("axiomFeed");
  var form = document.getElementById("axiomForm");
  var input = document.getElementById("axiomInput");
  var sendBtn = document.getElementById("axiomSend");
  var stopBtn = document.getElementById("axiomStop");
  var regenBtn = document.getElementById("axiomRegen");
  var newChatBtn = document.getElementById("newChatBtn");
  var threadListEl = document.getElementById("threadList");
  var knowledgeBox = document.getElementById("sidebarKnowledge");
  var statusEl = document.getElementById("axiomStatus");
  var modeBtns = document.querySelectorAll("[data-axiom-mode]");
  var sidebarEl = document.getElementById("axiomSidebar");
  var mobileSidebarBtn = document.getElementById("mobileSidebarBtn");
  var attachedWrap = document.getElementById("attachedContextWrap");
  var attachedText = document.getElementById("attachedContextText");
  var clearContextBtn = document.getElementById("clearContextBtn");

  // Artifact Pane elements
  var artifactTitleEl = document.getElementById("artifactTitle");
  var artifactBodyEl = document.getElementById("artifactBody");
  var artifactPreviewTab = document.getElementById("artifactPreviewTab");
  var artifactCodeTab = document.getElementById("artifactCodeTab");
  var artifactCopyBtn = document.getElementById("artifactCopyBtn");
  var artifactCloseBtn = document.getElementById("artifactCloseBtn");
  var toggleArtifactMobileBtn = document.getElementById("toggleArtifactBtn");

  if (!feed || !form || !input || !window.AxiomAPI) return;

  var STORAGE_KEY = "semicolon_axiom_threads_v1";
  var activeMode = "axiom-core";
  var attachedContext = "";
  var controller = null;
  var threads = [];
  var activeThreadId = null;
  var activeArtifact = null;
  var artifactTab = "preview";

  var MODE_META = {
    "axiom-core": {
      label: "Axiom · Semicolon Core",
      greeting: "Good day — what are we building or understanding today?",
      welcome: "Grounded in Semicolon's 10 tracks, Python/JS error playbooks, and interactive code Artifacts.",
      starters: [
        { tag: "Artifact · UI", title: "Build a Saturn CSS Grid Ring card live", prompt: "Build a visual HTML and CSS Grid card comparing CSS Box Model layers to Saturn's rings." },
        { tag: "Debugging", title: "Why does input() trigger TypeError?", prompt: "Why do beginners get a TypeError when doing math with input() in Python, and how do I debug tracebacks bottom-up?" },
        { tag: "Python Loops", title: "Write a clean Mercury orbital loop", prompt: "Explain Python for loops using Mercury's 88-day orbit with a clean code example." }
      ]
    },
    "axiom-debug": {
      label: "Axiom · Root-Cause Debugger",
      greeting: "Paste broken code or a traceback.",
      welcome: "Bottom-up failure diagnosis backed by Semicolon's Debugging track — minimal fixes, zero guesswork.",
      starters: [
        { tag: "Traceback", title: "Fix an off-by-one IndexError", prompt: "How do I read a Python IndexError traceback and fix off-by-one bugs?" },
        { tag: "Async JS", title: "Why is my fetch() failing silently on 404?", prompt: "Why doesn't JavaScript fetch() throw on HTTP 404, and how should I guard it?" },
        { tag: "Git Rescue", title: "Undo a broken commit cleanly with Git", prompt: "Show me how to restore broken files safely using git restore and branches." }
      ]
    },
    "beast-cosmos": {
      label: "Axiom × Beast Bridge",
      greeting: "From Cosmos orbits to Semicolon code.",
      welcome: "Direct bridge between Cosmos 3D Explorer (NASA telemetry + Beast) and real software patterns.",
      starters: [
        { tag: "Cosmos 3D", title: "Saturn's rings as a CSS Grid artifact", prompt: "Compare Saturn's rings in Cosmos 3D Explorer to CSS Box Model & Grid with a live HTML artifact." },
        { tag: "Physics -> Code", title: "Calculate orbital speed in Python", prompt: "Write a Python function calculating orbital velocity and compare Earth vs Mars." },
        { tag: "Collections", title: "Map Jupiter's moons to JS arrays", prompt: "Show how Jupiter's 95 moons map to ordered Python lists and JavaScript arrays." }
      ]
    },
    "fullstack-pipeline": {
      label: "Axiom · Architecture",
      greeting: "Design clean systems end to end.",
      welcome: "REST endpoints, parameterized SQL, authentication boundaries, and modular frontend patterns.",
      starters: [
        { tag: "Express API", title: "Build a validated Express JSON endpoint", prompt: "Show how to build a validated Express POST API endpoint with clean error status codes." },
        { tag: "SQLite / SQL", title: "Prevent SQL injection with placeholders", prompt: "Explain parameterized SQL queries in SQLite or PostgreSQL with a concise example." },
        { tag: "Architecture", title: "How Semicolon & Cosmos share one API", prompt: "Explain how Cosmos Beast and Semicolon Axiom share a clean unified Node backend." }
      ]
    }
  };

  function loadThreads() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      threads = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(threads)) threads = [];
    } catch {
      threads = [];
    }
    if (!threads.length) createNewThread(false);
    else activeThreadId = threads[0].id;
  }

  function saveThreads() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(threads.slice(0, 25)));
    } catch {
      // ignore storage errors
    }
  }

  function getActiveThread() {
    return threads.find(function (t) { return t.id === activeThreadId; }) || threads[0];
  }

  function createNewThread(render) {
    var id = "axiom-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
    var t = { id: id, title: "New session", mode: activeMode, messages: [] };
    threads.unshift(t);
    activeThreadId = id;
    saveThreads();
    if (render !== false) renderAll();
    return t;
  }

  function deleteThread(id) {
    threads = threads.filter(function (t) { return t.id !== id; });
    if (!threads.length) createNewThread(false);
    else if (activeThreadId === id) activeThreadId = threads[0].id;
    saveThreads();
    renderAll();
  }

  function setAttachedContext(label) {
    attachedContext = String(label || "").trim();
    if (attachedWrap && attachedText) {
      if (attachedContext) {
        attachedText.textContent = "Knowledge: " + attachedContext;
        attachedWrap.hidden = false;
      } else {
        attachedWrap.hidden = true;
      }
    }
  }

  function renderKnowledgeSidebar() {
    if (!knowledgeBox || !window.SemicolonKnowledge) return;
    knowledgeBox.innerHTML = "";
    window.SemicolonKnowledge.topics.forEach(function (topic) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "knowledge-chip-btn";
      btn.innerHTML =
        window.AxiomAPI.escapeHtml(topic.title) +
        "<span>" + window.AxiomAPI.escapeHtml(topic.lessonRef) + "</span>";
      btn.addEventListener("click", function () {
        setAttachedContext(topic.title + " (" + topic.lessonRef + ")");
        if (!input.value.trim()) {
          input.value = "Explain " + topic.title + " from Semicolon with a clear example.";
        }
        if (sidebarEl) sidebarEl.classList.remove("is-open");
        input.focus();
      });
      knowledgeBox.appendChild(btn);
    });
  }

  function renderSidebar() {
    if (!threadListEl) return;
    threadListEl.innerHTML = "";
    threads.forEach(function (t) {
      var row = document.createElement("div");
      row.className = "claude-thread-item" + (t.id === activeThreadId ? " is-active" : "");

      var titleBtn = document.createElement("button");
      titleBtn.type = "button";
      titleBtn.className = "claude-thread-btn";
      titleBtn.textContent = t.title;
      titleBtn.addEventListener("click", function () {
        activeThreadId = t.id;
        activeMode = t.mode || activeMode;
        if (sidebarEl) sidebarEl.classList.remove("is-open");
        renderAll();
      });

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "claude-thread-del";
      delBtn.setAttribute("aria-label", "Delete session " + t.title);
      delBtn.textContent = "×";
      delBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        deleteThread(t.id);
      });

      row.appendChild(titleBtn);
      row.appendChild(delBtn);
      threadListEl.appendChild(row);
    });
  }

  function openArtifact(art) {
    if (!art || !shell || !artifactBodyEl) return;
    activeArtifact = art;
    artifactTab = art.previewable ? "preview" : "code";
    shell.classList.add("has-artifact");
    if (toggleArtifactMobileBtn) {
      toggleArtifactMobileBtn.hidden = false;
      toggleArtifactMobileBtn.textContent = "Hide Artifact";
    }
    renderArtifactPane();
  }

  function closeArtifact() {
    if (!shell) return;
    shell.classList.remove("has-artifact");
    if (toggleArtifactMobileBtn && activeArtifact) {
      toggleArtifactMobileBtn.textContent = "Show Artifact";
    }
  }

  function renderArtifactPane() {
    if (!activeArtifact || !artifactBodyEl) return;
    if (artifactTitleEl) artifactTitleEl.textContent = activeArtifact.title;

    if (artifactPreviewTab) {
      artifactPreviewTab.hidden = !activeArtifact.previewable;
      artifactPreviewTab.classList.toggle("is-active", artifactTab === "preview");
    }
    if (artifactCodeTab) {
      artifactCodeTab.classList.toggle("is-active", artifactTab === "code" || !activeArtifact.previewable);
    }

    artifactBodyEl.innerHTML = "";
    if (artifactTab === "preview" && activeArtifact.previewable) {
      var frame = document.createElement("iframe");
      frame.className = "artifact-frame";
      frame.setAttribute("sandbox", "allow-scripts");
      frame.setAttribute("title", activeArtifact.title);
      frame.srcdoc =
        "<!doctype html><html><body style='margin:0;padding:16px;font-family:system-ui,sans-serif;background:#ffffff;color:#1b1a17;'>" +
        (activeArtifact.previewCode || activeArtifact.code) +
        "</body></html>";
      artifactBodyEl.appendChild(frame);
    } else {
      var pre = document.createElement("pre");
      pre.className = "artifact-code-pre";
      var code = document.createElement("code");
      code.textContent = activeArtifact.code;
      pre.appendChild(code);
      artifactBodyEl.appendChild(pre);
    }
  }

  function bindMessageInteractions(container, messageArtifacts) {
    container.querySelectorAll(".axiom-copy").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-copy");
        var code = container.querySelector('code[data-copy-src="' + id + '"]');
        if (code && navigator.clipboard) {
          navigator.clipboard.writeText(code.textContent || "");
          btn.textContent = "Copied";
          setTimeout(function () { btn.textContent = "Copy"; }, 1400);
        }
      });
    });

    container.querySelectorAll(".axiom-artifact-trigger").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = Number(btn.getAttribute("data-artifact-index"));
        if (messageArtifacts[idx]) openArtifact(messageArtifacts[idx]);
      });
    });
  }

  function renderFeed() {
    var thread = getActiveThread();
    feed.innerHTML = "";

    modeBtns.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-axiom-mode") === activeMode);
    });

    if (!thread || !thread.messages.length) {
      var meta = MODE_META[activeMode] || MODE_META["axiom-core"];
      var empty = document.createElement("div");
      empty.className = "claude-empty";
      empty.innerHTML =
        '<div class="claude-empty-spark" aria-hidden="true">✦</div>' +
        "<h1>" + window.AxiomAPI.escapeHtml(meta.greeting) + "</h1>" +
        "<p>" + window.AxiomAPI.escapeHtml(meta.welcome) + "</p>" +
        '<div class="claude-starters"></div>';

      var startersBox = empty.querySelector(".claude-starters");
      meta.starters.forEach(function (s) {
        var card = document.createElement("button");
        card.type = "button";
        card.className = "claude-starter";
        card.innerHTML = "<small>" + window.AxiomAPI.escapeHtml(s.tag) + "</small>" + window.AxiomAPI.escapeHtml(s.title);
        card.addEventListener("click", function () {
          sendMessage(s.prompt);
        });
        startersBox.appendChild(card);
      });
      feed.appendChild(empty);
      if (regenBtn) regenBtn.hidden = true;
      return;
    }

    thread.messages.forEach(function (msg) {
      var turn = document.createElement("div");
      if (msg.role === "user") {
        turn.className = "claude-turn claude-turn--user";
        var uCard = document.createElement("div");
        uCard.className = "claude-user-card";
        uCard.innerHTML = window.AxiomAPI.escapeHtml(msg.content).replace(/\n/g, "<br>");
        turn.appendChild(uCard);
      } else {
        turn.className = "claude-turn claude-turn--bot";

        var head = document.createElement("div");
        head.className = "claude-bot-head";
        head.innerHTML =
          '<span class="claude-spark" aria-hidden="true">✦</span>' +
          "<span>Axiom</span>" +
          "<span>· " + window.AxiomAPI.escapeHtml(msg.modeLabel || "Semicolon Knowledge") + "</span>" +
          (msg.time ? "<span>· " + window.AxiomAPI.escapeHtml(msg.time) + "</span>" : "");
        turn.appendChild(head);

        if (msg.reasoningSummary) {
          var toggle = document.createElement("button");
          toggle.type = "button";
          toggle.className = "claude-thinking-toggle";
          toggle.textContent = "▸ " + msg.reasoningSummary;
          var panel = document.createElement("div");
          panel.className = "claude-thinking-body";
          panel.hidden = true;
          panel.textContent =
            "Grounded in Semicolon Knowledge" +
            (msg.knowledgeTitles && msg.knowledgeTitles.length
              ? ": " + msg.knowledgeTitles.join(" · ")
              : "");
          toggle.addEventListener("click", function () {
            panel.hidden = !panel.hidden;
            toggle.textContent = (panel.hidden ? "▸ " : "▾ ") + msg.reasoningSummary;
          });
          turn.appendChild(toggle);
          turn.appendChild(panel);
        }

        var prose = document.createElement("div");
        prose.className = "claude-prose";
        prose.innerHTML = window.AxiomAPI.renderMarkdown(msg.content);
        var msgArtifacts = window.AxiomAPI.extractArtifacts(msg.content);
        bindMessageInteractions(prose, msgArtifacts);
        turn.appendChild(prose);
      }
      feed.appendChild(turn);
    });

    if (regenBtn) {
      var last = thread.messages[thread.messages.length - 1];
      regenBtn.hidden = !(last && last.role === "assistant");
    }
    feed.scrollTop = feed.scrollHeight;
  }

  function renderAll() {
    renderSidebar();
    renderFeed();
  }

  function setBusy(busy) {
    sendBtn.disabled = busy;
    if (stopBtn) stopBtn.hidden = !busy;
    if (regenBtn && busy) regenBtn.hidden = true;
  }

  function sendMessage(rawText) {
    var text = String(rawText || "").trim();
    if (!text) return;

    var thread = getActiveThread();
    thread.mode = activeMode;
    if (!thread.messages.length) {
      thread.title = text.length > 32 ? text.slice(0, 32) + "…" : text;
    }

    var meta = MODE_META[activeMode] || MODE_META["axiom-core"];
    var localMatches = window.SemicolonKnowledge ? window.SemicolonKnowledge.match(text, attachedContext, 3) : [];
    var contextToSend = attachedContext || (localMatches[0] ? localMatches[0].title + " · " + localMatches[0].lessonRef : "");

    thread.messages.push({
      role: "user",
      content: text,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    });
    input.value = "";
    input.style.height = "auto";
    setAttachedContext("");
    saveThreads();
    renderAll();

    var thinkingTurn = document.createElement("div");
    thinkingTurn.className = "claude-turn claude-turn--bot";
    thinkingTurn.innerHTML =
      '<div class="claude-bot-head"><span class="claude-spark">✦</span><span>Axiom</span><span>· Thinking across Semicolon knowledge…</span></div>';
    feed.appendChild(thinkingTurn);
    feed.scrollTop = feed.scrollHeight;

    setBusy(true);
    controller = new AbortController();

    var historyPayload = thread.messages.slice(0, -1).slice(-16).map(function (m) {
      return { role: m.role, content: m.content };
    });

    window.AxiomAPI.ask({
      abort: controller,
      mode: activeMode,
      message: text,
      history: historyPayload,
      contextTopic: contextToSend
    }).then(function (data) {
      var reply = (data && data.reply) || window.AxiomAPI.FAIL;
      var kTitles = (data && data.knowledgeTopics && data.knowledgeTopics.length)
        ? data.knowledgeTopics.map(function (k) { return k.title; })
        : localMatches.map(function (m) { return m.title; });

      var msgObj = {
        role: "assistant",
        content: reply,
        modeLabel: meta.label,
        reasoningSummary: (data && data.reasoningSummary) || ("Semicolon Knowledge · " + (kTitles[0] || "Core")),
        knowledgeTitles: kTitles,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      thread.messages.push(msgObj);
      saveThreads();

      var arts = window.AxiomAPI.extractArtifacts(reply);
      if (arts.length) {
        var preferred = arts.find(function (a) { return a.previewable; }) || arts[0];
        openArtifact(preferred);
      }
    }).finally(function () {
      setBusy(false);
      controller = null;
      renderAll();
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    sendMessage(input.value);
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  input.addEventListener("input", function () {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 170) + "px";
  });

  if (stopBtn) stopBtn.addEventListener("click", function () { if (controller) controller.abort(); });

  if (regenBtn) {
    regenBtn.addEventListener("click", function () {
      var thread = getActiveThread();
      if (!thread || thread.messages.length < 2) return;
      if (thread.messages[thread.messages.length - 1].role === "assistant") thread.messages.pop();
      var lastUser = thread.messages.pop();
      if (lastUser) sendMessage(lastUser.content);
    });
  }

  if (newChatBtn) {
    newChatBtn.addEventListener("click", function () {
      createNewThread(true);
      closeArtifact();
      input.focus();
    });
  }

  modeBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeMode = btn.getAttribute("data-axiom-mode") || "axiom-core";
      var thread = getActiveThread();
      if (thread && !thread.messages.length) thread.mode = activeMode;
      renderFeed();
    });
  });

  if (mobileSidebarBtn && sidebarEl) {
    mobileSidebarBtn.addEventListener("click", function () {
      sidebarEl.classList.toggle("is-open");
    });
  }

  if (clearContextBtn) {
    clearContextBtn.addEventListener("click", function () { setAttachedContext(""); });
  }

  if (artifactPreviewTab) {
    artifactPreviewTab.addEventListener("click", function () {
      artifactTab = "preview";
      renderArtifactPane();
    });
  }
  if (artifactCodeTab) {
    artifactCodeTab.addEventListener("click", function () {
      artifactTab = "code";
      renderArtifactPane();
    });
  }
  if (artifactCopyBtn) {
    artifactCopyBtn.addEventListener("click", function () {
      if (activeArtifact && navigator.clipboard) {
        navigator.clipboard.writeText(activeArtifact.code || "");
        artifactCopyBtn.textContent = "Copied";
        setTimeout(function () { artifactCopyBtn.textContent = "Copy"; }, 1400);
      }
    });
  }
  if (artifactCloseBtn) artifactCloseBtn.addEventListener("click", closeArtifact);
  if (toggleArtifactMobileBtn) {
    toggleArtifactMobileBtn.addEventListener("click", function () {
      if (shell.classList.contains("has-artifact")) closeArtifact();
      else if (activeArtifact) openArtifact(activeArtifact);
    });
  }

  function refreshStatus() {
    if (!statusEl) return;
    fetch("/api/axiom")
      .then(function (r) { return r.json(); })
      .then(function (info) {
        if (info && info.api) {
          statusEl.textContent = "Axiom Live · " + info.model + " · " + (info.knowledgeCount || 9) + " knowledge packs";
        } else {
          statusEl.textContent = "Axiom · Semicolon Knowledge Engine";
        }
      })
      .catch(function () {
        statusEl.textContent = "Axiom · Semicolon Knowledge Engine";
      });
  }

  renderKnowledgeSidebar();
  loadThreads();
  renderAll();
  refreshStatus();

  // Deep link support from Cosmos 3D Explorer & Semicolon Tracks/Lessons (?topic=...&planet=...&pipeline=...)
  var params = new URLSearchParams(window.location.search);
  var topic = params.get("topic");
  var planet = params.get("planet");
  var pipelineParam = params.get("pipeline");
  if (pipelineParam && MODE_META[pipelineParam]) {
    activeMode = pipelineParam;
  }
  if (topic) {
    createNewThread(true);
    setAttachedContext(planet ? planet + " -> " + topic : topic);
    var promptText = planet
      ? "I just scanned " + planet + " in Cosmos 3D Explorer! Explain how " + topic + " works in code and show a clean example comparing it to " + planet + "."
      : "Explain " + topic + " from Semicolon Knowledge with a clear runnable code example.";
    sendMessage(promptText);
  }
})();
