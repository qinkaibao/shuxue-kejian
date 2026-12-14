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
      title: '雾晨站台的蓝莓案',
      pageId: 'berry-case',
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
    if (counter) counter.textContent = '已破解线索：' + count + ' / 4';
    var badge = document.querySelector('.clue-badge[data-clue="' + idx + '"]');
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

  // ========== Widget 1: 24 颗蓝莓按分母 8 平均分格 ==========
  var w1Step = 0; // 0: raw 24, 1: split 8 cells, 2: mark 1/8 + 3/8
  var w1Stage = document.getElementById('w1Stage');
  var w1Status = document.getElementById('w1Status');
  var w1SplitBtn = document.getElementById('w1Split');
  var w1MarkBtn = document.getElementById('w1Mark');
  var w1ResetBtn = document.getElementById('w1Reset');

  function renderW1() {
    var cells = '';
    var berries = '';
    var colW = 64, rowH = 62, x0 = 22, y0 = 14;
    for (var r = 0; r < 2; r++) {
      for (var c = 0; c < 4; c++) {
        var idx = r * 4 + c; // 0..7
        var x = x0 + c * colW;
        var y = y0 + r * rowH;
        var bg = '#fffdf8';
        var tag = '';
        if (w1Step >= 2) {
          if (idx === 0) { bg = '#fde7c8'; tag = '试吃1/8'; }
          else if (idx === 1 || idx === 4 || idx === 5) { bg = '#dce8fb'; tag = '留样'; }
          else { bg = '#e9f7ee'; tag = '正装'; }
        }
        if (w1Step >= 1) {
          cells += '<rect x="' + x + '" y="' + y + '" width="' + colW + '" height="' + rowH + '" fill="' + bg + '" stroke="#7d5836" stroke-width="2.5"/>';
          if (tag) {
            cells += '<text x="' + (x + colW / 2) + '" y="' + (y + 13) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2c3e55">' + tag + '</text>';
          }
        }
        // 3 berries in a triangle inside each cell
        var pts = [[x + 32, y + 26], [x + 21, y + 45], [x + 43, y + 45]];
        pts.forEach(function (p) {
          berries += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7.5" fill="#3a528a" stroke="#1d2b4c" stroke-width="1.4"/>' +
            '<circle cx="' + (p[0] - 2.2) + '" cy="' + (p[1] - 2.2) + '" r="2" fill="#9cb3e6"/>';
        });
      }
    }
    var caption = w1Step === 0
      ? '整盒一共 24 颗蓝莓（还没分格）'
      : (w1Step === 1
        ? '平均分成 8 格：每格 24 ÷ 8 ＝ 3 颗！'
        : '试吃 1 格(3颗) ＋ 留样 3 格(9颗) ＝ 12 颗；正装剩 4 格！');
    w1Stage.innerHTML =
      '<svg viewBox="0 0 300 166" width="290" aria-label="24颗蓝莓平均分8格示意图">' +
      '<rect x="20" y="12" width="260" height="128" rx="6" fill="#fffdf8" stroke="#6c4524" stroke-width="3.5"/>' +
      cells + berries +
      '<text x="150" y="156" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1f3550">' + caption + '</text>' +
      '</svg>';
    w1SplitBtn.disabled = w1Step >= 1;
    w1MarkBtn.disabled = w1Step !== 1;
  }
  renderW1();

  w1SplitBtn.addEventListener('click', function () {
    w1Step = 1;
    renderW1();
    w1Status.className = 'w-status warn';
    w1Status.textContent = '分好啦！24 颗平均分成 8 格，每格有 3 颗。下一步：标出试吃 1/8 和留样 3/8！';
  });
  w1MarkBtn.addEventListener('click', function () {
    w1Step = 2;
    renderW1();
    w1Status.className = 'w-status warn';
    w1Status.textContent = '标好啦！数一数右边绿色的正装还剩几格、一共多少颗？点击下方选项作答！';
  });
  w1ResetBtn.addEventListener('click', function () {
    w1Step = 0;
    renderW1();
    w1Status.className = 'w-status';
    w1Status.textContent = '已复原，请重新按分母 8 分格。';
  });

  document.querySelectorAll('#w1Choices button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ans = btn.getAttribute('data-ans');
      if (ans === '12') {
        w1Step = 2;
        renderW1();
        w1Status.className = 'w-status ok';
        w1Status.textContent = '🎉 破案成功！每格 24÷8＝3 颗，试吃 1 格(3颗)、留样 3 格(9颗)，正装剩 4 格＝12 颗！';
        markSolved(1);
      } else if (ans === '20') {
        w1Status.className = 'w-status warn';
        w1Status.textContent = '咦？1/8 不是 1 颗，3/8 也不是 3 颗哦！先点「按分母 8 平均分成 8 格」看看每格有几颗！';
      } else {
        w1Status.className = 'w-status warn';
        w1Status.textContent = '9 颗是留样 3/8 的颗数，题目问的是「正装礼盒还剩多少颗」哦，再数数右边剩下几格！';
      }
    });
  });

  // ========== Widget 2: 归一红绳（3 个结 24 分米 → 5 个结 40 分米） ==========
  var w2UnitReady = false;
  var w2Knots = 0;
  var w2Stage = document.getElementById('w2Stage');
  var w2Status = document.getElementById('w2Status');
  var w2UnitBtn = document.getElementById('w2Unit');
  var w2AddBtn = document.getElementById('w2Add');
  var w2ResetBtn = document.getElementById('w2Reset');

  function renderW2() {
    var segW = 46, x0 = 32;
    var topBars = '';
    for (var i = 0; i < 3; i++) {
      var x = x0 + i * segW;
      topBars += '<rect x="' + x + '" y="22" width="' + segW + '" height="22" rx="4" fill="#d94e43" stroke="#7a1e16" stroke-width="2"/>' +
        '<text x="' + (x + segW / 2) + '" y="37" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">' + (w2UnitReady ? '8分米' : '1个结') + '</text>';
    }
    var botBars = '';
    for (var j = 0; j < w2Knots; j++) {
      var bx = x0 + j * segW;
      botBars += '<rect x="' + bx + '" y="86" width="' + segW + '" height="24" rx="4" fill="#e69128" stroke="#8a4c08" stroke-width="2"/>' +
        '<text x="' + (bx + segW / 2) + '" y="102" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">8分米</text>';
    }
    // 40 dm ruler line underneath (5 * 46 = 230)
    var ruler = '<line x1="' + x0 + '" y1="120" x2="' + (x0 + 5 * segW) + '" y2="120" stroke="#1f3550" stroke-width="2.5" stroke-dasharray="5 3"/>' +
      '<text x="' + (x0 + 2.5 * segW) + '" y="136" text-anchor="middle" font-size="12" font-weight="700" fill="#1f3550">手边红绳总长：40 分米（已接 ' + w2Knots + ' 个结 ＝ ' + (w2Knots * 8) + ' 分米）</text>';

    w2Stage.innerHTML =
      '<svg viewBox="0 0 300 150" width="290" aria-label="3个中国结24分米与5个中国结红绳对照图">' +
      '<text x="32" y="15" font-size="12" font-weight="800" fill="#7a1e16">已知：3 个中国结共用 24 分米</text>' +
      topBars +
      '<text x="32" y="78" font-size="12" font-weight="800" fill="#8a4c08">目标：再接 5 个同样的中国结</text>' +
      botBars + ruler +
      '</svg>';
    w2UnitBtn.disabled = w2UnitReady;
    w2AddBtn.disabled = !w2UnitReady || w2Knots >= 5;
  }
  renderW2();

  w2UnitBtn.addEventListener('click', function () {
    w2UnitReady = true;
    renderW2();
    w2Status.className = 'w-status warn';
    w2Status.textContent = '量出来啦！24 ÷ 3 ＝ 8 分米/个。现在点「＋ 接上 1 个中国结」，一直接到 5 个！';
  });
  w2AddBtn.addEventListener('click', function () {
    if (w2Knots < 5) {
      w2Knots++;
      renderW2();
      if (w2Knots === 5) {
        w2Status.className = 'w-status warn';
        w2Status.textContent = '5 个中国结全接齐啦！看看总长度和 40 分米虚线尺正好对齐没？选出结论吧！';
      }
    }
  });
  w2ResetBtn.addEventListener('click', function () {
    w2UnitReady = false;
    w2Knots = 0;
    renderW2();
    w2Status.className = 'w-status';
    w2Status.textContent = '已重置，请先除以 3 量出 1 个中国结的长度。';
  });

  document.querySelectorAll('#w2Choices button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ans = btn.getAttribute('data-ans');
      if (ans === 'exact') {
        w2UnitReady = true;
        w2Knots = 5;
        renderW2();
        w2Status.className = 'w-status ok';
        w2Status.textContent = '🎉 完全正确！先归一 24÷3＝8 分米/个，再算 5 个要 8×5＝40 分米，不多不少刚刚好！';
        markSolved(2);
      } else {
        w2Status.className = 'w-status warn';
        w2Status.textContent = '再核对一下：每个中国结 24÷3＝8 分米，5 个一共需要 8×5 等于多少分米呢？';
      }
    });
  });

  // ========== Widget 3: 两台台秤并排消元 ==========
  var w3Step = 0; // 0: both, 1: cancel 1 box + 3 jars, 2: sub 3 jars on left
  var w3Stage = document.getElementById('w3Stage');
  var w3Status = document.getElementById('w3Status');
  var w3CancelBtn = document.getElementById('w3Cancel');
  var w3SubBtn = document.getElementById('w3Sub');
  var w3ResetBtn = document.getElementById('w3Reset');

  function drawJar(x, y, dim, highlight) {
    var op = dim ? '0.25' : '1';
    var stroke = highlight ? '#d43f33' : '#8a5314';
    var sw = highlight ? '2.6' : '1.6';
    return '<g opacity="' + op + '">' +
      '<rect x="' + x + '" y="' + y + '" width="18" height="24" rx="4" fill="#f2b841" stroke="' + stroke + '" stroke-width="' + sw + '"/>' +
      '<rect x="' + (x + 2) + '" y="' + (y - 4) + '" width="14" height="5" rx="2" fill="#e6d3b3" stroke="' + stroke + '" stroke-width="1.2"/>' +
      '</g>';
  }

  function renderW3() {
    var leftDim = (w3Step === 1);
    var leftJarsDim = (w3Step >= 1);
    var leftBoxDim = (w3Step === 1);
    var rightSameDim = (w3Step >= 1);
    var rightExtraHl = (w3Step >= 1);

    var svg = '<svg viewBox="0 0 300 162" width="290" aria-label="两台台秤对比：左秤1箱3罐重7千克，右秤1箱4罐重9千克">';
    // Left scale
    svg += '<rect x="16" y="16" width="124" height="114" rx="12" fill="#fffdf8" stroke="#c8b38c" stroke-width="2"/>';
    svg += '<text x="78" y="34" text-anchor="middle" font-size="12" font-weight="800" fill="#1f3550">左秤：7 千克</text>';
    svg += '<rect x="34" y="66" width="88" height="26" rx="4" fill="#c99c66" stroke="#6e471b" stroke-width="2" opacity="' + (leftBoxDim ? '0.28' : '1') + '"/>';
    svg += '<text x="78" y="83" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" opacity="' + (leftBoxDim ? '0.35' : '1') + '">空木箱</text>';
    svg += drawJar(40, 44, leftJarsDim, false) + drawJar(69, 44, leftJarsDim, false) + drawJar(98, 44, leftJarsDim, false);
    svg += '<text x="78" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="#596778">' + (w3Step === 2 ? '7 − 6 ＝ 1 千克！' : '1 箱 ＋ 3 罐') + '</text>';

    // Right scale
    svg += '<rect x="158" y="16" width="128" height="114" rx="12" fill="#fffdf8" stroke="#c8b38c" stroke-width="2"/>';
    svg += '<text x="222" y="34" text-anchor="middle" font-size="12" font-weight="800" fill="#1f3550">右秤：9 千克</text>';
    svg += '<rect x="172" y="66" width="100" height="26" rx="4" fill="#c99c66" stroke="#6e471b" stroke-width="2" opacity="' + (rightSameDim ? '0.28' : '1') + '"/>';
    svg += '<text x="222" y="83" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" opacity="' + (rightSameDim ? '0.35' : '1') + '">空木箱</text>';
    svg += drawJar(174, 44, rightSameDim, false) + drawJar(197, 44, rightSameDim, false) + drawJar(220, 44, rightSameDim, false) + drawJar(245, 44, false, rightExtraHl);
    svg += '<text x="222" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + (rightExtraHl ? '#c93b2b' : '#596778') + '">' + (rightExtraHl ? '多 1 罐 ＝ 9−7 ＝ 2 千克' : '1 箱 ＋ 4 罐') + '</text>';

    var cap = w3Step === 0
      ? '左右两台秤差了什么？点上方按钮消元试试！'
      : (w3Step === 1
        ? '抵消相同部分：1 罐蜂蜜 ＝ 9 − 7 ＝ 2 千克！'
        : '左秤 3 罐重 3×2＝6 千克，空木箱 ＝ 7−6 ＝ 1 千克 ＝ 1000 克！');
    svg += '<text x="150" y="150" text-anchor="middle" font-size="12" font-weight="800" fill="#1f3550">' + cap + '</text></svg>';

    w3Stage.innerHTML = svg;
    w3CancelBtn.disabled = w3Step >= 1;
    w3SubBtn.disabled = w3Step !== 1;
  }
  renderW3();

  w3CancelBtn.addEventListener('click', function () {
    w3Step = 1;
    renderW3();
    w3Status.className = 'w-status warn';
    w3Status.textContent = '消掉相同的「1 箱＋3 罐」后，一眼看出 1 罐蜂蜜＝2 千克！下一步：从左秤减掉 3 罐蜂蜜！';
  });
  w3SubBtn.addEventListener('click', function () {
    w3Step = 2;
    renderW3();
    w3Status.className = 'w-status warn';
    w3Status.textContent = '算出来空木箱重 1 千克！快换算成「克」，选出托运单上该填的答案！';
  });
  w3ResetBtn.addEventListener('click', function () {
    w3Step = 0;
    renderW3();
    w3Status.className = 'w-status';
    w3Status.textContent = '已复原两台秤，请先消掉相同部分。';
  });

  document.querySelectorAll('#w3Choices button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ans = btn.getAttribute('data-ans');
      if (ans === '1000g') {
        w3Step = 2;
        renderW3();
        w3Status.className = 'w-status ok';
        w3Status.textContent = '🎉 漂亮！1 罐蜂蜜 2 千克，空木箱 7 − 6 ＝ 1 千克 ＝ 1000 克，单位陷阱没骗过你！';
        markSolved(3);
      } else if (ans === '1g') {
        w3Status.className = 'w-status warn';
        w3Status.textContent = '哎呀，空木箱是 1「千克」，不是 1「克」哦！1 千克等于多少克呢？';
      } else {
        w3Status.className = 'w-status warn';
        w3Status.textContent = '2000 克（2 千克）是 1 罐蜂蜜的重量，题目问的是「空木箱」净重哦！';
      }
    });
  });

  // ========== Widget 4: 树杈算式与金色小括号 ==========
  var w4Mode = 'init'; // init | noParen | withParen
  var w4Stage = document.getElementById('w4Stage');
  var w4Status = document.getElementById('w4Status');
  var w4NoBtn = document.getElementById('w4NoParen');
  var w4AddBtn = document.getElementById('w4AddParen');
  var w4ResetBtn = document.getElementById('w4Reset');

  function renderW4() {
    var screenBg = w4Mode === 'noParen' ? '#fdecec' : (w4Mode === 'withParen' ? '#e7f6ee' : '#f4f1ea');
    var screenStroke = w4Mode === 'noParen' ? '#c93b2b' : (w4Mode === 'withParen' ? '#227248' : '#b8a88a');
    var exprText = w4Mode === 'noParen' ? '45 − [ 9 ÷ 4 ] ❌ 除不尽！' : (w4Mode === 'withParen' ? '( 45 − 9 ) ÷ 4 ＝ 36 ÷ 4 ＝ 9 ✓' : '等待输入综合算式...');
    var exprColor = w4Mode === 'noParen' ? '#b83b3b' : (w4Mode === 'withParen' ? '#227248' : '#596778');

    var svg = '<svg viewBox="0 0 300 162" width="290" aria-label="树杈图45减9得36再除以4得9，演示加小括号的运算顺序">' +
      // Tree diagram on top
      '<text x="72" y="28" text-anchor="middle" font-size="15" font-weight="800" fill="#1f3550">' + (w4Mode === 'withParen' ? '( 45 − 9 )' : '45 − 9') + '</text>' +
      (w4Mode === 'withParen' ? '<rect x="26" y="10" width="92" height="26" rx="8" fill="none" stroke="#e09a2b" stroke-width="2.5"/>' : '') +
      '<line x1="56" y1="36" x2="72" y2="54" stroke="#6c4524" stroke-width="2"/>' +
      '<line x1="88" y1="36" x2="72" y2="54" stroke="#6c4524" stroke-width="2"/>' +
      '<circle cx="72" cy="66" r="15" fill="#fff2dc" stroke="#c97d1d" stroke-width="2"/>' +
      '<text x="72" y="71" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1f3550">36</text>' +
      '<text x="150" y="71" text-anchor="middle" font-size="15" font-weight="800" fill="#1f3550">÷ 4</text>' +
      '<line x1="84" y1="78" x2="112" y2="96" stroke="#6c4524" stroke-width="2"/>' +
      '<line x1="142" y1="78" x2="112" y2="96" stroke="#6c4524" stroke-width="2"/>' +
      '<circle cx="112" cy="108" r="14" fill="#e7f6ee" stroke="#227248" stroke-width="2"/>' +
      '<text x="112" y="113" text-anchor="middle" font-size="14" font-weight="800" fill="#227248">9</text>' +
      // Lock icon on right
      '<rect x="195" y="26" width="84" height="66" rx="10" fill="' + (w4Mode === 'withParen' ? '#fff2dc' : '#eae4d7') + '" stroke="#9e7a3b" stroke-width="2.5"/>' +
      '<text x="237" y="56" text-anchor="middle" font-size="22">' + (w4Mode === 'withParen' ? '🔓' : '🔒') + '</text>' +
      '<text x="237" y="80" text-anchor="middle" font-size="11.5" font-weight="800" fill="#6c4524">' + (w4Mode === 'withParen' ? '9号锁已开！' : '黄铜密码盒') + '</text>' +
      // Screen bar at bottom
      '<rect x="16" y="128" width="268" height="26" rx="8" fill="' + screenBg + '" stroke="' + screenStroke + '" stroke-width="2"/>' +
      '<text x="150" y="145" text-anchor="middle" font-size="12.5" font-weight="800" fill="' + exprColor + '">' + exprText + '</text>' +
      '</svg>';
    w4Stage.innerHTML = svg;
    w4AddBtn.disabled = (w4Mode === 'withParen');
  }
  renderW4();

  w4NoBtn.addEventListener('click', function () {
    w4Mode = 'noParen';
    renderW4();
    w4Status.className = 'w-status warn';
    w4Status.textContent = '看！没加小括号时，密码机先算 9 ÷ 4，结果除不尽报错啦！快给 45 − 9 戴上小括号试试！';
  });
  w4AddBtn.addEventListener('click', function () {
    w4Mode = 'withParen';
    renderW4();
    w4Status.className = 'w-status warn';
    w4Status.textContent = '咔哒！戴上小括号后先算 45 − 9 ＝ 36，再除以 4 得 9！请在下方选出正确的综合算式！';
  });
  w4ResetBtn.addEventListener('click', function () {
    w4Mode = 'init';
    renderW4();
    w4Status.className = 'w-status';
    w4Status.textContent = '已重置密码机，可以重新对比加括号与不加括号的区别。';
  });

  document.querySelectorAll('#w4Choices button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ans = btn.getAttribute('data-ans');
      if (ans === 'yes') {
        w4Mode = 'withParen';
        renderW4();
        w4Status.className = 'w-status ok';
        w4Status.textContent = '🎉 全部破案！要先算加减、再算乘除，必须把先算的加减放进小括号：(45 − 9) ÷ 4 ＝ 9！';
        markSolved(4);
      } else {
        w4Status.className = 'w-status warn';
        w4Status.textContent = '再看一眼树杈图：哪一步必须最先算？把最先算的「45 − 9」放进小括号里才对哦！';
      }
    });
  });
})();
