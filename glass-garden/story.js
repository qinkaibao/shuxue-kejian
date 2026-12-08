'use strict';
(function () {
  var F = window.GlassGardenFig;
  if (F) {
    var w1 = document.getElementById('try-equal');
    if (w1) F.mountEqualSplit(w1);
    var w2 = document.getElementById('try-strip');
    if (w2) F.mountStripAndRope(w2);
    var w3 = document.getElementById('try-square');
    if (w3) F.mountSquareSubdivide(w3);
    var w4 = document.getElementById('try-compare');
    if (w4) F.mountShapeCompare(w4);
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-guess-group]'), function (group) {
    var reply = group.parentElement && group.parentElement.querySelector('[data-guess-reply]');
    var btns = Array.prototype.slice.call(group.querySelectorAll('button[data-guess]'));
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        btns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        if (reply) reply.textContent = btn.getAttribute('data-reply') || '';
      });
    });
  });

  if (window.SiteNav && SiteNav.mount) {
    SiteNav.mount({
      title: '玻璃花房的拼格图',
      pageId: 'glass-garden',
      reading: true,
      dir: '../index.html'
    });
  }
})();
