'use strict';
(function () {
  var pageId = "lantern-slip-lianxi";
  var questions = (typeof LanternSlipQuestions !== 'undefined') ? LanternSlipQuestions : [];
  var byId = {};
  questions.forEach(function (q) { byId[q.id] = q; });

  function $(id) { return document.getElementById(id); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function report() { return window.KejianReport; }

  var solved = {};
  var misses = {};

  function fb(id, text) {
    var el = $('fb-' + id);
    if (el) el.textContent = text || '';
  }

  function showExplain(id, on) {
    var box = $('ans-' + id);
    if (!box) return;
    var q = byId[id];
    if (on && q && !box.getAttribute('data-filled')) {
      var body = box.querySelector('p.ans-body');
      if (!body) {
        body = document.createElement('p');
        body.className = 'ans-body';
        box.appendChild(body);
      }
      body.textContent = q.explain || '';
      box.setAttribute('data-filled', '1');
    }
    box.hidden = !on;
    if (on) box.open = true;
  }

  function progress() {
    var n = questions.filter(function (q) { return solved[q.id]; }).length;
    var t = '已做对 ' + n + ' / ' + questions.length + ' 题';
    ['prog', 'snProg', 'progress'].forEach(function (id) { if ($(id)) $(id).textContent = t; });
    return t;
  }

  function readQ(id) {
    var box = $('box-' + id);
    if (!box) return [];
    return qsa('fieldset[data-q="' + id + '"]', box).map(function (set) {
      var hit = set.querySelector('input[type=radio]:checked');
      return hit ? hit.value : '';
    });
  }

  function isBlank(id) {
    return readQ(id).some(function (x) { return x === ''; });
  }

  function recordExtras() {
    var r = report();
    if (r && r.updatePageExtras) {
      var extras = { values: {} };
      questions.forEach(function (q) { extras.values[q.id] = readQ(q.id); });
      r.updatePageExtras(extras);
    }
  }

  function mark(q) {
    solved[q.id] = true;
    var box = $('box-' + q.id);
    if (box) box.classList.add('done');
    if (!($('fb-' + q.id) && $('fb-' + q.id).textContent)) fb(q.id, '核对相符。');
    progress();
  }

  function paint() { progress(); }

  function hintOf(id) {
    var q = byId[id];
    return (q && q.hint) || '再看一看题目里的约定。';
  }

  function markMiss(id, record) {
    misses[id] = (misses[id] || 0) + 1;
    var r = report();
    if (r && r.miss) r.miss(id, record);
    if (misses[id] >= 2) {
      fb(id, (byId[id] && byId[id].explain) || hintOf(id));
      showExplain(id, true);
    } else {
      fb(id, hintOf(id));
    }
    recordExtras();
  }

  function markPass(id, record) {
    solved[id] = true;
    fb(id, '核对相符。');
    var box = $('box-' + id);
    if (box) box.classList.add('done');
    var r = report();
    if (r && r.pass) r.pass(id, record);
    progress();
    recordExtras();
  }

  function check(id) {
    if (solved[id]) return;
    var v = readQ(id);
    if (v.some(function (x) { return x === ''; })) {
      fb(id, '先把这一题填完整，再来核对。');
      return;
    }
    var q = byId[id];
    var rec = v.join(',');
    if (q && rec === String(q.answer)) markPass(id, rec);
    else markMiss(id, rec);
  }

  function resetQ(id) {
    solved[id] = false;
    misses[id] = 0;
    fb(id, '');
    showExplain(id, false);
    var box = $('box-' + id);
    if (box) box.classList.remove('done');
    if (box) {
      qsa('input[type=radio]', box).forEach(function (el) { el.checked = false; });
    }
    recordExtras();
    progress();
  }

  function restoreValues(extras) {
    if (!extras) return;
    questions.forEach(function (q) {
      var vals = extras.values && extras.values[q.id];
      if (!vals) return;
      var box = $('box-' + q.id);
      if (!box) return;
      qsa('fieldset[data-q="' + q.id + '"]', box).forEach(function (set, gi) {
        var want = String(vals[gi] == null ? '' : vals[gi]);
        qsa('input[type=radio]', set).forEach(function (el) { el.checked = el.value === want && want !== ''; });
      });
    });
  }

  function restore() {
    var r = report();
    if (r && r.restorePractice) {
      r.restorePractice({ pageId: pageId, questions: questions, solved: solved, misses: misses, mark: mark, paint: paint });
    }
    questions.forEach(function (q) {
      if (Number(misses[q.id] || 0) >= 2) showExplain(q.id, true);
    });
    try {
      var saved = JSON.parse(window.localStorage.getItem('kejian-report-v1:' + pageId));
      restoreValues(saved && saved.pageExtras);
    } catch (e) {}
    progress();
  }

  function bind() {
    questions.forEach(function (q) {
      var box = $('box-' + q.id);
      if (!box) return;
      qsa('input', box).forEach(function (el) {
        el.addEventListener('input', function () { if (!solved[q.id]) recordExtras(); });
        el.addEventListener('change', function () { if (!solved[q.id]) recordExtras(); });
      });
      qsa('[data-pick]', box).forEach(function (node) {
        node.addEventListener('click', function () {
          if (solved[q.id]) return;
          var group = node.getAttribute('data-group') || '0';
          var val = node.getAttribute('data-pick');
          var input = box.querySelector('input[name="' + q.id + 'g' + group + '"][value="' + val + '"]');
          if (!input) return;
          input.checked = true;
          recordExtras();
        });
      });
    });
    qsa('[data-check]').forEach(function (btn) {
      btn.addEventListener('click', function () { check(btn.getAttribute('data-check')); progress(); });
    });
    qsa('[data-reset]').forEach(function (btn) {
      btn.addEventListener('click', function () { resetQ(btn.getAttribute('data-reset')); });
    });
    if ($('submit-work')) $('submit-work').onclick = function () {
      if (report() && report().submit) report().submit();
    };
  }

  bind();

  if (window.SiteNav && SiteNav.mount) {
    window.SiteNav.mount({
      title: '纸灯坊的合箱单练习',
      pageId: pageId,
      reportId: pageId,
      report: true,
      total: questions.length,
      progress: progress,
      dir: '../index.html'
    });
  }
  window.addEventListener('kejian-progress-synced', function (e) {
    if (e.detail && e.detail.pageId === pageId) restore();
  });

  var KR = report();
  var mounted = KR && KR.mount ? KR.mount({ id: pageId, name: "纸灯坊的合箱单配套练习", questions: questions, noButton: true }) : null;
  if (mounted && typeof mounted.then === 'function') mounted.then(restore);
  else restore();
  paint();

  window.LanternSlipPractice = {
    pageId: pageId,
    total: questions.length,
    reportId: pageId,
    check: check,
    resetQ: resetQ,
    isBlank: isBlank,
    readQ: readQ,
    _state: function () { return { solved: solved, misses: misses, values: (function () {
      var o = {}; questions.forEach(function (q) { o[q.id] = readQ(q.id); }); return o;
    })() }; }
  };
})();
