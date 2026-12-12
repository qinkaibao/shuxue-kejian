(function () {
  var currentChap = 1;
  var bookEl = document.getElementById('book');

  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '雪地接力赛的冰蓝号牌',
      pageId: 'snow-relay',
      reading: true,
      dir: '../index.html',
      home: function () {
        goToChapter(1, false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      progress: function () {
        if (!bookEl || bookEl.classList.contains('paged-mode')) {
          return '第 ' + currentChap + ' / 4 章';
        }
        var chaps = Array.prototype.slice.call(document.querySelectorAll('.chapter'));
        var idx = 0;
        chaps.forEach(function (c, i) {
          if (c.getBoundingClientRect().top <= 220) idx = i;
        });
        return '第 ' + (idx + 1) + ' / 4 章';
      }
    });
    var snSheet = document.getElementById('snSheet');
    if (snSheet) {
      snSheet.addEventListener('click', function (e) {
        var btn = e.target && e.target.closest ? e.target.closest('button[data-go]') : null;
        if (!btn) return;
        var targetEl = document.getElementById(btn.getAttribute('data-go'));
        var chapEl = targetEl && targetEl.closest ? targetEl.closest('.chapter') : null;
        if (chapEl && chapEl.getAttribute('data-chap')) {
          goToChapter(Number(chapEl.getAttribute('data-chap')), true);
        }
      }, true);
    }
  }

  var soundOn = true;
  var audioCtx = null;
  function playNote(freq, duration, delay) {
    if (!soundOn) return;
    duration = duration || 0.22;
    delay = delay || 0;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var t = audioCtx.currentTime + delay;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.1, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    } catch (e) {}
  }
  function playClick() { playNote(587.33, 0.12, 0); }
  function playWarn() { playNote(261.63, 0.18, 0); playNote(233.08, 0.2, 0.1); }
  function playChime() {
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { playNote(f, 0.28, i * 0.08); });
  }

  var solved = { 1: false, 2: false, 3: false, 4: false };
  var modeBtn = document.getElementById('modeToggle');
  var soundBtn = document.getElementById('soundToggle');
  var starCounter = document.getElementById('starCounter');
  var celebrateBox = document.getElementById('celebrateBox');

  function showFb(id, cls, text) {
    var el = document.getElementById(id);
    if (!el) return;
    el.className = 'feedback show ' + cls;
    el.textContent = text;
  }

  function markSolved(chap) {
    if (!solved[chap]) {
      solved[chap] = true;
      var dot = document.querySelector('.chap-dot[data-chap="' + chap + '"]');
      if (dot) dot.classList.add('solved');
      var st = document.getElementById('status-' + chap);
      if (st) { st.textContent = '✦ 已核对通过'; st.classList.add('done'); }
      var count = Object.keys(solved).filter(function (k) { return solved[k]; }).length;
      if (starCounter) starCounter.innerHTML = '已核对关卡：<strong>' + count + ' / 4</strong>';
      if (count === 4 && celebrateBox) celebrateBox.classList.add('show');
      playChime();
    }
  }

  function refreshSiteNavProgress() {
    try { window.dispatchEvent(new Event('scroll')); } catch (e) {}
  }

  function goToChapter(n, shouldScroll) {
    currentChap = n;
    document.querySelectorAll('.chap-dot').forEach(function (d) {
      d.classList.toggle('current', Number(d.getAttribute('data-chap')) === n);
    });
    document.querySelectorAll('.chapter').forEach(function (c) {
      c.classList.toggle('active', Number(c.getAttribute('data-chap')) === n);
    });
    refreshSiteNavProgress();
    var target = document.getElementById('chap-' + n);
    if (shouldScroll !== false && target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.querySelectorAll('.chap-dot').forEach(function (btn) {
    btn.addEventListener('click', function () { playClick(); goToChapter(Number(btn.getAttribute('data-chap'))); });
  });
  document.querySelectorAll('[data-goto]').forEach(function (btn) {
    btn.addEventListener('click', function () { playClick(); goToChapter(Number(btn.getAttribute('data-goto'))); });
  });

  if (modeBtn) {
    modeBtn.addEventListener('click', function () {
      playClick();
      var isPaged = bookEl.classList.toggle('paged-mode');
      modeBtn.classList.toggle('active', isPaged);
      modeBtn.textContent = isPaged ? '📖 绘本翻页' : '📜 全文滚动';
      refreshSiteNavProgress();
    });
  }
  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      soundBtn.textContent = soundOn ? '🔔 音效：开' : '🔕 音效：关';
      if (soundOn) playClick();
    });
  }

  // Lightbox
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCap = document.getElementById('lightboxCap');
  document.querySelectorAll('.zoomable').forEach(function (wrap) {
    wrap.addEventListener('click', function () {
      var img = wrap.querySelector('img');
      if (!img) return;
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCap.textContent = wrap.getAttribute('data-cap') || img.alt || '';
      lightbox.classList.add('open');
    });
  });
  if (lightbox) {
    lightbox.addEventListener('click', function () { lightbox.classList.remove('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lightbox.classList.remove('open'); });
  }

  // Widget 1: Bib code 3024
  document.querySelectorAll('[data-w1]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-w1');
      if (v === '3024') {
        showFb('fb1', 'ok', '答对啦！3 表示三年级，02 表示 2 班（用 0 占住十位空座），4 表示第 4 棒！');
        markSolved(1);
      } else if (v === '324') {
        playWarn();
        showFb('fb1', 'warn', '只有 3 位数字哦！班级占固定的两位，2 班前面必须补 0 占位。');
      } else {
        playWarn();
        showFb('fb1', 'warn', '3204 中间两位是 20，代表 20 班啦！2 班应该把 0 补在 2 的左边。');
      }
    });
  });

  // Widget 2: 3/5 vs 4/5 interactive cells + flip
  var w2Flip = false;
  function updateW2() {
    var b1 = document.querySelectorAll('#barA .strip-cell.blue').length;
    var b2 = document.querySelectorAll('#barB .strip-cell.blue').length;
    document.getElementById('cntA').textContent = b1;
    document.getElementById('cntB').textContent = b2;
    var targetA = w2Flip ? 4 : 3;
    var targetB = w2Flip ? 3 : 4;
    var nameA = w2Flip ? '二班' : '一班';
    var nameB = w2Flip ? '一班' : '二班';
    if (b1 === targetA && b2 === targetB) {
      var sign = w2Flip ? '＞' : '＜';
      showFb('fb2', 'ok', '核对成功！' + nameA + ' ' + b1 + '/5 ' + sign + ' ' + nameB + ' ' + b2 + '/5，不管怎么交换位置，大嘴巴永远朝向格数更多的那一边！');
      markSolved(2);
    } else {
      var fb = document.getElementById('fb2');
      if (fb) {
        fb.className = 'feedback';
        fb.textContent = '';
      }
    }
  }
  document.querySelectorAll('#barA .strip-cell, #barB .strip-cell').forEach(function (cell) {
    cell.addEventListener('click', function () {
      playClick();
      var on = cell.classList.toggle('blue');
      cell.setAttribute('aria-pressed', on ? 'true' : 'false');
      updateW2();
    });
  });
  var flipBtn = document.getElementById('w2Flip');
  if (flipBtn) {
    flipBtn.addEventListener('click', function () {
      playClick();
      var cellsA = Array.prototype.slice.call(document.querySelectorAll('#barA .strip-cell'));
      var cellsB = Array.prototype.slice.call(document.querySelectorAll('#barB .strip-cell'));
      var stateA = cellsA.map(function (c) { return c.classList.contains('blue'); });
      var stateB = cellsB.map(function (c) { return c.classList.contains('blue'); });
      cellsA.forEach(function (c, i) {
        var on = !!stateB[i];
        c.classList.toggle('blue', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      cellsB.forEach(function (c, i) {
        var on = !!stateA[i];
        c.classList.toggle('blue', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      w2Flip = !w2Flip;
      document.getElementById('lblA').textContent = w2Flip ? '二班（请涂 4 格）' : '一班（请涂 3 格）';
      document.getElementById('lblB').textContent = w2Flip ? '一班（请涂 3 格）' : '二班（请涂 4 格）';
      updateW2();
    });
  }

  // Widget 3: Unequal vs Equal 100m track
  function renderTrack(even) {
    var box = document.getElementById('trackVis');
    if (!box) return;
    var segs = even ? [25, 25, 25, 25] : [20, 20, 30, 30];
    box.innerHTML = segs.map(function (m, i) {
      var bg = i === 0 ? (even ? '#e6f2ff' : '#fdecec') : '#fff';
      var bdr = i < 3 ? (even ? '2px solid #2e78c7' : '2px solid #b83b3b') : 'none';
      return '<div style="width:' + m + '%;background:' + bg + ';border-right:' + bdr + ';display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;">' + m + 'm</div>';
    }).join('');
    if (even) {
      showFb('fb3', 'ok', '重插成功！100 米平均分成 4 段，每段都是 25 米，第一段稳稳占整条冲刺道的 1/4！');
      markSolved(3);
    } else {
      playWarn();
      showFb('fb3', 'warn', '这四段是 20m、20m、30m、30m，长短不相等，没有平均分，第一段不能写成 1/4！');
    }
  }
  var btnUneven = document.getElementById('btnUneven');
  var btnEven = document.getElementById('btnEven');
  if (btnUneven) btnUneven.addEventListener('click', function () { renderTrack(false); });
  if (btnEven) btnEven.addEventListener('click', function () { renderTrack(true); });

  // Widget 4: 40m 1/2 vs 100m 1/4
  document.querySelectorAll('[data-w4]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = btn.getAttribute('data-w4');
      var vis = document.getElementById('w4Vis');
      if (vis) vis.style.display = 'block';
      if (v === 'long') {
        showFb('fb4', 'ok', '火眼金睛！长道 100 米的 1/4 是 25 米，短道 40 米的 1/2 是 20 米，长道多跑了 5 米！');
        markSolved(4);
      } else {
        playWarn();
        showFb('fb4', 'warn', '展开纸条看一看：短道全程只有 40 米，一半是 20 米；长道全程 100 米，1/4 是 25 米，长道跑得更远哦！');
      }
    });
  });
})();
