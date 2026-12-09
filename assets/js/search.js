/* Client-side search over /index.json. Results are built with DOM methods
   and textContent. Queries stay in the browser (and the URL, so a search can
   be bookmarked); nothing is stored or sent. */
(function () {
  "use strict";
  var form = document.getElementById("search-form");
  var q = document.getElementById("q");
  var box = document.getElementById("search-results");
  if (!form || !q || !box) return;
  var index = null;

  function load() {
    if (index) return Promise.resolve(index);
    return fetch("/index.json", { credentials: "omit" }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) { index = d; return d; });
  }

  function render(term) {
    box.textContent = "";
    var t = term.toLowerCase().trim();
    if (!t) return;
    load().then(function (items) {
      var words = t.split(/\s+/);
      var hits = items.map(function (it) {
        var title = (it.t || "").toLowerCase(), hay = [title, it.x, it.k, it.s].join(" ").toLowerCase(), score = 0;
        for (var i = 0; i < words.length; i++) {
          if (hay.indexOf(words[i]) < 0) return null;
          score += title.indexOf(words[i]) > -1 ? 3 : 1;
        }
        return { it: it, score: score };
      }).filter(Boolean).sort(function (a, b) { return b.score - a.score || (b.it.d || "").localeCompare(a.it.d || ""); });
      var p = document.createElement("p");
      p.className = "small";
      p.textContent = hits.length + (hits.length === 1 ? " result" : " results") + " for \u201c" + term + "\u201d";
      box.appendChild(p);
      if (!hits.length) return;
      var ul = document.createElement("ul");
      ul.className = "ext-list";
      hits.slice(0, 50).forEach(function (h) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        var u = String(h.it.u || "");
        if (u.charAt(0) === "/" || u.indexOf("https://") === 0) a.href = u;
        a.textContent = h.it.t;
        var meta = document.createElement("span");
        meta.className = "dim";
        meta.textContent = " " + [h.it.s, h.it.d].filter(Boolean).join(", ");
        li.appendChild(a);
        li.appendChild(meta);
        if (h.it.x) { li.appendChild(document.createElement("br")); li.appendChild(document.createTextNode(h.it.x)); }
        ul.appendChild(li);
      });
      box.appendChild(ul);
    }).catch(function () {
      box.textContent = "Search isn't working right now. Sorry.";
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var term = q.value.slice(0, 100);
    try { history.replaceState(null, "", term ? "?q=" + encodeURIComponent(term) : location.pathname); } catch (err) {}
    render(term);
  });
  var initial = new URLSearchParams(location.search).get("q");
  if (initial) { q.value = initial.slice(0, 100); render(q.value); }
})();
