'use strict';
(() => {
  const byId = id => document.getElementById(id);

  function svgEl(tag, attrs, text) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs || {}).forEach(([k, v]) => el.setAttribute(k, v));
    if (text != null) el.textContent = text;
    return el;
  }

  function setupBrackets() {
    const box = byId('brackets');
    const sketch = box.querySelector('.sketch');
    const note = box.querySelector('.note');
    const modeBtns = box.querySelectorAll('[data-mode]');
    const lockRow = byId('lockBtns');
    const lockBtns = lockRow.querySelectorAll('[data-val]');
    let mode = 'no-paren';
    let lockVal = null;

    function draw() {
      const svg = svgEl('svg', { viewBox: '0 0 360 128', role: 'img', 'aria-label': '运算顺序与密码扣演示' });
      if (mode === 'no-paren') {
        svg.appendChild(svgEl('rect', { x: 18, y: 14, width: 324, height: 100, rx: 12, fill: '#fffaf0', stroke: '#dfd2bc' }));
        svg.appendChild(svgEl('text', { x: 180, y: 44, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#1d3540' }, '6 ＋ 3 × 5'));
        svg.appendChild(svgEl('rect', { x: 170, y: 24, width: 56, height: 26, rx: 6, fill: 'none', stroke: '#9a441a', 'stroke-width': 2 }));
        svg.appendChild(svgEl('text', { x: 180, y: 74, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#9a441a' }, '先算乘法：3 × 5 ＝ 15'));
        svg.appendChild(svgEl('text', { x: 180, y: 100, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#0b5f6c' }, '再算加法：6 ＋ 15 ＝ 21（少算了大铜珠！）'));
        note.textContent = '没有小括号时，先算乘法再算加法，结果只有 21 颗。';
      } else if (mode === 'with-paren') {
        svg.appendChild(svgEl('rect', { x: 18, y: 14, width: 324, height: 100, rx: 12, fill: '#eef7f8', stroke: '#9ec4ce' }));
        svg.appendChild(svgEl('text', { x: 180, y: 44, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#1d3540' }, '(6 ＋ 3) × 5'));
        svg.appendChild(svgEl('rect', { x: 125, y: 24, width: 68, height: 26, rx: 6, fill: 'none', stroke: '#0b5f6c', 'stroke-width': 2 }));
        svg.appendChild(svgEl('text', { x: 180, y: 74, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#0b5f6c' }, '先算括号里：6 ＋ 3 ＝ 9（一条音轨）'));
        svg.appendChild(svgEl('text', { x: 180, y: 100, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#9a441a' }, '再乘 5 条：9 × 5 ＝ 45 颗 ✓'));
        note.textContent = '添上小括号后先算加法，5 条音轨一共 45 颗铜珠，正好配齐！';
      } else {
        svg.appendChild(svgEl('rect', { x: 18, y: 14, width: 324, height: 100, rx: 12, fill: '#fff8ea', stroke: '#dfbe82' }));
        const shown = lockVal == null ? '□' : String(lockVal);
        const sum = lockVal == null ? '？' : String(lockVal + 4);
        const prod = lockVal == null ? '？' : String(6 * (lockVal + 4));
        const ok = lockVal === 4;
        svg.appendChild(svgEl('text', { x: 180, y: 44, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 800, fill: '#1d3540' }, `6 × (${shown} ＋ 4) ＝ ${prod}`));
        svg.appendChild(svgEl('text', { x: 180, y: 74, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 700, fill: '#0b5f6c' }, `目标：6 × 8 ＝ 48，所以括号里 (${shown} ＋ 4) ＝ ${sum}`));
        svg.appendChild(svgEl('text', { x: 180, y: 100, 'text-anchor': 'middle', 'font-size': 14.5, 'font-weight': 800, fill: ok ? '#006351' : '#9a441a' },
          lockVal == null ? '点下面按钮试试把数字放进 □ 里！' : (ok ? '咔嗒！6 × (4 ＋ 4) ＝ 48，密码扣打开啦 ✓' : `6 × ${sum} ＝ ${prod}，不等于 48，再换一个数试试！`)));
        note.textContent = lockVal == null
          ? '先想“6 乘几等于 48”，再推 □ ＋ 4 应该等于几。'
          : (ok ? '对了！因为 6 × 8 ＝ 48，所以 □ ＋ 4 ＝ 8，□ ＝ 4。' : `放进 ${lockVal} 时结果是 ${prod}，离 48 还有点距离，再试试！`);
      }
      sketch.replaceChildren(svg);
      modeBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
      lockRow.hidden = mode !== 'lock';
      lockBtns.forEach(b => b.setAttribute('aria-pressed', String(lockVal) === b.dataset.val));
    }

    modeBtns.forEach(b => { b.onclick = () => { mode = b.dataset.mode; draw(); }; });
    lockBtns.forEach(b => { b.onclick = () => { lockVal = Number(b.dataset.val); draw(); }; });
    draw();
  }

  function setupBerries() {
    const box = byId('berries');
    const sketch = box.querySelector('.sketch');
    const note = box.querySelector('.note');
    const nextBtn = box.querySelector('.next');
    const allBtn = box.querySelector('.all');
    const againBtn = box.querySelector('.again');
    let takenGroups = 0;

    function draw() {
      const svg = svgEl('svg', { viewBox: '0 0 360 132', role: 'img', 'aria-label': `16颗蓝莓平均分成8份，已舀出${takenGroups}份共${takenGroups * 2}颗` });
      svg.appendChild(svgEl('text', { x: 180, y: 20, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: '#1d3540' }, '16 颗蓝莓平均分成 8 份（每份 16 ÷ 8 ＝ 2 颗）'));
      for (let g = 0; g < 8; g++) {
        const gx = 16 + g * 42;
        const active = g < takenGroups;
        svg.appendChild(svgEl('rect', {
          x: gx, y: 32, width: 36, height: 64, rx: 8,
          fill: active ? '#e5f2f7' : '#faf6ee',
          stroke: active ? '#0b5f6c' : '#d8ccb8',
          'stroke-width': active ? 2 : 1.2
        }));
        [48, 76].forEach(cy => {
          svg.appendChild(svgEl('circle', {
            cx: gx + 18, cy, r: 9.5,
            fill: active ? '#2b508c' : '#6c7c99',
            stroke: active ? '#182f57' : '#4a5870',
            'stroke-width': 1.2
          }));
          svg.appendChild(svgEl('circle', { cx: gx + 15, cy: cy - 3, r: 2.3, fill: '#c8dcff', opacity: active ? 0.9 : 0.45 }));
        });
        svg.appendChild(svgEl('text', {
          x: gx + 18, y: 112, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700,
          fill: active ? '#0b5f6c' : '#7b6f5d'
        }, `第${g + 1}份`));
      }
      sketch.replaceChildren(svg);
      const count = takenGroups * 2;
      if (takenGroups === 0) {
        note.textContent = '16 颗蓝莓已经平均分成了 8 份，每份 2 颗。点“再舀 1 份”开始舀蓝莓吧！';
      } else if (takenGroups < 3) {
        note.textContent = `已经舀出 ${takenGroups} 份（${takenGroups}/8），一共 ${count} 颗，再继续舀到 3/8 吧！`;
      } else {
        note.textContent = `舀出 3 份（3/8）啦！16 ÷ 8 × 3 ＝ 6 颗蓝莓，碗里还剩 10 颗（5/8）。`;
      }
      nextBtn.disabled = takenGroups >= 3;
      allBtn.disabled = takenGroups >= 3;
      againBtn.disabled = takenGroups === 0;
    }

    nextBtn.onclick = () => { if (takenGroups < 3) { takenGroups += 1; draw(); } };
    allBtn.onclick = () => { takenGroups = 3; draw(); };
    againBtn.onclick = () => { takenGroups = 0; draw(); };
    draw();
  }

  function setupVertical() {
    const box = byId('vertical');
    const sketch = box.querySelector('.sketch');
    const note = box.querySelector('.note');
    const nextBtn = box.querySelector('.next');
    const allBtn = box.querySelector('.all');
    const againBtn = box.querySelector('.again');
    let step = 0;

    function draw() {
      const svg = svgEl('svg', { viewBox: '0 0 360 156', role: 'img', 'aria-label': '141乘6竖式分步拆解图' });
      // Left: vertical calculation box
      svg.appendChild(svgEl('rect', { x: 18, y: 12, width: 132, height: 132, rx: 12, fill: '#fffaf0', stroke: '#dfd2bc' }));
      svg.appendChild(svgEl('text', { x: 56, y: 44, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: step === 3 ? '#9a441a' : '#1d3540' }, '1'));
      svg.appendChild(svgEl('text', { x: 86, y: 44, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: step === 2 ? '#0b5f6c' : '#1d3540' }, '4'));
      svg.appendChild(svgEl('text', { x: 116, y: 44, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: step === 1 ? '#0b5f6c' : '#1d3540' }, '1'));
      svg.appendChild(svgEl('text', { x: 34, y: 78, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: '#1d3540' }, '×'));
      svg.appendChild(svgEl('text', { x: 116, y: 78, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 800, fill: '#1d3540' }, '6'));
      if (step >= 2) {
        svg.appendChild(svgEl('text', { x: 68, y: 84, 'text-anchor': 'middle', 'font-size': 13.5, 'font-weight': 800, fill: '#b83c14' }, '2'));
      }
      svg.appendChild(svgEl('line', { x1: 28, y1: 92, x2: 138, y2: 92, stroke: '#1d3540', 'stroke-width': 2 }));
      if (step >= 1) {
        svg.appendChild(svgEl('text', { x: 116, y: 124, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: step === 1 ? '#0b5f6c' : '#1d3540' }, '6'));
      }
      if (step >= 2) {
        svg.appendChild(svgEl('text', { x: 86, y: 124, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: step === 2 ? '#0b5f6c' : '#1d3540' }, '4'));
      }
      if (step >= 3) {
        svg.appendChild(svgEl('text', { x: 56, y: 124, 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 800, fill: '#9a441a' }, '8'));
      }

      // Right: place-value explanation rows
      const rows = [
        { y: 14, on: step >= 1, bg: '#eef7f8', bd: '#7fb0bd', title: '① 个位：1 × 6 ＝ 6', sub: '表示 6 个一，写在个位' },
        { y: 58, on: step >= 2, bg: '#fff3da', bd: '#d89b32', title: '② 十位：40 × 6 ＝ 240', sub: '十位写 4，向百位进小 2（＝ 200）' },
        { y: 102, on: step >= 3, bg: '#fdece4', bd: '#c5673d', title: '③ 百位：100 × 6 ＋ 200 ＝ 800', sub: '所以“8”表示 100 × 6 ＋ 200！' }
      ];
      rows.forEach(r => {
        svg.appendChild(svgEl('rect', {
          x: 164, y: r.y, width: 180, height: 38, rx: 8,
          fill: r.on ? r.bg : '#f6f3ec',
          stroke: r.on ? r.bd : '#ddd3c1',
          'stroke-width': r.on ? 1.5 : 1
        }));
        svg.appendChild(svgEl('text', { x: 174, y: r.y + 16, 'font-size': 12.2, 'font-weight': 800, fill: r.on ? '#1d3540' : '#9c9284' }, r.title));
        svg.appendChild(svgEl('text', { x: 174, y: r.y + 31, 'font-size': 10.8, 'font-weight': 600, fill: r.on ? '#6e3a1c' : '#b2a898' }, r.sub));
      });

      sketch.replaceChildren(svg);
      const msgs = [
        '点“算下一位”，从个位开始一步步拆开 141 × 6。',
        '个位：1 × 6 ＝ 6，写在个位上。接着算十位！',
        '十位：40 × 6 ＝ 240，十位写 4，向百位进小 2——这个小 2 代表 200！',
        '百位：100 × 6 ＋ 200 ＝ 800，所以得数里的“8”表示 100 × 6 ＋ 200！'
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

  function setupApprox() {
    const box = byId('approx');
    const sketch = box.querySelector('.sketch');
    const note = box.querySelector('.note');
    const btns = box.querySelectorAll('[data-d]');
    let d = 3;

    function draw() {
      const n = d * 100 + 97;
      const prod = n * 5;
      const diff = Math.abs(prod - 2000);
      const maxVal = 3000;
      const barMax = 292;
      const targetX = 34 + (2000 / maxVal) * barMax;
      const curW = (prod / maxVal) * barMax;
      const best = d === 3;

      const svg = svgEl('svg', { viewBox: '0 0 360 124', role: 'img', 'aria-label': `${n}乘5等于${prod}，离2000相差${diff}` });
      svg.appendChild(svgEl('text', { x: 180, y: 22, 'text-anchor': 'middle', 'font-size': 15.5, 'font-weight': 800, fill: '#1d3540' }, `${n} × 5 ＝ ${prod}（离 2000 相差 ${diff}）`));
      svg.appendChild(svgEl('rect', { x: 34, y: 42, width: barMax, height: 28, rx: 8, fill: '#f3ede0', stroke: '#d6c9b2' }));
      svg.appendChild(svgEl('rect', { x: 34, y: 42, width: curW, height: 28, rx: 8, fill: best ? '#2a8f7a' : '#d58a4b' }));
      svg.appendChild(svgEl('line', { x1: targetX, y1: 32, x2: targetX, y2: 84, stroke: '#b83c14', 'stroke-width': 2.2, 'stroke-dasharray': '5 3' }));
      svg.appendChild(svgEl('text', { x: targetX, y: 100, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': 800, fill: '#b83c14' }, '目标 2000'));
      svg.appendChild(svgEl('text', { x: 34, y: 100, 'text-anchor': 'start', 'font-size': 11.5, fill: '#6d6254' }, '0'));
      svg.appendChild(svgEl('text', { x: 326, y: 100, 'text-anchor': 'end', 'font-size': 11.5, fill: '#6d6254' }, '3000'));

      sketch.replaceChildren(svg);
      btns.forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.d) === d));
      note.textContent = best
        ? '太准了！397 最接近 400，397 × 5 ＝ 1985，离 2000 只差 15，是最接近的！'
        : `${n} × 5 ＝ ${prod}，离 2000 相差 ${diff}，再换个数字比比谁更近！`;
    }

    btns.forEach(b => { b.onclick = () => { d = Number(b.dataset.d); draw(); }; });
    draw();
  }

  function formatFractions() {
    document.querySelectorAll('.leaf b').forEach(b => {
      b.innerHTML = b.innerHTML.replace(/(\d+)\/(\d+)/g, '<span class="frac" role="img" aria-label="$2分之$1"><span>$1</span><span>$2</span></span>');
    });
  }

  setupBrackets();
  setupBerries();
  setupVertical();
  setupApprox();
  formatFractions();

  SiteNav.mount({
    title: '松果钟表店的期末大盘点',
    pageId: 'clockwork-shop',
    reading: true,
    dir: '../index.html',
    progress: () => {
      const chapter = Array.from(document.querySelectorAll('h2.chap')).filter(h => h.getBoundingClientRect().top <= 220).length;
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
