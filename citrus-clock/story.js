(function () {
  'use strict';

  var solved = { 1: false, 2: false, 3: false, 4: false };

  function markSolved(n) {
    if (solved[n]) return;
    solved[n] = true;
    var badge = document.querySelector('.clue-badge[data-clue="' + n + '"]');
    if (badge) badge.classList.add('done');
    var count = Object.keys(solved).filter(function (k) { return solved[k]; }).length;
    var el = document.getElementById('solvedCounter');
    if (el) el.textContent = '已完成开店准备：' + count + ' / 4';
    if (window.SiteNav && typeof window.SiteNav.setProgress === 'function') {
      window.SiteNav.setProgress(count, 4);
    }
  }

  function initChrome() {
    var fontBtn = document.getElementById('fontToggle');
    if (fontBtn) {
      fontBtn.addEventListener('click', function () {
        var on = document.body.classList.toggle('large-text');
        fontBtn.textContent = on ? '恢复标准字' : '大字阅读';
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

    var lb = document.getElementById('lightbox');
    var lbImg = document.getElementById('lightboxImg');
    document.querySelectorAll('img[data-zoom="1"]').forEach(function (img) {
      img.addEventListener('click', function () {
        if (!lb || !lbImg) return;
        lbImg.src = img.src;
        lbImg.alt = img.alt;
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

    if (window.SiteNav && typeof window.SiteNav.mount === 'function') {
      window.SiteNav.mount({
        id: 'citrus-clock',
        title: '蜜橘烘焙坊的九点半钟',
        kind: 'story',
        practiceUrl: '../citrus-clock-lianxi/'
      });
    }
  }

  /* ===== Widget 1: 份数与个数双面盘 ===== */
  function initWidget1() {
    var stage = document.getElementById('w1Stage');
    var btns = document.getElementById('w1Btns');
    var msg = document.getElementById('w1Msg');
    if (!stage || !btns || !msg) return;

    var seen = {};
    var modes = [
      { key: 'pie1', label: '12 块派分 4 份 · 取 1 份' },
      { key: 'pie3', label: '12 块派分 4 份 · 取 3 份' },
      { key: 's10', label: '20 根棒分 10 份 · 每份' },
      { key: 's5', label: '20 根棒分 5 份 · 每份' }
    ];

    function render(key) {
      var svg = '';
      if (key === 'pie1' || key === 'pie3') {
        var take = key === 'pie1' ? 1 : 3;
        var cols = '';
        for (var c = 0; c < 4; c++) {
          var x = 44 + c * 98;
          var hi = c < take;
          cols += '<rect x="' + x + '" y="32" width="84" height="106" rx="10" fill="' + (hi ? '#fff0db' : '#f8f5ef') + '" stroke="' + (hi ? '#d96b1f' : '#cbbca6') + '" stroke-width="' + (hi ? '2.2' : '1.4') + '"/>';
          for (var r = 0; r < 3; r++) {
            var cy = 54 + r * 30;
            cols += '<circle cx="' + (x + 42) + '" cy="' + cy + '" r="11" fill="' + (hi ? '#f59e3d' : '#e6d8c3') + '" stroke="#b45309" stroke-width="1.2"/>';
          }
          cols += '<text x="' + (x + 42) + '" y="154" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + (hi ? '#b45309' : '#7b6f60') + '">第 ' + (c + 1) + ' 份</text>';
        }
        svg = '<svg viewBox="0 0 460 194" width="100%" role="img" aria-label="12块蜜橘派平均分成4份">' +
          '<rect x="8" y="8" width="444" height="178" rx="14" fill="#fffaf3" stroke="#e4cfa8"/>' +
          cols +
          '<rect x="28" y="162" width="404" height="20" rx="6" fill="#fef3e2"/>' +
          '<text x="230" y="176" text-anchor="middle" font-size="12" font-weight="700" fill="#9a4208">占整盒：' + take + '/4（只看份数） ｜ 具体块数：' + (take * 3) + ' 块（' + take + ' × 3）</text>' +
          '</svg>';
        msg.textContent = key === 'pie1'
          ? '平均分成 4 份，每份 3 块：1 份是整盒的 1/4（不是 3/4），有 3 块。'
          : '3 份就是 3 个 1/4，也就是整盒的 3/4，一共有 3 × 3 ＝ 9 块。';
      } else {
        var groups = key === 's10' ? 10 : 5;
        var per = 20 / groups;
        var gx = '';
        var w = Math.floor(392 / groups) - 4;
        for (var g = 0; g < groups; g++) {
          var x0 = 34 + g * (w + 4);
          var sel = g === 0;
          gx += '<rect x="' + x0 + '" y="46" width="' + w + '" height="82" rx="7" fill="' + (sel ? '#e6f5ec' : '#f8f5ef') + '" stroke="' + (sel ? '#2d7a4d' : '#cbbca6') + '" stroke-width="' + (sel ? '2.2' : '1.2') + '"/>';
          for (var s = 0; s < per; s++) {
            var sx = x0 + ((w - per * 7) / 2) + s * 7 + 3;
            gx += '<line x1="' + sx + '" y1="60" x2="' + sx + '" y2="114" stroke="' + (sel ? '#c96a1b' : '#b89f80') + '" stroke-width="4" stroke-linecap="round"/>';
          }
        }
        svg = '<svg viewBox="0 0 460 194" width="100%" role="img" aria-label="20根肉桂棒按份分组">' +
          '<rect x="8" y="8" width="444" height="178" rx="14" fill="#fffaf3" stroke="#e4cfa8"/>' +
          '<text x="230" y="32" text-anchor="middle" font-size="13" font-weight="700" fill="#215e3a">20 根肉桂棒平均分成 ' + groups + ' 份（每份 ' + per + ' 根）</text>' +
          gx +
          '<rect x="28" y="148" width="404" height="28" rx="7" fill="#e6f5ec"/>' +
          '<text x="230" y="166" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1e5c38">按总份数写分母：每份是整包的 1/' + groups + '（即 1/' + groups + ' 包）</text>' +
          '</svg>';
        msg.textContent = '分成 ' + groups + ' 份，每份虽然有 ' + per + ' 根，但按总份数直接写成 1/' + groups + ' 包最规范！';
      }
      stage.innerHTML = svg;
      seen[key] = true;
      btns.querySelectorAll('button').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-k') === key);
      });
      if (Object.keys(seen).length >= 2) markSolved(1);
    }

    modes.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'w-btn';
      b.setAttribute('data-k', m.key);
      b.textContent = m.label;
      b.addEventListener('click', function () { render(m.key); });
      btns.appendChild(b);
    });
    render('pie1');
  }

  /* ===== Widget 2: 三盘曲奇糖霜台 ===== */
  function initWidget2() {
    var stage = document.getElementById('w2Stage');
    var btns = document.getElementById('w2Btns');
    var msg = document.getElementById('w2Msg');
    if (!stage || !btns || !msg) return;

    var seen = {};
    var trays = [
      { total: 4, rows: 1, label: '第 1 盘：4 块涂 3/4' },
      { total: 8, rows: 2, label: '第 2 盘：8 块涂 3/4' },
      { total: 12, rows: 3, label: '第 3 盘：12 块涂 3/4' }
    ];

    function render(idx) {
      var t = trays[idx];
      var shaded = t.total * 3 / 4;
      var hearts = '';
      var startY = t.rows === 1 ? 82 : (t.rows === 2 ? 62 : 46);
      var gapY = 34;
      for (var c = 0; c < 4; c++) {
        var cx = 105 + c * 84;
        var hi = c < 3;
        hearts += '<rect x="' + (cx - 32) + '" y="30" width="64" height="114" rx="10" fill="' + (hi ? '#fff1df' : '#f7f4ee') + '" stroke="' + (hi ? '#e07224' : '#d0c4b2') + '" stroke-dasharray="4 3"/>';
        for (var r = 0; r < t.rows; r++) {
          var cy = startY + r * gapY;
          hearts += '<circle cx="' + cx + '" cy="' + cy + '" r="12" fill="' + (hi ? '#f58220' : '#f3e5cf') + '" stroke="#9a4208" stroke-width="1.3"/>';
          hearts += '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="11" fill="' + (hi ? '#ffffff' : '#9a6b3e') + '">♥</text>';
        }
      }
      stage.innerHTML =
        '<svg viewBox="0 0 460 190" width="100%" role="img" aria-label="三盘曲奇分别涂色3/4">' +
        '<rect x="8" y="8" width="444" height="174" rx="14" fill="#fffaf3" stroke="#e4cfa8"/>' +
        hearts +
        '<rect x="28" y="152" width="404" height="24" rx="6" fill="#fef3e2"/>' +
        '<text x="230" y="168" text-anchor="middle" font-size="12.5" font-weight="700" fill="#9a4208">总数 ' + t.total + ' 块，平均分 4 列，涂 3 列 ＝ 3/4 ＝ 涂了 ' + shaded + ' 块</text>' +
        '</svg>';
      msg.textContent = '这盘总数是 ' + t.total + ' 块，涂 3/4 要涂 ' + shaded + ' 块。三盘涂色块数不同（3、6、9），是因为每盘总数不同！';
      seen[idx] = true;
      btns.querySelectorAll('button').forEach(function (b, i) {
        b.classList.toggle('active', i === idx);
      });
      if (Object.keys(seen).length === 3) markSolved(2);
    }

    trays.forEach(function (t, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'w-btn';
      b.textContent = t.label;
      b.addEventListener('click', function () { render(i); });
      btns.appendChild(b);
    });
    render(0);
  }

  /* ===== Widget 3: 烤盘对角虚线显形镜 ===== */
  function initWidget3() {
    var stage = document.getElementById('w3Stage');
    var btns = document.getElementById('w3Btns');
    var msg = document.getElementById('w3Msg');
    if (!stage || !btns || !msg) return;

    var seen = {};
    var steps = [
      { key: 'raw', label: '① 原图（易误看 2/4）' },
      { key: 'split', label: '② 补齐 4 格对角线' },
      { key: 'count', label: '③ 数清 3/8 与 5/8' }
    ];

    function render(key) {
      var diag = key !== 'raw';
      var nums = key === 'count';
      var svg = '<svg viewBox="0 0 460 206" width="100%" role="img" aria-label="正方形蛋糕补齐8等分对角线">' +
        '<rect x="8" y="8" width="444" height="190" rx="14" fill="#fffaf3" stroke="#e4cfa8"/>' +
        '<g transform="translate(145,22)">' +
        '<rect x="0" y="0" width="150" height="150" rx="4" fill="#f7e4c1" stroke="#8b5a2b" stroke-width="2.2"/>' +
        /* Bottom-left full quarter = 2 glazed triangles */
        '<rect x="0" y="75" width="75" height="75" fill="#f59e3d"/>' +
        /* Top-left lower-left half = 1 glazed triangle */
        '<polygon points="0,0 0,75 75,75" fill="#f59e3d"/>' +
        /* Quarter cross lines */
        '<line x1="75" y1="0" x2="75" y2="150" stroke="#8b5a2b" stroke-width="2"/>' +
        '<line x1="0" y1="75" x2="150" y2="75" stroke="#8b5a2b" stroke-width="2"/>' +
        /* Top-left diagonal always visible */
        '<line x1="0" y1="0" x2="75" y2="75" stroke="#8b5a2b" stroke-width="1.8"/>' +
        (diag
          ? '<line x1="0" y1="75" x2="75" y2="150" stroke="#1f6f43" stroke-width="2" stroke-dasharray="5 3"/>' +
            '<line x1="75" y1="0" x2="150" y2="75" stroke="#1f6f43" stroke-width="2" stroke-dasharray="5 3"/>' +
            '<line x1="75" y1="75" x2="150" y2="150" stroke="#1f6f43" stroke-width="2" stroke-dasharray="5 3"/>'
          : '') +
        (nums
          ? '<text x="22" y="55" font-size="13" font-weight="700" fill="#fff">涂1</text>' +
            '<text x="22" y="132" font-size="13" font-weight="700" fill="#fff">涂2</text>' +
            '<text x="48" y="102" font-size="13" font-weight="700" fill="#fff">涂3</text>' +
            '<text x="48" y="28" font-size="12" font-weight="700" fill="#7c5021">空1</text>' +
            '<text x="95" y="55" font-size="12" font-weight="700" fill="#7c5021">空2</text>' +
            '<text x="122" y="28" font-size="12" font-weight="700" fill="#7c5021">空3</text>' +
            '<text x="95" y="132" font-size="12" font-weight="700" fill="#7c5021">空4</text>' +
            '<text x="122" y="102" font-size="12" font-weight="700" fill="#7c5021">空5</text>'
          : '') +
        '</g>' +
        '<text x="230" y="190" text-anchor="middle" font-size="12.5" font-weight="700" fill="#215e3a">' +
        (key === 'raw'
          ? '左上格只涂了一半，不能把 1 整格 ＋ 半格直接写成 2/4！'
          : (key === 'split'
            ? '把 4 个小格全部补上对角线 → 整盘平均分成 8 个相等三角形！'
            : '涂色占 3 个 ＝ 3/8 ｜ 未涂色占 5 个 ＝ 5/8（3/8 ＋ 5/8 ＝ 1）')) +
        '</text></svg>';
      stage.innerHTML = svg;
      msg.textContent = key === 'raw'
        ? '只看十字格很容易误填 2/4，快点第 ② 步补齐对角虚线看看！'
        : (key === 'split'
          ? '每一小格都被平分成 2 个三角形，4 × 2 ＝ 8 等份！再点第 ③ 步数清份数。'
          : '清点完毕：涂色 3 份是 3/8，未涂色 5 份是 5/8！');
      seen[key] = true;
      btns.querySelectorAll('button').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-k') === key);
      });
      if (seen.split && seen.count) markSolved(3);
    }

    steps.forEach(function (st) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'w-btn';
      b.setAttribute('data-k', st.key);
      b.textContent = st.label;
      b.addEventListener('click', function () { render(st.key); });
      btns.appendChild(b);
    });
    render('raw');
  }

  /* ===== Widget 4: 九点半钟面与“中”字直角扫描器 ===== */
  function initWidget4() {
    var stage = document.getElementById('w4Stage');
    var btns = document.getElementById('w4Btns');
    var msg = document.getElementById('w4Msg');
    if (!stage || !btns || !msg) return;

    var seen = {};
    var tabs = [
      { key: 'clock', label: '① 9:00 vs 9:30 挂钟' },
      { key: 'zhong', label: '② “中”字 12 个直角' },
      { key: 'sign', label: '③ 拱形木牌：2 角 4 线段' }
    ];

    function render(key) {
      var svg = '';
      if (key === 'clock') {
        svg = '<svg viewBox="0 0 460 200" width="100%" role="img" aria-label="9时整直角与9时30分钝角对比">' +
          '<rect x="8" y="8" width="444" height="184" rx="14" fill="#fffaf3" stroke="#e4cfa8"/>' +
          /* Left clock 9:00 */
          '<g transform="translate(120,94)">' +
          '<circle r="62" fill="#fff" stroke="#8b5a2b" stroke-width="3"/>' +
          '<text x="0" y="-44" text-anchor="middle" font-size="11" fill="#6b5842">12</text>' +
          '<text x="48" y="4" text-anchor="middle" font-size="11" fill="#6b5842">3</text>' +
          '<text x="0" y="52" text-anchor="middle" font-size="11" fill="#6b5842">6</text>' +
          '<text x="-48" y="4" text-anchor="middle" font-size="11" fill="#6b5842">9</text>' +
          '<line x1="0" y1="0" x2="0" y2="-40" stroke="#2d7a4d" stroke-width="3" stroke-linecap="round"/>' +
          '<line x1="0" y1="0" x2="-30" y2="0" stroke="#c96a1b" stroke-width="4" stroke-linecap="round"/>' +
          '<rect x="-12" y="-12" width="12" height="12" fill="none" stroke="#d9480f" stroke-width="1.5"/>' +
          '<text x="0" y="82" text-anchor="middle" font-size="12" font-weight="700" fill="#215e3a">9:00 → 直角（90°）</text>' +
          '</g>' +
          /* Right clock 9:30 */
          '<g transform="translate(330,94)">' +
          '<circle r="62" fill="#fff" stroke="#8b5a2b" stroke-width="3"/>' +
          '<text x="0" y="-44" text-anchor="middle" font-size="11" fill="#6b5842">12</text>' +
          '<text x="48" y="4" text-anchor="middle" font-size="11" fill="#6b5842">3</text>' +
          '<text x="0" y="52" text-anchor="middle" font-size="11" fill="#6b5842">6</text>' +
          '<text x="-48" y="4" text-anchor="middle" font-size="11" fill="#6b5842">9</text>' +
          '<text x="-41" y="-22" text-anchor="middle" font-size="10.5" fill="#6b5842">10</text>' +
          /* Right-angle reference dashed line at 9 */
          '<line x1="0" y1="0" x2="-44" y2="0" stroke="#b5a592" stroke-width="1.5" stroke-dasharray="4 3"/>' +
          /* Minute at 6, Hour halfway between 9 and 10 (-15 deg up from 9) */
          '<line x1="0" y1="0" x2="0" y2="42" stroke="#2d7a4d" stroke-width="3" stroke-linecap="round"/>' +
          '<line x1="0" y1="0" x2="-31" y2="-9" stroke="#d9480f" stroke-width="4" stroke-linecap="round"/>' +
          '<path d="M 0 18 A 18 18 0 0 1 -17.4 -4.7" fill="none" stroke="#d9480f" stroke-width="2"/>' +
          '<text x="0" y="82" text-anchor="middle" font-size="12" font-weight="700" fill="#c2410c">9:30 → 钝角（时针走过 9）</text>' +
          '</g></svg>';
        msg.textContent = '9 时 30 分时，时针停在 9 和 10 正中间，比直角多张开半格，所以是钝角！';
      } else if (key === 'zhong') {
        svg = '<svg viewBox="0 0 460 200" width="100%" role="img" aria-label="中字的12个直角分布">' +
          '<rect x="8" y="8" width="444" height="184" rx="14" fill="#fffaf3" stroke="#e4cfa8"/>' +
          '<g transform="translate(150,24)">' +
          '<rect x="20" y="34" width="120" height="72" fill="none" stroke="#b91c1c" stroke-width="4"/>' +
          '<line x1="80" y1="8" x2="80" y2="132" stroke="#b91c1c" stroke-width="4"/>' +
          /* 8 inner right-angle markers (blue) */
          '<rect x="20" y="34" width="9" height="9" fill="none" stroke="#1d4ed8" stroke-width="1.6"/>' +
          '<rect x="71" y="34" width="9" height="9" fill="none" stroke="#1d4ed8" stroke-width="1.6"/>' +
          '<rect x="20" y="97" width="9" height="9" fill="none" stroke="#1d4ed8" stroke-width="1.6"/>' +
          '<rect x="71" y="97" width="9" height="9" fill="none" stroke="#1d4ed8" stroke-width="1.6"/>' +
          '<rect x="80" y="34" width="9" height="9" fill="none" stroke="#1d4ed8" stroke-width="1.6"/>' +
          '<rect x="131" y="34" width="9" height="9" fill="none" stroke="#1d4ed8" stroke-width="1.6"/>' +
          '<rect x="80" y="97" width="9" height="9" fill="none" stroke="#1d4ed8" stroke-width="1.6"/>' +
          '<rect x="131" y="97" width="9" height="9" fill="none" stroke="#1d4ed8" stroke-width="1.6"/>' +
          /* 4 outer right-angle markers (green) */
          '<rect x="71" y="25" width="9" height="9" fill="none" stroke="#15803d" stroke-width="1.8"/>' +
          '<rect x="80" y="25" width="9" height="9" fill="none" stroke="#15803d" stroke-width="1.8"/>' +
          '<rect x="71" y="106" width="9" height="9" fill="none" stroke="#15803d" stroke-width="1.8"/>' +
          '<rect x="80" y="106" width="9" height="9" fill="none" stroke="#15803d" stroke-width="1.8"/>' +
          '</g>' +
          '<text x="230" y="180" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1e3a8a">蓝色内部 8 个 ＋ 绿色外部 4 个 ＝ 一共 12 个直角</text>' +
          '</svg>';
        msg.textContent = '“中”字中间一竖把“口”分成左右两格（内部 8 个直角），上下穿出各添 2 个（外部 4 个），共 12 个直角！';
      } else {
        svg = '<svg viewBox="0 0 460 200" width="100%" role="img" aria-label="上圆下直图形的角与线段">' +
          '<rect x="8" y="8" width="444" height="184" rx="14" fill="#fffaf3" stroke="#e4cfa8"/>' +
          '<g transform="translate(155,34)">' +
          /* Top rounded corners, bottom straight corners */
          '<path d="M 30 0 L 120 0 Q 150 0 150 30 L 150 110 L 0 110 L 0 30 Q 0 0 30 0 Z" fill="#fef3e2" stroke="#8b5a2b" stroke-width="2.6"/>' +
          /* Highlight 4 straight segments */
          '<line x1="30" y1="0" x2="120" y2="0" stroke="#15803d" stroke-width="4"/>' +
          '<line x1="0" y1="110" x2="150" y2="110" stroke="#15803d" stroke-width="4"/>' +
          '<line x1="0" y1="30" x2="0" y2="110" stroke="#15803d" stroke-width="4"/>' +
          '<line x1="150" y1="30" x2="150" y2="110" stroke="#15803d" stroke-width="4"/>' +
          /* Bottom 2 right angles */
          '<rect x="0" y="98" width="12" height="12" fill="none" stroke="#d9480f" stroke-width="2"/>' +
          '<rect x="138" y="98" width="12" height="12" fill="none" stroke="#d9480f" stroke-width="2"/>' +
          '<text x="75" y="60" text-anchor="middle" font-size="12" font-weight="700" fill="#8b5a2b">上面两角是弯弧（不算角）</text>' +
          '</g>' +
          '<text x="230" y="176" text-anchor="middle" font-size="12.5" font-weight="700" fill="#15803d">下面 2 个尖角（红框）｜ 上下左右 4 条直边都是线段（绿线）</text>' +
          '</svg>';
        msg.textContent = '弯弧不算角，所以只有下面 2 个角；但上、下、左、右 4 条直边都是线段，一共 4 条！';
      }
      stage.innerHTML = svg;
      seen[key] = true;
      btns.querySelectorAll('button').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-k') === key);
      });
      if (Object.keys(seen).length === 3) markSolved(4);
    }

    tabs.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'w-btn';
      b.setAttribute('data-k', t.key);
      b.textContent = t.label;
      b.addEventListener('click', function () { render(t.key); });
      btns.appendChild(b);
    });
    render('clock');
  }

  initChrome();
  initWidget1();
  initWidget2();
  initWidget3();
  initWidget4();
})();
