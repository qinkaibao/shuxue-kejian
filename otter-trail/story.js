(() => {
  const $ = id => document.getElementById(id);
  const frac=(n,d)=>'<span class="frac"><span>'+n+'</span><i>/</i><span>'+d+'</span></span>';
  const bar = (n, fill, tone='wet', group=n) =>
    '<div class="track" aria-hidden="true">'+Array.from({length:n},(_,i)=>
      '<i class="'+(i<fill?tone:'')+((i+1)%group?'':' edge')+'"></i>').join('')+'</div>';
  const btn = (key,text,selected) => '<button type="button" data-key="'+key+'"'+
    (selected===undefined?'':' aria-pressed="'+selected+'"')+'>'+text+'</button>';
  const row = html => '<div class="row">'+html+'</div>';
  function lab(i, draw, change) {
    const root=$('lab'+i), screen=root.querySelector('.screen');
    function paint(key) {
      const [html,msg]=draw();
      screen.innerHTML=html;
      root.querySelector('.live').textContent=msg;
      const el=screen.querySelector('[data-key="'+key+'"]');
      if(el)el.focus({preventScroll:true});
    }
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      change(b.dataset.key);
      paint(b.dataset.key);
    };
    paint('');
  }
  let flip=false, pick='', sign='';
  lab(0,()=>{
    const a=flip?[1,3]:[3,1], names=flip?['右岸','左坡']:['左坡','右岸'];
    const correct=flip?'＜':'＞', target=flip?'R':'L';
    let html=a.map((v,i)=>names[i]+' · '+v+'/5'+bar(5,v,v===3?'wet':'sun')).join('');
    html+='<div class="pair">'+btn('L','前一段更久',pick==='L')+btn('R','后一段更久',pick==='R')+'</div>';
    if(pick===target)html+='<div class="expr">'+frac(a[0],5)+'　'+(sign||'○')+'　'+frac(a[1],5)+'</div>'+
      row(['＜','＝','＞'].map(x=>btn(x,x,sign===x)).join(''));
    html+=row(btn('flip','交换顺序')+btn('reset','重来'));
    return [html,!pick?'两段各 10 秒。先选，再摆符号。':pick!==target?'把两行第一格对齐，哪一行还多出蓝格？':
      !sign?'选对了。把开口朝着取了三份的数。':sign===correct?'对！左坡有 6 秒，右岸有 2 秒。试试交换顺序。':'先指着三格那段，再把开口转过去。'];
  },key=>{
    if(key==='flip'||key==='reset'){flip=key==='flip'&&!flip;pick=sign='';}
    else if(key==='L'||key==='R'){pick=key;sign='';}
    else sign=key;
  });
  let tiles=0;
  lab(1,()=>[
    '小美 · 1/4'+bar(4,1)+'阿禾 · 1/8'+bar(8,1,'sun')+
    '把小格铺到上面那一格里'+bar(8,tiles,'sun',2)+row(btn('add','再铺一块')+btn('reset','取下重铺')),
    ['两段都是 16 秒。粗线对齐上面的大格。','还有一截没盖住。','两小格正好盖满一大格。4 秒比 2 秒久，1/4 ＞ 1/8。'][tiles]
  ],k=>tiles=k==='reset'?0:Math.min(tiles+1,2));
  let cut=7;
  lab(2,()=>[
    '已留 '+cut+'/10　·　每格 1 秒'+bar(10,cut)+
    row(btn('prev','少一格')+btn('next','多一格')+btn('reset','重来')),
    cut<8?'雪帽子还在，爪子没入镜。':cut===8?'啪！刚好留下第一只小爪子。8/10 ＞ 7/10。':'爪子入镜了。还能把剪口往前挪吗？'
  ],k=>cut=k==='reset'?7:Math.min(10,Math.max(1,cut+(k==='prev'?-1:1))));
  let guess='', reveal=false;
  lab(3,()=>[
    '<div class="pair">'+btn('short','8 秒的 1/2',guess==='short')+btn('long','20 秒的 1/4',guess==='long')+'</div>'+
    (reveal?'短录像 · 取一半<div style="width:40%">'+bar(8,4,'sun',4)+'</div>长录像 · 取四分之一'+bar(20,5,'wet',5):'')+
    row(btn('show','按每格一秒摊开')+btn('reset','重来')),
    reveal?(guess==='long'?'猜中了！':'再数一数。')+'短条亮了 4 格，长条亮了 5 格。':'你猜哪段看得更久？'
  ],k=>{
    if(k==='reset'){guess='';reveal=false;}
    else if(k==='show')reveal=true;
    else {guess=k;reveal=false;}
  });
  SiteNav.mount({title:'芦苇荡里的第二条尾巴',pageId:'otter-trail',reading:true,dir:'../index.html'});
})();
