(function () {
  'use strict';

  var chaps = ['ch1', 'ch2', 'ch3', 'ch4'].map(function (id) {
    return document.getElementById(id);
  });

  function activeChapterIdx() {
    var idx = 0;
    chaps.forEach(function (el, i) {
      if (el && el.getBoundingClientRect().top <= 240) idx = i;
    });
    return idx;
  }

  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '松果渡口的橡果船',
      pageId: 'acorn-ferry',
      reading: true,
      dir: '../index.html',
      progress: function () {
        return '第 ' + (activeChapterIdx() + 1) + ' / 4 章';
      }
    });
  }

  var solved = { 1: false, 2: false, 3: false, 4: false };

  function markSolved(idx) {
    solved[idx] = true;
    var count = Object.keys(solved).filter(function (k) { return solved[k]; }).length;
    var counter = document.getElementById('solvedCounter');
    if (counter) counter.textContent = '已发船任务：' + count + ' / 4';
    var badge = document.querySelector('.clue-badge[data-clue="' + idx + '"]');
    if (badge) badge.classList.add('lit');
    var dot = document.querySelector('.chap-dot[data-jump="ch' + idx + '"]');
    if (dot) dot.classList.add('solved');
  }

  var fontBtn = document.getElementById('fontToggle');
  if (fontBtn) {
    fontBtn.addEventListener('click', function () {
      document.body.classList.toggle('large-text');
      fontBtn.classList.toggle('active');
    });
  }

  function syncActiveDot() {
    var idx = activeChapterIdx();
    document.querySelectorAll('.chap-dot').forEach(function (btn, i) {
      btn.classList.toggle('current', i === idx);
    });
    var sn = document.getElementById('snProg');
    if (sn) sn.textContent = '第 ' + (idx + 1) + ' / 4 章';
  }
  window.addEventListener('scroll', syncActiveDot, { passive: true });
  window.addEventListener('load', syncActiveDot, { passive: true });

  document.querySelectorAll('.chap-dot').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.chap-dot').forEach(function (b) { b.classList.remove('current'); });
      btn.classList.add('current');
      var target = document.getElementById(btn.getAttribute('data-jump'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Lightbox zoom
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightboxImg');
  var lbClose = document.getElementById('lightboxClose');
  document.querySelectorAll('img[data-zoom="1"]').forEach(function (img) {
    img.addEventListener('click', function () {
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lb.classList.add('open');
    });
  });
  function closeLb() { lb.classList.remove('open'); }
  if (lbClose) lbClose.addEventListener('click', closeLb);
  if (lb) lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });

  // ========== Widget 1: 12 颗橡果切格分装器 ==========
  var w1Parts = 4; // 4, 3, or 6
  var w1Taken = 1;
  var w1Stage = document.getElementById('w1Stage');
  var w1Status = document.getElementById('w1Status');
  var w1Div4 = document.getElementById('w1Div4');
  var w1Div3 = document.getElementById('w1Div3');
  var w1Div6 = document.getElementById('w1Div6');
  var w1TakeMore = document.getElementById('w1TakeMore');
  var w1Reset = document.getElementById('w1Reset');

  function renderW1() {
    var perPart = 12 / w1Parts;
    var boxX = 24, boxY = 18, boxW = 292, boxH = 84;
    var cellW = boxW / w1Parts;
    var cells = '';
    for (var i = 0; i < w1Parts; i++) {
      var x = boxX + i * cellW;
      var picked = i < w1Taken;
      var bg = picked ? '#fde7c8' : '#fffdf8';
      cells += '<rect x="' + x + '" y="' + boxY + '" width="' + cellW + '" height="' + boxH + '" fill="' + bg + '" stroke="#7d5836" stroke-width="2.2"/>';
      // Draw perPart acorns centered symmetrically in cell
      var cx = x + cellW / 2;
      var pts = [];
      if (perPart === 3) {
        pts = [[cx, boxY + 26], [cx - 15, boxY + 56], [cx + 15, boxY + 56]];
      } else if (perPart === 4) {
        pts = [[cx - 16, boxY + 28], [cx + 16, boxY + 28], [cx - 16, boxY + 58], [cx + 16, boxY + 58]];
      } else {
        pts = [[cx, boxY + 28], [cx, boxY + 58]];
      }
      pts.forEach(function (p) {
        cells += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" fill="#8b5228" stroke="#4d2a10" stroke-width="1.4"/>' +
          '<path d="M' + (p[0] - 8) + ' ' + (p[1] - 2) + ' Q' + p[0] + ' ' + (p[1] - 11) + ' ' + (p[0] + 8) + ' ' + (p[1] - 2) + ' Z" fill="#5c3a1d"/>';
      });
    }
    var cap1 = '平均分成 ' + w1Parts + ' 份（每份 ' + perPart + ' 颗）';
    var cap2 = '已选 ' + w1Taken + ' 份 ＝ ' + w1Taken + '/' + w1Parts + '（共 ' + (w1Taken * perPart) + ' 颗）';
    w1Stage.innerHTML =
      '<svg viewBox="0 0 340 156" width="328" aria-label="12颗橡果平均分格示意图">' +
      cells +
      '<text x="170" y="124" text-anchor="middle" font-size="12" font-weight="800" fill="#1e4638">' + cap1 + '</text>' +
      '<text x="170" y="144" text-anchor="middle" font-size="12" font-weight="800" fill="#a6520e">' + cap2 + '</text>' +
      '</svg>';
    w1Div4.classList.toggle('active', w1Parts === 4);
    w1Div3.classList.toggle('active', w1Parts === 3);
    w1Div6.classList.toggle('active', w1Parts === 6);
    w1TakeMore.disabled = w1Taken >= w1Parts;
  }
  renderW1();

  function setW1Parts(n) {
    w1Parts = n;
    w1Taken = 1;
    renderW1();
    w1Status.className = 'w-status';
    w1Status.textContent = '现在把 12 颗橡果平均分成 ' + n + ' 份，每份 ' + (12 / n) + ' 颗，选 1 份是 1/' + n + '！';
  }
  w1Div4.addEventListener('click', function () { setW1Parts(4); });
  w1Div3.addEventListener('click', function () { setW1Parts(3); });
  w1Div6.addEventListener('click', function () { setW1Parts(6); });
  w1TakeMore.addEventListener('click', function () {
    if (w1Taken < w1Parts) {
      w1Taken++;
      renderW1();
      w1Status.className = 'w-status warn';
      w1Status.textContent = '选了 ' + w1Taken + ' 份，占整盒的 ' + w1Taken + '/' + w1Parts + '（里面有 ' + (w1Taken * (12 / w1Parts)) + ' 颗）！';
    }
  });
  w1Reset.addEventListener('click', function () {
    w1Taken = 1;
    renderW1();
    w1Status.className = 'w-status';
    w1Status.textContent = '已重置为选 1 份，继续观察份数与颗数的区别。';
  });

  document.querySelectorAll('#w1Choices button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ans = btn.getAttribute('data-ans');
      if (ans === '1/4') {
        w1Parts = 4;
        w1Taken = 1;
        renderW1();
        w1Status.className = 'w-status ok';
        w1Status.textContent = '🎉 答对啦！整盒平均分 4 份，绑丝带的是其中 1 份，所以是 1/4（虽然里面有 3 颗，但分子数的是“份数”）！';
        markSolved(1);
      } else if (ans === '3/4') {
        w1Status.className = 'w-status warn';
        w1Status.textContent = '差点被 3 颗绕进去啦！3/4 表示拿了 4 份里的 3 份（共 9 颗），绑丝带只占 1 份哦！';
      } else {
        w1Status.className = 'w-status warn';
        w1Status.textContent = '分母看“平均分成几份”，不是看每份几颗！盒子里隔成了 4 格，分母应该是 4。';
      }
    });
  });

  // ========== Widget 2: 双条叠比尺（同分子 / 同分母 + 交换左右） ==========
  var w2Cases = [
    { a: [1, 4], b: [1, 6], label: '同分子比每份大小' },
    { a: [1, 4], b: [1, 7], label: '同分子比每份大小' },
    { a: [2, 5], b: [1, 5], label: '同分母比份数多少' },
    { a: [4, 6], b: [5, 6], label: '同分母比份数多少' }
  ];
  var w2Idx = 0;
  var w2Swapped = false;
  var w2Revealed = false;
  var w2Stage = document.getElementById('w2Stage');
  var w2Status = document.getElementById('w2Status');
  var w2Btns = [
    document.getElementById('w2Case1'),
    document.getElementById('w2Case2'),
    document.getElementById('w2Case3'),
    document.getElementById('w2Case4')
  ];
  var w2RevealBtn = document.getElementById('w2Reveal');
  var w2SwapBtn = document.getElementById('w2Swap');

  function getW2Pair() {
    var c = w2Cases[w2Idx];
    return w2Swapped ? { left: c.b, right: c.a, label: c.label } : { left: c.a, right: c.b, label: c.label };
  }

  function renderW2() {
    var pair = getW2Pair();
    var L = pair.left, R = pair.right;
    var lv = L[0] / L[1], rv = R[0] / R[1];
    var sym = lv > rv ? '＞' : (lv < rv ? '＜' : '＝');
    var barX = 64, barW = 246, barH = 26;

    function drawBar(y, num, den, color, stroke, showFill) {
      var out = '<text x="20" y="' + (y + 18) + '" font-size="13" font-weight="800" fill="' + stroke + '">' + num + '/' + den + '</text>';
      var cw = barW / den;
      for (var i = 0; i < den; i++) {
        var fill = (showFill && i < num) ? color : '#fffdf8';
        out += '<rect x="' + (barX + i * cw).toFixed(2) + '" y="' + y + '" width="' + cw.toFixed(2) + '" height="' + barH + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/>';
      }
      return out;
    }

    var topLabel = '左边：' + L[0] + '/' + L[1] + '　' + (w2Revealed ? sym : '○') + '　右边：' + R[0] + '/' + R[1];
    var botNote = w2Revealed
      ? ('对齐一目了然：' + L[0] + '/' + L[1] + ' ' + sym + ' ' + R[0] + '/' + R[1] + '（' + pair.label + '）')
      : '先凭直觉选大小，再点「展开对齐比一比」验证！';

    w2Stage.innerHTML =
      '<svg viewBox="0 0 340 156" width="328" aria-label="两条等长薄荷糕分数叠比图">' +
      '<text x="170" y="22" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1e4638">' + topLabel + '</text>' +
      drawBar(38, L[0], L[1], '#b8e3c9', '#1e4638', w2Revealed) +
      drawBar(80, R[0], R[1], '#f9d79b', '#a6520e', w2Revealed) +
      '<text x="170" y="136" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2f6380">' + botNote + '</text>' +
      '</svg>';

    w2Btns.forEach(function (b, i) { b.classList.toggle('active', i === w2Idx); });
  }
  renderW2();

  w2Btns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      w2Idx = i;
      w2Swapped = false;
      w2Revealed = false;
      renderW2();
      w2Status.className = 'w-status';
      w2Status.textContent = '已切换比较组，先猜一猜再展开验证吧！';
    });
  });

  w2RevealBtn.addEventListener('click', function () {
    w2Revealed = true;
    renderW2();
    w2Status.className = 'w-status warn';
    w2Status.textContent = '已对齐涂色！比一比两条涂色长度，点下方「＞」「＜」「＝」确认答案！';
  });

  w2SwapBtn.addEventListener('click', function () {
    w2Swapped = !w2Swapped;
    // Preserve revealed state while flipping left/right dynamically
    renderW2();
    w2Status.className = 'w-status warn';
    w2Status.textContent = '左右已互换！注意开口方向要跟着更大的那一边转哦！';
  });

  document.querySelectorAll('#w2Choices button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ans = btn.getAttribute('data-ans');
      var pair = getW2Pair();
      var lv = pair.left[0] / pair.left[1], rv = pair.right[0] / pair.right[1];
      var expected = lv > rv ? '>' : (lv < rv ? '<' : '=');
      w2Revealed = true;
      renderW2();
      if (ans === expected) {
        w2Status.className = 'w-status ok';
        w2Status.textContent = '🎉 完全正确！' + pair.left[0] + '/' + pair.left[1] + ' ' + (expected === '>' ? '＞' : '＜') + ' ' + pair.right[0] + '/' + pair.right[1] + '，开口牢牢朝向更大的一边！';
        markSolved(2);
      } else {
        w2Status.className = 'w-status warn';
        w2Status.textContent = '再看一眼上面对齐后的涂色条：哪一条更长，开口就朝向哪一边哦！';
      }
    });
  });

  // ========== Widget 3: 六格船舱装填器 ==========
  var w3Step = 0; // 0: empty, 1: 2/6, 2: 5/6, 3: show 1 - 5/6 = 1/6
  var w3Stage = document.getElementById('w3Stage');
  var w3Status = document.getElementById('w3Status');
  var w3Btn1 = document.getElementById('w3Step1');
  var w3Btn2 = document.getElementById('w3Step2');
  var w3Btn3 = document.getElementById('w3Step3');
  var w3Reset = document.getElementById('w3Reset');

  function renderW3() {
    var x0 = 44, y0 = 16, cw = 84, ch = 46;
    var cells = '';
    for (var r = 0; r < 2; r++) {
      for (var c = 0; c < 3; c++) {
        var idx = r * 3 + c;
        var x = x0 + c * cw, y = y0 + r * ch;
        var bg = '#fffdf8', label = '空舱';
        if (w3Step >= 1 && idx < 2) { bg = '#fde7b6'; label = '生松子'; }
        else if (w3Step >= 2 && idx < 5) { bg = '#d6a46d'; label = '烤松子'; }
        else if (w3Step >= 3 && idx === 5) { bg = '#e7f6ee'; label = '差 1/6'; }
        cells += '<rect x="' + x + '" y="' + y + '" width="' + cw + '" height="' + ch + '" fill="' + bg + '" stroke="#6c4524" stroke-width="2.2"/>' +
          '<text x="' + (x + cw / 2) + '" y="' + (y + 28) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#2b241c">' + label + '</text>';
      }
    }
    var cap = w3Step === 0
      ? '船舱一共平均分成 6 格（整船 ＝ 6/6 ＝ 1）'
      : (w3Step === 1
        ? '早上装入 2 格：2/6（还空 4 格）'
        : (w3Step === 2
          ? '2/6 ＋ 3/6 ＝ 5/6（分母 6 不变，总格数没变！）'
          : '1 − 5/6 ＝ 6/6 − 5/6 ＝ 1/6（还差 1 格装满）'));

    w3Stage.innerHTML =
      '<svg viewBox="0 0 340 150" width="328" aria-label="六格船舱同分母加减与1减几分之几示意图">' +
      cells +
      '<text x="170" y="134" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e4638">' + cap + '</text>' +
      '</svg>';
    w3Btn1.disabled = w3Step >= 1;
    w3Btn2.disabled = w3Step !== 1;
    w3Btn3.disabled = w3Step !== 2;
  }
  renderW3();

  w3Btn1.addEventListener('click', function () {
    w3Step = 1; renderW3();
    w3Status.className = 'w-status warn';
    w3Status.textContent = '早上装好了 2/6！下一步：再装入中午的 3/6 烤松子！';
  });
  w3Btn2.addEventListener('click', function () {
    w3Step = 2; renderW3();
    w3Status.className = 'w-status warn';
    w3Status.textContent = '一共装了 5 格，船舱还是 6 格！点第 3 步看看离整船 1 还差多少！';
  });
  w3Btn3.addEventListener('click', function () {
    w3Step = 3; renderW3();
    w3Status.className = 'w-status warn';
    w3Status.textContent = '把 1 变成 6/6，6/6 − 5/6 ＝ 1/6！点击下方选出正确答案吧！';
  });
  w3Reset.addEventListener('click', function () {
    w3Step = 0; renderW3();
    w3Status.className = 'w-status';
    w3Status.textContent = '船舱已清空，请从第 1 步开始装松子。';
  });

  document.querySelectorAll('#w3Choices button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ans = btn.getAttribute('data-ans');
      if (ans === '5/6-1/6') {
        w3Step = 3; renderW3();
        w3Status.className = 'w-status ok';
        w3Status.textContent = '🎉 漂亮！同分母相加分母不变：2/6 ＋ 3/6 ＝ 5/6，还差 1 − 5/6 ＝ 6/6 − 5/6 ＝ 1/6！';
        markSolved(3);
      } else if (ans === '5/12') {
        w3Status.className = 'w-status warn';
        w3Status.textContent = '小心分母陷阱！船舱一共只有 6 格，不会变成 12 格哦，分母 6 保持不变！';
      } else {
        w3Status.className = 'w-status warn';
        w3Status.textContent = '6 格已经装了 5 格，6 − 5 等于几格空着呢？再数一数！';
      }
    });
  });

  // ========== Widget 4: 18 颗榛子分船点数台 ==========
  var w4Step = 0; // 0: raw 18, 1: 6 baskets of 3, 2: assign red 2 + blue 3 + left 1
  var w4Stage = document.getElementById('w4Stage');
  var w4Status = document.getElementById('w4Status');
  var w4PackBtn = document.getElementById('w4Pack');
  var w4ShipBtn = document.getElementById('w4Ship');
  var w4Reset = document.getElementById('w4Reset');

  function renderW4() {
    var x0 = 16, y0 = 20, cw = 51, ch = 74;
    var cells = '';
    for (var i = 0; i < 6; i++) {
      var x = x0 + i * cw;
      var bg = '#fffdf8', tag = '';
      if (w4Step >= 2) {
        if (i < 2) { bg = '#fde2dc'; tag = '红帆'; }
        else if (i < 5) { bg = '#dceafa'; tag = '蓝帆'; }
        else { bg = '#e7f6ee'; tag = '留守'; }
      }
      if (w4Step >= 1) {
        cells += '<rect x="' + x + '" y="' + y0 + '" width="' + (cw - 4) + '" height="' + ch + '" rx="7" fill="' + bg + '" stroke="#7d5836" stroke-width="2"/>';
        if (tag) {
          cells += '<text x="' + (x + (cw - 4) / 2) + '" y="' + (y0 + 15) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#22302a">' + tag + '</text>';
        }
      }
      var cx = x + (cw - 4) / 2;
      var pts = [[cx, y0 + 32], [cx - 10, y0 + 54], [cx + 10, y0 + 54]];
      pts.forEach(function (p) {
        cells += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6.5" fill="#9c5a2b" stroke="#532d12" stroke-width="1.3"/>';
      });
    }
    var cap = w4Step === 0
      ? '一共有 18 颗榛子（先按分母 6 平均分篮）'
      : (w4Step === 1
        ? '平均装进 6 篮：每篮 18 ÷ 6 ＝ 3 颗！'
        : '红帆2篮(6颗)＋蓝帆3篮(9颗)＝15颗，留守剩1篮(3颗)');
    w4Stage.innerHTML =
      '<svg viewBox="0 0 340 138" width="328" aria-label="18颗榛子平均分6篮分配示意图">' +
      (w4Step === 0 ? '<rect x="14" y="18" width="308" height="78" rx="8" fill="#fffdf8" stroke="#7d5836" stroke-width="2.5"/>' : '') +
      cells +
      '<text x="170" y="122" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e4638">' + cap + '</text>' +
      '</svg>';
    w4PackBtn.disabled = w4Step >= 1;
    w4ShipBtn.disabled = w4Step !== 1;
  }
  renderW4();

  w4PackBtn.addEventListener('click', function () {
    w4Step = 1; renderW4();
    w4Status.className = 'w-status warn';
    w4Status.textContent = '装好啦！18 ÷ 6 ＝ 3 颗，每 1 篮就是 1/6。下一步：按 2/6 和 3/6 分配给两只帆船！';
  });
  w4ShipBtn.addEventListener('click', function () {
    w4Step = 2; renderW4();
    w4Status.className = 'w-status warn';
    w4Status.textContent = '分配完成！数一数红帆 2 篮和蓝帆 3 篮合起来运走几颗、留守小松鼠剩几颗！';
  });
  w4Reset.addEventListener('click', function () {
    w4Step = 0; renderW4();
    w4Status.className = 'w-status';
    w4Status.textContent = '已重置，请先按分母 6 平均分装榛子。';
  });

  document.querySelectorAll('#w4Choices button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ans = btn.getAttribute('data-ans');
      if (ans === '15-3') {
        w4Step = 2; renderW4();
        w4Status.className = 'w-status ok';
        w4Status.textContent = '🎉 全部通关！每篮 18÷6＝3 颗，红帆 6 颗＋蓝帆 9 颗＝运走 15 颗，留守剩 1 篮＝3 颗！';
        markSolved(4);
      } else if (ans === '5-13') {
        w4Status.className = 'w-status warn';
        w4Status.textContent = '5 是篮数（2 篮＋3 篮），不是颗数哦！每篮有 3 颗，5 篮一共有多少颗？';
      } else {
        w4Status.className = 'w-status warn';
        w4Status.textContent = '再算算：红帆 2 篮（6 颗）加上蓝帆 3 篮（9 颗）一共是几颗呢？';
      }
    });
  });
})();
