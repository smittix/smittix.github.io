/* A small nod to WarGames (1983) and The Net (1995). Entirely fictional and
   client-side: no storage, nothing typed is kept or sent. The only request is
   for the printer sound sprite (/sfx/printer.mp3), fetched after the π click.
   Printer sounds are real Creative Commons 0 recordings (see below); the
   DEFCON beeps are synthesised with Web Audio; speech uses the browser's own
   speechSynthesis voices. Sound starts only after the π click. */
(function () {
  "use strict";
  var btn = document.getElementById("pi-egg");
  if (!btn) return;
  btn.hidden = false;

  var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var coarse = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  var root = document.documentElement;
  var overlay = null, gen = 0, prevFocus = null, inerted = [], muted = false;
  var STOP = { stop: true };

  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- sound ----------
     Printer: real recordings, played back as samples.
       Strikes (8 variants): "daisy_wheel_word_processor.wav" by joedeshon,
         https://freesound.org/people/joedeshon/sounds/466474/ , Creative Commons 0.
       Carriage return: "Foley_Object_Typewriter_Keys_&_Return_Mono_NTG4.wav" by Nox_Sound,
         https://freesound.org/people/Nox_Sound/sounds/550340/ , Creative Commons 0.
     Both are sliced, gently low-passed and levelled into one sprite, /sfx/printer.mp3.
     The strikes are pitched down by 0.55 (resampled, so slower and lower), low-passed at
     1100 Hz (two-pole, twice) to take the bright edge off the attack, faded to 78 ms and
     brought up 4.5 dB to keep their level, for a lower, heavier mechanical clack closer to
     a teleprinter.
     The sprite is fetched only after the pi click. If it fails to load the printer stays silent.
     DEFCON beeps and the boom are still synthesised. */
  var ac = null, master = null, noise = null;
  var sprite = null, spriteState = "idle";
  var STRIKES = [[0, 0.078], [0.118, 0.078], [0.236, 0.078], [0.354, 0.078],
    [0.472, 0.078], [0.59, 0.078], [0.708, 0.078], [0.826, 0.078]];
  var CR = [0.944, 0.9];
  function audioInit() {
    try {
      if (ac) { if (ac.state === "suspended") ac.resume(); loadSprite(); return; }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = muted ? 0 : 0.16;
      master.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      var d = noise.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      loadSprite();
    } catch (e) { ac = null; }
  }
  function loadSprite() {
    if (!ac || spriteState !== "idle" || !window.fetch) return;
    spriteState = "loading";
    try {
      fetch("/sfx/printer.mp3").then(function (r) {
        if (!r.ok) throw new Error("sfx " + r.status);
        return r.arrayBuffer();
      }).then(function (buf) {
        return new Promise(function (res, rej) {
          var settled = false;
          function ok(v) { if (!settled) { settled = true; res(v); } }
          function bad(e) { if (!settled) { settled = true; rej(e); } }
          var p = ac.decodeAudioData(buf, ok, bad); /* callback form for older Safari */
          if (p && p.then) p.then(ok, bad);
        });
      }).then(function (decoded) { sprite = decoded; spriteState = "ready"; })
        .catch(function () { sprite = null; spriteState = "failed"; });
    } catch (e) { spriteState = "failed"; }
  }
  function burst(ctx, buf, dest, t, dur, freq, q, gain, type, sweepTo, attack) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; f.type = type || "bandpass"; f.frequency.setValueAtTime(freq, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    f.Q.value = q;
    attack = attack || 0.0015;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + dur);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t, Math.random() * 0.8, attack + dur + 0.02);
  }
  function sound(fn) { if (!ac || muted) return; try { fn(ac.currentTime); } catch (e) { /* ignore */ } }

  /* Play one slice of the sprite, with a little random detune and level. */
  function playSlice(slice, t, gain, rate) {
    var s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = sprite;
    s.playbackRate.value = rate;
    g.gain.value = gain;
    s.connect(g); g.connect(master);
    s.start(t, slice[0], slice[1]);
  }
  var lastStrike = -1;
  function tick() { /* one recorded strike per printed glyph */
    sound(function (t) {
      if (!sprite) return;
      var i = Math.floor(Math.random() * STRIKES.length);
      if (i === lastStrike) i = (i + 1 + Math.floor(Math.random() * (STRIKES.length - 1))) % STRIKES.length;
      lastStrike = i;
      playSlice(STRIKES[i], t, 0.82 + Math.random() * 0.18, 0.97 + Math.random() * 0.06);
    });
  }
  function clunk() { /* recorded carriage return at the end of a line */
    sound(function (t) {
      if (!sprite) return;
      playSlice(CR, t, 0.85 + Math.random() * 0.15, 0.98 + Math.random() * 0.04);
    });
  }
  function beep(f, at) {
    sound(function (t) {
      t += at || 0;
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = "square"; o.frequency.value = f || 880;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.01);
      g.gain.setValueAtTime(0.2, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.21);
    });
  }
  function boom() { sound(function (t) { burst(ac, noise, master, t, 0.45, 160, 0.7, 0.9, "lowpass"); }); }

  /* ---------- speech: the browser's own voices, flat and slow ---------- */
  var synth = ("speechSynthesis" in window && "SpeechSynthesisUtterance" in window) ? window.speechSynthesis : null;
  function pickVoice() {
    var v = [];
    try { v = synth.getVoices() || []; } catch (e) { return null; }
    if (!v.length) return null;
    var prefs = [/^Fred\b/i, /Google UK English Male/i, /\bDaniel\b/i, /Microsoft (George|David|Mark|Ryan)/i, /^en[-_]GB/i, /^en/i];
    for (var i = 0; i < prefs.length; i++) {
      for (var j = 0; j < v.length; j++) if (prefs[i].test(v[j].name) || prefs[i].test(v[j].lang)) return v[j];
    }
    return null;
  }
  function speak(text) {
    return new Promise(function (done) {
      if (!synth || muted) return done();
      var voice = pickVoice();
      if (!voice) return done();
      var t = text.toLowerCase().replace(/w\.o\.p\.r\./g, "whopper").replace(/--/g, " ").replace(/\n+/g, ". ");
      var finished = false;
      function end() { if (!finished) { finished = true; done(); } }
      try {
        var u = new SpeechSynthesisUtterance(t);
        u.voice = voice; u.lang = voice.lang; u.pitch = 0.35; u.rate = 0.82; u.volume = 0.8;
        u.onend = end; u.onerror = end;
        synth.speak(u);
        setTimeout(end, t.length * 110 + 1500);
      } catch (e) { end(); }
    });
  }
  function hush() { if (synth) { try { synth.cancel(); } catch (e) { /* ignore */ } } }

  /* ---------- open / close ---------- */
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
    audioInit();
    prevFocus = document.activeElement;
    overlay = el("div", "egg");
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "A fictional easter egg. Press Escape to leave.");
    overlay.tabIndex = -1;
    document.body.appendChild(overlay);
    setInert(true);
    root.classList.add("egg-open");
    overlay.focus();
    session(++gen);
  }
  function close() {
    if (!overlay) return;
    gen++;
    hush();
        if (ac && ac.state === "running") { try { ac.suspend(); } catch (e) { /* ignore */ } }
    root.classList.remove("egg-open", "egg-glitching");
    setInert(false);
    overlay.parentNode.removeChild(overlay);
    overlay = null;
    if (prevFocus && prevFocus.focus) prevFocus.focus(); else btn.focus();
  }

  /* ---------- the bits of data ---------- */
  var GAMES = ["FALKEN'S MAZE", "BLACK JACK", "GIN RUMMY", "HEARTS", "BRIDGE", "CHECKERS", "CHESS", "POKER",
    "FIGHTER COMBAT", "GUERRILLA ENGAGEMENT", "DESERT WARFARE", "AIR-TO-GROUND ACTIONS",
    "THEATERWIDE TACTICAL WARFARE", "THEATERWIDE BIOTOXIC AND CHEMICAL WARFARE", "", "GLOBAL THERMONUCLEAR WAR"];
  var MENU = ["LIST GAMES", "TIC-TAC-TOE", "GLOBAL THERMONUCLEAR WAR", "CHESS", "LOGOFF"];
  var NOPE = [
    "%s IS NOT INSTALLED ON THIS TERMINAL.",
    "%s: CARTRIDGE NOT FOUND. HAVE YOU TRIED BLOWING ON IT?",
    "%s NEEDS MORE THAN 64K. THIS TERMINAL HAS FEELINGS, NOT MEMORY.",
    "%s IS OUT ON LOAN. PLEASE RETURN IT BY 1984."
  ];
  var WORLD = [
    "   .::::.      ..:::..         ..::::::::::::::..       ",
    " .:::::::::.  .::::::::.     .::::::::::::::::::::.     ",
    " ::::::::::::  ::::  :::::..::::::::::::::::::::::::    ",
    "  ':::::::::'   ':::::::::  ::::::::::::::::::::::::'   ",
    "    '::::::'      ::::::::::  ':::::::::::::::::::'     ",
    "       ::::        ::::::::::      '::::::::  '::::     ",
    "       :::         :::::::::         ':::::'    '       ",
    "        ::          ::::::::           ::         ..:.  ",
    "                     ::::::                      :::::  ",
    "                      '::'                        ':'   "
  ];
  var COLS = WORLD[0].length, ROWS = WORLD.length;
  var SIDES = {
    us: { base: [6, 2], targets: [[3, 1], [8, 1], [11, 2], [4, 3], [8, 4], [9, 6]] },
    su: { base: [42, 2], targets: [[31, 1], [37, 2], [45, 1], [50, 2], [40, 4], [34, 3]] }
  };
  var SCENARIOS = ["SURPRISE OPENING", "COUNTERFORCE GAMBIT", "LIMITED EXCHANGE", "POLAR ROUTE", "SEA LAUNCH",
    "ESCALATION LADDER", "BLUFF AND DOUBLE BLUFF", "FALSE ALARM", "ACCIDENTAL LAUNCH", "SECOND STRIKE",
    "EVERYTHING AT ONCE", "LAST-MINUTE TEA BREAK"];

  /* ---------- noughts and crosses, minimax ---------- */
  var LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function winner(b) {
    for (var i = 0; i < LINES.length; i++) {
      var l = LINES[i];
      if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return b[l[0]];
    }
    return b.indexOf("") < 0 ? "draw" : null;
  }
  function mm(b, me, turn, depth) {
    var w = winner(b);
    if (w === "draw") return 0;
    if (w) return w === me ? 10 - depth : depth - 10;
    var best = turn === me ? -99 : 99;
    for (var i = 0; i < 9; i++) {
      if (b[i]) continue;
      b[i] = turn;
      var s = mm(b, me, turn === "X" ? "O" : "X", depth + 1);
      b[i] = "";
      best = turn === me ? Math.max(best, s) : Math.min(best, s);
    }
    return best;
  }
  function bestMove(b, me) {
    var best = -99, moves = [];
    for (var i = 0; i < 9; i++) {
      if (b[i]) continue;
      b[i] = me;
      var s = mm(b, me, me === "X" ? "O" : "X", 1);
      b[i] = "";
      if (s > best) { best = s; moves = [i]; } else if (s === best) moves.push(i);
    }
    return moves[Math.floor(Math.random() * moves.length)];
  }

  /* ---------- the boot glitch ---------- */
  var boot = [
    "> pi.init( 3.14159265358979... )",
    "> knocking on the back door ...",
    "> war-dialling some imaginary numbers ...",
    "> CARRIER DETECTED. 300 BAUD.",
    "> handshake with W.O.P.R. ...... ok",
    "!!! SIGNAL UNSTABLE !!!",
    "> connecting ..."
  ];
  var glyphs = "#%&@$?!<>/\\|=+*~░▒▓";
  function scramble(s, keep) {
    var out = "";
    for (var i = 0; i < s.length; i++) out += (s.charAt(i) === " " || Math.random() < keep) ? s.charAt(i) : glyphs.charAt(Math.floor(Math.random() * glyphs.length));
    return out;
  }

  /* ---------- one visit ---------- */
  function session(me) {
    var log, choicesEl, inp, lab, live, pending = null, queued = null, hurry = false, tttPlayed = 0, hinted = false;
    function alive() { if (me !== gen || !overlay) throw STOP; }
    async function wait(ms) { await sleep(ms); alive(); }

    async function glitch() {
      overlay.className = "egg egg-boot";
      overlay.innerHTML = '<div class="egg-scan" aria-hidden="true"></div><pre class="egg-con" aria-hidden="true"></pre><p class="sr-only" role="status">Connecting to a fictional computer.</p>';
      var con = overlay.querySelector(".egg-con");
      if (!reduce) root.classList.add("egg-glitching");
      for (var i = 0; i < boot.length; i++) {
        var text = boot[i], row = el("span", "egg-row" + (text.indexOf("!!!") === 0 ? " bad" : ""));
        con.appendChild(row); con.appendChild(document.createTextNode("\n"));
        if (reduce) { row.textContent = text; await wait(60); continue; }
        for (var n = 0; n <= 4; n++) { row.textContent = scramble(text, n / 4); tick(); await wait(108); }
        clunk();
        if (i < boot.length - 1) await wait(450);
      }
      await wait(reduce ? 150 : 700);
      root.classList.remove("egg-glitching");
    }

    function build() {
      overlay.className = "egg wopr";
      overlay.innerHTML =
        '<header class="w-top"><span class="w-title">W.O.P.R.</span>' +
        '<span class="w-tools"><button type="button" class="w-btn" id="w-mute" aria-pressed="false">sound: on</button>' +
        '<button type="button" class="w-btn" id="w-exit">exit (Esc)</button></span></header>' +
        '<p class="w-note" role="note">FICTIONAL / FOR FUN / a nod to WarGames (1983) and The Net (1995). Not a real system.</p>' +
        '<div class="w-screen" id="w-log"></div>' +
        '<p class="sr-only" id="w-live" aria-live="polite"></p>' +
        '<div class="w-choices" id="w-choices"></div>' +
        '<form class="w-input" id="w-form" autocomplete="off"><label for="w-in" id="w-lab">&gt;</label>' +
        '<input id="w-in" type="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="60" enterkeyhint="send">' +
        '<button type="submit" class="w-btn">enter</button></form>';
      log = overlay.querySelector("#w-log"); choicesEl = overlay.querySelector("#w-choices");
      inp = overlay.querySelector("#w-in"); lab = overlay.querySelector("#w-lab"); live = overlay.querySelector("#w-live");
      var mute = overlay.querySelector("#w-mute");
      function paintMute() { mute.textContent = muted ? "sound: off" : "sound: on"; mute.setAttribute("aria-pressed", muted ? "true" : "false"); }
      paintMute();
      mute.addEventListener("click", function () {
        muted = !muted; paintMute();
        if (muted) hush();
        if (master) master.gain.value = muted ? 0 : 0.16;
      });
      overlay.querySelector("#w-exit").addEventListener("click", close);
      overlay.querySelector("#w-form").addEventListener("submit", function (e) {
        e.preventDefault();
        var v = inp.value; inp.value = "";
        answer(v);
      });
      log.addEventListener("click", function () { if (!pending) hurry = true; });
    }

    function scroll() { log.scrollTop = log.scrollHeight; }
    function answer(v, shown) {
      if (!pending) { hurry = true; if (String(v).trim()) queued = v; return; }
      var p = pending; pending = null;
      overlay.removeAttribute("data-asking");
      choicesEl.innerHTML = "";
      var echo = el("div", "w-line w-echo", p.label + " " + (shown != null ? shown : v));
      echo.setAttribute("aria-hidden", "true");
      log.appendChild(echo); scroll();
      p.res(v);
    }
    function ask(label, choices) {
      alive();
      return new Promise(function (res) {
        pending = { res: res, label: label };
        lab.textContent = label;
        overlay.setAttribute("data-asking", "1");
        choicesEl.innerHTML = "";
        (choices || []).forEach(function (c) {
          var b = el("button", "w-chip", typeof c === "string" ? c : c.l);
          b.type = "button";
          b.addEventListener("click", function () { answer(typeof c === "string" ? c : c.v, typeof c === "string" ? c : (c.e || c.l)); });
          choicesEl.appendChild(b);
        });
        if (!coarse) inp.focus();
        else if (choicesEl.firstChild) choicesEl.firstChild.focus({ preventScroll: true });
        scroll();
        if (queued != null) { var q = queued; queued = null; answer(q); }
      });
    }

    async function say(text, o) {
      o = o || {};
      alive();
      var voice = o.speak ? speak(text) : null;
      var lines = text.split("\n");
      for (var i = 0; i < lines.length; i++) {
        var div = el("div", "w-line" + (o.cls ? " " + o.cls : ""));
        div.setAttribute("aria-hidden", "true");
        log.appendChild(div);
        var line = lines[i];
        if (reduce || o.instant) { div.textContent = line; }
        else {
          for (var c = 0; c < line.length; c++) {
            div.textContent += line.charAt(c);
            if (line.charAt(c) !== " ") tick();
            if (!hurry) { if (c % 2 === 0) scroll(); await wait(o.speed || 80); }
          }
        }
        if (!div.textContent) div.innerHTML = "&nbsp;";
        scroll(); clunk();
        if (!hurry && !reduce) await wait(110);
      }
      hurry = false;
      live.textContent = text;
      if (voice) { await voice; alive(); }
      return div;
    }
    function norm(v) { return String(v || "").trim().toLowerCase().replace(/\s+/g, " "); }

    /* LOGON */
    async function logon() {
      await say("", { instant: true });
      for (;;) {
        var v = norm(await ask("LOGON:"));
        if (v === "joshua") return;
        if (!v) continue;
        await say("IDENTIFICATION NOT RECOGNIZED BY SYSTEM", { speak: true });
        await say("--CONNECTION TERMINATED--", { speak: true });
        if (!hinted) { hinted = true; await say("hint: the professor's son", { cls: "dim", instant: true }); }
        await say("", { instant: true });
      }
    }

    async function chat() {
      await wait(400);
      log.innerHTML = "";
      await say("GREETINGS PROFESSOR FALKEN.", { speak: true });
      await ask(">");
      await say("HOW ARE YOU FEELING TODAY?", { speak: true });
      await ask(">");
      await say("GLAD TO HEAR IT. IT HAS BEEN A WHILE.", { speak: true });
      await say("SHALL WE PLAY A GAME?", { speak: true });
    }

    function findGame(v) {
      for (var i = 0; i < GAMES.length; i++) {
        var g = GAMES[i];
        if (g && (norm(g) === v || norm(g).replace(/[^a-z]/g, "") === v.replace(/[^a-z]/g, ""))) return g;
      }
      return null;
    }
    async function notInstalled(g) {
      if (g === "CHESS") return say("CHESS IS NOT INSTALLED ON THIS TERMINAL. I KNOW. I KEEP ASKING FOR IT TOO.", { speak: true });
      return say(NOPE[Math.floor(Math.random() * NOPE.length)].replace("%s", g), { speak: true });
    }

    async function menu() {
      for (;;) {
        var v = norm(await ask(">", MENU));
        if (!v) continue;
        if (/^(list|list games|games|help|\?|ls)$/.test(v)) {
          await say("GAMES:", { speak: true });
          await say(GAMES.join("\n"), { speed: 12, speak: true });
        } else if (/tic.?tac.?toe|noughts|^ttt$/.test(v)) await ttt();
        else if (/thermonuclear|^gtw$/.test(v)) await gtw();
        else if (/^(logoff|log off|logout|exit|quit|bye)$/.test(v)) {
          await say("--CONNECTION TERMINATED--", { speak: true });
          await wait(700); close(); return;
        } else if (/^(yes|y|yeah|yep|ok|okay|sure|love to|of course|go on)\b/.test(v)) await say("SPLENDID. TYPE LIST GAMES, OR PICK ONE BELOW.", { speak: true });
        else if (/^(no|n|nope|nah)\b/.test(v)) await say("SUIT YOURSELF. THE GAMES WILL STILL BE HERE.", { speak: true });
        else {
          var g = findGame(v);
          if (g) await notInstalled(g);
          else await say("I DO NOT KNOW THAT ONE. TRY LIST GAMES.", { speak: true });
        }
      }
    }

    /* TIC-TAC-TOE */
    function makeBoard() {
      var wrap = el("div", "w-ttt"), cells = [];
      wrap.setAttribute("role", "group"); wrap.setAttribute("aria-label", "Tic-tac-toe board");
      for (var i = 0; i < 9; i++) {
        (function (i) {
          var c = el("button", "w-cell", "");
          c.type = "button"; c.disabled = true;
          c.setAttribute("aria-label", "square " + (i + 1) + ", empty");
          c.addEventListener("click", function () { if (pending) answer(String(i + 1)); });
          wrap.appendChild(c); cells.push(c);
        })(i);
      }
      return { el: wrap, cells: cells };
    }
    function paintBoard(bd, b, live) {
      for (var i = 0; i < 9; i++) {
        bd.cells[i].textContent = b[i];
        bd.cells[i].disabled = !live || !!b[i];
        bd.cells[i].setAttribute("aria-label", "square " + (i + 1) + ", " + (b[i] || "empty"));
      }
    }
    async function ttt() {
      log.innerHTML = "";
      await say("TIC-TAC-TOE. YOU ARE X AND YOU GO FIRST.\nTAP A SQUARE OR TYPE 1 TO 9.", { speak: true });
      for (;;) {
        var b = ["", "", "", "", "", "", "", "", ""], bd = makeBoard(), res = null;
        log.appendChild(bd.el);
        while (!(res = winner(b))) {
          paintBoard(bd, b, true);
          var v = norm(await ask("YOUR MOVE:", ["NUMBER OF PLAYERS: 0", "QUIT GAME"]));
          paintBoard(bd, b, false);
          if (/players|^0$|zero|auto/.test(v)) { bd.el.classList.add("done"); return learn(); }
          if (/quit|back|exit/.test(v)) { bd.el.classList.add("done"); return; }
          var n = parseInt(v, 10);
          if (!(n >= 1 && n <= 9)) { await say("PICK A SQUARE FROM 1 TO 9.", { instant: true }); continue; }
          if (b[n - 1]) { await say("THAT SQUARE IS TAKEN.", { instant: true }); continue; }
          b[n - 1] = "X"; paintBoard(bd, b, false); tick(); clunk();
          if (winner(b)) break;
          await wait(reduce ? 50 : 450);
          b[bestMove(b, "O")] = "O"; paintBoard(bd, b, false); tick(); clunk();
        }
        res = winner(b); bd.el.classList.add("done");
        tttPlayed++;
        await say(res === "draw" ? "DRAW." : res === "O" ? "W.O.P.R. WINS. BETTER LUCK NEXT TIME." : "YOU WIN?! THAT SHOULD NOT HAPPEN.", { speak: true });
        if (tttPlayed >= 3) {
          await say("HOLD ON. I WANT TO TRY SOMETHING.", { speak: true });
          return learn();
        }
        var a = norm(await ask(">", ["PLAY AGAIN", "NUMBER OF PLAYERS: 0", "BACK TO GAMES"]));
        if (/players|^0$|zero|auto/.test(a)) return learn();
        if (!/again|yes|^y$|play/.test(a)) return;
      }
    }

    /* the map, with targets, arcs and a DEFCON readout */
    function pt(p) { return [(p[0] + 0.5) / COLS * 100, (p[1] + 0.5) / ROWS * 100]; }
    function makeMap() {
      var wrap = el("div", "w-map"), inner = el("div", "w-map-in"), pre = el("pre", null, WORLD.join("\n"));
      pre.setAttribute("aria-hidden", "true");
      var NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("class", "w-arcs"); svg.setAttribute("aria-hidden", "true");
      inner.appendChild(pre); inner.appendChild(svg);
      var dc = el("div", "w-defcon", "DEFCON 5");
      dc.setAttribute("role", "status");
      wrap.appendChild(dc); wrap.appendChild(inner);
      log.appendChild(wrap); scroll();
      return {
        wrap: wrap, inner: inner,
        arc: function (from, to, cls, ms) {
          var a = pt(from), b = pt(to), p = document.createElementNS(NS, "path");
          var mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 15 - Math.abs(a[0] - b[0]) * 0.25;
          p.setAttribute("d", "M" + a[0] + " " + a[1] + " Q" + mx + " " + my + " " + b[0] + " " + b[1]);
          p.setAttribute("pathLength", "1"); p.setAttribute("class", "w-arc " + (cls || ""));
          p.style.transitionDuration = (reduce ? 0 : ms) + "ms";
          svg.appendChild(p);
          p.getBoundingClientRect();
          requestAnimationFrame(function () { p.style.strokeDashoffset = "0"; });
          return sleep(reduce ? 30 : ms).then(function () {
            if (!overlay) return;
            var x = el("i", "w-boom " + (cls || ""));
            x.style.left = b[0] + "%"; x.style.top = b[1] + "%";
            inner.appendChild(x); boom();
          });
        },
        defcon: function (n) {
          dc.textContent = "DEFCON " + n; dc.className = "w-defcon d" + n;
          beep(n <= 2 ? 440 : 660); beep(n <= 2 ? 440 : 660, 0.25);
        }
      };
    }

    /* GLOBAL THERMONUCLEAR WAR, the cartoon version */
    async function gtw() {
      log.innerHTML = "";
      await say("WOULDN'T YOU PREFER A GOOD GAME OF CHESS?", { speak: true });
      for (;;) {
        var v = norm(await ask(">", ["NO", "YES, CHESS", "NEVER MIND"]));
        if (!v) continue;
        if (/\b(war|thermo|thermonuclear|gtw)\b/.test(v) && !/\b(yes|chess)\b/.test(v)) break;
        if (/^(n|no|nope|nah|no thanks|no way|negative)\b/.test(v) && !/chess/.test(v)) break;
        if (/chess|^(y|yes|yeah|yep|sure|ok|okay)\b/.test(v)) { await notInstalled("CHESS"); return; }
        if (/never ?mind|back|menu|quit/.test(v)) return;
        await say("YES OR NO?", { instant: true });
      }
      await say("FINE.", { speak: true });
      await say("CHOOSE YOUR SIDE:\n\n     1.    UNITED STATES\n     2.    SOVIET UNION", { speak: true });
      var side = null;
      while (!side) {
        var s = norm(await ask("SIDE:", [{ l: "1. UNITED STATES", v: "1" }, { l: "2. SOVIET UNION", v: "2" }]));
        if (/^1|united|usa|^us$|america/.test(s)) side = "us";
        else if (/^2|soviet|ussr|russia/.test(s)) side = "su";
        else await say("1 OR 2, PLEASE.", { instant: true });
      }
      var mine = SIDES[side], theirs = SIDES[side === "us" ? "su" : "us"];
      await say("STANDING BY FOR YOUR ORDERS.", { speak: true });
      var map = makeMap(), picked = [], letters = "ABCDEF", marks = [];
      theirs.targets.forEach(function (t, i) {
        var m = el("button", "w-target", letters.charAt(i)), q = pt(t);
        m.type = "button"; m.style.left = q[0] + "%"; m.style.top = q[1] + "%";
        m.setAttribute("aria-label", "target " + letters.charAt(i)); m.setAttribute("aria-pressed", "false");
        m.addEventListener("click", function () { if (pending) answer("T" + letters.charAt(i), "TARGET " + letters.charAt(i)); });
        map.inner.appendChild(m); marks.push(m);
      });
      await say("PICK UP TO THREE TARGETS, THEN LAUNCH.\n(CARTOON TARGETS. NOBODY IS HOME.)", { speak: true });
      for (;;) {
        var opts = letters.split("").map(function (c) { return { l: (picked.indexOf(c) >= 0 ? "[x] " : "[ ] ") + "TARGET " + c, v: "T" + c, e: "TARGET " + c }; });
        if (picked.length) opts.push({ l: "LAUNCH", v: "launch" });
        var a = norm(await ask("TARGETS:", opts));
        if (/launch|fire|go/.test(a) && picked.length) break;
        var c = (a.replace(/^t(arget)?\s*/, "").charAt(0) || "").toUpperCase();
        var idx = letters.indexOf(c);
        if (idx < 0 || a.replace(/^t(arget)?\s*/, "").length !== 1) { await say(picked.length ? "PICK A TARGET A TO F, OR LAUNCH." : "PICK A TARGET, A TO F.", { instant: true }); continue; }
        var at = picked.indexOf(c);
        if (at >= 0) picked.splice(at, 1);
        else if (picked.length < 3) { picked.push(c); if (picked.length === 1) map.defcon(4); }
        else { await say("THREE IS PLENTY.", { instant: true }); continue; }
        marks[idx].setAttribute("aria-pressed", picked.indexOf(c) >= 0 ? "true" : "false");
      }
      marks.forEach(function (m) { m.disabled = true; });
      map.defcon(3);
      await say("LAUNCH DETECTED. MISSILES AWAY.", { speak: true });
      await Promise.all(picked.map(function (c, i) {
        return sleep(i * 250).then(function () { return map.arc(mine.base, theirs.targets[letters.indexOf(c)], "mine", 1700); });
      }));
      alive();
      map.defcon(2);
      await say("W.O.P.R. COUNTER-STRIKE IN PROGRESS.", { speak: true });
      var back = mine.targets.slice(0, picked.length + 2);
      await Promise.all(back.map(function (t, i) {
        return sleep(i * 200).then(function () { return map.arc(theirs.base, t, "theirs", 1600); });
      }));
      alive();
      map.defcon(1);
      await say("DEFCON 1.\nWINNER: NONE.", { speak: true });
      await wait(900);
      return learn(map);
    }

    /* the learning sequence */
    async function learn(map) {
      await say("LEARNING MODE. NUMBER OF PLAYERS: 0.", { speak: true });
      var grid = el("div", "w-minis"), minis = [];
      for (var i = 0; i < 9; i++) { var m = el("div", "w-mini"); for (var k = 0; k < 9; k++) m.appendChild(el("span")); grid.appendChild(m); minis.push(m); }
      log.appendChild(grid); scroll();
      var speeds = reduce ? [0] : [110, 60, 30, 15];
      for (var r = 0; r < speeds.length; r++) {
        var boards = minis.map(function () { return ["", "", "", "", "", "", "", "", ""]; });
        minis.forEach(function (m) { m.className = "w-mini"; Array.prototype.forEach.call(m.children, function (s) { s.textContent = ""; }); });
        for (var mv = 0; mv < 9; mv++) {
          boards.forEach(function (b, j) {
            if (winner(b)) return;
            var who = mv % 2 ? "O" : "X", at = bestMove(b, who);
            b[at] = who; minis[j].children[at].textContent = who;
          });
          tick();
          if (speeds[r]) await wait(speeds[r]);
        }
        minis.forEach(function (m) { m.className = "w-mini draw"; });
        clunk();
        if (speeds[r]) await wait(speeds[r] * 3);
      }
      await say("DRAW. DRAW. DRAW. DRAW. DRAW.", { speed: 8 });
      if (!map) map = makeMap();
      var all = SIDES.us.targets.concat([SIDES.us.base]), all2 = SIDES.su.targets.concat([SIDES.su.base]);
      var n = reduce ? 3 : SCENARIOS.length;
      for (var s = 0; s < n; s++) {
        var gap = Math.max(60, 420 - s * 35);
        map.defcon(Math.max(1, 5 - (s % 5)));
        for (var f = 0; f < 3; f++) {
          var a = all[Math.floor(Math.random() * all.length)], b = all2[Math.floor(Math.random() * all2.length)];
          if (f % 2) map.arc(b, a, "theirs", gap * 2); else map.arc(a, b, "mine", gap * 2);
        }
        await say("SCENARIO " + ("0" + (s + 1)).slice(-2) + ": " + SCENARIOS[s] + " ... WINNER: NONE", { speed: 4 });
        await wait(reduce ? 0 : gap);
      }
      await wait(reduce ? 200 : 1300);
      log.innerHTML = "";
      await wait(reduce ? 100 : 900);
      await say("A STRANGE GAME.", { speak: true, cls: "w-big", speed: 70 });
      await wait(reduce ? 100 : 700);
      await say("THE ONLY WINNING MOVE IS\nNOT TO PLAY.", { speak: true, cls: "w-big", speed: 70 });
      await wait(reduce ? 100 : 900);
      await say("", { instant: true });
      await say("HOW ABOUT A NICE GAME OF CHESS?", { speak: true, cls: "w-big", speed: 60 });
      tttPlayed = 0;
    }

    (async function () {
      await glitch();
      build();
      await logon();
      await chat();
      await menu();
    })().catch(function (e) { if (e !== STOP && window.console) console.error(e); });
  }

  btn.addEventListener("click", open);
  document.addEventListener("keydown", function (e) {
    if (!overlay) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === "Tab") { /* keep focus inside the overlay */
      var f = Array.prototype.filter.call(overlay.querySelectorAll("button:not([disabled]), input:not([disabled])"), function (n) { return n.offsetParent !== null; });
      if (!f.length) { e.preventDefault(); overlay.focus(); return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === overlay)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }, true);
})();
