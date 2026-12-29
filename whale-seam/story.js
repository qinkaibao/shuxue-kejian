'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const ink = '#173956', sea = '#04778b', light = '#81d8da', yellow = '#ffd273', red = '#b44221';
  const rect = (x,y,w,h,c,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const line = (x,y,X,Y,c=ink,d='') => `<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="1.6" stroke-dasharray="${d || 'none'}"/>`;
  const label = (x,y,s,c=ink,n=15) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${n}" font-weight="600" fill="${c}">${s}</text>`;
  const svg = (h,body,alt) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 ${h}" ${alt ? 'role="img" aria-label="'+alt+'"' : 'aria-hidden="true"'}>${body}</svg>`;
  const paint = (id,h,body) => {
    const frame = $(id);
    frame.innerHTML = svg(h,rect(0,0,340,h,'#fdf0ce',14)+body,frame.getAttribute('aria-label'));
  };
  function water(x,y,w,h,color=sea) {
    if (w <= 0) return '';
    let waves = '';
    for(let p=2; p+14<w; p+=15) waves += `M${x+p} ${y+h-6}q3 4 7 0q4 4 7 0`;
    return rect(x,y,w,h,color) + (waves ? `<path d="${waves}" stroke="#b6f3e9" stroke-width="1.5" fill="none"/>` : '');
  }
  const boat = `<path d="M7 34L30 14L53 34L44 45H16Z" fill="#ffcf6d" stroke="#8c4c1e" stroke-width="1.6"/><path d="M8 34L43 44L30 14L17 44L52 34Z" fill="#fff9e2" stroke="#8c4c1e" stroke-width="1.3"/>`;
  const moon = `<path d="M34 8A19 19 0 1 0 48 36A19 19 0 0 1 34 8" fill="#fff2bb"/><path d="M45 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="${yellow}"/>`;
  const fish = `<path d="M7 14L22 24Q40 7 54 26Q40 45 22 30L7 40Z" fill="#ffaf45"/><circle cx="43" cy="23" r="3" fill="${ink}"/><path d="M32 19q-8 8 0 15" fill="none" stroke="#feefad" stroke-width="2"/>`;
  const pattern = ['月亮','','金鱼','月亮','','金鱼','','金鱼'];
  function page(kind,selected) {
    return (kind ? water(0,0,60,60,kind==='月亮'?'#214a72':sea)+(kind==='月亮'?moon:fish) : rect(0,0,60,60,'#fffdf6')) + (selected?boat:'');
  }
  function setupPages() {
    const root = $('sea'), row = root.querySelector('.pages');
    const boats = new Set();
    function update() {
      Array.from(row.children).forEach((button,i) => {
        button.setAttribute('aria-pressed',boats.has(i));
        button.innerHTML = `<svg aria-hidden="true" viewBox="0 0 60 60">${page(pattern[i],boats.has(i))}</svg>`;
      });
      const wet = [...boats].some(i => pattern[i]);
      root.querySelector('.note').textContent = wet ? '有小船还在浪里呢。再点一下，把它收回来。' :
        boats.size===3 ? '三只小船都搁浅了。你找到的是原来八页里的三页。' :
        boats.size ? `找到了 ${boats.size} 页。还有小船能停的地方吗？` : '从左往右看完一行，再看下一行。';
    }
    pattern.forEach((kind,i) => {
      const b = document.createElement('button');
      b.type='button';
      b.setAttribute('aria-label',`第${i+1}页，${kind || '空白'}`);
      b.onclick=()=>{if(boats.has(i)) boats.delete(i); else boats.add(i);update()};
      row.appendChild(b);
    });
    root.querySelector('.again').onclick=()=>{boats.clear();update()};
    update();
    paint('folds',114,pattern.map((kind,i) => {
      const x = 10+40*i;
      return `<g transform="translate(${x} 15) scale(.66)">${page(kind,!kind)}</g>`+
        label(x+20,74,i+1,ink,13);
    }).join('')+label(170,99,'月亮 2 页　＋　金鱼 3 页　＋　空白 3 页',ink,14));
  }
  function setupRolls() {
    const root=$('rolls'), button=root.querySelector('.next');
    let step=0;
    function update(){
      const short=step===2?164:0;
      const length=step===0?769:198+short;
      const w=0.38;
      root.querySelector('.sketch').innerHTML=svg(113,
        label(170,18,['原来的长卷','剩下的长卷','长卷和小卷接起来'][step]+'　'+length+' 毫米')+
        rect(17,42,769*w,32,'#d1e1dd')+water(17,42,w*(step?198:769),32)+water(17+198*w,42,w*short,32,'#275180')+
        line(17+300*w,30,17+300*w,83,red)+label(17+300*w,103,'300 毫米',red));
      button.textContent=['减去用掉的 571 毫米','添上小卷 164 毫米','两卷已接好'][step];
      button.disabled=step===2;
      root.querySelector('.note').textContent=['先从长卷上拿走上次用过的部分。','这才是长卷剩下的。桌上还有哪一卷？','两卷合起来超过了红线。能从中剪出三张整页吗？'][step];
    }
    button.onclick=()=>{if(step<2)step++;update()};
    root.querySelector('.again').onclick=()=>{step=0;update()};
    update();
    paint('lengths',126,
      label(98,24,'198 毫米')+label(242,24,'164 毫米')+
      water(18,34,158.4,25)+water(176.4,34,131.2,25,'#275180')+
      [0,1,2].map(i=>rect(18+80*i,70,79,24,'#fffdf6')+label(57+80*i,87,'一页',ink,13)).join('')+
      line(258,29,258,100,red,'4 2')+label(138,115,'一共要 300 毫米',red));
  }
  function paperRows(used) {
    return [198,164].map((n,i)=>{
      const y=i*61+29, left=n-used[i]*100;
      return label(169,y-9,(i?'短卷':'长卷')+(used[i]?'余下 ':' ')+left+' 毫米')+
        rect(24,y,292,24,'#fffdf7')+water(24,y,left*1.46,24,i?'#235686':sea)+
        line(170,y-4,170,y+29,red,'3 2');
    }).join('') + label(170,142,'一页长 100 毫米',red,14);
  }
  function setupCuts(){
    const root=$('cuts'),used=[0,0];
    function update(message) {
      root.querySelector('.sketch').innerHTML=svg(152,paperRows(used));
      root.querySelector('.note').textContent=message || '红线是一页的长度。先剪哪卷都可以。';
    }
    root.querySelectorAll('.cut').forEach((button,i)=>{
      button.onclick=()=>{
        if(used[i]) return update(`这一卷只剩 ${i?64:98} 毫米，离一整页还差 ${i?36:2} 毫米。`);
        used[i]=1;
        update(used[0] && used[1] ? '两段纸合起来还剩 162 毫米。试试能不能再剪下一整页。' : '已剪下一页。再点这卷，看看还够吗？');
      };
    });
    root.querySelector('.again').onclick=()=>{used.fill(0);update()};
    update();
    paint('offcuts',154,paperRows([1,1]));
  }
  const whale = `<path d="M-7 40Q24 40 38 23C69-8 125 6 131 37Q92 69 43 54Q18 48-7 59Z" fill="#224d77"/>
    <path d="M44 53Q99 49 131 35Q130 59 83 61Q51 60 44 53" fill="#ffdfa0"/>
    <path d="M38 39q-19 9-18 24q19-4 28-19" fill="#326d97"/>
    <circle cx="101" cy="30" r="3" fill="#071e3b"/><circle cx="102" cy="29" r="1" fill="white"/>
    <g fill="${light}"><circle cx="62" cy="22" r="2"/><circle cx="76" cy="17" r="3"/><circle cx="86" cy="19" r="2"/></g>`;
  function setupSeam(){
    paint('bay',134,rect(0,0,340,134,'#113554',14)+rect(68,50,204,69,'#fffdf6',4)+
      line(170,47,170,120,red,'4 3')+
      '<path d="M67 67Q87-18 168 44M268 57Q228-15 172 44" fill="none" stroke="#8ce3df" stroke-width="3" stroke-dasharray="8 4"/>'+
      '<g transform="translate(0 61) scale(.8)">'+whale+'</g><g transform="translate(340 48) scale(-1 1)">'+whale+'</g>'+
      label(170,81,'？',red,23)+label(170,107,'一页',ink,14));
    const root=$('join'), slider=$('seam');
    const minus=root.querySelector('.minus'), plus=root.querySelector('.plus');
    function update(){
      const a=+slider.value,b=100-a;
      const l=Math.min(98,a),r=Math.min(64,b),gap=100-l-r;
      const from=20+3*l,to=320-3*r;
      root.querySelector('.sketch').innerHTML=svg(110,
        label(91,21,`左边要 ${a} 毫米`)+label(248,21,`右边要 ${b} 毫米`)+
        rect(20,35,300,46,'white')+water(20,35,l*3,46)+water(to,35,r*3,46,'#265184')+
        line(20+a*3,27,20+a*3,87,red)+
        (gap?rect(from,35,to-from,46,'#fff2d8'):'')+
        label(170,104,gap?`白缝宽 ${gap} 毫米`:`${a}＋${b}＝100（毫米）`,gap?red:sea));
      root.querySelector('output').textContent=a+' 毫米';
      if(minus) minus.disabled=a<=0;
      if(plus) plus.disabled=a>=100;
      root.querySelector('.note').textContent=gap ? `${a>98?'左':'右'}边的余纸短了 ${gap} 毫米。往${a>98?'左':'右'}挪挪接缝。` :
        a===50 ? '两边一样长，各占一页的二分之一。' :
        a===98 ? '能拼满。右边只有两毫米宽，怎样能让它好拿一点？' : '能拼满！还有别的拼法吗？';
    }
    slider.oninput=update;
    if(minus) minus.onclick=()=>{slider.value=Math.max(0,Number(slider.value)-2);update()};
    if(plus) plus.onclick=()=>{slider.value=Math.min(100,Number(slider.value)+2);update()};
    root.querySelectorAll('[data-x]').forEach(b=>{b.onclick=()=>{slider.value=b.getAttribute('data-x');update()}});
    update();
  }
  function fractions() {
    document.querySelectorAll('.leaf b').forEach(b=>{
      b.innerHTML=b.innerHTML.replace(/(\d+)\/(\d+)/g,'<span class="frac" role="img" aria-label="$2分之$1"><span>$1</span><span>$2</span></span>');
    });
  }
  setupPages(); setupRolls(); setupCuts(); setupSeam(); fractions();
  SiteNav.mount({title:'小鲸游不过那条白线',pageId:'whale-seam',reading:true,dir:'../index.html',
    progress:()=>{
      const chapter=Array.from(document.querySelectorAll('h2.chap')).filter(h=>h.getBoundingClientRect().top <= 220).length;
      return '第 '+Math.max(1,chapter)+' / 4 章';
    }
  });
  const big=document.createElement('button');
  big.type='button';big.id='big';big.className='sn-btn';big.textContent='大字阅读';
  big.setAttribute('aria-label','大字阅读');big.setAttribute('aria-pressed','false');
  $('snMap').textContent='章节';
  $('snMap').after(big);
  big.onclick=()=>{
    big.setAttribute('aria-pressed',document.body.classList.toggle('large-text'));
    window.dispatchEvent(new Event('resize'));
  };
  window.dispatchEvent(new Event('resize'));
})();
