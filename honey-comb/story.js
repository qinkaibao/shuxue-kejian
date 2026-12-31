'use strict';
(() => {
  const byId = id => document.getElementById(id);

  function svgEl(tag, attrs, text) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs || {}).forEach(([k, v]) => el.setAttribute(k, v));
    if (text != null) el.textContent = text;
    return el;
  }

  // Widget 1: Hexagonal honey tray (4/6, 6/6=1) + 12-hour clock (6/12)
  function setupTrayClock() {
    const box = byId('trayClock');
    const sketch = box.querySelector('.sketch');
    const note = box.querySelector('.note');
    const btns = box.querySelectorAll('[data-mode]');
    let mode = 'tray4';

    function draw() {
      const svg = svgEl('svg', { viewBox: '0 0 360 156', role: 'img', 'aria-label': '六角蜜盘与挂钟分数演示' });
      if (mode === 'tray4' || mode === 'tray6') {
        const filled = mode === 'tray6' ? 6 : 4;
        const cx = 112, cy = 78, r = 52;
        const pts = [];
        for (let i = 0; i < 6; i++) {
          const ang = (-90 + i * 60) * Math.PI / 180;
          pts.push([cx + r * Math.cos(ang), cy + r * Math.sin(ang)]);
        }
        for (let i = 0; i < 6; i++) {
          const p1 = pts[i], p2 = pts[(i + 1) % 6];
          const on = i < filled;
          svg.appendChild(svgEl('polygon', {
            points: `${cx},${cy} ${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`,
            fill: on ? '#f4b942' : '#f7f1e3',
            stroke: '#8c5319',
            'stroke-width': 1.6
          }));
        }
        svg.appendChild(svgEl('text', { x: 252, y: 54, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: '#1d3540' },
          filled === 6 ? '装满 6 格 ＝ 6/6 ＝ 1' : '装满 4 格 ＝ 4/6'));
        svg.appendChild(svgEl('text', { x: 252, y: 82, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 650, fill: '#0b5f6c' },
          filled === 6 ? '6 个 1/6 合起来是整整 1 盘' : '平均分 6 格，里面有 4 个 1/6'));
        svg.appendChild(svgEl('text', { x: 252, y: 110, 'text-anchor': 'middle', 'font-size': 13, fill: '#6d5d4b' },
          filled === 6 ? '分子分母相等，正好等于 1 ✓' : '还空着 2 格（也就是 2/6）'));
        note.textContent = filled === 6
          ? '6 个 1/6 合起来就是 6/6 ＝ 1，一整盘槐花蜜装得满满当当！'
          : '六角木盘平均分成 6 格，装满 4 格占整盘的 4/6，读作“六分之四”。';
      } else {
        const cx = 108, cy = 78, r = 52;
        svg.appendChild(svgEl('circle', { cx, cy, r, fill: '#fffaf0', stroke: '#8c5319', 'stroke-width': 2 }));
        // Right half (12 to 6 = 6/12)
        svg.appendChild(svgEl('path', {
          d: `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} Z`,
          fill: '#f7ca65',
          opacity: 0.85
        }));
        for (let i = 0; i < 12; i++) {
          const ang = (-90 + i * 30) * Math.PI / 180;
          const x2 = cx + r * Math.cos(ang), y2 = cy + r * Math.sin(ang);
          svg.appendChild(svgEl('line', {
            x1: cx, y1: cy, x2: x2.toFixed(1), y2: y2.toFixed(1),
            stroke: '#b59a74', 'stroke-width': 1, 'stroke-dasharray': '2 2'
          }));
          if (i % 3 === 0) {
            const label = i === 0 ? '12' : String(i);
            const lx = cx + (r - 12) * Math.cos(ang), ly = cy + (r - 12) * Math.sin(ang) + 4;
            svg.appendChild(svgEl('text', { x: lx.toFixed(1), y: ly.toFixed(1), 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 800, fill: '#1d3540' }, label));
          }
        }
        svg.appendChild(svgEl('line', { x1: cx, y1: cy, x2: cx, y2: cy - r + 14, stroke: '#1d3540', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
        svg.appendChild(svgEl('line', { x1: cx, y1: cy, x2: cx, y2: cy + r - 10, stroke: '#9a441a', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
        svg.appendChild(svgEl('circle', { cx, cy, r: 3.5, fill: '#1d3540' }));
        svg.appendChild(svgEl('text', { x: 256, y: 54, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 800, fill: '#9a441a' }, '12 大格里走过 6 格'));
        svg.appendChild(svgEl('text', { x: 256, y: 84, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#0b5f6c' }, '占整个钟面的 6/12 ✓'));
        svg.appendChild(svgEl('text', { x: 256, y: 112, 'text-anchor': 'middle', 'font-size': 12.5, fill: '#6d5d4b' }, '不是 1/6，分母要看总格数 12！'));
        note.textContent = '钟面一圈平均分成 12 大格，分针从 12 转到 6 经过了 6 大格，占整个钟面的 6/12！';
      }
      sketch.replaceChildren(svg);
      btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    }

    btns.forEach(b => { b.onclick = () => { mode = b.dataset.mode; draw(); }; });
    draw();
  }

  // Widget 2: Cake & hexagonal biscuit fraction comparison
  function setupCakeCompare() {
    const box = byId('cakeCompare');
    const sketch = box.querySelector('.sketch');
    const note = box.querySelector('.note');
    const btns = box.querySelectorAll('[data-pair]');
    let pair = 'unit';

    const pairs = {
      unit: {
        lNum: 1, lDen: 4, rNum: 1, rDen: 6, sym: '＞',
        title: '同分子（都是 1 份）：1/4 ＞ 1/6',
        msg: '同样大的松糕，平均分成 4 份的 1 块，明显比分成 6 份的 1 块宽得多！所以 1/4 ＞ 1/6。'
      },
      sameDen: {
        lNum: 3, lDen: 5, rNum: 2, rDen: 5, sym: '＞',
        title: '同分母（每份一样大）：3/5 ＞ 2/5',
        msg: '都平均分成 5 份时，每份大小相同，拿 3 份肯定比拿 2 份多，所以 3/5 ＞ 2/5。'
      },
      sameNum: {
        lNum: 2, lDen: 6, rNum: 2, rDen: 3, sym: '＜',
        title: '同分子（都是 2 份）：2/6 ＜ 2/3',
        msg: '同样都取 2 份，6 等分的每份只有 3 等分的一半大，所以 2/6 ＜ 2/3！'
      },
      whole: {
        lNum: 5, lDen: 5, rNum: 6, rDen: 6, sym: '＝',
        title: '整块全拿走：5/5 ＝ 6/6 ＝ 1',
        msg: '不管切成 5 份全拿走，还是切成 6 份全拿走，都是整整 1 块饼，所以 5/5 ＝ 6/6！'
      }
    };

    function drawBar(svg, x, y, w, h, num, den, fillCol, label) {
      svg.appendChild(svgEl('rect', { x, y, width: w, height: h, rx: 6, fill: '#faf6ee', stroke: '#8c5319', 'stroke-width': 1.5 }));
      const segW = w / den;
      for (let i = 0; i < den; i++) {
        if (i < num) {
          svg.appendChild(svgEl('rect', {
            x: (x + i * segW + 0.8).toFixed(1), y: y + 0.8,
            width: Math.max(1, segW - 1.6).toFixed(1), height: h - 1.6,
            fill: fillCol
          }));
        }
        if (i > 0) {
          svg.appendChild(svgEl('line', {
            x1: (x + i * segW).toFixed(1), y1: y,
            x2: (x + i * segW).toFixed(1), y2: y + h,
            stroke: '#8c5319', 'stroke-width': 1.3
          }));
        }
      }
      svg.appendChild(svgEl('text', { x: x + w + 14, y: y + h / 2 + 5, 'font-size': 15, 'font-weight': 800, fill: '#1d3540' }, label));
    }

    function draw() {
      const p = pairs[pair];
      const svg = svgEl('svg', { viewBox: '0 0 360 144', role: 'img', 'aria-label': p.title });
      svg.appendChild(svgEl('text', { x: 180, y: 22, 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: '#9a441a' }, p.title));
      drawBar(svg, 24, 38, 252, 34, p.lNum, p.lDen, '#f2b84b', `${p.lNum}/${p.lDen}`);
      drawBar(svg, 24, 86, 252, 34, p.rNum, p.rDen, '#69b0c7', `${p.rNum}/${p.rDen}`);
      svg.appendChild(svgEl('text', { x: 180, y: 138, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 650, fill: '#574a3a' },
        `两条同样长，直接看涂色长度：${p.lNum}/${p.lDen} ${p.sym} ${p.rNum}/${p.rDen}`));
      sketch.replaceChildren(svg);
      note.textContent = p.msg;
      btns.forEach(b => b.setAttribute('aria-pressed', b.dataset.pair === pair));
    }

    btns.forEach(b => { b.onclick = () => { pair = b.dataset.pair; draw(); }; });
    draw();
  }

  // Widget 3: 7-pane greenhouse window painting (1 - 2/7 - 4/7 = 1/7)
  function setupWindowPaint() {
    const box = byId('windowPaint');
    const sketch = box.querySelector('.sketch');
    const note = box.querySelector('.note');
    const nextBtn = box.querySelector('.next');
    const allBtn = box.querySelector('.all');
    const againBtn = box.querySelector('.again');
    let step = 0; // 0=blank, 1=Lin 2/7, 2=Ayuan +4/7 (=6/7), 3=Xiaomei last 1/7

    function draw() {
      const svg = svgEl('svg', { viewBox: '0 0 360 144', role: 'img', 'aria-label': `七格花窗刷漆演示，当前第${step}步` });
      svg.appendChild(svgEl('text', { x: 180, y: 20, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#1d3540' },
        '整面花窗 ＝ 1 ＝ 7/7（平均分成 7 个竖格）'));
      const startX = 24, w = 44.5, h = 68, y = 32;
      for (let i = 0; i < 7; i++) {
        let fill = '#f4f8fa';
        let lbl = '空';
        if (step >= 1 && i < 2) { fill = '#8bc4df'; lbl = '林'; }
        if (step >= 2 && i >= 2 && i < 6) { fill = '#f4c762'; lbl = '远'; }
        if (step >= 3 && i === 6) { fill = '#7bc49f'; lbl = '美'; }
        const gx = startX + i * w;
        svg.appendChild(svgEl('rect', {
          x: gx.toFixed(1), y, width: (w - 3).toFixed(1), height: h, rx: 6,
          fill, stroke: '#5d4a36', 'stroke-width': 1.6
        }));
        svg.appendChild(svgEl('text', {
          x: (gx + (w - 3) / 2).toFixed(1), y: y + 40,
          'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#1d3540'
        }, lbl));
      }
      const formula = [
        '整面花窗还没刷：1 ＝ 7/7',
        '林阿姨先刷 2 格：已刷 2/7，还剩 5/7',
        '阿远再刷 4 格：合刷 2/7 ＋ 4/7 ＝ 6/7',
        '小美刷最后 1 格：1 － 6/7 ＝ 7/7 － 6/7 ＝ 1/7 ✓'
      ][step];
      svg.appendChild(svgEl('text', { x: 180, y: 126, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: step === 3 ? '#006351' : '#9a441a' }, formula));
      sketch.replaceChildren(svg);

      const msgs = [
        '点“刷下一步”，看看林阿姨和阿远刷完后，还剩几格给小美！',
        '林阿姨刷了左边 2 格，占整面窗的 2/7。',
        '阿远接着刷了 4 格，两人一共刷了 2/7 ＋ 4/7 ＝ 6/7，还剩 1 格没刷。',
        '把 1 变成 7/7：7/7 － 2/7 － 4/7 ＝ 1/7，最后 1 格正好归小美刷完！'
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

  // Widget 4: 15 garden markers -> 5 groups of 3 -> 2/5 butterfly (6), remaining 3/5 ladybug (9)
  function setupMarkerGroups() {
    const box = byId('markerGroups');
    const sketch = box.querySelector('.sketch');
    const note = box.querySelector('.note');
    const nextBtn = box.querySelector('.next');
    const allBtn = box.querySelector('.all');
    const againBtn = box.querySelector('.again');
    let step = 0; // 0=15 ungrouped, 1=5 groups of 3, 2=2/5 butterfly (6), 3=3/5 ladybug (9)

    function draw() {
      const svg = svgEl('svg', { viewBox: '0 0 360 154', role: 'img', 'aria-label': `十五枚花田标牌分组演示，当前第${step}步` });
      const title = [
        '木盘里一共有 15 枚木雕标牌',
        '按分母 5 平均分成 5 组，每组 15 ÷ 5 ＝ 3 枚',
        '左边 2 组（2/5）是蝴蝶：3 × 2 ＝ 6 枚',
        '剩下 3 组（3/5）是瓢虫：15 － 6 ＝ 9 枚 ✓'
      ][step];
      svg.appendChild(svgEl('text', { x: 180, y: 20, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#1d3540' }, title));

      for (let g = 0; g < 5; g++) {
        const gx = 15 + g * 68;
        const isButt = step >= 2 && g < 2;
        const isLady = step >= 3 && g >= 2;
        if (step >= 1) {
          svg.appendChild(svgEl('rect', {
            x: gx, y: 32, width: 60, height: 86, rx: 10,
            fill: isButt ? '#fff3d1' : (isLady ? '#fde8e2' : '#f7f3ea'),
            stroke: isButt ? '#d48d1f' : (isLady ? '#c2412c' : '#c6b8a2'),
            'stroke-width': (isButt || isLady) ? 2 : 1.3
          }));
        }
        for (let r = 0; r < 3; r++) {
          const cy = 49 + r * 26;
          const cx = gx + 30;
          const fill = isButt ? '#f2b84b' : (isLady ? '#d9534f' : '#8c9ea8');
          svg.appendChild(svgEl('circle', { cx, cy, r: 9.5, fill, stroke: '#1d3540', 'stroke-width': 1.2 }));
          const tag = isButt ? '蝶' : (isLady ? '瓢' : '牌');
          svg.appendChild(svgEl('text', { x: cx, y: cy + 4, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#fff' }, tag));
        }
        if (step >= 1) {
          svg.appendChild(svgEl('text', {
            x: gx + 30, y: 136, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700,
            fill: isButt ? '#9a5b08' : (isLady ? '#a32a18' : '#6d6254')
          }, isButt ? '蝴蝶3枚' : (isLady ? '瓢虫3枚' : `第${g + 1}组`)));
        }
      }

      sketch.replaceChildren(svg);
      const msgs = [
        '先在心里算一算，再点“下一步分组”，看看 15 枚怎么分！',
        '按分母 5 平均分成 5 组，每组正好有 15 ÷ 5 ＝ 3 枚。',
        '蝴蝶占 2/5，也就是 2 组，共有 3 × 2 ＝ 6 枚。注意：题目问的是瓢虫哦！',
        '剩下的 3 组（3/5）全是瓢虫：15 － 6 ＝ 9 枚（或者 3 × 3 ＝ 9 枚）！'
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

  setupTrayClock();
  setupCakeCompare();
  setupWindowPaint();
  setupMarkerGroups();
  formatFractions();

  SiteNav.mount({
    title: '山谷蜂场的六角蜜盘',
    pageId: 'honey-comb',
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
