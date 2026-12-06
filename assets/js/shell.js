/* smittix.net shell. Vanilla JS, no dependencies. The page works without it. */
(function () {
  "use strict";
  var root = document.documentElement;
  var out = document.getElementById("out");
  var form = document.getElementById("cmdline");
  var input = document.getElementById("cmd");
  var body = document.getElementById("term-body");
  if (!out || !form || !input) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var prompt = form.querySelector("label").innerHTML;
  var templates = {};
  Array.prototype.forEach.call(document.querySelectorAll("template[data-cmd]"), function (t) {
    templates[t.getAttribute("data-cmd")] = t;
  });
  var pages = {};
  Array.prototype.forEach.call(document.querySelectorAll(".nav a"), function (a) {
    pages[a.textContent.trim()] = a.getAttribute("href");
  });
  var history = [];
  var hIndex = 0;

  var builtins = {
    clear: function () { out.innerHTML = ""; },
    plain: function () { setView("plain"); },
    shell: function () { setView("shell"); },
    cd: function (arg) { return go(arg); },
    open: function (arg) { return go(arg); },
    sudo: function () { line("nice try. this incident will be reported.", "err"); },
    exit: function () { line("there is no escape. try plain instead."); },
    date: function () { line(new Date().toString()); },
    pwd: function () { line("/home/smittix"); },
    echo: function (arg) { line(arg || ""); }
  };
  var aliases = { "?": "help", man: "help", about: "whoami", resume: "cv", research: "cves", articles: "writing", writeups: "writing", podcast: "talks", podcasts: "talks", blog: "posts", email: "contact", falken: "joshua", "ls -la": "ls", "ls -l": "ls" };
  var completable = Object.keys(templates).concat(["clear", "plain", "cd"]).filter(function (c) { return c !== "joshua"; }).sort();

  function line(text, cls) {
    var div = document.createElement("div");
    div.className = "line" + (cls ? " " + cls : "");
    div.textContent = text;
    out.appendChild(div);
    return div;
  }

  function echo(cmd) {
    var div = document.createElement("div");
    div.className = "line echo";
    div.innerHTML = prompt + " ";
    div.appendChild(document.createTextNode(cmd));
    out.appendChild(div);
  }

  // Turn "label value" lines into rows, so a long value wraps under its own
  // column on narrow screens instead of running back under the label.
  function rows(node) {
    Array.prototype.forEach.call(node.querySelectorAll("pre.block"), function (pre) {
      var html = [], row = null;
      function close() { if (row !== null) { html.push('<span class="row">' + row + "</span></span>"); row = null; } }
      pre.innerHTML.split("\n").forEach(function (l) {
        if (l.indexOf('<span class="k">') === 0) {
          close();
          var i = l.indexOf("</span>") + 7;
          row = l.slice(0, i) + '<span class="v">' + l.slice(i);
        } else if (row !== null && /^ {6,}\S/.test(l)) {
          row += "\n" + l.replace(/^ +/, "");
        } else {
          close();
          html.push('<span class="ln">' + (l || "\u200b") + "</span>");
        }
      });
      close();
      pre.innerHTML = html.join("");
    });
  }

  function print(name) {
    var node = templates[name].content.cloneNode(true);
    rows(node);
    out.appendChild(node);
    if (window.smittixRevealEmail) window.smittixRevealEmail(out);
  }

  function go(arg) {
    arg = (arg || "").replace(/^[~.\/]+/, "").replace(/\/$/, "").toLowerCase();
    if (!arg || arg === "~") { line("you're already home."); return; }
    if (pages[arg]) { line("opening /" + arg + "/ ...", "ok"); window.location.href = pages[arg]; return; }
    line("cd: " + arg + ": no such file or directory. try ls", "err");
  }

  function setView(view) {
    try { localStorage.setItem("view", view); } catch (e) {}
    if (view === "plain") {
      root.classList.add("plain-mode");
      var h = document.getElementById("h-whoami");
      if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
      window.scrollTo(0, 0);
    } else {
      root.classList.remove("plain-mode");
      input.focus({ preventScroll: true });
    }
  }

  function run(raw, quiet) {
    var cmd = raw.trim().replace(/\s+/g, " ");
    if (!quiet) echo(raw);
    if (!cmd) return;
    history.push(cmd);
    hIndex = history.length;
    var lower = cmd.toLowerCase();
    var name = aliases[lower] || lower.split(" ")[0];
    name = aliases[name] || name;
    var arg = cmd.indexOf(" ") > -1 ? cmd.slice(cmd.indexOf(" ") + 1) : "";
    if (builtins[name]) builtins[name](arg);
    else if (templates[name]) print(name);
    else if (lower === "shall we play a game?" || lower === "shall we play a game") print("joshua");
    else line(name + ": command not found. type help", "err");
    scrollDown();
  }

  function scrollDown() {
    body.scrollTo({ top: body.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }

  function complete() {
    var v = input.value.toLowerCase();
    if (!v) return false;
    if (v.indexOf("cd ") === 0) {
      var part = v.slice(3);
      var m = Object.keys(pages).filter(function (p) { return p.indexOf(part) === 0; });
      if (m.length === 1) { input.value = "cd " + m[0]; return true; }
      if (m.length > 1) { echo(input.value); line(m.join("  ")); scrollDown(); return true; }
      return true;
    }
    var matches = completable.filter(function (c) { return c.indexOf(v) === 0; });
    if (matches.length === 1) input.value = matches[0] + (matches[0] === "cd" ? " " : "");
    else if (matches.length > 1) { echo(input.value); line(matches.join("  ")); scrollDown(); }
    return true;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = input.value;
    input.value = "";
    run(v);
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowUp") {
      if (hIndex > 0) { hIndex--; input.value = history[hIndex]; }
      e.preventDefault();
    } else if (e.key === "ArrowDown") {
      if (hIndex < history.length - 1) { hIndex++; input.value = history[hIndex]; }
      else { hIndex = history.length; input.value = ""; }
      e.preventDefault();
    } else if (e.key === "Tab" && !e.shiftKey) {
      // Only take Tab when there's something to complete, so keyboard users can still tab out.
      if (complete()) e.preventDefault();
    } else if (e.key === "Escape") {
      input.blur();
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      out.innerHTML = "";
    }
  });

  body.addEventListener("click", function (e) {
    if (e.target.closest("a")) return;
    if (window.getSelection && String(window.getSelection())) return;
    input.focus({ preventScroll: true });
  });

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-run]");
    if (!b) return;
    var c = b.getAttribute("data-run");
    if (c === "plain" || c === "shell") { setView(c); return; }
    run(c);
  });

  // Start-up: a login line and whoami. No boot sequence, no typing effect.
  var d = new Date();
  line("last login: " + d.toDateString().toLowerCase() + " " + d.toTimeString().slice(0, 5) + " on ttyS0", "dim");
  echo("whoami");
  print("whoami");
  line("try cves, cv or help.", "dim");
  if (finePointer && !root.classList.contains("plain-mode") && !location.hash) input.focus({ preventScroll: true });
})();
