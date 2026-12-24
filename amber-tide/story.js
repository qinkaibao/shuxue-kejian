(function () {
  'use strict';

  var PAGE_ID = 'amber-tide';
  var solved = { w1: false, w2: false, w3: false, w4: false };
  var chapters = ['ch1', 'ch2', 'ch3', 'ch4'];

  function updateCounter() {
    var n = Object.keys(solved).filter(function (k) { return solved[k]; }).length;
    var el = document.getElementById('solvedCounter');
    if (el) el.textContent = '已完成点灯校准：' + n + ' / 4';
  }

  function markSolved(key) {
    if (!solved[key]) {
      solved[key] = true;
      updateCounter();
    }
  }

  if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
    window.SiteNav.mount({
      title: '琥珀灯塔的潮汐尺',
      pageId: PAGE_ID,
      report: false,
      reading: true,
      dir: '../index.html',
      chapters: [
        { id: 'ch1', title: '第 1 章 潮汐木尺上的涂色段' },
        { id: 'ch2', title: '第 2 章 十格信号灯的倒扣闸' },
        { id: 'ch3', title: '第 3 章 退潮账本里的借位点' },
        { id: 'ch4', title: '第 4 章 口诀齿轮与双步校验' }
      ],
      practice: '../amber-tide-lianxi/'
    });
  }

  var fontBtn = document.getElementById('fontToggle');
  if (fontBtn) {
    fontBtn.addEventListener('click', function () {
      var on = document.body.classList.toggle('large-font');
      fontBtn.textContent = on ? '恢复字号' : '大字阅读';
    });
  }

  var dots = document.querySelectorAll('.chap-dot');
  dots.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-jump');
      var target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      dots.forEach(function (d) { d.classList.remove('current'); });
      btn.classList.add('current');
    });
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var cid = entry.target.id;
          dots.forEach(function (d) {
            d.classList.toggle('current', d.getAttribute('data-jump') === cid);
          });
        }
      });
    }, { rootMargin: '-25% 0px -60% 0px' });
    chapters.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightboxImg');
  if (lb && lbImg) {
    document.querySelectorAll('img[data-zoom="1"]').forEach(function (img) {
      img.addEventListener('click', function () {
        lbImg.src = img.src;
        lbImg.alt = img.alt;
        lb.classList.add('open');
        lb.setAttribute('aria-hidden', 'false');
      });
    });
    lb.addEventListener('click', function () {
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
    });
  }

  // Widget 1: 24cm 8-segment tide ruler + 12 amber beads
  function renderW1(mode) {
    var stage = document.getElementById('svgW1');
    var msg = document.getElementById('w1Msg');
    if (!stage || !msg) return;
    if (mode === 'beads') {
      var html = '<svg viewBox="0 0 480 150" width="100%" role="img" aria-label="12颗琥珀珠平均分4份取3份">'
        + '<rect x="8" y="8" width="464" height="134" rx="12" fill="#fffaf2" stroke="#e4cfa8"/>';
      for (var g = 0; g < 4; g++) {
        var gx = 24 + g * 112;
        var active = g < 3;
        html += '<rect x="' + gx + '" y="24" width="96" height="72" rx="8" fill="' + (active ? '#e3f1fa' : '#f7efe3') + '" stroke="' + (active ? '#2b6fa8' : '#b89b74') + '" stroke-width="2"/>';
        for (var k = 0; k < 3; k++) {
          html += '<circle cx="' + (gx + 22 + k * 26) + '" cy="60" r="10" fill="#e89a2c" stroke="#9e590c" stroke-width="1.5"/>';
        }
        html += '<text x="' + (gx + 48) + '" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="' + (active ? '#1d5685' : '#7b6852') + '">第' + (g + 1) + '份：3颗</text>';
      }
      html += '<text x="240" y="134" text-anchor="middle" font-size="13" font-weight="700" fill="#1d5685">12 ÷ 4 ＝ 3（颗/份）→ 取 3/4 共 3 × 3 ＝ 9 颗</text></svg>';
      stage.innerHTML = html;
      msg.textContent = '验证成功：12 颗平均分 4 份每份 3 颗，3/4 要乘分子 3，一共 9 颗！';
      markSolved('w1');
      return;
    }

    var isPainted = (mode !== 'blank');
    var svg = '<svg viewBox="0 0 480 150" width="100%" role="img" aria-label="24厘米8格潮汐木尺">'
      + '<rect x="8" y="8" width="464" height="134" rx="12" fill="#fffaf2" stroke="#e4cfa8"/>'
      + '<text x="240" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="#5a4332">全长 24 厘米，平均分成 8 格 → 每 1 格 ＝ 24 ÷ 8 ＝ 3 厘米</text>';
    for (var i = 0; i < 8; i++) {
      var x = 24 + i * 54;
      var blue = i < 5;
      var hi = isPainted ? blue : !blue;
      svg += '<rect x="' + x + '" y="44" width="52" height="44" rx="4" fill="' + (blue ? '#7ec3e8' : '#f3dfc1') + '" stroke="' + (hi ? '#c85a17' : '#8c6d46') + '" stroke-width="' + (hi ? '3' : '1.5') + '"/>';
      svg += '<text x="' + (x + 26) + '" y="71" text-anchor="middle" font-size="12.5" font-weight="700" fill="#2d3b45">3cm</text>';
    }
    if (isPainted) {
      svg += '<path d="M26 98 L26 108 L292 108 L292 98" fill="none" stroke="#1d5685" stroke-width="2.5"/>';
      svg += '<text x="159" y="128" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1d5685">涂色部分 5/8 ＝ 5 × 3 ＝ 15 厘米</text>';
      msg.textContent = '看准“涂色部分”：占 5/8，共 5 格，3 × 5 ＝ 15 厘米！';
      markSolved('w1');
    } else {
      svg += '<path d="M296 98 L296 108 L454 108 L454 98" fill="none" stroke="#b85d19" stroke-width="2.5"/>';
      svg += '<text x="375" y="128" text-anchor="middle" font-size="13.5" font-weight="700" fill="#b85d19">未涂色 3/8 ＝ 3 × 3 ＝ 9 厘米</text>';
      msg.textContent = '9 厘米是右边“未涂色部分”（3/8）的长度，可别填到“涂色部分”的空里哦！';
    }
    svg += '</svg>';
    stage.innerHTML = svg;
  }

  // Widget 2: 10-pane signal lamp for 1 - ( ) < 4/10
  function renderW2(offCount) {
    var stage = document.getElementById('svgW2');
    var msg = document.getElementById('w2Msg');
    if (!stage || !msg) return;
    var lit = 10 - offCount;
    var ok = lit < 4;
    var svg = '<svg viewBox="0 0 480 148" width="100%" role="img" aria-label="十格信号灯开关模拟器">'
      + '<rect x="8" y="8" width="464" height="132" rx="12" fill="#1e2d3d" stroke="#c89a4b" stroke-width="2"/>';
    for (var i = 0; i < 10; i++) {
      var x = 22 + i * 44;
      var isOn = i < lit;
      svg += '<rect x="' + x + '" y="26" width="38" height="48" rx="6" fill="' + (isOn ? '#ffca57' : '#354b60') + '" stroke="' + (isOn ? '#fff2b2' : '#5d7a94') + '" stroke-width="2"/>';
      svg += '<text x="' + (x + 19) + '" y="55" text-anchor="middle" font-size="12" font-weight="700" fill="' + (isOn ? '#6e3d06' : '#9bb4ca') + '">' + (isOn ? '亮' : '关') + '</text>';
    }
    svg += '<text x="240" y="102" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">1 － ' + offCount + '/10 ＝ ' + lit + '/10 ' + (lit < 4 ? '＜' : (lit === 4 ? '＝' : '＞')) + ' 4/10</text>';
    svg += '<text x="240" y="126" text-anchor="middle" font-size="13" font-weight="700" fill="' + (ok ? '#7be098' : '#ff9a8b') + '">' + (ok ? '✓ 达标！亮着的灯少于 4/10' : '✗ 不成立！剩下的灯没有小于 4/10') + '</text></svg>';
    stage.innerHTML = svg;
    if (ok) {
      msg.textContent = '太棒了！关掉 ' + offCount + '/10 后只剩 ' + lit + '/10，满足 ' + lit + '/10 ＜ 4/10！';
      markSolved('w2');
    } else if (lit === 4) {
      msg.textContent = '关掉 6/10 还剩 4/10，正好等于 4/10，要“小于”还得再多关至少 1 格！';
    } else {
      msg.textContent = '关掉 3/10 后还亮着 7/10，7/10 ＞ 4/10 超标啦！减掉越多，剩下的才越少。';
    }
  }

  // Widget 3: Borrowing red dot in tens place & 70 x 20
  function renderW3(mode) {
    var stage = document.getElementById('svgW3');
    var msg = document.getElementById('w3Msg');
    if (!stage || !msg) return;
    if (mode === '70x20') {
      stage.innerHTML = '<svg viewBox="0 0 480 144" width="100%" role="img" aria-label="70乘20末尾补两个0">'
        + '<rect x="8" y="8" width="464" height="128" rx="12" fill="#fffaf2" stroke="#e4cfa8"/>'
        + '<text x="240" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#5a4332">7<tspan fill="#d94f30">0</tspan> × 2<tspan fill="#d94f30">0</tspan> ＝ 14<tspan fill="#d94f30">00</tspan></text>'
        + '<text x="240" y="84" text-anchor="middle" font-size="13.5" font-weight="700" fill="#1d5685">第一步：先算 7 × 2 ＝ 14</text>'
        + '<text x="240" y="112" text-anchor="middle" font-size="13.5" font-weight="700" fill="#c85a17">第二步：两个乘数末尾共有 2 个 0，添上两个 0 → 1400</text></svg>';
      msg.textContent = '核对完成：70 × 20 末尾一共 2 个 0，等于 1400，不是 140！';
      markSolved('w3');
      return;
    }
    var is61 = (mode === '61-48');
    var topT = is61 ? 6 : 7;
    var topO = is61 ? 1 : 0;
    var botT = is61 ? 4 : 1;
    var botO = is61 ? 8 : 9;
    var remT = topT - 1;
    var ansT = remT - botT;
    var ansO = (topO + 10) - botO;
    var wrongT = topT - botT;
    stage.innerHTML = '<svg viewBox="0 0 480 156" width="100%" role="img" aria-label="退位减法十位点红点演示">'
      + '<rect x="8" y="8" width="464" height="140" rx="12" fill="#fffaf2" stroke="#e4cfa8"/>'
      + '<circle cx="116" cy="34" r="5" fill="#d94f30"/>'
      + '<text x="116" y="64" text-anchor="middle" font-size="26" font-weight="800" fill="#5a4332">' + topT + '</text>'
      + '<text x="156" y="64" text-anchor="middle" font-size="26" font-weight="800" fill="#5a4332">' + topO + '</text>'
      + '<text x="80" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#5a4332">－</text>'
      + '<text x="116" y="96" text-anchor="middle" font-size="26" font-weight="800" fill="#5a4332">' + botT + '</text>'
      + '<text x="156" y="96" text-anchor="middle" font-size="26" font-weight="800" fill="#5a4332">' + botO + '</text>'
      + '<line x1="68" y1="106" x2="180" y2="106" stroke="#5a4332" stroke-width="2.5"/>'
      + '<text x="116" y="136" text-anchor="middle" font-size="26" font-weight="800" fill="#2d7a4d">' + ansT + '</text>'
      + '<text x="156" y="136" text-anchor="middle" font-size="26" font-weight="800" fill="#2d7a4d">' + ansO + '</text>'
      + '<text x="330" y="54" text-anchor="middle" font-size="13.5" font-weight="700" fill="#c85a17">个位借 1：' + (topO + 10) + ' － ' + botO + ' ＝ ' + ansO + '</text>'
      + '<text x="330" y="84" text-anchor="middle" font-size="13.5" font-weight="700" fill="#d94f30">十位点红点先减 1：' + topT + ' － 1 ＝ ' + remT + '</text>'
      + '<text x="330" y="114" text-anchor="middle" font-size="13.5" font-weight="700" fill="#2d7a4d">十位再减：' + remT + ' － ' + botT + ' ＝ ' + ansT + '（不是 ' + wrongT + ansO + '！）</text></svg>';
    msg.textContent = '看清退位红点：十位 ' + topT + ' 借走 1 剩 ' + remT + '，' + remT + ' － ' + botT + ' ＝ ' + ansT + '，正确结果是 ' + ansT + ansO + '！';
    markSolved('w3');
  }

  // Widget 4: Multiplication reverse check for 12÷6 and 25÷5
  function renderW4(mode) {
    var stage = document.getElementById('svgW4');
    var msg = document.getElementById('w4Msg');
    if (!stage || !msg) return;
    var data = {
      'div12-wrong': { expr: '12 ÷ 6 ＝ 3 ？', check: '乘法回头验：3 × 6 ＝ 18 ≠ 12', ok: false, tip: '三六十八超了！齿轮卡住了，换个更小的商试试。' },
      'div12-ok':    { expr: '12 ÷ 6 × 3 ＝ 2 × 3 ＝ 6', check: '乘法回头验：2 × 6 ＝ 12 ✓（二六十二）', ok: true, tip: '第一道密码解开！12 ÷ 6 ＝ 2，再算 2 × 3 ＝ 6。' },
      'div25-wrong': { expr: '25 ÷ 5 ＝ 4 ？', check: '乘法回头验：4 × 5 ＝ 20 ≠ 25', ok: false, tip: '四五二十不够 25！齿轮没合上，再换一个商试试。' },
      'div25-ok':    { expr: '25 ÷ 5 ＝ 5（厘米）', check: '乘法回头验：5 × 5 ＝ 25 ✓（五五二十五）', ok: true, tip: '两道口诀全部验对，琥珀灯塔主灯顺利点亮啦！' }
    }[mode] || { expr: '点击下方按钮开始乘法回头验', check: '用 商 × 除数 ＝ 被除数 检验每一道除法', ok: true, tip: '' };

    stage.innerHTML = '<svg viewBox="0 0 480 140" width="100%" role="img" aria-label="除法口诀乘法回头验">'
      + '<rect x="8" y="8" width="464" height="124" rx="12" fill="' + (data.ok ? '#eef8f1' : '#fff2ef') + '" stroke="' + (data.ok ? '#2d7a4d' : '#d94f30') + '" stroke-width="2"/>'
      + '<text x="240" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#2c3e50">' + data.expr + '</text>'
      + '<text x="240" y="96" text-anchor="middle" font-size="15" font-weight="700" fill="' + (data.ok ? '#216e43' : '#c0392b') + '">' + data.check + '</text></svg>';
    if (data.tip) msg.textContent = data.tip;
    if (mode === 'div12-ok' || mode === 'div25-ok') markSolved('w4');
  }

  document.querySelectorAll('[data-w1]').forEach(function (b) {
    b.addEventListener('click', function () { renderW1(b.getAttribute('data-w1')); });
  });
  document.querySelectorAll('[data-w2]').forEach(function (b) {
    b.addEventListener('click', function () { renderW2(Number(b.getAttribute('data-w2'))); });
  });
  document.querySelectorAll('[data-w3]').forEach(function (b) {
    b.addEventListener('click', function () { renderW3(b.getAttribute('data-w3')); });
  });
  document.querySelectorAll('[data-w4]').forEach(function (b) {
    b.addEventListener('click', function () { renderW4(b.getAttribute('data-w4')); });
  });

  renderW1('painted');
  renderW2(3);
  renderW3('61-48');
  renderW4('div12-wrong');
  solved = { w1: false, w2: false, w3: false, w4: false };
  updateCounter();
})();
