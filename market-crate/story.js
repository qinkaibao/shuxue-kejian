'use strict';
(() => {
  const byId = id => document.getElementById(id);

  function svgEl(tag, attrs, text) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs || {}).forEach(([k, v]) => el.setAttribute(k, v));
    if (text != null) el.textContent = text;
    return el;
  }

  // Widget 1: 8:00 clock obtuse angle, box nets, ID card decoding
  function setupNetBadge() {
    const box = byId('netBadge');
    const sketch = box.querySelector('.sketch');
    const note = box.querySelector('.note');
    const btns = box.querySelectorAll('[data-mode]');
    let mode = 'clock';

    function draw() {
      const svg = svgEl('svg', { viewBox: '0 0 360 156', role: 'img', 'aria-label': '八点钟面钝角、纸盒展开图与身份编码演示' });
      if (mode === 'clock') {
        const cx = 104, cy = 78, r = 52;
        svg.appendChild(svgEl('circle', { cx, cy, r, fill: '#fffaf0', stroke: '#8e3015', 'stroke-width': 2 }));
        // Sector from 8 o'clock (150 deg) clockwise to 12 o'clock (-90 deg) = 120 deg obtuse angle
        const a8 = 150 * Math.PI / 180;
        const x8 = cx + r * Math.cos(a8), y8 = cy + r * Math.sin(a8);
        svg.appendChild(svgEl('path', {
          d: `M ${cx} ${cy} L ${x8.toFixed(1)} ${y8.toFixed(1)} A ${r} ${r} 0 0 1 ${cx} ${cy - r} Z`,
          fill: '#f7c963', opacity: 0.78
        }));
        for (let i = 0; i < 12; i++) {
          const ang = (-90 + i * 30) * Math.PI / 180;
          const x1 = cx + (r - 5) * Math.cos(ang), y1 = cy + (r - 5) * Math.sin(ang);
          const x2 = cx + r * Math.cos(ang), y2 = cy + r * Math.sin(ang);
          svg.appendChild(svgEl('line', { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), stroke: '#8c6e4b', 'stroke-width': 1.4 }));
          if (i === 0 || i === 3 || i === 6 || i === 8 || i === 9) {
            const lx = cx + (r - 14) * Math.cos(ang), ly = cy + (r - 14) * Math.sin(ang) + 4;
            svg.appendChild(svgEl('text', { x: lx.toFixed(1), y: ly.toFixed(1), 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#1f2d38' }, i === 0 ? '12' : String(i)));
          }
        }
        // Minute hand at 12, Hour hand at 8
        svg.appendChild(svgEl('line', { x1: cx, y1: cy, x2: cx, y2: cy - r + 13, stroke: '#1f2d38', 'stroke-width': 2.6, 'stroke-linecap': 'round' }));
        svg.appendChild(svgEl('line', { x1: cx, y1: cy, x2: (cx + (r - 20) * Math.cos(a8)).toFixed(1), y2: (cy + (r - 20) * Math.sin(a8)).toFixed(1), stroke: '#9e3819', 'stroke-width': 3.2, 'stroke-linecap': 'round' }));
        svg.appendChild(svgEl('circle', { cx, cy, r: 3.5, fill: '#1f2d38' }));
        svg.appendChild(svgEl('text', { x: 252, y: 52, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: '#9e3819' }, '8:00 跨了 4 大格'));
        svg.appendChild(svgEl('text', { x: 252, y: 82, 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 750, fill: '#0b5f6c' }, '比直角（3 大格）更大'));
        svg.appendChild(svgEl('text', { x: 252, y: 110, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#1f2d38' }, '较小角是 钝角 ✓'));
        note.textContent = '9 点整（3 大格）是直角；8 点整时针和分针之间跨了 4 大格，开口比直角大，是钝角！';
      } else if (mode === 'net') {
        // Left: cube net (6 equal squares)
        svg.appendChild(svgEl('text', { x: 96, y: 24, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#0b5f6c' }, '6 个一样大的正方形 → 正方体'));
        const sq = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];
        sq.forEach(([c, r]) => {
          svg.appendChild(svgEl('rect', { x: 36 + c * 28, y: 38 + r * 28, width: 28, height: 28, fill: '#fce5b3', stroke: '#8e3015', 'stroke-width': 1.5 }));
        });
        svg.appendChild(svgEl('text', { x: 96, y: 142, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: '#574a3a' }, '六个面全等，折成正方体'));
        // Right: rectangular prism net
        svg.appendChild(svgEl('text', { x: 268, y: 24, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#9e3819' }, '夹着长方形面 → 长方体'));
        const rects = [
          [238, 42, 48, 22], [216, 64, 22, 34], [238, 64, 48, 34],
          [286, 64, 22, 34], [308, 64, 24, 34], [238, 98, 48, 22]
        ];
        rects.forEach(([x, y, w, h]) => {
          svg.appendChild(svgEl('rect', { x, y, width: w, height: h, fill: '#d8eef2', stroke: '#1c4b66', 'stroke-width': 1.5 }));
        });
        svg.appendChild(svgEl('text', { x: 268, y: 142, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: '#574a3a' }, '长短边配对，折成长方体'));
        note.textContent = '辨认立体纸盒展开图时，先看各个面是不是一样大的正方形，再看长方形对面能否配对合拢。';
      } else {
        svg.appendChild(svgEl('text', { x: 180, y: 24, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#1f2d38' }, '身份编码：xxxxxx 20170830 00 5 8'));
        const blocks = [
          { x: 18, w: 66, txt: 'xxxxxx', lbl: '前6位地址', fill: '#f1ece2', col: '#574a3a' },
          { x: 90, w: 120, txt: '20170830', lbl: '第7–14位生日', fill: '#fde8b8', col: '#8e3015' },
          { x: 216, w: 38, txt: '00', lbl: '顺序', fill: '#f1ece2', col: '#574a3a' },
          { x: 260, w: 40, txt: '5', lbl: '性别位', fill: '#d3eef2', col: '#0b5f6c' },
          { x: 306, w: 36, txt: '8', lbl: '校验', fill: '#f1ece2', col: '#574a3a' }
        ];
        blocks.forEach(b => {
          svg.appendChild(svgEl('rect', { x: b.x, y: 42, width: b.w, height: 38, rx: 7, fill: b.fill, stroke: '#b5a389', 'stroke-width': 1.4 }));
          svg.appendChild(svgEl('text', { x: b.x + b.w / 2, y: 66, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: b.col }, b.txt));
          svg.appendChild(svgEl('text', { x: b.x + b.w / 2, y: 98, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: b.col }, b.lbl));
        });
        svg.appendChild(svgEl('text', { x: 180, y: 126, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 750, fill: '#0b5f6c' }, '2017 年 8 月 30 日出生 · 倒数第 2 位是 5（单数＝男）'));
        note.textContent = '身份证号第 7 到 14 位是出生年月日，倒数第 2 位（第 17 位）单数表示男性，双数表示女性。';
      }
      sketch.replaceChildren(svg);
      btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    }

    btns.forEach(b => { b.onclick = () => { mode = b.dataset.mode; draw(); }; });
    draw();
  }

  // Widget 2: □41×3 boundary, 满400减50, 137-(64+66)
  function setupCrateCheckout() {
    const box = byId('crateCheckout');
    const sketch = box.querySelector('.sketch');
    const note = box.querySelector('.note');
    const btns = box.querySelectorAll('[data-view]');
    let view = 'd2';

    function draw() {
      const svg = svgEl('svg', { viewBox: '0 0 360 156', role: 'img', 'aria-label': '三位数乘一位数破千与满减账台演示' });
      if (view === 'd2' || view === 'd3') {
        const d = view === 'd2' ? 2 : 3;
        const prod = (d * 100 + 41) * 3;
        const over = prod >= 1000;
        svg.appendChild(svgEl('text', { x: 180, y: 24, 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 800, fill: '#1f2d38' },
          `${d}41 × 3 ＝ ${prod}（${over ? '四位数 · 破千啦！' : '三位数 · 没破千'}）`));
        const barW = Math.min(280, Math.round(prod / 1100 * 280));
        const x1000 = 40 + Math.round(1000 / 1100 * 280);
        svg.appendChild(svgEl('rect', { x: 40, y: 48, width: 280, height: 34, rx: 8, fill: '#f4eee2', stroke: '#c5b398', 'stroke-width': 1.4 }));
        svg.appendChild(svgEl('rect', { x: 40, y: 48, width: barW, height: 34, rx: 8, fill: over ? '#d96b43' : '#4a9aa8' }));
        svg.appendChild(svgEl('line', { x1: x1000, y1: 38, x2: x1000, y2: 92, stroke: '#9e3819', 'stroke-width': 2.2, 'stroke-dasharray': '4 3' }));
        svg.appendChild(svgEl('text', { x: x1000, y: 108, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#9e3819' }, '1000 分界线'));
        svg.appendChild(svgEl('text', { x: 180, y: 134, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#0b5f6c' },
          over ? `300×3＝900，再加 41×3＝123 → 1023 ≥ 1000` : `200×3＝600，再加 41×3＝123 → 723 ＜ 1000`));
        note.textContent = over
          ? '填 3 时百位 3×3＝9，加上十位 4×3＝12 进过来的 1 个百，变成 10 个百（1023），所以积是四位数最小填 3！'
          : '填 2 时 241×3＝723 还是三位数；再大一位填 3 就会破千，所以积是三位数最大填 2！';
      } else if (view === 'promo') {
        svg.appendChild(svgEl('text', { x: 180, y: 24, 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: '#8e3015' }, '满 400 元减 50 元 · 两步结算'));
        const cards = [
          { x: 18, w: 98, t1: '2 条裙子', t2: '169×2＝338元', bg: '#fce8c8' },
          { x: 130, w: 96, t1: '1 个编织包', t2: '＋ 109 元', bg: '#e3f2f5' },
          { x: 240, w: 102, t1: '原价 447 元', t2: '减 50 → 397元', bg: '#fde0d6' }
        ];
        cards.forEach(c => {
          svg.appendChild(svgEl('rect', { x: c.x, y: 42, width: c.w, height: 64, rx: 10, fill: c.bg, stroke: '#b99f7d', 'stroke-width': 1.4 }));
          svg.appendChild(svgEl('text', { x: c.x + c.w / 2, y: 68, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#1f2d38' }, c.t1));
          svg.appendChild(svgEl('text', { x: c.x + c.w / 2, y: 92, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 750, fill: '#9e3819' }, c.t2));
        });
        svg.appendChild(svgEl('text', { x: 180, y: 134, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#0b5f6c' }, '先算总价 447 ≥ 400 满足门槛，再减 50 得 397 元 ✓'));
        note.textContent = '169×2＋109＝447 元，达到“满 400 元”条件，立减 50 元，李阿姨实付 397 元！';
      } else {
        svg.appendChild(svgEl('text', { x: 180, y: 24, 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: '#1f2d38' }, '一共 137 件快递：先合算已送的 64＋66＝130 件'));
        svg.appendChild(svgEl('rect', { x: 24, y: 46, width: 146, height: 38, rx: 6, fill: '#f3c567', stroke: '#8e3015', 'stroke-width': 1.4 }));
        svg.appendChild(svgEl('text', { x: 97, y: 70, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#1f2d38' }, '上午 64 件'));
        svg.appendChild(svgEl('rect', { x: 172, y: 46, width: 150, height: 38, rx: 6, fill: '#7ec4cf', stroke: '#1c4b66', 'stroke-width': 1.4 }));
        svg.appendChild(svgEl('text', { x: 247, y: 70, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#1f2d38' }, '下午 66 件'));
        svg.appendChild(svgEl('rect', { x: 324, y: 46, width: 18, height: 38, rx: 4, fill: '#d96b43', stroke: '#8e3015', 'stroke-width': 1.4 }));
        svg.appendChild(svgEl('text', { x: 180, y: 112, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#9e3819' }, '137 － (64 ＋ 66) ＝ 137 － 130 ＝ 7 件 ✓'));
        svg.appendChild(svgEl('text', { x: 180, y: 136, 'text-anchor': 'middle', 'font-size': 12.5, fill: '#574a3a' }, '提醒：减号后的括号不能直接删掉，否则会错算成 137－64＋66！'));
        note.textContent = '上午和下午共送出 64＋66＝130 件，晚上还要再送 7 件。减号后面的括号一定要留住！';
      }
      sketch.replaceChildren(svg);
      btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
    }

    btns.forEach(b => { b.onclick = () => { view = b.dataset.view; draw(); }; });
    draw();
  }

  // Widget 3: Tanghulu 2 methods, 45m ribbon 4/5, extra-info filter
  function setupSkewerRibbon() {
    const box = byId('skewerRibbon');
    const sketch = box.querySelector('.sketch');
    const note = box.querySelector('.note');
    const btns = box.querySelectorAll('[data-tab]');
    let tab = 'skewer';

    function draw() {
      const svg = svgEl('svg', { viewBox: '0 0 360 156', role: 'img', 'aria-label': '糖葫芦双算法、45米彩带分数与多余条件筛选演示' });
      if (tab === 'skewer') {
        svg.appendChild(svgEl('text', { x: 180, y: 22, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#1f2d38' }, '每 8 颗穿 1 串：山楂 64 颗 vs 青提 48 颗'));
        // 8 red skewers
        for (let i = 0; i < 8; i++) {
          svg.appendChild(svgEl('rect', { x: 26 + i * 38, y: 36, width: 30, height: 24, rx: 6, fill: i >= 6 ? '#d94f3d' : '#f39887', stroke: '#8e3015', 'stroke-width': 1.3 }));
          svg.appendChild(svgEl('text', { x: 41 + i * 38, y: 52, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#fff' }, '8颗'));
        }
        // 6 green skewers
        for (let i = 0; i < 6; i++) {
          svg.appendChild(svgEl('rect', { x: 26 + i * 38, y: 68, width: 30, height: 24, rx: 6, fill: '#79b875', stroke: '#2c6b36', 'stroke-width': 1.3 }));
          svg.appendChild(svgEl('text', { x: 41 + i * 38, y: 84, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#fff' }, '8颗'));
        }
        svg.appendChild(svgEl('text', { x: 294, y: 84, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#9e3819' }, '多出 2 串！'));
        svg.appendChild(svgEl('text', { x: 180, y: 118, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 750, fill: '#0b5f6c' }, '方法一：64÷8 － 48÷8 ＝ 8 － 6 ＝ 2（串）'));
        svg.appendChild(svgEl('text', { x: 180, y: 140, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 750, fill: '#9e3819' }, '方法二：(64 － 48) ÷ 8 ＝ 16 ÷ 8 ＝ 2（串）'));
        note.textContent = '因为每串都是 8 颗，既可以先分别算串数再相减，也可以先算多出 16 颗再除以 8，都得 2 串！';
      } else if (tab === 'ribbon') {
        svg.appendChild(svgEl('text', { x: 180, y: 22, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#1f2d38' }, '45 米红彩带平均分成 5 份，每份 45÷5＝9 米'));
        for (let i = 0; i < 5; i++) {
          const fill = i === 0 ? '#f3b749' : (i < 4 ? '#d9534f' : '#faf6ee');
          const lbl = i === 0 ? '第1次 9m' : (i < 4 ? '第2次 9m' : '剩 9m');
          const tc = i === 4 ? '#6d5e4d' : '#fff';
          svg.appendChild(svgEl('rect', { x: 20 + i * 64, y: 40, width: 60, height: 48, rx: 7, fill, stroke: '#8e3015', 'stroke-width': 1.5 }));
          svg.appendChild(svgEl('text', { x: 50 + i * 64, y: 69, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: tc }, lbl));
        }
        svg.appendChild(svgEl('text', { x: 180, y: 116, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#9e3819' }, '两次共用去：1/5 ＋ 3/5 ＝ 4/5'));
        svg.appendChild(svgEl('text', { x: 180, y: 140, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#0b5f6c' }, '45 ÷ 5 × 4 ＝ 9 × 4 ＝ 36（米）✓'));
        note.textContent = '先算 1 份是 45÷5＝9 米，两次共用去 1＋3＝4 份，所以一共用去 9×4＝36 米！';
      } else {
        svg.appendChild(svgEl('text', { x: 180, y: 22, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#1f2d38' }, '问“矿泉水每人一瓶够吗”——只挑有用条件！'));
        const items = [
          { x: 16, y: 36, txt: '① 9箱矿泉水', ok: true },
          { x: 132, y: 36, txt: '② 4箱面包', ok: false },
          { x: 248, y: 36, txt: '③ 面包45元', ok: false },
          { x: 16, y: 74, txt: '④ 每箱24瓶', ok: true },
          { x: 132, y: 74, txt: '⑤ 共210人', ok: true },
          { x: 248, y: 74, txt: '⑥ 每箱56个', ok: false }
        ];
        items.forEach(it => {
          svg.appendChild(svgEl('rect', { x: it.x, y: it.y, width: 98, height: 28, rx: 7, fill: it.ok ? '#d7f0e6' : '#f2ece2', stroke: it.ok ? '#2c7a5b' : '#c6b8a2', 'stroke-width': 1.4 }));
          svg.appendChild(svgEl('text', { x: it.x + 49, y: it.y + 18, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 750, fill: it.ok ? '#155c40' : '#9c8f7d' }, it.txt));
        });
        svg.appendChild(svgEl('text', { x: 180, y: 126, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#0b5f6c' }, '用到 ①④⑤：9 × 24 ＝ 216 瓶 ＞ 210 人 → 够 ✓'));
        note.textContent = '关于面包的 ②③⑥ 都是多余条件；只用 ①④⑤ 算出 9×24＝216 瓶，比 210 人多，够喝！';
      }
      sketch.replaceChildren(svg);
      btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
    }

    btns.forEach(b => { b.onclick = () => { tab = b.dataset.tab; draw(); }; });
    draw();
  }

  // Widget 4: Two-tier book cart (38 & 18, move 11 -> 49 & 7, total 56 constant)
  function setupBookCart() {
    const box = byId('bookCart');
    const sketch = box.querySelector('.sketch');
    const note = box.querySelector('.note');
    const nextBtn = box.querySelector('.next');
    const allBtn = box.querySelector('.all');
    const againBtn = box.querySelector('.again');
    let step = 0; // 0: start (38, 18), 1: sum=56 & 8 parts, 2: target bottom=7 (56/8), 3: move 11 (49 vs 7 = 7x)

    function draw() {
      const svg = svgEl('svg', { viewBox: '0 0 360 162', role: 'img', 'aria-label': `双层书车搬书总数不变演示，当前第${step}步` });
      const topN = step < 3 ? 38 : 49;
      const botN = step < 3 ? 18 : 7;
      const titles = [
        '原来：第一层 38 本，第二层 18 本',
        '内部搬书总数不变：38 ＋ 18 ＝ 56 本（合起来 7＋1＝8 份）',
        '现在第二层留 1 份：56 ÷ 8 ＝ 7 本',
        '从第二层搬走 18 － 7 ＝ 11 本 → 49 本是 7 本的 7 倍 ✓'
      ];
      svg.appendChild(svgEl('text', { x: 180, y: 20, 'text-anchor': 'middle', 'font-size': 12.8, 'font-weight': 800, fill: '#1f2d38' }, titles[step]));

      // Top shelf bar
      svg.appendChild(svgEl('text', { x: 22, y: 54, 'font-size': 12.5, 'font-weight': 800, fill: '#8e3015' }, '第一层'));
      const topW = Math.round(topN / 56 * 250);
      svg.appendChild(svgEl('rect', { x: 74, y: 36, width: topW, height: 28, rx: 6, fill: '#e89b48', stroke: '#8e3015', 'stroke-width': 1.5 }));
      if (step === 3) {
        for (let k = 1; k < 7; k++) {
          const lx = 74 + Math.round((k * 7) / 56 * 250);
          svg.appendChild(svgEl('line', { x1: lx, y1: 36, x2: lx, y2: 64, stroke: '#fff5e0', 'stroke-width': 1.4, 'stroke-dasharray': '2 2' }));
        }
      }
      svg.appendChild(svgEl('text', { x: 82 + topW, y: 55, 'font-size': 13, 'font-weight': 800, fill: '#8e3015' }, `${topN} 本`));

      // Bottom shelf bar
      svg.appendChild(svgEl('text', { x: 22, y: 98, 'font-size': 12.5, 'font-weight': 800, fill: '#0b5f6c' }, '第二层'));
      const botW = Math.round(botN / 56 * 250);
      svg.appendChild(svgEl('rect', { x: 74, y: 80, width: botW, height: 28, rx: 6, fill: '#4f9aa8', stroke: '#1c4b66', 'stroke-width': 1.5 }));
      if (step === 2) {
        const keepW = Math.round(7 / 56 * 250);
        svg.appendChild(svgEl('line', { x1: 74 + keepW, y1: 76, x2: 74 + keepW, y2: 112, stroke: '#9e3819', 'stroke-width': 2, 'stroke-dasharray': '3 2' }));
      }
      svg.appendChild(svgEl('text', { x: 82 + botW, y: 99, 'font-size': 13, 'font-weight': 800, fill: '#0b5f6c' }, `${botN} 本`));

      // Constant sum badge
      svg.appendChild(svgEl('rect', { x: 64, y: 122, width: 232, height: 28, rx: 14, fill: '#fff1d2', stroke: '#e09b2d', 'stroke-width': 1.4 }));
      svg.appendChild(svgEl('text', { x: 180, y: 141, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#8e3015' },
        `两层总数恒为：${topN} ＋ ${botN} ＝ 56 本`));

      sketch.replaceChildren(svg);
      const msgs = [
        '先在心里猜一猜要从第二层搬几本，再点“搬下一步”看总数不变的妙招！',
        '第一步：先算总数 38＋18＝56 本；目标变成 7 倍，两层合起来就是 7＋1＝8 份。',
        '第二步：每份（现在第二层）＝ 56 ÷ 8 ＝ 7 本，第二层原来有 18 本，只需要留 7 本！',
        '第三步：搬走 18 － 7 ＝ 11 本到第一层。验算：第一层 38＋11＝49 本，49 ÷ 7 ＝ 7 倍！'
      ];
      note.textContent = msgs[step];
      nextBtn.disabled = step >= 3;
      allBtn.disabled = step >= 3;
      againBtn.disabled = step === 0;
    }

    nextBtn.onclick = () => { if (step < 3) { step += 1; draw(); } };
    allBtn.onclick = () => { step = 3; draw(); };
    againBtn.onclick = () => { step = 0; draw(); };
    draw();
  }

  function formatFractions() {
    document.querySelectorAll('.leaf b, .finish b').forEach(b => {
      b.innerHTML = b.innerHTML.replace(/(\d+)\/(\d+)/g, '<span class="frac" role="img" aria-label="$2分之$1"><span>$1</span><span>$2</span></span>');
    });
  }

  setupNetBadge();
  setupCrateCheckout();
  setupSkewerRibbon();
  setupBookCart();
  formatFractions();

  SiteNav.mount({
    title: '元旦集市的青铜货箱',
    pageId: 'market-crate',
    reading: true,
    dir: '../index.html',
    progress: () => {
      const chapter = Array.from(document.querySelectorAll('h2.chap')).filter(h => h.getBoundingClientRect().top <= 240).length;
      return '第 ' + Math.max(1, chapter) + ' / 4 章';
    }
  });

  const big = document.createElement('button');
  big.type = 'button';
  big.id = 'big';
  big.className = 'sn-btn';
  big.textContent = '大字阅读';
  big.setAttribute('aria-label', '大字阅读');
  big.setAttribute('aria-pressed', 'false');
  byId('snMap').textContent = '章节';
  byId('snMap').after(big);
  big.onclick = () => {
    big.setAttribute('aria-pressed', document.body.classList.toggle('large-text'));
    window.dispatchEvent(new Event('resize'));
  };
  window.dispatchEvent(new Event('resize'));
})();
