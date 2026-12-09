/* Runs in <head> on the homepage: marks JS as available and restores the
   visitor's choice of terminal or plain page (the only thing kept in
   localStorage). */
document.documentElement.classList.add("js");
try { if (localStorage.getItem("view") === "plain") document.documentElement.classList.add("plain-mode"); } catch (e) {}
