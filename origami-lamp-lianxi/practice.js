(function () {
  'use strict';

  var PAGE_ID = 'origami-lamp-lianxi';
  var QS = window.OrigamiLampQuestions || [];
  var solved = {};
  var misses = {};
  var state = {};
  QS.forEach(function (q) {
    state[q.id] = { picked: null, pickedLabel: '', showLine: false };
  });

  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '折纸温室的拼片灯配套练习',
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
      name: '折纸温室的拼片灯配套练习',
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
        html += '<div class="fig-box" id="fig-' + q.id + '">' + q.svg(false) +
          (q.hasHelperLine ? '<button type="button" class="act-btn helper" id="line-' + q.id + '">✏️ 画辅助虚线</button>' : '') +
          '</div>';
      }

      if (q.type === 'choice') {
        html += '<div class="opts" id="opts-' + q.id + '">';
        q.options.forEach(function (opt) {
          html += '<button type="button" class="opt-btn" data-val="' + opt.value + '">' + opt.label + '</button>';
        });
        html += '</div>';
      } else if (q.type === 'fraction') {
        html += '<div class="inp-row">' +
          '<span>填写分数：分子</span>' +
          '<input type="text" inputmode="numeric" autocomplete="off" class="num-inp" id="in-num-' + q.id + '" aria-label="分子" />' +
          '<span>/ 分母</span>' +
          '<input type="text" inputmode="numeric" autocomplete="off" class="num-inp" id="in-den-' + q.id + '" aria-label="分母" />' +
          '</div>';
      } else if (q.type === 'two_step_one_minus') {
        html += '<div class="inp-row">' +
          '<span>1 ＝</span>' +
          '<input type="text" inputmode="numeric" autocomplete="off" class="num-inp" id="in-s1-' + q.id + '" aria-label="第一步分子" />' +
          '<span>/' + q.den + ' ，再减去 ' + q.sub + '/' + q.den + ' ＝</span>' +
          '<input type="text" inputmode="numeric" autocomplete="off" class="num-inp" id="in-s2-' + q.id + '" aria-label="第二步分子" />' +
          '<span>/' + q.den + '</span>' +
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

      // Helper line toggle
      if (q.hasHelperLine) {
        var lineBtn = document.getElementById('line-' + q.id);
        lineBtn.addEventListener('click', function () {
          state[q.id].showLine = !state[q.id].showLine;
          var fig = document.getElementById('fig-' + q.id);
          fig.querySelector('svg').outerHTML = q.svg(state[q.id].showLine);
          lineBtn.textContent = state[q.id].showLine ? '隐藏辅助虚线' : '✏️ 画辅助虚线';
        });
      }

      // Choice buttons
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

      // Check button (blank or invalid non-integer NEVER calls miss!)
      document.getElementById('chk-' + q.id).addEventListener('click', function () {
        checkQuestion(q);
      });

      // Reset button (clears ONLY this question's draft)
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
    } else if (q.type === 'fraction') {
      var n = normNum(document.getElementById('in-num-' + q.id).value);
      var d = normNum(document.getElementById('in-den-' + q.id).value);
      if (n === '' || d === '') {
        isBlank = true;
      } else if (!/^\d+$/.test(n) || !/^\d+$/.test(d)) {
        isInvalid = true;
      } else {
        answerText = Number(n) + '/' + Number(d);
        isCorrect = (Number(n) === q.answerNum && Number(d) === q.answerDen);
      }
    } else if (q.type === 'two_step_one_minus') {
      var s1 = normNum(document.getElementById('in-s1-' + q.id).value);
      var s2 = normNum(document.getElementById('in-s2-' + q.id).value);
      if (s1 === '' || s2 === '') {
        isBlank = true;
      } else if (!/^\d+$/.test(s1) || !/^\d+$/.test(s2)) {
        isInvalid = true;
      } else {
        answerText = Number(s1) + '/' + q.den + ' → ' + Number(s2) + '/' + q.den;
        isCorrect = (Number(s1) === q.answer1 && Number(s2) === q.answer2);
      }
    } else if (q.type === 'number') {
      var v = normNum(document.getElementById('in-val-' + q.id).value);
      if (v === '') {
        isBlank = true;
      } else if (!/^\d+$/.test(v)) {
        isInvalid = true;
      } else {
        answerText = String(Number(v));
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
