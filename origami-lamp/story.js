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
      title: '折纸温室的拼片灯',
      pageId: 'origami-lamp',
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
    if (counter) counter.textContent = '已点亮花灯：' + count + ' / 4';
    var badge = document.querySelector('.lamp-badge[data-lamp="' + idx + '"]');
    if (badge) badge.classList.add('lit');
    var dot = document.querySelector('.chap-dot[data-jump="ch' + idx + '"]');
    if (dot) dot.classList.add('solved');
  }

  // Font size toggle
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
  }
  window.addEventListener('scroll', syncActiveDot, { passive: true });
  window.addEventListener('load', syncActiveDot, { passive: true });

  // Chapter navigation pills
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

  // ========== Widget 1: 不等大图形画虚线切等大 ==========
  var w1Mode = 0; // 0: 1/4 square, 1: 1/8 triangle
  var w1Dashed = false;
  var w1Stage = document.getElementById('w1Stage');
  var w1Status = document.getElementById('w1Status');
  var w1ToggleBtn = document.getElementById('w1ToggleLine');
  var w1SwitchBtn = document.getElementById('w1SwitchPanel');

  function renderW1() {
    if (w1Mode === 0) {
      w1Stage.innerHTML =
        '<svg viewBox="0 0 260 198" width="250" aria-label="正方形灯面：左半边大长方形，右半边两小正方形，右上角涂色">' +
        '<rect x="45" y="15" width="160" height="160" rx="4" fill="#fffdf8" stroke="#6c4524" stroke-width="4"/>' +
        '<rect x="125" y="15" width="80" height="80" fill="#f5c663"/>' +
        '<line x1="125" y1="15" x2="125" y2="175" stroke="#6c4524" stroke-width="4"/>' +
        '<line x1="125" y1="95" x2="205" y2="95" stroke="#6c4524" stroke-width="4"/>' +
        (w1Dashed
          ? '<line x1="45" y1="95" x2="125" y2="95" stroke="#d43f33" stroke-width="4" stroke-dasharray="8 6"/>' +
            '<text x="85" y="60" text-anchor="middle" font-size="14" fill="#8b5a2b" font-weight="700">1份</text>' +
            '<text x="85" y="140" text-anchor="middle" font-size="14" fill="#8b5a2b" font-weight="700">1份</text>' +
            '<text x="165" y="60" text-anchor="middle" font-size="15" fill="#7a3e00" font-weight="800">亮 1 份</text>' +
            '<text x="165" y="140" text-anchor="middle" font-size="14" fill="#8b5a2b" font-weight="700">1份</text>'
          : '<text x="85" y="100" text-anchor="middle" font-size="14" fill="#8b5a2b" font-weight="700">大块</text>' +
            '<text x="165" y="60" text-anchor="middle" font-size="15" fill="#7a3e00" font-weight="800">亮着</text>' +
            '<text x="165" y="140" text-anchor="middle" font-size="14" fill="#8b5a2b" font-weight="700">小块</text>') +
        '</svg>';
    } else {
      w1Stage.innerHTML =
        '<svg viewBox="0 0 260 198" width="250" aria-label="正方形田字格灯面，右下角斜切两小三角形，亮起一个">' +
        '<rect x="45" y="15" width="160" height="160" rx="4" fill="#fffdf8" stroke="#6c4524" stroke-width="4"/>' +
        '<polygon points="125,95 205,95 205,175" fill="#f5c663"/>' +
        '<line x1="125" y1="15" x2="125" y2="175" stroke="#6c4524" stroke-width="4"/>' +
        '<line x1="45" y1="95" x2="205" y2="95" stroke="#6c4524" stroke-width="4"/>' +
        '<line x1="125" y1="95" x2="205" y2="175" stroke="#6c4524" stroke-width="4"/>' +
        (w1Dashed
          ? '<line x1="45" y1="15" x2="125" y2="95" stroke="#d43f33" stroke-width="3.5" stroke-dasharray="7 5"/>' +
            '<line x1="205" y1="15" x2="45" y2="175" stroke="#d43f33" stroke-width="3.5" stroke-dasharray="7 5"/>' +
            '<text x="125" y="188" text-anchor="middle" font-size="13" fill="#c93b2b" font-weight="800">全部切成 8 个一样大的小三角形！</text>'
          : '<text x="125" y="188" text-anchor="middle" font-size="13" fill="#5d6a78" font-weight="700">1/4 再对角切一半，占整张的几分之几？</text>') +
        '</svg>';
    }
  }
  renderW1();

  w1ToggleBtn.addEventListener('click', function () {
    w1Dashed = !w1Dashed;
    w1ToggleBtn.textContent = w1Dashed ? '隐藏等分虚线' : '✏️ 画上等分虚线';
    renderW1();
    if (w1Dashed) {
      w1Status.className = 'w-status warn';
      w1Status.textContent = w1Mode === 0
        ? '看！画上虚线后，整张灯面变成了 4 个一样大的小正方形，现在再选一次！'
        : '看！4 块田字格各斜切一刀，一共变成 8 个一样大的小三角形，亮着 1 个是几分之几？';
    }
  });

  w1SwitchBtn.addEventListener('click', function () {
    w1Mode = w1Mode === 0 ? 1 : 0;
    w1Dashed = false;
    w1ToggleBtn.textContent = '✏️ 画上等分虚线';
    w1SwitchBtn.textContent = w1Mode === 0 ? '切换第二块（斜切三角形）' : '切回第一块（一大两小）';
    w1Status.className = 'w-status';
    w1Status.textContent = w1Mode === 0 ? '第一块：画上虚线数一数亮着的部分占几分之几。' : '第二块：右下角 1/4 又被斜切了一半，亮着 1 个小三角形占几分之几？';
    renderW1();
  });

  document.querySelectorAll('#w1Choices button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ans = btn.getAttribute('data-ans');
      var target = w1Mode === 0 ? '1/4' : '1/8';
      if (ans === target) {
        w1Dashed = true;
        w1ToggleBtn.textContent = '隐藏等分虚线';
        renderW1();
        w1Status.className = 'w-status ok';
        w1Status.textContent = w1Mode === 0
          ? '🎉 答对啦！画上虚线平均分成 4 等份，亮着 1 份就是 1/4！还可以点「切换第二块」试试斜切三角形哟。'
          : '🎉 太棒啦！4 格各对角切 2 份共 8 份，亮着 1 个小三角形就是 1/8！';
        markSolved(1);
      } else {
        w1Status.className = 'w-status warn';
        w1Status.textContent = ans === '1/3'
          ? '咦？左边大长方形比右边小正方形大一倍，不是平均分哦！先点「✏️ 画上等分虚线」把它们切一样大再数！'
          : '再点「✏️ 画上等分虚线」，数一数整张正方形一共切成了几个同样大小的小块？';
      }
    });
  });

  // ========== Widget 2: 六边形同分母相加 2/6 + 3/6 = 5/6 ==========
  var w2Amber = 0;
  var w2Stage = document.getElementById('w2Stage');
  var w2Status = document.getElementById('w2Status');
  var w2AddBtn = document.getElementById('w2Add');
  var w2ResetBtn = document.getElementById('w2Reset');

  function hexPoints(cx, cy, r, i) {
    var a1 = (Math.PI / 3) * i - Math.PI / 2;
    var a2 = (Math.PI / 3) * (i + 1) - Math.PI / 2;
    return cx + ',' + cy + ' ' +
      (cx + r * Math.cos(a1)).toFixed(1) + ',' + (cy + r * Math.sin(a1)).toFixed(1) + ' ' +
      (cx + r * Math.cos(a2)).toFixed(1) + ',' + (cy + r * Math.sin(a2)).toFixed(1);
  }

  function renderW2() {
    var cx = 130, cy = 92, r = 74;
    var polys = '';
    for (var i = 0; i < 6; i++) {
      var fill = '#fffdf8';
      if (i === 4 || i === 5) fill = '#e57b42'; // 2 orange petals
      else if (i < w2Amber) fill = '#f2be49'; // up to 3 amber petals
      polys += '<polygon points="' + hexPoints(cx, cy, r, i) + '" fill="' + fill + '" stroke="#6c4524" stroke-width="3"/>';
    }
    var total = 2 + w2Amber;
    w2Stage.innerHTML =
      '<svg viewBox="0 0 260 190" width="250" aria-label="六边形灯框，6等份，已贴2瓣橘红和' + w2Amber + '瓣琥珀黄">' +
      polys +
      '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="#fffdf8" stroke="#6c4524" stroke-width="2.5"/>' +
      '<text x="130" y="182" text-anchor="middle" font-size="13.5" fill="#1d424a" font-weight="800">' +
      '橘红 2/6 ＋ 琥珀黄 ' + w2Amber + '/6 ＝ ' + total + '/6（总格数依然是 6 格！）</text></svg>';
    w2AddBtn.disabled = w2Amber >= 3;
  }
  renderW2();

  w2AddBtn.addEventListener('click', function () {
    if (w2Amber < 3) {
      w2Amber++;
      renderW2();
      if (w2Amber === 3) {
        w2Status.className = 'w-status warn';
        w2Status.textContent = '3 瓣琥珀黄全部贴好啦！数一数整盏灯框有几格、贴了多少格，选出正确答案！';
      }
    }
  });
  w2ResetBtn.addEventListener('click', function () {
    w2Amber = 0;
    renderW2();
    w2Status.className = 'w-status';
    w2Status.textContent = '已重置，请重新贴上 3 瓣琥珀黄纸瓣。';
  });

  document.querySelectorAll('#w2Choices button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ans = btn.getAttribute('data-ans');
      if (ans === '5/6') {
        w2Amber = 3;
        renderW2();
        w2Status.className = 'w-status ok';
        w2Status.textContent = '🎉 完全正确！2 个 1/6 加上 3 个 1/6 是 5 个 1/6（5/6），整盏灯依然只有 6 瓣，分母不变！';
        markSolved(2);
      } else if (ans === '5/12') {
        w2Status.className = 'w-status warn';
        w2Status.textContent = '咦？数一数灯框里一共有几瓣——还是 6 瓣，并没有裂成 12 瓣呀！同分母相加，分母不用加哦。';
      } else {
        w2Status.className = 'w-status warn';
        w2Status.textContent = '还留着 1 个空瓣透气呢，2 瓣加 3 瓣一共贴了几瓣？';
      }
    });
  });

  // ========== Widget 3: 1 - 3/8 = 5/8 ==========
  var w3Folded = false;
  var w3CutCount = 0;
  var w3Stage = document.getElementById('w3Stage');
  var w3Status = document.getElementById('w3Status');
  var w3FoldBtn = document.getElementById('w3Fold');
  var w3CutBtn = document.getElementById('w3Cut');
  var w3ResetBtn = document.getElementById('w3Reset');

  function wedgePath(cx, cy, r, i, total) {
    var a1 = (2 * Math.PI / total) * i - Math.PI / 2;
    var a2 = (2 * Math.PI / total) * (i + 1) - Math.PI / 2;
    var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    var x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    return 'M' + cx + ',' + cy + ' L' + x1.toFixed(1) + ',' + y1.toFixed(1) +
      ' A' + r + ',' + r + ' 0 0,1 ' + x2.toFixed(1) + ',' + y2.toFixed(1) + ' Z';
  }

  function renderW3() {
    var cx = 130, cy = 90, r = 72;
    var body = '';
    if (!w3Folded) {
      body = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fffaf0" stroke="#6c4524" stroke-width="3.5"/>' +
        '<text x="' + cx + '" y="' + (cy + 8) + '" text-anchor="middle" font-size="26" fill="#1d424a" font-weight="800">1</text>' +
        '<text x="130" y="182" text-anchor="middle" font-size="13.5" fill="#5d6a78" font-weight="700">一整张还没有折痕的圆纸（1）</text>';
    } else {
      for (var i = 0; i < 8; i++) {
        var removed = i < w3CutCount;
        var dx = removed ? 12 : 0;
        var fill = removed ? '#f3ece1' : '#f4c660';
        var dash = removed ? ' stroke-dasharray="4 3"' : '';
        body += '<path d="' + wedgePath(cx + dx, cy, r, i, 8) + '" fill="' + fill + '" stroke="#6c4524" stroke-width="2.5"' + dash + '/>';
      }
      var left = 8 - w3CutCount;
      body += '<text x="130" y="182" text-anchor="middle" font-size="13.5" fill="#1d424a" font-weight="800">' +
        '1 ＝ 8/8，已剪走 ' + w3CutCount + '/8，还剩 ' + left + '/8</text>';
    }
    w3Stage.innerHTML = '<svg viewBox="0 0 260 190" width="250" aria-label="圆纸对折成8等份再剪去3份">' + body + '</svg>';
    w3FoldBtn.disabled = w3Folded;
    w3CutBtn.disabled = !w3Folded || w3CutCount >= 3;
  }
  renderW3();

  w3FoldBtn.addEventListener('click', function () {
    w3Folded = true;
    renderW3();
    w3Status.className = 'w-status warn';
    w3Status.textContent = '一整张 1 变身成了 8/8！现在点 3 次「✂️ 剪走 1 瓣」，看看剩下几瓣！';
  });
  w3CutBtn.addEventListener('click', function () {
    if (w3CutCount < 3) {
      w3CutCount++;
      renderW3();
      if (w3CutCount === 3) {
        w3Status.className = 'w-status warn';
        w3Status.textContent = '剪走 3/8 啦！数一数剩下的金瓣，选出 1 − 3/8 的得数！';
      }
    }
  });
  w3ResetBtn.addEventListener('click', function () {
    w3Folded = false;
    w3CutCount = 0;
    renderW3();
    w3Status.className = 'w-status';
    w3Status.textContent = '已复原为完整的 1，先点对折按钮变身 8/8 吧！';
  });

  document.querySelectorAll('#w3Choices button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ans = btn.getAttribute('data-ans');
      if (ans === '5/8') {
        w3Folded = true;
        w3CutCount = 3;
        renderW3();
        w3Status.className = 'w-status ok';
        w3Status.textContent = '🎉 答对啦！把 1 变身成 8/8，8/8 − 3/8 ＝ 5/8，八角宫灯亮起来啦！';
        markSolved(3);
      } else {
        w3Status.className = 'w-status warn';
        w3Status.textContent = '先看 1 ＝ 8/8，从 8 份里剪走 3 份，8 − 3 等于几呢？';
      }
    });
  });

  // ========== Widget 4: 1/2 + 1/8 = 5/8, 1 - 5/8 = 3/8 ==========
  var w4Split = false;
  var w4Added = 0;
  var w4Stage = document.getElementById('w4Stage');
  var w4Status = document.getElementById('w4Status');
  var w4SplitBtn = document.getElementById('w4Split');
  var w4FillBtn = document.getElementById('w4Fill');
  var w4ResetBtn = document.getElementById('w4Reset');

  function renderW4() {
    var cx = 130, cy = 90, r = 72;
    var body = '';
    // Right half: i=0 (top-right, already lit 1/8), i=1,2,3 (empty slots to fill)
    for (var i = 0; i < 4; i++) {
      var isLit = (i === 0) || (i <= w4Added);
      body += '<path d="' + wedgePath(cx, cy, r, i, 8) + '" fill="' + (isLit ? '#f4c660' : '#fffdf8') + '" stroke="#6c4524" stroke-width="2.5"/>';
    }
    // Left half: one big semicircle (4/8)
    body += '<path d="M' + cx + ',' + (cy + r) + ' A' + r + ',' + r + ' 0 0,1 ' + cx + ',' + (cy - r) + ' Z" fill="#edb344" stroke="#6c4524" stroke-width="3"/>';
    if (w4Split) {
      for (var k = 5; k <= 7; k++) {
        var ang = (2 * Math.PI / 8) * k - Math.PI / 2;
        body += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + r * Math.cos(ang)).toFixed(1) + '" y2="' + (cy + r * Math.sin(ang)).toFixed(1) + '" stroke="#d43f33" stroke-width="3" stroke-dasharray="6 4"/>';
      }
    } else {
      body += '<text x="' + (cx - 34) + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="16" fill="#7a3e00" font-weight="800">1/2</text>';
    }
    var cur = 5 + w4Added;
    var msg = !w4Split
      ? '左半边 1/2 ＋ 右上角 1/8：先切出等分虚线！'
      : (w4Added < 3
          ? '4/8 ＋ 1/8 ＝ 5/8，已嵌入 ' + w4Added + ' 瓣，当前 ' + cur + '/8'
          : '8/8 ＝ 1！整朵冬至莲花灯全亮啦！');
    body += '<text x="130" y="182" text-anchor="middle" font-size="13.5" fill="#1d424a" font-weight="800">' + msg + '</text>';
    w4Stage.innerHTML = '<svg viewBox="0 0 260 190" width="250" aria-label="八瓣莲花灯底盘：左半边1/2拆成4/8加1/8再补3/8凑成1">' + body + '</svg>';
    w4SplitBtn.disabled = w4Split;
    w4FillBtn.disabled = !w4Split || w4Added >= 3;
  }
  renderW4();

  w4SplitBtn.addEventListener('click', function () {
    w4Split = true;
    renderW4();
    w4Status.className = 'w-status warn';
    w4Status.textContent = '左半边 1/2 变成了 4/8！加上右上角 1/8 已有 5/8，再点「✨ 嵌入 1 瓣金纸」补齐剩下的吧！';
  });
  w4FillBtn.addEventListener('click', function () {
    if (w4Added < 3) {
      w4Added++;
      renderW4();
      if (w4Added === 3) {
        w4Status.className = 'w-status warn';
        w4Status.textContent = '补了 3 瓣刚好凑成 8/8 ＝ 1！快选出“还差几分之几”点亮莲花主灯！';
      }
    }
  });
  w4ResetBtn.addEventListener('click', function () {
    w4Split = false;
    w4Added = 0;
    renderW4();
    w4Status.className = 'w-status';
    w4Status.textContent = '已重置，先给左半边 1/2 画上等分虚线吧！';
  });

  document.querySelectorAll('#w4Choices button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ans = btn.getAttribute('data-ans');
      if (ans === '3/8') {
        w4Split = true;
        w4Added = 3;
        renderW4();
        w4Status.className = 'w-status ok';
        w4Status.textContent = '🎉 恭喜通关！1/2 ＝ 4/8，4/8 ＋ 1/8 ＝ 5/8，还差 8/8 − 5/8 ＝ 3/8！整座温室亮起来啦！';
        markSolved(4);
      } else {
        w4Status.className = 'w-status warn';
        w4Status.textContent = '先把左半边 1/2 换成 4/8，4/8 ＋ 1/8 ＝ 5/8，从 8/8 里减去 5/8 还差几分之几？';
      }
    });
  });
})();
