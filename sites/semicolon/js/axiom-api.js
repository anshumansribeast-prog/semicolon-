/* Shared Axiom API — Semicolon chat, artifacts, and practice all use /api/axiom. */
(function (w) {
  "use strict";

  var AXIOM_URL = "/api/axiom";
  var FAIL = "Axiom couldn't complete that request right now. Please try again.";

  function askAxiom(opts) {
    var ctrl = opts.abort || new AbortController();
    var body = {
      mode: opts.mode || "axiom-core",
      message: opts.message || "",
      history: opts.history || [],
      contextTopic: opts.contextTopic || "",
      language: opts.language || "",
      framework: opts.framework || "",
      difficulty: opts.difficulty || "",
      output: opts.output || "",
      files: opts.files || []
    };
    return fetch(AXIOM_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal
    }).then(function (resp) {
      return resp.json().then(function (data) {
        data = data || {};
        if (!data.reply && data.error) data.reply = FAIL;
        if (!data.reply && !(data.files && data.files.length)) data.reply = FAIL;
        data._okHttp = resp.ok;
        return data;
      }).catch(function () {
        return { reply: FAIL, ok: false };
      });
    }).catch(function (err) {
      if (err && err.name === "AbortError") {
        return { reply: "Generation stopped.", ok: false, aborted: true };
      }
      return { reply: FAIL, ok: false };
    });
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function extractArtifacts(src) {
    var text = String(src || "");
    var re = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
    var artifacts = [];
    var cssChunks = [];
    var jsChunks = [];
    var m;
    while ((m = re.exec(text))) {
      var lang = (m[1] || "code").toLowerCase();
      var code = m[2].replace(/\n$/, "");
      if (lang === "css") cssChunks.push(code);
      if (lang === "js" || lang === "javascript") jsChunks.push(code);
      artifacts.push({
        id: "art-" + (artifacts.length + 1),
        lang: lang,
        code: code,
        previewable: lang === "html" || lang === "svg",
        title: (lang === "html" || lang === "svg")
          ? "Interactive Preview Artifact"
          : (lang.toUpperCase() + " Code Artifact")
      });
    }
    var combinedCss = cssChunks.join("\n");
    var combinedJs = jsChunks.join("\n");
    artifacts.forEach(function (art) {
      if (art.lang === "html") {
        var extra = (combinedCss ? "<style>\n" + combinedCss + "\n</style>\n" : "") + art.code +
          (combinedJs ? "\n<script>\n" + combinedJs + "\n<\/script>" : "");
        art.previewCode = extra;
      } else {
        art.previewCode = art.code;
      }
    });
    return artifacts;
  }

  /* Claude-clean Markdown: code blocks with artifact hooks, headings, lists, inline code, bold */
  function renderMarkdown(src) {
    var text = String(src || "");
    var parts = [];
    var re = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
    var last = 0;
    var m;
    var n = 0;
    while ((m = re.exec(text))) {
      parts.push(blockTextMd(text.slice(last, m.index)));
      n += 1;
      var lang = escapeHtml(m[1] || "code");
      var code = escapeHtml(m[2].replace(/\n$/, ""));
      var lowerLang = (m[1] || "").toLowerCase();
      var artifactBtn =
        '<button type="button" class="axiom-artifact-trigger" data-artifact-index="' + (n - 1) + '">' +
        (lowerLang === "html" || lowerLang === "svg" ? "Open Preview" : "Open Artifact") +
        "</button>";
      parts.push(
        '<div class="axiom-code"><div class="axiom-code-bar"><span>' + lang +
        '</span><div class="axiom-code-btns">' + artifactBtn +
        '<button type="button" class="axiom-copy" data-copy="' + n + '">Copy</button>' +
        '</div></div><pre><code class="language-' + (lang || "plaintext") +
        '" data-copy-src="' + n + '">' + code + "</code></pre></div>"
      );
      last = m.index + m[0].length;
    }
    parts.push(blockTextMd(text.slice(last)));
    return parts.join("");
  }

  function blockTextMd(chunk) {
    if (!chunk || !chunk.trim()) return "";
    var escaped = escapeHtml(chunk.trim());
    escaped = escaped.replace(/^### (.+)$/gm, "<h4>$1</h4>");
    escaped = escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    escaped = escaped.replace(/`([^`]+)`/g, "<code>$1</code>");

    var lines = escaped.split("\n");
    var html = [];
    var inList = false;
    lines.forEach(function (line) {
      var trimmed = line.trim();
      if (/^[-•]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
        if (!inList) {
          html.push("<ul>");
          inList = true;
        }
        html.push("<li>" + trimmed.replace(/^([-•]|\d+\.)\s+/, "") + "</li>");
      } else {
        if (inList) {
          html.push("</ul>");
          inList = false;
        }
        if (trimmed) {
          if (trimmed.indexOf("<h4>") === 0) html.push(trimmed);
          else html.push("<p>" + trimmed + "</p>");
        }
      }
    });
    if (inList) html.push("</ul>");
    return html.join("");
  }

  w.AxiomAPI = {
    ask: askAxiom,
    renderMarkdown: renderMarkdown,
    extractArtifacts: extractArtifacts,
    escapeHtml: escapeHtml,
    FAIL: FAIL,
    URL: AXIOM_URL
  };
  // Preserve alias only internally for practice playground helpers if needed
  w.AdaAPI = w.AxiomAPI;
})(window);
