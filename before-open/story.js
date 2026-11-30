'use strict';
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    if (window.SiteNav && SiteNav.mount) {
      SiteNav.mount({ title: "开门以前", pageId: 'before-open', reading: true, dir: '../index.html' });
    }
  });
})();
