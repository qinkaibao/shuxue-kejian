'use strict';

// Both the story and the exercises show the same bed, seen from above.
// Each group is a row of individual paper animals. Moving the quilt never changes the rows.
window.QuiltStage = (() => {
  const names = { rabbit: '小兔', upstairs: '楼上的小老鼠', downstairs: '楼下的小老鼠' };

  function rabbit() {
    return `<g stroke="#784832" stroke-linecap="round" stroke-width="1.4" fill="#fffdf3">
      <path d="M-9 -4Q-17 -23 -10 -23Q-5 -23 -2 -8L1 -8Q4 -25 10 -23Q16 -21 9 -4"/>
      <path d="M-10 -18L-6 -8M9 -18L5 -9" fill="none" stroke="#f29c8a" stroke-width="3"/>
      <path d="M-13 3C-14 -11 12 -13 13 3Q14 13 0 13Q-14 13 -13 3Z"/>
      <path d="M-6 0v2M6 0v2M-2 6l2 1 2 -1" stroke="#462933" fill="none" stroke-width="1.8"/>
      <path d="M-10 5h2M8 5h2" stroke="#f29c8a" stroke-width="2.5"/>
    </g>`;
  }

  function mouse(downstairs, asleep) {
    const fur = downstairs ? '#c57938' : '#5b7393';
    const line = downstairs ? '#703813' : '#283b58';
    return `<g stroke="${line}" stroke-linecap="round" stroke-width="1.45" fill="${fur}">
      <path d="M-9 13C-25 14 -19 0 -16 6Q-15 8 -18 8" fill="none" stroke-width="2"/>
      <circle cx="-9" cy="-8" r="7"/><circle cx="9" cy="-8" r="7"/>
      <g fill="#ffb3a1" stroke="none"><circle cx="-9" cy="-8" r="4.5"/><circle cx="9" cy="-8" r="4.5"/></g>
      <path d="M-12 1C-12 -12 12 -12 12 1Q12 8 0 14Q-12 8 -12 1Z"/>
      <path d="M-7 7Q0 1 7 7L0 13Z" fill="#ffe6c6" stroke="none"/>
      <path d="${asleep ? 'M-8 1q2 2 5 0M3 1q2 2 5 0' : 'M-5 0v2M5 0v2'}M-1 10h2" stroke="#261d2a" stroke-width="2.6"/>
      <path d="M-6 7l-8 -2M-6 9l-6 2M6 7l8 -2M6 9l6 2" fill="none"/>
    </g>`;
  }

  function flower(x, y) {
    return `<g transform="translate(${x} ${y})">
      ${Array.from({length: 6}, (_, i) => `<ellipse cy="-5" rx="2.5" ry="4.5" fill="#ffebc2" transform="rotate(${i * 60})"/>`).join('')}
      <circle r="3.4" fill="#ffbf3f"/></g>`;
  }

  function hillBed(hills) {
    // Each slot keeps its flower so that a child can follow the same blanket through all three steps.
    let edge = 'M25 115';
    let pattern = '';
    for (let i=0; i<5; i++) {
      const x = 56 + i*62;
      const up = hills.includes(i);
      edge += up ? ` C${x-27} 115 ${x-29} 52 ${x} 52 S${x+27} 115 ${x+31} 115` : ' h62';
      pattern += `<g data-hill="${up}">${flower(x, up ? 78 : 135)}</g>`;
    }
    return `<svg viewBox="0 0 360 185" role="img" aria-label="红花被上鼓起了 ${hills.length} 座小山">
      <rect width="360" height="185" rx="16" fill="#252d48"/>
      <rect x="25" y="21" width="310" height="133" rx="21" fill="#f7cf90"/>
      <rect x="39" y="33" width="282" height="100" rx="22" fill="#fff5d5" stroke="#c98743" stroke-width="2"/>
      <path d="${edge} V155H25Z" fill="#ba3d32" stroke="#942e22" stroke-width="2"/>
      ${pattern}
      <path d="M17 39V171M343 39V171M18 159H342" fill="none" stroke="#bb6b3f" stroke-linecap="round" stroke-width="12"/>
      <g fill="#f1b35d"><circle cx="17" cy="35" r="9"/><circle cx="343" cy="35" r="9"/></g>
    </svg>`;
  }

  function row(kind, count, y, awake) {
    const turned = awake?.includes(kind);
    const asleep = awake && !turned;
    const gap = Math.min(49, 284 / count);
    const icon = kind === 'rabbit' ? rabbit() : mouse(kind === 'downstairs', asleep);
    return Array.from({length: count}, (_, i) => {
      const x = 180 + (i - (count - 1) / 2) * gap;
      const motion = turned ? `<path d="M-10 -18l-3 -4M0 -18v-6M10 -18l3 -4" stroke="#923025" stroke-width="2.5" stroke-linecap="round"/>` : '';
      return `<g data-animal="${kind}" class="${turned ? 'turned' : ''}" transform="translate(${x} ${y + (asleep ? 4 : 0)})">
        ${motion}<g transform="rotate(${turned ? -15 : 0})">${icon}</g></g>`;
    }).join('');
  }

  function bed(groups, covered, awake) {
    const rows = Object.entries(groups).filter(([, count]) => count > 0);
    const description = rows.map(([kind, count]) => count + '只' + names[kind]).join('，');
    const title = covered ? '盖着红花被，猜猜谁在里面' : description || '床上没有小动物';
    const animals = rows.map(([kind, n], i) => row(kind, n, rows.length === 1 ? 93 : 69 + i * 50, awake)).join('');
    const blooms = [0,1,2,3,4,5,6].map(i => flower(48 + 44 * i, 18)).join('');
    const quiltY = covered ? 36 : 141;
    return `<svg viewBox="0 0 360 201" role="img" aria-label="${title}">
      <rect width="360" height="201" fill="#252d48" rx="16"/>
      <path fill="#efb852" d="M21 12l2 6 6 1-6 2-2 6-2-6-6-2 6-1zM339 12l2 6 6 1-6 2-2 6-2-6-6-2 6-1z"/>
      <rect x="17" y="27" width="326" height="159" rx="13" fill="#935134" stroke="#d28b50" stroke-width="3"/>
      <rect x="26" y="32" width="308" height="143" rx="9" fill="#ffe3aa"/>
      <path d="M31 92h298M30 137h300" stroke="#eac788" stroke-dasharray="3 4"/>
      <rect x="43" y="12" width="274" height="29" rx="12" fill="#fff9de" stroke="#c68554" stroke-width="2"/>
      <rect x="49" y="17" width="262" height="19" rx="7" fill="none" stroke="#e9ac78" stroke-dasharray="4 3"/>
      <g class="guests">${animals}</g>
      <g transform="translate(0 ${quiltY})">
        <rect x="25" width="310" height="${175 - quiltY}" fill="#ba3d32" rx="8"/>
        <path d="M35 5h290M35 ${170 - quiltY}h290" stroke="#ffaf70" stroke-dasharray="4 4" stroke-width="1.5"/>
        ${blooms}
        ${covered ? [34,68,102].map(y => `<g transform="translate(0 ${y})">${blooms}</g>`).join('') : ''}
      </g>
      <path stroke="#e7aa6b" stroke-width="4" d="M30 182h300" stroke-linecap="round"/>
    </svg>`;
  }

  // An optional unselected first view lets a reader try both endings after predicting one.
  function mount(host, scenes, initial, prelude) {
    let index = initial;
    let covered = false;
    host.innerHTML = `<div class="stage-art"></div>
      <div class="scenes" role="group" aria-label="选一幕">
        ${scenes.map(s => `<button type="button">${s.label}</button>`).join('')}
      </div>
      <div class="cue"><span role="status"></span><button type="button" class="lift">盖被子</button></div>`;
    const art = host.querySelector('.stage-art');
    const cue = host.querySelector('[role=status]');
    const lift = host.querySelector('.lift');
    const choices = host.querySelectorAll('.scenes button');
    function show(next, hide) {
      index = next;
      covered = hide;
      const scene = scenes[index] || prelude;
      art.innerHTML = scene.hills ? hillBed(scene.hills) : bed(scene.groups, covered, scene.awake);
      lift.hidden = !!scene.hills || !!scene.awake;
      choices.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
      lift.textContent = covered ? '掀开看' : '盖被子';
      cue.textContent = covered ? '先猜一猜，里面有谁？' : scene.cue;
    }
    choices.forEach((button, i) => button.addEventListener('click', () => show(i, covered)));
    lift.addEventListener('click', () => show(index, !covered));
    show(initial, host.closest('#rehearsal') !== null);
    return () => show(initial, false);
  }

  return { mount };
})();
