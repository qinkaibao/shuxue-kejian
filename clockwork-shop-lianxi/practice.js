'use strict';
(() => {
  const pageId = 'clockwork-shop-lianxi';
  const questions = ClockworkShopQuestions;
  const solved = {}, misses = {}, drafts = {};
  const $ = id => document.getElementById(id);

  function diagram(id) {
    let art = '', h = 110, alt = '';
    if (id === 'q4') {
      h = 116;
      alt = '三幅图形：A为横切四层的三角形且顶部涂色，B为左右不等宽分成四份的长方形且左上涂色，C为平均分成四份的圆且左下四分之一涂色。';
      art = ''
        // A: 4-layer triangle (unequal areas)
        + '<text x="20" y="24" font-size="13.5" font-weight="800" fill="#1d3540">A.</text>'
        + '<polygon points="68,18 59,36 77,36" fill="#e59a54"/>'
        + '<polygon points="68,18 32,90 104,90" fill="none" stroke="#1d3540" stroke-width="1.6"/>'
        + '<line x1="59" y1="36" x2="77" y2="36" stroke="#1d3540" stroke-width="1.2" stroke-dasharray="3 2"/>'
        + '<line x1="50" y1="54" x2="86" y2="54" stroke="#1d3540" stroke-width="1.2" stroke-dasharray="3 2"/>'
        + '<line x1="41" y1="72" x2="95" y2="72" stroke="#1d3540" stroke-width="1.2" stroke-dasharray="3 2"/>'
        // B: rectangle with unequal left/right columns
        + '<text x="128" y="24" font-size="13.5" font-weight="800" fill="#1d3540">B.</text>'
        + '<rect x="148" y="26" width="54" height="30" fill="#e59a54"/>'
        + '<rect x="148" y="26" width="84" height="60" fill="none" stroke="#1d3540" stroke-width="1.6"/>'
        + '<line x1="202" y1="26" x2="202" y2="86" stroke="#1d3540" stroke-width="1.2" stroke-dasharray="3 2"/>'
        + '<line x1="148" y1="56" x2="232" y2="56" stroke="#1d3540" stroke-width="1.2" stroke-dasharray="3 2"/>'
        // C: evenly quartered circle
        + '<text x="252" y="24" font-size="13.5" font-weight="800" fill="#1d3540">C.</text>'
        + '<path d="M 304 56 L 304 88 A 32 32 0 0 1 272 56 Z" fill="#5da7c2"/>'
        + '<circle cx="304" cy="56" r="32" fill="none" stroke="#1d3540" stroke-width="1.6"/>'
        + '<line x1="304" y1="24" x2="304" y2="88" stroke="#1d3540" stroke-width="1.2" stroke-dasharray="3 2"/>'
        + '<line x1="272" y1="56" x2="336" y2="56" stroke="#1d3540" stroke-width="1.2" stroke-dasharray="3 2"/>'
        + '<text x="180" y="108" text-anchor="middle" font-size="12" font-weight="600" fill="#574a3a">提示：仔细看每一幅图是不是“平均分”</text>';
    } else if (id === 'q6') {
      h = 128;
      alt = '乘法竖式 142 乘 6 等于 852，十位下方有进位小 1，百位下方有进位小 2，百位得数 8 用框标出。';
      art = '<rect x="106" y="10" width="148" height="108" rx="12" fill="#fffaf0" stroke="#dfd2bc" stroke-width="1.4"/>'
        + '<text x="152" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1d3540">1</text>'
        + '<text x="184" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1d3540">4</text>'
        + '<text x="216" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1d3540">2</text>'
        + '<text x="128" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#1d3540">×</text>'
        + '<text x="216" y="68" text-anchor="middle" font-size="20" font-weight="800" fill="#1d3540">6</text>'
        + '<text x="166" y="73" text-anchor="middle" font-size="12" font-weight="800" fill="#b83c14">2</text>'
        + '<text x="198" y="73" text-anchor="middle" font-size="12" font-weight="800" fill="#0b5f6c">1</text>'
        + '<line x1="120" y1="80" x2="236" y2="80" stroke="#1d3540" stroke-width="2"/>'
        + '<rect x="139" y="86" width="26" height="26" rx="6" fill="#fdece4" stroke="#9a441a" stroke-width="1.5"/>'
        + '<text x="152" y="106" text-anchor="middle" font-size="21" font-weight="800" fill="#9a441a">8</text>'
        + '<text x="184" y="106" text-anchor="middle" font-size="21" font-weight="800" fill="#1d3540">5</text>'
        + '<text x="216" y="106" text-anchor="middle" font-size="21" font-weight="800" fill="#1d3540">2</text>';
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
    title: '松果钟表店的期末大盘点配套练习',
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
    name: '松果钟表店的期末大盘点配套练习',
    questions: questions.map(q => ({ id: q.id, brief: q.brief, tag: q.tag, category: q.category || q.tag })),
    noButton: true
  });
  restore();
  mounted.then(restore);
})();
