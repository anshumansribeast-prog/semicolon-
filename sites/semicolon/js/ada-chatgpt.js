/* ===================================================================
   ada-chatgpt.js — Real ChatGPT-style Conversational AI &
   Unified Semicolon + Beast Pipeline Workspace
   =================================================================== */

(function () {
  "use strict";

  var feed = document.getElementById("chatgptFeed");
  var form = document.getElementById("chatgptForm");
  var input = document.getElementById("chatgptInput");
  var sendBtn = document.getElementById("chatgptSend");
  var stopBtn = document.getElementById("chatgptStop");
  var regenBtn = document.getElementById("chatgptRegen");
  var newChatBtn = document.getElementById("newChatBtn");
  var threadListEl = document.getElementById("threadList");
  var statusEl = document.getElementById("chatgptStatus");
  var pipelineBtns = document.querySelectorAll("[data-pipeline]");
  var sidebarEl = document.getElementById("chatgptSidebar");
  var mobileSidebarBtn = document.getElementById("mobileSidebarBtn");

  if (!feed || !form || !input || !window.AdaAPI) return;

  var STORAGE_KEY = "semicolon_chatgpt_threads_v1";
  var activePipeline = "semicolon-ada";
  var controller = null;
  var threads = [];
  var activeThreadId = null;

  var PIPELINE_META = {
    "semicolon-ada": {
      label: "Semicolon Tutor (Ada)",
      welcome: "Ask anything about Python, HTML, CSS, JavaScript, Git, or paste broken code to debug step-by-step.",
      starters: [
        { tag: "Python", title: "Explain for-loops with a real example", prompt: "Explain how for-loops work in Python with a step-by-step code example." },
        { tag: "Debugging", title: "Why does TypeError happen in Python?", prompt: "Why do beginners hit TypeError when using input() in Python, and how do I fix it?" },
        { tag: "Web Dev", title: "Build a clean responsive card in HTML/CSS", prompt: "Show me how to build a responsive card component with HTML and modern CSS Grid." }
      ]
    },
    "beast-cosmos": {
      label: "Beast × Cosmos Bridge",
      welcome: "Unified Beast & Semicolon pipeline — explore how planets, gravity, and Cosmos 3D physics connect directly to real code.",
      starters: [
        { tag: "Cosmos 3D", title: "How does Saturn's rings compare to CSS layout?", prompt: "How does Saturn and its concentric rings in Cosmos compare to CSS Box Model and Grid?" },
        { tag: "Physics → Code", title: "Write a Python orbital speed calculator", prompt: "Write a clean Python function that calculates orbital speed around Earth or Mars." },
        { tag: "Beast AI", title: "Compare Jupiter's moons to JavaScript arrays", prompt: "Explain how Jupiter's 95 moons work like a JavaScript array or Python list." }
      ]
    },
    "fullstack-pipeline": {
      label: "Full-Stack Builder Pipeline",
      welcome: "End-to-end engineering pipeline — design APIs, Express backends, database schemas, and modular UI components.",
      starters: [
        { tag: "Backend API", title: "Design a clean Express REST endpoint", prompt: "Show me how to structure a clean Express REST API endpoint with validation and JSON error handling." },
        { tag: "Async JS", title: "Fetch data safely with try/catch & AbortController", prompt: "Show a clean JavaScript fetch wrapper with AbortController timeout and error handling." },
        { tag: "Architecture", title: "How do Cosmos and Semicolon share a backend?", prompt: "Explain how Cosmos and Semicolon share one unified Node/Express backend and API layer." }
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
    if (!threads.length) {
      createNewThread(false);
    } else {
      activeThreadId = threads[0].id;
    }
  }

  function saveThreads() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(threads.slice(0, 25)));
    } catch {
      // ignore storage quota errors
    }
  }

  function getActiveThread() {
    return threads.find(function (t) { return t.id === activeThreadId; }) || threads[0];
  }

  function createNewThread(render) {
    var id = "chat-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
    var t = {
      id: id,
      title: "New conversation",
      pipeline: activePipeline,
      messages: []
    };
    threads.unshift(t);
    activeThreadId = id;
    saveThreads();
    if (render !== false) renderAll();
    return t;
  }

  function deleteThread(id) {
    threads = threads.filter(function (t) { return t.id !== id; });
    if (!threads.length) {
      createNewThread(false);
    } else if (activeThreadId === id) {
      activeThreadId = threads[0].id;
    }
    saveThreads();
    renderAll();
  }

  function renderSidebar() {
    if (!threadListEl) return;
    threadListEl.innerHTML = "";
    threads.forEach(function (t) {
      var row = document.createElement("div");
      row.className = "chatgpt-thread-item" + (t.id === activeThreadId ? " is-active" : "");

      var titleBtn = document.createElement("button");
      titleBtn.type = "button";
      titleBtn.className = "chatgpt-thread-title";
      titleBtn.style.cssText = "background:none;border:none;color:inherit;font:inherit;text-align:left;cursor:pointer;padding:0;";
      titleBtn.textContent = t.title;
      titleBtn.addEventListener("click", function () {
        activeThreadId = t.id;
        activePipeline = t.pipeline || activePipeline;
        if (sidebarEl) sidebarEl.classList.remove("is-open");
        renderAll();
      });

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "chatgpt-thread-del";
      delBtn.setAttribute("aria-label", "Delete conversation " + t.title);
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

  function addCopyHandlers(container) {
    container.querySelectorAll(".ada-copy").forEach(function (btn) {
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
  }

  function renderFeed() {
    var thread = getActiveThread();
    feed.innerHTML = "";

    pipelineBtns.forEach(function (btn) {
      var p = btn.getAttribute("data-pipeline");
      btn.classList.toggle("is-active", p === activePipeline);
    });

    if (!thread || !thread.messages.length) {
      var meta = PIPELINE_META[activePipeline] || PIPELINE_META["semicolon-ada"];
      var empty = document.createElement("div");
      empty.className = "chatgpt-empty";
      empty.innerHTML =
        '<h1>Semicolon AI · ' + window.AdaAPI.escapeHtml(meta.label) + '</h1>' +
        '<p>' + window.AdaAPI.escapeHtml(meta.welcome) + '</p>' +
        '<div class="chatgpt-starters"></div>';

      var startersBox = empty.querySelector(".chatgpt-starters");
      meta.starters.forEach(function (s) {
        var card = document.createElement("button");
        card.type = "button";
        card.className = "starter-card";
        card.innerHTML = "<small>" + window.AdaAPI.escapeHtml(s.tag) + "</small>" + window.AdaAPI.escapeHtml(s.title);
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
      var row = document.createElement("div");
      row.className = "chat-msg " + (msg.role === "user" ? "chat-msg--user" : "chat-msg--bot");

      var avatar = document.createElement("div");
      avatar.className = "chat-avatar " + (msg.role === "user" ? "chat-avatar--user" : "chat-avatar--bot");
      avatar.textContent = msg.role === "user" ? "You" : "AI";

      var bodyWrap = document.createElement("div");
      bodyWrap.style.minWidth = "0";
      bodyWrap.style.maxWidth = "85%";

      var bubble = document.createElement("div");
      bubble.className = "chat-bubble";
      bubble.style.maxWidth = "100%";
      bubble.innerHTML = msg.role === "user"
        ? "<p>" + window.AdaAPI.escapeHtml(msg.content).replace(/\n/g, "<br>") + "</p>"
        : window.AdaAPI.renderMarkdown(msg.content);

      addCopyHandlers(bubble);

      var metaRow = document.createElement("div");
      metaRow.className = "chat-meta";
      metaRow.textContent = (msg.pipelineLabel || "Semicolon AI") + (msg.time ? " · " + msg.time : "");

      bodyWrap.appendChild(bubble);
      bodyWrap.appendChild(metaRow);
      row.appendChild(avatar);
      row.appendChild(bodyWrap);
      feed.appendChild(row);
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
    thread.pipeline = activePipeline;
    if (!thread.messages.length) {
      thread.title = text.length > 34 ? text.slice(0, 34) + "…" : text;
    }

    var now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    var meta = PIPELINE_META[activePipeline] || PIPELINE_META["semicolon-ada"];

    thread.messages.push({
      role: "user",
      content: text,
      pipelineLabel: "You",
      time: now
    });
    input.value = "";
    input.style.height = "auto";
    saveThreads();
    renderAll();

    // Append temporary thinking bubble
    var thinkingRow = document.createElement("div");
    thinkingRow.className = "chat-msg chat-msg--bot";
    thinkingRow.innerHTML =
      '<div class="chat-avatar chat-avatar--bot">AI</div>' +
      '<div class="chat-bubble"><em>' + window.AdaAPI.escapeHtml(meta.label) + ' is thinking…</em></div>';
    feed.appendChild(thinkingRow);
    feed.scrollTop = feed.scrollHeight;

    setBusy(true);
    controller = new AbortController();

    var historyPayload = thread.messages.slice(0, -1).slice(-20).map(function (m) {
      return { role: m.role, content: m.content };
    });

    window.AdaAPI.ask({
      abort: controller,
      mode: activePipeline,
      message: text,
      history: historyPayload
    }).then(function (data) {
      var reply = (data && data.reply) || window.AdaAPI.FAIL;
      thread.messages.push({
        role: "assistant",
        content: reply,
        pipelineLabel: meta.label,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      });
      saveThreads();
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
    input.style.height = Math.min(input.scrollHeight, 180) + "px";
  });

  if (stopBtn) {
    stopBtn.addEventListener("click", function () {
      if (controller) controller.abort();
    });
  }

  if (regenBtn) {
    regenBtn.addEventListener("click", function () {
      var thread = getActiveThread();
      if (!thread || thread.messages.length < 2) return;
      if (thread.messages[thread.messages.length - 1].role === "assistant") {
        thread.messages.pop();
      }
      var lastUser = thread.messages.pop();
      if (lastUser) sendMessage(lastUser.content);
    });
  }

  if (newChatBtn) {
    newChatBtn.addEventListener("click", function () {
      createNewThread(true);
      input.focus();
    });
  }

  pipelineBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activePipeline = btn.getAttribute("data-pipeline") || "semicolon-ada";
      var thread = getActiveThread();
      if (thread && !thread.messages.length) {
        thread.pipeline = activePipeline;
      }
      renderFeed();
    });
  });

  if (mobileSidebarBtn && sidebarEl) {
    mobileSidebarBtn.addEventListener("click", function () {
      sidebarEl.classList.toggle("is-open");
    });
  }

  function refreshStatus() {
    if (!statusEl) return;
    fetch("/api/ada")
      .then(function (r) { return r.json(); })
      .then(function (info) {
        if (info && info.model && info.api) {
          statusEl.textContent = "Live Pipeline · " + info.model;
        } else {
          statusEl.textContent = "Local Knowledge Fallback";
        }
      })
      .catch(function () {
        statusEl.textContent = "Local Knowledge Fallback";
      });
  }

  loadThreads();
  renderAll();
  refreshStatus();

  // Support deep links from Cosmos 3D Explorer (?topic=...&planet=...&pipeline=...)
  var params = new URLSearchParams(window.location.search);
  var topic = params.get("topic");
  var planet = params.get("planet");
  var pipelineParam = params.get("pipeline");
  if (pipelineParam && PIPELINE_META[pipelineParam]) {
    activePipeline = pipelineParam;
  }
  if (topic) {
    createNewThread(true);
    var promptText = planet
      ? "I just scanned " + planet + " in Cosmos 3D Explorer! Explain how " + topic + " works in code and compare it to " + planet + "."
      : "Explain " + topic + " clearly with a working code example.";
    sendMessage(promptText);
  }
})();
