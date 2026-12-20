/*
 * Runs before first paint. Hides the plain dossier while the 3D hall loads,
 * and brings the dossier back if the hall cannot start.
 */
(function () {
  var root = document.documentElement;
  if (!window.WebGLRenderingContext) return;

  var WAIT_MS = 12000;
  root.classList.add("has-js");

  function hallIsOpen() {
    return root.hasAttribute("data-hall");
  }

  function showDossier(failed) {
    if (hallIsOpen()) return;
    root.classList.remove("has-js");
    if (failed) root.classList.add("hall-failed");
  }

  window.addEventListener(
    "error",
    function (event) {
      var el = event.target;
      if (el === window) {
        var ownScript = event.filename && event.filename.indexOf(location.origin) === 0;
        if (ownScript) showDossier(true);
        return;
      }
      if (!el || !el.tagName) return;
      var hallScript = el.tagName === "SCRIPT" && el.type === "module";
      var hallChunk = el.tagName === "LINK" && el.rel === "modulepreload";
      if (hallScript || hallChunk) showDossier(true);
    },
    true
  );

  window.setTimeout(function () {
    showDossier(false);
  }, WAIT_MS);
})();
