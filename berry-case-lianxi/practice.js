(function () {
  'use strict';

  var PAGE_ID = 'berry-case-lianxi';
  var QS = window.BerryCaseQuestions || [];
  var solved = {};
  var misses = {};
  var state = {};
  QS.forEach(function (q) {
    state[q.id] = { picked: null, pickedLabel: '' };
  });

  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '雾晨站台的蓝莓案配套练习',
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
      name: '雾晨站台的蓝莓案配套练习',
      noButton: true,
      questions: QS.map(function (q) {
        return { id: q.id, brief: q.stem, tag: q.tag };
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

  function markQuestion(q) {
    var card = document.getElementById('box-' + q.id);
    if (card) card.classList.add('done');
    var stEl = document.getElementById('st-' + q.id);
    if (stEl) {
      stEl.textContent = '已做对 ✓';
      stEl.className = 'q-status ok';
    }
    var fb = document.getElementById('fb-' + q.id);
    if (fb && !fb.textContent.trim()) {
      showFb(q.id, 'ok', '答对啦！' + q.explain);
    }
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
      } else if (q.type === 'two_num') {
        html += '<div class="inp-row">' +
          '<span>' + q.label1 + '</span>' +
          '<input type="text" inputmode="numeric" autocomplete="off" class="num-inp" id="in-n1-' + q.id + '" aria-label="第一空数字" />' +
          '<span>' + q.unit1 + q.label2 + '</span>' +
          '<input type="text" inputmode="numeric" autocomplete="off" class="num-inp" id="in-n2-' + q.id + '" aria-label="第二空数字" />' +
          '<span>' + q.unit2 + '</span>' +
          '</div>';
      } else if (q.type === 'number') {
        html += '<div class="inp-row">' +
          '<span>答案：</span>' +
          '<input type="text" inputmode="numeric" autocomplete="off" class="num-inp wide" id="in-val-' + q.id + '" aria-label="填写数字答案" />' +
          (q.unit ? '<span>' + q.unit + '</span>' : '') +
          '</div>';
      }

      html +=
        '<div class="btn-row">' +
          '<button type="button" class="act-btn primary" id="chk-' + q.id + '">检查本题</button>' +
          '<button type="button" class="act-btn" id="rst-' + q.id + '">重置本题</button>' +
        '</div>' +
        '<div class="fb" id="fb-' + q.id + '"></div>';

      card.innerHTML = html;
      list.appendChild(card);

      if (q.type === 'choice') {
        card.querySelectorAll('.opt-btn').forEach(function (btn) {
          btn.addEventListener('click', function () {
            card.querySelectorAll('.opt-btn').forEach(function (b) { b.classList.remove('picked'); });
            btn.classList.add('picked');
            state[q.id].picked = btn.getAttribute('data-val');
            state[q.id].pickedLabel = btn.textContent;
          });
        });
      }

      document.getElementById('chk-' + q.id).addEventListener('click', function () {
        checkQuestion(q);
      });

      document.getElementById('rst-' + q.id).addEventListener('click', function () {
        resetQuestion(q);
      });
    });
  }

  function checkQuestion(q) {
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
    } else if (q.type === 'two_num') {
      var n1 = normNum(document.getElementById('in-n1-' + q.id).value);
      var n2 = normNum(document.getElementById('in-n2-' + q.id).value);
      if (n1 === '' || n2 === '') {
        isBlank = true;
      } else if (!/^\d+$/.test(n1) || !/^\d+$/.test(n2)) {
        isInvalid = true;
      } else {
        answerText = Number(n1) + q.unit1 + ' / ' + Number(n2) + q.unit2;
        isCorrect = (Number(n1) === q.answer1 && Number(n2) === q.answer2);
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
      showFb(q.id, 'warn', '先填完或选好答案再点检查哦（空白不会计错）。');
      return;
    }

    if (isInvalid) {
      showFb(q.id, 'warn', '请填写整数数字再检查哦（不计错）。');
      return;
    }

    if (isCorrect) {
      solved[q.id] = 1;
      markQuestion(q);
      showFb(q.id, 'ok', '答对啦！' + q.explain);
      if (window.KejianReport && typeof window.KejianReport.pass === 'function') {
        window.KejianReport.pass(q.id, answerText);
      }
      updateProgress();
    } else {
      misses[q.id] = (misses[q.id] || 0) + 1;
      if (window.KejianReport && typeof window.KejianReport.miss === 'function') {
        window.KejianReport.miss(q.id, answerText);
      }
      if (misses[q.id] === 1) {
        showFb(q.id, 'warn', '提示：' + q.hint);
      } else {
        showFb(q.id, 'err', '讲解：' + q.explain);
      }
    }
  }

  function resetQuestion(q) {
    state[q.id].picked = null;
    state[q.id].pickedLabel = '';
    var card = document.getElementById('box-' + q.id);
    if (card) {
      card.querySelectorAll('.opt-btn').forEach(function (b) { b.classList.remove('picked'); });
      card.querySelectorAll('input').forEach(function (inp) { inp.value = ''; });
    }
    var fb = document.getElementById('fb-' + q.id);
    if (fb) { fb.className = 'fb'; fb.textContent = ''; }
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
        var stEl = document.getElementById('st-' + q.id);
        if (stEl) { stEl.textContent = '待作答'; stEl.className = 'q-status'; }
        var fb = document.getElementById('fb-' + q.id);
        if (Number(misses[q.id]) >= 2) {
          showFb(q.id, 'err', '讲解：' + q.explain);
        } else if (fb && fb.classList.contains('ok')) {
          fb.className = 'fb';
          fb.textContent = '';
        }
      }
    });
    updateProgress();
  }

  renderQuestions();
  restore();
  window.addEventListener('kejian-progress-synced', function (e) {
    if (e.detail && e.detail.pageId === PAGE_ID) restore();
  });

  var submitBtn = document.getElementById('submitBtn');
  if (submitBtn) {
    submitBtn.addEventListener('click', function () {
      if (window.KejianReport && typeof window.KejianReport.submit === 'function') {
        window.KejianReport.submit();
      }
      var note = document.getElementById('submitNote');
      if (note) note.textContent = '已触发提交！继续加油哟。';
    });
  }
})();
