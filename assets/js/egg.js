/* A small nod to a 1995 film. Entirely fictional, entirely client-side:
   no requests, no storage, and whatever gets typed is never read or kept. */
(function () {
  "use strict";
  var btn = document.getElementById("pi-egg");
  if (!btn) return;
  btn.hidden = false;

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  var overlay = null, timers = [], ticker = null, phase = "", tries = 0, prevFocus = null, inerted = [];

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearAll() {
    timers.forEach(clearTimeout); timers = [];
    if (ticker) { clearInterval(ticker); ticker = null; }
  }

  var glyphs = "#%&@$?!<>/\\|=+*~░▒▓";
  function scramble(s, keep) {
    var out = "";
    for (var i = 0; i < s.length; i++) {
      out += (s.charAt(i) === " " || Math.random() < keep) ? s.charAt(i) : glyphs.charAt(Math.floor(Math.random() * glyphs.length));
    }
    return out;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function setInert(on) {
    if (on) {
      inerted = Array.prototype.slice.call(document.querySelectorAll("body > :not(.egg)"));
      inerted.forEach(function (n) { n.setAttribute("inert", ""); });
    } else {
      inerted.forEach(function (n) { n.removeAttribute("inert"); });
      inerted = [];
    }
  }

  function open() {
    if (overlay) return;
    prevFocus = document.activeElement;
    overlay = el("div", "egg");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "A fictional easter egg. Press Escape to leave.");
    overlay.tabIndex = -1;
    document.body.appendChild(overlay);
    setInert(true);
    root.classList.add("egg-open");
    glitch();
  }

  function close() {
    if (!overlay) return;
    clearAll();
    root.classList.remove("egg-open", "egg-glitching");
    setInert(false);
    overlay.parentNode.removeChild(overlay);
    overlay = null; phase = ""; tries = 0;
    if (prevFocus && prevFocus.focus) prevFocus.focus(); else btn.focus();
  }

  /* 1. the glitchy transition */
  var boot = [
    "> pi.init( 3.14159265358979... )",
    "> knocking on the back door ...",
    "> bypassing absolutely nothing (it is a joke)",
    "> handshake with GATEKEEPER ...... ok",
    "> routing via 7 imaginary proxies",
    "!!! SIGNAL UNSTABLE !!!",
    "> loading prompt ..."
  ];

  function glitch() {
    phase = "glitch";
    overlay.className = "egg egg-boot";
    overlay.innerHTML = '<div class="egg-scan" aria-hidden="true"></div><pre class="egg-con" aria-hidden="true"></pre><p class="sr-only" role="status">Loading a fictional password prompt.</p>';
    var con = overlay.querySelector(".egg-con");
    if (!reduce) root.classList.add("egg-glitching");
    var i = 0, step = reduce ? 60 : 270;
    function next() {
      if (!overlay || phase !== "glitch") return;
      if (i >= boot.length) { later(function () { root.classList.remove("egg-glitching"); prompt(); }, reduce ? 150 : 330); return; }
      var text = boot[i++], row = el("span", "egg-row"), n = 0;
      con.appendChild(row);
      (function resolve() {
        if (!overlay) return;
        row.textContent = reduce ? text : scramble(text, Math.min(1, n / 4));
        row.className = "egg-row" + (text.indexOf("!!!") === 0 ? " bad" : "");
        if (!reduce && n < 4) { n++; later(resolve, 55); }
      })();
      con.appendChild(document.createTextNode("\n"));
      later(next, step);
    }
    next();
  }

  /* 2. the password prompt */
  var banner = [
    "  ____  _  _____ _  _____ _  _______ _____ ____  _____ ____ ",
    " / ___|/ \\|_   _| ||  ___| |/ / ____| ____|  _ \\| ____|  _ \\",
    "| |  _/ _ \\ | | | || |_  | ' /|  _| |  _| | |_) |  _| | |_) |",
    "| |_| / ___ \\| | |__|  _| | . \\| |___| |___|  __/| |___|  _ <",
    " \\____/_/   \\_\\_| (_)_|   |_|\\_\\_____|_____|_|   |_____|_| \\_\\"
  ];

  function prompt() {
    if (!overlay) return;
    phase = "prompt";
    overlay.className = "egg egg-prompt";
    overlay.innerHTML = "";
    var box = el("div", "egg-box");
    box.appendChild(el("h2", "egg-title", "GATEKEEPER"));
    box.appendChild(el("p", "egg-sub", "Praetorian-grade Imaginary Security Suite v0.95"));
    box.appendChild(el("p", "egg-warn", "FICTIONAL. FOR FUN. THERE IS NOTHING BEHIND THIS DOOR BUT BISCUITS."));
    var msg = el("p", "egg-msg", "RESTRICTED. AUTHORISED PI-HOLDERS ONLY.");
    msg.setAttribute("role", "status");
    box.appendChild(msg);
    var row = el("div", "egg-pw");
    var lab = el("label", null, "ENTER PASSPHRASE:");
    lab.setAttribute("for", "egg-pass");
    var inp = el("input");
    inp.id = "egg-pass"; inp.type = "password";
    inp.setAttribute("autocomplete", "off"); inp.setAttribute("autocapitalize", "off");
    inp.setAttribute("autocorrect", "off"); inp.spellcheck = false; inp.maxLength = 64;
    var go = el("button", "egg-btn", "ENTER");
    go.type = "button";
    row.appendChild(lab); row.appendChild(inp); row.appendChild(go);
    box.appendChild(row);
    box.appendChild(el("p", "egg-hint", "Nothing you type here is read, stored or sent anywhere. It goes in the bin."));
    var ex = el("button", "egg-exit", "← leave, back to the real site (Esc)");
    ex.type = "button"; ex.addEventListener("click", close);
    box.appendChild(ex);
    overlay.appendChild(box);
    inp.focus();

    function submit() {
      if (!overlay || phase !== "prompt") return;
      var empty = inp.value.length === 0;
      inp.value = "";
      if (empty) { msg.textContent = "A blank passphrase? Bold. Try typing something."; msg.className = "egg-msg"; inp.focus(); return; }
      tries++;
      if (tries < 2) {
        msg.textContent = "ACCESS DENIED. (Lovely try, though. One more go.)";
        msg.className = "egg-msg bad";
        box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
        inp.focus();
        return;
      }
      phase = "granted";
      inp.disabled = true; go.disabled = true;
      msg.textContent = "ACCESS GRANTED. You have an honest face.";
      msg.className = "egg-msg ok";
      later(dashboard, reduce ? 300 : 900);
    }
    go.addEventListener("click", submit);
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); submit(); } });
  }

  /* 3. the dashboard */
  var worldmap = [
    "   .::::.      ..:::..         ..::::::::::::::..       ",
    " .:::::::::.  .::::@:::.     .:::::::::::::@::::::.     ",
    " ::::@:::::::  ::::  :::::..::::::::::::::::::::::::    ",
    "  ':::::::::'   ':::::::::  :::::::@::::::::::::::::'   ",
    "    '::::::'      ::::::::::  ':::::::::::::::::::'     ",
    "       ::::@       ::::::::::      '::::::::  ':@:      ",
    "       :::         :::::::::         ':::::'    '       ",
    "        ::          ::::@:::           ::         ..:.  ",
    "                     ::::::                      ::@::  ",
    "                      '::'                        ':'   "
  ];

  var logPool = [
    "praetorian handshake ........ ok",
    "re-routing via the pigeon uplink",
    "kettle status: CONCERNINGLY WARM",
    "decrypting 14 gigabytes of vibes",
    "firewall politely asked to leave",
    "satellite 7 is pointing at a cloud",
    "indexing every biscuit in the realm",
    "sentient toaster: no change",
    "coffee levels nominal (suspiciously)",
    "uplink to the moon: busy, try later",
    "counting packets ... lost count",
    "nothing to see here. moving along."
  ];

  function map() {
    return worldmap.join("\n").replace(/@/g, '<i class="blip">@</i>');
  }

  function dashboard() {
    if (!overlay) return;
    phase = "dash";
    overlay.className = "egg egg-dash";
    overlay.innerHTML =
      '<header class="egg-top"><div><strong>GATEKEEPER</strong> // OPERATIONS CENTRE <span class="dim">(imaginary)</span></div>' +
      '<button type="button" class="egg-exit" id="egg-exit">← back to the real site (Esc)</button></header>' +
      '<p class="egg-fiction" role="note"><span class="blink">●</span> FICTIONAL / FOR FUN / NOT A REAL SYSTEM. No agency, seal or logo was harmed. Any resemblance to a certain 1995 film is entirely deliberate.</p>' +
      '<div class="egg-grid">' +
      '<section class="egg-panel egg-map" aria-label="Mock world map"><h3>GLOBAL SURVEILLANCE OF ABSOLUTELY NOTHING</h3><pre aria-hidden="true">' + map() + '</pre></section>' +
      '<section class="egg-panel" aria-label="Mock radar"><h3>RADAR (BIRDS, MOSTLY)</h3><div class="radar" aria-hidden="true"><i class="rb rb1"></i><i class="rb rb2"></i><i class="rb rb3"></i></div></section>' +
      '<section class="egg-panel" aria-label="Systems"><h3>SYSTEMS</h3><ul class="egg-ind">' +
      '<li><span class="led ok"></span>Cheese reactor <b>STABLE</b></li>' +
      '<li><span class="led warn"></span>Biscuit reserves <b>LOW</b></li>' +
      '<li><span class="led ok"></span>Teapot pressure <b>1.0 BRIT</b></li>' +
      '<li><span class="led bad"></span>Wi-Fi in the lift <b>HAUNTED</b></li>' +
      '<li><span class="led ok"></span>Praetorian guard <b>ON LUNCH</b></li></ul></section>' +
      '<section class="egg-panel" aria-label="Statistics"><h3>NONSENSE STATS</h3><dl class="egg-stats">' +
      '<dt>Packets sniffed</dt><dd id="egg-n1">0</dd>' +
      '<dt>Cats identified</dt><dd id="egg-n2">0</dd>' +
      '<dt>Threat level</dt><dd class="ok">BEIGE</dd>' +
      '<dt>Hackers detected</dt><dd>1 (you, hello)</dd>' +
      '<dt>Meaning of life</dt><dd>42.0</dd></dl>' +
      '<div class="egg-bar" aria-hidden="true"><span id="egg-bar"></span></div><p class="dim small">Coffee uplink synchronising ...</p></section>' +
      '<section class="egg-panel egg-logp" aria-label="Fake log"><h3>LIVE FEED (DEFINITELY LIVE)</h3><pre id="egg-log" aria-hidden="true"></pre></section>' +
      '</div>';
    document.getElementById("egg-exit").addEventListener("click", close);
    document.getElementById("egg-exit").focus();

    var log = document.getElementById("egg-log"), n1 = document.getElementById("egg-n1"),
        n2 = document.getElementById("egg-n2"), bar = document.getElementById("egg-bar");
    var a = 31337, b = 7, p = 0, k = 0;
    function stamp() { var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) + ":" + ("0" + d.getSeconds()).slice(-2); }
    function addLog() {
      log.appendChild(document.createTextNode(stamp() + "  " + logPool[k++ % logPool.length] + "\n"));
      while (log.childNodes.length > 14) log.removeChild(log.firstChild);
    }
    function paint() { n1.textContent = a.toLocaleString("en-GB"); n2.textContent = b.toLocaleString("en-GB"); bar.style.width = p + "%"; }
    for (var j = 0; j < 6; j++) addLog();
    p = 64; paint();
    if (!reduce) {
      ticker = setInterval(function () {
        a += Math.floor(Math.random() * 900) + 100;
        if (Math.random() < 0.4) b++;
        p = (p + 3) % 101;
        paint(); addLog();
      }, 900);
    }
  }

  btn.addEventListener("click", open);
  document.addEventListener("keydown", function (e) {
    if (!overlay) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === "Tab") { /* keep focus inside the overlay */
      var f = overlay.querySelectorAll("button:not([disabled]), input:not([disabled])");
      if (!f.length) { e.preventDefault(); overlay.focus(); return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === overlay)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }, true);
})();
