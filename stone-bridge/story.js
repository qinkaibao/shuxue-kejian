(function () {
  'use strict';

  var PAGE_ID = 'stone-bridge';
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
      title: '青石桥的过桥秤',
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
    if (counter) counter.textContent = '已解开过桥记录：' + count + ' / 4';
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

  // ========== 互动机关 1：1 吨棉花 vs 1000 千克青石砖 + 600 克 vs 6 千克 ==========
  var w1Guess = null;
  var w1Mode = null; // null | 'weigh' | 'gram'

  function renderW1() {
    var stage = document.getElementById('svgW1');
    var status = document.getElementById('w1Status');
    if (!stage || !status) return;

    var p = [];
    p.push('<svg viewBox="0 0 560 232" role="img" aria-label="1吨棉花与1000千克石头双盘天平比较及600克与6千克换算演示">');
    p.push('<rect x="8" y="8" width="544" height="216" rx="14" fill="#fffaf1" stroke="#dfd3c2" stroke-width="1.5"/>');

    if (w1Mode === 'gram') {
      p.push('<text x="280" y="34" text-anchor="middle" font-size="14" font-weight="800" fill="#2e5363">同数字开头也别直接比：先统一成“克”！</text>');
      // 左侧 600 克
      p.push('<rect x="28" y="50" width="218" height="104" rx="12" fill="#f7f1e6" stroke="#c8b8a2" stroke-width="1.6"/>');
      p.push('<text x="137" y="78" text-anchor="middle" font-size="15" font-weight="800" fill="#5b4a3a">600 克</text>');
      p.push('<rect x="52" y="96" width="36" height="22" rx="6" fill="#d99a3b"/>');
      p.push('<text x="137" y="142" text-anchor="middle" font-size="13" font-weight="700" fill="#6b5b4d">本身就是 600 克</text>');

      // 中间符号
      p.push('<circle cx="280" cy="102" r="22" fill="#e7f6ee" stroke="#1e6e4b" stroke-width="2"/>');
      p.push('<text x="280" y="109" text-anchor="middle" font-size="20" font-weight="900" fill="#1e6e4b">＜</text>');

      // 右侧 6 千克 = 6000 克
      p.push('<rect x="314" y="50" width="218" height="104" rx="12" fill="#edf6f9" stroke="#3e6b7e" stroke-width="1.8"/>');
      p.push('<text x="423" y="78" text-anchor="middle" font-size="15" font-weight="800" fill="#2e5363">6 千克 ＝ 6000 克</text>');
      p.push('<rect x="334" y="96" width="178" height="22" rx="6" fill="#3e6b7e"/>');
      p.push('<text x="423" y="142" text-anchor="middle" font-size="13" font-weight="700" fill="#2e5363">1 千克＝1000 克，6 千克大得多</text>');

      p.push('<rect x="24" y="172" width="512" height="36" rx="10" fill="#e7f6ee" stroke="#8fd0ae" stroke-width="1.4"/>');
      p.push('<text x="280" y="195" text-anchor="middle" font-size="13.8" font-weight="800" fill="#1e6e4b">统一单位：600 克 ＜ 6000 克，所以 600 克 ＜ 6 千克</text>');
    } else {
      // 天平支架
      p.push('<rect x="272" y="56" width="16" height="96" rx="6" fill="#b88c4a"/>');
      p.push('<rect x="230" y="144" width="100" height="14" rx="7" fill="#8f6830"/>');
      // 横梁（水平）
      p.push('<line x1="114" y1="68" x2="446" y2="68" stroke="#8f6830" stroke-width="6" stroke-linecap="round"/>');
      // 指针
      p.push('<polygon points="280,26 271,56 289,56" fill="' + (w1Mode === 'weigh' ? '#1e6e4b' : '#b88c4a') + '"/>');

      // 左盘：大团蓬松棉花
      p.push('<line x1="114" y1="68" x2="90" y2="112" stroke="#9e8560" stroke-width="2"/>');
      p.push('<line x1="114" y1="68" x2="138" y2="112" stroke="#9e8560" stroke-width="2"/>');
      p.push('<rect x="44" y="112" width="140" height="12" rx="6" fill="#c69853"/>');
      // 棉花云朵
      p.push('<circle cx="90" cy="96" r="20" fill="#ffffff" stroke="#c8b8a2" stroke-width="1.5"/>');
      p.push('<circle cx="114" cy="86" r="24" fill="#ffffff" stroke="#c8b8a2" stroke-width="1.5"/>');
      p.push('<circle cx="138" cy="96" r="20" fill="#ffffff" stroke="#c8b8a2" stroke-width="1.5"/>');
      p.push('<text x="114" y="145" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2e5363">' + (w1Mode === 'weigh' ? '1 吨 ＝ 1000 千克' : '芦花棉：1 吨') + '</text>');

      // 右盘：紧凑青石砖
      p.push('<line x1="446" y1="68" x2="422" y2="112" stroke="#9e8560" stroke-width="2"/>');
      p.push('<line x1="446" y1="68" x2="470" y2="112" stroke="#9e8560" stroke-width="2"/>');
      p.push('<rect x="376" y="112" width="140" height="12" rx="6" fill="#c69853"/>');
      // 青石砖堆
      p.push('<rect x="416" y="96" width="28" height="14" rx="3" fill="#5e6f78" stroke="#394952" stroke-width="1.2"/>');
      p.push('<rect x="448" y="96" width="28" height="14" rx="3" fill="#5e6f78" stroke="#394952" stroke-width="1.2"/>');
      p.push('<rect x="432" y="80" width="28" height="14" rx="3" fill="#6f828c" stroke="#394952" stroke-width="1.2"/>');
      p.push('<text x="446" y="145" text-anchor="middle" font-size="13.5" font-weight="800" fill="#394952">青石砖：1000 千克</text>');

      if (w1Mode === 'weigh') {
        p.push('<rect x="24" y="172" width="512" height="36" rx="10" fill="#e7f6ee" stroke="#8fd0ae" stroke-width="1.4"/>');
        p.push('<text x="280" y="195" text-anchor="middle" font-size="14" font-weight="800" fill="#1e6e4b">1 吨 ＝ 1000 千克 · 天平笔直平衡，两边一样重！</text>');
      } else {
        p.push('<rect x="24" y="174" width="512" height="34" rx="10" fill="#f5ede0"/>');
        p.push('<text x="280" y="196" text-anchor="middle" font-size="13.2" font-weight="700" fill="#6b5b4d">左边蓬松占地方，右边紧实显小巧：先猜哪边重，再点下方验证</text>');
      }
    }

    p.push('</svg>');
    stage.innerHTML = p.join('');

    if (!w1Mode) {
      if (w1Guess) {
        var gText = w1Guess === 'same' ? '两边一样重' : (w1Guess === 'cotton' ? '1 吨棉花重' : '1000 千克石头重');
        status.className = 'w-status warn';
        status.textContent = '已记下你的猜测（' + gText + '）！现在点“① 统一成千克上天平”揭晓吧。';
      } else {
        status.className = 'w-status';
        status.textContent = '先点上方一个猜测，再点下方按钮把单位统一后放上天平验证。';
      }
      return;
    }

    markSolved(1);
    var prefix = '';
    if (w1Guess === 'same') {
      prefix = '你一眼就看穿了单位奥秘，猜得完全对！';
    } else if (w1Guess === 'stone') {
      prefix = '很多人第一眼都觉得石头沉，其实 1 吨就是 1000 千克，两边一样重哦！';
    } else if (w1Guess === 'cotton') {
      prefix = '棉花虽然个头大，但 1 吨正好等于 1000 千克，和青石砖一样重哦！';
    }
    status.className = 'w-status ok';
    status.textContent = prefix + (w1Mode === 'weigh'
      ? ' 轻重只看数和单位，不看个头大小；再点“② 顺手再比：600 克 vs 6 千克”练练火眼金睛！'
      : ' 6 千克 ＝ 6000 克，所以 600 克 ＜ 6 千克，数字像也要先统一单位！');
  }

  document.querySelectorAll('[data-w1-guess]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w1Guess = btn.getAttribute('data-w1-guess');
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

  // ========== 互动机关 2：4 千克 25 克 → 4025 克四格托盘 ==========
  var w2Guess = null;
  var w2State = 'init'; // 'init' | 'step1' | 'step2' | 'trap'

  var w2Step1Btn = document.getElementById('w2Step1');
  var w2Step2Btn = document.getElementById('w2Step2');
  var w2TrapBtn = document.getElementById('w2Trap');
  var w2ResetBtn = document.getElementById('w2Reset');

  function renderW2() {
    var stage = document.getElementById('svgW2');
    var status = document.getElementById('w2Status');
    if (!stage || !status) return;

    var p = [];
    p.push('<svg viewBox="0 0 560 228" role="img" aria-label="4千克25克放进千位百位十位个位四格托盘演示">');
    p.push('<rect x="8" y="8" width="544" height="212" rx="14" fill="#fffaf1" stroke="#dfd3c2" stroke-width="1.5"/>');

    var labels = ['千位（千克）', '百位（百克）', '十位（十克）', '个位（克）'];
    var xs = [26, 158, 290, 422];
    var digits = ['?', '?', '?', '?'];
    var sub = ['待放入', '待放入', '待放入', '待放入'];

    if (w2State === 'step1') {
      digits = ['4', '0', '?', '?'];
      sub = ['4000 克', '暂无百克', '待放入', '待放入'];
    } else if (w2State === 'step2') {
      digits = ['4', '0', '2', '5'];
      sub = ['4000 克', '0 站岗占位', '20 克', '5 克'];
    } else if (w2State === 'trap') {
      digits = ['空', '4', '2', '5'];
      sub = ['漏掉占位！', '错成 400 克', '20 克', '5 克'];
    }

    for (var i = 0; i < 4; i++) {
      var x = xs[i];
      var isZeroBox = (i === 1 && w2State === 'step2');
      var isTrapBox = (w2State === 'trap' && i <= 1);
      var fill = isTrapBox ? '#fdecec' : (isZeroBox ? '#fff0cc' : '#f7f1e6');
      var stroke = isTrapBox ? '#b83b3b' : (isZeroBox ? '#c6791b' : '#c8b8a2');
      var sw = (isZeroBox || isTrapBox) ? '2.2' : '1.5';

      p.push('<rect x="' + x + '" y="24" width="112" height="128" rx="12" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>');
      p.push('<text x="' + (x + 56) + '" y="46" text-anchor="middle" font-size="12.5" font-weight="800" fill="#5b4a3a">' + labels[i] + '</text>');

      var dColor = isTrapBox ? '#b83b3b' : (isZeroBox ? '#a4510d' : '#2e5363');
      p.push('<circle cx="' + (x + 56) + '" cy="90" r="24" fill="#ffffff" stroke="' + stroke + '" stroke-width="1.6"/>');
      p.push('<text x="' + (x + 56) + '" y="99" text-anchor="middle" font-size="24" font-weight="900" fill="' + dColor + '">' + digits[i] + '</text>');
      p.push('<text x="' + (x + 56) + '" y="140" text-anchor="middle" font-size="12" font-weight="700" fill="' + (isTrapBox ? '#b83b3b' : '#6b5b4d') + '">' + sub[i] + '</text>');
    }

    if (w2State === 'step2') {
      p.push('<rect x="24" y="170" width="512" height="36" rx="10" fill="#e7f6ee" stroke="#8fd0ae" stroke-width="1.4"/>');
      p.push('<text x="280" y="193" text-anchor="middle" font-size="14" font-weight="800" fill="#1e6e4b">4 千克 25 克 ＝ 4000 ＋ 25 ＝ 4025 克（百位补 0 不能丢）</text>');
    } else if (w2State === 'trap') {
      p.push('<rect x="24" y="170" width="512" height="36" rx="10" fill="#fdecec" stroke="#e3a0a0" stroke-width="1.4"/>');
      p.push('<text x="280" y="193" text-anchor="middle" font-size="13.5" font-weight="800" fill="#b83b3b">漏掉百位 0 就变成了 425 克，连 1 千克（1000 克）都不到！</text>');
    } else if (w2State === 'step1') {
      p.push('<rect x="24" y="170" width="512" height="36" rx="10" fill="#fff4e3" stroke="#e6c38c" stroke-width="1.4"/>');
      p.push('<text x="280" y="193" text-anchor="middle" font-size="13.5" font-weight="800" fill="#8b4b0b">第 ① 步：4 千克放进千位（4000 克），再点第 ② 步放入 25 克！</text>');
    } else {
      p.push('<rect x="24" y="172" width="512" height="34" rx="10" fill="#f5ede0"/>');
      p.push('<text x="280" y="194" text-anchor="middle" font-size="13.2" font-weight="700" fill="#6b5b4d">先选上方猜测，再按 ①→② 把 4 千克 25 克放进四格克数盒</text>');
    }

    p.push('</svg>');
    stage.innerHTML = p.join('');
  }

  document.querySelectorAll('[data-w2-guess]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w2Guess = Number(btn.getAttribute('data-w2-guess'));
      document.querySelectorAll('[data-w2-guess]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var status = document.getElementById('w2Status');
      if (status && w2State === 'init') {
        status.className = 'w-status warn';
        status.textContent = '已记下你的猜测（' + w2Guess + ' 克）！点“① 先放 4 千克进千位格”开始验证。';
      }
    });
  });

  if (w2Step1Btn) {
    w2Step1Btn.addEventListener('click', function () {
      w2State = 'step1';
      w2Step1Btn.disabled = true;
      w2Step1Btn.classList.remove('primary');
      if (w2Step2Btn) {
        w2Step2Btn.disabled = false;
        w2Step2Btn.classList.add('primary');
      }
      renderW2();
      var status = document.getElementById('w2Status');
      if (status) {
        status.className = 'w-status warn';
        status.textContent = '4 个大砝码放进千位，就是 4000 克；百位没有整百克。继续点“② 再放 25 克”！';
      }
    });
  }

  if (w2Step2Btn) {
    w2Step2Btn.addEventListener('click', function () {
      w2State = 'step2';
      w2Step2Btn.disabled = true;
      w2Step2Btn.classList.remove('primary');
      markSolved(2);
      renderW2();
      var status = document.getElementById('w2Status');
      if (status) {
        var note = '';
        if (w2Guess === 4025) {
          note = '太棒啦，你一下就猜中了 4025 克！';
        } else if (w2Guess === 425) {
          note = '看清啦：425 漏掉了百位的 0，把 4000 克缩水成 400 克啦，正确是 4025 克！';
        } else if (w2Guess === 4250) {
          note = '4250 把 25 克错放成 250 克啦，25 克应该放进十位 2 和个位 5，合起来是 4025 克！';
        }
        status.className = 'w-status ok';
        status.textContent = note + ' 千位 4、百位 0 占位、十位 2、个位 5，合起来就是 4025 克！';
      }
    });
  }

  if (w2TrapBtn) {
    w2TrapBtn.addEventListener('click', function () {
      w2State = 'trap';
      if (w2Step1Btn) {
        w2Step1Btn.disabled = false;
        w2Step1Btn.classList.add('primary');
      }
      if (w2Step2Btn) {
        w2Step2Btn.disabled = true;
        w2Step2Btn.classList.remove('primary');
      }
      renderW2();
      var status = document.getElementById('w2Status');
      if (status) {
        status.className = 'w-status warn';
        status.textContent = '如果直接把 4 和 25 拼成 425 克，4 就从千位掉到了百位！点“① 先放 4 千克进千位格”重新摆好。';
      }
    });
  }

  if (w2ResetBtn) {
    w2ResetBtn.addEventListener('click', function () {
      w2State = 'init';
      if (w2Step1Btn) {
        w2Step1Btn.disabled = false;
        w2Step1Btn.classList.add('primary');
      }
      if (w2Step2Btn) {
        w2Step2Btn.disabled = true;
        w2Step2Btn.classList.remove('primary');
      }
      renderW2();
      var status = document.getElementById('w2Status');
      if (status) {
        status.className = 'w-status';
        status.textContent = '已重置：先选一个猜测，再按 ①→② 把 4 千克 25 克放进四格木托盘。';
      }
    });
  }

  // ========== 互动机关 3：2 吨 － 700 千克 ＝ 1300 千克 ==========
  var w3Guess = null;
  var w3State = 'init'; // 'init' | 'split' | 'unload'

  var w3Step1Btn = document.getElementById('w3Step1');
  var w3Step2Btn = document.getElementById('w3Step2');
  var w3ResetBtn = document.getElementById('w3Reset');

  function renderW3() {
    var stage = document.getElementById('svgW3');
    var status = document.getElementById('w3Status');
    if (!stage || !status) return;

    var p = [];
    p.push('<svg viewBox="0 0 560 228" role="img" aria-label="2吨拆成20根百千克木条再卸走700千克剩1300千克演示">');
    p.push('<rect x="8" y="8" width="544" height="212" rx="14" fill="#fffaf1" stroke="#dfd3c2" stroke-width="1.5"/>');

    if (w3State === 'init') {
      p.push('<text x="280" y="34" text-anchor="middle" font-size="13.8" font-weight="800" fill="#5b4a3a">车上原载：两大捆松木料（每捆 1 吨，共 2 吨）</text>');
      p.push('<rect x="44" y="54" width="216" height="92" rx="12" fill="#d9a86c" stroke="#8a5a24" stroke-width="2"/>');
      p.push('<text x="152" y="96" text-anchor="middle" font-size="18" font-weight="900" fill="#3f2406">第 1 捆：1 吨</text>');
      p.push('<text x="152" y="122" text-anchor="middle" font-size="12.8" font-weight="700" fill="#5e3a10">（还没拆成千克）</text>');

      p.push('<rect x="300" y="54" width="216" height="92" rx="12" fill="#d9a86c" stroke="#8a5a24" stroke-width="2"/>');
      p.push('<text x="408" y="96" text-anchor="middle" font-size="18" font-weight="900" fill="#3f2406">第 2 捆：1 吨</text>');
      p.push('<text x="408" y="122" text-anchor="middle" font-size="12.8" font-weight="700" fill="#5e3a10">（还没拆成千克）</text>');

      p.push('<rect x="24" y="172" width="512" height="34" rx="10" fill="#f5ede0"/>');
      p.push('<text x="280" y="194" text-anchor="middle" font-size="13.2" font-weight="700" fill="#6b5b4d">要卸走 700 千克：先点猜测，再按 ① 把 2 吨拆成千克木条</text>');
    } else {
      var title = (w3State === 'split')
        ? '拆捆成功：每根 100 千克，两排共 20 根 ＝ 2000 千克'
        : '卸走下排左边 7 根（700 千克），车上还剩 10 ＋ 3 ＝ 13 根（1300 千克）';
      p.push('<text x="280" y="34" text-anchor="middle" font-size="13.4" font-weight="800" fill="' + (w3State === 'unload' ? '#1e6e4b' : '#8b4b0b') + '">' + title + '</text>');

      // 上排 10 根（1000 千克）
      for (var i = 0; i < 10; i++) {
        var bx = 38 + i * 49;
        p.push('<rect x="' + bx + '" y="48" width="41" height="44" rx="6" fill="#d9a86c" stroke="#8a5a24" stroke-width="1.4"/>');
        p.push('<text x="' + (bx + 20.5) + '" y="75" text-anchor="middle" font-size="11.5" font-weight="800" fill="#3f2406">100</text>');
      }
      // 下排 10 根（1000 千克），unload 时左 7 根淡显虚线表示卸走
      for (var j = 0; j < 10; j++) {
        var bx2 = 38 + j * 49;
        var gone = (w3State === 'unload' && j < 7);
        var f = gone ? '#f2ece2' : '#d9a86c';
        var st = gone ? '#b8a894' : '#1e6e4b';
        var dash = gone ? ' stroke-dasharray="4,3"' : '';
        p.push('<rect x="' + bx2 + '" y="106" width="41" height="44" rx="6" fill="' + f + '" stroke="' + st + '" stroke-width="1.4"' + dash + '/>');
        p.push('<text x="' + (bx2 + 20.5) + '" y="133" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + (gone ? '#9c8d7a' : '#3f2406') + '">' + (gone ? '卸' : '100') + '</text>');
      }

      if (w3State === 'unload') {
        p.push('<rect x="24" y="170" width="512" height="36" rx="10" fill="#e7f6ee" stroke="#8fd0ae" stroke-width="1.4"/>');
        p.push('<text x="280" y="193" text-anchor="middle" font-size="14" font-weight="800" fill="#1e6e4b">2 吨 － 700 千克 ＝ 2000 － 700 ＝ 1300（千克）</text>');
      } else {
        p.push('<rect x="24" y="170" width="512" height="36" rx="10" fill="#fff4e3" stroke="#e6c38c" stroke-width="1.4"/>');
        p.push('<text x="280" y="193" text-anchor="middle" font-size="13.6" font-weight="800" fill="#8b4b0b">第 ① 步完成：2 吨 ＝ 2000 千克，继续点“② 卸走 700 千克”！</text>');
      }
    }

    p.push('</svg>');
    stage.innerHTML = p.join('');
  }

  document.querySelectorAll('[data-w3-guess]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w3Guess = Number(btn.getAttribute('data-w3-guess'));
      document.querySelectorAll('[data-w3-guess]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var status = document.getElementById('w3Status');
      if (status && w3State === 'init') {
        status.className = 'w-status warn';
        status.textContent = '已记下你的猜测（' + w3Guess + ' 千克）！点“① 先把 2 吨拆成 2000 千克”动手试试。';
      }
    });
  });

  if (w3Step1Btn) {
    w3Step1Btn.addEventListener('click', function () {
      w3State = 'split';
      w3Step1Btn.disabled = true;
      w3Step1Btn.classList.remove('primary');
      if (w3Step2Btn) {
        w3Step2Btn.disabled = false;
        w3Step2Btn.classList.add('primary');
      }
      renderW3();
      var status = document.getElementById('w3Status');
      if (status) {
        status.className = 'w-status warn';
        status.textContent = '两大捆拆开啦：一共 20 根百千克木条，也就是 2000 千克！现在点“② 再卸走 700 千克”。';
      }
    });
  }

  if (w3Step2Btn) {
    w3Step2Btn.addEventListener('click', function () {
      w3State = 'unload';
      w3Step2Btn.disabled = true;
      w3Step2Btn.classList.remove('primary');
      markSolved(3);
      renderW3();
      var status = document.getElementById('w3Status');
      if (status) {
        var msg = '';
        if (w3Guess === 1300) {
          msg = '一次猜准 1300 千克！';
        } else if (w3Guess === 130) {
          msg = '130 少写了一个 0 哦！20 个百减 7 个百是 13 个百，也就是 1300 千克！';
        } else if (w3Guess === 1700) {
          msg = '1700 是减掉了 300 而不是 700 哦，2000 － 700 ＝ 1300 千克！';
        }
        status.className = 'w-status ok';
        status.textContent = msg + ' 先把 2 吨换成 2000 千克，再算 2000 － 700 ＝ 1300 千克，清清楚楚！';
      }
    });
  }

  if (w3ResetBtn) {
    w3ResetBtn.addEventListener('click', function () {
      w3State = 'init';
      if (w3Step1Btn) {
        w3Step1Btn.disabled = false;
        w3Step1Btn.classList.add('primary');
      }
      if (w3Step2Btn) {
        w3Step2Btn.disabled = true;
        w3Step2Btn.classList.remove('primary');
      }
      renderW3();
      var status = document.getElementById('w3Status');
      if (status) {
        status.className = 'w-status';
        status.textContent = '已重置：先点一个猜测，再按 ①→② 拆捆卸木料。';
      }
    });
  }

  // ========== 互动机关 4：过桥限重秤（380 + 90 × n vs 1000 千克） ==========
  var w4Guess = null;
  var w4Bags = 0; // 0..7
  var w4Touched = false;

  var w4AddBtn = document.getElementById('w4Add');
  var w4SubBtn = document.getElementById('w4Sub');
  var w4Try6Btn = document.getElementById('w4Try6');
  var w4Try7Btn = document.getElementById('w4Try7');
  var w4ResetBtn = document.getElementById('w4Reset');

  function renderW4() {
    var stage = document.getElementById('svgW4');
    var status = document.getElementById('w4Status');
    if (!stage || !status) return;

    var cargo = w4Bags * 90;
    var total = 380 + cargo;
    var over = total > 1000;
    var maxScale = 1100;
    var barLeft = 36;
    var barW = 488;
    var limitX = barLeft + Math.round((1000 / maxScale) * barW);
    var fillW = Math.min(barW, Math.round((total / maxScale) * barW));
    var baseW = Math.round((380 / maxScale) * barW);

    var p = [];
    p.push('<svg viewBox="0 0 560 236" role="img" aria-label="青石桥限重1吨即1000千克过磅秤动态称重演示">');
    p.push('<rect x="8" y="8" width="544" height="220" rx="14" fill="#fffaf1" stroke="#dfd3c2" stroke-width="1.5"/>');

    // 上方栗子袋格子（7 袋槽位）
    p.push('<text x="280" y="32" text-anchor="middle" font-size="13.5" font-weight="800" fill="#2e5363">车斗已装栗子：' + w4Bags + ' 袋（每袋 90 千克，货物共 ' + cargo + ' 千克）</text>');
    for (var i = 0; i < 7; i++) {
      var sx = 42 + i * 69;
      var loaded = i < w4Bags;
      var isSeventhOver = (i === 6 && loaded);
      var f = isSeventhOver ? '#fdecec' : (loaded ? '#f2c97d' : '#f4eee4');
      var st = isSeventhOver ? '#b83b3b' : (loaded ? '#9c6217' : '#d2c5b4');
      p.push('<rect x="' + sx + '" y="44" width="58" height="40" rx="9" fill="' + f + '" stroke="' + st + '" stroke-width="' + (loaded ? '1.8' : '1.2') + '"/>');
      p.push('<text x="' + (sx + 29) + '" y="69" text-anchor="middle" font-size="12.5" font-weight="800" fill="' + (isSeventhOver ? '#b83b3b' : (loaded ? '#4a2905' : '#9c8d7a')) + '">' + (loaded ? '90kg' : ('第' + (i + 1) + '袋')) + '</text>');
    }

    // 中间过磅进度条（总重 vs 限重 1000 千克）
    p.push('<rect x="' + barLeft + '" y="106" width="' + barW + '" height="34" rx="8" fill="#efe6d8" stroke="#cbbba6" stroke-width="1.4"/>');
    // 空车+人底重 380kg
    p.push('<rect x="' + barLeft + '" y="106" width="' + baseW + '" height="34" rx="8" fill="#6f8794"/>');
    if (cargo > 0) {
      var cargoColor = over ? '#c94438' : '#2d8a61';
      p.push('<rect x="' + (barLeft + baseW) + '" y="106" width="' + Math.max(0, fillW - baseW) + '" height="34" rx="4" fill="' + cargoColor + '"/>');
    }
    p.push('<text x="' + (barLeft + baseW / 2) + '" y="128" text-anchor="middle" font-size="12" font-weight="800" fill="#ffffff">车+人 380</text>');
    if (cargo > 0 && (fillW - baseW) > 54) {
      p.push('<text x="' + (barLeft + baseW + (fillW - baseW) / 2) + '" y="128" text-anchor="middle" font-size="12" font-weight="800" fill="#ffffff">+' + cargo + '</text>');
    }

    // 1000 千克限重红线
    p.push('<line x1="' + limitX + '" y1="98" x2="' + limitX + '" y2="150" stroke="#b83b3b" stroke-width="2.6" stroke-dasharray="4,3"/>');
    p.push('<text x="' + limitX + '" y="164" text-anchor="middle" font-size="12" font-weight="800" fill="#b83b3b">限重 1 吨（1000 千克）</text>');
    p.push('<text x="' + barLeft + '" y="164" font-size="12" font-weight="700" fill="#6b5b4d">0 千克</text>');

    // 底部结论栏
    if (over) {
      p.push('<rect x="24" y="178" width="512" height="36" rx="10" fill="#fdecec" stroke="#e3a0a0" stroke-width="1.4"/>');
      p.push('<text x="280" y="201" text-anchor="middle" font-size="13.6" font-weight="800" fill="#b83b3b">超重警报！380 ＋ 90 × 7 ＝ 1010 千克 ＞ 1000 千克（超 10 千克）</text>');
    } else if (w4Bags === 6) {
      p.push('<rect x="24" y="178" width="512" height="36" rx="10" fill="#e7f6ee" stroke="#8fd0ae" stroke-width="1.4"/>');
      p.push('<text x="280" y="201" text-anchor="middle" font-size="13.8" font-weight="800" fill="#1e6e4b">安全过桥！380 ＋ 90 × 6 ＝ 920 千克 ＜ 1000 千克（留余 80 千克）</text>');
    } else {
      p.push('<rect x="24" y="178" width="512" height="36" rx="10" fill="#f5ede0"/>');
      p.push('<text x="280" y="201" text-anchor="middle" font-size="13.4" font-weight="700" fill="#5b4a3a">当前总重：380 ＋ 90 × ' + w4Bags + ' ＝ ' + total + ' 千克（还能再装 ' + Math.floor((1000 - total) / 90) + ' 袋）</text>');
    }

    p.push('</svg>');
    stage.innerHTML = p.join('');

    if (w4AddBtn) w4AddBtn.disabled = (w4Bags >= 7);
    if (w4SubBtn) w4SubBtn.disabled = (w4Bags <= 0);

    if (!w4Touched) {
      if (w4Guess) {
        status.className = 'w-status warn';
        status.textContent = '已记下猜测（最多装 ' + w4Guess + ' 袋）！点下方“+ 装上 1 袋”或“直接试 6 袋 / 7 袋”验证吧。';
      } else {
        status.className = 'w-status';
        status.textContent = '先选上方一个猜测，再点按钮把栗子一袋一袋装上过磅秤，观察指针会不会越过 1000 千克红线。';
      }
      return;
    }

    if (w4Bags === 6 || w4Bags === 7) {
      markSolved(4);
    }
    if (over) {
      status.className = 'w-status warn';
      status.textContent = '装到第 7 袋时，380 ＋ 630 ＝ 1010 千克，超出 1000 千克限重 10 千克！点“- 卸下 1 袋”退回 6 袋看看。';
    } else if (w4Bags === 6) {
      var note = (w4Guess === 6) ? '你猜得太准啦，最多正是装 6 袋！' : '看清楚啦，最多只能装 6 袋！';
      status.className = 'w-status ok';
      status.textContent = note + ' 6 袋栗子 540 千克，加上空车和人 380 千克共 920 千克 ＜ 1000 千克，安全过桥；再装第 7 袋就会变成 1010 千克超重哦！';
    } else {
      status.className = 'w-status';
      status.textContent = '当前装了 ' + w4Bags + ' 袋，连车带人一共 ' + total + ' 千克，还没到限重线，继续往上装试试看！';
    }
  }

  document.querySelectorAll('[data-w4-guess]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w4Guess = Number(btn.getAttribute('data-w4-guess'));
      document.querySelectorAll('[data-w4-guess]').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      renderW4();
    });
  });

  if (w4AddBtn) {
    w4AddBtn.addEventListener('click', function () {
      if (w4Bags < 7) {
        w4Bags += 1;
        w4Touched = true;
        renderW4();
      }
    });
  }
  if (w4SubBtn) {
    w4SubBtn.addEventListener('click', function () {
      if (w4Bags > 0) {
        w4Bags -= 1;
        w4Touched = true;
        renderW4();
      }
    });
  }
  if (w4Try6Btn) {
    w4Try6Btn.addEventListener('click', function () {
      w4Bags = 6;
      w4Touched = true;
      renderW4();
    });
  }
  if (w4Try7Btn) {
    w4Try7Btn.addEventListener('click', function () {
      w4Bags = 7;
      w4Touched = true;
      renderW4();
    });
  }
  if (w4ResetBtn) {
    w4ResetBtn.addEventListener('click', function () {
      w4Bags = 0;
      w4Touched = false;
      renderW4();
    });
  }

  // 初始化全部 4 个机关
  renderW1();
  renderW2();
  renderW3();
  renderW4();
})();
