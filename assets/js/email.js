/* Reveal obfuscated email links once a real browser is running. */
(function () {
  "use strict";

  function decode(el) {
    if (!el || el.getAttribute("data-ready")) return;
    var u = el.getAttribute("data-u");
    var d = el.getAttribute("data-d");
    if (!u || !d) return;
    try {
      var addr = atob(u) + "@" + atob(d);
      el.setAttribute("href", "mailto:" + addr);
      el.textContent = addr;
      el.removeAttribute("data-u");
      el.removeAttribute("data-d");
      el.setAttribute("data-ready", "1");
    } catch (e) {}
  }

  function reveal(root) {
    var scope = root || document;
    if (scope.nodeType === 1 && scope.matches && scope.matches("a.js-email")) decode(scope);
    if (!scope.querySelectorAll) return;
    var list = scope.querySelectorAll("a.js-email");
    var i;
    for (i = 0; i < list.length; i++) decode(list[i]);
    var templates = scope.querySelectorAll("template");
    for (i = 0; i < templates.length; i++) {
      var inner = templates[i].content.querySelectorAll("a.js-email");
      var j;
      for (j = 0; j < inner.length; j++) decode(inner[j]);
    }
  }

  window.smittixRevealEmail = reveal;

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a.js-email");
    if (a && !a.getAttribute("data-ready")) decode(a);
  }, true);

  function onReady() {
    reveal(document);
    if (typeof MutationObserver === "undefined" || !document.body) return;
    new MutationObserver(function (muts) {
      var i, j, nodes;
      for (i = 0; i < muts.length; i++) {
        nodes = muts[i].addedNodes;
        for (j = 0; j < nodes.length; j++) {
          if (nodes[j].nodeType === 1) reveal(nodes[j]);
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", onReady);
  else onReady();
})();
