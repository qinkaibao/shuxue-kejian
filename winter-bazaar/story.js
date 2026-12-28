(function () {
  'use strict';

  var PAGE_ID = 'winter-bazaar';
  var chapIds = ['ch1', 'ch2', 'ch3', 'ch4'];
  var chapEls = chapIds.map(function (id) { return document.getElementById(id); });

  function activeChapterIdx() {
    var idx = 0;
    chapEls.forEach(function (el, i) {
      if (el && el.getBoundingClientRect().top <= 240) idx = i;
    });
    return idx;
  }

  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '冬日书市的双格木匣',
      pageId: PAGE_ID,
      reading: true,
      dir: '../index.html',
      progress: function () {
        return '第 ' + (activeChapterIdx() + 1) + ' / 4 章';
      }
    });
  }

  var solved = { 1: false, 2: false, 3: false, 4: false };

  function markSolved(idx) {
    if (!solved[idx]) {
      solved[idx] = true;
    }
    var count = Object.keys(solved).filter(function (k) { return solved[k]; }).length;
    var counter = document.getElementById('solvedCounter');
    if (counter) counter.textContent = '已解开市集账匣：' + count + ' / 4';
    var badge = document.querySelector('.clue-badge[data-clue="' + idx + '"]');
    if (badge) badge.classList.add('lit');
    var dot = document.querySelector('.chap-dot[data-jump="ch' + idx + '"]');
    if (dot) dot.classList.add('solved');
  }

  // 大字阅读开关：类名与 CSS 的 body.large-text 严格一致
  var fontBtn = document.getElementById('fontToggle');
  if (fontBtn) {
    fontBtn.addEventListener('click', function () {
      var on = document.body.classList.toggle('large-text');
      fontBtn.classList.toggle('active', on);
      fontBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      fontBtn.textContent = on ? '恢复字号' : '大字阅读';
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

  document.querySelectorAll('.chap-dot').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.chap-dot').forEach(function (b) { b.classList.remove('current'); });
      btn.classList.add('current');
      var target = document.getElementById(btn.getAttribute('data-jump'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // 插画点击放大预览
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightboxImg');
  var lbClose = document.getElementById('lightboxClose');
  function closeLb() {
    if (!lb) return;
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
  }
  if (lb && lbImg) {
    document.querySelectorAll('img[data-zoom="1"]').forEach(function (img) {
      img.addEventListener('click', function () {
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lb.classList.add('open');
        lb.setAttribute('aria-hidden', 'false');
      });
    });
    if (lbClose) lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });
  }

  // ========== 互动机关 1：4 对书配对求差 vs 两排总价相减 ==========
  var w1Guess = null;
  var w1Mode = null; // null | 'pair' | 'total'

  function renderW1() {
    var stage = document.getElementById('svgW1');
    var status = document.getElementById('w1Status');
    if (!stage || !status) return;

    var parts = [];
    parts.push('<svg viewBox="0 0 560 222" role="img" aria-label="4本14元蓝书与4本9元绿书配对求差演示">');
    parts.push('<rect x="8" y="8" width="544" height="206" rx="14" fill="#fffaf1" stroke="#e2d1b5" stroke-width="1.5"/>');

    if (w1Mode === 'total') {
      parts.push('<text x="24" y="34" font-size="13.5" font-weight="700" fill="#5d2018">办法 ②：先分别算出 4 本总价，再比长短差多少</text>');
      parts.push('<rect x="24" y="48" width="392" height="38" rx="9" fill="#2c4f7c" stroke="#1d385a" stroke-width="1.5"/>');
      parts.push('<text x="220" y="72" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">4 本《星空童话》：14 × 4 ＝ 56 元</text>');

      parts.push('<rect x="24" y="100" width="252" height="38" rx="9" fill="#3d7a47" stroke="#2a5932" stroke-width="1.5"/>');
      parts.push('<text x="150" y="124" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">4 本《昆虫日记》：9 × 4 ＝ 36 元</text>');

      parts.push('<rect x="280" y="100" width="136" height="38" rx="9" fill="#fff0cc" stroke="#c6791b" stroke-width="2" stroke-dasharray="5,3"/>');
      parts.push('<text x="348" y="124" text-anchor="middle" font-size="13.5" font-weight="800" fill="#8b4b0b">省 56－36＝20 元</text>');

      parts.push('<rect x="24" y="160" width="512" height="38" rx="10" fill="#e7f6ee" stroke="#8fd0ae" stroke-width="1.4"/>');
      parts.push('<text x="280" y="184" text-anchor="middle" font-size="14" font-weight="800" fill="#1e6e4b">14 × 4 － 9 × 4 ＝ 56 － 36 ＝ 20（元）</text>');
    } else {
      var xs = [34, 162, 290, 418];
      for (var i = 0; i < 4; i++) {
        var bx = xs[i];
        parts.push('<rect x="' + bx + '" y="22" width="108" height="40" rx="8" fill="#2c4f7c"/>');
        parts.push('<text x="' + (bx + 54) + '" y="47" text-anchor="middle" font-size="13.5" font-weight="700" fill="#ffffff">星空 14 元</text>');

        parts.push('<rect x="' + bx + '" y="114" width="108" height="40" rx="8" fill="#3d7a47"/>');
        parts.push('<text x="' + (bx + 54) + '" y="139" text-anchor="middle" font-size="13.5" font-weight="700" fill="#ffffff">昆虫 9 元</text>');

        if (w1Mode === 'pair') {
          parts.push('<line x1="' + (bx + 54) + '" y1="63" x2="' + (bx + 54) + '" y2="113" stroke="#c6791b" stroke-width="2" stroke-dasharray="4,3"/>');
          parts.push('<rect x="' + (bx + 16) + '" y="74" width="76" height="26" rx="13" fill="#ffe6a3" stroke="#c6791b" stroke-width="1.5"/>');
          parts.push('<text x="' + (bx + 54) + '" y="92" text-anchor="middle" font-size="12.8" font-weight="800" fill="#7c2d23">省 5 元</text>');
        }
      }

      if (w1Mode === 'pair') {
        parts.push('<rect x="24" y="166" width="512" height="36" rx="10" fill="#e7f6ee" stroke="#8fd0ae" stroke-width="1.4"/>');
        parts.push('<text x="280" y="189" text-anchor="middle" font-size="14" font-weight="800" fill="#1e6e4b">(14 － 9) × 4 ＝ 5 × 4 ＝ 20（元）· 4 对共省 20 元</text>');
      } else {
        parts.push('<rect x="24" y="168" width="512" height="34" rx="10" fill="#f5ede0"/>');
        parts.push('<text x="280" y="190" text-anchor="middle" font-size="13.5" font-weight="700" fill="#6b5b4d">上下对齐摆着 4 对书：先点猜测，再点下方两种算法验证</text>');
      }
    }

    parts.push('</svg>');
    stage.innerHTML = parts.join('');

    if (!w1Mode) {
      if (w1Guess) {
        status.className = 'w-status warn';
        status.textContent = '已记下你的猜测（省 ' + w1Guess + ' 元）！现在点下方 ① 或 ② 亲手揭晓吧。';
      } else {
        status.className = 'w-status';
        status.textContent = '先点上方一个猜测，再切换两种办法看看 4 对书一共省下多少元。';
      }
      return;
    }

    markSolved(1);
    var guessNote = '';
    if (w1Guess === 20) {
      guessNote = '你一下子就猜准了 20 元！';
    } else if (w1Guess === 5) {
      guessNote = '刚才猜的 5 元只是“1 对书”省的钱，4 对要乘 4 才是 20 元哦！';
    } else if (w1Guess) {
      guessNote = '刚才猜的是 ' + w1Guess + ' 元，对照图示看，4 个 5 元合起来正好是 20 元！';
    }
    status.className = 'w-status ok';
    status.textContent = guessNote + (w1Mode === 'pair'
      ? ' 每 1 对省 14－9＝5 元，4 对就是 (14－9)×4＝20 元；点“② 先算两排总价”还能对照验算！'
      : ' 56－36＝20 元，和一对一配对算出的 (14－9)×4＝20 元分毫不差！');
  }

  document.querySelectorAll('[data-w1-guess]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w1Guess = Number(btn.getAttribute('data-w1-guess'));
      document.querySelectorAll('[data-w1-guess]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      renderW1();
    });
  });

  document.querySelectorAll('[data-w1-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w1Mode = btn.getAttribute('data-w1-mode');
      document.querySelectorAll('[data-w1-mode]').forEach(function (b) { b.classList.remove('primary'); });
      btn.classList.add('primary');
      renderW1();
    });
  });

  // ========== 互动机关 2：20 块 vs 12 块，每 4 块装 1 碟 ==========
  var w2Guess = null;
  var w2Mode = null; // null | 'each' | 'diff'

  function drawPlateGroup(gx, gy, color, stroke, showPlate, highlightPlate, dimmed) {
    var op = dimmed ? ' opacity="0.32"' : '';
    var s = '<g' + op + '>';
    if (showPlate) {
      var pFill = highlightPlate ? '#fff3cf' : '#f5ead6';
      var pStroke = highlightPlate ? '#1e6e4b' : '#b89b72';
      var pWidth = highlightPlate ? '2.4' : '1.5';
      s += '<rect x="' + (gx - 7) + '" y="' + (gy - 7) + '" width="56" height="56" rx="14" fill="' + pFill + '" stroke="' + pStroke + '" stroke-width="' + pWidth + '"/>';
    }
    var offsets = [[0, 0], [24, 0], [0, 24], [24, 24]];
    for (var k = 0; k < 4; k++) {
      s += '<rect x="' + (gx + offsets[k][0]) + '" y="' + (gy + offsets[k][1]) + '" width="18" height="18" rx="4" fill="' + color + '" stroke="' + stroke + '" stroke-width="1.2"/>';
    }
    s += '</g>';
    return s;
  }

  function renderW2() {
    var stage = document.getElementById('svgW2');
    var status = document.getElementById('w2Status');
    if (!stage || !status) return;

    var parts = [];
    parts.push('<svg viewBox="0 0 560 236" role="img" aria-label="20块蜜橘方酥与12块蔓越莓方酥按每4块一碟比较演示">');
    parts.push('<rect x="8" y="8" width="544" height="220" rx="14" fill="#fffaf1" stroke="#e2d1b5" stroke-width="1.5"/>');

    parts.push('<text x="22" y="32" font-size="13.2" font-weight="800" fill="#8b4b0b">蜜橘酥（20块）</text>');
    parts.push('<text x="22" y="122" font-size="13.2" font-weight="800" fill="#9c2f4b">蔓越莓（12块）</text>');

    var cols = [138, 220, 302, 384, 466];
    for (var i = 0; i < 5; i++) {
      var showP = (w2Mode === 'each') || (w2Mode === 'diff' && i >= 3);
      var hiP = (w2Mode !== null && i >= 3);
      var dimTop = (w2Mode === 'diff' && i < 3);
      parts.push(drawPlateGroup(cols[i], 38, '#f4a836', '#b86c09', showP, hiP, dimTop));
    }

    for (var j = 0; j < 3; j++) {
      var showP2 = (w2Mode === 'each');
      var dimBot = (w2Mode === 'diff');
      parts.push(drawPlateGroup(cols[j], 116, '#e57b93', '#a83c56', showP2, false, dimBot));
    }

    if (w2Mode === 'diff') {
      parts.push('<rect x="126" y="28" width="234" height="142" rx="12" fill="none" stroke="#9e8f7c" stroke-width="1.6" stroke-dasharray="5,4"/>');
      parts.push('<text x="243" y="103" text-anchor="middle" font-size="12.8" font-weight="800" fill="#6b5b4d">同样多的 12 块先抵消</text>');
      parts.push('<text x="446" y="126" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1e6e4b">多出 8 块 → 装 2 碟</text>');
    } else if (w2Mode === 'each') {
      parts.push('<text x="446" y="126" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1e6e4b">上 5 碟－下 3 碟＝多 2 碟</text>');
    }

    if (w2Mode === 'each') {
      parts.push('<rect x="22" y="180" width="516" height="36" rx="10" fill="#e7f6ee" stroke="#8fd0ae" stroke-width="1.4"/>');
      parts.push('<text x="280" y="203" text-anchor="middle" font-size="13.8" font-weight="800" fill="#1e6e4b">装法 ①：20 ÷ 4 － 12 ÷ 4 ＝ 5 － 3 ＝ 2（碟）</text>');
    } else if (w2Mode === 'diff') {
      parts.push('<rect x="22" y="180" width="516" height="36" rx="10" fill="#e7f6ee" stroke="#8fd0ae" stroke-width="1.4"/>');
      parts.push('<text x="280" y="203" text-anchor="middle" font-size="13.8" font-weight="800" fill="#1e6e4b">装法 ②：(20 － 12) ÷ 4 ＝ 8 ÷ 4 ＝ 2（碟）</text>');
    } else {
      parts.push('<rect x="22" y="182" width="516" height="34" rx="10" fill="#f5ede0"/>');
      parts.push('<text x="280" y="204" text-anchor="middle" font-size="13.4" font-weight="700" fill="#6b5b4d">每 4 块方酥装进 1 只竹碟：先猜多装几碟，再点两种装法验证</text>');
    }

    parts.push('</svg>');
    stage.innerHTML = parts.join('');

    if (!w2Mode) {
      if (w2Guess) {
        status.className = 'w-status warn';
        status.textContent = '已记下猜测（多 ' + w2Guess + ' 碟）！点下方 ① 或 ② 把方酥装进小竹碟看看吧。';
      } else {
        status.className = 'w-status';
        status.textContent = '先选一个猜测，再点下方两种装法，看清“多几块”和“多几碟”的区别。';
      }
      return;
    }

    markSolved(2);
    var prefix = '';
    if (w2Guess === 2) {
      prefix = '猜对啦，正好是多 2 碟！';
    } else if (w2Guess === 8) {
      prefix = '哈哈，8 是多出来的“8 块”，每 4 块装 1 碟，8 ÷ 4 ＝ 2 碟才对！';
    } else if (w2Guess) {
      prefix = '刚才猜了 ' + w2Guess + ' 碟，其实 3 碟是下面蔓越莓的碟数，上面 5 碟比它多 2 碟！';
    }
    status.className = 'w-status ok';
    status.textContent = prefix + (w2Mode === 'each'
      ? ' 各自装碟是 5 碟减 3 碟得 2 碟；再点“② 先留出多出的 8 块”看看带小括号的妙算！'
      : ' 用小括号先算 (20－12) 得 8 块，再除以 4 也是 2 碟，两条路在终点会合啦！');
  }

  document.querySelectorAll('[data-w2-guess]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w2Guess = Number(btn.getAttribute('data-w2-guess'));
      document.querySelectorAll('[data-w2-guess]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      renderW2();
    });
  });

  document.querySelectorAll('[data-w2-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w2Mode = btn.getAttribute('data-w2-mode');
      document.querySelectorAll('[data-w2-mode]').forEach(function (b) { b.classList.remove('primary'); });
      btn.classList.add('primary');
      renderW2();
    });
  });

  // ========== 互动机关 3：5 盒 45 元 vs 5 杯 25 元，求单买 1 杯比 1 盒少几元 ==========
  var w3Guess = null;
  var w3Mode = null; // null | 'unit' | 'share'

  function renderW3() {
    var stage = document.getElementById('svgW3');
    var status = document.getElementById('w3Status');
    if (!stage || !status) return;

    var parts = [];
    parts.push('<svg viewBox="0 0 560 228" role="img" aria-label="5盒松仁脆饼45元与5杯山楂茶25元拆单件比差价演示">');
    parts.push('<rect x="8" y="8" width="544" height="212" rx="14" fill="#fffaf1" stroke="#e2d1b5" stroke-width="1.5"/>');

    parts.push('<text x="20" y="48" font-size="13" font-weight="800" fill="#7c4a15">脆饼 5盒45元</text>');
    parts.push('<text x="20" y="138" font-size="13" font-weight="800" fill="#9c2d23">热茶 5杯25元</text>');

    var xs = [122, 206, 290, 374, 458];
    for (var i = 0; i < 5; i++) {
      var x = xs[i];
      var dim = (w3Mode === 'unit' && i > 0);
      var op = dim ? ' opacity="0.34"' : '';

      parts.push('<g' + op + '>');
      parts.push('<rect x="' + x + '" y="24" width="68" height="40" rx="8" fill="#d7a463" stroke="#8f5c20" stroke-width="1.5"/>');
      parts.push('<text x="' + (x + 34) + '" y="49" text-anchor="middle" font-size="13" font-weight="800" fill="#3e2407">' + (w3Mode ? '9 元' : ('第' + (i + 1) + '盒')) + '</text>');

      parts.push('<rect x="' + x + '" y="114" width="68" height="40" rx="12" fill="#c94438" stroke="#872219" stroke-width="1.5"/>');
      parts.push('<text x="' + (x + 34) + '" y="139" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff">' + (w3Mode ? '5 元' : ('第' + (i + 1) + '杯')) + '</text>');
      parts.push('</g>');

      if (w3Mode === 'unit' && i === 0) {
        parts.push('<rect x="' + (x - 5) + '" y="19" width="78" height="140" rx="11" fill="none" stroke="#1e6e4b" stroke-width="2.4" stroke-dasharray="5,3"/>');
        parts.push('<rect x="' + (x + 3) + '" y="76" width="62" height="26" rx="13" fill="#e7f6ee" stroke="#1e6e4b" stroke-width="1.4"/>');
        parts.push('<text x="' + (x + 34) + '" y="94" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1e6e4b">少 4 元</text>');
      } else if (w3Mode === 'share') {
        parts.push('<line x1="' + (x + 34) + '" y1="65" x2="' + (x + 34) + '" y2="113" stroke="#c6791b" stroke-width="1.8" stroke-dasharray="4,3"/>');
        parts.push('<rect x="' + (x + 4) + '" y="76" width="60" height="25" rx="12" fill="#fff0cc" stroke="#c6791b" stroke-width="1.3"/>');
        parts.push('<text x="' + (x + 34) + '" y="93" text-anchor="middle" font-size="12.2" font-weight="800" fill="#7c2d23">差 4 元</text>');
      }
    }

    if (w3Mode === 'unit') {
      parts.push('<rect x="20" y="172" width="520" height="36" rx="10" fill="#e7f6ee" stroke="#8fd0ae" stroke-width="1.4"/>');
      parts.push('<text x="280" y="195" text-anchor="middle" font-size="13.8" font-weight="800" fill="#1e6e4b">拆法 ①：45 ÷ 5 － 25 ÷ 5 ＝ 9 － 5 ＝ 4（元）</text>');
    } else if (w3Mode === 'share') {
      parts.push('<rect x="20" y="172" width="520" height="36" rx="10" fill="#e7f6ee" stroke="#8fd0ae" stroke-width="1.4"/>');
      parts.push('<text x="280" y="195" text-anchor="middle" font-size="13.8" font-weight="800" fill="#1e6e4b">拆法 ②：(45 － 25) ÷ 5 ＝ 20 ÷ 5 ＝ 4（元）</text>');
    } else {
      parts.push('<rect x="20" y="174" width="520" height="34" rx="10" fill="#f5ede0"/>');
      parts.push('<text x="280" y="196" text-anchor="middle" font-size="13.4" font-weight="700" fill="#6b5b4d">整提 5 盒对 5 杯：先猜单买 1 杯少几元，再点下方两种拆法</text>');
    }

    parts.push('</svg>');
    stage.innerHTML = parts.join('');

    if (!w3Mode) {
      if (w3Guess) {
        status.className = 'w-status warn';
        status.textContent = '已选猜测（少 ' + w3Guess + ' 元）！点下方 ① 或 ② 把五格提盘拆开验一验。';
      } else {
        status.className = 'w-status';
        status.textContent = '先点一个猜测，再试试把“5 份的总价”拆回“1 杯对 1 盒”。';
      }
      return;
    }

    markSolved(3);
    var msg = '';
    if (w3Guess === 4) {
      msg = '太准啦！1 杯正好比 1 盒少 4 元！';
    } else if (w3Guess === 20) {
      msg = '20 元是 5 盒和 5 杯合起来的总差价，平分到 1 杯对 1 盒只有 20 ÷ 5 ＝ 4 元哦！';
    } else if (w3Guess === 5) {
      msg = '5 元是 1 杯山楂茶自己的单价（25 ÷ 5 ＝ 5），还要用 1 盒的 9 元减去 5 元，差价是 4 元！';
    }
    status.className = 'w-status ok';
    status.textContent = msg + (w3Mode === 'unit'
      ? ' 1 盒 9 元、1 杯 5 元，相减得 4 元；再点“② 先算总差 20 元”看另一种思路！'
      : ' 整提总差 20 元平均分给 5 对，每对也是差 4 元！');
  }

  document.querySelectorAll('[data-w3-guess]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w3Guess = Number(btn.getAttribute('data-w3-guess'));
      document.querySelectorAll('[data-w3-guess]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      renderW3();
    });
  });

  document.querySelectorAll('[data-w3-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w3Mode = btn.getAttribute('data-w3-mode');
      document.querySelectorAll('[data-w3-mode]').forEach(function (b) { b.classList.remove('primary'); });
      btn.classList.add('primary');
      renderW3();
    });
  });

  // ========== 互动机关 4：1 盏走马灯 35 元 vs 3 枚木书签一捆 21 元（不对称份数反例） ==========
  var w4Guess = null;
  var w4State = 'init'; // 'init' | 'step1' | 'step2' | 'trap'

  var w4Step1Btn = document.getElementById('w4Step1');
  var w4Step2Btn = document.getElementById('w4Step2');
  var w4TrapBtn = document.getElementById('w4Trap');
  var w4ResetBtn = document.getElementById('w4Reset');

  function renderW4() {
    var stage = document.getElementById('svgW4');
    var status = document.getElementById('w4Status');
    if (!stage || !status) return;

    var parts = [];
    parts.push('<svg viewBox="0 0 560 228" role="img" aria-label="1盏松果走马灯35元与3枚木书签21元拆单比较演示">');
    parts.push('<rect x="8" y="8" width="544" height="212" rx="14" fill="#fffaf1" stroke="#e2d1b5" stroke-width="1.5"/>');

    // 左侧：1 盏松果走马灯
    var leftStroke = (w4State === 'trap') ? '#b83b3b' : '#c6791b';
    parts.push('<rect x="22" y="22" width="224" height="136" rx="12" fill="#fff5e0" stroke="' + leftStroke + '" stroke-width="1.8"/>');
    parts.push('<text x="134" y="46" text-anchor="middle" font-size="13.8" font-weight="800" fill="#7c2d23">松果走马灯（本来就是 1 盏）</text>');
    parts.push('<circle cx="134" cy="88" r="24" fill="#f2a93b" stroke="#9e590c" stroke-width="1.8"/>');
    parts.push('<text x="134" y="94" text-anchor="middle" font-size="13.5" font-weight="800" fill="#4a2204">1 盏灯</text>');
    if (w4State === 'trap') {
      parts.push('<line x1="118" y1="60" x2="118" y2="116" stroke="#b83b3b" stroke-width="2.2" stroke-dasharray="4,3"/>');
      parts.push('<line x1="150" y1="60" x2="150" y2="116" stroke="#b83b3b" stroke-width="2.2" stroke-dasharray="4,3"/>');
      parts.push('<text x="134" y="142" text-anchor="middle" font-size="12.8" font-weight="800" fill="#b83b3b">只有 1 盏，不能劈成 3 份！</text>');
    } else {
      parts.push('<text x="134" y="142" text-anchor="middle" font-size="14" font-weight="800" fill="#7c2d23">单价：35 元（不动）</text>');
    }

    // 右侧：3 枚银杏木书签
    parts.push('<rect x="266" y="22" width="272" height="136" rx="12" fill="#f7f1e3" stroke="#b89d74" stroke-width="1.8"/>');
    if (w4State === 'init' || w4State === 'trap') {
      parts.push('<text x="402" y="46" text-anchor="middle" font-size="13.8" font-weight="800" fill="#5e4321">银杏木书签（3 枚绑成一捆）</text>');
      parts.push('<rect x="316" y="64" width="172" height="46" rx="9" fill="#d9b37c" stroke="#8a5f28" stroke-width="1.6"/>');
      parts.push('<line x1="402" y1="62" x2="402" y2="112" stroke="#b83b3b" stroke-width="3.2"/>');
      parts.push('<text x="402" y="92" text-anchor="middle" font-size="13.5" font-weight="800" fill="#3f280c">红绳整捆：3 枚</text>');
      parts.push('<text x="402" y="142" text-anchor="middle" font-size="14" font-weight="800" fill="#5e4321">整捆总价：21 元</text>');
    } else {
      parts.push('<text x="402" y="46" text-anchor="middle" font-size="13.8" font-weight="800" fill="#1e6e4b">解开红绳：21 ÷ 3 ＝ 每枚 7 元</text>');
      var bxs = [284, 368, 452];
      for (var k = 0; k < 3; k++) {
        var hi = (w4State === 'step2' && k === 0);
        var f = hi ? '#e7f6ee' : '#e8cfa6';
        var st = hi ? '#1e6e4b' : '#8a5f28';
        var sw = hi ? '2.4' : '1.4';
        parts.push('<rect x="' + bxs[k] + '" y="64" width="68" height="46" rx="8" fill="' + f + '" stroke="' + st + '" stroke-width="' + sw + '"/>');
        parts.push('<text x="' + (bxs[k] + 34) + '" y="92" text-anchor="middle" font-size="13.5" font-weight="800" fill="#3f280c">7 元</text>');
      }
      parts.push('<text x="402" y="142" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1e6e4b">' + (w4State === 'step2' ? '取 1 枚（7 元）与 1 盏灯（35 元）配对' : '每枚单价都是 7 元') + '</text>');
    }

    if (w4State === 'step2') {
      parts.push('<rect x="22" y="172" width="516" height="36" rx="10" fill="#e7f6ee" stroke="#8fd0ae" stroke-width="1.4"/>');
      parts.push('<text x="280" y="195" text-anchor="middle" font-size="14" font-weight="800" fill="#1e6e4b">35 － 21 ÷ 3 ＝ 35 － 7 ＝ 28（元）· 1 盏比 1 枚贵 28 元</text>');
    } else if (w4State === 'trap') {
      parts.push('<rect x="22" y="172" width="516" height="36" rx="10" fill="#fdecec" stroke="#e3a0a0" stroke-width="1.4"/>');
      parts.push('<text x="280" y="195" text-anchor="middle" font-size="13.5" font-weight="800" fill="#b83b3b">错因：(35－21)÷3＝14÷3 除不开！两边份数不同，不能套小括号</text>');
    } else if (w4State === 'step1') {
      parts.push('<rect x="22" y="172" width="516" height="36" rx="10" fill="#fff4e3" stroke="#e6c38c" stroke-width="1.4"/>');
      parts.push('<text x="280" y="195" text-anchor="middle" font-size="13.6" font-weight="800" fill="#8b4b0b">第 ① 步：21 ÷ 3 ＝ 7（元），拆出 1 枚书签单价，继续点第 ② 步！</text>');
    } else {
      parts.push('<rect x="22" y="174" width="516" height="34" rx="10" fill="#f5ede0"/>');
      parts.push('<text x="280" y="196" text-anchor="middle" font-size="13.4" font-weight="700" fill="#6b5b4d">左边 1 盏对右边 3 枚：先猜哪条算式对，再按 ①→② 解开红麻绳</text>');
    }

    parts.push('</svg>');
    stage.innerHTML = parts.join('');
  }

  document.querySelectorAll('[data-w4-guess]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w4Guess = btn.getAttribute('data-w4-guess');
      document.querySelectorAll('[data-w4-guess]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var status = document.getElementById('w4Status');
      if (status && w4State === 'init') {
        status.className = 'w-status warn';
        status.textContent = '已记下你选的算式！现在点“① 解开红绳”一步步揭开真相吧。';
      }
    });
  });

  if (w4Step1Btn) {
    w4Step1Btn.addEventListener('click', function () {
      w4State = 'step1';
      w4Step1Btn.disabled = true;
      if (w4Step2Btn) {
        w4Step2Btn.disabled = false;
        w4Step2Btn.classList.add('primary');
      }
      w4Step1Btn.classList.remove('primary');
      renderW4();
      var status = document.getElementById('w4Status');
      if (status) {
        status.className = 'w-status warn';
        status.textContent = '红麻绳解开啦！3 枚书签共 21 元，1 枚就是 21 ÷ 3 ＝ 7 元。接着点“② 1 盏对 1 枚”！';
      }
    });
  }

  if (w4Step2Btn) {
    w4Step2Btn.addEventListener('click', function () {
      w4State = 'step2';
      w4Step2Btn.disabled = true;
      w4Step2Btn.classList.remove('primary');
      markSolved(4);
      renderW4();
      var status = document.getElementById('w4Status');
      if (status) {
        var note = '';
        if (w4Guess === 'right') {
          note = '你猜的 35 － 21 ÷ 3 完全正确！';
        } else if (w4Guess === 'bracket') {
          note = '看清啦：35 元本来就只有 1 盏灯，不能套括号一起除以 3，正确算式是 35 － 21 ÷ 3！';
        } else if (w4Guess === 'raw') {
          note = '直接 35 － 21 减掉的是 3 枚书签整捆的钱，要先算 21 ÷ 3 拆成 1 枚才公平哦！';
        }
        status.className = 'w-status ok';
        status.textContent = note + ' 先算除法 21 ÷ 3 ＝ 7 元，再算减法 35 － 7 ＝ 28 元，第四笔账匣顺利解开！';
      }
    });
  }

  if (w4TrapBtn) {
    w4TrapBtn.addEventListener('click', function () {
      w4State = 'trap';
      if (w4Step1Btn) {
        w4Step1Btn.disabled = false;
        w4Step1Btn.classList.add('primary');
      }
      if (w4Step2Btn) {
        w4Step2Btn.disabled = true;
        w4Step2Btn.classList.remove('primary');
      }
      renderW4();
      var status = document.getElementById('w4Status');
      if (status) {
        status.className = 'w-status warn';
        status.textContent = '如果写成 (35 － 21) ÷ 3，相当于把左边的 1 盏走马灯也除以 3，14 ÷ 3 根本除不尽！点“① 解开红绳”试试正确拆法。';
      }
    });
  }

  if (w4ResetBtn) {
    w4ResetBtn.addEventListener('click', function () {
      w4State = 'init';
      if (w4Step1Btn) {
        w4Step1Btn.disabled = false;
        w4Step1Btn.classList.add('primary');
      }
      if (w4Step2Btn) {
        w4Step2Btn.disabled = true;
        w4Step2Btn.classList.remove('primary');
      }
      renderW4();
      var status = document.getElementById('w4Status');
      if (status) {
        status.className = 'w-status';
        status.textContent = '已重置：先选上方一条算式猜一猜，再按 ①→② 解开红麻绳一步步验证。';
      }
    });
  }

  // 初始化全部 4 个机关
  renderW1();
  renderW2();
  renderW3();
  renderW4();
})();
