/* smittix.net shell. Vanilla JS, no dependencies. The page works without it.
   Everything typed stays in this tab: nothing is stored or sent anywhere.
   The only thing kept in localStorage is whether you prefer the plain page. */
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

  // Pages for cd/open: the main menu, plus a few that aren't in it.
  var pages = { posts: "/posts/", blog: "/posts/", now: "/now/", search: "/search/", setup: "/lab/", talks: "/media/", press: "/media/", home: "/" };
  Array.prototype.forEach.call(document.querySelectorAll(".nav a"), function (a) {
    pages[a.textContent.trim()] = a.getAttribute("href");
  });

  var hist = [];
  var hIndex = 0;
  var eggs = ["joshua", "setec", "73", "cq"];

  var builtins = {
    clear: function () { out.innerHTML = ""; },
    plain: function () { setView("plain"); },
    shell: function () { setView("shell"); },
    cd: function (arg) { return go(arg); },
    open: function (arg) { return go(arg); },
    history: function () {
      if (!hist.length) { line("nothing yet."); return; }
      hist.forEach(function (c, i) { line(("    " + (i + 1)).slice(-5) + "  " + c); });
    },
    search: function (arg) { return search(arg); },
    sudo: function () { line("nice try. this incident will be reported.", "err"); },
    exit: function () { line("there is no escape. try plain instead."); },
    date: function () { line(new Date().toString()); },
    pwd: function () { line("/home/smittix"); },
    echo: function (arg) { line(arg || ""); },
    uptime: function () {
      var d = new Date();
      line(d.toTimeString().slice(0, 8) + " up 20+ years, 1 user, load average: 0.42, 0.73, 1.00");
    },
    rm: function () { line("rm: it's a static site. there's nothing here to delete.", "err"); }
  };
  var aliases = {
    "?": "help", man: "help", commands: "help",
    about: "whoami", me: "whoami", resume: "cv", experience: "cv",
    cves: "research", cve: "research", bugs: "research",
    setup: "lab", shack: "lab", station: "radio", ham: "radio",
    blog: "posts", articles: "writing", writeups: "writing", publications: "writing",
    podcast: "media", podcasts: "media", press: "media", speaking: "media", talks: "media", interviews: "media", webinars: "media",
    photography: "photos", pictures: "photos", gallery: "photos",
    intercept: "projects", code: "projects", repos: "projects", llm: "ai", llms: "ai",
    email: "contact", find: "search", grep: "search", fetch: "neofetch",
    falken: "joshua", "shall we play a game": "joshua", "shall we play a game?": "joshua",
    "setec astronomy": "setec", "too many secrets": "setec",
    "ls -la": "ls", "ls -l": "ls", "ls -a": "ls", "cls": "clear", "73!": "73", "cq cq": "cq"
  };
  var completable = Object.keys(templates).concat(Object.keys(builtins)).filter(function (c) {
    return eggs.indexOf(c) < 0 && ["shell", "sudo", "exit", "date", "pwd", "echo", "rm", "uptime", "open", "coffee", "posts"].indexOf(c) < 0;
  }).concat(["blog"]).sort();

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
      if (pre.classList.contains("neofetch")) return;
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
    if (arg === "..") { line("you can't go any higher than ~."); return; }
    if (pages[arg]) { line("opening " + pages[arg] + " ...", "ok"); window.location.href = pages[arg]; return; }
    line("cd: " + arg + ": no such file or directory. try ls", "err");
  }

  // Site search. Loads /index.json once, on first use. Results are built
  // with DOM methods and textContent, never innerHTML.
  var index = null;
  function search(arg) {
    var q = (arg || "").toLowerCase().trim();
    if (!q) { line("usage: search <words>, e.g. search pi-hole", "dim"); return; }
    var pending = line("searching...", "dim");
    var load = index ? Promise.resolve(index) : fetch("/index.json", { credentials: "omit" }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) { index = d; return d; });
    load.then(function (items) {
      pending.remove();
      var words = q.split(/\s+/);
      var hits = items.map(function (it) {
        var t = (it.t || "").toLowerCase(), hay = [t, it.x, it.k, it.s].join(" ").toLowerCase(), score = 0;
        for (var i = 0; i < words.length; i++) {
          if (hay.indexOf(words[i]) < 0) return null;
          score += t.indexOf(words[i]) > -1 ? 3 : 1;
        }
        return { it: it, score: score };
      }).filter(Boolean).sort(function (a, b) { return b.score - a.score || (b.it.d || "").localeCompare(a.it.d || ""); });
      if (!hits.length) { line("no matches for \"" + q + "\". try fewer words.", "dim"); scrollDown(); return; }
      hits.slice(0, 8).forEach(function (h) {
        var div = document.createElement("div");
        div.className = "line";
        var a = document.createElement("a");
        var u = String(h.it.u || "");
        if (u.charAt(0) === "/" || u.indexOf("https://") === 0) a.href = u;
        a.textContent = h.it.t;
        var meta = document.createElement("span");
        meta.className = "dim";
        meta.textContent = "  " + [h.it.s, h.it.d].filter(Boolean).join(", ");
        div.appendChild(a);
        div.appendChild(meta);
        out.appendChild(div);
      });
      if (hits.length > 8) line("…and " + (hits.length - 8) + " more on /search/", "dim");
      scrollDown();
    }).catch(function () {
      pending.textContent = "search isn't available right now. try /search/ instead.";
    });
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

  // Closest known command, for "did you mean".
  function suggest(name) {
    var best = null, bestD = 3;
    completable.forEach(function (c) {
      var d = dist(name, c);
      if (d < bestD) { bestD = d; best = c; }
    });
    return best;
  }
  function dist(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      for (j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }

  function run(raw, quiet) {
    var cmd = raw.trim().replace(/\s+/g, " ").slice(0, 200);
    if (!quiet) echo(raw.slice(0, 200));
    if (!cmd) return;
    hist.push(cmd);
    if (hist.length > 100) hist.shift();
    hIndex = hist.length;
    var lower = cmd.toLowerCase();
    var name = aliases[lower] || lower.split(" ")[0];
    name = aliases[name] || name;
    var arg = cmd.indexOf(" ") > -1 ? cmd.slice(cmd.indexOf(" ") + 1) : "";
    if (aliases[lower]) arg = "";
    if (builtins[name]) builtins[name](arg);
    else if (templates[name]) print(name);
    else {
      var s = suggest(name);
      line(name + ": command not found." + (s ? " did you mean " + s + "?" : " type help"), "err");
    }
    scrollDown();
  }

  function scrollDown() {
    body.scrollTo({ top: body.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }

  function complete() {
    var v = input.value.toLowerCase();
    if (!v) return false;
    if (v.indexOf("cd ") === 0 || v.indexOf("open ") === 0) {
      var pre = v.slice(0, v.indexOf(" ") + 1), part = v.slice(pre.length);
      var m = Object.keys(pages).filter(function (p) { return p.indexOf(part) === 0; });
      if (m.length === 1) { input.value = pre + m[0]; return true; }
      if (m.length > 1) { echo(input.value); line(m.join("  ")); scrollDown(); return true; }
      return true;
    }
    if (v.indexOf(" ") > -1) return false;
    var matches = completable.filter(function (c) { return c.indexOf(v) === 0; });
    if (matches.length === 1) input.value = matches[0] + (["cd", "search"].indexOf(matches[0]) > -1 ? " " : "");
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
      if (hIndex > 0) { hIndex--; input.value = hist[hIndex]; }
      e.preventDefault();
    } else if (e.key === "ArrowDown") {
      if (hIndex < hist.length - 1) { hIndex++; input.value = hist[hIndex]; }
      else { hIndex = hist.length; input.value = ""; }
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
    if (e.target.closest("a, button")) return;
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
  if (finePointer && !root.classList.contains("plain-mode") && !location.hash) input.focus({ preventScroll: true });
})();
