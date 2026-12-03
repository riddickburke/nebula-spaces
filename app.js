/* ============================================================
   NEBULA // SPACES — app.js
   - Theme switcher: data-theme on <html>, persisted in localStorage
   - Live clock in the status bar
   - Keyboard shortcuts [1]-[5] jump to sections
   - Space sections are rendered from spaces.json
   - Parts Library is rendered from parts.json
   Adding a space later = adding one entry to spaces.json.
   ============================================================ */

(function () {
  "use strict";

  var THEMES = ["default", "gruvbox", "catppuccin", "nord", "dracula", "rose-pine", "monokai"];
  var THEME_LABELS = {
    "default": "default dark",
    "gruvbox": "gruvbox",
    "catppuccin": "catppuccin mocha",
    "nord": "nord",
    "dracula": "dracula",
    "rose-pine": "rose pine",
    "monokai": "monokai"
  };

  /* ---------- theme ---------- */
  var themeSelect = document.getElementById("theme-select");
  var themeLabel = document.getElementById("theme-name");

  function applyTheme(name) {
    if (THEMES.indexOf(name) === -1) { name = "default"; }
    document.documentElement.setAttribute("data-theme", name);
    if (themeSelect) { themeSelect.value = name; }
    if (themeLabel) { themeLabel.textContent = THEME_LABELS[name] || name; }
    try { localStorage.setItem("nebula-theme", name); } catch (e) { /* private mode */ }
  }

  var savedTheme = null;
  try { savedTheme = localStorage.getItem("nebula-theme"); } catch (e) { /* ignore */ }
  applyTheme(savedTheme || "default");

  if (themeSelect) {
    themeSelect.addEventListener("change", function () { applyTheme(themeSelect.value); });
  }

  /* ---------- clock ---------- */
  var clockEl = document.getElementById("clock");
  function tick() {
    if (!clockEl) { return; }
    var d = new Date();
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    clockEl.textContent =
      d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) +
      " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- keyboard shortcuts ---------- */
  var NAV = { "1": "#home", "2": "#space-sheet-music-transposer", "3": "#space-mac-mini-desktop", "4": "#parts", "5": "#about" };
  document.addEventListener("keydown", function (e) {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "SELECT" || e.target.tagName === "TEXTAREA")) { return; }
    var target = NAV[e.key];
    if (target) {
      var el = document.querySelector(target);
      if (el) { el.scrollIntoView({ behavior: "smooth" }); e.preventDefault(); }
    }
  });

  /* ---------- helpers ---------- */
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) { node.className = cls; }
    if (text != null) { node.textContent = text; }
    return node;
  }

  function fetchJson(path) {
    return fetch(path).then(function (res) {
      if (!res.ok) { throw new Error("HTTP " + res.status + " fetching " + path); }
      return res.json();
    });
  }

  /* ---------- spaces: rendered from spaces.json ---------- */
  function renderSpaces(data) {
    var container = document.getElementById("spaces");
    if (!container) { return; }
    container.innerHTML = "";
    var count = document.getElementById("space-count");
    if (count) { count.textContent = String(data.spaces.length); }

    data.spaces.forEach(function (space, i) {
      var section = el("section", "panel");
      section.id = "space-" + space.slug;

      var head = el("div", "panel-head");
      var h = el("h2", null, space.name);
      head.appendChild(h);
      head.appendChild(el("span", "slug", space.slug));
      head.appendChild(el("span", "status", "[" + (space.status || "live") + "]"));
      section.appendChild(head);

      var body = el("div", "panel-body");
      body.appendChild(el("p", null, space.long_description || space.description || ""));

      if (space.features && space.features.length) {
        var ul = el("ul");
        space.features.forEach(function (f) { ul.appendChild(el("li", null, f)); });
        body.appendChild(ul);
      }

      if (space.tags && space.tags.length) {
        body.appendChild(el("p", "dim", "tags: " + space.tags.join(", ")));
      }

      var open = el("a", "btn");
      open.href = space.muse_link || "#";
      open.setAttribute("data-space", space.slug);
      open.textContent = "> Open in Muse";
      if (!space.muse_link || space.muse_link === "#") {
        open.addEventListener("click", function (e) {
          e.preventDefault();
          alert("This Space lives in Muse — open it from the Muse sidebar. No public URL exists for it.");
        });
      }
      body.appendChild(open);

      var note = el("p", "dim", "Updated " + (space.updated || "—") + " · section " + (i + 1) + " of " + data.spaces.length + " · source: spaces.json");
      body.appendChild(note);

      section.appendChild(body);
      container.appendChild(section);
    });
  }

  /* ---------- parts: rendered from parts.json ---------- */
  function renderParts(data) {
    var container = document.getElementById("parts-body");
    if (!container) { return; }
    container.innerHTML = "";
    var count = document.getElementById("part-count");
    if (count) { count.textContent = String(data.parts.length); }

    data.parts.forEach(function (part) {
      var tr = el("tr");

      var tdTitle = el("td");
      tdTitle.appendChild(el("span", "title", part.title));
      var sub = part.composer + (part.arranger ? " · arr. " + part.arranger : "");
      tdTitle.appendChild(el("span", "sub", sub));
      tr.appendChild(tdTitle);

      var tdKey = el("td");
      tdKey.appendChild(document.createTextNode(part.from + " → " + part.to));
      tdKey.appendChild(el("span", "sub", "concert " + part.concert + " · " + part.measures + " measures"));
      tr.appendChild(tdKey);

      var tdFiles = el("td", "files");
      var pdf = el("a", null, "[PDF]");
      pdf.href = part.pdf;
      pdf.setAttribute("download", "");
      var xml = el("a", null, "[MusicXML]");
      xml.href = part.musicxml;
      xml.setAttribute("download", "");
      tdFiles.appendChild(pdf);
      tdFiles.appendChild(document.createTextNode(" "));
      tdFiles.appendChild(xml);
      if (part.notes) {
        tdFiles.appendChild(el("p", "part-notes", part.notes));
      }
      tr.appendChild(tdFiles);

      container.appendChild(tr);
    });

    var updated = document.getElementById("parts-updated");
    if (updated && data.updated) { updated.textContent = data.updated; }
  }

  /* ---------- boot ---------- */
  fetchJson("spaces.json")
    .then(renderSpaces)
    .catch(function (err) {
      var container = document.getElementById("spaces");
      if (container) {
        container.innerHTML = "";
        container.appendChild(el("p", "error", "!! could not load spaces.json — " + err.message));
      }
    });

  fetchJson("parts.json")
    .then(renderParts)
    .catch(function (err) {
      var container = document.getElementById("parts-body");
      if (container) {
        var tr = el("tr");
        var td = el("td", "error", "!! could not load parts.json — " + err.message);
        td.colSpan = 3;
        tr.appendChild(td);
        container.appendChild(tr);
      }
    });
})();
