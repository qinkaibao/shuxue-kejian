(function () {
  'use strict';

  var PAGE_ID = 'rhythm-lamp-lianxi';
  var QS = window.RhythmLampQuestions || [];
  var solved = {};
  var misses = {};
  var state = {};

  var CATEGORY_MAP = {
    q1: '多位数乘一位数',
    q2: '多位数乘一位数',
    q3: '分数的初步认识',
    q4: '分数的初步认识',
    q5: '口算数位与进退位',
    q6: '多位数乘一位数',
    q7: '口算数位与进退位'
  };

  QS.forEach(function (q) {
    state[q.id] = { picked: null, pickedLabel: '' };
  });

  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '排练室的节拍灯配套练习',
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
      name: '排练室的节拍灯配套练习',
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
    if (card) card.classList.add('done');
    setCardLocked(q, true);
    var stEl = document.getElementById('st-' + q.id);
    var tries = Number(misses[q.id] || 0) + 1;
    if (stEl) {
      stEl.textContent = tries === 1 ? '一次通过 ✓' : '已通过 ✓';
      stEl.className = 'q-status ok';
    }
    showFb(q.id, 'ok', tries === 1 ? '答对了！一次通过。' : '答对了！（第 ' + tries + ' 次提交通过）');
    syncHint(q);
  }

  function renderQuestions() {
    var list = document.getElementById('qList');
    if (!list) return;
    list.innerHTML = '';

    QS.forEach(function (q) {
      var card = document.createElement('article');
      card.className = 'q-card';
      card.id = 'box-' + q.id;

      var tagCls = 'q-tag' + (q.tagClass ? ' ' + q.tagClass : '');
      var html =
        '<div class="q-head">' +
          '<div class="q-left">' +
            '<span class="q-num">第 ' + q.num + ' 题</span>' +
            '<span class="' + tagCls + '">' + q.tag + '</span>' +
          '</div>' +
          '<span class="q-status" id="st-' + q.id + '">待作答</span>' +
        '</div>' +
        '<p class="q-stem">' + q.stem + '</p>';

      if (typeof q.svg === 'function') {
        html += '<div class="fig-box" id="fig-' + q.id + '">' + q.svg() + '</div>';
      }

      if (q.type === 'choice') {
        html += '<div class="opts" id="opts-' + q.id + '">';
        q.options.forEach(function (opt) {
          html += '<button type="button" class="opt-btn" data-val="' + opt.value + '">' + opt.label + '</button>';
        });
        html += '</div>';
      } else if (q.type === 'number') {
        html += '<div class="inp-row">' +
          '<span>答案：</span>' +
          '<input type="text" inputmode="numeric" autocomplete="off" class="num-inp wide" id="in-val-' + q.id + '" aria-label="填写数字答案" />' +
          (q.unit ? '<span>' + q.unit + '</span>' : '') +
          '</div>';
      }

      html +=
        '<div class="btn-row">' +
          '<button type="button" class="act-btn primary submit-ans-btn" id="sub-' + q.id + '">提交答案</button>' +
        '</div>' +
        '<div class="fb" id="fb-' + q.id + '" role="status" aria-live="polite"></div>' +
        (q.hint
          ? '<details class="hint-box" id="hint-' + q.id + '"><summary>卡住了？点开看思路提示</summary><p>' + q.hint + '</p></details>'
          : '');

      card.innerHTML = html;
      list.appendChild(card);

      if (q.type === 'choice') {
        card.querySelectorAll('.opt-btn').forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (solved[q.id]) return;
            card.querySelectorAll('.opt-btn').forEach(function (b) { b.classList.remove('picked'); });
            btn.classList.add('picked');
            state[q.id].picked = btn.getAttribute('data-val');
            state[q.id].pickedLabel = btn.textContent;
          });
        });
      } else if (q.type === 'number') {
        var inp = document.getElementById('in-val-' + q.id);
        if (inp) {
          inp.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter') {
              ev.preventDefault();
              submitQuestion(q);
            }
          });
        }
      }

      document.getElementById('sub-' + q.id).addEventListener('click', function () {
        submitQuestion(q);
      });
    });
  }

  function submitQuestion(q) {
    if (solved[q.id]) return;
    var st = state[q.id];
    var isBlank = false;
    var isInvalid = false;
    var isCorrect = false;
    var answerText = '';

    if (q.type === 'choice') {
      if (!st.picked) {
        isBlank = true;
      } else {
        answerText = st.pickedLabel || st.picked;
        isCorrect = (st.picked === q.answer);
      }
    } else if (q.type === 'number') {
      var v = normNum(document.getElementById('in-val-' + q.id).value);
      if (v === '') {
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
