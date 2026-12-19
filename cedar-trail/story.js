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
    if (el) el.textContent = '已修好路标：' + count + ' / 4';
    if (window.SiteNav && typeof window.SiteNav.setProgress === 'function') {
      window.SiteNav.setProgress(count, 4);
    }
  }

  /* ===== Top bar, font toggle, chapter jump, lightbox ===== */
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
        id: 'cedar-trail',
        title: '雪松坡的鹿角标尺',
        kind: 'story',
        practiceUrl: '../cedar-trail-lianxi/'
      });
    }
  }

  /* ===== Widget 1: 圆规等长接力尺 ===== */
  function initWidget1() {
    var stage = document.getElementById('w1Stage');
    var btns = document.getElementById('w1Btns');
    var msg = document.getElementById('w1Msg');
    if (!stage || !btns || !msg) return;

    var step = 0; // 0: ray AM, 1: AB=4cm, 2: compass locked on AB, 3: BC=4cm marked (AC=8cm)

    function render() {
      var svg =
        '<svg viewBox="0 0 540 190" width="100%" role="img" aria-label="射线AM与圆规作等长线段演示">' +
        '<rect x="8" y="8" width="524" height="174" rx="14" fill="#fbf7ef" stroke="#dfd3be"/>' +
        // Wooden plank
        '<rect x="44" y="106" width="452" height="24" rx="6" fill="#e6cfa8" stroke="#b9935a" stroke-width="1.5"/>' +
        // Ray AM
        '<line x1="76" y1="118" x2="478" y2="118" stroke="#4a3721" stroke-width="3"/>' +
        '<polygon points="484,118 472,111 472,125" fill="#4a3721"/>' +
        '<circle cx="76" cy="118" r="5.5" fill="#c44536"/>' +
        '<text x="76" y="152" text-anchor="middle" font-size="14" font-weight="700" fill="#4a3721">A</text>' +
        '<text x="486" y="152" text-anchor="middle" font-size="14" font-weight="700" fill="#4a3721">M</text>';

      // Ruler ticks when step >= 1
      if (step >= 1) {
        svg +=
          '<line x1="76" y1="118" x2="226" y2="118" stroke="#2d7a4d" stroke-width="5"/>' +
          '<circle cx="226" cy="118" r="6" fill="#c44536"/>' +
          '<text x="226" y="152" text-anchor="middle" font-size="14" font-weight="700" fill="#c44536">B</text>' +
          '<text x="151" y="100" text-anchor="middle" font-size="13" font-weight="700" fill="#2d7a4d">AB ＝ 4 厘米</text>';
      }

      // Compass locked on AB at step === 2
      if (step === 2) {
        svg +=
          '<path d="M76,114 L151,36 L226,114" fill="none" stroke="#b88428" stroke-width="4" stroke-linejoin="round"/>' +
          '<circle cx="151" cy="36" r="8" fill="#d9a441" stroke="#7c5615" stroke-width="2"/>' +
          '<path d="M120,76 Q151,92 182,76" fill="none" stroke="#7c5615" stroke-width="2"/>' +
          '<text x="348" y="64" text-anchor="middle" font-size="13" font-weight="700" fill="#8b5a14">圆规两脚卡住 4 厘米，保持开口不变</text>';
      }

      // Step 3: Compass moved to B, arc cuts C, AC = 8cm
      if (step >= 3) {
        svg +=
          '<line x1="226" y1="118" x2="376" y2="118" stroke="#1f6f8b" stroke-width="5"/>' +
          '<path d="M226,114 L301,36 L376,114" fill="none" stroke="#b88428" stroke-width="4" stroke-linejoin="round"/>' +
          '<circle cx="301" cy="36" r="8" fill="#d9a441" stroke="#7c5615" stroke-width="2"/>' +
          '<path d="M366,86 A150,150 0 0,1 378,136" fill="none" stroke="#c44536" stroke-width="2.5" stroke-dasharray="4 3"/>' +
          '<circle cx="376" cy="118" r="6" fill="#c44536"/>' +
          '<text x="376" y="152" text-anchor="middle" font-size="14" font-weight="700" fill="#c44536">C</text>' +
          '<text x="301" y="100" text-anchor="middle" font-size="13" font-weight="700" fill="#1f6f8b">BC ＝ 4 厘米</text>' +
          '<rect x="136" y="158" width="180" height="20" rx="10" fill="#eef6f0" stroke="#9ac7a9"/>' +
          '<text x="226" y="172" text-anchor="middle" font-size="12.5" font-weight="700" fill="#215e3a">总长 AC ＝ 4 ＋ 4 ＝ 8 厘米</text>';
      }

      svg += '</svg>';
      stage.innerHTML = svg;

      btns.innerHTML =
        '<button type="button" class="w-btn' + (step === 1 ? ' active' : '') + '" data-s="1">第 1 步：直尺定 AB ＝ 4cm</button>' +
        '<button type="button" class="w-btn' + (step === 2 ? ' active' : '') + '" data-s="2">第 2 步：圆规卡住 AB</button>' +
        '<button type="button" class="w-btn' + (step === 3 ? ' active' : '') + '" data-s="3">第 3 步：从 B 划弧定 C 点</button>';

      btns.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          step = Number(b.getAttribute('data-s'));
          render();
          if (step === 1) {
            msg.textContent = '已在射线 AM 上标出点 B（AB ＝ 4 厘米）。注意：题目还没结束，别漏掉点 C！';
          } else if (step === 2) {
            msg.textContent = '圆规针尖扎在 A、笔尖落在 B，稳稳锁住 4 厘米的开口长度。';
          } else if (step === 3) {
            msg.textContent = '针尖移到 B 点朝前划弧，标出 C 点！AB ＝ BC ＝ 4 厘米，总长 AC ＝ 8 厘米，第一处路标修好啦！';
            markSolved(1);
          }
        });
      });
    }

    render();
  }

  /* ===== Widget 2: 三角路牌验角器 ===== */
  function initWidget2() {
    var stage = document.getElementById('w2Stage');
    var btns = document.getElementById('w2Btns');
    var msg = document.getElementById('w2Msg');
    if (!stage || !btns || !msg) return;

    var mode = 'acute';
    var triedBad = false;
    var visited = { acute: true };

    var presets = {
      acute: {
        label: '锐角三角形路牌',
        desc: '3 个锐角、0 个直角、0 个钝角（满足：最少有 2 个锐角）。',
        svg:
          '<polygon points="180,38 92,162 268,162" fill="#e5f4ea" stroke="#2d7a4d" stroke-width="3"/>' +
          '<circle cx="180" cy="54" r="7" fill="#2d7a4d"/><circle cx="108" cy="154" r="7" fill="#2d7a4d"/><circle cx="252" cy="154" r="7" fill="#2d7a4d"/>' +
          '<text x="392" y="72" text-anchor="middle" font-size="15" font-weight="700" fill="#2d7a4d">锐角：3 个</text>' +
          '<text x="392" y="104" text-anchor="middle" font-size="14" fill="#5c4a35">直角：0 个</text>' +
          '<text x="392" y="134" text-anchor="middle" font-size="14" fill="#5c4a35">钝角：0 个</text>'
      },
      right: {
        label: '直角三角形路牌',
        desc: '1 个直角、2 个锐角、0 个钝角（正方形有 4 个直角，三角形最多只有 1 个直角）。',
        svg:
          '<polygon points="102,42 102,162 262,162" fill="#fdeee8" stroke="#c44536" stroke-width="3"/>' +
          '<rect x="102" y="144" width="18" height="18" fill="none" stroke="#c44536" stroke-width="2.5"/>' +
          '<circle cx="114" cy="64" r="7" fill="#2d7a4d"/><circle cx="238" cy="153" r="7" fill="#2d7a4d"/>' +
          '<text x="392" y="72" text-anchor="middle" font-size="15" font-weight="700" fill="#2d7a4d">锐角：2 个</text>' +
          '<text x="392" y="104" text-anchor="middle" font-size="15" font-weight="700" fill="#c44536">直角：1 个</text>' +
          '<text x="392" y="134" text-anchor="middle" font-size="14" fill="#5c4a35">钝角：0 个</text>'
      },
      obtuse: {
        label: '钝角三角形路牌',
        desc: '1 个钝角（开口比直角更宽）、2 个锐角、0 个直角。',
        svg:
          '<polygon points="154,84 74,162 284,162" fill="#fef5df" stroke="#c57b16" stroke-width="3"/>' +
          '<path d="M138,100 A22,22 0 0,0 174,96" fill="none" stroke="#c57b16" stroke-width="3"/>' +
          '<circle cx="96" cy="153" r="7" fill="#2d7a4d"/><circle cx="254" cy="153" r="7" fill="#2d7a4d"/>' +
          '<text x="392" y="72" text-anchor="middle" font-size="15" font-weight="700" fill="#2d7a4d">锐角：2 个</text>' +
          '<text x="392" y="104" text-anchor="middle" font-size="14" fill="#5c4a35">直角：0 个</text>' +
          '<text x="392" y="134" text-anchor="middle" font-size="15" font-weight="700" fill="#c57b16">钝角：1 个</text>'
      },
      impossible: {
        label: '试画 2 个直角（反例）',
        desc: '看！两条竖边平平地朝上伸去，顶部永远碰不到一起，根本围不成三角形！所以一个三角形最多只有 1 个直角或钝角。',
        svg:
          '<line x1="106" y1="162" x2="254" y2="162" stroke="#8c2f2f" stroke-width="3.5"/>' +
          '<line x1="106" y1="162" x2="106" y2="42" stroke="#8c2f2f" stroke-width="3.5"/>' +
          '<line x1="254" y1="162" x2="254" y2="42" stroke="#8c2f2f" stroke-width="3.5"/>' +
          '<line x1="106" y1="42" x2="106" y2="24" stroke="#8c2f2f" stroke-width="2" stroke-dasharray="4 4"/>' +
          '<line x1="254" y1="42" x2="254" y2="24" stroke="#8c2f2f" stroke-width="2" stroke-dasharray="4 4"/>' +
          '<rect x="106" y="144" width="18" height="18" fill="none" stroke="#8c2f2f" stroke-width="2.5"/>' +
          '<rect x="236" y="144" width="18" height="18" fill="none" stroke="#8c2f2f" stroke-width="2.5"/>' +
          '<text x="180" y="92" text-anchor="middle" font-size="14" font-weight="700" fill="#8c2f2f">顶上合不拢！</text>' +
          '<text x="392" y="88" text-anchor="middle" font-size="14" font-weight="700" fill="#8c2f2f">2 个直角围不成</text>' +
          '<text x="392" y="116" text-anchor="middle" font-size="13" fill="#5c4a35">最多 1 个直角或钝角</text>'
      }
    };

    function render() {
      var p = presets[mode];
      stage.innerHTML =
        '<svg viewBox="0 0 540 190" width="100%" role="img" aria-label="' + p.label + '">' +
        '<rect x="8" y="8" width="524" height="174" rx="14" fill="#fbf7ef" stroke="#dfd3be"/>' +
        '<rect x="316" y="34" width="152" height="126" rx="12" fill="#fffdf9" stroke="#e4d8c3"/>' +
        p.svg +
        '</svg>';

      btns.innerHTML = Object.keys(presets).map(function (k) {
        return '<button type="button" class="w-btn' + (k === mode ? ' active' : '') + '" data-k="' + k + '">' + presets[k].label + '</button>';
      }).join('');

      btns.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          mode = b.getAttribute('data-k');
          visited[mode] = true;
          if (mode === 'impossible') triedBad = true;
          render();
          msg.textContent = presets[mode].desc;
          if (triedBad && Object.keys(visited).length >= 3) {
            markSolved(2);
          }
        });
      });
    }

    render();
  }

  /* ===== Widget 3: 菜地虚线补齐器 ===== */
  function initWidget3() {
    var stage = document.getElementById('w3Stage');
    var btns = document.getElementById('w3Btns');
    var msg = document.getElementById('w3Msg');
    if (!stage || !btns || !msg) return;

    var showGrid = false;
    var focus = 'all'; // 'all', 'carrot', 'cabbage', 'turnip'

    function render() {
      var hl = function (key, base) {
        if (focus === 'all' || focus === key) return base;
        return '#f2ede2';
      };

      var svg =
        '<svg viewBox="0 0 540 216" width="100%" role="img" aria-label="正方形菜地虚线等分图">' +
        '<rect x="8" y="8" width="524" height="200" rx="14" fill="#fbf7ef" stroke="#dfd3be"/>' +
        // Square garden at x=46, y=24, size=168x168 (cols: 84, rows: 42)
        // Top-left top: cabbage (1/8)
        '<rect x="46" y="24" width="84" height="42" fill="' + hl('cabbage', '#cbe8c8') + '" stroke="#5c4a35" stroke-width="2"/>' +
        // Top-left bottom: turnip (1/8)
        '<rect x="46" y="66" width="84" height="42" fill="' + hl('turnip', '#f5f2e6') + '" stroke="#5c4a35" stroke-width="2"/>' +
        // Top-right: herbs (1/4)
        '<rect x="130" y="24" width="84" height="84" fill="' + hl('herbs', '#dfead6') + '" stroke="#5c4a35" stroke-width="2"/>' +
        // Bottom half: carrots (1/2)
        '<rect x="46" y="108" width="168" height="84" fill="' + hl('carrot', '#f9d6b3') + '" stroke="#5c4a35" stroke-width="2"/>' +
        '<rect x="46" y="24" width="168" height="168" fill="none" stroke="#4a3721" stroke-width="3"/>' +
        '<text x="88" y="50" text-anchor="middle" font-size="13" font-weight="700" fill="#215e3a">白菜</text>' +
        '<text x="88" y="92" text-anchor="middle" font-size="13" font-weight="700" fill="#5c4a35">芜菁</text>' +
        '<text x="172" y="70" text-anchor="middle" font-size="13" font-weight="700" fill="#3a6345">香草</text>' +
        '<text x="130" y="156" text-anchor="middle" font-size="15" font-weight="700" fill="#a84915">胡萝卜地</text>';

      if (showGrid) {
        svg +=
          // Dashed lines to make 8 equal rectangles (2 cols x 4 rows)
          '<line x1="130" y1="66" x2="214" y2="66" stroke="#c44536" stroke-width="2.5" stroke-dasharray="6 4"/>' +
          '<line x1="46" y1="150" x2="214" y2="150" stroke="#c44536" stroke-width="2.5" stroke-dasharray="6 4"/>' +
          '<line x1="130" y1="108" x2="130" y2="192" stroke="#c44536" stroke-width="2.5" stroke-dasharray="6 4"/>';
      }

      // Right panel explanation
      svg += '<rect x="242" y="28" width="268" height="160" rx="12" fill="#fffdf9" stroke="#e4d8c3"/>';
      if (!showGrid) {
        svg +=
          '<text x="376" y="76" text-anchor="middle" font-size="15" font-weight="700" fill="#4a3721">现在看到 4 块大小不同的地</text>' +
          '<text x="376" y="108" text-anchor="middle" font-size="13.5" fill="#7a5f42">没有平均分，不能直接数成 1/4！</text>' +
          '<text x="376" y="142" text-anchor="middle" font-size="13.5" font-weight="700" fill="#c44536">点下方按钮补齐等分虚线 →</text>';
      } else {
        svg +=
          '<text x="376" y="58" text-anchor="middle" font-size="15" font-weight="700" fill="#c44536">补齐虚线后：共 8 个等大格</text>' +
          '<text x="376" y="92" text-anchor="middle" font-size="14" font-weight="700" fill="#a84915">胡萝卜：4 格 ＝ 1/2（二分之一）</text>' +
          '<text x="376" y="122" text-anchor="middle" font-size="14" font-weight="700" fill="#215e3a">白菜地：1 格 ＝ 1/8（八分之一）</text>' +
          '<text x="376" y="152" text-anchor="middle" font-size="14" font-weight="700" fill="#5c4a35">芜菁地：1 格 ＝ 1/8（八分之一）</text>';
      }

      svg += '</svg>';
      stage.innerHTML = svg;

      btns.innerHTML =
        '<button type="button" class="w-btn' + (showGrid ? ' active' : '') + '" data-act="grid">' + (showGrid ? '隐藏等分虚线' : '补齐 8 等分虚线') + '</button>' +
        '<button type="button" class="w-btn' + (focus === 'carrot' ? ' active' : '') + '" data-act="carrot">看胡萝卜 (1/2)</button>' +
        '<button type="button" class="w-btn' + (focus === 'cabbage' ? ' active' : '') + '" data-act="cabbage">看白菜地 (1/8)</button>' +
        '<button type="button" class="w-btn' + (focus === 'turnip' ? ' active' : '') + '" data-act="turnip">看芜菁地 (1/8)</button>';

      btns.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          var act = b.getAttribute('data-act');
          if (act === 'grid') {
            showGrid = !showGrid;
            if (showGrid) {
              msg.textContent = '虚线一补齐，整块菜地正好平均分成 8 小格！白菜和芜菁各占 1 格，就是 1/8（读作八分之一）。';
              markSolved(3);
            } else {
              msg.textContent = '收起虚线后，各块大小不一样，记得写分数前先补齐等大格！';
            }
          } else {
            focus = (focus === act) ? 'all' : act;
            if (act === 'carrot') msg.textContent = '胡萝卜地占下面一整半（8 格里的 4 格），占整块菜地的 1/2。';
            if (act === 'cabbage') msg.textContent = '白菜地是左上 1/4 的一半，补齐虚线后正好是 8 格里的 1 格，即 1/8（读作八分之一）。';
            if (act === 'turnip') msg.textContent = '芜菁地也是 8 格里的 1 格，即 1/8；问“占几分之几”不加单位！';
          }
          render();
        });
      });
    }

    render();
  }

  /* ===== Widget 4: 粮仓竖式照妖镜 ===== */
  function initWidget4() {
    var stage = document.getElementById('w4Stage');
    var btns = document.getElementById('w4Btns');
    var msg = document.getElementById('w4Msg');
    if (!stage || !btns || !msg) return;

    var cases = {
      c1: {
        title: '310 － 90',
        a: ['3', '1', '0'],
        op: '－',
        b: ['', '9', '0'],
        ans: ['2', '2', '0'],
        borrow: [true, false, false],
        note: '十位 1－9 不够，向百位借 1：11－9＝2，百位 3 退 1 剩 2，得 220（不是 320）！'
      },
      c2: {
        title: '734 － 261',
        a: ['7', '3', '4'],
        op: '－',
        b: ['2', '6', '1'],
        ans: ['4', '7', '3'],
        borrow: [true, false, false],
        note: '个位 4－1＝3；十位 13－6＝7（不是 6）；百位 7 退 1 剩 6，6－2＝4，得 473！'
      },
      c3: {
        title: '323 ＋ 224',
        a: ['3', '2', '3'],
        op: '＋',
        b: ['2', '2', '4'],
        ans: ['5', '4', '7'],
        borrow: [false, false, false],
        note: '个位 3＋4＝7 没满十，不进位！十位 2＋2＝4，百位 3＋2＝5，得 547（别乱进 1 成 557）！'
      }
    };

    var cur = 'c1';
    var revealed = false;
    var checked = {};

    function render() {
      var c = cases[cur];
      var xs = [134, 178, 222];
      var svg =
        '<svg viewBox="0 0 540 198" width="100%" role="img" aria-label="竖式核对 ' + c.title + '">' +
        '<rect x="8" y="8" width="524" height="182" rx="14" fill="#fbf7ef" stroke="#dfd3be"/>' +
        '<rect x="52" y="24" width="212" height="150" rx="12" fill="#fffdf9" stroke="#e4d8c3"/>' +
        '<text x="134" y="46" text-anchor="middle" font-size="12" fill="#8b6b48">百</text>' +
        '<text x="178" y="46" text-anchor="middle" font-size="12" fill="#8b6b48">十</text>' +
        '<text x="222" y="46" text-anchor="middle" font-size="12" fill="#8b6b48">个</text>';

      for (var i = 0; i < 3; i++) {
        if (revealed && c.borrow[i]) {
          svg += '<circle cx="' + xs[i] + '" cy="58" r="3.5" fill="#c44536"/>';
        }
        svg += '<text x="' + xs[i] + '" y="86" text-anchor="middle" font-size="24" font-weight="700" fill="#3a2b1a">' + c.a[i] + '</text>';
        svg += '<text x="' + xs[i] + '" y="120" text-anchor="middle" font-size="24" font-weight="700" fill="#3a2b1a">' + c.b[i] + '</text>';
      }
      svg +=
        '<text x="92" y="120" text-anchor="middle" font-size="22" font-weight="700" fill="#c44536">' + c.op + '</text>' +
        '<line x1="78" y1="130" x2="244" y2="130" stroke="#4a3721" stroke-width="2.5"/>';

      for (var j = 0; j < 3; j++) {
        svg += '<text x="' + xs[j] + '" y="160" text-anchor="middle" font-size="24" font-weight="700" fill="' + (revealed ? '#215e3a' : '#c9bda8') + '">' + (revealed ? c.ans[j] : '?') + '</text>';
      }

      // Horizontal equation sync box
      svg +=
        '<rect x="286" y="44" width="222" height="110" rx="12" fill="#fffdf9" stroke="#e4d8c3"/>' +
        '<text x="397" y="76" text-anchor="middle" font-size="13" fill="#8b6b48">同步抄回横式核对</text>' +
        '<text x="397" y="114" text-anchor="middle" font-size="21" font-weight="700" fill="' + (revealed ? '#215e3a' : '#4a3721') + '">' + c.title + ' ＝ ' + (revealed ? c.ans.join('') : '___') + '</text>' +
        '<text x="397" y="140" text-anchor="middle" font-size="12.5" fill="' + (revealed ? '#2d7a4d' : '#9c8364') + '">' + (revealed ? '✓ 竖式与横式已同步填好' : '点下方按钮亮灯核对并填入横式') + '</text>' +
        '</svg>';

      stage.innerHTML = svg;

      btns.innerHTML =
        '<button type="button" class="w-btn' + (cur === 'c1' ? ' active' : '') + '" data-c="c1">310 － 90</button>' +
        '<button type="button" class="w-btn' + (cur === 'c2' ? ' active' : '') + '" data-c="c2">734 － 261</button>' +
        '<button type="button" class="w-btn' + (cur === 'c3' ? ' active' : '') + '" data-c="c3">323 ＋ 224</button>' +
        '<button type="button" class="w-btn" data-act="reveal">逐位亮灯并抄回横式</button>';

      btns.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          var cid = b.getAttribute('data-c');
          if (cid) {
            cur = cid;
            revealed = false;
            msg.textContent = '已切换到 ' + cases[cur].title + '，先自己心算一下，再点「逐位亮灯并抄回横式」验算！';
          } else {
            revealed = true;
            checked[cur] = true;
            msg.textContent = cases[cur].note;
            if (Object.keys(checked).length >= 2) {
              markSolved(4);
            }
          }
          render();
        });
      });
    }

    render();
  }

  initChrome();
  initWidget1();
  initWidget2();
  initWidget3();
  initWidget4();
})();
