(function () {
  'use strict';

  var PAGE_ID = 'airship-scale';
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
      title: '飞艇舱里的隐形砝码',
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
    if (counter) counter.textContent = '已解开起飞机关：' + count + ' / 4';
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

  // 图片放大查看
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

  // ========== 互动机关 1：铜盘天平称重器（等量替换） ==========
  var w1Mode = 'owls';
  var w1Test = null; // null | 6 | 12 | 4 | 8
  var w1Passed = { owls: false, lamps: false };

  function renderW1GuessButtons() {
    var row = document.getElementById('w1GuessRow');
    if (!row) return;
    if (w1Mode === 'owls') {
      row.innerHTML =
        '<button type="button" class="w-btn" data-w1-test="12">试单只重 12 kg（看旧牌）</button>' +
        '<button type="button" class="w-btn amber" data-w1-test="6">试单只重 6 kg（平均分）</button>';
    } else {
      row.innerHTML =
        '<button type="button" class="w-btn" data-w1-test="8">试单盏重 8 kg（试试看）</button>' +
        '<button type="button" class="w-btn amber" data-w1-test="4">试单盏重 4 kg（平均分）</button>';
    }
    row.querySelectorAll('[data-w1-test]').forEach(function (btn) {
      var val = Number(btn.getAttribute('data-w1-test'));
      if (w1Test === val) btn.classList.add('active');
      btn.addEventListener('click', function () {
        w1Test = val;
        renderW1();
      });
    });
  }

  function renderW1() {
    var stage = document.getElementById('svgW1');
    var status = document.getElementById('w1Status');
    if (!stage || !status) return;

    document.querySelectorAll('[data-w1-mode]').forEach(function (b) {
      b.classList.toggle('primary', b.getAttribute('data-w1-mode') === w1Mode);
    });
    renderW1GuessButtons();

    var isOwls = (w1Mode === 'owls');
    var count = isOwls ? 2 : 3;
    var leftWeight = 12;
    var rightWeight = w1Test === null ? 12 : w1Test * count;
    var balanced = (rightWeight === leftWeight);
    var tilt = rightWeight > leftWeight ? 9 : (rightWeight < leftWeight ? -9 : 0);

    var leftLabel = isOwls ? '1块压舱石＝12kg' : '2只猫头鹰＝12kg';
    var rightLabel = isOwls
      ? (w1Test === null ? '2只猫头鹰＝12kg' : ('2×' + w1Test + '＝' + rightWeight + 'kg'))
      : (w1Test === null ? '3盏星光灯＝12kg' : ('3×' + w1Test + '＝' + rightWeight + 'kg'));

    var leftIcons = '';
    if (isOwls) {
      leftIcons = '<polygon points="118,52 136,64 132,84 104,84 100,64" fill="#f2b84b" stroke="#9b5f0c" stroke-width="2"/>' +
        '<text x="118" y="74" text-anchor="middle" font-size="11" font-weight="800" fill="#5e3604">12kg</text>';
    } else {
      leftIcons =
        '<circle cx="101" cy="70" r="13" fill="#c9954c" stroke="#6f4812" stroke-width="2"/>' +
        '<text x="101" y="74" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3a2305">鹰</text>' +
        '<circle cx="135" cy="70" r="13" fill="#c9954c" stroke="#6f4812" stroke-width="2"/>' +
        '<text x="135" y="74" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3a2305">鹰</text>';
    }

    var rightIcons = '';
    if (isOwls) {
      rightIcons =
        '<circle cx="345" cy="70" r="13" fill="#c9954c" stroke="#6f4812" stroke-width="2"/>' +
        '<text x="345" y="74" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3a2305">鹰</text>' +
        '<circle cx="379" cy="70" r="13" fill="#c9954c" stroke="#6f4812" stroke-width="2"/>' +
        '<text x="379" y="74" text-anchor="middle" font-size="10.5" font-weight="700" fill="#3a2305">鹰</text>';
    } else {
      for (var i = 0; i < 3; i++) {
        var cx = 334 + i * 28;
        rightIcons +=
          '<circle cx="' + cx + '" cy="70" r="11.5" fill="#ffe17d" stroke="#b3740e" stroke-width="1.8"/>' +
          '<text x="' + cx + '" y="74" text-anchor="middle" font-size="10" font-weight="800" fill="#6b4104">灯</text>';
      }
    }

    var bottomText = isOwls
      ? (w1Test === null ? '天平平衡：2 只猫头鹰合重 12 千克，猜猜 1 只多重？'
          : (balanced ? '✓ 平衡！12 ÷ 2 ＝ 6 千克，每只猫头鹰重 6 千克'
              : '✗ 翘头啦！2 只若各 12 千克，合起来 24 千克＞12 千克'))
      : (w1Test === null ? '等量替换：3 盏星光灯合重也是 12 千克，猜猜 1 盏多重？'
          : (balanced ? '✓ 平衡！12 ÷ 3 ＝ 4 千克，每盏星光灯重 4 千克'
              : '✗ 翘头啦！3 盏若各 8 千克，合起来 24 千克＞12 千克'));

    var svg =
      '<svg viewBox="0 0 480 194" width="100%" role="img" aria-label="飞艇铜盘天平等量替换演示">' +
      '<rect x="8" y="8" width="464" height="178" rx="12" fill="#fffaf0" stroke="#e0cfa9" stroke-width="1.5"/>' +
      '<text x="240" y="28" text-anchor="middle" font-size="13" font-weight="700" fill="#1c3552">' +
      (isOwls ? '称量 ①：1 块压舱石(12kg) ＝ 2 只铜猫头鹰' : '称量 ②：2 只铜猫头鹰(12kg) ＝ 3 盏星光风灯') +
      '</text>' +
      // 底座与立柱
      '<rect x="234" y="54" width="12" height="90" rx="4" fill="#9e7432"/>' +
      '<rect x="190" y="142" width="100" height="12" rx="6" fill="#7d5821"/>' +
      // 倾斜横梁组
      '<g transform="rotate(' + tilt + ' 240 60)">' +
      '<line x1="118" y1="60" x2="362" y2="60" stroke="#7d5821" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="240" cy="60" r="6" fill="#c47d1e"/>' +
      // 左盘
      '<line x1="118" y1="60" x2="96" y2="92" stroke="#9e7432" stroke-width="2"/>' +
      '<line x1="118" y1="60" x2="140" y2="92" stroke="#9e7432" stroke-width="2"/>' +
      '<rect x="74" y="88" width="88" height="10" rx="5" fill="#c48a2c"/>' +
      leftIcons +
      '<text x="118" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="#1c3552">' + leftLabel + '</text>' +
      // 右盘
      '<line x1="362" y1="60" x2="340" y2="92" stroke="#9e7432" stroke-width="2"/>' +
      '<line x1="362" y1="60" x2="384" y2="92" stroke="#9e7432" stroke-width="2"/>' +
      '<rect x="318" y="88" width="88" height="10" rx="5" fill="#c48a2c"/>' +
      rightIcons +
      '<text x="362" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="' + (balanced ? '#1f764d' : '#b83b3b') + '">' + rightLabel + '</text>' +
      '</g>' +
      '<text x="240" y="176" text-anchor="middle" font-size="13" font-weight="700" fill="' + (w1Test === null ? '#586675' : (balanced ? '#1f764d' : '#b83b3b')) + '">' + bottomText + '</text>' +
      '</svg>';

    stage.innerHTML = svg;

    if (w1Test === null) {
      status.className = 'w-status';
      status.textContent = isOwls
        ? '先猜猜 1 只猫头鹰重 12 kg 还是 6 kg，再点按钮放上天平验证！'
        : '2 只猫头鹰总重 12 kg 已经传给 3 盏风灯了，点下方按钮验证 1 盏风灯多重！';
    } else if (balanced) {
      if (isOwls) w1Passed.owls = true;
      else w1Passed.lamps = true;
      status.className = 'w-status ok';
      if (w1Passed.owls && w1Passed.lamps) {
        status.textContent = '两步等量替换全部校准完成！1 只猫头鹰 6 kg，1 盏风灯 4 kg。';
        markSolved(1);
      } else {
        status.textContent = isOwls
          ? '答对啦！1 只猫头鹰 6 kg。快点上方「② 等量替换」继续称星光风灯吧！'
          : '答对啦！1 盏星光灯 4 kg。也可以切回「① 称猫头鹰」验证另一半！';
      }
    } else {
      status.className = 'w-status warn';
      status.textContent = isOwls
        ? '天平猛地往右压沉了！12 kg 是两只合起来的重，每只得再除以 2 哦。'
        : '天平往右压沉了！3 盏灯合重 12 kg，如果每盏 8 kg 就重达 24 kg 啦。';
    }
  }

  document.querySelectorAll('[data-w1-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w1Mode = btn.getAttribute('data-w1-mode');
      w1Test = null;
      renderW1();
    });
  });

  // ========== 互动机关 2：气囊重量标尺（比较关系传递） ==========
  var w2Guess = null;
  var w2Step = 0; // 0..3

  function renderW2() {
    var stage = document.getElementById('svgW2');
    var status = document.getElementById('w2Status');
    var b1 = document.getElementById('w2Step1');
    var b2 = document.getElementById('w2Step2');
    var b3 = document.getElementById('w2Step3');
    if (!stage || !status) return;

    if (b1) b1.disabled = w2Step >= 1;
    if (b2) b2.disabled = w2Step !== 1;
    if (b3) b3.disabled = w2Step !== 2;

    document.querySelectorAll('[data-w2-guess]').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-w2-guess') === w2Guess);
    });

    // 水平标尺：0..10 格，x 从 50 到 430，每格 38px
    function gx(val) { return 50 + val * 38; }

    var ticks = '';
    for (var i = 0; i <= 10; i++) {
      var tx = gx(i);
      ticks += '<line x1="' + tx + '" y1="122" x2="' + tx + '" y2="134" stroke="#586675" stroke-width="2"/>' +
        '<text x="' + tx + '" y="151" text-anchor="middle" font-size="11.5" font-weight="700" fill="#586675">' + (i === 0 ? '基准' : ('+' + i)) + '</text>';
    }

    var markers = '';
    if (w2Step >= 1) {
      markers +=
        '<circle cx="' + gx(0) + '" cy="128" r="7" fill="#1f764d"/>' +
        '<rect x="18" y="80" width="66" height="28" rx="8" fill="#e7f6ee" stroke="#1f764d" stroke-width="2"/>' +
        '<text x="51" y="99" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1f764d">云朵囊</text>';
    }
    if (w2Step >= 2) {
      markers +=
        '<path d="M50 72 Q221 42 392 72" fill="none" stroke="#c47d1e" stroke-width="2.5" stroke-dasharray="6 4"/>' +
        '<text x="221" y="54" text-anchor="middle" font-size="12.5" font-weight="800" fill="#a6540d">重 9 千克（往右 9 格）→</text>' +
        '<circle cx="' + gx(9) + '" cy="128" r="7" fill="#c47d1e"/>' +
        '<rect x="358" y="80" width="68" height="28" rx="8" fill="#fff3dc" stroke="#c47d1e" stroke-width="2"/>' +
        '<text x="392" y="99" text-anchor="middle" font-size="12.5" font-weight="800" fill="#9a5606">风铃囊</text>';
    }
    if (w2Step >= 3) {
      markers +=
        '<path d="M392 162 Q297 186 202 162" fill="none" stroke="#2f6c8f" stroke-width="2.5"/>' +
        '<text x="297" y="182" text-anchor="middle" font-size="12.5" font-weight="800" fill="#2f6c8f">← 轻 5 千克（往左退 5 格）</text>' +
        '<circle cx="' + gx(4) + '" cy="128" r="7" fill="#2f6c8f"/>' +
        '<rect x="168" y="80" width="68" height="28" rx="8" fill="#e7f1f8" stroke="#2f6c8f" stroke-width="2"/>' +
        '<text x="202" y="99" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1d4f6d">月牙囊</text>';
    }

    var caption = w2Step === 0
      ? '标尺空着：按 ①→②→③ 把三只气囊请上来！'
      : (w2Step === 1 ? '云朵囊先站在基准位置（0 格）'
          : (w2Step === 2 ? '风铃囊比云朵囊重 9 kg，站在 +9 格'
              : '排好了：云朵囊(基准) ＜ 月牙囊(+4) ＜ 风铃囊(+9) → 云朵囊最轻！'));

    stage.innerHTML =
      '<svg viewBox="0 0 480 220" width="100%" role="img" aria-label="三只气囊重量标尺对比图">' +
      '<rect x="8" y="8" width="464" height="204" rx="12" fill="#fffaf0" stroke="#e0cfa9" stroke-width="1.5"/>' +
      '<text x="240" y="28" text-anchor="middle" font-size="12.5" font-weight="700" fill="#586675">← 越往左越轻　　　同一根重量标尺　　　越往右越重 →</text>' +
      '<line x1="36" y1="128" x2="444" y2="128" stroke="#1c3552" stroke-width="3" stroke-linecap="round"/>' +
      ticks + markers +
      '<text x="240" y="202" text-anchor="middle" font-size="12.5" font-weight="700" fill="' + (w2Step === 3 ? '#1f764d' : '#1c3552') + '">' + caption + '</text>' +
      '</svg>';

    if (w2Step === 3) {
      status.className = 'w-status ok';
      if (w2Guess === 'cloud') {
        status.textContent = '猜得太准了！月牙囊从 +9 退 5 格落在 +4，还比云朵囊重 4 千克，云朵囊最轻！';
      } else if (w2Guess) {
        status.textContent = '发现反转啦！虽然第二句说“月牙囊轻 5 千克”，但它只比风铃囊轻，落在 +4，最轻的还是云朵囊！';
      } else {
        status.textContent = '挂牌完成！月牙囊落在 9－5＝4 格，所以 云朵囊 ＜ 月牙囊 ＜ 风铃囊，云朵囊最轻！';
      }
      markSolved(2);
    } else if (w2Step === 0 && w2Guess) {
      status.className = 'w-status';
      status.textContent = '记下你的直觉猜想了！现在点「① 先放云朵囊（基准 0）」一步步在标尺上验证吧。';
    }
  }

  document.querySelectorAll('[data-w2-guess]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w2Guess = btn.getAttribute('data-w2-guess');
      renderW2();
    });
  });
  var w2s1 = document.getElementById('w2Step1');
  var w2s2 = document.getElementById('w2Step2');
  var w2s3 = document.getElementById('w2Step3');
  var w2r = document.getElementById('w2Reset');
  if (w2s1) w2s1.addEventListener('click', function () { w2Step = 1; renderW2(); });
  if (w2s2) w2s2.addEventListener('click', function () { w2Step = 2; renderW2(); });
  if (w2s3) w2s3.addEventListener('click', function () { w2Step = 3; renderW2(); });
  if (w2r) w2r.addEventListener('click', function () {
    w2Step = 0;
    var status = document.getElementById('w2Status');
    if (status) { status.className = 'w-status'; status.textContent = '标尺已清空，可以重新按步骤挂牌体验。'; }
    renderW2();
  });

  // ========== 互动机关 3：驾驶台双环倒推锁 ==========
  var w3Ring = 1;
  var w3Step = 0;
  var w3Done = { 1: false, 2: false };

  function renderW3Buttons() {
    var row = document.getElementById('w3StepRow');
    if (!row) return;
    if (w3Ring === 1) {
      row.innerHTML =
        '<button type="button" class="w-btn primary" data-w3-s="1"' + (w3Step >= 1 ? ' disabled' : '') + '>① 把 (□＋3) 打包成铜盖子</button>' +
        '<button type="button" class="w-btn" data-w3-s="2"' + (w3Step !== 1 ? ' disabled' : '') + '>② 倒推盖子＝48÷6＝8</button>' +
        '<button type="button" class="w-btn amber" data-w3-s="3"' + (w3Step !== 2 ? ' disabled' : '') + '>③ 揭盖求 □＝8－3＝5</button>' +
        '<button type="button" class="w-btn" data-w3-s="0">重置外环</button>';
    } else {
      row.innerHTML =
        '<button type="button" class="w-btn primary" data-w3-s="1"' + (w3Step >= 1 ? ' disabled' : '') + '>① 按错算 48＋□÷3＝52 倒推 □</button>' +
        '<button type="button" class="w-btn amber" data-w3-s="2"' + (w3Step !== 1 ? ' disabled' : '') + '>② 放回括号算 (48＋12)÷3</button>' +
        '<button type="button" class="w-btn" data-w3-s="0">重置内环</button>';
    }
    row.querySelectorAll('[data-w3-s]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        w3Step = Number(btn.getAttribute('data-w3-s'));
        renderW3();
      });
    });
  }

  function renderW3() {
    var stage = document.getElementById('svgW3');
    var status = document.getElementById('w3Status');
    if (!stage || !status) return;

    document.querySelectorAll('[data-w3-ring]').forEach(function (b) {
      b.classList.toggle('primary', Number(b.getAttribute('data-w3-ring')) === w3Ring);
    });
    renderW3Buttons();

    var body = '';
    if (w3Ring === 1) {
      var boxFill = w3Step >= 1 ? '#ffe39e' : '#f5f2e9';
      var boxStroke = w3Step >= 1 ? '#c47d1e' : '#9aa6b2';
      var boxTxt = w3Step === 0 ? '(□ ＋ 3)' : (w3Step === 1 ? '铜盖子' : '盖子＝8');
      body =
        '<text x="240" y="34" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1c3552">外环密码：6 × (□ ＋ 3) ＝ 48</text>' +
        '<rect x="76" y="54" width="60" height="44" rx="10" fill="#e7eff8" stroke="#2c4f76" stroke-width="2"/>' +
        '<text x="106" y="83" text-anchor="middle" font-size="20" font-weight="800" fill="#1c3552">6</text>' +
        '<text x="156" y="83" text-anchor="middle" font-size="20" font-weight="800" fill="#1c3552">×</text>' +
        '<rect x="176" y="54" width="128" height="44" rx="10" fill="' + boxFill + '" stroke="' + boxStroke + '" stroke-width="2.5"/>' +
        '<text x="240" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#7a4504">' + boxTxt + '</text>' +
        '<text x="324" y="83" text-anchor="middle" font-size="20" font-weight="800" fill="#1c3552">＝</text>' +
        '<rect x="344" y="54" width="62" height="44" rx="10" fill="#e7eff8" stroke="#2c4f76" stroke-width="2"/>' +
        '<text x="375" y="83" text-anchor="middle" font-size="20" font-weight="800" fill="#1c3552">48</text>' +
        '<text x="240" y="132" text-anchor="middle" font-size="14" font-weight="700" fill="' + (w3Step === 3 ? '#1f764d' : '#586675') + '">' +
        (w3Step === 0 ? '点下方 ①，先把括号看作一个整体'
          : (w3Step === 1 ? '6 × 铜盖子 ＝ 48 → 铜盖子是多少？点 ② 倒推'
            : (w3Step === 2 ? '铜盖子 ＝ 48 ÷ 6 ＝ 8，即 □ ＋ 3 ＝ 8，点 ③ 揭盖'
              : '✓ 外环解锁！□ ＝ 8 － 3 ＝ 5（验：6×(5＋3)＝48）'))) +
        '</text>';
      if (w3Step === 3) {
        w3Done[1] = true;
        status.className = 'w-status ok';
        status.textContent = w3Done[2]
          ? '内外双环全部解锁，螺旋桨转起来啦！'
          : '外环解开啦（□＝5）！快点上方「内环：修补 (48＋□)÷3」挑战第二环！';
        if (w3Done[1] && w3Done[2]) markSolved(3);
      } else {
        status.className = 'w-status';
        status.textContent = '把括号里的式子整体打包，就能用除法一步一步往回推！';
      }
    } else {
      var s1Fill = w3Step >= 1 ? '#fff3dc' : '#f5f2e9';
      var s2Fill = w3Step >= 2 ? '#e7f6ee' : '#f5f2e9';
      body =
        '<text x="240" y="30" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1c3552">内环：原式 (48＋□)÷3 被风吹掉括号，错算成 48＋□÷3＝52</text>' +
        '<rect x="24" y="48" width="206" height="84" rx="10" fill="' + s1Fill + '" stroke="' + (w3Step >= 1 ? '#c47d1e' : '#c9c4b5') + '" stroke-width="2"/>' +
        '<text x="127" y="70" text-anchor="middle" font-size="12.5" font-weight="800" fill="#8f4e0c">第一步：顺着错式求 □</text>' +
        '<text x="127" y="94" text-anchor="middle" font-size="13" font-weight="700" fill="#222d3a">' + (w3Step >= 1 ? '□ ÷ 3 ＝ 52 － 48 ＝ 4' : '48 ＋ (□ ÷ 3) ＝ 52') + '</text>' +
        '<text x="127" y="118" text-anchor="middle" font-size="14" font-weight="800" fill="' + (w3Step >= 1 ? '#b8500a' : '#8a95a3') + '">' + (w3Step >= 1 ? '→ □ ＝ 4 × 3 ＝ 12' : '点 ① 倒推出 □') + '</text>' +
        '<rect x="250" y="48" width="206" height="84" rx="10" fill="' + s2Fill + '" stroke="' + (w3Step >= 2 ? '#1f764d' : '#c9c4b5') + '" stroke-width="2"/>' +
        '<text x="353" y="70" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1f764d">第二步：放回原括号求真解</text>' +
        '<text x="353" y="94" text-anchor="middle" font-size="13" font-weight="700" fill="#222d3a">' + (w3Step >= 2 ? '(48 ＋ 12) ÷ 3 ＝ 60 ÷ 3' : '(48 ＋ □) ÷ 3 ＝ ？') + '</text>' +
        '<text x="353" y="118" text-anchor="middle" font-size="14" font-weight="800" fill="' + (w3Step >= 2 ? '#1f764d' : '#8a95a3') + '">' + (w3Step >= 2 ? '✓ 真密码 ＝ 20（不是 12！）' : '点 ② 算真正密码') + '</text>' +
        '<text x="240" y="158" text-anchor="middle" font-size="13" font-weight="700" fill="' + (w3Step === 2 ? '#1f764d' : '#586675') + '">' +
        (w3Step === 0 ? '先按 ① 从错算倒推出空框 □'
          : (w3Step === 1 ? '千万别停在 12！点 ② 把 12 放回带括号的原式！'
            : '✓ 内环解锁！验算：48＋12÷3＝52，(48＋12)÷3＝20')) +
        '</text>';
      if (w3Step === 2) {
        w3Done[2] = true;
        status.className = 'w-status ok';
        status.textContent = w3Done[1]
          ? '双环密码全部破解！外环 □＝5，内环真密码＝20，推进杆解锁！'
          : '内环解开啦（真密码 20）！别忘了也试试上方「外环：6×(□＋3)＝48」哦。';
        if (w3Done[1] && w3Done[2]) markSolved(3);
      } else {
        status.className = 'w-status';
        status.textContent = w3Step === 1
          ? '已经揪出 □ ＝ 12，但题目问的是正确结果！快点 ② 把 12 放回带括号的原式。'
          : '被刮掉括号后先算了除法，点 ① 顺着错式往回推！';
      }
    }

    stage.innerHTML =
      '<svg viewBox="0 0 480 176" width="100%" role="img" aria-label="双环密码锁括号逆推演示">' +
      '<rect x="8" y="8" width="464" height="160" rx="12" fill="#fffaf0" stroke="#e0cfa9" stroke-width="1.5"/>' +
      body + '</svg>';
  }

  document.querySelectorAll('[data-w3-ring]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      w3Ring = Number(btn.getAttribute('data-w3-ring'));
      w3Step = 0;
      renderW3();
    });
  });

  // ========== 互动机关 4：双舱星砂线段图（差倍问题） ==========
  var w4Step = 1;

  function renderW4() {
    var stage = document.getElementById('svgW4');
    var status = document.getElementById('w4Status');
    var b1 = document.getElementById('w4Step1');
    var b2 = document.getElementById('w4Step2');
    var b3 = document.getElementById('w4Step3');
    var b4 = document.getElementById('w4Step4');
    if (!stage || !status) return;

    if (b1) b1.disabled = w4Step >= 1;
    if (b2) b2.disabled = w4Step !== 1;
    if (b3) b3.disabled = w4Step !== 2;
    if (b4) b4.disabled = w4Step !== 3;

    // 比例：总宽 310px 代表 31 颗（每颗 10px），起点 x = 84
    var x0 = 84;
    var leftRemW = 60;   // 6 颗
    var rightRemW = 240; // 24 颗
    var totalW = 310;    // 31 颗

    var bars =
      '<text x="48" y="72" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1c3552">左箱</text>' +
      '<text x="48" y="128" text-anchor="middle" font-size="13.5" font-weight="800" fill="#1c3552">右箱</text>';

    if (w4Step === 1) {
      bars +=
        '<rect x="' + x0 + '" y="52" width="' + totalW + '" height="30" rx="6" fill="#7ec3e8" stroke="#2b6fa8" stroke-width="2"/>' +
        '<text x="' + (x0 + totalW / 2) + '" y="72" text-anchor="middle" font-size="13" font-weight="700" fill="#123957">出发前：同样多（未知 ？颗）</text>' +
        '<rect x="' + x0 + '" y="108" width="' + totalW + '" height="30" rx="6" fill="#7ec3e8" stroke="#2b6fa8" stroke-width="2"/>' +
        '<text x="' + (x0 + totalW / 2) + '" y="128" text-anchor="middle" font-size="13" font-weight="700" fill="#123957">出发前：同样多（未知 ？颗）</text>';
    } else {
      // 左箱：剩下 60px + 送走 250px
      bars +=
        '<rect x="' + x0 + '" y="52" width="' + leftRemW + '" height="30" rx="5" fill="#5db4e3" stroke="#1d5685" stroke-width="2"/>' +
        '<text x="' + (x0 + leftRemW / 2) + '" y="72" text-anchor="middle" font-size="12" font-weight="800" fill="#103452">' + (w4Step >= 4 ? '6颗' : '1份') + '</text>' +
        '<rect x="' + (x0 + leftRemW) + '" y="52" width="250" height="30" rx="5" fill="#f5efe2" stroke="#b89b74" stroke-width="1.5" stroke-dasharray="6 4"/>' +
        '<text x="' + (x0 + leftRemW + 125) + '" y="72" text-anchor="middle" font-size="12.5" font-weight="700" fill="#8f5d20">送走 25 颗</text>';

      // 右箱：剩下 240px + 送走 70px
      bars +=
        '<rect x="' + x0 + '" y="108" width="' + rightRemW + '" height="30" rx="5" fill="#5db4e3" stroke="#1d5685" stroke-width="2"/>' +
        '<rect x="' + (x0 + rightRemW) + '" y="108" width="70" height="30" rx="5" fill="#f5efe2" stroke="#b89b74" stroke-width="1.5" stroke-dasharray="6 4"/>' +
        '<text x="' + (x0 + rightRemW + 35) + '" y="128" text-anchor="middle" font-size="12" font-weight="700" fill="#8f5d20">送 7 颗</text>';

      if (w4Step === 2) {
        bars +=
          '<rect x="' + (x0 + leftRemW) + '" y="108" width="180" height="30" rx="4" fill="#ffe39e" stroke="#c47d1e" stroke-width="2"/>' +
          '<text x="' + (x0 + leftRemW + 90) + '" y="128" text-anchor="middle" font-size="12.5" font-weight="800" fill="#7a4504">多剩下 25－7＝18 颗</text>';
      } else {
        // 标出 4 份分割线
        for (var k = 0; k < 4; k++) {
          var sx = x0 + k * 60;
          var hi = k > 0;
          bars += '<rect x="' + sx + '" y="108" width="60" height="30" rx="4" fill="' + (hi ? '#ffe39e' : '#5db4e3') + '" stroke="' + (hi ? '#c47d1e' : '#1d5685') + '" stroke-width="2"/>' +
            '<text x="' + (sx + 30) + '" y="128" text-anchor="middle" font-size="12" font-weight="800" fill="' + (hi ? '#7a4504' : '#103452') + '">' + (w4Step >= 4 ? '6颗' : '1份') + '</text>';
        }
        bars +=
          '<path d="M146 144 L146 153 L322 153 L322 144" fill="none" stroke="#c47d1e" stroke-width="2.2"/>' +
          '<text x="234" y="169" text-anchor="middle" font-size="12.5" font-weight="800" fill="#a6540d">' +
          (w4Step === 3 ? '多出 4－1＝3 份 ＝ 18 颗 → 1 份 ＝ 18 ÷ 3 ＝ 6 颗' : '原来每箱 ＝ 6 ＋ 25 ＝ 31 颗（验：31－7＝24＝6×4 ✓）') +
          '</text>';
      }
    }

    var topTitle = w4Step === 1 ? '第一步：出发前两只星砂箱装得一样多'
      : (w4Step === 2 ? '第二步：左多送 18 颗 → 右就比左多剩 18 颗'
        : (w4Step === 3 ? '第三步：右是左的 4 倍 → 多出 3 份正好是 18 颗'
          : '第四步：1 份 6 颗 ＋ 送走 25 颗 ＝ 原来各 31 颗！'));

    stage.innerHTML =
      '<svg viewBox="0 0 480 190" width="100%" role="img" aria-label="双舱星砂差倍线段图">' +
      '<rect x="8" y="8" width="464" height="174" rx="12" fill="#fffaf0" stroke="#e0cfa9" stroke-width="1.5"/>' +
      '<text x="240" y="32" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1c3552">' + topTitle + '</text>' +
      bars +
      (w4Step <= 2 ? '<text x="240" y="168" text-anchor="middle" font-size="12.5" font-weight="700" fill="#586675">' +
        (w4Step === 1 ? '点「② 各自送走」看看两箱剩下的差了多少颗' : '点「③ 看倍数」把右箱多剩的 18 颗和份数对上号！') + '</text>' : '') +
      '</svg>';

    if (w4Step === 4) {
      status.className = 'w-status ok';
      status.textContent = '太棒了！原来两箱各有 31 颗星砂球（左剩 6 颗、右剩 24 颗，正好 4 倍），飞艇准备启航！';
      markSolved(4);
    } else if (w4Step === 2) {
      status.className = 'w-status';
      status.textContent = '原来一样多，左箱多送走 18 颗，右箱就比左箱多剩 18 颗。再点 ③ 对齐份数！';
    } else if (w4Step === 3) {
      status.className = 'w-status';
      status.textContent = '3 份 ＝ 18 颗，所以 1 份 ＝ 6 颗（就是左箱剩下的）。点 ④ 加回送走的 25 颗！';
    }
  }

  var w4s1 = document.getElementById('w4Step1');
  var w4s2 = document.getElementById('w4Step2');
  var w4s3 = document.getElementById('w4Step3');
  var w4s4 = document.getElementById('w4Step4');
  var w4r = document.getElementById('w4Reset');
  if (w4s1) w4s1.addEventListener('click', function () { w4Step = 1; renderW4(); });
  if (w4s2) w4s2.addEventListener('click', function () { w4Step = 2; renderW4(); });
  if (w4s3) w4s3.addEventListener('click', function () { w4Step = 3; renderW4(); });
  if (w4s4) w4s4.addEventListener('click', function () { w4Step = 4; renderW4(); });
  if (w4r) w4r.addEventListener('click', function () {
    w4Step = 1;
    var status = document.getElementById('w4Status');
    if (status) { status.className = 'w-status'; status.textContent = '已回到出发前状态，可以重新一步步展开线段图。'; }
    renderW4();
  });

  // 初始渲染
  renderW1();
  renderW2();
  renderW3();
  renderW4();
})();
