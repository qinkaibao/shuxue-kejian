'use strict';

(() => {
  const byId = id => document.getElementById(id);
  const range = n => Array.from({length: n}, (_, i) => i);
  const ink = '#21475a', rust = '#a03928', blue = '#426d82';
  const label = (x,y,words,color=ink) =>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="15" font-weight="600">${words}</text>`;
  const svg = (height,art,description) =>
    `<svg viewBox="0 0 340 ${height}" role="img" aria-label="${description}">${art}</svg>`;
  const move = (x,y,scale,art) => `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
  const pine = '<path d="M0 -58L-18 -24H-11L-24 0H24L11 -24H18Z" fill="#46716c"/><path d="M0 -58L-10 -39L-3 -41L4 -36L10 -39Z" fill="white"/>';
  function prints(color) {
    return `<g fill="${color}">
      <ellipse cx="-23" cy="0" rx="6" ry="4.8"/><ellipse cx="-7" cy="0" rx="6" ry="4.8"/>
      <ellipse cx="14" cy="-10" rx="14" ry="5.8"/><ellipse cx="14" cy="10" rx="14" ry="5.8"/>
    </g>`;
  }

  // Three successive poses are drawn relative to the snow under the rabbit.
  function rabbit(phase) {
    const flight = phase === 1;
    const legs = [
      'M-10 -15Q-21 -2 -4 -2H8Q13 -3 8 -6L-2 -7 M12 -15L12 -3Q19 0 22 -3L15 -8',
      'M-10 -19L-30 -11L-40 -13Q-45 -11 -38 -8L-29 -6L-8 -10 M9 -16L24 -7L36 -7Q42 -10 33 -12L25 -13L13 -22',
      'M-8 -20Q-18 -4 3 -2H18Q23 -5 14 -7L0 -10 M8 -12L6 -1H-3L3 -14'
    ];
    const ear = flight ? 'M18 -26Q-6 -42 -16 -35Q-16 -31 14 -23' : 'M14 -22Q-5 -49 4 -50Q10 -50 20 -26';
    return `<g fill="#fffdf8" stroke="#38566b" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round">
      <circle cx="-19" cy="-18" r="6"/>
      <ellipse cy="-16" rx="${flight?24:18}" ry="${flight?9:13}"/>
      <path d="${legs[phase]}"/>
      <g transform="translate(${flight?6:0} ${phase===2?3:0})">
        <path d="${ear}" transform="rotate(16 17 -22)"/><path d="${ear}"/>
        <path d="M7 -19Q8 -36 22 -30Q35 -23 29 -18Q23 -13 14 -15" />
        <circle cx="22" cy="-24" r="1.8" fill="#243342"/><path d="M31 -20l-2 1" stroke="#af4635" stroke-width="2"/>
      </g></g>`;
  }
  const portrait = `<g stroke="${ink}" stroke-width="1.1" fill="#fffdf8">
    <path d="M-11 -25Q-26 -68 -14 -65Q-7 -62 -4 -28 M4 -27Q13 -57 23 -55Q28 -50 11 -21"/>
    <path d="M-10 -31L-15 -55 M9 -31L19 -48" stroke="#e69d8c" stroke-width="3" stroke-linecap="round"/>
    <path d="M-18 0 Q-24 -14 -12 -30Q0 -41 12 -30Q24 -14 18 0" />
    <circle cx="-9" cy="-20" r="2.4" fill="${ink}"/><circle cx="9" cy="-20" r="2.4" fill="${ink}"/>
    <path d="M-3 -15H3L0 -12Z" fill="#ca5b49"/><path d="M0 -12Q-1 -8 -5 -11M0 -12Q1 -8 5 -11" fill="none"/>
    <path d="M-5 -12L-26 -15 M-5 -10L-23 -7 M5 -12L26 -15 M5 -10L23 -7" stroke-width=".8"/>
  </g>`;

  function direction() {
    const root = byId('direction');
    const options = root.querySelectorAll('[data-dir]');
    function draw(guess) {
      const arrow = '<path d="M107 21H237L228 14M237 21L228 28" stroke="#ad362b" stroke-width="3" fill="none"/>';
      root.querySelector('.sketch').innerHTML = svg(145,
        (guess ? arrow : '') + move(168,76,2.15,prints(blue)) +
        label(123,133,'小前脚印') + label(211,133,'长后脚印'), '两个小印一前一后在左，两枚长印并排在右。'+(guess?'箭头向右。':''));
      options.forEach(b => b.setAttribute('aria-pressed',b.dataset.dir===guess));
      root.querySelector('.note').textContent = !guess ? '想想落地时，前脚和后脚谁先碰到雪。' :
        (guess==='right' ? '你猜中了！' : '再看那一对长印。')+'后脚越过前脚，落在了右边。';
    }
    options.forEach(b => b.onclick=()=>draw(b.dataset.dir));
    root.querySelector('.again').onclick=()=>draw('');
    draw('');
  }

  function tracks() {
    const root = byId('tracks');
    const field = root.querySelector('.sketch');
    const chosen = new Set();
    const positions = [[16,29],[108,15],[229,26],[238,124],[123,148],[16,127]];
    field.innerHTML=svg(234,'<path d="M55 65Q144 30 266 64Q321 99 272 164Q180 205 53 166" fill="none" stroke="#9dbec6" stroke-width="2" stroke-dasharray="3 8"/>','从左上向右，绕弯后返回左下方。');
    const tiles = positions.map(([x,y],i)=>{
      const btn=document.createElement('button');
      btn.style.left=x/340*100+'%';
      btn.style.top=y/234*100+'%';
      btn.setAttribute('aria-label','第'+(i+1)+'双长脚印');
      btn.innerHTML=`<svg viewBox="0 0 76 68" aria-hidden="true"><g transform="translate(38 34) rotate(${[346,0,20,150,180,196][i]}) scale(1.1)">${prints('currentColor')}</g></svg>`;
      btn.onclick=()=>{if(chosen.has(i))chosen.delete(i);else chosen.add(i);paint();};
      field.append(btn);
      return btn;
    });
    function paint() {
      tiles.forEach((btn,i)=>btn.setAttribute('aria-pressed',chosen.has(i)));
      const n=chosen.size;
      root.querySelector('.next').disabled=n===6;
      root.querySelector('.note').textContent=n ? `数过 ${n*2} 个长印，记下 ${n} 次落地。`+(n===6?'一双也没漏！':'') : '从左上角出发，往右走，再拐个弯。';
    }
    root.querySelector('.next').onclick=()=>tiles.find((_,i)=>!chosen.has(i))?.click();
    root.querySelector('.again').onclick=()=>{chosen.clear();paint();};
    paint();
  }

  function cards() {
    const root=byId('cards');
    let count=0;
    function draw(n) {
      count=n;
      const stacks=range(6).map(i=>{
        const pieces=range(3).map(j=>{
          const active=i<n;
          return move(78+86*j,0,1,
            `<rect y="2" width="74" height="33" rx="4" fill="${active?'#fff8df':'#f9fcfc'}" stroke="${active?'#bf862d':'#9eb7bf'}" stroke-dasharray="${active?'none':'4 3'}"/>`+
            (active?move(37,32,.54,rabbit(j)):''));
        }).join('');
        return move(0,5+39*i,1,move(37,18,.92,prints(i<n?rust:blue))+pieces);
      }).join('');
      root.querySelector('.sketch').innerHTML=svg(245,stacks,`每行是一跳，已摆 ${n} 行，每行三张纸。`);
      root.querySelector('.next').disabled=n===6;
      root.querySelector('.undo').disabled=n===0;
      root.querySelector('.note').textContent=n?`${n} 跳 × 每跳 3 张 ＝ ${3*n} 张。`:'一双脚印旁边，给三个动作各留了一个位置。';
    }
    root.querySelector('.next').onclick=()=>draw(count+1);
    root.querySelector('.undo').onclick=()=>draw(count-1);
    root.querySelector('.again').onclick=()=>draw(0);
    draw(0);
  }

  function movie() {
    const root=byId('movie'), hold=byId('hold'), play=root.querySelector('.play');
    const minus=root.querySelector('.minus'), plus=root.querySelector('.plus');
    let frame=0, timer;
    const landscape = '<rect width="340" height="170" rx="12" fill="#cce5ef"/><circle cx="269" cy="34" r="22" fill="#ffcb8c"/>'+
      [[0,110,1.5],[36,108,1.1],[67,109,.76],[98,108,.55],[270,100,.7],[330,109,1.66]].map(([x,y,s])=>move(x,y,s,pine)).join('')+
      '<path d="M0 105Q76 82 175 106T340 103V170H0Z" fill="#f8feff"/><path d="M141 123L180 114L195 116M157 119L166 112" stroke="#90522f" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M280 125Q289 61 348 98V128Z" fill="#97acb9"/><path d="M284 106Q299 71 344 94" stroke="white" stroke-width="10" fill="none"/>';
    function draw() {
      const waiting=Number(hold.value);
      const total=18+waiting;
      const step=Math.floor((frame-1)/3);
      const pose=(frame-1)%3;
      let art=landscape;
      let line='准备好，兔子要从左边跑来。';
      if(frame>total){
        art='<rect width="340" height="170" rx="10" fill="#fffdf4"/>';
        line='翻到了白封底';
      }else if(frame>18){
        art+=move(250,127,1.36,portrait);
        line=`正脸　第 ${frame-18} 张，共 ${waiting} 张`;
      }else if(frame>0){
        const x=[29,58,92,128,205,243,277];
        const place=x[step]+[0,.5,1][pose]*(x[step+1]-x[step]);
        art+=move(place,pose===1?(step===3?79:92):126,.92,rabbit(pose));
        line=`第 ${step+1} 跳　${['蹬地','腾空','落下'][pose]}`;
      }
      root.querySelector('.sketch').innerHTML=svg(170,art+label(170,158,line),line);
      root.querySelector('output').textContent=waiting;
      root.querySelector('.next').disabled=frame>total;
      if(minus) minus.disabled=waiting<=Number(hold.min);
      if(plus) plus.disabled=waiting>=Number(hold.max);
    }
    function stop() {
      clearInterval(timer);
      timer=null;
      play.textContent='翻起来';
    }
    function advance() {
      frame++;
      draw();
      if(frame>18+Number(hold.value)){
        stop();
        const k=Number(hold.value);
        root.querySelector('.note').textContent=(k===6?'刚好！':k<6?'兔子走早了。':'兔子多等了一会儿。')+'每一跳翻三张，两跳要翻六张。';
      }
    }
    function rewind() {
      stop();frame=0;draw();
      root.querySelector('.note').textContent='翻到正脸时，照着刚才一跳三张的节奏，数一数够不够两跳。';
    }
    play.onclick=()=>{
      if(timer){stop();play.textContent='接着翻';return;}
      if(frame>18+Number(hold.value))rewind();
      play.textContent='停一下';
      timer=setInterval(advance,340);
      advance();
    };
    if(minus) minus.onclick=()=>{hold.value=Math.max(Number(hold.min),Number(hold.value)-1);rewind();};
    if(plus) plus.onclick=()=>{hold.value=Math.min(Number(hold.max),Number(hold.value)+1);rewind();};
    root.querySelector('.next').onclick=()=>{stop();advance();};
    root.querySelector('.again').onclick=rewind;
    hold.oninput=rewind;
    window.addEventListener('pagehide',stop);
    rewind();
  }

  direction();
  tracks();
  cards();
  movie();
  SiteNav.mount({title:'等我穿好另一只袜子',pageId:'hare-flip',reading:true,dir:'../index.html',
    progress:()=>{
      const chapter=Array.from(document.querySelectorAll('h2.chap')).filter(h=>h.getBoundingClientRect().top <= 220).length;
      return '第 '+Math.max(1,chapter)+' / 4 章';
    }
  });
  const big=document.createElement('button');
  big.type='button';big.id='big';big.className='sn-btn';big.textContent='大字阅读';
  big.setAttribute('aria-label','大字阅读');big.setAttribute('aria-pressed','false');
  byId('snMap').textContent='章节';
  byId('snMap').after(big);
  big.onclick=()=>{
    big.setAttribute('aria-pressed',document.body.classList.toggle('large-text'));
    window.dispatchEvent(new Event('resize'));
  };
  window.dispatchEvent(new Event('resize'));
})();
