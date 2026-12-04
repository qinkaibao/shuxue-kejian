(function () {
  "use strict";
  function mount(id, key) {
    var root = document.getElementById(id);
    var fig = window.GateRangeFig;
    if (!root || !fig || !fig.presets[key]) return;
    fig.mount(root, { cases: fig.presets[key] });
  }
  function boot() {
    mount("try-when", "jobs");
    mount("try-blank", "blanks");
    mount("try-span", "span");
    mount("try-move", "move");
    if (window.SiteNav && SiteNav.mount) {
      SiteNav.mount({ title: "界线门的空框", pageId: "gate-range", reading: true, dir: "../index.html" });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
