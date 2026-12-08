'use strict';
(function () {
  var pageId = 'glass-garden-lianxi';
  var questions = (typeof GlassGardenQuestions !== 'undefined') ? GlassGardenQuestions : [];
  var byId = {};
  questions.forEach(function (q) { byId[q.id] = q; });

  function $(id) { return document.getElementById(id); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function report() { return window.KejianReport; }

  var solved = {};
  var misses = {};
  var q1FigApi = null;

  function fb(id, text, isErr) {
    var el = $('fb-' + id);
    if (!el) return;
    el.textContent = text || '';
    el.classList.toggle('err', !!isErr);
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

  function normalizeNum(raw) {
    var s = String(raw == null ? '' : raw)
      .replace(/[\uFF10-\uFF19]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0xFEE0); })
      .trim();
    if (/^\d+$/.test(s) && s.length > 1) {
      s = s.replace(/^0+(?=\d)/, '');
    }
    return s;
  }

  function fieldsets(id) {
    var box = $('box-' + id);
    if (!box) return [];
    return qsa('fieldset[data-q="' + id + '"]', box);
  }

  function syncQ1FigFromChecks() {
    if (!q1FigApi) return;
    var box = $('box-q1');
    if (!box) return;
    var map = {};
    qsa('input[type=checkbox]', box).forEach(function (cb) {
      if (cb.checked) map[cb.value] = true;
    });
    q1FigApi.setPickedMap(map);
  }

  function readQ(id) {
    return fieldsets(id).map(function (set) {
      var kind = set.getAttribute('data-type') || 'radio';
      if (kind === 'num') {
        var inp = set.querySelector('input');
        return inp ? normalizeNum(inp.value) : '';
      }
      if (kind === 'multi') {
        var checked = qsa('input[type=checkbox]:checked', set).map(function (el) { return el.value; }).sort();
        return checked.join('+');
      }
      var hit = set.querySelector('input[type=radio]:checked');
      return hit ? hit.value : '';
    });
  }

  function isBlank(id) {
    var vals = readQ(id);
    return vals.length === 0 || vals.some(function (x) { return x === ''; });
  }

  function hasInvalidNum(id, vals) {
    var sets = fieldsets(id);
    for (var i = 0; i < sets.length; i++) {
      if (sets[i].getAttribute('data-type') === 'num') {
        var v = vals[i];
        if (v !== '' && !/^\d+$/.test(v)) return true;
      }
    }
    return false;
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
    if (!($('fb-' + q.id) && $('fb-' + q.id).textContent)) fb(q.id, '做对了，思路很清楚！', false);
    progress();
  }

  function paint() { progress(); }

  function markMiss(id, rec) {
    misses[id] = (misses[id] || 0) + 1;
    var r = report();
    if (r && r.miss) r.miss(id, rec);
    var q = byId[id];
    if (misses[id] >= 2) {
      fb(id, '已展开讲解，看看哪里容易弄混，再改填一次。', true);
      showExplain(id, true);
    } else {
      fb(id, (q && q.hint) || '再结合图形仔细想一想。', true);
    }
    recordExtras();
  }

  function markPass(id, rec) {
    solved[id] = true;
    fb(id, '做对了，思路很清楚！', false);
    var box = $('box-' + id);
    if (box) box.classList.add('done');
    var r = report();
    if (r && r.pass) r.pass(id, rec);
    progress();
    recordExtras();
  }

  function check(id) {
    if (solved[id]) return;
    var v = readQ(id);
    if (v.length === 0 || v.some(function (x) { return x === ''; })) {
      fb(id, '先把这一题填选完整，再来核对哦（空白不算错）。', false);
      return;
    }
    if (hasInvalidNum(id, v)) {
      fb(id, '数字空里请填写阿拉伯数字哦（本次不算错）。', false);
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
    fb(id, '', false);
    showExplain(id, false);
    var box = $('box-' + id);
    if (box) box.classList.remove('done');
    if (box) {
      qsa('input[type=radio], input[type=checkbox]', box).forEach(function (el) { el.checked = false; });
      qsa('input[type=text]', box).forEach(function (el) { el.value = ''; });
    }
    if (id === 'q1') syncQ1FigFromChecks();
    recordExtras();
    progress();
  }

  function restoreValues(extras) {
    if (!extras) return;
    questions.forEach(function (q) {
      var vals = extras.values && extras.values[q.id];
      if (!vals) return;
      fieldsets(q.id).forEach(function (set, gi) {
        var want = String(vals[gi] == null ? '' : vals[gi]);
        var kind = set.getAttribute('data-type') || 'radio';
        if (kind === 'num') {
          var inp = set.querySelector('input');
          if (inp) inp.value = want;
        } else if (kind === 'multi') {
          var picked = want ? want.split('+') : [];
          qsa('input[type=checkbox]', set).forEach(function (el) {
            el.checked = picked.indexOf(el.value) >= 0;
          });
        } else {
          qsa('input[type=radio]', set).forEach(function (el) {
            el.checked = el.value === want && want !== '';
          });
        }
      });
    });
    syncQ1FigFromChecks();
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
      qsa('input[type=radio], input[type=checkbox]', box).forEach(function (el) {
        el.addEventListener('change', function () {
          if (q.id === 'q1') syncQ1FigFromChecks();
          if (!solved[q.id]) recordExtras();
        });
      });
      qsa('input[type=text]', box).forEach(function (el) {
        el.addEventListener('input', function () { if (!solved[q.id]) recordExtras(); });
        el.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            check(q.id);
            progress();
          }
        });
      });
    });
    qsa('[data-check]').forEach(function (btn) {
      btn.addEventListener('click', function () { check(btn.getAttribute('data-check')); progress(); });
    });
    qsa('[data-reset]').forEach(function (btn) {
      btn.addEventListener('click', function () { resetQ(btn.getAttribute('data-reset')); });
    });
    if ($('submit-work')) {
      $('submit-work').onclick = function () {
        if (report() && report().submit) report().submit();
      };
    }
  }

  function mountFigs() {
    var F = window.GlassGardenFig;
    if (!F) return;
    if ($('fig-q1') && F.mountQuarterPicker) {
      q1FigApi = F.mountQuarterPicker($('fig-q1'), function (val, isOn) {
        var box = $('box-q1');
        if (!box) return;
        var cb = box.querySelector('input[type=checkbox][value="' + val + '"]');
        if (cb) cb.checked = isOn;
        if (!solved.q1) recordExtras();
      });
    }
    if ($('fig-q3') && F.mountCountStrip) F.mountCountStrip($('fig-q3'), { total: 7, shaded: 3 });
    if ($('fig-q5') && F.mountHalfThirdGrid) F.mountHalfThirdGrid($('fig-q5'));
  }

  bind();
  mountFigs();

  if (window.SiteNav && SiteNav.mount) {
    SiteNav.mount({
      title: '拼格花房配套练习',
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
  var mounted = KR && KR.mount ? KR.mount({
    id: pageId,
    name: '玻璃花房的拼格图配套练习',
    questions: questions,
    noButton: true
  }) : null;
  if (mounted && typeof mounted.then === 'function') mounted.then(restore);
  else restore();
  paint();

  window.GlassGardenPractice = {
    pageId: pageId,
    total: questions.length,
    reportId: pageId,
    check: check,
    resetQ: resetQ,
    isBlank: isBlank,
    readQ: readQ,
    normalizeNum: normalizeNum
  };
})();
