(function () {
  var PAGE_ID = 'snow-relay-lianxi';
  var QUESTIONS = window.SnowRelayQuestions || [];
  var TOTAL = QUESTIONS.length;
  var solved = {};
  var misses = {};
  var state = {};

  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '雪地接力赛的冰蓝号牌配套练习',
      pageId: PAGE_ID,
      reportId: PAGE_ID,
      report: true,
      reading: false,
      total: TOTAL,
      dir: '../index.html',
      progress: function () {
        return QUESTIONS.filter(function (q) { return !!solved[q.id]; }).length + ' / ' + TOTAL;
      }
    });
  }

  if (window.KejianReport && typeof window.KejianReport.mount === 'function') {
    window.KejianReport.mount({
      id: PAGE_ID,
      name: '雪地接力赛的冰蓝号牌配套练习',
      questions: QUESTIONS.map(function (q) {
        return { id: q.id, brief: q.stem, tag: q.tag };
      })
    });
  }

  function norm(s) {
    return String(s == null ? '' : s).replace(/[０-９]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 65248);
    }).trim();
  }

  function updateSummary() {
    var done = QUESTIONS.filter(function (q) { return !!solved[q.id]; }).length;
    var el = document.getElementById('progText');
    if (el) el.textContent = '已完成：' + done + ' / ' + TOTAL;
    var sn = document.getElementById('snProg');
    if (sn) sn.textContent = done + ' / ' + TOTAL;
  }

  function markQuestion(q) {
    var box = document.getElementById('box-' + q.id);
    if (box) box.classList.add('done');
    var st = document.getElementById('st-' + q.id);
    if (st) {
      st.textContent = '✓ 已做对';
      st.className = 'q-status ok';
    }
    var fb = document.getElementById('fb-' + q.id);
    if (fb && !fb.textContent.trim()) {
      fb.className = 'fb show ok';
      fb.textContent = '✅ 做对啦！' + q.explain;
    }
  }

  function render() {
    var root = document.getElementById('qList');
    if (!root) return;
    root.innerHTML = QUESTIONS.map(function (q) {
      state[q.id] = { picked: '' };
      var fig = q.figHtml ? '<div class="fig-box">' + q.figHtml + '</div>' : '';
      var body = q.type === 'choice'
        ? '<div class="opts">' + q.opts.map(function (o, idx) {
            return '<button class="opt-btn" type="button" data-qid="' + q.id + '" data-opt="' + idx + '">' + o + '</button>';
          }).join('') + '</div>'
        : '<div class="inp-row"><input class="num-inp" id="inp-' + q.id + '" type="text" inputmode="numeric" autocomplete="off" placeholder="输入 4 位号牌" /></div>';
      return '<article class="q-card" id="box-' + q.id + '">' +
        '<div class="q-head"><div><span class="q-num">第 ' + q.num + ' 题</span> <span class="q-tag ' + q.tagClass + '">' + q.tag + '</span></div>' +
        '<span class="q-status" id="st-' + q.id + '">待作答</span></div>' +
        '<p class="q-stem">' + q.stem + '</p>' + fig + body +
        '<div class="btn-row">' +
        '<button class="act-btn primary" type="button" data-check="' + q.id + '">检查答案</button>' +
        '<button class="act-btn" type="button" data-reset="' + q.id + '">重置本题</button>' +
        '</div><div class="fb" id="fb-' + q.id + '"></div></article>';
    }).join('');

    root.querySelectorAll('[data-qid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var qid = btn.getAttribute('data-qid');
        var q = QUESTIONS.filter(function (x) { return x.id === qid; })[0];
        var idx = Number(btn.getAttribute('data-opt'));
        state[qid].picked = q.opts[idx];
        document.querySelectorAll('#box-' + qid + ' .opt-btn').forEach(function (b) { b.classList.remove('picked'); });
        btn.classList.add('picked');
      });
    });

    root.querySelectorAll('[data-check]').forEach(function (btn) {
      btn.addEventListener('click', function () { check(btn.getAttribute('data-check')); });
    });
    root.querySelectorAll('[data-reset]').forEach(function (btn) {
      btn.addEventListener('click', function () { resetQ(btn.getAttribute('data-reset')); });
    });
  }

  function check(qid) {
    var q = QUESTIONS.filter(function (x) { return x.id === qid; })[0];
    if (!q) return;
    var val = q.type === 'choice' ? state[qid].picked : norm(document.getElementById('inp-' + qid).value);
    var fb = document.getElementById('fb-' + qid);
    if (!val) {
      fb.className = 'fb show warn';
      fb.textContent = '先选一个答案或填上数字再检查哦（空白不计错）。';
      return;
    }
    if (q.type !== 'choice' && !/^\d+$/.test(val)) {
      fb.className = 'fb show warn';
      fb.textContent = '请填写数字再检查哦（不计错）。';
      return;
    }
    if (val === q.ans) {
      solved[qid] = 1;
      markQuestion(q);
      fb.className = 'fb show ok';
      fb.textContent = '✅ 做对啦！' + q.explain;
      if (window.KejianReport && typeof window.KejianReport.pass === 'function') {
        window.KejianReport.pass(qid, val);
      }
      updateSummary();
    } else {
      misses[qid] = (misses[qid] || 0) + 1;
      if (window.KejianReport && typeof window.KejianReport.miss === 'function') {
        window.KejianReport.miss(qid, val);
      }
      if (misses[qid] === 1) {
        fb.className = 'fb show warn';
        fb.textContent = '💡 小提示：' + q.hint;
      } else {
        fb.className = 'fb show err';
        fb.textContent = '📖 讲解：正确答案是【' + q.ans + '】。' + q.explain;
      }
    }
  }

  function resetQ(qid) {
    state[qid].picked = '';
    var inp = document.getElementById('inp-' + qid);
    if (inp) inp.value = '';
    document.querySelectorAll('#box-' + qid + ' .opt-btn').forEach(function (b) { b.classList.remove('picked'); });
    var fb = document.getElementById('fb-' + qid);
    if (fb) {
      fb.className = 'fb';
      fb.textContent = '';
    }
  }

  function restore() {
    if (window.KejianReport && typeof window.KejianReport.restorePractice === 'function') {
      window.KejianReport.restorePractice({
        pageId: PAGE_ID,
        questions: QUESTIONS,
        solved: solved,
        misses: misses,
        mark: markQuestion,
        paint: updateSummary
      });
    }
    QUESTIONS.forEach(function (q) {
      if (!solved[q.id]) {
        var box = document.getElementById('box-' + q.id);
        if (box) box.classList.remove('done');
        var st = document.getElementById('st-' + q.id);
        if (st) { st.textContent = '待作答'; st.className = 'q-status'; }
        var fb = document.getElementById('fb-' + q.id);
        if (fb) {
          if (Number(misses[q.id]) >= 2) {
            fb.className = 'fb show err';
            fb.textContent = '📖 讲解：正确答案是【' + q.ans + '】。' + q.explain;
          } else if (fb.classList.contains('ok')) {
            fb.className = 'fb';
            fb.textContent = '';
          }
        }
      }
    });
    updateSummary();
  }

  render();
  restore();
  window.addEventListener('kejian-progress-synced', function (e) {
    if (e.detail && e.detail.pageId === PAGE_ID) restore();
  });
})();
