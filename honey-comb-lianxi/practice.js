'use strict';
(() => {
  const pageId = 'honey-comb-lianxi';
  const questions = HoneyCombQuestions;
  const solved = {}, misses = {}, drafts = {};
  const $ = id => document.getElementById(id);

  function diagram(id) {
    let art = '', h = 110, alt = '';
    if (id === 'q1') {
      h = 132;
      alt = '圆木挂钟平均分成十二大格，分针从十二转到四所经过的四大格涂成暖黄色。';
      const cx = 180, cy = 66, r = 50;
      const endAng = (-90 + 4 * 30) * Math.PI / 180;
      const ex = (cx + r * Math.cos(endAng)).toFixed(1);
      const ey = (cy + r * Math.sin(endAng)).toFixed(1);
      art = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fffaf0" stroke="#8c5319" stroke-width="2"/>`
        + `<path d="M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${ex} ${ey} Z" fill="#f7ca65" opacity="0.88"/>`;
      for (let i = 0; i < 12; i++) {
        const ang = (-90 + i * 30) * Math.PI / 180;
        const x2 = (cx + r * Math.cos(ang)).toFixed(1);
        const y2 = (cy + r * Math.sin(ang)).toFixed(1);
        art += `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="#b59a74" stroke-width="1" stroke-dasharray="2 2"/>`;
        if (i === 0 || i === 3 || i === 4 || i === 6 || i === 9) {
          const label = i === 0 ? '12' : String(i);
          const lx = (cx + (r - 12) * Math.cos(ang)).toFixed(1);
          const ly = (cy + (r - 12) * Math.sin(ang) + 4).toFixed(1);
          art += `<text x="${lx}" y="${ly}" text-anchor="middle" font-size="11" font-weight="800" fill="#1d3540">${label}</text>`;
        }
      }
      art += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r + 14}" stroke="#1d3540" stroke-width="2.4" stroke-linecap="round"/>`
        + `<line x1="${cx}" y1="${cy}" x2="${(cx + (r - 12) * Math.cos(endAng)).toFixed(1)}" y2="${(cy + (r - 12) * Math.sin(endAng)).toFixed(1)}" stroke="#9a441a" stroke-width="2.4" stroke-linecap="round"/>`
        + `<circle cx="${cx}" cy="${cy}" r="3.2" fill="#1d3540"/>`;
    } else if (id === 'q4') {
      h = 118;
      alt = '三幅集合图：A为三行四列共十二颗星涂左一列，B为两行四列共八个三角涂左一列，C为三行三列共九个圆涂左一列。';
      // A: 3 rows x 4 cols stars (col 0 shaded -> 1/4)
      art += '<text x="16" y="22" font-size="13.5" font-weight="800" fill="#1d3540">A.</text>'
        + '<rect x="16" y="28" width="96" height="68" rx="8" fill="#fffaf0" stroke="#8c5319" stroke-width="1.4"/>';
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          const cx = 30 + c * 22, cy = 42 + r * 20;
          art += `<polygon points="${cx},${cy - 7} ${cx + 2.2},${cy - 2.2} ${cx + 7.2},${cy - 2.2} ${cx + 3.2},${cy + 1.2} ${cx + 4.8},${cy + 6.5} ${cx},${cy + 3.2} ${cx - 4.8},${cy + 6.5} ${cx - 3.2},${cy + 1.2} ${cx - 7.2},${cy - 2.2} ${cx - 2.2},${cy - 2.2}" fill="${c === 0 ? '#9a441a' : '#fff'}" stroke="#1d3540" stroke-width="1.1"/>`;
        }
      }
      // B: 2 rows x 4 cols triangles (col 0 shaded -> 1/4)
      art += '<text x="132" y="22" font-size="13.5" font-weight="800" fill="#1d3540">B.</text>'
        + '<rect x="132" y="28" width="96" height="68" rx="8" fill="#fffaf0" stroke="#8c5319" stroke-width="1.4"/>';
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          const cx = 146 + c * 22, cy = 48 + r * 28;
          art += `<polygon points="${cx},${cy - 8} ${cx + 7.5},${cy + 7} ${cx - 7.5},${cy + 7}" fill="${c === 0 ? '#0b5f6c' : '#fff'}" stroke="#1d3540" stroke-width="1.2"/>`;
        }
      }
      // C: 3 rows x 3 cols circles (col 0 shaded -> 1/3)
      art += '<text x="248" y="22" font-size="13.5" font-weight="800" fill="#1d3540">C.</text>'
        + '<rect x="248" y="28" width="96" height="68" rx="8" fill="#fffaf0" stroke="#8c5319" stroke-width="1.4"/>';
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const cx = 270 + c * 26, cy = 42 + r * 20;
          art += `<circle cx="${cx}" cy="${cy}" r="6.8" fill="${c === 0 ? '#d48d1f' : '#fff'}" stroke="#1d3540" stroke-width="1.2"/>`;
        }
      }
      art += '<text x="180" y="112" text-anchor="middle" font-size="12" font-weight="600" fill="#574a3a">提示：比一比每幅图涂色部分占整体的几分之几</text>';
    } else if (id === 'q6') {
      h = 98;
      alt = '平均分成九格的壁画条，前两格涂淡蓝色表示上午涂的九分之二，接着五格涂暖黄色表示下午涂的九分之五，最后两格留白。';
      art += '<text x="180" y="20" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1d3540">整幅壁画平均分成 9 格</text>';
      const sx = 22, w = 35;
      for (let i = 0; i < 9; i++) {
        const fill = i < 2 ? '#8bc4df' : (i < 7 ? '#f4c762' : '#ffffff');
        const txt = i < 2 ? '上' : (i < 7 ? '下' : '？');
        const x = sx + i * w;
        art += `<rect x="${x}" y="30" width="${w - 2}" height="42" rx="5" fill="${fill}" stroke="#5d4a36" stroke-width="1.4"/>`
          + `<text x="${x + (w - 2) / 2}" y="56" text-anchor="middle" font-size="12.5" font-weight="800" fill="#1d3540">${txt}</text>`;
      }
      art += '<text x="180" y="90" text-anchor="middle" font-size="12" font-weight="600" fill="#574a3a">上午 2/9（蓝）＋ 下午 5/9（黄），还剩几分之几？</text>';
    } else return '';
    return `<div class="sketch"><svg viewBox="0 0 360 ${h}" role="img" aria-label="${alt}">${art}</svg></div>`;
  }

  function entry(q) {
    if (q.kind === 'number') {
      return `<label><input aria-label="${q.title}的答案" type="text" inputmode="numeric" maxlength="8" autocomplete="off">${q.unit}</label>`;
    }
    const cls = q.kind === 'multiple' ? 'choices is-multi' : 'choices';
    return `<div class="${cls}">` + q.options.map((v, i) =>
      `<button type="button" aria-pressed="false" data-item="${i}">${v}</button>`
    ).join('') + '</div>';
  }

  function progress() {
    const status = questions.filter(q => solved[q.id]).length + ' / ' + questions.length + ' 题';
    if ($('snProg')) $('snProg').textContent = status;
    return status;
  }

  function save() {
    KejianReport.updatePageExtras({ pageId, drafts: { ...drafts } });
  }

  function feedback(q) {
    const id = q.id, box = $('box-' + id), count = Number(misses[id] || 0), done = !!solved[id];
    box.classList.toggle('done', done);
    box.querySelectorAll('button,input').forEach(el => { el.disabled = done; });
    const tip = box.querySelector('details');
    tip.hidden = done || count < 3;
    tip.open = false;
    $('fb-' + id).textContent = done
      ? (count ? `已通过 ✓（第 ${count + 1} 次提交通过）` : '一次通过 ✓')
      : (count ? '再想想，可以修改后重新提交。' : '');
  }

  function paint(q) {
    const box = $('box-' + q.id), value = drafts[q.id] || '';
    const input = box.querySelector('input');
    if (input) input.value = value;
    else box.querySelectorAll('[data-item]').forEach(el => {
      el.setAttribute('aria-pressed', value.split(',').includes(el.getAttribute('data-item')));
    });
  }

  function grade(q) {
    if (solved[q.id]) return;
    const value = String(drafts[q.id] || '').replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).trim();
    const num = q.kind === 'number';
    if (!value || (num && !/^\d+$/.test(value))) {
      $('fb-' + q.id).textContent = num ? '先填一个非负整数，单位已经写好啦。' : '先点出你的选择，再提交。';
      return;
    }
    const picks = value.split(',');
    const answer = q.options ? picks.map(i => q.options[i]).join(' ') : value;
    const correct = (num ? Number(value) : value) === q.answer;
    if (correct) {
      KejianReport.pass(q.id, answer);
      solved[q.id] = 1;
    } else {
      KejianReport.miss(q.id, answer);
      misses[q.id] = Number(misses[q.id] || 0) + 1;
    }
    save();
    feedback(q);
    progress();
  }

  questions.forEach((q, i) => {
    const form = document.createElement('form');
    const isMulti = q.kind === 'multiple';
    form.className = 'q-card';
    form.id = 'box-' + q.id;
    form.setAttribute('aria-labelledby', 'title-' + q.id);
    form.innerHTML = `<h2 id="title-${q.id}">${i + 1}　${q.title}${isMulti ? '<span class="multi-badge">多选</span>' : ''}</h2>
      <p class="question">${q.brief}</p>${isMulti ? '<p class="multi-tip">提示：把所有正确的选项都点亮，再点“提交答案”。</p>' : ''}${diagram(q.id)}${entry(q)}
      <button class="submit primary" type="submit">提交答案</button>
      <p id="fb-${q.id}" class="fb" role="status"></p>
      <details hidden><summary>卡住了？点开看思路提示</summary><p>${q.hint}</p><p>${q.explain}</p></details>`;
    form.onsubmit = e => { e.preventDefault(); grade(q); };
    form.oninput = e => {
      if (!solved[q.id]) { drafts[q.id] = e.target.value; save(); }
    };
    form.addEventListener('click', e => {
      const item = e.target.closest('[data-item]');
      if (!item || solved[q.id]) return;
      const chosen = item.getAttribute('data-item');
      const active = new Set((drafts[q.id] || '').split(',').filter(Boolean));
      if (active.has(chosen)) active.delete(chosen);
      else { if (q.kind === 'single') active.clear(); active.add(chosen); }
      drafts[q.id] = Array.from(active).sort().join(',');
      paint(q);
      save();
    });
    $('questions').appendChild(form);
  });

  function restore() {
    let extras;
    try { extras = JSON.parse(localStorage.getItem('kejian-report-v1:' + pageId))?.pageExtras; } catch (e) {}
    questions.forEach(q => {
      const d = extras?.pageId === pageId ? extras.drafts?.[q.id] : '';
      drafts[q.id] = typeof d === 'string' ? d : '';
    });
    KejianReport.restorePractice({ pageId, questions, solved, misses, mark: feedback, paint: progress });
    questions.forEach(q => { paint(q); feedback(q); });
  }

  SiteNav.mount({
    title: '山谷蜂场的六角蜜盘配套练习',
    pageId,
    reportId: pageId,
    report: true,
    reading: false,
    total: questions.length,
    progress,
    dir: '../index.html'
  });
  $('snMap').textContent = '选题';
  $('handIn').onclick = () => KejianReport.submit();
  $('review').onclick = () => KejianReport.open();
  window.addEventListener('kejian-progress-synced', e => { if (e.detail?.pageId === pageId) restore(); });

  const mounted = KejianReport.mount({
    id: pageId,
    name: '山谷蜂场的六角蜜盘配套练习',
    questions: questions.map(q => ({ id: q.id, brief: q.brief, tag: q.tag, category: q.category || q.tag })),
    noButton: true
  });
  restore();
  mounted.then(restore);
})();
