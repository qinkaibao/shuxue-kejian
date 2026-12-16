(function () {
  'use strict';

  var PAGE_ID = 'rhythm-lamp';
  var solved = { 1: false, 2: false, 3: false, 4: false };

  // 1. SiteNav mount (verified contract)
  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '排练室的节拍灯',
      pageId: PAGE_ID,
      reading: true,
      dir: '../index.html',
      progress: function () {
        var ids = ['ch1', 'ch2', 'ch3', 'ch4'];
        var idx = 0;
        ids.forEach(function (id, i) {
          var el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= 240) idx = i;
        });
        return '第 ' + (idx + 1) + ' / 4 章';
      }
    });
  }

  // Font toggle
  var fontBtn = document.getElementById('fontToggle');
  if (fontBtn) {
    fontBtn.setAttribute('aria-pressed', 'false');
    fontBtn.addEventListener('click', function () {
      var big = document.body.classList.toggle('large-text');
      fontBtn.setAttribute('aria-pressed', big ? 'true' : 'false');
      fontBtn.textContent = big ? '标准字号' : '大字阅读';
    });
  }

  // Chapter dots scroll sync
  var dots = Array.prototype.slice.call(document.querySelectorAll('.chap-dot'));
  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      var id = dot.getAttribute('data-jump');
      var target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  function syncChapterDots() {
    var ids = ['ch1', 'ch2', 'ch3', 'ch4'];
    var activeIdx = 0;
    ids.forEach(function (id, i) {
      var el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 240) activeIdx = i;
    });
    dots.forEach(function (d, i) {
      d.classList.toggle('current', i === activeIdx);
    });
  }
  window.addEventListener('scroll', syncChapterDots, { passive: true });
  window.addEventListener('load', syncChapterDots);

  // Lightbox zoom
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightboxImg');
  document.querySelectorAll('img[data-zoom="1"]').forEach(function (img) {
    img.addEventListener('click', function () {
      if (!lb || !lbImg) return;
      lbImg.src = img.src;
      lbImg.alt = img.alt || '';
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
    });
  });
  if (lb) {
    lb.addEventListener('click', function () {
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
    });
  }

  function markSolved(n) {
    solved[n] = true;
    var count = Object.keys(solved).filter(function (k) { return solved[k]; }).length;
    var counter = document.getElementById('solvedCounter');
    if (counter) counter.textContent = '已点亮机关：' + count + ' / 4';
    var badge = document.querySelector('.clue-badge[data-clue="' + n + '"]');
    if (badge) badge.classList.add('done');
  }

  function setFb(id, cls, text) {
    var el = document.getElementById(id);
    if (!el) return;
    el.className = 'w-feedback show ' + cls;
    el.textContent = text;
  }

  // =========================================================
  // Widget 1: 750 × 6 量级估算与末尾 0
  // =========================================================
  var w1Step = 0;
  function renderW1() {
    var stage = document.getElementById('w1Stage');
    if (!stage) return;
    var trays = '';
    for (var i = 0; i < 6; i++) {
      var x = 16 + i * 54;
      var fill = (w1Step === 1 && i < 2) ? '#fde3b4' : (w1Step === 2 ? '#d8f1e5' : '#fffdf8');
      var stroke = (w1Step === 1 && i < 2) ? '#c67a1e' : '#2f6350';
      trays +=
        '<rect x="' + x + '" y="16" width="46" height="44" rx="7" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
        '<text x="' + (x + 23) + '" y="36" text-anchor="middle" font-size="12" font-weight="700" fill="#1e4638">750</text>' +
        '<text x="' + (x + 23) + '" y="52" text-anchor="middle" font-size="10" fill="#586962">' + (w1Step === 2 ? '75个十' : '第' + (i + 1) + '盘') + '</text>';
    }

    var extra = '';
    if (w1Step === 0) {
      extra = '<text x="176" y="88" text-anchor="middle" font-size="13" font-weight="700" fill="#1e4638">6 盘同样灯带，每盘 750 颗（750 × 6 = ?）</text>';
    } else if (w1Step === 1) {
      extra =
        '<line x1="16" y1="68" x2="116" y2="68" stroke="#c67a1e" stroke-width="2.5"/>' +
        '<text x="66" y="86" text-anchor="middle" font-size="12" font-weight="700" fill="#a65a0b">2 盘 = 1500</text>' +
        '<text x="236" y="86" text-anchor="middle" font-size="12" font-weight="700" fill="#1e4638">6 盘 = 3 组两盘 = 4500</text>' +
        '<text x="176" y="108" text-anchor="middle" font-size="12" fill="#8b3b22">450 连 1 盘（750）都不到，一眼就能看出太小！</text>';
    } else {
      extra =
        '<rect x="28" y="72" width="296" height="32" rx="8" fill="#eaf6f0" stroke="#2f6350" stroke-width="1.5"/>' +
        '<text x="176" y="93" text-anchor="middle" font-size="13" font-weight="700" fill="#1e4638">75 个十 × 6 = 450 个十 = 4500 颗</text>';
    }

    stage.innerHTML =
      '<svg viewBox="0 0 352 122" width="340" aria-label="6盘750颗灯带的量级估算与十进制拆解图">' +
      trays + extra + '</svg>';
  }

  ['w1Step0', 'w1Step1', 'w1Step2'].forEach(function (id, idx) {
    var btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', function () {
      w1Step = idx;
      ['w1Step0', 'w1Step1', 'w1Step2'].forEach(function (bid, bi) {
        var b = document.getElementById(bid);
        if (b) b.classList.toggle('active', bi === idx);
      });
      renderW1();
    });
  });

  var w1Choices = document.getElementById('w1Choices');
  if (w1Choices) {
    w1Choices.querySelectorAll('.w-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ans = btn.getAttribute('data-ans');
        if (ans === '4500') {
          markSolved(1);
          setFb('w1Fb', 'ok', '答对啦！75 个十乘 6 得 450 个十，末尾的 0 带回家就是 4500 颗；用 2 盘 = 1500 也能一眼验出量级！');
        } else if (ans === '450') {
          setFb('w1Fb', 'warn', '再瞄一眼量级哦：1 盘就已经 750 颗了，6 盘怎么可能才 450 颗？点“③ 75 个十 × 6”看看末尾的 0！');
        } else {
          setFb('w1Fb', 'warn', '700 × 6 = 4200，别忘了每盘里还有 50 颗，50 × 6 = 300，合起来是多少呢？');
        }
      });
    });
  }
  renderW1();

  // =========================================================
  // Widget 2: 207 × 7 三槽数位灯板（中间有 0 接进位）
  // =========================================================
  var w2Step = 0;
  function renderW2() {
    var stage = document.getElementById('w2Stage');
    if (!stage) return;
    var slots = [
      { label: '千位', x: 22, val: w2Step >= 3 ? '1' : '', active: w2Step === 3 },
      { label: '百位', x: 102, val: w2Step >= 3 ? '4' : '2', active: w2Step === 3 },
      { label: '十位', x: 182, val: w2Step >= 2 ? '4' : '0', active: w2Step === 2, isZero: true },
      { label: '个位', x: 262, val: w2Step >= 1 ? '9' : '7', active: w2Step === 1 }
    ];
    var boxes = '';
    slots.forEach(function (s) {
      var fill = s.active ? '#fde3b4' : (s.isZero && w2Step < 2 ? '#e9ecef' : '#fffdf8');
      var stroke = s.active ? '#c67a1e' : '#2f6350';
      boxes +=
        '<text x="' + (s.x + 34) + '" y="22" text-anchor="middle" font-size="11" fill="#586962">' + s.label + '</text>' +
        '<rect x="' + s.x + '" y="28" width="68" height="46" rx="8" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>' +
        '<text x="' + (s.x + 34) + '" y="58" text-anchor="middle" font-size="22" font-weight="800" fill="#1e4638">' + s.val + '</text>';
    });

    var carry = '';
    if (w2Step === 1) {
      carry =
        '<path d="M 288 76 Q 252 96 226 78" fill="none" stroke="#c67a1e" stroke-width="2.5"/>' +
        '<text x="256" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#a65a0b">进 4 到十位</text>';
    } else if (w2Step === 2) {
      carry = '<text x="176" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#1e4638">十位：0 × 7 + 4 = 4（空槽稳稳接住进位 4！）</text>';
    } else if (w2Step === 3) {
      carry = '<text x="176" y="102" text-anchor="middle" font-size="13" font-weight="700" fill="#1e4638">百位：2 × 7 = 14 → 最终结果：1449</text>';
    } else {
      carry = '<text x="176" y="102" text-anchor="middle" font-size="12" fill="#586962">从个位起逐位乘 7，点上方按钮一步步点亮！</text>';
    }

    stage.innerHTML =
      '<svg viewBox="0 0 352 118" width="340" aria-label="207乘7三槽数位灯板演示">' +
      boxes + carry + '</svg>';
  }

  ['w2Step0', 'w2Step1', 'w2Step2', 'w2Step3'].forEach(function (id, idx) {
    var btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('click', function () {
      w2Step = idx;
      ['w2Step0', 'w2Step1', 'w2Step2', 'w2Step3'].forEach(function (bid, bi) {
        var b = document.getElementById(bid);
        if (b) b.classList.toggle('active', bi === idx);
      });
      renderW2();
    });
  });

  var w2Choices = document.getElementById('w2Choices');
  if (w2Choices) {
    w2Choices.querySelectorAll('.w-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ans = btn.getAttribute('data-ans');
        if (ans === '1449') {
          markSolved(2);
          setFb('w2Fb', 'ok', '亮灯成功！个位 7×7=49 写 9 进 4，十位 0×7+4=4，百位 2×7=14，合起来是 1449 颗！');
        } else if (ans === '189') {
          setFb('w2Fb', 'warn', '189 是 27×7，把十位的 0 抽走后，百位的 200 就缩水成 20 啦！点上方按钮一步步看。');
        } else {
          setFb('w2Fb', 'warn', '百位 14 和个位 9 都对了，再看看个位 7×7=49 进上来的 4，有没有放进十位空槽？');
        }
      });
    });
  }
  renderW2();

  // =========================================================
  // Widget 3: 417 + 78 = 495 倒推验算条
  // =========================================================
  var w3Mode = 'origin';
  function renderW3() {
    var stage = document.getElementById('w3Stage');
    if (!stage) return;
    var svg = '';
    if (w3Mode === 'origin') {
      svg =
        '<rect x="20" y="24" width="210" height="34" rx="6" fill="#d8f1e5" stroke="#2f6350" stroke-width="2"/>' +
        '<text x="125" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#1e4638">第一场 417 分</text>' +
        '<rect x="230" y="24" width="60" height="34" rx="6" fill="#fde3b4" stroke="#c67a1e" stroke-width="2"/>' +
        '<text x="260" y="46" text-anchor="middle" font-size="12" font-weight="700" fill="#8b4d0c">+ 78</text>' +
        '<line x1="20" y1="70" x2="290" y2="70" stroke="#2f6350" stroke-width="2"/>' +
        '<text x="155" y="92" text-anchor="middle" font-size="13" font-weight="700" fill="#1e4638">合起来的总分：495 分</text>';
    } else if (w3Mode === 'wrong') {
      svg =
        '<rect x="20" y="24" width="230" height="34" rx="6" fill="#d8f1e5" stroke="#2f6350" stroke-width="2"/>' +
        '<text x="135" y="46" text-anchor="middle" font-size="12" font-weight="700" fill="#1e4638">总分 495</text>' +
        '<rect x="250" y="24" width="76" height="34" rx="6" fill="#f9d8d2" stroke="#c0392b" stroke-width="2"/>' +
        '<text x="288" y="46" text-anchor="middle" font-size="12" font-weight="700" fill="#922b21">再 + 78</text>' +
        '<text x="176" y="88" text-anchor="middle" font-size="12" font-weight="700" fill="#922b21">越加越大变成 573，验不出原来的 417 对不对！</text>';
    } else {
      svg =
        '<rect x="20" y="24" width="210" height="34" rx="6" fill="#d8f1e5" stroke="#2f6350" stroke-width="2"/>' +
        '<text x="125" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#1e4638">刚好回到 417 分 ✓</text>' +
        '<rect x="230" y="24" width="60" height="34" rx="6" fill="#fffdf8" stroke="#c67a1e" stroke-dasharray="5 3" stroke-width="2"/>' +
        '<text x="260" y="46" text-anchor="middle" font-size="12" font-weight="700" fill="#a65a0b">− 78</text>' +
        '<text x="176" y="88" text-anchor="middle" font-size="13" font-weight="700" fill="#1e4638">495 − 78 = 417，严丝合缝回到起点！</text>';
    }
    stage.innerHTML =
      '<svg viewBox="0 0 352 108" width="340" aria-label="417加78等于495的倒推验算条">' +
      svg + '</svg>';
  }

  [['w3Origin', 'origin'], ['w3Wrong', 'wrong'], ['w3Right', 'right']].forEach(function (pair) {
    var btn = document.getElementById(pair[0]);
    if (!btn) return;
    btn.addEventListener('click', function () {
      w3Mode = pair[1];
      ['w3Origin', 'w3Wrong', 'w3Right'].forEach(function (bid) {
        var b = document.getElementById(bid);
        if (b) b.classList.toggle('active', bid === pair[0]);
      });
      renderW3();
    });
  });

  var w3Choices = document.getElementById('w3Choices');
  if (w3Choices) {
    w3Choices.querySelectorAll('.w-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ans = btn.getAttribute('data-ans');
        if (ans === 'sub') {
          markSolved(3);
          setFb('w3Fb', 'ok', '完全正确！验算加法要用“和 − 一个加数 = 另一个加数”倒推回去，顺手再核对一遍横式与竖式是否一致！');
        } else {
          setFb('w3Fb', 'warn', '点“往后加”看看：495 + 78 = 573 本身虽然没算错，但并没有检查到原来的 417，必须用减法往回拉！');
        }
      });
    });
  }
  renderW3();

  // =========================================================
  // Widget 4: 分数比大小（同分子 1/4 vs 1/7；同分母 2/5 vs 4/5）
  // =========================================================
  var w4Mode = 'num'; // 'num' = 1/4 vs 1/7, 'den' = 2/5 vs 4/5
  var w4Aligned = false;
  var w4DoneNum = false;
  var w4DoneDen = false;

  function renderW4() {
    var stage = document.getElementById('w4Stage');
    if (!stage) return;
    var barW = 252;
    var startX = 68;
    var topN = w4Mode === 'num' ? 4 : 5;
    var topTake = w4Mode === 'num' ? 1 : 2;
    var botN = w4Mode === 'num' ? 7 : 5;
    var botTake = w4Mode === 'num' ? 1 : 4;
    var topLabel = w4Mode === 'num' ? '1/4' : '2/5';
    var botLabel = w4Mode === 'num' ? '1/7' : '4/5';

    var out = '';
    // Top bar
    out += '<text x="36" y="39" text-anchor="middle" font-size="14" font-weight="800" fill="#1e4638">' + topLabel + '</text>';
    for (var i = 0; i < topN; i++) {
      var w = barW / topN;
      out += '<rect x="' + (startX + i * w) + '" y="18" width="' + w + '" height="30" fill="' + (i < topTake ? '#f6b96b' : '#fffdf8') + '" stroke="#2f6350" stroke-width="1.8"/>';
    }
    // Bottom bar
    out += '<text x="36" y="83" text-anchor="middle" font-size="14" font-weight="800" fill="#1e4638">' + botLabel + '</text>';
    for (var j = 0; j < botN; j++) {
      var w2 = barW / botN;
      out += '<rect x="' + (startX + j * w2) + '" y="62" width="' + w2 + '" height="30" fill="' + (j < botTake ? '#7fc4a8' : '#fffdf8') + '" stroke="#2f6350" stroke-width="1.8"/>';
    }
    // Alignment guide line
    if (w4Aligned) {
      var topEnd = startX + (barW / topN) * topTake;
      var botEnd = startX + (barW / botN) * botTake;
      out +=
        '<line x1="' + topEnd + '" y1="12" x2="' + topEnd + '" y2="98" stroke="#c67a1e" stroke-width="2" stroke-dasharray="4 3"/>' +
        '<line x1="' + botEnd + '" y1="12" x2="' + botEnd + '" y2="98" stroke="#2f6350" stroke-width="2" stroke-dasharray="4 3"/>';
    }

    var caption1 = w4Mode === 'num'
      ? '分子相同（都拿 1 份）：'
      : '分母相同（都分 5 份，格子一样宽）：';
    var caption2 = w4Mode === 'num'
      ? '分 4 份每格更宽，还是分 7 份更宽？'
      : '拿 2 格更长，还是拿 4 格更长？';
    out +=
      '<text x="176" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="#1e4638">' + caption1 + '</text>' +
      '<text x="176" y="132" text-anchor="middle" font-size="12" font-weight="700" fill="#1e4638">' + caption2 + '</text>';

    stage.innerHTML =
      '<svg viewBox="0 0 352 144" width="340" aria-label="等长节拍彩带分数比大小叠比图">' +
      out + '</svg>';
  }

  var btnNum = document.getElementById('w4ModeNum');
  var btnDen = document.getElementById('w4ModeDen');
  var btnAlign = document.getElementById('w4Align');
  if (btnNum) {
    btnNum.addEventListener('click', function () {
      w4Mode = 'num';
      btnNum.classList.add('active');
      if (btnDen) btnDen.classList.remove('active');
      renderW4();
    });
  }
  if (btnDen) {
    btnDen.addEventListener('click', function () {
      w4Mode = 'den';
      btnDen.classList.add('active');
      if (btnNum) btnNum.classList.remove('active');
      renderW4();
    });
  }
  if (btnAlign) {
    btnAlign.addEventListener('click', function () {
      w4Aligned = !w4Aligned;
      btnAlign.textContent = w4Aligned ? '收起对齐虚线' : '对齐虚线比长短';
      renderW4();
    });
  }

  var w4Choices = document.getElementById('w4Choices');
  if (w4Choices) {
    w4Choices.querySelectorAll('.w-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ans = btn.getAttribute('data-ans');
        if (w4Mode === 'num') {
          if (ans === 'gt') {
            w4DoneNum = true;
            if (w4DoneNum && w4DoneDen) markSolved(4);
            setFb('w4Fb', 'ok', '对啦！1/4 ＞ 1/7（分子相同，分得越少每份越宽）。' + (w4DoneDen ? '两种模式都通关啦！' : '再点“模式 B（分母相同）”试一试！'));
          } else {
            setFb('w4Fb', 'warn', '点一下“对齐虚线比长短”看看：上面 1/4 那一格明显比下面 1/7 宽得多哦！');
          }
        } else {
          if (ans === 'lt') {
            w4DoneDen = true;
            if (w4DoneNum && w4DoneDen) markSolved(4);
            setFb('w4Fb', 'ok', '对啦！2/5 ＜ 4/5（分母相同，每份一样大，拿 2 份比 4 份少）。' + (w4DoneNum ? '两种模式都通关啦！' : '再点“模式 A（分子相同）”试一试！'));
          } else {
            setFb('w4Fb', 'warn', '小心别被“同分子”绕晕哦！这里是分母相同（都分 5 格），2 格比 4 格短，所以 2/5 ＜ 4/5。');
          }
        }
      });
    });
  }
  renderW4();
})();
