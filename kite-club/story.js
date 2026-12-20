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
    if (el) el.textContent = '已完成筹备：' + count + ' / 4';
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
        id: 'kite-club',
        title: '风筝社的折线尺',
        kind: 'story',
        practiceUrl: '../kite-club-lianxi/'
      });
    }
  }

  /* ===== Widget 1: 风筝线对折实验室 ===== */
  function initWidget1() {
    var stage = document.getElementById('w1Stage');
    var btns = document.getElementById('w1Btns');
    var msg = document.getElementById('w1Msg');
    if (!stage || !btns || !msg) return;

    var folds = 0; // 0: 1 seg 24dm, 1: 2 segs 12dm, 2: 4 segs 6dm

    function render() {
      var segs = folds === 0 ? 1 : (folds === 1 ? 2 : 4);
      var each = 24 / segs;
      var svg =
        '<svg viewBox="0 0 540 192" width="100%" role="img" aria-label="风筝线对折演示">' +
        '<rect x="8" y="8" width="524" height="176" rx="14" fill="#fbf7ef" stroke="#dfd3be"/>' +
        '<text x="270" y="34" text-anchor="middle" font-size="14" font-weight="700" fill="#4a3721">总长：2 米 4 分米 ＝ 24 分米</text>';

      if (folds === 0) {
        svg +=
          '<line x1="48" y1="88" x2="492" y2="88" stroke="#c44536" stroke-width="8" stroke-linecap="round"/>' +
          '<text x="270" y="74" text-anchor="middle" font-size="13" font-weight="700" fill="#c44536">展开原长：1 段（24 分米）</text>';
      } else if (folds === 1) {
        svg +=
          '<line x1="120" y1="74" x2="420" y2="74" stroke="#c44536" stroke-width="7" stroke-linecap="round"/>' +
          '<line x1="120" y1="98" x2="420" y2="98" stroke="#e07a3c" stroke-width="7" stroke-linecap="round"/>' +
          '<path d="M420,74 A12,12 0 0,1 420,98" fill="none" stroke="#c44536" stroke-width="6"/>' +
          '<text x="270" y="60" text-anchor="middle" font-size="13" font-weight="700" fill="#8b4513">对折 1 次：2 段，每段 24 ÷ 2 ＝ 12 分米</text>';
      } else {
        var ys = [62, 78, 94, 110];
        var cols = ['#c44536', '#e07a3c', '#2d7a4d', '#1f6f8b'];
        for (var i = 0; i < 4; i++) {
          svg += '<line x1="168" y1="' + ys[i] + '" x2="372" y2="' + ys[i] + '" stroke="' + cols[i] + '" stroke-width="6.5" stroke-linecap="round"/>';
        }
        svg +=
          '<path d="M372,62 A8,8 0 0,1 372,78" fill="none" stroke="#c44536" stroke-width="5"/>' +
          '<path d="M168,78 A8,8 0 0,0 168,94" fill="none" stroke="#2d7a4d" stroke-width="5"/>' +
          '<path d="M372,94 A8,8 0 0,1 372,110" fill="none" stroke="#1f6f8b" stroke-width="5"/>' +
          '<text x="270" y="50" text-anchor="middle" font-size="13" font-weight="700" fill="#215e3a">连续对折 2 次：2 × 2 ＝ 4 段！每段 24 ÷ 4 ＝ 6 分米</text>';
      }

      svg +=
        '<rect x="74" y="132" width="392" height="36" rx="10" fill="#fffdf9" stroke="#e4d8c3"/>' +
        '<text x="270" y="155" text-anchor="middle" font-size="14" font-weight="700" fill="' + (folds === 2 ? '#215e3a' : '#5c4a35') + '">' +
        '现在段数：' + segs + ' 段 ｜ 原长是每小段的 ' + segs + ' 倍 ｜ 每小段 ' + each + ' 分米' +
        '</text></svg>';

      stage.innerHTML = svg;
      btns.innerHTML =
        '<button type="button" class="w-btn' + (folds === 0 ? ' active' : '') + '" data-f="0">展开（0 次）</button>' +
        '<button type="button" class="w-btn' + (folds === 1 ? ' active' : '') + '" data-f="1">对折 1 次（2 段）</button>' +
        '<button type="button" class="w-btn' + (folds === 2 ? ' active' : '') + '" data-f="2">连续对折 2 次（4 段）</button>';

      btns.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          folds = Number(b.getAttribute('data-f'));
          render();
          if (folds === 0) msg.textContent = '展开时共 1 段，总长 2 米 4 分米 ＝ 24 分米。';
          if (folds === 1) msg.textContent = '对折 1 次分成 2 段，每段 12 分米——还没完，题目要求连续对折两次！';
          if (folds === 2) {
            msg.textContent = '连续对折 2 次分成 4 段！原长是每小段的 4 倍，24 ÷ 4 ＝ 6 分米，第一关完成！';
            markSolved(1);
          }
        });
      });
    }

    render();
  }

  /* ===== Widget 2: 倍数基准量线段尺 ===== */
  function initWidget2() {
    var stage = document.getElementById('w2Stage');
    var btns = document.getElementById('w2Btns');
    var msg = document.getElementById('w2Msg');
    if (!stage || !btns || !msg) return;

    var state = 'init'; // 'init', 'wrong42', 'base9', 'done'

    function render() {
      var svg =
        '<svg viewBox="0 0 540 196" width="100%" role="img" aria-label="倍数基准量线段图">' +
        '<rect x="8" y="8" width="524" height="180" rx="14" fill="#fbf7ef" stroke="#dfd3be"/>' +
        '<text x="36" y="46" font-size="13.5" font-weight="700" fill="#4a3721">燕子风筝（9 只）</text>' +
        '<rect x="170" y="28" width="60" height="26" rx="6" fill="#d9ecff" stroke="#2f6ea5" stroke-width="2"/>' +
        '<text x="200" y="46" text-anchor="middle" font-size="13" font-weight="700" fill="#1e4f7a">9</text>' +
        '<text x="36" y="96" font-size="13.5" font-weight="700" fill="#4a3721">菱形风筝（已有 42 只）</text>' +
        '<rect x="170" y="78" width="280" height="26" rx="6" fill="#fde9c2" stroke="#c57b16" stroke-width="2"/>' +
        '<text x="310" y="96" text-anchor="middle" font-size="13" font-weight="700" fill="#8b540c">已有 42 只</text>';

      if (state === 'wrong42') {
        svg +=
          '<rect x="46" y="122" width="448" height="48" rx="10" fill="#fdecec" stroke="#d97b7b"/>' +
          '<text x="270" y="144" text-anchor="middle" font-size="14" font-weight="700" fill="#a12a2a">不对哦！题目说的是“燕子风筝只数的 5 倍”</text>' +
          '<text x="270" y="162" text-anchor="middle" font-size="12.5" fill="#7a3030">不是拿 42 × 5 ＝ 210，要把燕子风筝 9 只当成 1 份！</text>';
      } else if (state === 'base9' || state === 'done') {
        svg += '<text x="36" y="146" font-size="13.5" font-weight="700" fill="#215e3a">目标：9 只的 5 倍</text>';
        for (var i = 0; i < 5; i++) {
          svg += '<rect x="' + (170 + i * 60) + '" y="128" width="60" height="26" rx="5" fill="#e2f3e8" stroke="#2d7a4d" stroke-width="2"/>';
          svg += '<text x="' + (200 + i * 60) + '" y="146" text-anchor="middle" font-size="13" font-weight="700" fill="#215e3a">9</text>';
        }
        svg += '<text x="488" y="146" text-anchor="middle" font-size="13" font-weight="700" fill="#215e3a">＝45</text>';
        if (state === 'done') {
          svg +=
            '<rect x="450" y="78" width="20" height="26" rx="4" fill="#f9d2cf" stroke="#c44536" stroke-width="2" stroke-dasharray="3 2"/>' +
            '<text x="488" y="96" text-anchor="middle" font-size="13" font-weight="700" fill="#c44536">＋3 只</text>' +
            '<text x="270" y="176" text-anchor="middle" font-size="13.5" font-weight="700" fill="#c44536">9 × 5 ＝ 45（只），再补 45 － 42 ＝ 3（只）！</text>';
        }
      } else {
        svg += '<text x="270" y="150" text-anchor="middle" font-size="13.5" fill="#7a5f42">点下面按钮，先选出谁是“5 倍”的基准量！</text>';
      }

      svg += '</svg>';
      stage.innerHTML = svg;

      btns.innerHTML =
        '<button type="button" class="w-btn' + (state === 'wrong42' ? ' active' : '') + '" data-st="wrong42">把 42 只当基准乘 5？</button>' +
        '<button type="button" class="w-btn' + (state === 'base9' ? ' active' : '') + '" data-st="base9">选燕子风筝 9 只当基准</button>' +
        '<button type="button" class="w-btn' + (state === 'done' ? ' active' : '') + '" data-st="done">对比求差：45 － 42</button>';

      btns.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          state = b.getAttribute('data-st');
          render();
          if (state === 'wrong42') msg.textContent = '停！拿 42 × 5 会算出 210 只，读题要盯紧“是燕子风筝只数的 5 倍”！';
          if (state === 'base9') msg.textContent = '找准了！燕子风筝 9 只的 5 倍是 9 × 5 ＝ 45 只，再点「对比求差」看看差几只。';
          if (state === 'done') {
            msg.textContent = '45 － 42 ＝ 3 只！找准基准量，展台风筝数一下子就对齐啦！';
            markSolved(2);
          }
        });
      });
    }

    render();
  }

  /* ===== Widget 3: 黄金搭档与拆数乘法板 ===== */
  function initWidget3() {
    var stage = document.getElementById('w3Stage');
    var btns = document.getElementById('w3Btns');
    var msg = document.getElementById('w3Msg');
    if (!stage || !btns || !msg) return;

    var tab = 'm1'; // 'm1': 8x25, 'm2': 24x(72/8)
    var split = false;
    var doneTabs = {};

    function render() {
      var svg =
        '<svg viewBox="0 0 540 196" width="100%" role="img" aria-label="巧算与拆数乘法演示">' +
        '<rect x="8" y="8" width="524" height="180" rx="14" fill="#fbf7ef" stroke="#dfd3be"/>';

      if (tab === 'm1') {
        svg += '<text x="270" y="38" text-anchor="middle" font-size="18" font-weight="700" fill="#4a3721">8 × 25 ＝ ' + (split ? '200' : '？') + '</text>';
        if (!split) {
          for (var i = 0; i < 8; i++) {
            svg += '<rect x="' + (48 + i * 56) + '" y="68" width="46" height="44" rx="8" fill="#fde9c2" stroke="#c57b16" stroke-width="2"/>';
            svg += '<text x="' + (71 + i * 56) + '" y="95" text-anchor="middle" font-size="14" font-weight="700" fill="#7a4c0b">25</text>';
          }
          svg += '<text x="270" y="152" text-anchor="middle" font-size="13.5" fill="#7a5f42">点「分步拆解」，把 8 盒分成两组 4 盒看看！</text>';
        } else {
          // Group 1 (4 boxes = 100)
          svg += '<rect x="34" y="58" width="222" height="72" rx="12" fill="#e5f4ea" stroke="#2d7a4d" stroke-width="2"/>';
          svg += '<rect x="284" y="58" width="222" height="72" rx="12" fill="#e5f4ea" stroke="#2d7a4d" stroke-width="2"/>';
          for (var g = 0; g < 4; g++) {
            svg += '<rect x="' + (44 + g * 52) + '" y="68" width="44" height="32" rx="6" fill="#fffdf9" stroke="#2d7a4d"/>';
            svg += '<text x="' + (66 + g * 52) + '" y="89" text-anchor="middle" font-size="13" font-weight="700" fill="#215e3a">25</text>';
            svg += '<rect x="' + (294 + g * 52) + '" y="68" width="44" height="32" rx="6" fill="#fffdf9" stroke="#2d7a4d"/>';
            svg += '<text x="' + (316 + g * 52) + '" y="89" text-anchor="middle" font-size="13" font-weight="700" fill="#215e3a">25</text>';
          }
          svg += '<text x="145" y="121" text-anchor="middle" font-size="13" font-weight="700" fill="#215e3a">4 × 25 ＝ 100</text>';
          svg += '<text x="395" y="121" text-anchor="middle" font-size="13" font-weight="700" fill="#215e3a">4 × 25 ＝ 100</text>';
          svg += '<text x="270" y="164" text-anchor="middle" font-size="14.5" font-weight="700" fill="#c44536">100 ＋ 100 ＝ 200（不是 140！）</text>';
        }
      } else {
        svg += '<text x="270" y="38" text-anchor="middle" font-size="18" font-weight="700" fill="#4a3721">24 × (72 ÷ 8) ＝ ' + (split ? '216' : '？') + '</text>';
        if (!split) {
          svg +=
            '<rect x="110" y="64" width="320" height="58" rx="12" fill="#fffdf9" stroke="#e4d8c3"/>' +
            '<text x="270" y="99" text-anchor="middle" font-size="15" font-weight="700" fill="#5c4a35">先算括号：72 ÷ 8 ＝ 9 → 再算 24 × 9</text>' +
            '<text x="270" y="156" text-anchor="middle" font-size="13.5" fill="#7a5f42">点「分步拆解」，看清 24 × 9 的进位 3 加到哪一位！</text>';
        } else {
          svg +=
            '<rect x="44" y="58" width="206" height="54" rx="10" fill="#e2f0fa" stroke="#2f6ea5" stroke-width="2"/>' +
            '<text x="147" y="81" text-anchor="middle" font-size="13" fill="#1e4f7a">十位 20 × 9</text>' +
            '<text x="147" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#1e4f7a">＝ 180</text>' +
            '<text x="270" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#4a3721">＋</text>' +
            '<rect x="290" y="58" width="206" height="54" rx="10" fill="#fdeee8" stroke="#c44536" stroke-width="2"/>' +
            '<text x="393" y="81" text-anchor="middle" font-size="13" fill="#a12a2a">个位 4 × 9（进 3）</text>' +
            '<text x="393" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#a12a2a">＝ 36</text>' +
            '<rect x="96" y="128" width="348" height="42" rx="10" fill="#e5f4ea" stroke="#2d7a4d" stroke-width="2"/>' +
            '<text x="270" y="154" text-anchor="middle" font-size="15" font-weight="700" fill="#215e3a">180 ＋ 36 ＝ 216（18 个十加进位 3 ＝ 21 个十！）</text>';
        }
      }

      svg += '</svg>';
      stage.innerHTML = svg;

      btns.innerHTML =
        '<button type="button" class="w-btn' + (tab === 'm1' ? ' active' : '') + '" data-t="m1">看 8 × 25</button>' +
        '<button type="button" class="w-btn' + (tab === 'm2' ? ' active' : '') + '" data-t="m2">看 24 × (72 ÷ 8)</button>' +
        '<button type="button" class="w-btn" data-act="split">' + (split ? '收起拆解' : '分步拆解') + '</button>';

      btns.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          var t = b.getAttribute('data-t');
          if (t) {
            tab = t;
            split = false;
            msg.textContent = '已切换算式，点「分步拆解」查看巧算与进位过程。';
          } else {
            split = !split;
            if (split) {
              doneTabs[tab] = true;
              msg.textContent = tab === 'm1'
                ? '记住黄金搭档 4 × 25 ＝ 100，8 盒就是 2 个 100 ＝ 200 张！'
                : '先算 72 ÷ 8 ＝ 9，再算 24 × 9 ＝ 180 ＋ 36 ＝ 216，千万别漏加进位 3！';
              if (doneTabs.m1 && doneTabs.m2) markSolved(3);
            }
          }
          render();
        });
      });
    }

    render();
  }

  /* ===== Widget 4: 起飞前三关安检台 ===== */
  function initWidget4() {
    var stage = document.getElementById('w4Stage');
    var btns = document.getElementById('w4Btns');
    var msg = document.getElementById('w4Msg');
    if (!stage || !btns || !msg) return;

    var cards = {
      a: {
        label: '安检 1：口诀先除后加',
        title: '36 ＋ 24 ÷ 6',
        bad: '错写成 43（把 24÷6 错想成 7）',
        good: '四六二十四 → 24 ÷ 6 ＝ 4 → 36 ＋ 4 ＝ 40'
      },
      b: {
        label: '安检 2：盘秤补单位',
        title: '最大刻度 5（盘面印“千克”）',
        bad: '括号后没印单位，只填“5”不完整',
        good: '填完整：5千克（数字＋单位一起写）'
      },
      c: {
        label: '安检 3：列式并计算',
        title: '被减数 45，减数 16 ＋ 9',
        bad: '只列 45－(16＋9)，漏写“＝20”',
        good: '45 － (16 ＋ 9) ＝ 45 － 25 ＝ 20'
      }
    };

    var cur = 'a';
    var seen = { a: true };

    function render() {
      var c = cards[cur];
      stage.innerHTML =
        '<svg viewBox="0 0 540 190" width="100%" role="img" aria-label="' + c.label + '">' +
        '<rect x="8" y="8" width="524" height="174" rx="14" fill="#fbf7ef" stroke="#dfd3be"/>' +
        '<text x="270" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#4a3721">' + c.title + '</text>' +
        '<rect x="34" y="58" width="472" height="44" rx="10" fill="#fdecec" stroke="#d97b7b"/>' +
        '<text x="270" y="85" text-anchor="middle" font-size="13.5" font-weight="700" fill="#a12a2a">✗ 常见小坑：' + c.bad + '</text>' +
        '<rect x="34" y="114" width="472" height="50" rx="10" fill="#e5f4ea" stroke="#2d7a4d" stroke-width="2"/>' +
        '<text x="270" y="144" text-anchor="middle" font-size="14.5" font-weight="700" fill="#215e3a">✓ 规范过关：' + c.good + '</text>' +
        '</svg>';

      btns.innerHTML = Object.keys(cards).map(function (k) {
        return '<button type="button" class="w-btn' + (k === cur ? ' active' : '') + '" data-k="' + k + '">' + cards[k].label + '</button>';
      }).join('');

      btns.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          cur = b.getAttribute('data-k');
          seen[cur] = true;
          render();
          msg.textContent = cards[cur].good;
          if (Object.keys(seen).length === 3) markSolved(4);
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
