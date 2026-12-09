/* Small page helpers: copy buttons (the bio on /media/). No inline handlers, so the CSP can stay strict. */
(function () {
  "use strict";
  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (b) {
    var src = document.getElementById(b.getAttribute("data-copy"));
    if (!src || !navigator.clipboard) return;
    b.hidden = false;
    b.addEventListener("click", function () {
      navigator.clipboard.writeText(src.innerText.trim()).then(function () {
        var t = b.textContent;
        b.textContent = "copied";
        setTimeout(function () { b.textContent = t; }, 1500);
      });
    });
  });
})();
