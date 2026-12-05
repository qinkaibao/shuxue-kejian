'use strict';
(function () {
  var F = window.FanBeamFig;
  if (F) {
    var w1 = document.getElementById('try-explore');
    if (w1) F.mountExplorer(w1, { rays: 4 });
    var w2 = document.getElementById('try-groups');
    if (w2) F.mountSpanGroups(w2);
    var w3 = document.getElementById('try-leader');
    if (w3) F.mountLeaderAndVine(w3);
    var w4 = document.getElementById('try-grow');
    if (w4) F.mountGrowthLab(w4, { initialRays: 4 });
  }

  // Lightweight "guess before trying" buttons (purely exploratory, never graded)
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
      title: '松鼠剧场的扇子灯',
      pageId: 'fan-beam',
      reading: true,
      dir: '../index.html'
    });
  }
})();
