(function () {
  "use strict";
  function mount(id, key) {
    var root = document.getElementById(id);
    var fig = window.ShadeWedgeFig;
    if (!root || !fig) return;
    fig.mount(root, key);
  }
  function boot() {
    mount("try-larger", "compare");
    mount("try-tri", "triangles");
    mount("try-rule", "rule");
    mount("try-cross", "cross");
    if (window.SiteNav && SiteNav.mount) {
      SiteNav.mount({
        title: "罩架上的三角口",
        pageId: "shade-wedge",
        reading: true,
        dir: "../index.html"
      });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
