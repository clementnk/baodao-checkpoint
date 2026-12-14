/* =====================================================================
   SCENE — sân cửa khẩu nhìn từ trên xuống (canvas pixel)
   Hàng người đi theo lối rào zig-zag tới cửa sổ trạm gác; được duyệt thì
   đi qua cổng sang phía Đài Loan, bị từ chối thì quay về, bị tạm giữ thì
   bảo vệ dẫn đi. Dùng chung cho màn hình chính (chế độ demo) và trạm gác.
   ===================================================================== */
(function(){
'use strict';
const PAL = {
  g1:'#4c473b', g2:'#544e40', g3:'#433f35', crack:'#3a362d',
  t1:'#3f4a3a', t2:'#465241', t3:'#38423a', tileLn:'#35402f',
  wall:'#23211d', wallTop:'#6b6553', wallSh:'#1a1815',
  rope:'#8c6c34', post:'#1d1c19', postTop:'#a08a5a',
  roof:'#4b4e47', roof2:'#3c3f39', roofEdge:'#171614', lamp:'#e6c25a', red:'#c0402e', red2:'#5a1f18',
  road:'#2e2d29', roadLn:'#8a8063', grass:'#36432f', palm:'#4f6b3a', palm2:'#3a5230', trunk:'#5a4630',
  guard:'#55603a', guardHat:'#3a4226', skin:'#b39878', shadow:'rgba(0,0,0,.28)'
};
const CLOTH = ['#7a3f36','#3f5a4a','#4a4e62','#7a6440','#5e4868','#6a5f48','#3e5858','#86745a','#58402e','#45523a'];
const HAIR = ['#151412','#3a2a20','#5c4434','#2b2b2b','#8a7a60'];

function rng(seed){ let s = seed >>> 0 || 1; return ()=>{ s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

class Scene{
  constructor(cv, opts){
    this.cv = cv; this.ctx = cv.getContext('2d');
    this.opts = Object.assign({px:2, demo:false}, opts||{});
    this.q = []; this.cur = null; this.leavers = []; this.extras = [];
    this.t = 0; this.progress = 0; this.alarm = false; this.running = false;
    this.layer = document.createElement('canvas');
    this.scooters = []; this.nextScooter = 2;
    this.demoT = 0;
    this.resize();
    if(window.ResizeObserver){ this.ro = new ResizeObserver(()=>this.resize()); this.ro.observe(cv.parentElement || cv); }
  }
  resize(){
    const r = (this.cv.parentElement || this.cv).getBoundingClientRect();
    const px = this.opts.px;
    const W = Math.max(60, Math.ceil(r.width / px)), H = Math.max(30, Math.ceil(r.height / px));
    if(W === this.W && H === this.H) return;
    this.W = W; this.H = H; this.cv.width = W; this.cv.height = H; this.layer.width = W; this.layer.height = H;
    this.layout(); this.paintStatic();
    // đặt lại vị trí người đang xếp hàng theo bố cục mới
    this.q.forEach((p,i)=>{ p.s = Math.min(p.s, this.qTarget(i)); });
    this.draw();
  }
  layout(){
    const {W, H} = this;
    const L = this.L = {};
    L.wallX = Math.round(W * (this.opts.demo ? 0.6 : 0.64));
    L.gateY = H - Math.max(8, Math.round(H*0.2));
    L.standY = L.gateY - 7;
    L.standX = L.wallX - 5;
    const lanes = H >= 34 ? 3 : 1;
    const top = Math.max(6, Math.round(H*0.16));
    const ys = []; for(let i=0;i<lanes;i++) ys.push(lanes === 1 ? L.standY : Math.round(top + (L.standY - top) * i / (lanes-1)));
    L.ys = ys; L.xL = 8; L.xR = L.wallX - 13;
    const pts = [];
    if(lanes === 1){ pts.push([-6, L.standY], [L.standX, L.standY]); }
    else {
      pts.push([-6, ys[0]], [L.xR, ys[0]], [L.xR, ys[1]], [L.xL, ys[1]], [L.xL, ys[2]], [L.standX, ys[2]]);
    }
    L.path = pts; L.seg = []; let acc = 0;
    for(let i=1;i<pts.length;i++){ const d = Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]); L.seg.push({a:pts[i-1], b:pts[i], d, s0:acc}); acc += d; }
    L.len = acc; L.sp = 5;
    L.cap = Math.max(3, Math.floor((acc - 4) / L.sp));
  }
  at(path, s){
    // vị trí trên đường gấp khúc theo độ dài cung s
    const segs = path.seg;
    if(s <= 0){ const g = segs[0]; const k = s / g.d; return [g.a[0] + (g.b[0]-g.a[0])*k, g.a[1] + (g.b[1]-g.a[1])*k]; }
    for(const g of segs){ if(s <= g.s0 + g.d){ const k = (s - g.s0) / g.d; return [g.a[0] + (g.b[0]-g.a[0])*k, g.a[1] + (g.b[1]-g.a[1])*k]; } }
    const g = segs[segs.length-1]; return [g.b[0], g.b[1]];
  }
  mkPath(pts){ const p = {pts, seg:[]}; let acc = 0; for(let i=1;i<pts.length;i++){ const d = Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]) || 0.01; p.seg.push({a:pts[i-1], b:pts[i], d, s0:acc}); acc += d; } p.len = acc; return p; }
  qTarget(i){ return this.L.len - (i+1) * this.L.sp; }

  /* ---------- lớp tĩnh: nền đất, rào, tường, đường ---------- */
  paintStatic(){
    const {W, H, L} = this; const c = this.layer.getContext('2d'); const r = rng(W*131 + H*17);
    const px = (x,y,col)=>{ c.fillStyle = col; c.fillRect(x,y,1,1); };
    // phía nước ngoài: đất bụi
    c.fillStyle = PAL.g1; c.fillRect(0,0,L.wallX,H);
    for(let i=0;i<W*H*0.18;i++){ const x = (r()*L.wallX)|0, y = (r()*H)|0; px(x,y, r()<.5 ? PAL.g2 : PAL.g3); }
    for(let k=0;k<4;k++){ let x = (r()*L.wallX)|0, y = (r()*H)|0; for(let j=0;j<6;j++){ px(x,y,PAL.crack); x += r()<.5?1:0; y += r()<.6?1:-1; } }
    // phía Đài Loan: gạch lát
    c.fillStyle = PAL.t1; c.fillRect(L.wallX, 0, W-L.wallX, H);
    for(let y=0;y<H;y+=4) { c.fillStyle = PAL.tileLn; c.fillRect(L.wallX, y, W-L.wallX, 1); }
    for(let y=0;y<H;y+=4) for(let x=L.wallX + ((y/4)%2?2:0); x<W; x+=5){ px(x, y+1, PAL.tileLn); px(x,y+2,PAL.tileLn); }
    for(let i=0;i<(W-L.wallX)*H*0.08;i++){ px(L.wallX + ((r()*(W-L.wallX))|0), (r()*H)|0, r()<.5?PAL.t2:PAL.t3); }
    // đường xe máy phía Đài Loan
    const rx = W - 11; if(rx > L.wallX + 18){
      c.fillStyle = PAL.road; c.fillRect(rx, 0, 9, H);
      for(let y=1;y<H;y+=5){ px(rx+4, y, PAL.roadLn); px(rx+4, y+1, PAL.roadLn); }
      c.fillStyle = PAL.grass; c.fillRect(rx-3, 0, 3, H);
      for(let y=0;y<H;y++) if(r()<.35) px(rx-3 + ((r()*3)|0), y, PAL.palm2);
      this.roadX = rx;
    } else this.roadX = null;
    // rào dây giữa các làn
    const ys = L.ys;
    for(let i=0;i<ys.length-1;i++){
      const y = Math.round((ys[i] + ys[i+1]) / 2);
      const turnRight = (i % 2 === 0);
      const x0 = turnRight ? L.xL - 5 : L.xL + 5, x1 = turnRight ? L.xR - 5 : L.xR + 5;
      c.fillStyle = PAL.rope; c.fillRect(x0, y, x1-x0, 1);
      for(let x=x0; x<=x1; x+=8){ c.fillStyle = PAL.post; c.fillRect(x, y-1, 1, 3); px(x, y-1, PAL.postTop); }
      c.fillStyle = PAL.shadow; c.fillRect(x0, y+1, x1-x0, 1);
    }
    if(ys.length > 1){ // rào ngoài cùng phía trên
      c.fillStyle = PAL.rope; c.fillRect(0, ys[0]-4, L.xR + 5, 1);
      for(let x=2; x<=L.xR+5; x+=8){ c.fillStyle = PAL.post; c.fillRect(x, ys[0]-5, 1, 3); px(x, ys[0]-5, PAL.postTop); }
    }
    // vạch chờ trước cửa sổ
    for(let y=L.standY-3; y<=L.standY+3; y+=2) px(L.standX-3, y, '#b8963e');
    // tường biên giới có cổng
    c.fillStyle = PAL.wallSh; c.fillRect(L.wallX+3, 0, 1, H);
    c.fillStyle = PAL.wall; c.fillRect(L.wallX, 0, 3, L.gateY-4); c.fillRect(L.wallX, L.gateY+4, 3, H-L.gateY-4);
    c.fillStyle = PAL.wallTop; c.fillRect(L.wallX+1, 0, 1, L.gateY-4); c.fillRect(L.wallX+1, L.gateY+4, 1, H-L.gateY-4);
    for(let y=2;y<H;y+=6){ if(Math.abs(y-L.gateY) > 5) px(L.wallX+1, y, '#8f8870'); }
    // vạch cổng
    for(let y=L.gateY-3;y<=L.gateY+3;y+=2){ px(L.wallX, y, '#b8963e'); px(L.wallX+2, y+1, '#1b1a17'); }
    // cây cọ (nhìn từ trên)
    const palm = (x,y)=>{ c.fillStyle = PAL.shadow; c.fillRect(x-2, y+2, 7, 3);
      const P = ['..g.g..','.ggGgg.','gGGtGGg','.ggGgg.','..g.g..'];
      P.forEach((row,j)=>[...row].forEach((ch,i)=>{ if(ch!=='.') px(x-3+i, y-2+j, ch==='g'?PAL.palm:ch==='G'?PAL.palm2:PAL.trunk); })); };
    if(this.roadX){ palm(this.roadX-8, 5); if(H > 40) palm(this.roadX-7, H-9); }
    if(!this.opts.demo || W > 100) palm(4, H-4);
  }

  /* ---------- nhân vật ---------- */
  person(o){ const seed = o.seed|0; return Object.assign({s:-6, cloth:CLOTH[seed % CLOTH.length], hair:HAIR[(seed>>3) % HAIR.length], walk:0, wt:0, cat:false}, o); }
  reset(){ this.q = []; this.cur = null; this.leavers = []; this.alarm = false; this.progress = 0; }
  setQueue(list, instant){
    // list: [{seed, cat}] những người đang chờ (không gồm người ở cửa sổ)
    const n = Math.min(list.length, this.L.cap);
    while(this.q.length > n) this.q.pop();
    while(this.q.length < n){
      const i = this.q.length, last = this.q[i-1];
      const s0 = last ? Math.min(last.s - this.L.sp, -6) : -6;
      this.q.push(this.person(Object.assign({}, list[i] || {seed:i*7+3}, {s: Math.min(s0, this.qTarget(i))})));
    }
    this.q.forEach((p,i)=>{ if(list[i]){ p.cat = !!list[i].cat; } if(instant) p.s = this.qTarget(i); });
  }
  callNext(){
    if(this.cur) this.leave('deny');
    const p = this.q.shift(); if(!p){ this.cur = null; return; }
    this.cur = p; p.target = this.L.len;
  }
  leave(decision){
    const p = this.cur; if(!p) return; this.cur = null;
    const L = this.L, [x, y] = this.at(L, p.s);
    let pts;
    if(decision === 'approve') pts = [[x,y],[L.wallX-2, L.gateY],[L.wallX+8, L.gateY],[L.wallX+16, L.gateY+3],[this.W+8, L.gateY+3]];
    else if(decision === 'detain'){
      // bảo vệ đi tới rồi dẫn đi
      const g = this.person({seed:0, guard:true});
      g.path = this.mkPath([[L.wallX+6, L.gateY+5],[L.wallX+6, L.gateY],[L.wallX-3, L.gateY],[x+2, y+1]]); g.u = 0;
      g.then = ()=>{ const out = [[x+2,y+1],[L.wallX-2, L.gateY],[L.wallX+7, L.gateY],[L.wallX+7, this.H+8]];
        g.path = this.mkPath(out); g.u = 0; g.then = null; g.speed = 9;
        p.path = this.mkPath([[x,y]].concat(out.slice(1).map(([a,b])=>[a-1,b-3]))); p.u = 0; p.speed = 9; p.wait = false; };
      p.path = this.mkPath([[x,y],[x,y]]); p.u = 0; p.wait = true;
      this.leavers.push(p, g); return;
    }
    else pts = [[x,y],[x, Math.min(this.H-3, y+5)],[-8, Math.min(this.H-3, y+5)]];
    p.path = this.mkPath(pts); p.u = 0; p.speed = decision === 'approve' ? 11 : 8;
    this.leavers.push(p);
  }
  setProgress(k){ this.progress = Math.max(0, Math.min(1, k)); }
  setAlarm(on){ this.alarm = !!on; }

  /* ---------- vòng lặp ---------- */
  start(){ if(this.running) return; this.running = true; this.last = performance.now(); this.acc = 0; const loop = now=>{ if(!this.running) return; const dt = Math.min(0.1, (now - this.last)/1000); this.last = now; this.acc += dt; if(this.acc >= 1/14){ this.update(this.acc); this.draw(); this.acc = 0; } this.raf = requestAnimationFrame(loop); }; this.raf = requestAnimationFrame(loop); }
  stop(){ this.running = false; cancelAnimationFrame(this.raf); }
  step(p, dist, dt){ p.wt += dt; if(dist > 0.01){ if(p.wt > 0.16){ p.walk ^= 1; p.wt = 0; } } else p.walk = 0; }
  update(dt){
    this.t += dt;
    const sp = 10;
    this.q.forEach((p,i)=>{ const tg = this.qTarget(i); const d = Math.min(sp*dt, Math.max(0, tg - p.s)); p.s += d; this.step(p, d, dt); });
    if(this.cur){ const p = this.cur; const d = Math.min(sp*dt, Math.max(0, p.target - p.s)); p.s += d; this.step(p, d, dt); }
    this.leavers = this.leavers.filter(p=>{
      if(p.wait){ this.step(p, 0, dt); return true; }
      const d = Math.min((p.speed||10)*dt, p.path.len - p.u); p.u += d; this.step(p, d, dt);
      if(p.u >= p.path.len - 0.01){ if(p.then){ p.then(); return true; } return false; }
      return true;
    });
    // xe máy chạy qua
    if(this.roadX){
      this.nextScooter -= dt;
      if(this.nextScooter <= 0){ this.nextScooter = 3 + Math.random()*6; const down = Math.random()<.5; this.scooters.push({x:this.roadX + (down?2:5), y: down?-5:this.H+5, v: (down?1:-1)*(16+Math.random()*10), c:CLOTH[(Math.random()*CLOTH.length)|0]}); }
      this.scooters.forEach(s=>s.y += s.v*dt); this.scooters = this.scooters.filter(s=>s.y > -8 && s.y < this.H+8);
    }
    if(this.opts.demo) this.demo(dt);
  }
  demo(dt){
    this.demoT += dt;
    if(this.q.length < this.L.cap){ this.setQueue(Array.from({length:this.q.length+1}, (_,i)=>this.q[i] || {seed:(Math.random()*999)|0})); }
    if(!this.cur && this.demoT > 1.2){ this.callNext(); this.demoT = 0; }
    if(this.cur && this.cur.s >= this.L.len - 0.1 && this.demoT > 1.8){ const r = Math.random(); this.leave(r < .6 ? 'approve' : r < .9 ? 'deny' : 'detain'); this.demoT = 0; }
  }

  /* ---------- vẽ ---------- */
  drawPerson(c, x, y, p, now){
    x = Math.round(x); y = Math.round(y);
    c.fillStyle = PAL.shadow; c.fillRect(x-1, y+1, 4, 2);
    if(p.cat){ c.fillStyle = '#9a7a52'; c.fillRect(x, y-1, 3, 2); c.fillRect(x-1, y-2, 1, 1); c.fillRect(x+1, y-2, 1, 1); c.fillStyle = '#7a5a3a'; c.fillRect(x+3, y-1 - p.walk, 1, 1); return; }
    const body = p.guard ? PAL.guard : p.cloth;
    c.fillStyle = body; c.fillRect(x-1, y-1, 3, 2);
    c.fillStyle = p.guard ? PAL.guardHat : p.hair; c.fillRect(x, y-3, 1, 2);
    if(!p.guard) { c.fillStyle = PAL.skin; c.fillRect(x, y-2, 1, 1); }
    else { c.fillStyle = PAL.guardHat; c.fillRect(x-1, y-3, 3, 1); }
    c.fillStyle = '#1b1a17'; if(p.walk){ c.fillRect(x-1, y+1, 1, 1); } else { c.fillRect(x+1, y+1, 1, 1); }
  }
  draw(){
    const {ctx:c, W, H, L} = this; if(!L) return;
    c.drawImage(this.layer, 0, 0);
    // xe máy
    this.scooters.forEach(s=>{ const y = Math.round(s.y); c.fillStyle = PAL.shadow; c.fillRect(s.x, y+1, 3, 5); c.fillStyle = '#1b1a17'; c.fillRect(s.x+1, y, 1, 5); c.fillStyle = s.c; c.fillRect(s.x, y+1, 3, 2); c.fillStyle = '#d9cfb5'; c.fillRect(s.x+1, y+2, 1, 1); });
    // người
    const actors = [];
    this.q.forEach(p=>{ const [x,y] = this.at(L, p.s); actors.push([x,y,p]); });
    if(this.cur){ const [x,y] = this.at(L, this.cur.s); actors.push([x,y,this.cur]); }
    this.leavers.forEach(p=>{ const [x,y] = this.at(p.path, p.u); actors.push([x,y,p]); });
    // bảo vệ đứng gác
    const blink = Math.floor(this.t*0.7) % 6 === 0;
    actors.push([L.wallX+6, L.gateY-5, {guard:true, walk:0}], [L.wallX+6 + (blink?1:0), L.gateY+6, {guard:true, walk:0}]);
    actors.sort((a,b)=>a[1]-b[1]).forEach(([x,y,p])=>this.drawPerson(c, x, y, p));
    // trạm gác (mái) — che lên người
    const bx = L.wallX - 2, by = L.standY - 6, bw = 12, bh = 8;
    c.fillStyle = PAL.shadow; c.fillRect(bx+1, by+1, bw, bh);
    c.fillStyle = PAL.roofEdge; c.fillRect(bx-1, by-1, bw+2, bh+2);
    c.fillStyle = PAL.roof; c.fillRect(bx, by, bw, bh);
    c.fillStyle = PAL.roof2; for(let x=bx+1; x<bx+bw; x+=2) c.fillRect(x, by, 1, bh);
    c.fillStyle = '#6a6d63'; c.fillRect(bx, by, bw, 1);
    // cửa sổ quay về phía hàng người
    c.fillStyle = this.cur && this.cur.s >= L.len - 0.2 ? PAL.lamp : '#8a7a48'; c.fillRect(bx-1, L.standY-2, 1, 4);
    // đèn trên mái
    const on = this.alarm ? (Math.floor(this.t*6) % 2 === 0) : true;
    c.fillStyle = this.alarm ? (on ? PAL.red : PAL.red2) : (Math.floor(this.t*1.2)%2 ? '#6c8a4a' : '#4f6a35');
    c.fillRect(bx + bw - 3, by + 1, 2, 2);
    // cờ trên cột
    const fx = bx + 3, fy = by - 6, wv = Math.floor(this.t*3) % 2;
    c.fillStyle = '#1b1a17'; c.fillRect(fx, fy, 1, 7);
    c.fillStyle = '#a8322a'; c.fillRect(fx+1, fy, 5, 3); if(wv) c.fillRect(fx+6, fy+1, 1, 2);
    c.fillStyle = '#2b3a78'; c.fillRect(fx+1, fy, 2, 2); c.fillStyle = '#e8e0cc'; c.fillRect(fx+2, fy, 1, 1);
    // quầng đèn đêm (theo tiến độ trong ngày)
    const k = this.progress;
    if(k > 0){
      c.fillStyle = `rgba(16,20,40,${(0.42*k).toFixed(3)})`; c.fillRect(0,0,W,H);
      c.fillStyle = `rgba(230,194,90,${(0.16*k).toFixed(3)})`; for(let r=7;r>2;r-=2){ c.fillRect(bx - r, L.standY - r, r*2+4, r*2); }
    }
    if(this.alarm && on){ c.fillStyle = 'rgba(192,64,46,.18)'; c.fillRect(0,0,W,H); }
  }
}

window.SCENE = { Scene };
})();
