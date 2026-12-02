(function(){
  const FONT = "Noto Sans CJK SC, Noto Sans CJK, Microsoft YaHei, sans-serif";
  const INK = "#1c2b28";
  const BG = "#fff6ea";
  const PAGE_ID = "sill-bloom-lianxi-offline";

  function $(sel, root){ return (root||document).querySelector(sel); }
  function $all(sel, root){ return Array.from((root||document).querySelectorAll(sel)); }
  function svgEl(name, attrs){
    const e = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.keys(attrs||{}).forEach(function(k){ e.setAttribute(k, attrs[k]); });
    return e;
  }
  function svgText(x, y, s, extra){
    const t = svgEl("text", Object.assign({
      x:String(x), y:String(y), "text-anchor":"middle",
      "font-family":FONT, "font-size":"20", fill:INK
    }, extra||{}));
    t.textContent = s;
    return t;
  }
  function svgPoint(svg, ev){
    const pt = svg.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    const m = svg.getScreenCTM();
    if(!m) return {x:0,y:0};
    return pt.matrixTransform(m.inverse());
  }
  function clearSvg(svg){
    while(svg.firstChild) svg.removeChild(svg.firstChild);
  }
  function polar(vx, vy, deg, len){
    const r = deg * Math.PI / 180;
    return {x: vx + len * Math.cos(r), y: vy - len * Math.sin(r)};
  }
  function sectorPath(vx, vy, d1, d2, r){
    const a = polar(vx, vy, d1, r);
    const b = polar(vx, vy, d2, r);
    let diff = d2 - d1;
    if(diff < 0) diff += 360;
    const large = diff > 180 ? 1 : 0;
    // sweep 0 = clockwise in SVG, but our degrees increase counterclockwise (up from +x)
    // from d1 to d2 (d2>d1 means more CCW, which is SVG sweep=0 if y-down? 
    // SVG: positive y down; sweep=0 is CCW in SVG coords = clockwise on screen? 
    // Standard SVG: sweep-flag 0 = counterclockwise in the SVG coordinate system (y down),
    // which looks clockwise on screen.
    // Our polar: increasing deg goes up from +x, i.e. counterclockwise on screen.
    // On-screen CCW = clockwise in SVG y-down coords = sweep 0? 
    // Example: from 0° (right) to 90° (up): on screen CCW. In SVG coords, that's clockwise (right to up is... from (r,0) relative to origin going to (0,-r), which is counterclockwise if y is up, clockwise if y is down?).
    // Point A: (vx+r, vy), Point B: (vx, vy-r). From A to B with a quarter circle through the upper-right.
    // In SVG y-down: starting at 3 o'clock going to 12 o'clock is counterclockwise in standard math / clockwise in y-down? 
    // In y-down, angles clockwise are positive typically. From 3 o'clock to 12 o'clock is counterclockwise on screen = opposite of clockwise = SVG sweep-flag 1? Let me think carefully.
    // SVG arc: sweep 1 means "positive angle" in the y-down system, i.e. clockwise on the screen.
    // From 3 o'clock to 12 o'clock the short arc is counterclockwise on screen, so sweep=0.
    // Yes: d2>d1 (on-screen CCW) uses sweep=0.
    return "M "+vx+" "+vy+" L "+a.x+" "+a.y+" A "+r+" "+r+" 0 "+large+" 0 "+b.x+" "+b.y+" Z";
  }

  // ---------- Widget 1: what is an angle ----------
  function initIsAngle(root){
    const svg = $("svg", root);
    const status = $("[data-status]", root);
    let mode = "straight";
    let openDeg = 52;
    function draw(){
      clearSvg(svg);
      svg.appendChild(svgEl("rect", {width:"390", height:"280", fill:BG}));
      if(mode==="straight"){
        const vx=170, vy=200, L=150;
        const p2 = polar(vx, vy, openDeg, L);
        const p1 = polar(vx, vy, 0, L);
        svg.appendChild(svgEl("path", {d:sectorPath(vx,vy,0,openDeg,72), fill:"#f4e7c2", "fill-opacity":"0.95"}));
        svg.appendChild(svgEl("line", {x1:vx,y1:vy,x2:p1.x,y2:p1.y,stroke:INK,"stroke-width":"5","stroke-linecap":"round"}));
        svg.appendChild(svgEl("line", {x1:vx,y1:vy,x2:p2.x,y2:p2.y,stroke:INK,"stroke-width":"5","stroke-linecap":"round"}));
        svg.appendChild(svgEl("circle", {cx:vx,cy:vy,r:"6",fill:INK}));
        const h = svgEl("circle", {cx:p2.x,cy:p2.y,r:"20",fill:"#174f40",stroke:"#fff","stroke-width":"3","data-handle":"1"});
        svg.appendChild(h);
        svg.appendChild(svgText(195, 32, "两条直边，这是角", {"font-weight":"bold"}));
        status.textContent = "这是角。两条边都是直的，从一个点分开。可以拖动圆点，它仍然是角。";
      } else if(mode==="semi"){
        const x1=95, y=175, x2=295, r=100;
        svg.appendChild(svgEl("path", {d:"M "+x1+" "+y+" A "+r+" "+r+" 0 0 1 "+x2+" "+y+" Z", fill:"#cfe8f2", stroke:INK, "stroke-width":"4"}));
        svg.appendChild(svgEl("line", {x1:x1,y1:y,x2:x2,y2:y,stroke:INK,"stroke-width":"4"}));
        svg.appendChild(svgEl("circle", {cx:x1,cy:y,r:"6",fill:"#e15b4a"}));
        svg.appendChild(svgEl("circle", {cx:x2,cy:y,r:"6",fill:"#e15b4a"}));
        svg.appendChild(svgText(195, 32, "半圆加一条直边", {"font-weight":"bold"}));
        svg.appendChild(svgText(195, 250, "接头有一条边是弯的"));
        status.textContent = "这不是角。半圆的边是弯的，弯边和直边接在一起，也不能变成角。";
      } else {
        svg.appendChild(svgEl("path", {d:"M 70 210 L 70 130 Q 70 80 120 80 L 300 80 L 300 210 Z", fill:"#f8d9c0", stroke:INK, "stroke-width":"4"}));
        svg.appendChild(svgText(195, 32, "圆圆的转角", {"font-weight":"bold"}));
        svg.appendChild(svgText(195, 250, "没有两条直边在一个点相交"));
        status.textContent = "这不是角。转角是圆的，没有两条直边在一个点上相交。";
      }
      root.dataset.mode = mode;
      root.dataset.isAngle = mode==="straight" ? "yes" : "no";
    }
    draw();
    root.addEventListener("click", function(e){
      const b = e.target.closest("[data-mode]");
      if(!b || !root.contains(b)) return;
      mode = b.getAttribute("data-mode");
      $all("[data-mode]", root).forEach(function(x){ x.setAttribute("aria-pressed", x===b ? "true" : "false"); });
      draw();
    });
    let dragging = false;
    svg.addEventListener("pointerdown", function(ev){
      if(mode!=="straight") return;
      if(ev.target && ev.target.getAttribute && ev.target.getAttribute("data-handle")==="1"){
        dragging = true;
        try{ svg.setPointerCapture(ev.pointerId); }catch(err){}
        ev.preventDefault();
      }
    });
    svg.addEventListener("pointermove", function(ev){
      if(!dragging || mode!=="straight") return;
      const p = svgPoint(svg, ev);
      let deg = Math.atan2(200 - p.y, p.x - 170) * 180 / Math.PI;
      if(deg < 18) deg = 18;
      if(deg > 150) deg = 150;
      openDeg = deg;
      draw();
    });
    function stop(){ dragging=false; }
    svg.addEventListener("pointerup", stop);
    svg.addEventListener("pointercancel", stop);
    root._setMode = function(m){ mode=m; $all("[data-mode]", root).forEach(function(x){ x.setAttribute("aria-pressed", x.getAttribute("data-mode")===m?"true":"false"); }); draw(); };
  }

  // ---------- Widget 2: drag opening ----------
  function classify(a){
    if(Math.abs(a-90) < 0.51) return "直角";
    return a < 90 ? "锐角" : "钝角";
  }
  function initOpening(root){
    const svg = $("svg", root);
    const status = $("[data-status]", root);
    let angle = 48;
    let lenKey = "mid";
    const LENS = {short:95, mid:130, long:168};
    const VX=195, VY=235;
    function snap(a){
      if(Math.abs(a-90) <= 7) return 90;
      return a;
    }
    function draw(){
      clearSvg(svg);
      svg.appendChild(svgEl("rect", {width:"390", height:"300", fill:BG}));
      const L = LENS[lenKey];
      const kind = classify(angle);
      const fill = kind==="锐角" ? "#f4e7c2" : kind==="直角" ? "#b7e0ec" : "#f8d9c0";
      // dashed right-angle guide
      svg.appendChild(svgEl("line", {x1:VX,y1:VY,x2:VX+86,y2:VY,stroke:"#8aa39a","stroke-width":"2","stroke-dasharray":"6 5"}));
      svg.appendChild(svgEl("line", {x1:VX,y1:VY,x2:VX,y2:VY-86,stroke:"#8aa39a","stroke-width":"2","stroke-dasharray":"6 5"}));
      svg.appendChild(svgEl("path", {d:sectorPath(VX,VY,0,angle,70), fill:fill, "fill-opacity":"0.95"}));
      const p1 = polar(VX,VY,0,L);
      const p2 = polar(VX,VY,angle,L);
      svg.appendChild(svgEl("line", {x1:VX,y1:VY,x2:p1.x,y2:p1.y,stroke:INK,"stroke-width":"5","stroke-linecap":"round"}));
      svg.appendChild(svgEl("line", {x1:VX,y1:VY,x2:p2.x,y2:p2.y,stroke:INK,"stroke-width":"5","stroke-linecap":"round"}));
      if(kind==="直角"){
        svg.appendChild(svgEl("path", {d:"M "+(VX+18)+" "+VY+" L "+(VX+18)+" "+(VY-18)+" L "+VX+" "+(VY-18), fill:"none", stroke:INK, "stroke-width":"3"}));
      }
      svg.appendChild(svgEl("circle", {cx:VX,cy:VY,r:"6",fill:INK}));
      svg.appendChild(svgEl("circle", {cx:p2.x,cy:p2.y,r:"20",fill:"#174f40",stroke:"#fff","stroke-width":"3","data-handle":"1"}));
      svg.appendChild(svgText(195, 32, "现在是" + kind, {"font-weight":"bold"}));
      let msg = "";
      if(kind==="锐角") msg = "现在是锐角。开口比直角小。";
      else if(kind==="直角") msg = "现在是直角。开口和三角尺上最大的那个角一样大。";
      else msg = "现在是钝角。开口比直角大。";
      if(lenKey==="long") msg += "边加长了，开口没变，所以还是" + kind + "。";
      if(lenKey==="short") msg += "边缩短了，开口没变，所以还是" + kind + "。";
      status.textContent = msg;
      root.dataset.kind = kind;
      root.dataset.len = lenKey;
      root.dataset.angle = String(Math.round(angle));
    }
    draw();
    let dragging=false;
    svg.addEventListener("pointerdown", function(ev){
      if(ev.target && ev.target.getAttribute && ev.target.getAttribute("data-handle")==="1"){
        dragging=true;
        try{ svg.setPointerCapture(ev.pointerId); }catch(err){}
        ev.preventDefault();
      }
    });
    svg.addEventListener("pointermove", function(ev){
      if(!dragging) return;
      const p = svgPoint(svg, ev);
      let deg = Math.atan2(VY - p.y, p.x - VX) * 180 / Math.PI;
      if(deg < 20) deg = 20;
      if(deg > 160) deg = 160;
      angle = snap(deg);
      draw();
    });
    function stop(){ dragging=false; }
    svg.addEventListener("pointerup", stop);
    svg.addEventListener("pointercancel", stop);
    root.addEventListener("click", function(e){
      const b = e.target.closest("[data-open],[data-len]");
      if(!b || !root.contains(b)) return;
      if(b.hasAttribute("data-open")){
        const cmd = b.getAttribute("data-open");
        if(cmd==="right") angle = 90;
        else if(cmd==="smaller"){
          let a = angle - 12;
          if(angle===90) a = 90-12;
          if(a<20) a=20;
          angle = snap(a)===90 && a<90 ? a : (Math.abs(a-90)<=7 && a!==90 && cmd!=="jump" ? (a<90?82:98) : snap(a));
          // Avoid getting stuck on 90 when trying to leave: if coming from 90, skip snap
          if(root.dataset.kind==="直角" && cmd==="smaller") angle = 78;
        } else if(cmd==="bigger"){
          if(root.dataset.kind==="直角") angle = 102;
          else {
            let a = angle + 12;
            if(a>160) a=160;
            angle = (Math.abs(a-90)<=7) ? 90 : a;
          }
        }
      }
      if(b.hasAttribute("data-len")){
        lenKey = b.getAttribute("data-len");
        $all("[data-len]", root).forEach(function(x){ x.setAttribute("aria-pressed", x===b?"true":"false"); });
      }
      draw();
    });
    root._setAngle = function(a){ angle = snap(a); draw(); };
    root._setLen = function(k){ lenKey=k; $all("[data-len]", root).forEach(function(x){ x.setAttribute("aria-pressed", x.getAttribute("data-len")===k?"true":"false"); }); draw(); };
  }

  // ---------- Widget 3: count combined angles ----------
  const RAY3 = [150, 90, 30];
  const RAY4 = [155, 110, 70, 30];
  const LAB3 = ["甲","乙","丙"];
  const LAB4 = ["甲","乙","丙","丁"];
  const STEP3 = [
    {a:0,b:1,name:"角甲乙",kind:"挨着的小开口"},
    {a:1,b:2,name:"角乙丙",kind:"挨着的小开口"},
    {a:0,b:2,name:"角甲丙",kind:"合在一起的开口"}
  ];
  const STEP4 = [
    {a:0,b:1,name:"角甲乙",kind:"挨着的小开口"},
    {a:1,b:2,name:"角乙丙",kind:"挨着的小开口"},
    {a:2,b:3,name:"角丙丁",kind:"挨着的小开口"},
    {a:0,b:2,name:"角甲丙",kind:"合在一起的开口"},
    {a:1,b:3,name:"角乙丁",kind:"合在一起的开口"},
    {a:0,b:3,name:"角甲丁",kind:"合在一起的开口"}
  ];
  const COLORS = ["#e15b4a","#e07a2f","#2f7d57","#3d8eae","#8a5a9c","#c48a45"];

  function initCount(root){
    const svg = $("svg", root);
    const status = $("[data-status]", root);
    let nRays = 4;
    let step = -1; // -1 none, 0..len-1 one angle, -2 all names
    function rays(){ return nRays===3 ? RAY3 : RAY4; }
    function labs(){ return nRays===3 ? LAB3 : LAB4; }
    function steps(){ return nRays===3 ? STEP3 : STEP4; }
    function draw(){
      clearSvg(svg);
      svg.appendChild(svgEl("rect", {width:"390", height:"330", fill:BG}));
      const vx=195, vy=225, L=135, list=rays(), names=labs(), st=steps();
      function drawRays(){
        list.forEach(function(deg, i){
          const p = polar(vx,vy,deg,L);
          svg.appendChild(svgEl("line", {x1:vx,y1:vy,x2:p.x,y2:p.y,stroke:INK,"stroke-width":"5","stroke-linecap":"round"}));
          const lp = polar(vx,vy,deg, L+28);
          let anchor = "middle";
          if(lp.x < vx-20) anchor="end";
          if(lp.x > vx+20) anchor="start";
          svg.appendChild(svgText(lp.x, lp.y+8, names[i], {"text-anchor":anchor, "font-weight":"bold"}));
        });
        svg.appendChild(svgEl("circle", {cx:vx,cy:vy,r:"6",fill:INK}));
      }
      function paint(pair, color){
        const d1 = list[pair.a], d2 = list[pair.b];
        const lo = Math.min(d1,d2), hi=Math.max(d1,d2);
        svg.appendChild(svgEl("path", {d:sectorPath(vx,vy,lo,hi,78), fill:color, "fill-opacity":"0.55"}));
      }
      if(step===-2){
        // only paint adjacent small openings, so the picture stays clear;
        // combined angles are listed in the status, and can be seen one by one.
        st.forEach(function(p,i){
          if(p.b === p.a+1) paint(p, COLORS[i%COLORS.length]);
        });
        drawRays();
        status.textContent = nRays===3
          ? "三条纸条一共 3 个角：角甲乙、角乙丙（挨着的），还有合在一起的角甲丙。"
          : "四条纸条一共 6 个角：角甲乙、角乙丙、角丙丁（挨着的），还有合在一起的角甲丙、角乙丁、角甲丁。";
      } else if(step>=0){
        const p = st[step];
        paint(p, COLORS[step%COLORS.length]);
        drawRays();
        const kindLine = p.kind;
        status.textContent = "第 " + (step+1) + " 个是" + p.name + "，是" + kindLine + "。已经看到 " + (step+1) + " 个角。";
        if(step===st.length-1){
          status.textContent = (nRays===3
            ? "三条纸条一共 3 个角："
            : "四条纸条一共 6 个角：") + "最后一个是" + p.name + "，是" + kindLine + "。不要漏掉合在一起的开口。";
        }
      } else {
        drawRays();
        status.textContent = (nRays===3 ? "现在是三条纸条。" : "现在是四条纸条。") + "还没有开始数。点「看下一个角」，一个一个看。";
      }
      root.dataset.rays = String(nRays);
      root.dataset.step = String(step);
      root.dataset.total = String(steps().length);
    }
    draw();
    root.addEventListener("click", function(e){
      const b = e.target.closest("[data-count]");
      if(!b || !root.contains(b)) return;
      const cmd = b.getAttribute("data-count");
      if(cmd==="3" || cmd==="4"){
        nRays = Number(cmd);
        step = -1;
        $all("[data-count='3'],[data-count='4']", root).forEach(function(x){ x.setAttribute("aria-pressed", x.getAttribute("data-count")===cmd?"true":"false"); });
      } else if(cmd==="next"){
        const max = steps().length-1;
        if(step===-2) step = max;
        else if(step < max) step += 1;
      } else if(cmd==="reset"){
        step = -1;
      } else if(cmd==="all"){
        step = -2;
      }
      draw();
    });
    root._setRays = function(n){
      nRays=n; step=-1;
      $all("[data-count='3'],[data-count='4']", root).forEach(function(x){
        x.setAttribute("aria-pressed", x.getAttribute("data-count")===String(n)?"true":"false");
      });
      draw();
    };
    root._next = function(){ const max=steps().length-1; if(step<max) step+=1; draw(); };
    root._all = function(){ step=-2; draw(); };
  }

  // ---------- Drag labels (widget 4 and q2) ----------
  function initDragAssign(root, opts){
    const immediate = !!opts.immediate;
    const correct = opts.correct;
    const status = $("[data-status]", root);
    function chips(){ return $all("[data-chip]", root); }
    function slots(){ return $all("[data-slot]", root); }
    function placeChip(chip, slot){
      const old = slot.querySelector("[data-chip]");
      if(old && old!==chip){
        const tray = $("[data-tray]", root);
        if(tray) tray.appendChild(old);
      }
      slot.appendChild(chip);
      chip.style.position = "";
      chip.style.left = "";
      chip.style.top = "";
      chip.style.width = "";
      chip.classList.remove("dragging");
    }
    function returnChip(chip){
      const tray = $("[data-tray]", root);
      if(tray) tray.appendChild(chip);
      chip.style.position = "";
      chip.style.left = "";
      chip.style.top = "";
      chip.style.width = "";
      chip.classList.remove("dragging");
    }
    function currentMap(){
      const m = {};
      slots().forEach(function(s){
        const c = s.querySelector("[data-chip]");
        m[s.getAttribute("data-slot")] = c ? c.getAttribute("data-chip") : "";
      });
      return m;
    }
    function allFilled(){
      return slots().every(function(s){ return s.querySelector("[data-chip]"); });
    }
    function allCorrect(){
      const m = currentMap();
      return Object.keys(correct).every(function(k){ return m[k]===correct[k]; });
    }
    function afterPlace(chip, slot){
      if(!immediate){
        if(status) status.textContent = allFilled() ? "三个名字都放好了。可以再改，或去下面做练习。" : "继续把名字拖到空位上。";
        return;
      }
      const key = slot.getAttribute("data-slot");
      const val = chip.getAttribute("data-chip");
      if(val !== correct[key]){
        returnChip(chip);
        if(status) status.textContent = "这个名字和这边不配，再试试。";
        return;
      }
      if(status){
        status.textContent = allCorrect()
          ? "都放对了。三角尺只有直角和锐角，没有钝角；圆角卡片是 0 个角、4 条线段；V 形口是一个角。"
          : "放对了。再放剩下的。";
      }
    }
    chips().forEach(function(chip){
      chip.addEventListener("pointerdown", function(ev){
        if(ev.button!=null && ev.button!==0) return;
        const rect = chip.getBoundingClientRect();
        const ox = ev.clientX - rect.left, oy = ev.clientY - rect.top;
        const w = rect.width;
        chip.classList.add("dragging");
        chip.style.position = "fixed";
        chip.style.left = rect.left+"px";
        chip.style.top = rect.top+"px";
        chip.style.width = w+"px";
        chip.style.zIndex = "30";
        document.body.appendChild(chip);
        try{ chip.setPointerCapture(ev.pointerId); }catch(err){}
        ev.preventDefault();
        function move(e){
          chip.style.left = (e.clientX - ox)+"px";
          chip.style.top = (e.clientY - oy)+"px";
          const cx = e.clientX, cy = e.clientY;
          slots().forEach(function(s){
            const r = s.getBoundingClientRect();
            const hit = cx>=r.left && cx<=r.right && cy>=r.top && cy<=r.bottom;
            s.classList.toggle("over", hit);
          });
        }
        function up(e){
          slots().forEach(function(s){ s.classList.remove("over"); });
          let dropped=null;
          slots().forEach(function(s){
            const r = s.getBoundingClientRect();
            if(e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom) dropped=s;
          });
          chip.style.zIndex = "";
          if(dropped){
            placeChip(chip, dropped);
            afterPlace(chip, dropped);
          } else {
            returnChip(chip);
          }
          chip.removeEventListener("pointermove", move);
          chip.removeEventListener("pointerup", up);
          chip.removeEventListener("pointercancel", up);
        }
        chip.addEventListener("pointermove", move);
        chip.addEventListener("pointerup", up);
        chip.addEventListener("pointercancel", up);
      });
    });
    function resetAssign(){
      const allowed = Object.keys(correct).length ? Object.values(correct) : [];
      const tray = $("[data-tray]", root);
      $all("[data-chip]").forEach(function(c){
        const k = c.getAttribute("data-chip");
        if(allowed.indexOf(k)<0) return;
        if(tray) tray.appendChild(c);
        c.style.position = "";
        c.style.left = "";
        c.style.top = "";
        c.style.width = "";
        c.style.zIndex = "";
        c.classList.remove("dragging");
      });
      if(status) status.textContent = opts.resetText || "把名字拖到对的东西上。";
    }
    const rst = $("[data-assign-reset]", root);
    if(rst){ rst.addEventListener("click", resetAssign); }
    root._currentMap = currentMap;
    root._allFilled = allFilled;
    root._allCorrect = allCorrect;
    root._place = function(slotKey, chipKey){
      const slot = $('[data-slot="'+slotKey+'"]', root);
      const chip = $('[data-chip="'+chipKey+'"]', root) || $all('[data-chip="'+chipKey+'"]').filter(function(c){ return root.contains(c) || true; })[0];
      if(slot && chip){ placeChip(chip, slot); if(immediate) afterPlace(chip, slot); }
    };
    root._reset = resetAssign;
  }


  function init(){
    const a = document.getElementById("try-is-angle"); if(a) initIsAngle(a);
    const o = document.getElementById("try-opening"); if(o) initOpening(o);
    const c = document.getElementById("try-count"); if(c) initCount(c);
    const lab = document.getElementById("try-labels");
    if(lab){
      initDragAssign(lab, {
        immediate:true,
        correct:{square:"only-right-acute", card:"zero-four", v:"is-angle"},
        resetText:"把三个名字拖到对的东西上。"
      });
    }
  }

  function boot(){
    init();
    if (window.SiteNav && SiteNav.mount) {
      SiteNav.mount({ title: "窗台上的纸花", pageId: "sill-bloom", reading: true, dir: "../index.html" });
    }
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  window.SillBloomWidgets = { init: init };
})();
