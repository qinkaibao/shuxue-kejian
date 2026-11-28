'use strict';
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    if (window.SiteNav && SiteNav.mount) {
      SiteNav.mount({ title: "让小鼹鼠停一停", pageId: 'mole-on-stage', reading: true, dir: '../index.html' });
    }
  });
})();
