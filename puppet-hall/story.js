'use strict';

(() => {
  const byId = id => document.getElementById(id);
  const range = n => Array.from({length: n}, (_, i) => i);
  const ink = '#1d3549', sea = '#9a3b22', teal = '#0b5f6c', gold = '#f2b64d';
  const svg = (h, art, alt) =>
    `<svg viewBox="0 0 360 ${h}" role="img" aria-label="${alt}">${art}</svg>`;
  const label = (x, y, text, color = ink, size = 13.5, weight = 700) =>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}" font-weight="${weight}">${text}</text>`;

  function setupSeats() {
    const root = byId('seats');
    let lit = 0, guess = '';
    function draw() {
      const rows = range(8).map(i => {
        const col = i % 4, row = Math.floor(i / 4);
        const x = 18 + col * 83, y = 32 + row * 40;
        const on = i < lit;
        return `<rect x="${x}" y="${y}" width="75" height="30" rx="7" fill="${on ? '#ffe099' : '#f4efe6'}" stroke="${on ? '#c07a1a' : '#c6b8a2'}" stroke-width="1.5"/>`
          + label(x + 37.5, y + 19.5, on ? `第${i + 1}排:25` : `第${i + 1}排`, on ? '#7a3412' : '#6c6256', 12);
      }).join('');
      const downstairs = `<rect x="18" y="122" width="324" height="36" rx="9" fill="#e6f1f4" stroke="#5c8a9b" stroke-width="1.5"/>`
        + label(180, 145, '楼下座位：260 个', teal, 14);
      const up = lit * 25;
      const summary = label(180, 21, lit ? `楼上已点亮 ${lit} 排 × 25 ＝ ${up} 个，合计 ${260 + up} 个` : '楼上 8 排，每排 25 个座位', lit === 8 ? sea : ink, 13.5);
      root.querySelector('.sketch').innerHTML = svg(170, summary + rows + downstairs, `二楼已点亮 ${lit} 排，每排 25 个座位，楼下 260 个座位。`);
      root.querySelector('.next').disabled = lit === 8;
      root.querySelector('.all').disabled = lit === 8;
      root.querySelectorAll('[data-step]').forEach(b => b.setAttribute('aria-pressed', b.dataset.step === guess));
      let msg = '先点上面的按钮猜一猜第一步，再点亮楼上的座位验证！';
      if (guess === 'wrong') msg = '260 是座位数，8 是排数，单位不同不能直接相加哦！再想想第一步该先算什么。';
      else if (guess === 'right' && lit < 8) msg = '猜对啦！先算楼上 8 排一共多少个座位，点“点亮一排”看看总数吧。';
      else if (lit === 8) msg = '全部点亮啦！楼上 8 × 25 ＝ 200 个，加上楼下 260 个，一共 260 ＋ 8 × 25 ＝ 460 个！';
      else if (lit > 0) msg = `已点亮 ${lit} 排（${up} 个），再继续点亮看看 8 排一共多少个。`;
      root.querySelector('.note').textContent = msg;
    }
    root.querySelectorAll('[data-step]').forEach(b => b.onclick = () => { guess = b.dataset.step; draw(); });
    root.querySelector('.next').onclick = () => { if (lit < 8) lit++; draw(); };
    root.querySelector('.all').onclick = () => { lit = 8; draw(); };
    root.querySelector('.again').onclick = () => { lit = 0; guess = ''; draw(); };
    draw();
  }

  function setupSnacks() {
    const root = byId('snacks');
    let mode = 'change';
    function draw() {
      root.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
      if (mode === 'change') {
        const bags = range(6).map(i =>
          `<rect x="${16 + i * 55}" y="38" width="46" height="46" rx="8" fill="#ffe6b5" stroke="#b96d1e" stroke-width="1.4"/>`
          + label(39 + i * 55, 58, '栗子', '#7a3412', 11.5)
          + label(39 + i * 55, 75, '8元', sea, 12.5)
        ).join('');
        const art = label(180, 22, '付 100 元买 6 袋栗子：先乘后减', ink, 14)
          + bags
          + `<rect x="16" y="98" width="328" height="44" rx="10" fill="#eef6f8" stroke="#5d8e9e" stroke-width="1.4"/>`
          + label(180, 125, '100 － 8 × 6 ＝ 100 － 48 ＝ 52（元）', teal, 14.5);
        root.querySelector('.sketch').innerHTML = svg(154, art, '6 袋 8 元栗子共 48 元，100 元找回 52 元。');
        root.querySelector('.note').textContent = '先算 6 袋栗子花了 8 × 6 ＝ 48 元，再从 100 元里减去 48 元，应找回 52 元。';
      } else {
        const cakes = range(4).map(i =>
          `<rect x="${160 + i * 46}" y="42" width="40" height="44" rx="7" fill="${i === 0 ? '#ffd78a' : '#fff6e0'}" stroke="${i === 0 ? '#9a3b22' : '#c6a56e'}" stroke-width="${i === 0 ? 2 : 1.3}"/>`
          + label(180 + i * 46, 61, '蛋糕', '#7a3412', 11)
          + label(180 + i * 46, 78, '6元', sea, 12)
        ).join('');
        const art = label(180, 22, '先拆出 1 块蛋糕的单价，再和 1 袋栗子比', ink, 13.5)
          + `<rect x="18" y="42" width="110" height="44" rx="8" fill="#ffe6b5" stroke="#b96d1e" stroke-width="1.5"/>`
          + label(73, 69, '1 袋栗子：8 元', '#7a3412', 13)
          + label(144, 69, 'VS', ink, 13)
          + cakes
          + `<rect x="18" y="100" width="324" height="42" rx="10" fill="#fff4db" stroke="#d89b32" stroke-width="1.4"/>`
          + label(180, 126, '8 － 24 ÷ 4 ＝ 8 － 6 ＝ 2（元）', sea, 14.5);
        root.querySelector('.sketch').innerHTML = svg(154, art, '一盒 24 元的 4 块蛋糕每块 6 元，比 8 元栗子便宜 2 元。');
        root.querySelector('.note').textContent = '24 元是 4 块蛋糕的总价，必须先算 24 ÷ 4 ＝ 6 元，再算 8 － 6 ＝ 2 元！';
      }
    }
    root.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { mode = b.dataset.mode; draw(); });
    draw();
  }

  function setupMeet() {
    const root = byId('meet');
    let mins = 0;
    function draw() {
      const m = mins * 2, y = mins * 3;
      const x0 = 26, step = 30.8;
      let art = label(180, 22, mins === 0 ? '林荫道平均分成 10 段，准备出发' : (mins === 1 ? '经过 1 分钟：合走 2/10 ＋ 3/10 ＝ 5/10' : '再过 1 分钟：合走 10/10，在第 4 格相遇！'), mins === 2 ? sea : ink, 13.5);
      // Base track
      art += `<rect x="${x0}" y="64" width="${step * 10}" height="18" rx="6" fill="#f3eee3" stroke="#b9ab94"/>`;
      if (m > 0) art += `<rect x="${x0}" y="64" width="${step * m}" height="18" rx="4" fill="#e88a6b"/>`;
      if (y > 0) art += `<rect x="${x0 + step * (10 - y)}" y="64" width="${step * y}" height="18" rx="4" fill="#5da7c2"/>`;
      // Ticks 0..10
      for (let i = 0; i <= 10; i++) {
        const tx = x0 + i * step;
        art += `<line x1="${tx}" y1="58" x2="${tx}" y2="86" stroke="${ink}" stroke-width="${i === 0 || i === 10 ? 2 : 1.2}"/>`;
        if (i > 0 && i < 10) art += label(tx, 102, String(i), '#6f6559', 11, 600);
      }
      art += label(x0 + 6, 118, '剧场', sea, 12.5) + label(x0 + step * 10 - 6, 118, '小雨家', teal, 12.5);
      // Markers
      const mx = x0 + m * step, yx = x0 + (10 - y) * step;
      if (mins === 2) {
        art += `<polygon points="${mx},44 ${mx - 8},57 ${mx + 8},57" fill="#c93b1f"/>`
          + label(mx, 40, '△ 相遇点', '#c93b1f', 12.5);
      } else {
        art += `<circle cx="${mx}" cy="52" r="7" fill="${sea}"/>` + label(mx, 41, '小美', sea, 12);
        art += `<circle cx="${yx}" cy="52" r="7" fill="${teal}"/>` + label(yx, 41, '小雨', teal, 12);
      }
      root.querySelector('.sketch').innerHTML = svg(130, art, `林荫道 10 格，经过 ${mins} 分钟，小美走了 ${m} 格，小雨走了 ${y} 格。`);
      root.querySelector('.step1').disabled = mins >= 1;
      root.querySelector('.step2').disabled = mins !== 1;
      root.querySelector('.note').textContent = mins === 0
        ? '点“走 1 分钟”，看看两人 1 分钟合走了全程的几分之几。'
        : (mins === 1
          ? '1 分钟合走了 5/10（一半），还剩 5/10。点“再走 1 分钟”验证相遇位置！'
          : '再过 1 分钟刚好相遇！小美共走 4/10，小雨共走 6/10，在从剧场数起的第 4 格碰面。');
    }
    root.querySelector('.step1').onclick = () => { mins = 1; draw(); };
    root.querySelector('.step2').onclick = () => { mins = 2; draw(); };
    root.querySelector('.again').onclick = () => { mins = 0; draw(); };
    draw();
  }

  function setupEstimate() {
    const root = byId('estimate'), slider = byId('perStack');
    const minus = root.querySelector('.minus'), plus = root.querySelector('.plus');
    function draw() {
      const per = Number(slider.value);
      const total = per * 8;
      const wMax = 290;
      const barW = Math.round((total / 260) * wMax);
      const lineX = 28 + Math.round((240 / 260) * wMax);
      const art = label(180, 22, `8 叠 × 每叠 ${per} 份 ＝ ${total} 份（目标：240 份）`, sea, 14)
        + `<rect x="28" y="42" width="${wMax}" height="32" rx="8" fill="#f3eee3" stroke="#c8baa3"/>`
        + `<rect x="28" y="42" width="${barW}" height="32" rx="8" fill="#e6a64c"/>`
        + label(28 + barW / 2, 63, `${total} 份`, '#4b2508', 13.5)
        + `<line x1="${lineX}" y1="32" x2="${lineX}" y2="86" stroke="#c2361f" stroke-width="2.2" stroke-dasharray="5 3"/>`
        + label(lineX, 102, '需要 240 份（30×8）', '#c2361f', 12.5)
        + label(180, 124, `就算每叠按满格 29 份算，也还差 ${240 - total} 份`, ink, 12.5, 600);
      root.querySelector('.sketch').innerHTML = svg(136, art, `每叠 ${per} 份，8 叠共 ${total} 份，低于 240 份红线。`);
      root.querySelector('output').textContent = per;
      minus.disabled = per <= Number(slider.min);
      plus.disabled = per >= Number(slider.max);
      root.querySelector('.note').textContent = `因为 29 ＜ 30，往大估 30 × 8 ＝ 240 份都刚好踩线，所以每叠 ${per} 份时，8 叠（${total} 份）一定不够 240 份！`;
    }
    slider.oninput = draw;
    minus.onclick = () => { slider.value = Math.max(Number(slider.min), Number(slider.value) - 1); draw(); };
    plus.onclick = () => { slider.value = Math.min(Number(slider.max), Number(slider.value) + 1); draw(); };
    draw();
  }

  function formatFractions() {
    document.querySelectorAll('.leaf b').forEach(b => {
      b.innerHTML = b.innerHTML.replace(/(\d+)\/(\d+)/g, '<span class="frac" role="img" aria-label="$2分之$1"><span>$1</span><span>$2</span></span>');
    });
  }

  setupSeats();
  setupSnacks();
  setupMeet();
  setupEstimate();
  formatFractions();

  SiteNav.mount({
    title: '星光木偶剧场的迎新夜',
    pageId: 'puppet-hall',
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
