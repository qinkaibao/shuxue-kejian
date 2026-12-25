(function () {
  'use strict';

  var PAGE_ID = 'airship-scale-lianxi';
  var QS = window.AirshipScaleQuestions || [];
  var solved = {};
  var misses = {};
  var state = {};

  var CATEGORY_MAP = {
    q1: '看图列式与数量关系',
    q2: '看图列式与数量关系',
    q3: '括号与运算顺序',
    q4: '括号与运算顺序',
    q5: '括号与运算顺序',
    q6: '看图列式与数量关系',
    q7: '分数的初步认识',
    q8: '口算数位与进退位'
  };

  QS.forEach(function (q) {
    state[q.id] = q.type === 'multi'
      ? { pickedSet: [] }
      : { picked: null, pickedLabel: '' };
  });

  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '飞艇舱里的隐形砝码配套练习',
      pageId: PAGE_ID,
      report: true,
      reportId: PAGE_ID,
      reading: false,
      total: QS.length,
      dir: '../index.html',
      progress: function () {
        return QS.filter(function (q) { return !!solved[q.id]; }).length + ' / ' + QS.length;
      }
    });
  }

  if (window.KejianReport && typeof window.KejianReport.mount === 'function') {
    window.KejianReport.mount({
      id: PAGE_ID,
      name: '飞艇舱里的隐形砝码配套练习',
      noButton: true,
      questions: QS.map(function (q) {
        return {
          id: q.id,
          brief: q.stem,
          tag: q.tag,
          category: CATEGORY_MAP[q.id] || q.tag
        };
      })
    });
  }

  function normNum(s) {
    return String(s == null ? '' : s).replace(/[０-９]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 65248);
    }).trim();
  }

  function updateProgress() {
    var done = QS.filter(function (q) { return !!solved[q.id]; }).length;
    var el = document.getElementById('progText');
    if (el) el.textContent = '已完成：' + done + ' / ' + QS.length;
    var sn = document.getElementById('snProg');
    if (sn) sn.textContent = done + ' / ' + QS.length;
  }

  function showFb(qid, cls, text) {
    var fb = document.getElementById('fb-' + qid);
    if (!fb) return;
    fb.className = 'fb show ' + cls;
    fb.textContent = text;
  }

  function syncHint(q) {
    var box = document.getElementById('hint-' + q.id);
    if (!box) return;
    var shouldShow = !solved[q.id] && Number(misses[q.id] || 0) >= 3 && !!q.hint;
    box.classList.toggle('show', shouldShow);
    if (!shouldShow) box.open = false;
  }

  function setCardLocked(q, locked) {
    var card = document.getElementById('box-' + q.id);
    if (!card) return;
    card.querySelectorAll('.opt-btn, .num-inp, .submit-ans-btn').forEach(function (el) {
      el.disabled = !!locked;
    });
  }

  function markQuestion(q) {
    var card = document.getElementById('box-' + q.id);
    if (!card) return;
    card.classList.add('done');
    setCardLocked(q, true);
    var m = Number(misses[q.id] || 0);
    var stEl = document.getElementById('st-' + q.id);
    if (stEl) {
      stEl.textContent = m === 0 ? '一次通过 ✓' : '已通过 ✓';
      stEl.className = 'q-status ok';
    }
    showFb(q.id, 'ok', m === 0 ? '答对啦！一次通过 ✓' : ('答对啦！已通过 ✓（第 ' + (m + 1) + ' 次提交通过）'));
    syncHint(q);
  }

  function renderQuestions() {
    var host = document.getElementById('qList');
    if (!host) return;
    host.innerHTML = '';

    QS.forEach(function (q) {
      var card = document.createElement('article');
      card.className = 'q-card';
      card.id = 'box-' + q.id;

      var tagCls = q.isReview ? 'q-tag review' : 'q-tag';
      var extraBadge = q.badge ? '<span class="q-tag multi">' + q.badge + '</span>' : '';

      var html = '<div class="q-head">'
        + '<div class="q-tags"><span class="' + tagCls + '">' + q.tag + '</span>' + extraBadge + '</div>'
        + '<span class="q-status" id="st-' + q.id + '">待作答</span>'
        + '</div>'
        + '<div class="q-stem">' + q.stem + '</div>';

      if (q.visual) {
        html += '<div class="q-visual">' + q.visual + '</div>';
      }

      if (q.type === 'choice' || q.type === 'multi') {
        html += '<div class="opt-list">';
        q.options.forEach(function (opt, idx) {
          html += '<button type="button" class="opt-btn" data-idx="' + idx + '" aria-pressed="false">' + opt + '</button>';
        });
        html += '</div>';
      } else {
        html += '<div class="inp-row">'
          + '<input type="text" inputmode="numeric" class="num-inp" id="inp-' + q.id + '" placeholder="' + (q.placeholder || '填整数') + '" autocomplete="off" />'
          + (q.unit ? '<span class="unit-label">' + q.unit + '</span>' : '')
          + '</div>';
      }

      html += '<div class="q-actions"><button type="button" class="submit-ans-btn" id="sub-' + q.id + '">提交答案</button></div>'
        + '<div class="fb" id="fb-' + q.id + '" aria-live="polite"></div>';

      if (q.hint) {
        html += '<details class="hint-box" id="hint-' + q.id + '">'
          + '<summary>卡住了？点开看思路提示</summary>'
          + '<p>' + q.hint + '</p>'
          + '</details>';
      }

      card.innerHTML = html;
      host.appendChild(card);

      if (q.type === 'choice') {
        var btns = card.querySelectorAll('.opt-btn');
        btns.forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (solved[q.id]) return;
            btns.forEach(function (b) {
              b.classList.remove('picked');
              b.setAttribute('aria-pressed', 'false');
            });
            btn.classList.add('picked');
            btn.setAttribute('aria-pressed', 'true');
            state[q.id].picked = Number(btn.getAttribute('data-idx'));
            state[q.id].pickedLabel = btn.textContent.trim();
          });
        });
      } else if (q.type === 'multi') {
        var mBtns = card.querySelectorAll('.opt-btn');
        mBtns.forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (solved[q.id]) return;
            var idx = Number(btn.getAttribute('data-idx'));
            var set = state[q.id].pickedSet;
            var pos = set.indexOf(idx);
            if (pos >= 0) {
              set.splice(pos, 1);
              btn.classList.remove('picked');
              btn.setAttribute('aria-pressed', 'false');
            } else {
              set.push(idx);
              btn.classList.add('picked');
              btn.setAttribute('aria-pressed', 'true');
            }
          });
        });
      } else {
        var inp = document.getElementById('inp-' + q.id);
        if (inp) {
          inp.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') {
              e.preventDefault();
              submitOne(q);
            }
          });
        }
      }

      var subBtn = document.getElementById('sub-' + q.id);
      if (subBtn) {
        subBtn.addEventListener('click', function () { submitOne(q); });
      }
    });
  }

  function submitOne(q) {
    if (solved[q.id]) return;
    var isBlank = false;
    var isInvalid = false;
    var isCorrect = false;
    var answerText = '';

    if (q.type === 'choice') {
      if (state[q.id].picked === null) {
        isBlank = true;
      } else {
        answerText = state[q.id].pickedLabel;
        isCorrect = (state[q.id].picked === q.answer);
      }
    } else if (q.type === 'multi') {
      var picked = (state[q.id].pickedSet || []).slice().sort(function (a, b) { return a - b; });
      if (!picked.length) {
        isBlank = true;
      } else {
        var expected = (q.answers || []).slice().sort(function (a, b) { return a - b; });
        answerText = picked.map(function (i) { return String.fromCharCode(65 + i); }).join('+');
        isCorrect = picked.length === expected.length && picked.every(function (v, idx) { return v === expected[idx]; });
      }
    } else {
      var inp = document.getElementById('inp-' + q.id);
      var v = normNum(inp ? inp.value : '');
      if (!v) {
        isBlank = true;
      } else if (!/^\d+$/.test(v)) {
        isInvalid = true;
      } else {
        answerText = String(Number(v)) + (q.unit || '');
        isCorrect = (Number(v) === q.answer);
      }
    }

    if (isBlank) {
      showFb(q.id, 'warn', '先选好或填好答案再提交哦。');
      return;
    }

    if (isInvalid) {
      showFb(q.id, 'warn', '请填整数数字再提交哦。');
      return;
    }

    if (isCorrect) {
      solved[q.id] = 1;
      if (window.KejianReport && typeof window.KejianReport.pass === 'function') {
        window.KejianReport.pass(q.id, answerText);
      }
      markQuestion(q);
      updateProgress();
    } else {
      misses[q.id] = (misses[q.id] || 0) + 1;
      if (window.KejianReport && typeof window.KejianReport.miss === 'function') {
        window.KejianReport.miss(q.id, answerText);
      }
      showFb(q.id, 'err', '不对哦，再想想，改完重新提交。');
      syncHint(q);
    }
  }

  function restore() {
    if (window.KejianReport && typeof window.KejianReport.restorePractice === 'function') {
      window.KejianReport.restorePractice({
        pageId: PAGE_ID,
        questions: QS,
        solved: solved,
        misses: misses,
        mark: markQuestion,
        paint: updateProgress
      });
    }
    QS.forEach(function (q) {
      if (!solved[q.id]) {
        var card = document.getElementById('box-' + q.id);
        if (card) card.classList.remove('done');
        setCardLocked(q, false);
        var stEl = document.getElementById('st-' + q.id);
        if (stEl) { stEl.textContent = '待作答'; stEl.className = 'q-status'; }
        var fb = document.getElementById('fb-' + q.id);
        if (fb && fb.classList.contains('ok')) {
          fb.className = 'fb';
          fb.textContent = '';
        }
      }
      syncHint(q);
    });
    updateProgress();
  }

  renderQuestions();
  restore();

  var submitBtn = document.getElementById('submitBtn');
  if (submitBtn) {
    submitBtn.addEventListener('click', function () {
      if (window.KejianReport && typeof window.KejianReport.submit === 'function') {
        window.KejianReport.submit();
      }
    });
  }

  var reviewBtn = document.getElementById('reviewBtn');
  if (reviewBtn) {
    reviewBtn.addEventListener('click', function () {
      if (window.KejianReport && typeof window.KejianReport.open === 'function') {
        window.KejianReport.open();
      }
    });
  }

  window.addEventListener('kejian-progress-synced', function (e) {
    if (e.detail && e.detail.pageId === PAGE_ID) restore();
  });
})();
