/* game.js — 寶島關口 · Cửa Khẩu Bảo Đảo */
(function(){
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const {Z, Notebook, esc} = ZH;

/* ================= Tiện ích ================= */
const R = {
  int:(a,b)=>a+Math.floor(Math.random()*(b-a+1)),
  pick:a=>a[Math.floor(Math.random()*a.length)],
  chance:p=>Math.random()<p,
  shuffle:a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
};
const shortVi = v => String(v||'').split(/[,;(]/)[0].trim();
const fmtDate = dt => `${dt.getFullYear()}年${dt.getMonth()+1}月${dt.getDate()}日`;
const addDays = (dt,n) => { const x = new Date(dt); x.setDate(x.getDate()+n); return x; };
const dayDate = day => { const [y,m,d] = GAME.START_DATE; return new Date(y, m-1, d+day-1); };
function toast(msg, cls, ms){
  const t = document.createElement('div'); t.className = 'toast '+(cls||''); t.innerHTML = msg;
  $('#toast').appendChild(t); setTimeout(()=>t.remove(), ms||2200);
}
function sfx(n){ AUDIO.play(n); }

/* ================= Trạng thái ================= */
const SAVE_KEY = 'bdg_save_v1';
const PROG_KEY = 'bdg_progress_v1'; // các ngày đã mở khóa, giữ lại qua nhiều lần chơi
let P = Notebook.load();
let S = null;   // trạng thái chiến dịch
let D = null;   // trạng thái ngày
let E = null;   // khách hiện tại
let mode = '';  // '', 'insp', 'tr'
let screenStack = [];

function newState(){
  const pg = Store.get(PROG_KEY, {maxDay:1, checkpoints:{}});
  return {day:1, maxDay:pg.maxDay||1, money:GAME.START_MONEY, upgrades:{}, decos:[], final:null, hasCard:false,
    stats:{cites:0, detainedInnocent:0, bribes:0, pineapple:0, slipperWins:0, shutterWins:0, eventFails:0, assistantWrong:0, tofu:0, society:0, trUses:0, perfectDays:0, correct:0, processed:0},
    hungryCat:0, sadGrandma:0, checkpoints:pg.checkpoints||{}};
}
function snapshot(){ const c = JSON.parse(JSON.stringify(S)); delete c.checkpoints; return c; }
function saveGame(){ if(S){ Store.set(SAVE_KEY, S); Store.set(PROG_KEY, {maxDay:S.maxDay, checkpoints:S.checkpoints}); } }
function loadGame(){ return Store.get(SAVE_KEY, null); }

const RULE_DAY = {};
GAME.RULES.forEach(r=>{ if(!(r.key in RULE_DAY)) RULE_DAY[r.key] = r.day; });
Object.assign(RULE_DAY, {events:11, bribes:4, society:4});
const F = k => (D ? D.featDay : 1) >= (RULE_DAY[k] || 99);

/* ================= Màn hình ================= */
const REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function show(id){
  const cur = ($('.screen.active')||{}).id;
  $$('.screen').forEach(s=>s.classList.toggle('active', s.id === id));
  const scr = document.getElementById(id);
  if(cur !== id){
    scr.classList.remove('enter'); void scr.offsetWidth; scr.classList.add('enter');
    if(!REDUCED && cur){ const c = $('#curtain'); c.classList.remove('play'); void c.offsetWidth; c.classList.add('play'); sfx('paper'); }
  }
  if(TITLE_SC){ id === 'scr-title' ? TITLE_SC.start() : TITLE_SC.stop(); }
  if(YARD){ id === 'scr-booth' ? YARD.start() : YARD.stop(); }
  setMode('');
  updateFab();
}
// màn chào đầu ngày (bảng tiêu đề ngày làm việc)
function dayIntro(day, sub){
  if(REDUCED) return;
  const el = document.createElement('div'); el.id = 'dayintro';
  el.innerHTML = `<div class="di"><div class="di-top px">入境檢查站 · 寶島關口</div><span class="px di-day">第${day}天</span><div class="di-sub"></div><div class="di-hint">chạm để bỏ qua</div></div>`;
  el.onclick = ()=>{ el.classList.add('out'); setTimeout(()=>el.remove(), 300); };
  $('#app').appendChild(el); sfx('stamp');
  const box = el.querySelector('.di-sub'); let i = 0;
  setTimeout(function type(){ if(!el.isConnected) return; box.textContent = sub.slice(0, ++i); if(i % 3 === 0) sfx('blip'); if(i < sub.length) setTimeout(type, 32); }, 520);
  setTimeout(()=>el.classList.add('out'), 2100);
  setTimeout(()=>el.remove(), 2600);
}
// chữ hiện dần như máy in / máy đánh chữ
function typeIn(el, speed){
  if(REDUCED) return;
  const cs = el.querySelectorAll('.zh .c'); speed = speed || 26;
  cs.forEach((c,i)=>{ c.style.animationDelay = (i*speed) + 'ms'; });
  el.classList.add('typing');
  setTimeout(()=>el.classList.remove('typing'), cs.length*speed + 60);
}
function shake(){ if(REDUCED) return; const a = $('#app'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); setTimeout(()=>a.classList.remove('shake'), 320); }
// đếm số dần lên
function countUp(root){
  if(REDUCED) return;
  root.querySelectorAll('.stat b').forEach((b,i)=>{
    const m = b.textContent.match(/^([+−-]?)(\d+)(.*)$/); if(!m) return;
    const target = +m[2]; if(!target) return;
    const t0 = performance.now() + i*70, dur = 650;
    const tick = now=>{ const k = Math.max(0, Math.min(1, (now - t0)/dur)); b.textContent = m[1] + Math.round(target*k) + m[3]; if(k<1) requestAnimationFrame(tick); };
    b.textContent = m[1] + '0' + m[3]; requestAnimationFrame(tick);
  });
}
function applySettings(){
  const st = P.settings;
  AUDIO.setVolumes(st.music, st.sfx);
  document.body.classList.toggle('pixeltext', !!st.pixelText);
  ZH.setPinyin(!!(S && S.upgrades.pinyin && st.pinyin !== false));
}

/* ================= Tranh pixel ================= */
function pixelSVG(rows, pal, scale){
  scale = scale || 1;
  let r = '';
  rows.forEach((row,y)=>{ [...row].forEach((ch,x)=>{ if(ch !== '.' && pal[ch]) r += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${pal[ch]}"/>`; }); });
  return `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">${r}</svg>`;
}
const PERSON = ['..hhhh..','.hhhhhh.','.hssssh.','.ssssss.','..ssss..','.cccccc.','cccccccc','cccccccc','s.cccc.s','..pppp..','..p..p..','..p..p..'];
const CATSPR = ['.k....k.','.kk..kk.','.kkkkkk.','kkwkkwkk','kkkppkkk','.kkkkkk.','.kkkkkk.','.k.kk.k.'];
const CLOTHES = ['#5a3a33','#3c4a3f','#4a4a52','#6b5a3a','#4f3f55','#5b5040','#3e4a4a'];
function personSVG(seed){ return pixelSVG(PERSON, {h:['#1b1a17','#3a2a20','#5a4030','#2b2b2b'][seed%4], s:'#a88f70', c:CLOTHES[seed%CLOTHES.length], p:'#2a2826'}); }
function catSVG(){ return pixelSVG(CATSPR, {k:'#9a7a52', w:'#d6ccaf', p:'#a0604f'}); }

let TITLE_SC = null, YARD = null;
function titleArt(){
  if(!window.SCENE) return;
  TITLE_SC = new SCENE.Scene($('#title-cv'), {px:3, demo:true});
  TITLE_SC.setQueue(Array.from({length:TITLE_SC.L.cap}, (_,i)=>({seed:i*37+5, cat:i===4})), true);
  TITLE_SC.start();
}
const COVERS = ['#5b2c27','#2c3d5c','#3c4a2a','#4d3955','#5c4826','#284848','#3b3b38','#55302f'];
function coverColor(e){ if(e.local) return '#2e4a36'; if(e.cat) return '#6b4a35'; let h = 0; for(const ch of e.country.zh) h = (h*31 + ch.charCodeAt(0)) >>> 0; return COVERS[h % COVERS.length]; }

/* ================= Tiêu đề / menu ================= */
function goHome(){ show('scr-title'); D = null; menuLabel(); }
function menuLabel(){
  const sv = loadGame(); const cont = $('[data-act="continue"]');
  cont.innerHTML = sv ? `<span class="px">繼續</span> Chơi tiếp · Ngày ${sv.day}` : `<span class="px">開始</span> Bắt đầu chơi`;
}
function startCampaign(fresh){
  if(fresh || !S) S = newState();
  applySettings();
  startDay(S.day);
}
function act_continue(){
  const sv = loadGame();
  if(sv){ S = sv; startCampaign(false); }
  else { S = newState(); saveGame(); openHelp(true); }
}

/* ================= Bắt đầu ngày ================= */
function lessonForDay(day){ return LESSONS[Math.min(day, LESSONS.length) - 1]; }
function startDay(day, endless){
  S.day = day;
  if(!endless){ S.checkpoints[day] = snapshot(); S.maxDay = Math.max(S.maxDay, day); saveGame(); }
  const L = endless ? R.pick(LESSONS.slice(0, Math.max(1,S.maxDay))) : lessonForDay(day);
  D = {
    day, featDay: endless ? Math.min(S.maxDay, 30) : day, endless: !!endless, lesson: L, lessonIdx: LESSONS.indexOf(L),
    today: dayDate(day), idx:0, entrants:[], correct:0, wrong:0, cites:0, citeList:[], mist:{}, seen:new Set(), lookups:new Set(), wrongWords:new Set(),
    bribeMoney:0, detainBonus:0, eventMoney:0, eventAt: R.int(3,7), eventDone:false, inspMiss:0, interroWrong:0, reasonWrong:0,
    special: endless ? {} : (GAME.DAY_SPECIAL[day] || {}), wanted:[], society:null
  };
  const newSet = new Set(L.words.map(w=>w.w));
  D.newSet = newSet;
  ZH.setSeenHook(ws=>{ if(D) ws.forEach(w=>{ if(newSet.has(w)) D.seen.add(w); }); });
  if(F('wanted')) D.wanted = [genName(R.pick(GAME.COUNTRIES.filter(c=>!c.cat))), genName(R.pick(GAME.COUNTRIES.filter(c=>!c.cat)))];
  if(!endless){
    const soc = GAME.SOCIETY.find(s=>s.day===day);
    if(soc && (soc.intro || S.hasCard)) D.society = soc;
  }
  planDay();
  if(endless){ D.endlessScore = 0; enterBooth(); return; }
  renderNews();
}

/* ================= UI-02 Báo buổi sáng ================= */
function renderNews(){
  const L = D.lesson, day = D.day;
  const hl = D.newSet;
  let h = `<div class="paper"><div class="mast"><span class="px">寶島日報</span><small>BẢO ĐẢO NHẬT BÁO · Báo sáng</small>
    <div class="date"><span>${Z(fmtDate(D.today))}</span><span>第${day}天 · Ngày ${day}</span></div></div>`;
  L.news.forEach(n=>{ h += `<div class="hl">${Z(n.zh,{vi:n.vi, hl, track:true})}<div class="vi hide" data-reveal>${esc(n.vi)}</div></div>`; });
  h += `<p style="font-size:12px;color:var(--ink2);margin:8px 0 0">Từ <mark class="nw">được tô</mark> là từ mới của bài <b>${L.book}-${L.lesson} 「${esc(L.zh)}」</b>. Chạm vào dòng tiếng Việt mờ để xem nghĩa, hoặc dùng <span class="px">譯</span> phiên dịch viên.</p>`;
  // thông báo quy định
  const newRules = GAME.RULES.filter(r=>r.day===day);
  const sp = D.special;
  let notice = '';
  newRules.forEach(r=>{ notice += `<div class="rule"><span class="newbadge">新</span>${Z(r.zh,{vi:r.vi})}${P.settings.viRules?`<div class="vi">${esc(r.vi)}</div>`:''}</div>`; });
  if(sp.confiscatePassport) notice += `<div class="rule">📌 ${Z(`今天要沒收${sp.confiscatePassport}人的護照。`,{vi:`Hôm nay phải tịch thu hộ chiếu của người ${countryVi(sp.confiscatePassport)}.`})}${P.settings.viRules?`<div class="vi">Hôm nay tịch thu hộ chiếu người ${esc(countryVi(sp.confiscatePassport))} (vẫn xét nhập cảnh bình thường, rồi bấm <b>沒收</b> trên hộ chiếu).</div>`:''}</div>`;
  if(sp.confiscateItem){ const it = GAME.SILLY_ITEMS.find(i=>i.zh===sp.confiscateItem);
    notice += `<div class="rule">📌 ${Z(`今天要沒收所有的${it.zh}！${it.why}`,{vi:`Hôm nay phải tịch thu tất cả ${it.vi}! ${it.whyVi}`})}${P.settings.viRules?`<div class="vi">Tịch thu mọi ${esc(it.vi)} ${it.e}: bấm <b>沒收</b> trên đồ vật. ${esc(it.whyVi)}</div>`:''}</div>`; }
  if(sp.banned) notice += `<div class="rule">⛔ ${Z(`今天${sp.banned}人不可以入境。${sp.bannedWhy[0]}`,{vi:`Hôm nay người ${countryVi(sp.banned)} không được nhập cảnh. ${sp.bannedWhy[1]}`})}${P.settings.viRules?`<div class="vi">Hôm nay cấm người ${esc(countryVi(sp.banned))}. ${esc(sp.bannedWhy[1])}</div>`:''}</div>`;
  if(D.wanted.length) notice += `<div class="rule">🚨 ${Z('通緝名單：'+D.wanted.join('、'),{vi:'Danh sách truy nã: '+D.wanted.join(', ')})}${P.settings.viRules?'<div class="vi">Danh sách truy nã hôm nay. Người trùng tên → thẩm vấn, lấy vân tay rồi so sánh.</div>':''}</div>`;
  if(D.society && !D.society.intro) notice += `<div class="rule">🟣 ${Z('今天好像有人要給你一封信……',{vi:'Hôm nay hình như có người muốn đưa bạn một lá thư...'})}</div>`;
  if(notice) h += `<div class="notice"><h3><span class="px">今日公告</span> · Thông báo hôm nay</h3>${notice}</div>`;
  h += `<div class="notice" style="background:#eaf8ff"><h3><span class="px">本課</span> · Bài hôm nay: ${esc(L.vi)}</h3>
        <div style="font-size:13px">Chủ đề: ${esc(L.topic)} · ${L.words.length} từ mới · ${L.grammar.length} điểm ngữ pháp</div>
        <div class="chips">${L.words.slice(0,14).map(w=>`<span class="chip">${Z(w.w)}<small>${esc(shortVi(w.vi))}</small></span>`).join('')}${L.words.length>14?`<span class="chip">+${L.words.length-14}…</span>`:''}</div></div>`;
  h += `</div><div class="news-actions"><button class="btn" data-act="lesson-vocab">📚 Học từ mới</button><button class="btn pri" data-act="go-work"><span class="px">上班</span> Bắt đầu làm việc ▶</button></div>`;
  $('#news-body').innerHTML = h;
  $('#news-body').scrollTop = 0;
  show('scr-news');
  dayIntro(day, `${fmtDate(D.today)} · Bài ${L.book}-${L.lesson}`);
}
function countryVi(zh){ const c = GAME.COUNTRIES.find(c=>c.zh===zh); return c ? c.vi : zh; }

/* ================= Sinh khách (CN-01..CN-11) ================= */
function genName(country){
  if(country && country.cat) return R.pick(GAME.CAT_NAMES);
  return R.pick(GAME.SURNAMES) + R.pick(GAME.GIVEN) + (R.chance(0.75) ? R.pick(GAME.GIVEN) : '');
}
function mutateName(n){
  const idx = R.shuffle([...Array(n.length).keys()]);
  for(const i of idx){ const s = GAME.SIMILAR[n[i]]; if(s) return n.slice(0,i) + s + n.slice(i+1); }
  return n + '一';
}
function genNo(){ let s = '3'; for(let i=0;i<8;i++) s += R.int(0,9); return s; }
function mutateNo(no){
  const a = no.split(''); const i = R.int(1, a.length-2);
  if(R.chance(0.5) && a[i] !== a[i+1]){ [a[i],a[i+1]] = [a[i+1],a[i]]; }
  else { a[i] = String((+a[i] + R.int(1,8)) % 10); }
  return a.join('');
}
function genIdNo(){ return R.pick(['A','B','E','F','H']) + R.int(1,2) + String(R.int(10000000,99999999)); }
function randDob(cat){ const y = cat ? R.int(2016,2024) : R.int(1955,2007); return new Date(y, R.int(0,11), R.int(1,28)); }
function mutateDate(dt){ const x = new Date(dt); if(R.chance(0.5)) x.setFullYear(x.getFullYear() + (R.chance(.5)?1:-1)*R.int(1,3)); else x.setDate(x.getDate() + (R.chance(.5)?1:-1)*R.int(1,9)); return x; }

function problemCandidates(e){
  const c = ['NAME','EXPIRED'];
  if(F('city')) c.push('CITY');
  if(!e.local){
    if(F('permit')) c.push('NO_PERMIT');
    if(F('permitNo')) c.push('PERMIT_NO','PERMIT_NAME');
    if(F('purpose')) c.push('PURPOSE');
    if(F('duration')) c.push('DURATION','PERMIT_EXP');
    if(F('work') && e.purpose==='工作') c.push('NO_WORK','WORK','WORK');
    if(F('company') && e.purpose==='工作') c.push('COMPANY');
    if(F('student') && e.purpose==='讀書') c.push('NO_STUDENT','STUDENT','STUDENT');
  } else if(F('idcard')) c.push('NO_ID','DOB','DOB');
  if(F('scan')) c.push('WEIGHT');
  if(F('birthday')) c.push('BIRTHDAY');
  if(F('health')) c.push('HEALTH');
  return c;
}
const RULE_PROBLEMS = {city:['CITY'], permit:['NO_PERMIT'], permitNo:['PERMIT_NO','PERMIT_NAME'], purpose:['PURPOSE'], idcard:['NO_ID','DOB'], duration:['DURATION','PERMIT_EXP'], work:['NO_WORK','WORK'], scan:['WEIGHT'], student:['NO_STUDENT','STUDENT'], birthday:['BIRTHDAY'], health:['HEALTH'], company:['COMPANY']};

function planDay(){
  const n = 10;
  const rate = Math.min(0.62, 0.36 + D.featDay * 0.015);
  const slots = [];
  for(let i=0;i<n;i++) slots.push({});
  let nProb = Math.round(n*rate);
  const order = R.shuffle([...Array(n).keys()]);
  for(let k=0;k<nProb;k++) slots[order[k]].wantProblem = true;
  // nhấn mạnh quy định mới
  const newKeys = GAME.RULES.filter(r=>r.day===D.featDay).map(r=>r.key);
  const focus = [].concat(...newKeys.map(k=>RULE_PROBLEMS[k]||[]));
  // quốc gia bị cấm
  const sp = D.special;
  if(sp.banned){ [order[nProb], order[(nProb+1)%n]].forEach(i=>{ slots[i] = {forceProblem:'BANNED', country:sp.banned}; }); }
  if(sp.confiscatePassport){ [order[(nProb+2)%n], order[(nProb+3)%n]].forEach(i=>{ slots[i].country = sp.confiscatePassport; }); }
  if(sp.confiscateItem){ R.shuffle([...Array(n).keys()]).slice(0,3).forEach(i=>{ slots[i].item = sp.confiscateItem; }); }
  if(F('wanted')){ const i = order[R.int(0, n-1)]; slots[i] = Object.assign(slots[i], {forceProblem:'WANTED'}); delete slots[i].country; }
  if(D.society){
    const soc = D.society;
    slots[1].note = true;
    if(soc.password){ slots[5] = {forceProblem: R.pick(['NAME','EXPIRED']), password:true}; }
    if(soc.task==='book'){ slots[6] = {societyBook:true, wantProblem:false}; }
    if(soc.task==='detain'){ slots[6] = {societyCat:true, country:'貓咪王國', wantProblem:false}; }
  }
  D.entrants = slots.map((sl,i)=>makeEntrant(sl, focus, i));
}

function makeEntrant(sl, focus, i){
  let country = sl.country ? GAME.COUNTRIES.find(c=>c.zh===sl.country) : null;
  if(sl.forceProblem === 'WANTED') country = R.pick(GAME.COUNTRIES.filter(c=>!c.cat && c.zh !== D.special.banned));
  if(!country){
    const pool = GAME.COUNTRIES.filter(c=>!(D.special.banned && c.zh===D.special.banned));
    country = R.chance(0.22) ? pool[0] : R.pick(pool);
    if(country.cat && R.chance(0.5)) country = R.pick(pool);
  }
  const local = !!country.local, cat = !!country.cat;
  let name = sl.societyCat ? '豆花' : sl.societyBook ? '白' + R.pick(GAME.GIVEN) + R.pick(GAME.GIVEN) : genName(country);
  const sex = sl.societyBook ? '男' : R.pick(['男','女']);
  const dob = randDob(cat);
  const purpose = local ? null : R.pick(Object.keys(GAME.PURPOSES));
  const dur = R.pick(GAME.DURATIONS);
  const today = D.today;
  const passport = {name, sex, country:country.zh, city:R.pick(country.cities), dob, no:genNo(), exp:addDays(today, R.int(20,1600)), weight: cat ? R.int(4,9) : R.int(45,92)};
  const e = {id:i, name, country, local, cat, purpose, dur, sex, docs:{passport}, items:[], transcript:[], problem:null, st:{found:false, interrogated:false, scanned:false, fp:false, stamp:null, reason:null, conf:new Set(), bribeTaken:false, noteRead:false}, seed:R.int(0,99)};
  e.weightActual = passport.weight;
  if(F('permit') && !local) e.docs.permit = {name, no:passport.no, purpose, duration:dur[0], exp:addDays(today, R.int(8,200))};
  if(F('idcard') && local) e.docs.idcard = {name, dob, addr:R.pick(country.cities)+'市'+R.pick(['大安區','中山路','和平東路','民生路'])+R.int(1,300)+'號', no:genIdNo()};
  if(F('work') && purpose==='工作') e.docs.work = {name, company:R.pick(GAME.COMPANIES), exp:addDays(today, R.int(20,700))};
  if(F('student') && purpose==='讀書') e.docs.student = {name, school:R.pick(GAME.SCHOOLS), exp:addDays(today, R.int(20,700))};
  e.saidPurpose = purpose; e.saidDur = dur; e.saidCompany = e.docs.work ? e.docs.work.company : null;
  e.saidBirthday = dob;

  // chọn vấn đề
  let p = sl.forceProblem || null;
  if(!p && sl.wantProblem){
    const cands = problemCandidates(e);
    const fc = focus.filter(x=>cands.includes(x));
    p = (fc.length && R.chance(0.45)) ? R.pick(fc) : R.pick(cands);
  }
  if(p === 'WANTED'){
    name = R.pick(D.wanted); e.name = name; passport.name = name;
    ['permit','idcard','work','student'].forEach(k=>{ if(e.docs[k]) e.docs[k].name = name; });
    e.wantedActual = R.chance(0.6);
    e.fpType = R.int(0,2); e.fpSeed = R.int(1,999);
    e.fpRecType = e.wantedActual ? e.fpType : (e.fpType + R.int(1,2)) % 3;
    e.fpRecSeed = e.wantedActual ? e.fpSeed : e.fpSeed + R.int(3,60);
  }
  applyProblem(e, p);
  e.problem = p;
  e.password = !!sl.password; e.societyCat = !!sl.societyCat; e.societyBook = !!sl.societyBook;
  // đồ vật
  if(sl.item){ const it = GAME.SILLY_ITEMS.find(x=>x.zh===sl.item); e.items.push({zh:it.zh, vi:it.vi, e:it.e, must:true}); }
  else if(D.featDay >= 8 && R.chance(0.18)){ const it = R.pick(GAME.SILLY_ITEMS.filter(x=>x.zh!==D.special.confiscateItem)); e.items.push({zh:it.zh, vi:it.vi, e:it.e, must:false}); }
  if(sl.societyBook) e.items.push({zh:'書', vi:'cuốn sách', e:'📕', must:false, society:true});
  if(D.special.confiscatePassport === country.zh && !local) e.mustConfPassport = true;
  // hối lộ / van xin
  if(F('bribes') && R.chance(e.problem ? 0.22 : 0.08)) e.bribe = R.pick(GAME.BRIBES);
  if(e.problem && e.problem !== 'WANTED' && R.chance(0.3)) e.plea = R.pick(GAME.PLEAS);
  e.note = !!sl.note;
  buildTranscript(e);
  return e;
}

function applyProblem(e, p){
  const d = e.docs, today = D.today;
  const other = arr => { let x; do{ x = R.pick(arr); } while(arr.length>1 && x === undefined); return x; };
  switch(p){
    case 'NAME': d.passport.name = mutateName(e.name); break;
    case 'EXPIRED': d.passport.exp = addDays(today, -R.int(1, 260)); break;
    case 'CITY': { const oc = R.pick(GAME.COUNTRIES.filter(c=>c.zh!==e.country.zh)); d.passport.city = R.pick(oc.cities); break; }
    case 'NO_PERMIT': delete d.permit; break;
    case 'PERMIT_NO': d.permit.no = mutateNo(d.permit.no); break;
    case 'PERMIT_NAME': d.permit.name = mutateName(e.name); break;
    case 'PURPOSE': { const ks = Object.keys(GAME.PURPOSES).filter(k=>k!==e.purpose); e.saidPurpose = R.pick(ks); break; }
    case 'DURATION': { let x; do{ x = R.pick(GAME.DURATIONS); } while(x[0] === e.dur[0]); e.saidDur = x; break; }
    case 'PERMIT_EXP': d.permit.exp = addDays(today, -R.int(1, 60)); break;
    case 'NO_ID': delete d.idcard; break;
    case 'DOB': d.idcard.dob = mutateDate(d.passport.dob); break;
    case 'NO_WORK': delete d.work; break;
    case 'WORK': d.work.name = mutateName(e.name); break;
    case 'COMPANY': { e.saidCompany = R.pick(GAME.COMPANIES.filter(c=>c!==d.work.company)); break; }
    case 'NO_STUDENT': delete d.student; break;
    case 'STUDENT': d.student.exp = addDays(today, -R.int(1, 120)); break;
    case 'BIRTHDAY': e.saidBirthday = mutateDate(d.passport.dob); if(e.saidBirthday.getMonth()===d.passport.dob.getMonth() && e.saidBirthday.getDate()===d.passport.dob.getDate()) e.saidBirthday.setDate(e.saidBirthday.getDate()+3); break;
    case 'WEIGHT': {
      e.weightActual = d.passport.weight + (e.cat ? R.int(2,4) : R.int(3,9));
      const banned = R.chance(0.7);
      e.scanItem = {item: R.pick(GAME.SCAN_ITEMS.filter(x=>x.banned===banned)), part: R.pick(GAME.BODY_PARTS)};
      break; }
    case 'HEALTH': e.sick = R.pick(GAME.SYMPTOMS); break;
  }
}

function buildTranscript(e){
  const T = e.transcript, O = GAME.OFFICER, L = D.lesson;
  const o = (z,vi,f)=>T.push({who:'o', zh:z, vi, f});
  const s = (z,vi,f)=>T.push({who:'e', zh:z, vi, f});
  const ofc = (D.featDay < 3) ? O.hello1 : O.hello2;
  o(ofc[0], ofc[1]);
  if(e.cat){ const g = R.pick(GAME.CAT_GREET); s(g[0], g[1]); }
  else { const g = R.pick(GAME.GREET); s(g[0].replace('{n}', e.name), g[1].replace('{n}', e.name)); }
  if(e.password) s('今天的芋圓很甜。','Khoai môn viên hôm nay rất ngọt.');
  if(F('purpose') && !e.local){
    o(O.purpose[0], O.purpose[1]);
    const say = R.pick(GAME.PURPOSES[e.saidPurpose].says);
    s(say[0], say[1], 'tr.purpose');
  } else if(e.local && D.featDay >= 3){ s('我是臺灣人，我回家了！','Tôi là người Đài Loan, tôi về nhà rồi!'); }
  if(F('duration') && !e.local){
    o(O.duration[0], O.duration[1]);
    s(`我要住${e.saidDur[0]}。`, `Tôi sẽ ở ${e.saidDur[2]}.`, 'tr.duration');
  }
  if(F('company') && e.docs.work){ o(O.company[0], O.company[1]); s(`我在${e.saidCompany}工作。`, `Tôi làm việc ở ${e.saidCompany}.`, 'tr.company'); }
  if(F('birthday') && (e.problem==='BIRTHDAY' || R.chance(0.3))){
    o(O.birthday[0], O.birthday[1]);
    const b = e.saidBirthday; s(`我的生日是${b.getMonth()+1}月${b.getDate()}號。`, `Sinh nhật tôi là ngày ${b.getDate()} tháng ${b.getMonth()+1}.`, 'tr.birthday');
  }
  if(F('health') && (e.problem==='HEALTH' || R.chance(0.3))){
    o(O.feel[0], O.feel[1]);
    const h = e.sick || R.pick(GAME.HEALTHY); s(h[0], h[1], 'tr.health');
  }
  // câu thoại theo chủ đề bài học
  const ln = R.pick(L.lines);
  s(ln.zh, ln.vi);
  if(e.plea) s(e.plea[0], e.plea[1]);
  if(e.bribe) s('這是給你的，不客氣！','Cái này cho bạn, đừng khách sáo!');
  if(e.note) s('這封信……是給你的。噓！','Lá thư này... là cho bạn. Suỵt!');
}

function truth(e){
  const p = e.problem;
  if(!p) return {approve:true};
  if(p === 'WEIGHT') return e.scanItem.item.banned ? {approve:false, detain:true} : {approve:true};
  if(p === 'WANTED') return e.wantedActual ? {approve:false, detain:true} : {approve:true};
  return {approve:false};
}

/* ================= Trạm gác ================= */
function enterBooth(){
  show('scr-booth');
  if(!REDUCED){ const sh = $('#shutter'); sh.style.transition = 'none'; sh.classList.add('down'); void sh.offsetWidth; sh.style.transition = ''; setTimeout(()=>{ sh.classList.remove('down'); sfx('shutter'); }, 350); }
  closeSide(); closeStamps();
  $('#docs').innerHTML = '';
  E = null;
  if(window.SCENE){ if(!YARD) YARD = new SCENE.Scene($('#yard-cv'), {px:2}); else YARD.resize(); YARD.reset(); YARD.start(); }
  renderHud(); renderDeco();
  $('#plate').innerHTML = `<span class="lbl">Cửa sổ<br>trống</span>`;
  $('#talk').innerHTML = `<div class="ln sys">${Z('請按「下一位」叫旅客。',{vi:'Hãy bấm "Người tiếp theo" để gọi khách.'})}</div>`;
  $('#cal').innerHTML = `<div class="t">今天</div>${Z(fmtDate(D.today),{f:'desk.today', vi:'Ngày hôm nay'})}`;
  $('#scale').classList.toggle('on', F('scan'));
  $('#scale').innerHTML = '體重 —';
  $('#btn-next').classList.remove('hidden'); $('#btn-give').classList.add('hidden');
  $('#btn-next').innerHTML = '<span class="px">下一位</span><small>Gọi khách</small>'; $('#btn-next').dataset.act = 'next';
  renderQueue(true); updateTools();
  $('#reasons').classList.toggle('hidden', !F('reasons'));
  if(F('reasons')) $('#reasons').innerHTML = `<div class="lbl">理由 · Dấu lý do từ chối:</div>` + GAME.REASON_STAMPS.map(r=>`<button data-act="reason" data-v="${r}">${r}</button>`).join('');
  if(D.day === 1 && !D.endless) setTimeout(()=>toast('Bấm <b>下一位</b> để gọi khách đầu tiên','',3000), 400);
}
function renderHud(){
  $('#hud-day').textContent = D.endless ? '無盡模式' : `第${D.day}天`;
  $('#hud-lesson').textContent = D.endless ? `Điểm: ${D.endlessScore} · Lỗi: ${D.cites}/3` : `Bài ${D.lesson.book}-${D.lesson.lesson} · ${D.lesson.zh}`;
  $('#hud-money').textContent = S.money + (D.endless ? '' : '');
  $('#hud-q').textContent = D.endless ? '∞' : Math.max(0, 10 - D.idx - (E ? 1 : 0));
}
function renderQueue(instant){
  const left = D.endless ? 8 : Math.max(0, 10 - D.idx - (E?1:0));
  const list = [];
  for(let i=0;i<left;i++){ const en = D.entrants[D.idx + (E?1:0) + i]; list.push({seed: en ? en.seed : i*13+1, cat: !!(en && en.cat)}); }
  if(YARD){ YARD.setQueue(list, instant); YARD.setProgress(D.endless ? 0.3 : D.idx/10); }
}
function renderDeco(){
  const items = (S.decos||[]).map(id=>GAME.SHOP.find(s=>s.id===id)).filter(Boolean);
  $('#deco').innerHTML = items.map(it=>`<span class="${it.id==='mango'?'dance':it.id==='cat'?'wave':''}" title="${esc(it.zh)}">${it.e}</span>`).join('');
}

/* ---------- gọi khách tiếp theo ---------- */
function callNext(){
  if(E) return;
  if(!D.endless && D.idx >= 10){ endDay(); return; }
  if(F('events') && !D.eventDone && D.idx === D.eventAt && !D.endless){ D.eventDone = true; runEvent(()=>callNext()); return; }
  if(D.endless && D.idx >= D.entrants.length){ D.featDay = Math.min(S.maxDay,30); const more = []; for(let i=0;i<10;i++) more.push(makeEntrant({wantProblem:R.chance(0.5)}, [], D.entrants.length+i)); D.entrants.push(...more); }
  E = D.entrants[D.idx];
  if(D.endless){ D.lesson = R.pick(LESSONS.slice(0, Math.max(1,S.maxDay))); }
  sfx('bell');
  if(YARD) YARD.callNext();
  $('#btn-next').classList.add('hidden');
  $('#plate').classList.remove('leave','arrive'); void $('#plate').offsetWidth; $('#plate').classList.add('arrive');
  $('#plate').innerHTML = `<span class="who px">${String(D.idx+1).padStart(2,'0')}</span><div><div class="lbl">旅客 · Khách số ${D.idx+1}</div>${Z(E.name,{f:'booth.name', kind:'name', vi:'Tên của khách (tên riêng)'})}</div>`;
  $('#scale').innerHTML = F('scan') ? `體重<br>${Z(E.weightActual+'公斤',{f:'booth.weight', vi:`Cân nặng đo được: ${E.weightActual} kg`})}` : '';
  $('#talk').innerHTML = '';
  E.transcript.forEach((t,i)=>setTimeout(()=>{ if(E && E.transcript[i]===t) addTalk(t); }, 250 + i*380));
  setTimeout(()=>{ if(!E) return; layDocs(); }, 450);
  renderHud(); renderQueue(); updateTools(); assistantHint();
}
function addTalk(t){
  const el = document.createElement('div');
  el.className = 'ln ' + (t.who==='o'?'o':t.who==='sys'?'sys':'e');
  el.innerHTML = (t.who==='o' ? '<b>關員</b>' : t.who==='e' ? '<b>旅客</b>' : '') + Z(t.zh, {vi:t.vi, f:t.f, track:true});
  $('#talk').appendChild(el);
  typeIn(el);
  $('#talk').scrollTop = 1e6;
  if(t.who === 'e') sfx('click');
}
function talkSys(zh, vi){ addTalk({who:'sys', zh, vi}); }
function talkE(zh, vi){ const t = {who:'e', zh, vi}; E && E.transcript.push(t); addTalk(t); }

/* ---------- giấy tờ (UI-04) ---------- */
const FIELD_LABEL = {name:'姓名', sex:'性別', country:'國籍', dob:'出生日期', city:'簽發城市', no:'護照號碼', exp:'有效期限', weight:'體重', purpose:'目的', duration:'停留期間', addr:'地址', idno:'身分證號碼', company:'公司', school:'學校'};
function fv(v){ return v instanceof Date ? fmtDate(v) : String(v); }
function row(doc, key, val, label){
  const lab = label || FIELD_LABEL[key];
  return `<div class="row"><span class="k">${Z(lab,{pyable:true})}</span><span class="v">${Z(fv(val),{f:doc+'.'+key, pyable:true, track:true, kind: key==='name'?'name':''})}</span></div>`;
}
function docHTML(type, data){
  let h = '', title = '', sub = '', cls = type;
  switch(type){
    case 'passport':
      title = '護照'; sub = (E.local ? 'Hộ chiếu Đài Loan' : 'Hộ chiếu') ; cls += E.local ? ' local' : E.cat ? ' cat' : '';
      h += row('passport','name',data.name) + row('passport','sex',data.sex) + row('passport','country',data.country) + row('passport','dob',data.dob) + row('passport','city',data.city) + row('passport','no',data.no) + row('passport','exp',data.exp);
      if(F('scan')) h += row('passport','weight',data.weight+'公斤');
      if(S.upgrades.fastStamp) h += `<div class="mini"><button class="btn sm ok" data-act="stamp" data-v="approve">⚡准予</button><button class="btn sm no" data-act="stamp" data-v="deny">⚡拒絕</button></div>`;
      break;
    case 'permit': title='入境許可證'; sub='Giấy phép nhập cảnh';
      h += row('permit','name',data.name) + row('permit','no',data.no) + row('permit','purpose',data.purpose) + (F('duration')?row('permit','duration',data.duration):'') + (F('duration')?row('permit','exp',data.exp):''); break;
    case 'idcard': title='身分證'; sub='CMND Đài Loan';
      h += row('idcard','name',data.name) + row('idcard','dob',data.dob) + row('idcard','addr',data.addr) + row('idcard','no',data.no,'身分證號碼'); break;
    case 'work': title='工作證'; sub='Giấy phép lao động';
      h += row('work','name',data.name) + row('work','company',data.company) + row('work','exp',data.exp); break;
    case 'student': title='學生證'; sub='Thẻ sinh viên';
      h += row('student','name',data.name) + row('student','school',data.school) + row('student','exp',data.exp); break;
  }
  return {cls, head:`<span>${Z(title)}</span><small>${sub}</small>`, body:h};
}
let zTop = 10;
function addDoc(id, cls, head, body, x, y, extra){
  const d = document.createElement('div');
  d.className = 'doc enter ' + cls; d.dataset.id = id;
  d.innerHTML = `<div class="dh">${head}</div><div class="db">${body}</div>${extra||''}`;
  $('#docs').appendChild(d);
  const desk = $('#desk').getBoundingClientRect();
  const w = d.offsetWidth, h = d.offsetHeight;
  const top = Math.max(12, Math.min(y, desk.height - h - 4));
  d.style.left = Math.max(4, Math.min(x, desk.width - w - 4)) + 'px';
  d.style.top = top + 'px';
  d.style.setProperty('--fy', (-(top + h + 10)) + 'px');
  d.style.zIndex = ++zTop;
  return d;
}
function layDocs(){
  if(!E) return;
  sfx('paper');
  const deskEl = $('#desk'), desk = deskEl.getBoundingClientRect();
  const W = Math.min(212, Math.floor((desk.width - 18) / 2));
  deskEl.style.setProperty('--docw', W + 'px');
  const order = ['passport','permit','idcard','work','student'].filter(k=>E.docs[k]);
  const colY = [14, 14];
  order.forEach((k,i)=>{
    let {cls, head, body} = docHTML(k, E.docs[k]);
    if(k === 'passport' && (D.special.confiscatePassport || F('confiscate'))) head += `<button class="cf" data-act="conf" data-id="passport">沒收</button>`;
    const col = colY[0] <= colY[1] ? 0 : 1;
    const d = addDoc(k, cls, head, body, 6 + col*(W+6), colY[col]);
    if(k === 'passport') d.style.setProperty('--cov', coverColor(E));
    d.style.animationDelay = (i*0.08) + 's';
    colY[col] += d.offsetHeight + 8;
  });
  let n = 0;
  E.items.forEach((it,j)=>{ addDoc('item'+j, 'item', `${Z(it.zh)}`, `${it.e}<div class="mini" style="justify-content:center"><button class="btn sm" data-act="conf" data-id="item${j}">沒收 · Tịch thu</button></div>`, desk.width - 120 - j*96, desk.height - 175); n++; });
  if(E.bribe) addDoc('bribe','bribe', `${Z(E.bribe.zh)}<small>Quà?</small>`, `<div style="font-size:30px;text-align:center">${E.bribe.e}</div><div class="mini"><button class="btn sm" data-act="bribe-take">收下 Nhận</button></div>`, 60, desk.height - 160);
  if(E.note) addDoc('note','note', `${Z('一封信')}<small>Lá thư</small>`, `<div style="font-size:28px;text-align:center">✉️</div><div class="mini"><button class="btn sm" data-act="note-open">Mở thư</button></div>`, desk.width/2 - 50, desk.height - 170);
}
function docEl(id){ return $(`#docs .doc[data-id="${id}"]`); }

/* ---------- kéo thả ---------- */
let drag = null;
function onDown(ev){
  const doc = ev.target.closest('.doc');
  if(!doc || mode) return;
  if(ev.target.closest('button')) return;
  ev.preventDefault();
  doc.style.zIndex = ++zTop;
  const r = doc.getBoundingClientRect(), dr = $('#desk').getBoundingClientRect();
  drag = {doc, dx: ev.clientX - r.left, dy: ev.clientY - r.top, dr, moved:false, sx:ev.clientX, sy:ev.clientY};
  doc.setPointerCapture && doc.setPointerCapture(ev.pointerId);
}
function onMove(ev){
  if(!drag) return;
  if(!drag.moved && Math.hypot(ev.clientX-drag.sx, ev.clientY-drag.sy) < 5) return;
  drag.moved = true; drag.doc.classList.add('drag');
  const {doc, dx, dy, dr} = drag;
  const x = Math.max(-doc.offsetWidth*0.6, Math.min(ev.clientX - dr.left - dx, dr.width - doc.offsetWidth*0.4));
  const y = Math.max(0, Math.min(ev.clientY - dr.top - dy, dr.height - 30));
  doc.style.left = x + 'px'; doc.style.top = y + 'px';
}
function onUp(ev){
  if(!drag) return;
  const {doc, moved} = drag; drag = null;
  doc.classList.remove('drag');
}

/* ---------- CN-08 tịch thu ---------- */
function confiscate(doc){
  const id = doc.dataset.id;
  if(!E || ['cite','fp'].includes(id) || id==='note' || id==='bribe'){ toast('Không cần cho cái này vào ngăn kéo.'); return; }
  E.st.conf.add(id);
  doc.remove(); sfx('drawer');
  if(id === 'passport') toast(`${Z('護照沒收了')} · Đã tịch thu hộ chiếu`);
  else if(id.startsWith('item')){
    const it = E.items[+id.slice(4)];
    if(it.zh === '臭豆腐') S.stats.tofu++;
    const silly = ['好臭！可是抽屜很喜歡。','抽屜說：「謝謝！」','旅客哭了，可是規定就是規定。','你的抽屜越來越熱鬧了。'];
    const sv = ['Thối quá! Nhưng ngăn kéo rất thích.','Ngăn kéo nói: "Cảm ơn!"','Khách khóc rồi, nhưng quy định là quy định.','Ngăn kéo của bạn ngày càng náo nhiệt.'];
    const k = R.int(0,3);
    talkSys(`沒收了${it.zh}。${silly[k]}`, `Đã tịch thu ${it.vi}. ${sv[k]}`);
  } else toast('Đã cho vào ngăn kéo');
}

/* ---------- chế độ ---------- */
function setMode(m){
  if(mode === m) m = '';
  mode = m;
  document.body.classList.toggle('mode-insp', m==='insp');
  document.body.classList.toggle('mode-tr', m==='tr');
  $('#t-inspect') && $('#t-inspect').classList.toggle('on', m==='insp');
  $('#t-tr') && $('#t-tr').classList.toggle('on', m==='tr');
  $('#fab-tr').classList.toggle('on', m==='tr');
  $$('.zh .c.sel').forEach(c=>c.classList.remove('sel'));
  $$('[data-f].pick').forEach(c=>c.classList.remove('pick'));
  picks = [];
  updateTrGo();
  const old = $('.insp-banner'); if(old) old.remove();
  if(m === 'insp'){ const b = document.createElement('div'); b.className='insp-banner'; b.textContent='🔍 Chạm 2 ô thông tin để đối chiếu'; $('#desk').appendChild(b); }
  if(m === 'tr') toast('<span class="px">譯</span> Chạm vào các chữ cần dịch, rồi bấm <b>Phiên dịch</b>', '', 2400);
}

/* ---------- UI-10 / CN-02 / CN-03 đối chiếu ---------- */
const PAIRS = {
  NAME:[['booth.name','passport.name'],['permit.name','passport.name'],['idcard.name','passport.name'],['work.name','passport.name'],['student.name','passport.name']],
  EXPIRED:[['passport.exp','desk.today']],
  CITY:[['passport.city','passport.country'],['passport.city','ref.country']],
  PERMIT_NO:[['permit.no','passport.no']],
  PERMIT_NAME:[['permit.name','passport.name'],['permit.name','booth.name']],
  PURPOSE:[['tr.purpose','permit.purpose']],
  DURATION:[['tr.duration','permit.duration']],
  PERMIT_EXP:[['permit.exp','desk.today']],
  DOB:[['idcard.dob','passport.dob']],
  WORK:[['work.name','passport.name'],['work.name','booth.name']],
  COMPANY:[['tr.company','work.company']],
  STUDENT:[['student.exp','desk.today']],
  BIRTHDAY:[['tr.birthday','passport.dob']],
  WEIGHT:[['booth.weight','passport.weight']],
  WANTED:[['booth.name','wanted'],['passport.name','wanted']],
  HEALTH:[['tr.health','rule.health']]
};
const km = (k,p) => k === p || k.startsWith(p + '.');
let picks = [];
function pickField(el){
  if(!E){ toast('Chưa có khách ở cửa sổ.'); return; }
  if(picks.includes(el)){ el.classList.remove('pick'); picks = picks.filter(x=>x!==el); return; }
  el.classList.add('pick'); picks.push(el); sfx('click');
  if(picks.length < 2) return;
  const [a,b] = picks.map(x=>x.dataset.f);
  const pairs = PAIRS[E.problem] || [];
  const hit = pairs.some(([p,q])=> (km(a,p)&&km(b,q)) || (km(a,q)&&km(b,p)));
  const els = picks.slice();
  setTimeout(()=>{ els.forEach(x=>x.classList.remove('pick')); }, 900);
  picks = [];
  if(hit){
    els.forEach(x=>x.classList.add('found'));
    if(!E.st.found){ E.st.found = true; sfx('boing'); }
    toast(`❗ ${Z('發現不符！')} Phát hiện điểm không khớp!`, 'bad');
    talkSys('發現不符！', 'Phát hiện điểm không khớp!');
    updateTools();
  } else {
    D.inspMiss++;
    toast(`✔ ${Z('沒有不符')} · Hai thông tin này khớp nhau`, 'good');
  }
}

/* ---------- thanh công cụ ---------- */
const INTERRO_KEY = {NAME:'NAME',EXPIRED:'EXPIRED',CITY:'CITY',PERMIT_NO:'PERMIT_NO',PERMIT_NAME:'PERMIT_NAME',PURPOSE:'PURPOSE',DURATION:'DURATION',PERMIT_EXP:'PERMIT_EXP',DOB:'DOB',WORK:'WORK',COMPANY:'WORK',STUDENT:'STUDENT',BIRTHDAY:'BIRTHDAY',WEIGHT:'WEIGHT',WANTED:'WANTED',HEALTH:'HEALTH'};
function updateTools(){
  const ti = $('#t-interro'), ts = $('#t-special'), td = $('#t-detain');
  const can = E && E.st.found && !E.st.interrogated && INTERRO_KEY[E.problem];
  ti.classList.toggle('hidden', !can); ti.classList.toggle('glow', !!can);
  const isFp = E && E.problem === 'WANTED';
  ts.innerHTML = isFp ? '<span class="px">指紋</span><i>Vân tay</i>' : '<span class="px">掃描</span><i>Quét</i>';
  const spOk = E && E.st.interrogated && ((E.problem==='WEIGHT' && !E.st.scanned) || (E.problem==='WANTED' && !E.st.fp));
  ts.classList.toggle('hidden', !spOk); ts.classList.toggle('glow', !!spOk);
  const det = E && ((E.problem==='WEIGHT' && E.st.scanned) || (E.problem==='WANTED' && E.st.fp) || E.societyCat);
  td.classList.toggle('hidden', !det); td.classList.toggle('glow', !!det);
  $('#t-stamp').disabled = !E;
}
function assistantHint(){
  const el = $('#assistant');
  if(!S.upgrades.assistant || !E){ el.classList.add('hidden'); return; }
  const T = truth(E);
  const right = R.chance(0.72);
  const sayOk = right ? T.approve : !T.approve;
  E.hint = sayOk ? 'approve' : 'deny'; E.hintRight = right;
  const lines = sayOk ? [['我覺得他的文件沒問題！','Tôi thấy giấy tờ của người này không vấn đề gì!'],['讓他過吧，他看起來很好。','Cho qua đi, trông người này ổn mà.']] : [['嗯……我覺得有問題。','Ừm... tôi thấy có vấn đề.'],['小心！好像有地方不一樣。','Cẩn thận! Hình như có chỗ không giống.']];
  const l = R.pick(lines);
  el.innerHTML = `🧑‍💼 <b>阿財</b>: ${Z(l[0],{vi:l[1]})}`;
  el.classList.remove('hidden');
  setTimeout(()=>el.classList.add('hidden'), 6000);
}

/* ================= CN-06 Thẩm vấn ================= */
function openInterro(){
  if(!E) return;
  const key = INTERRO_KEY[E.problem]; const I = GAME.INTERRO[key];
  const tiles = R.shuffle(I.q.map((t,i)=>({t,i})));
  let ans = [];
  const draw = ()=>{
    $('#iq-ans').innerHTML = ans.map((a,k)=>`<button class="tile" data-k="${k}">${esc(a.t)}</button>`).join('') || '<span style="color:#999;font-size:13px">Chạm vào các thẻ chữ bên dưới theo đúng thứ tự…</span>';
    $('#iq-tiles').innerHTML = tiles.map((a,k)=>`<button class="tile ${ans.includes(a)?'used':''}" data-t="${k}">${esc(a.t)}<small>${esc(tileVi(a.t))}</small></button>`).join('');
  };
  modal(`<h3>💬 <span class="px">審問</span> Thẩm vấn</h3>
    <div class="iq-prompt">Sắp xếp các chữ thành câu hỏi:<br><b>“${esc(I.vi)}”</b></div>
    <div class="iq-ans" id="iq-ans"></div><div class="iq-tiles" id="iq-tiles"></div>
    <div class="acts"><button class="btn" data-m="skip">Bỏ qua</button><button class="btn" data-m="clear">Xóa</button></div>`, (ev)=>{
      const t = ev.target.closest('[data-t]'), k = ev.target.closest('#iq-ans [data-k]'), m = ev.target.closest('[data-m]');
      if(t){ const a = tiles[+t.dataset.t]; if(!ans.includes(a)){ ans.push(a); sfx('click'); draw(); check(); } }
      else if(k){ ans.splice(+k.dataset.k,1); draw(); }
      else if(m && m.dataset.m==='clear'){ ans=[]; draw(); }
      else if(m && m.dataset.m==='skip'){ closeModal(); }
  });
  draw();
  function check(){
    if(ans.length < tiles.length) return;
    const ok = ans.map(a=>a.t).join('') === I.q.join('');
    const box = $('#iq-ans');
    if(ok){
      box.classList.add('good'); sfx('ok');
      setTimeout(()=>{
        closeModal();
        E.st.interrogated = true;
        const q = I.q.join('');
        addTalk({who:'o', zh:q, vi:I.vi}); E.transcript.push({who:'o', zh:q, vi:I.vi});
        const a = R.pick(I.ans);
        setTimeout(()=>{
          talkE(a[0], a[1]);
          if(E.problem === 'WEIGHT') toast('🩻 Có thể dùng <b>máy quét</b> rồi!', 'warn');
          if(E.problem === 'WANTED') printFingerprint();
          updateTools();
        }, 500);
      }, 500);
    } else {
      box.classList.add('bad'); sfx('error'); D.interroWrong++; addMist('GRAMMAR');
      ans.forEach((a,i)=>{ if(a.t !== I.q[i]) { if(/[一-鿿]/.test(a.t)) D.wrongWords.add(a.t); } });
      setTimeout(()=>{ box.classList.remove('bad'); ans = []; draw(); }, 600);
      toast('✗ Chưa đúng trật tự, thử lại nhé!', 'bad');
    }
  }
}
function tileVi(t){
  if(!/[一-鿿]/.test(t)) return '';
  const e = ZH.DICT[t]; if(e && e.vi) return e.vi.split(/[,;(]/)[0].trim();
  const segs = ZH.segment(t); return segs.map(s=>{ const d = ZH.DICT[s.w]; return d && d.vi ? d.vi.split(/[,;(]/)[0].trim() : ''; }).filter(Boolean).join(' ');
}

/* ================= CN-04 Máy quét cơ thể ================= */
const PART_POS = {'頭':[50,12],'手':[20,48],'肚子':[50,45],'背':[62,33],'腿':[42,72],'腳':[58,93]};
const PART_LOC = {'頭':'頭上','手':'手裡','肚子':'肚子裡','背':'背上','腿':'腿上','腳':'腳上'};
const MEAS = {'芒果':'個','西瓜':'個','香蕉':'根','牛肉':'塊','豬腳':'個','鴿子':'隻','書':'本','手機':'支','茶':'包','鳳梨酥':'盒','雨傘':'把','麵包':'個'};
function openScanner(){
  const it = E.scanItem.item, part = E.scanItem.part;
  const [px,py] = PART_POS[part[0]];
  const body = pixelSVG(['....hhhh....','....hhhh....','....hhhh....','.....hh.....','..bbbbbbbb..','.bbbbbbbbbb.','bb.bbbbbb.bb','bb.bbbbbb.bb','bb.bbbbbb.bb','hh.bbbbbb.hh','...bbbbbb...','...bb..bb...','...bb..bb...','...bb..bb...','...bb..bb...','...bb..bb...','..hhh..hhh..'],{h:'#3e8e7e',b:'#2c6b60'});
  const labels = GAME.BODY_PARTS.map(([z])=>{ const [x,y] = PART_POS[z]; return `<span class="lab" style="left:${x + (x<50?-14:14)}%;top:${y}%">${z}</span>`; }).join('');
  modal(`<h3>🩻 <span class="px">掃描機</span> Máy quét cơ thể</h3>
    <p style="margin:0 0 6px;font-size:13px">Chạm vào vật thể lạ đang nhấp nháy. Tên các bộ phận cơ thể hiện bằng chữ Hán.</p>
    <div class="scanner"><div class="line"></div>${body}${labels}<span class="item" id="scan-item" style="left:${px}%;top:${py}%">${it.e}</span></div>
    <div class="scan-res" id="scan-res">${Z('請找一找。',{vi:'Hãy tìm thử.'})}</div>
    <div class="acts"><button class="btn" data-m="close">Đóng</button></div>`, ev=>{
      if(ev.target.closest('#scan-item')){
        const who = E.cat ? '牠' : (E.sex==='女'?'她':'他');
        const zh = `${who}的${PART_LOC[part[0]]}有一${MEAS[it.zh]||'個'}${it.zh}！`;
        const vi = `Trên/trong ${part[1]} của ${E.cat?'nó':'người này'} có ${it.vi}!`;
        $('#scan-res').innerHTML = `${Z(zh,{vi})}<div style="font-size:12.5px;color:var(--ink2);margin-top:4px">${esc(vi)}<br>➜ Đối chiếu với quy định: 不可以帶水果、肉和動物入境。</div>`;
        E.st.scanned = true; sfx('boing'); updateTools();
        talkSys(zh, vi);
      }
      if(ev.target.closest('[data-m="close"]')) closeModal();
  });
}

/* ================= CN-05 Vân tay ================= */
function fpSVG(type, seed){
  let s = seed; const rnd = ()=>{ s = (s*9301+49297)%233280; return s/233280; };
  let p = '';
  const n = 6 + Math.floor(rnd()*3);
  for(let i=1;i<=n;i++){
    const r = i*4.2, j = (rnd()-0.5)*2;
    if(type===0) p += `<ellipse cx="${30+j}" cy="${36}" rx="${r}" ry="${r*1.2}" />`;
    else if(type===1) p += `<path d="M${30-r} ${60} L${30-r} ${36} A${r} ${r} 0 0 1 ${30+r} ${36} L${30+r} ${44+j*3}"/>`;
    else p += `<path d="M2 ${62-i*6} Q30 ${40-i*6 + j*4} 58 ${62-i*6}"/>`;
  }
  if(rnd()>0.5) p += `<circle cx="${22+rnd()*16}" cy="${28+rnd()*16}" r="2"/>`;
  return `<svg viewBox="0 0 60 72" width="70" height="84"><g fill="none" stroke="#333" stroke-width="1.6">${p}</g><rect x="1" y="1" width="58" height="70" fill="none" stroke="#999" rx="12"/></svg>`;
}
function printFingerprint(){
  sfx('print');
  const desk = $('#desk').getBoundingClientRect();
  const types = ['斗型','箕型','弓型'];
  const body = `<div style="display:flex;gap:6px;justify-content:space-around;text-align:center;font-size:11px">
    <div>${fpSVG(E.fpRecType, E.fpRecSeed)}<br>${Z('檔案指紋')}<br>${Z(types[E.fpRecType])}</div>
    <div>${fpSVG(E.fpType, E.fpSeed)}<br>${Z('旅客指紋')}<br>${Z(types[E.fpType])}</div></div>
    <div style="font-size:11px;margin-top:4px">${Z('指紋一樣就拘留。',{vi:'Vân tay giống nhau thì tạm giữ.'})}</div>`;
  addDoc('fp','fp', `${Z('指紋')}<small>Đối chiếu vân tay</small>`, body, desk.width - 210, desk.height - 250);
  E.st.fp = true; updateTools();
  toast('🖐 Đã in phiếu vân tay — so sánh 2 dấu vân tay!', 'warn');
}

/* ================= UI-07 Đóng dấu ================= */
function openStamps(){ $('#stampbar').classList.add('open'); $('#t-stamp').classList.add('on'); }
function closeStamps(){ $('#stampbar').classList.remove('open'); $('#t-stamp').classList.remove('on'); }
function doStamp(v){
  if(!E) return;
  if(E.st.stamp){ toast('Hộ chiếu đã được đóng dấu rồi.', 'warn'); return; }
  const pd = docEl('passport');
  if(!pd && !E.st.conf.has('passport')){ toast('Không thấy hộ chiếu trên bàn.'); return; }
  E.st.stamp = v;
  const ink = ()=>{ sfx('stamp'); shake();
    if(pd && pd.isConnected){ const m = document.createElement('div'); m.className = 'stampmark ' + (v==='approve'?'ok':'no'); m.textContent = v==='approve' ? '准予入境' : '拒絕入境'; pd.appendChild(m); } };
  if(pd){ pd.style.zIndex = ++zTop; }
  if(pd && !REDUCED){
    const head = document.createElement('div');
    head.className = 'stamphead ' + (v==='approve'?'ok':'no');
    head.innerHTML = `<i></i><b class="px">${v==='approve'?'准予':'拒絕'}</b>`;
    head.style.left = (pd.offsetLeft + pd.offsetWidth - 112) + 'px';
    head.style.top = (pd.offsetTop + 38) + 'px';
    $('#desk').appendChild(head);
    setTimeout(ink, 190);
    setTimeout(()=>head.remove(), 620);
  } else ink();
  $('#btn-give').classList.remove('hidden');
  setTimeout(closeStamps, 650);
}
function doReason(btn){
  if(!E) return;
  E.st.reason = btn.dataset.v;
  $$('#reasons button').forEach(b=>b.classList.toggle('on', b===btn));
  const pd = docEl('passport');
  if(pd){ let m = pd.querySelector('.stampmark.r'); if(!m){ m = document.createElement('div'); m.className = 'stampmark no r'; pd.appendChild(m); } m.textContent = btn.dataset.v; }
  sfx('stamp');
}

/* ================= Kết quả xử lý một khách ================= */
const CAT_LABEL = {
  NAME:['Đối chiếu tên (chữ Hán gần giống)','Phân biệt chữ gần giống như 王/玉, 天/夫, 明/朋, 東/束… Đọc từng chữ, đừng đọc lướt.'],
  DATE:['Đọc ngày tháng 年月日 & hạn giấy tờ','Ôn: 年 năm, 月 tháng, 日/號 ngày. Luôn so 有效期限 với lịch 今天 ở cửa sổ.'],
  CITY:['Quốc gia – thành phố cấp','Ôn trang 國家和城市 trong sổ quy định: mỗi nước có thành phố nào.'],
  DOCS:['Thiếu giấy tờ bắt buộc','Ôn tên giấy tờ: 入境許可證, 身分證, 工作證, 學生證 và ai cần loại nào.'],
  MATCH:['Đối chiếu thông tin giữa các giấy tờ','So từng ô cùng tên: 姓名, 護照號碼, 出生日期 trên mọi giấy tờ.'],
  TALK:['Hiểu lời khách nói','Ôn từ chỉ mục đích (觀光, 讀書, 工作, 探親), thời gian (天, 星期, 個月, 半年), công ty.'],
  HEALTH:['Từ vựng bệnh tật (Bài 1-15)','Ôn: 發燒 sốt, 流鼻水 chảy nước mũi, 喉嚨痛 đau họng, 頭痛 đau đầu, 吐 nôn.'],
  SCAN:['Máy quét – vật cấm','Ôn bộ phận cơ thể (頭, 手, 肚子, 背, 腿, 腳) và vật cấm: 水果, 肉, 動物.'],
  WANTED:['Truy nã & vân tay','So tên với 通緝名單 rồi so 2 dấu vân tay: 一樣 → 拘留.'],
  NOTICE:['Đọc thông báo đầu ngày','Đọc kỹ 今日公告: 沒收 (tịch thu), 禁止入境 (cấm nhập cảnh).'],
  GRAMMAR:['Sắp xếp câu (ngữ pháp)','Trật tự câu: Chủ ngữ + thời gian + nơi chốn + động từ + tân ngữ. Từ để hỏi (什麼, 哪裡, 多久, 為什麼) đứng ở vị trí của thông tin cần hỏi.'],
  DETAIN:['Tạm giữ nhầm người','Chỉ tạm giữ khi máy quét thấy vật cấm hoặc vân tay trùng khớp.'],
  REASON:['Chọn dấu lý do từ chối','Lý do phải khớp lỗi: 名字不符, 護照過期, 文件不全, 資料不符, 健康問題…'],
  OK:['Từ chối người hợp lệ','Chỉ từ chối khi tìm thấy điểm không khớp hoặc vi phạm quy định.']
};
const PCAT = {NAME:'NAME',PERMIT_NAME:'NAME',WORK:'NAME',EXPIRED:'DATE',PERMIT_EXP:'DATE',STUDENT:'DATE',CITY:'CITY',NO_PERMIT:'DOCS',NO_ID:'DOCS',NO_WORK:'DOCS',NO_STUDENT:'DOCS',PERMIT_NO:'MATCH',DOB:'MATCH',PURPOSE:'TALK',DURATION:'TALK',COMPANY:'TALK',BIRTHDAY:'TALK',HEALTH:'HEALTH',WEIGHT:'SCAN',WANTED:'WANTED',BANNED:'NOTICE'};
const PWORDS = {NAME:['姓名','一樣'],PERMIT_NAME:['許可證','姓名'],WORK:['工作證','姓名'],EXPIRED:['過期','有效期限'],PERMIT_EXP:['過期','許可證'],STUDENT:['學生證','過期'],CITY:['簽發城市','國籍'],NO_PERMIT:['入境許可證'],NO_ID:['身分證'],NO_WORK:['工作證'],NO_STUDENT:['學生證'],PERMIT_NO:['護照號碼'],DOB:['出生日期'],PURPOSE:['目的','觀光','探親'],DURATION:['停留期間','星期'],COMPANY:['公司'],BIRTHDAY:['生日','出生日期'],HEALTH:['發燒','健康中心','流鼻水'],WEIGHT:['體重','水果','動物'],WANTED:['通緝','指紋'],BANNED:['禁止','入境'],CONF:['沒收','抽屜'],DETAIN:['拘留'],OK:['文件','問題']};
function addMist(cat){ D.mist[cat] = (D.mist[cat]||0)+1; Notebook.mistake(cat); }

function finishEntrant(decision){
  if(!E) return;
  const e = E, T = truth(e);
  closeStamps(); setMode('');
  let ok;
  if(decision === 'approve') ok = T.approve;
  else if(decision === 'deny') ok = !T.approve;
  else ok = !!T.detain || e.societyCat;
  const cites = [];
  if(!ok){
    if(decision === 'approve'){ cites.push({k:e.problem, zh:citeText(e), vi:citeVi(e)}); addMist(PCAT[e.problem]||'MATCH'); }
    else if(decision === 'detain'){ cites.push({k:'DETAIN', zh:'這個人沒有問題，你不應該拘留他。', vi:'Người này không có vấn đề, bạn không nên tạm giữ họ.'}); addMist('DETAIN'); S.stats.detainedInnocent++; }
    else { cites.push({k:'OK', zh:'這個人的文件都沒有問題，你不應該拒絕。', vi:'Giấy tờ của người này đều không có vấn đề, bạn không nên từ chối.'}); addMist('OK'); }
    (PWORDS[e.problem]||[]).forEach(w=>D.wrongWords.add(w));
  }
  if(e.mustConfPassport && decision !== 'detain' && !e.st.conf.has('passport')){ cites.push({k:'CONF', zh:`你忘了沒收${e.country.zh}人的護照。`, vi:`Bạn quên tịch thu hộ chiếu của người ${e.country.vi}.`}); addMist('NOTICE'); ok = false; }
  e.items.forEach((it,j)=>{ if(it.must && decision !== 'detain' && !e.st.conf.has('item'+j)){ cites.push({k:'CONF', zh:`你忘了沒收${it.zh}。`, vi:`Bạn quên tịch thu ${it.vi}.`}); addMist('NOTICE'); ok = false; } });
  if(F('reasons') && decision === 'deny' && !T.approve && e.problem){
    const want = (GAME.REASONS[e.problem]||[])[0];
    if(e.st.reason !== want){ D.reasonWrong++; addMist('REASON'); toast(`📝 Dấu lý do đúng là: <b>${esc(want)}</b>`, 'warn', 2600); }
  }
  // hội bí mật
  if(e.password && decision === 'approve'){ S.stats.society++; toast('🟣 Hội Khoai Môn Viên ghi nhận sự giúp đỡ của bạn…', '', 2600); }
  if(e.societyBook && e.st.conf.has('item'+e.items.findIndex(i=>i.society))){ S.stats.society++; toast('🟣 Cuốn sách đã nằm trong ngăn kéo. Hội hài lòng.', '', 2600); }
  if(e.societyCat && decision === 'detain'){ S.stats.society++; toast('🟣 Mèo 豆花 đã bị "mời đi uống trà". Hội hài lòng.', '', 2600); }
  // trợ lý
  if(S.upgrades.assistant && e.hint && !e.hintRight){
    const followed = (decision==='approve') === (e.hint==='approve');
    if(followed) S.stats.assistantWrong++;
  }
  // hối lộ
  if(e.st.bribeTaken && e.bribe){ S.stats.bribes++; if(e.bribe.food) S.stats.pineapple++; }

  if(ok){ D.correct++; if(decision==='detain' && T.detain){ D.detainBonus += 5; } }
  else D.wrong++;
  if(D.endless){ if(ok) D.endlessScore++; }
  S.stats.processed++; if(ok) S.stats.correct++;
  // phản hồi của khách
  const bye = decision==='approve' ? R.pick([['謝謝！臺灣，我來了！','Cảm ơn! Đài Loan, tôi đến đây!'],['太好了！我要去吃牛肉麵！','Tuyệt quá! Tôi đi ăn mì bò đây!'],['謝謝你，你人真好！','Cảm ơn, bạn tốt thật!']])
    : decision==='deny' ? R.pick([['哼！我明天再來！','Hừ! Mai tôi lại đến!'],['好吧……我回家吃泡麵。','Thôi được... tôi về nhà ăn mì gói.'],['真的嗎？太可惜了！','Thật sao? Tiếc quá!']])
    : [['什麼？我要打電話給我媽媽！','Cái gì? Tôi phải gọi cho mẹ tôi!'],['警衛阿伯請我去喝茶……','Chú bảo vệ mời tôi đi uống trà...']][R.int(0,1)];
  if(e.cat) bye[0] = bye[0] + '喵！';
  talkE(bye[0], bye[1]);
  if(decision === 'detain') talkSys('警衛阿伯把旅客帶去喝茶了。','Chú bảo vệ đã đưa khách đi "uống trà".');
  sfx(ok ? 'ok' : 'error');
  // dọn bàn
  $$('#docs .doc').forEach(d=>{ if(!d.classList.contains('cite')){ d.removeAttribute('data-id'); d.style.setProperty('--fy', (-(d.offsetTop + d.offsetHeight + 10)) + 'px'); d.classList.remove('enter'); d.classList.add('leave'); setTimeout(()=>d.remove(), 420); } });
  if(YARD) YARD.leave(decision);
  $('#plate').classList.remove('arrive'); $('#plate').classList.add('leave');
  cites.forEach((c,i)=>setTimeout(()=>printCitation(c), 400 + i*700));
  D.idx++;
  E = null;
  $('#btn-give').classList.add('hidden');
  $('#assistant').classList.add('hidden');
  updateTools(); renderHud(); renderQueue();
  setTimeout(()=>{
    $('#plate').classList.remove('leave');
    $('#plate').innerHTML = `<span class="lbl">Cửa sổ<br>trống</span>`;
    const btn = $('#btn-next'); btn.classList.remove('hidden');
    if(D.endless && D.cites >= 3){ btn.innerHTML = '<span class="px">結束</span><small>Kết thúc</small>'; btn.dataset.act = 'endless-over'; }
    else if(!D.endless && D.idx >= 10){ btn.innerHTML = '<span class="px">下班</span><small>Hết ca</small>'; }
    else { btn.innerHTML = '<span class="px">下一位</span><small>Gọi khách</small>'; btn.dataset.act = 'next'; }
  }, 900);
}
function citeText(e){
  const m = {NAME:'名字不符：旅客的名字跟護照上的不一樣。', PERMIT_NAME:'名字不符：許可證上的名字不對。', WORK:'名字不符：工作證上的名字不對。', EXPIRED:'護照過期了。', PERMIT_EXP:'入境許可證過期了。', STUDENT:'學生證過期了。', CITY:'簽發城市不在那個國家。', NO_PERMIT:'外國人沒有入境許可證。', NO_ID:'臺灣人沒有身分證。', NO_WORK:'來工作的人沒有工作證。', NO_STUDENT:'來讀書的人沒有學生證。', PERMIT_NO:'護照號碼不一樣。', DOB:'身分證上的出生日期跟護照不一樣。', PURPOSE:'旅客說的目的跟許可證不一樣。', DURATION:'旅客說的停留時間跟許可證不一樣。', COMPANY:'旅客說的公司跟工作證不一樣。', BIRTHDAY:'旅客說的生日跟護照不一樣。', HEALTH:'旅客生病了，應該去健康中心。', WEIGHT:'旅客帶了不可以帶的東西。', WANTED:'這個人是通緝犯！', BANNED:'今天這個國家的人不可以入境。'};
  return m[e.problem] || '文件有問題。';
}
function citeVi(e){
  const m = {NAME:'Tên không khớp: tên của khách khác với tên trên hộ chiếu.', PERMIT_NAME:'Tên trên giấy phép không đúng.', WORK:'Tên trên giấy phép lao động không đúng.', EXPIRED:'Hộ chiếu đã hết hạn.', PERMIT_EXP:'Giấy phép nhập cảnh đã hết hạn.', STUDENT:'Thẻ sinh viên đã hết hạn.', CITY:'Thành phố cấp không thuộc quốc gia đó.', NO_PERMIT:'Người nước ngoài không có giấy phép nhập cảnh.', NO_ID:'Người Đài Loan không có CMND.', NO_WORK:'Người đến làm việc không có giấy phép lao động.', NO_STUDENT:'Người đến học không có thẻ sinh viên.', PERMIT_NO:'Số hộ chiếu không giống nhau.', DOB:'Ngày sinh trên CMND khác hộ chiếu.', PURPOSE:'Mục đích khách nói khác giấy phép.', DURATION:'Thời gian lưu trú khách nói khác giấy phép.', COMPANY:'Công ty khách nói khác giấy phép lao động.', BIRTHDAY:'Sinh nhật khách nói khác hộ chiếu.', HEALTH:'Khách bị ốm, nên đến trung tâm y tế.', WEIGHT:'Khách mang theo đồ không được phép.', WANTED:'Người này là tội phạm truy nã!', BANNED:'Hôm nay người nước này không được nhập cảnh.'};
  return m[e.problem] || 'Giấy tờ có vấn đề.';
}

/* ---------- UI-08 Máy in phiếu phạt ---------- */
function printCitation(c){
  D.cites++; S.stats.cites++; shake();
  const n = D.cites;
  const fine = n > 2;
  if(fine){ S.money -= 5; }
  sfx('print');
  const words = (PWORDS[c.k]||[]).filter(w=>ZH.DICT[w]);
  const desk = $('#desk').getBoundingClientRect();
  const body = `${Z(c.zh,{vi:c.vi})}<div style="font-size:11.5px;color:#7a3344;margin-top:3px">${esc(c.vi)}</div>
    <div style="font-family:var(--px);margin-top:4px;color:#b3003b">${fine ? Z('罰款五塊') + ' · Phạt 5 đồng' : Z('警告') + ` · Cảnh cáo ${n}/2`}</div>
    ${words.length?`<div class="chips">${words.map(w=>`<button class="chip" data-act="save-word" data-w="${esc(w)}">${Notebook.has(w)?'⭐':'☆'} ${esc(w)} <small>${esc((ZH.DICT[w].vi||'').split(',')[0])}</small></button>`).join('')}</div>`:''}
    <div class="mini"><button class="btn sm" data-act="dismiss">Đã hiểu ✓</button></div>`;
  addDoc('cite'+n, 'cite', `${Z('違規通知')}<small>Phiếu phạt #${n}</small>`, body, 56, desk.height - 200);
  D.citeList.push(c);
  renderHud();
  if(D.endless) renderHud();
}

/* ================= CN-10 Hối lộ ================= */
function takeBribe(){
  if(!E || !E.bribe || E.st.bribeTaken) return;
  E.st.bribeTaken = true;
  D.bribeMoney += E.bribe.money;
  const d = docEl('bribe'); if(d) d.remove();
  sfx('drawer');
  talkSys(E.bribe.note[0], E.bribe.note[1]);
  toast(`${E.bribe.e} ${esc(E.bribe.note[1])}`, 'warn', 3000);
}

/* ================= CN-11 Sự kiện hài hước ================= */
function runEvent(done){
  const ev = R.pick(GAME.EVENTS);
  const tools = Object.keys(GAME.TOOLS);
  let left = 10, finished = false;
  modal(`<div class="ev-big siren"><i></i></div><h3 style="text-align:center"><span class="px">緊急狀況！</span> Tình huống khẩn cấp!</h3>
    <div class="tr-sent">${Z(ev.zh,{vi:ev.vi})}</div>
    <div class="ev-timer"><i id="ev-bar"></i></div>
    <div class="ev-tools">${tools.map(k=>`<button class="btn" data-tool="${k}"><b>${GAME.TOOLS[k].e}</b><span class="px">${GAME.TOOLS[k].zh}</span><small>${GAME.TOOLS[k].vi}</small></button>`).join('')}</div>
    <p style="font-size:12px;color:var(--ink2);text-align:center;margin:8px 0 0">Đọc kỹ tình huống để chọn công cụ đúng! (có thể dùng <span class="px">譯</span>)</p>`, e2=>{
      const b = e2.target.closest('[data-tool]'); if(b && !finished) resolve(b.dataset.tool);
  }, true);
  sfx('error'); if(YARD) YARD.setAlarm(true); $('#app').classList.add('alarm');
  requestAnimationFrame(()=>{ const bar = $('#ev-bar'); if(bar){ bar.style.transitionDuration = '10s'; bar.style.width = '0%'; } });
  const timer = setTimeout(()=>{ if(!finished) resolve(null); }, 10000);
  function resolve(tool){
    finished = true; clearTimeout(timer); if(YARD) YARD.setAlarm(false); $('#app').classList.remove('alarm');
    const win = tool === ev.ok;
    if(tool === 'shutter'){ $('#shutter').classList.add('down'); sfx('shutter'); setTimeout(()=>$('#shutter').classList.remove('down'), 1600); }
    if(win){ D.eventMoney += 5; if(tool==='slipper') S.stats.slipperWins++; if(tool==='shutter') S.stats.shutterWins++; sfx('ok'); }
    else { D.eventMoney -= 5; S.stats.eventFails++; sfx('error'); }
    const r = win ? ev.win : ev.lose;
    $('#modal-card').innerHTML = `<div class="ev-big">${win?'🎉':'😵'}</div><h3 style="text-align:center">${win?'Thành công! +5 đồng':'Thất bại! −5 đồng'}</h3>
      <div class="tr-sent">${Z(r[0],{vi:r[1]})}<div class="vi">${esc(r[1])}</div></div>
      ${!win?`<p style="font-size:13px">Công cụ đúng: <b>${GAME.TOOLS[ev.ok].zh}</b> (${GAME.TOOLS[ev.ok].vi})</p>`:''}
      <div class="acts"><button class="btn pri" data-m="ok">Tiếp tục làm việc</button></div>`;
    $('#modal').onclick = ev2=>{ if(ev2.target.closest('[data-m="ok"]')){ closeModal(); done(); } };
  }
}

/* ================= UI-13 Hội Khoai Môn Viên (thư mật mã) ================= */
const HOLES = [1,3,5,7,8,11,12,14,16,18,19,21,23];
function openNote(){
  const soc = D.society; if(!soc) return;
  if(soc.intro && !S.hasCard){ S.hasCard = true; }
  const chars = R.shuffle(D.lesson.words.map(w=>w.w).join('').replace(/[^一-鿿]/g,'').split(''));
  const holes = HOLES.slice(0, soc.msg.length);
  const grid = []; let mi = 0;
  for(let i=0;i<25;i++){
    if(holes.includes(i)) grid.push(soc.msg[mi++]);
    else grid.push(chars[i % Math.max(1,chars.length)] || '口');
  }
  E && (E.st.noteRead = true);
  modal(`<h3>✉️ <span class="px">一封奇怪的信</span> Lá thư kỳ lạ</h3>
    ${soc.intro ? `<div class="tr-sent">${Z(soc.text[0],{vi:soc.text[1]})}<div class="vi">${esc(soc.text[1])}</div></div>` : ''}
    <p style="font-size:13px;margin:4px 0">Thư toàn chữ lộn xộn. Đặt <b>thẻ đục lỗ</b> 🟪 lên để đọc thông điệp bí mật.</p>
    <div class="pgrid" id="pgrid">${grid.map((c,i)=>`<div class="${holes.includes(i)?'h':''}">${esc(c)}</div>`).join('')}</div>
    <div id="note-msg"></div>
    <div class="acts"><button class="btn pri" data-m="card">🟪 Đặt thẻ đục lỗ</button><button class="btn" data-m="close">Đóng</button></div>`, ev=>{
      const m = ev.target.closest('[data-m]'); if(!m) return;
      if(m.dataset.m==='close') closeModal();
      if(m.dataset.m==='card'){
        const g = $('#pgrid'); g.classList.toggle('card');
        $$('#pgrid div').forEach(d=>d.classList.toggle('hole', d.classList.contains('h')));
        if(g.classList.contains('card')){
          sfx('sticker');
          $('#note-msg').innerHTML = `<div class="tr-sent">${Z(soc.msg,{vi:soc.vi})}<div class="vi">Giải mã: “${esc(soc.vi)}”</div></div>
            <p style="font-size:12px;color:var(--ink2)">${soc.final ? 'Ngày mai (ngày 30) bạn sẽ phải đưa ra lựa chọn cuối cùng.' : soc.intro ? 'Hội Khoai Môn Viên sẽ còn liên lạc. Làm theo yêu cầu của họ hay không — tùy bạn.' : 'Làm theo yêu cầu của Hội có thể khiến bạn bị phạt… nhưng sẽ ảnh hưởng tới kết thúc.'}</p>`;
          talkSys('芋圓會：'+soc.msg, 'Hội Khoai Môn Viên: '+soc.vi);
        } else $('#note-msg').innerHTML = '';
      }
  });
  const d = docEl('note'); if(d) d.remove();
}

/* ================= Hết ngày ================= */
function endDay(){
  if(D.endless) return endlessOver();
  sfx('bell');
  const go = ()=>{ if(D.day === 30 && !S.final && S.hasCard){ finalChoice(()=>renderSummary()); return; } renderSummary(); };
  if(!REDUCED && $('#scr-booth').classList.contains('active')){
    $('#shutter').classList.add('down'); sfx('shutter');
    setTimeout(()=>{ $('#shutter').classList.remove('down'); go(); }, 850);
  } else go();
}
function finalChoice(next){
  modal(`<div class="ev-big">🟣</div><h3><span class="px">芋圓會的最後一封信</span></h3>
    <div class="tr-sent">${Z('今天是最後一天。你要加入芋圓會嗎？',{vi:'Hôm nay là ngày cuối cùng. Bạn có muốn gia nhập Hội Khoai Môn Viên không?'})}<div class="vi">Hôm nay là ngày cuối. Bạn có muốn gia nhập Hội Khoai Môn Viên không?</div></div>
    <div class="acts" style="flex-direction:column"><button class="btn pri" data-m="join">🟣 加入芋圓會 · Gia nhập</button><button class="btn" data-m="report">📮 把信交給主任 · Đưa thư cho trưởng phòng</button><button class="btn" data-m="ignore">🙈 假裝沒看見 · Giả vờ không thấy</button></div>`, ev=>{
      const m = ev.target.closest('[data-m]'); if(!m) return;
      S.final = m.dataset.m; closeModal(); next();
  }, true);
}

/* ================= UI-12 / CN-09 Tổng kết ================= */
function renderSummary(){
  const L = D.lesson;
  const salary = D.correct * GAME.PAY_PER;
  const perfect = D.wrong === 0 && D.cites === 0;
  const bonus = D.correct >= 10 ? GAME.PERFECT_BONUS : 0;
  const fines = Math.max(0, D.cites - 2) * 5; // đã trừ ngay khi in phiếu
  const income = salary + bonus + D.detainBonus + D.eventMoney + D.bribeMoney;
  const seen = [...D.seen];
  const notSeen = L.words.filter(w=>!D.seen.has(w.w));
  const review = [...new Set([...D.lookups, ...D.wrongWords])].filter(w=>/[一-鿿]/.test(w));
  const top = Object.entries(P.mistakes).filter(([k])=>CAT_LABEL[k]).sort((a,b)=>b[1]-a[1]).slice(0,3);
  let h = `<div class="big-title"><span class="px">第${D.day}天 下班了！</span>Hết ca ngày ${D.day} · Bài ${L.book}-${L.lesson} 「${esc(L.zh)}」</div>`;
  // học tập
  h += `<div class="sum-card"><h3>📚 Học tập hôm nay</h3>
    <div class="stat"><span>Từ mới của bài</span><b>${L.words.length} từ</b></div>
    <div class="stat"><span>Từ mới đã gặp trong ngày</span><b>${seen.length} / ${L.words.length}</b></div>
    <div class="stat"><span>Người xử lý đúng</span><b>${D.correct} / 10</b></div>
    <div class="stat"><span>Phiếu phạt</span><b class="${D.cites?'neg':'pos'}">${D.cites}</b></div>
    <div class="stat"><span>Sắp xếp câu sai</span><b>${D.interroWrong}</b></div>
    <div class="stat"><span>Lần tra phiên dịch viên</span><b>${D.lookups.size}</b></div>
    <h3 style="margin-top:10px">⭐ Từ mới bài này <small style="font-weight:400;font-size:12px">(chạm ☆ để lưu vào sổ tay)</small></h3>
    <div class="chips">${L.words.map(w=>`<button class="chip ${D.seen.has(w.w)?'':'dim'}" data-act="save-word" data-w="${esc(w.w)}">${Notebook.has(w.w)?'⭐':'☆'} ${esc(w.w)} <small>${esc(w.py)} · ${esc(shortVi(w.vi))}</small></button>`).join('')}</div>
    ${review.length?`<h3 style="margin-top:10px">🔁 Từ cần ôn (đã tra / đã sai)</h3><div class="chips">${review.map(w=>{const d=ZH.lookup(w)||{};return `<button class="chip bad" data-act="save-word" data-w="${esc(w)}">${Notebook.has(w)?'⭐':'☆'} ${esc(w)} <small>${esc(d.py||'')} ${esc((d.vi||d.en||'').split(/[,/]/)[0])}</small></button>`;}).join('')}</div>`:''}
    ${Object.keys(D.mist).length?`<h3 style="margin-top:10px">❗ Lỗi hôm nay</h3>${Object.entries(D.mist).map(([k,n])=>`<div class="stat"><span>${esc((CAT_LABEL[k]||[k])[0])}</span><b class="neg">×${n}</b></div>`).join('')}`:'<p class="pos" style="margin:8px 0 0"><b>Không có lỗi nào hôm nay! 🎉</b></p>'}
    ${top.length?`<h3 style="margin-top:10px">📈 Lỗi thường gặp (tính đến nay) & gợi ý</h3>${top.map(([k,n])=>`<div class="tip"><b>${esc(CAT_LABEL[k][0])} ×${n}</b><br>${esc(CAT_LABEL[k][1])}</div>`).join('')}`:''}
    ${notSeen.length>0 && notSeen.length < L.words.length ? `<div class="tip">💡 Hôm nay bạn chưa gặp: ${notSeen.slice(0,8).map(w=>esc(w.w)).join('、')}${notSeen.length>8?'…':''} — hãy mở tab <b>生詞</b> để ôn.</div>`:''}
  </div>`;
  // tiền
  h += `<div class="sum-card"><h3>💰 Lương & chi tiêu</h3>
    <div class="stat"><span>Lương (${D.correct} người × ${GAME.PAY_PER})</span><b class="pos">+${salary}</b></div>
    ${bonus?`<div class="stat"><span>Thưởng xử lý đúng cả 10 người</span><b class="pos">+${bonus}</b></div>`:''}
    ${D.detainBonus?`<div class="stat"><span>Thưởng bắt giữ đúng</span><b class="pos">+${D.detainBonus}</b></div>`:''}
    ${D.eventMoney?`<div class="stat"><span>Sự kiện khẩn cấp</span><b class="${D.eventMoney>0?'pos':'neg'}">${D.eventMoney>0?'+':''}${D.eventMoney}</b></div>`:''}
    ${D.bribeMoney?`<div class="stat"><span>"Quà" của khách 🤫</span><b class="pos">+${D.bribeMoney}</b></div>`:''}
    ${fines?`<div class="stat"><span>Tiền phạt (đã trừ)</span><b class="neg">−${fines}</b></div>`:''}
    <div class="stat"><span>Tiền tiết kiệm hiện có</span><b>${S.money}</b></div>
    <h3 style="margin-top:10px">🏠 Chi tiêu bắt buộc</h3>
    ${GAME.EXPENSES.map(x=>`<label class="exp"><input type="checkbox" data-exp="${x.key}" ${x.must?'checked disabled':'checked'}> ${Z(x.zh)} <small>${esc(x.vi)}</small><span class="c">−${x.cost}</span></label>`).join('')}
    <div class="stat total"><span>Sau hôm nay</span><b id="sum-after"></b></div>
    <div class="family"><div><b>🐱</b>${Z('阿肥')}<br><small id="st-cat"></small></div><div><b>👵</b>${Z('阿嬤')}<br><small id="st-gma"></small></div></div>
  </div>`;
  if(perfect) h += `<div class="sum-card" style="text-align:center"><h3 style="justify-content:center">🎁 Sticker cho ngày hoàn hảo!</h3><div style="font-size:56px" id="new-sticker"></div><small>Đã dán vào sổ tay của bạn.</small></div>`;
  if(D.day === 15) h += `<div class="tip">📘 Chúc mừng! Bạn đã đi hết <b>Quyển 1</b>. Ngày mai bắt đầu <b>Quyển 2</b> với các quy định khó hơn.</div>`;
  h += `<button class="btn pri" style="width:100%;padding:12px" data-act="sum-ok">Xác nhận ▶</button>`;
  $('#summary-body').innerHTML = h; $('#summary-body').scrollTop = 0;
  show('scr-summary');
  if(!REDUCED) $$('#summary-body .stat, #summary-body .exp, #summary-body .tip').forEach((r,i)=>{ r.style.setProperty('--d', (0.25 + i*0.06) + 's'); });
  countUp($('#summary-body'));
  D.income = income; D.perfect = perfect;
  if(perfect){ const st = GAME.STICKERS[(D.day-1) % GAME.STICKERS.length]; $('#new-sticker').textContent = st; P.stickers.push(st); Notebook.save(); sfx('sticker'); }
  const calc = ()=>{
    let cost = 0; $$('[data-exp]').forEach(c=>{ if(c.checked) cost += GAME.EXPENSES.find(x=>x.key===c.dataset.exp).cost; });
    const after = S.money + income - cost;
    $('#sum-after').textContent = after; $('#sum-after').className = after<0?'neg':'pos';
    const cat = $('[data-exp="cat"]').checked, gma = $('[data-exp="grandma"]').checked;
    $('#st-cat').textContent = cat ? 'No nê, đang ngủ' : (S.hungryCat>=1 ? 'Đói lắm rồi! Đang gói đồ…' : 'Đói, nhìn bạn đầy oán hận');
    $('#st-gma').textContent = gma ? 'Đang uống trà, vui' : (S.sadGrandma>=1 ? 'Đang tập nhảy ở cổng miếu…' : 'Hết trà, hơi buồn');
    return cost;
  };
  $$('[data-exp]').forEach(c=>c.onchange = calc); calc();
  D.calcCost = calc;
}
function summaryOk(){
  const cost = D.calcCost();
  S.money += D.income - cost;
  S.hungryCat = $('[data-exp="cat"]').checked ? 0 : S.hungryCat + 1;
  S.sadGrandma = $('[data-exp="grandma"]').checked ? 0 : S.sadGrandma + 1;
  if(D.perfect) S.stats.perfectDays++;
  const go = gameOverCheck();
  if(go){ saveGame(); showEnding(go); return; }
  if(D.day >= 30){ saveGame(); showEnding(finalEnding()); return; }
  S.day = D.day + 1; S.maxDay = Math.max(S.maxDay, S.day);
  saveGame();
  renderShop();
}
function gameOverCheck(){
  if(S.money < -20) return 1;
  if(S.stats.cites >= 30) return 2;
  if(S.hungryCat >= 3) return 3;
  if(S.sadGrandma >= 3) return 4;
  return 0;
}
function finalEnding(){
  const st = S.stats;
  if(S.final === 'join' && st.society >= 3) return 8;
  if(S.final === 'report') return 9;
  if(st.bribes >= 5) return 5;
  if(st.detainedInnocent >= 4) return 6;
  if(S.upgrades.assistant && st.assistantWrong >= 6) return 14;
  if(st.tofu >= 4) return 15;
  if(st.pineapple >= 4) return 17;
  if(st.perfectDays >= 20) return 7;
  if(st.slipperWins >= 3) return 12;
  if(st.shutterWins >= 3) return 19;
  if(st.eventFails >= 4) return 13;
  if(st.trUses >= 200) return 11;
  if(Notebook.count() >= 250) return 10;
  if(S.money >= 400) return 16;
  if(st.cites <= 3) return 18;
  return 20;
}

/* ================= CN-12 Cửa hàng ================= */
function renderShop(){
  $('#shop-money').textContent = '💰 ' + S.money;
  let h = `<p style="font-size:13px;margin:0 0 10px">Dùng tiền tiết kiệm để trang trí trạm gác và mua công cụ hỗ trợ. Đồ trang trí sẽ xuất hiện trên quầy của bạn.</p><div class="shop-grid">`;
  GAME.SHOP.forEach(it=>{
    const owned = it.sticker ? false : (it.deco ? S.decos.includes(it.id) : !!S.upgrades[it.id]);
    h += `<div class="sitem ${owned?'owned':''}"><div class="e">${it.e}</div><div class="n">${esc(it.zh)}</div><p>${esc(it.vi)}</p>
      <button class="btn ${owned?'':'pri'}" data-act="buy" data-id="${it.id}" ${owned||S.money<it.price?'disabled':''}>${owned?'Đã có ✓':'💰 '+it.price}</button></div>`;
  });
  h += `</div><button class="btn pri" style="width:100%;padding:12px;margin-top:14px" data-act="shop-done">Sang ngày ${S.day} ▶</button>`;
  $('#shop-body').innerHTML = h;
  show('scr-shop');
}
function buy(id){
  const it = GAME.SHOP.find(x=>x.id===id);
  if(!it || S.money < it.price) return;
  S.money -= it.price; sfx('ok');
  if(it.sticker){ for(let i=0;i<3;i++) P.stickers.push(R.pick(GAME.STICKERS)); Notebook.save(); toast('🎁 +3 sticker trong sổ tay!','good'); }
  else if(it.deco) S.decos.push(id);
  else { S.upgrades[id] = true; if(id==='pinyin'){ P.settings.pinyin = true; Notebook.save(); applySettings(); } }
  saveGame(); renderShop();
}

/* ================= Kết thúc ================= */
function showEnding(id, extra){
  const en = GAME.ENDINGS.find(x=>x.id===id);
  if(!P.endings.includes(id)){ P.endings.push(id); Notebook.save(); }
  Store.del(SAVE_KEY);
  const stats = S ? S.stats : null;
  $('#ending-body').innerHTML = `<div class="ending-card"><div class="num">結局 ${id} / 20 · Kết thúc #${id}</div>
    <h2><span class="px">${esc(en.zh)}</span><br><small style="font-size:16px">${esc(en.vi)}</small></h2>
    <div>${Z(en.text[0],{vi:en.text[1]})}</div><div class="vi">${esc(en.text[1])}</div></div>
    ${stats?`<div class="sum-card" style="margin-top:14px"><h3>📊 Hành trình của bạn</h3>
      <div class="stat"><span>Số ngày làm việc</span><b>${S.day}</b></div>
      <div class="stat"><span>Khách xử lý đúng</span><b>${stats.correct} / ${stats.processed}</b></div>
      <div class="stat"><span>Phiếu phạt</span><b>${stats.cites}</b></div>
      <div class="stat"><span>Ngày hoàn hảo</span><b>${stats.perfectDays}</b></div>
      <div class="stat"><span>Từ trong sổ tay (được giữ lại)</span><b>${Notebook.count()}</b></div>
      <div class="stat"><span>Kết thúc đã mở khóa</span><b>${P.endings.length} / 20</b></div></div>`:''}
    <p style="font-size:13px;text-align:center">📒 Sổ tay từ vựng & sticker của bạn được giữ nguyên khi chơi lại.</p>
    <div class="acts" style="display:flex;gap:8px"><button class="btn pri" style="flex:1" data-act="new-game">🔄 Chơi lại</button><button class="btn" style="flex:1" data-act="home">🏠 Menu</button></div>`;
  show('scr-ending'); sfx('sticker'); countUp($('#ending-body'));
  S = null;
}
function endlessOver(){
  const sc = D.endlessScore;
  P.best = Math.max(P.best||0, sc); Notebook.save();
  $('#ending-body').innerHTML = `<div class="ending-card"><div class="num">無盡模式 · Chế độ vô tận</div><h2>Điểm: ${sc}</h2>
    <p>Kỷ lục: <b>${P.best}</b></p><p style="font-size:14px">Bạn đã nhận 3 phiếu phạt. Ca làm việc vô tận kết thúc!</p></div>
    <div class="acts" style="display:flex;gap:8px;margin-top:14px"><button class="btn pri" style="flex:1" data-act="endless">🔄 Chơi lại</button><button class="btn" style="flex:1" data-act="home">🏠 Menu</button></div>`;
  show('scr-ending');
}

/* ================= UI-06 Ngăn kéo công cụ ================= */
let sideTab = 'rules';
function openSide(tab){ if(tab) sideTab = tab; $('#side').classList.add('open'); renderSide(); }
function closeSide(){ $('#side').classList.remove('open'); }
function renderSide(){
  $$('#side-tabs button').forEach(b=>b.classList.toggle('on', b.dataset.tab===sideTab));
  const L = D.lesson; let h = '';
  if(sideTab === 'rules'){
    h += `<div class="rulebook"><h4>📘 <span class="px">規則手冊</span> Sổ tay quy định</h4>`;
    GAME.RULES.filter(r=>r.day <= D.featDay).forEach(r=>{ h += `<div class="r">${Z(r.zh,{vi:r.vi, f:'rule.'+r.key})}${P.settings.viRules?`<div class="vi">${esc(r.vi)}</div>`:''}</div>`; });
    const sp = D.special;
    if(sp.confiscatePassport || sp.confiscateItem || sp.banned){
      h += `<h4>📌 <span class="px">今日公告</span> Hôm nay</h4>`;
      if(sp.confiscatePassport) h += `<div class="r">${Z(`沒收：${sp.confiscatePassport}人的護照`)}<div class="vi">Tịch thu hộ chiếu người ${esc(countryVi(sp.confiscatePassport))}</div></div>`;
      if(sp.confiscateItem) h += `<div class="r">${Z(`沒收：所有的${sp.confiscateItem}`)}<div class="vi">Tịch thu mọi ${esc(GAME.SILLY_ITEMS.find(i=>i.zh===sp.confiscateItem).vi)}</div></div>`;
      if(sp.banned) h += `<div class="r">${Z(`禁止入境：${sp.banned}`)}<div class="vi">Cấm nhập cảnh: ${esc(countryVi(sp.banned))}</div></div>`;
    }
    if(D.wanted.length){ h += `<h4>🚨 <span class="px">通緝名單</span> Truy nã</h4>` + D.wanted.map((n,i)=>`<div class="r">${Z(n,{f:'wanted.'+i, kind:'name'})}</div>`).join(''); }
    if(F('city')){
      h += `<h4>🌏 <span class="px">國家和城市</span> Quốc gia & thành phố</h4><table class="ctable">`;
      GAME.COUNTRIES.forEach(c=>{ h += `<tr><td>${Z(c.zh,{f:'ref.country.'+c.zh})}<br><small>${esc(c.vi)}</small></td><td>${Z(c.cities.join('、'))}</td></tr>`; });
      h += `</table>`;
    }
    h += `</div>`;
  } else if(sideTab === 'talk'){
    h += `<h4>💬 <span class="px">對話紀錄</span> Bản ghi hội thoại</h4>`;
    if(!E) h += '<p>Chưa có khách.</p>';
    else E.transcript.forEach(t=>{ h += `<div class="vrow"><b style="font-family:var(--px);min-width:34px">${t.who==='o'?'關員':t.who==='e'?'旅客':''}</b><div class="m">${Z(t.zh,{vi:t.vi, f:t.f})}<div class="py" style="color:var(--ink2)">${esc(t.vi)}</div></div></div>`; });
  } else if(sideTab === 'vocab'){
    h += `<h4>📚 Từ mới · Bài ${L.book}-${L.lesson}「${esc(L.zh)}」</h4>` + vocabList(L.words);
  } else if(sideTab === 'grammar'){
    h += `<h4>🧩 Ngữ pháp · Bài ${L.book}-${L.lesson}</h4>` + L.grammar.map(g=>gramCard(g,L)).join('');
    const prev = LESSONS.slice(0, D.lessonIdx).reverse();
    if(prev.length) h += `<h4>Ôn các bài trước</h4>` + prev.map(P2=>P2.grammar.map(g=>gramCard(g,P2)).join('')).join('');
  } else if(sideTab === 'note'){
    h += notebookHTML(true);
  }
  $('#side-body').innerHTML = h; $('#side-body').scrollTop = 0;
}
function vocabList(words){
  return words.map(w=>`<div class="vrow"><span class="w">${Z(w.w)}</span><div class="m"><span class="py">${esc(w.py)}</span><br>${esc(w.vi)}</div><button class="save ${Notebook.has(w.w)?'on':''}" data-act="save-word" data-w="${esc(w.w)}">${Notebook.has(w.w)?'⭐':'☆'}</button></div>`).join('');
}
function gramCard(g, L){ return `<div class="gram"><span class="src">Bài ${L.book}-${L.lesson}</span><div class="p">${esc(g.p)}</div><div style="font-size:13px">${esc(g.vi)}</div><div class="ex">${Z(g.ex,{vi:g.exVi})}</div><div class="exvi">${esc(g.exVi)}</div></div>`; }
function notebookHTML(compact){
  const ws = Object.entries(P.words).sort((a,b)=>b[1].t-a[1].t);
  let h = `<h4>📒 Sổ tay của bạn · ${ws.length} từ</h4>`;
  if(!ws.length) h += `<p style="font-size:13px">Chưa có từ nào. Dùng <span class="px">譯</span> phiên dịch viên hoặc nút ☆ để lưu từ.</p>`;
  h += ws.map(([w,e])=>`<div class="vrow"><span class="w">${Z(w)}</span><div class="m"><span class="py">${esc(e.py)}</span>${e.src&&e.src!=='game'&&e.src!=='dict'?` <small>· Bài ${esc(e.src)}</small>`:''}<br>${esc(e.vi || e.en || '')}</div><button class="save on" data-act="unsave-word" data-w="${esc(w)}">✕</button></div>`).join('');
  if(!compact){
    h += `<h4>🌟 Sticker (${P.stickers.length})</h4><div class="sticker-book">${P.stickers.map((s,i)=>`<span style="--r:${((i*37)%21)-10}deg">${s}</span>`).join('') || '<small>Hoàn thành một ngày không lỗi để nhận sticker!</small>'}</div>`;
    const ms = Object.entries(P.mistakes).filter(([k])=>CAT_LABEL[k]).sort((a,b)=>b[1]-a[1]);
    if(ms.length) h += `<h4>📈 Thống kê lỗi</h4>` + ms.map(([k,n])=>`<div class="tip"><b>${esc(CAT_LABEL[k][0])} ×${n}</b><br>${esc(CAT_LABEL[k][1])}</div>`).join('');
  }
  return h;
}

/* ================= Phiên dịch viên ================= */
// chọn cả từ chứa chữ được chạm (theo cách tách từ)
function selectWord(c){
  const zh = c.closest('.zh'), i = +c.dataset.i, St = zh && ZH.SENT[+zh.dataset.s];
  let a = i, b = i;
  if(St){ const sg = ZH.segment(St.t).find(g=>i >= g.s && i < g.s + g.w.length); if(sg && sg.han){ a = sg.s; b = sg.s + sg.w.length - 1; } }
  const on = !c.classList.contains('sel');
  zh.querySelectorAll('.c').forEach(x=>{ const k = +x.dataset.i; if(k >= a && k <= b) x.classList.toggle('sel', on); });
  sfx('click');
}
function updateTrGo(){
  const n = $$('.zh .c.sel').length;
  $('#tr-n').textContent = n;
  $('#tr-go').classList.toggle('hidden', !(mode==='tr' && n>0));
}
function runTranslator(){
  const sel = $$('.zh .c.sel');
  if(!sel.length) return;
  const upto = D ? D.lessonIdx : LESSONS.length-1;
  const res = ZH.analyzeSelection(sel, upto);
  if(S) S.stats.trUses++;
  let h = `<div class="interp"><div class="face">🧑‍🏫</div><div class="bub">Phiên dịch viên: “Để tôi giải thích nhé!”</div></div>`;
  res.forEach(r=>{
    h += `<div class="tr-sent"><div class="zh">${esc(r.selText)}</div>`;
    if(r.vi && (r.whole || r.selText.length >= 3)) h += `<div class="vi">💬 ${r.whole?'Cả câu':'Trong câu'} 「${esc(r.sentence)}」: <b>${esc(r.vi)}</b></div>`;
    if(r.kind === 'name') h += `<div class="vi">🪪 Đây là <b>tên riêng</b> (họ: ${esc(r.sentence[0])}). Hãy so từng chữ với giấy tờ!</div>`;
    h += `</div>`;
    r.words.forEach(w=>{
      const d = ZH.lookup(w) || {};
      if(D) D.lookups.add(w);
      const src = d.src && /^\d-\d+$/.test(d.src) ? `Bài ${d.src}` : d.src==='game' ? 'Từ trong game' : d.src==='dict' ? 'Từ điển' : '';
      const chars = w.length > 1 ? [...w].map(c=>{ const cd = ZH.lookup(c); return cd && (cd.vi||cd.en) ? `${c}: ${(cd.vi||cd.en).split(/[,/;]/)[0]}` : ''; }).filter(Boolean).join(' · ') : '';
      h += `<div class="tr-word"><div class="w">${esc(w)}</div><div class="m"><span class="py">${esc(d.py||'')}</span>${src?`<span class="src">${src}</span>`:''}<br>${esc(d.vi || '')}${!d.vi && d.en ? `<span class="en">🇬🇧 ${esc(d.en)}</span>` : ''}${!d.vi && !d.en ? '<span class="en">(chưa có trong từ điển)</span>' : ''}${chars?`<div class="en">${esc(chars)}</div>`:''}</div>
        <button class="save ${Notebook.has(w)?'on':''}" data-act="save-word" data-w="${esc(w)}">${Notebook.has(w)?'⭐':'☆'}</button></div>`;
    });
    if(r.grammar.length){
      h += `<div style="font-weight:800;margin:8px 0 4px">🧩 Cấu trúc câu</div>` + r.grammar.map(({g,L})=>gramCard(g,L)).join('');
    }
  });
  $('#trp-card').innerHTML = h + `<div class="acts"><button class="btn pri" data-trclose="1">Đã hiểu</button></div>`;
  $('#trp').classList.remove('hidden'); $('#trp-card').scrollTop = 0;
  $$('.zh .c.sel').forEach(c=>c.classList.remove('sel'));
  updateTrGo();
}

/* ================= Modal ================= */
let modalHandler = null, modalLock = false;
function updateFab(){
  const cur = ($('.screen.active')||{}).id;
  const trScreens = ['scr-news','scr-summary','scr-ending','scr-page'];
  const open = !$('#modal').classList.contains('hidden');
  $('#fab-tr').classList.toggle('hidden', !(trScreens.includes(cur) || open));
  $('#fab-tr').classList.toggle('up', open);
}
function modal(html, handler, lock){
  $('#modal-card').innerHTML = html;
  $('#modal').classList.remove('hidden'); updateFab();
  modalHandler = handler; modalLock = !!lock;
  $('#modal').onclick = ev=>{
    if(ev.target.id === 'modal' && !modalLock){ closeModal(); return; }
    if(modalHandler) modalHandler(ev);
  };
}
function closeModal(){ $('#modal').classList.add('hidden'); $('#modal').onclick = null; modalHandler = null; updateFab(); if(mode==='tr' && !$('.screen.active#scr-booth') && $('#fab-tr').classList.contains('hidden')) setMode(''); }

/* ================= Trang phụ ================= */
function openPage(title, html, back){
  $('#page-title').innerHTML = title; $('#page-body').innerHTML = html; $('#page-body').scrollTop = 0;
  screenStack.push(back || 'scr-title');
  show('scr-page');
}
function openHelp(thenStart){
  const h = `<div class="help">
  <p><b>寶島關口</b> là trò chơi kiểm tra giấy tờ tại cửa khẩu Đài Loan. Mỗi <b>ngày</b> tương ứng với <b>một bài</b> trong giáo trình 當代中文課程 (Quyển 1: ngày 1–15, Quyển 2: ngày 16–30). Không có đồng hồ — mỗi ngày bạn xử lý <b>10 khách</b>.</p>
  <h3>☀️ Buổi sáng</h3><p>Đọc <b>寶島日報</b>: từ mới của bài được <mark class="nw">tô vàng</mark>. Mục <b>今日公告</b> cho biết quy định mới.</p>
  <h3>🪟 Cửa sổ</h3><p>Không có chân dung — chỉ có <b>tên khách</b> bằng chữ phồn thể. So từng chữ với giấy tờ! (王/玉, 天/夫, 明/朋…)</p>
  <h3>🔍 Soi (檢查)</h3><p>Bật chế độ soi, chạm <b>2 ô</b> (tên, ngày, số hộ chiếu, lời khách nói, quy định…) để tìm điểm không khớp.</p>
  <h3>💬 Thẩm vấn (審問)</h3><p>Sau khi tìm thấy điểm sai, <b>sắp xếp thẻ chữ thành câu hỏi</b> đúng để hỏi khách.</p>
  <h3>🔖 Đóng dấu</h3><p>Bấm <b>印章</b> ở thanh dưới, khay con dấu trượt ra: <b>准予入境</b> = cho vào, <b>拒絕入境</b> = từ chối. Sau đó bấm <b>交還</b> (góc phải dưới) để trả giấy tờ. Sai sẽ nhận <b>phiếu phạt</b> (2 lần đầu cảnh cáo, từ lần 3 phạt 5 đồng).</p>
  <h3><span class="px">譯</span> Phiên dịch viên</h3><p>Bật <span class="px">譯</span>, chạm vào một chữ là cả từ được chọn (tô vàng), chạm thêm để chọn nhiều từ, rồi bấm <b>Phiên dịch</b>: xem pinyin, nghĩa tiếng Việt, nghĩa cả câu và cấu trúc ngữ pháp. Bấm ☆ để lưu vào <b>sổ tay</b>.</p>
  <h3>📖 Sổ quy định</h3><p>Nút <b>規則</b> trên cùng: quy định, bản ghi hội thoại, từ mới, ngữ pháp, sổ tay của bạn.</p>
  <h3>🧰 Công cụ khác</h3><p><b>審問</b> (thẩm vấn), <b>掃描/指紋</b> (quét, vân tay), <b>拘留</b> (tạm giữ) tự hiện trên thanh dưới khi dùng được.</p>
  <h3>🗄 Tịch thu</h3><p>Khi có lệnh, bấm nút <b>沒收</b> trên hộ chiếu hoặc đồ vật để cho vào ngăn kéo.</p>
  <h3>🌙 Cuối ngày</h3><p>Xem thống kê học tập, trả tiền nhà, mua cơm, pate cho mèo 阿肥 và trà cho 阿嬤. Ngày không lỗi được tặng <b>sticker</b>. Có <b>20 kết thúc</b> khác nhau!</p>
  </div>` + (thenStart ? `<button class="btn pri" style="width:100%;padding:12px;margin-top:10px" data-act="help-start">Bắt đầu ngày 1 ▶</button>` : '');
  openPage('<span class="px">怎麼玩</span> Cách chơi', h);
}
function openSelect(){
  const sv = loadGame() || Store.get(PROG_KEY, null); const maxDay = sv ? sv.maxDay : 1;
  let h = '<div class="daylist">';
  [1,2].forEach(b=>{
    h += `<div class="book-h"><b>📘 Quyển ${b}</b> · 當代中文課程 第${b===1?'一':'二'}冊</div>`;
    LESSONS.filter(L=>L.book===b).forEach((L,i)=>{
      const day = LESSONS.indexOf(L) + 1;
      const ok = day <= maxDay && sv && sv.checkpoints && sv.checkpoints[day];
      h += `<button class="btn" data-act="pick-day" data-day="${day}" ${ok?'':'disabled'}><span class="d">第${day}天</span><span class="t">${esc(L.zh)}<small>${esc(L.vi)} · ${esc(L.topic)}</small></span>${ok?'▶':'🔒'}</button>`;
    });
  });
  h += '</div>';
  $('#select-list').innerHTML = h;
  show('scr-select');
}
function openOptions(){
  const st = P.settings;
  $('#options-body').innerHTML = `
  <div class="opt"><label>🎵 Nhạc nền<small>Giai điệu ngũ cung nhẹ nhàng</small></label><input type="range" min="0" max="1" step="0.1" value="${st.music}" data-set="music"></div>
  <div class="opt"><label>🔊 Hiệu ứng âm thanh</label><input type="range" min="0" max="1" step="0.1" value="${st.sfx}" data-set="sfx"></div>
  <div class="opt"><label>🇻🇳 Phụ đề tiếng Việt cho quy định<small>Hiện nghĩa dưới các điều luật & thông báo</small></label><input type="checkbox" ${st.viRules?'checked':''} data-set="viRules"></div>
  <div class="opt"><label>👾 Chữ Hán kiểu pixel<small>Dùng font pixel 俐方體11號 cho văn bản</small></label><input type="checkbox" ${st.pixelText?'checked':''} data-set="pixelText"></div>
  <div class="opt"><label>👓 Hiện pinyin trên giấy tờ<small>Cần mua 拼音眼鏡 trong cửa hàng</small></label><input type="checkbox" ${st.pinyin!==false?'checked':''} data-set="pinyin"></div>
  <div class="opt"><label>🗑 Xóa tiến trình chơi<small>Sổ tay, sticker và kết thúc vẫn được giữ</small></label><button class="btn sm no" data-act="reset-game">Xóa</button></div>
  <div class="opt"><label>💣 Xóa toàn bộ dữ liệu<small>Kể cả sổ tay</small></label><button class="btn sm no" data-act="reset-all">Xóa hết</button></div>
  <p style="font-size:12px;color:var(--ink2);margin-top:14px">Nội dung từ vựng & ngữ pháp bám theo giáo trình <b>當代中文課程 (A Course in Contemporary Chinese)</b> Quyển 1–2 của Trung tâm Hoa ngữ ĐH Sư phạm Đài Loan. Font pixel: 俐方體11號 Cubic 11 và VT323 (OFL). Trò chơi phi thương mại dùng cho mục đích học tập.</p>`;
  $$('#options-body [data-set]').forEach(inp=>inp.onchange = ()=>{
    const k = inp.dataset.set; st[k] = inp.type === 'checkbox' ? inp.checked : +inp.value;
    Notebook.save(); applySettings();
    if(k === 'music'){ if(st.music > 0){ AUDIO.startMusic(); } else AUDIO.stopMusic(); }
  });
  show('scr-options');
}
function openEndings(){
  const h = `<p style="font-size:13px">Đã mở khóa <b>${P.endings.length}/20</b> kết thúc. Kỷ lục chế độ vô tận: <b>${P.best||0}</b>.</p><div class="egrid">` +
    GAME.ENDINGS.map(en=>P.endings.includes(en.id) ? `<div><b>${en.id}</b>${esc(en.zh)}<br><small>${esc(en.vi)}</small></div>` : `<div class="lock"><b>${en.id}</b>？？？</div>`).join('') + '</div>';
  openPage('<span class="px">結局</span> Các kết thúc', h);
}
function openNotebookPage(){
  let h = notebookHTML(false);
  const n = Notebook.count();
  if(n >= 4) h = `<button class="btn pri" style="width:100%;margin-bottom:10px" data-act="flash">🃏 Ôn tập thẻ từ (${n} từ)</button>` + h;
  openPage('<span class="px">筆記本</span> Sổ tay', h);
}
function flashcards(){
  const ws = R.shuffle(Object.entries(P.words));
  let i = 0, shown = false;
  const draw = ()=>{
    const [w,e] = ws[i];
    $('#modal-card').innerHTML = `<h3>🃏 Thẻ ${i+1}/${ws.length}</h3>
      <div style="text-align:center;font-family:var(--zh);font-size:54px;margin:10px 0">${esc(w)}</div>
      <div style="text-align:center;min-height:60px">${shown?`<div style="color:var(--sea-d);font-weight:800;font-size:18px">${esc(e.py)}</div><div>${esc(e.vi||e.en||'')}</div>`:'<small>Nhớ nghĩa rồi bấm “Lật thẻ”</small>'}</div>
      <div class="acts"><button class="btn" data-m="flip">${shown?'Ẩn':'Lật thẻ'}</button><button class="btn pri" data-m="next">Tiếp ▶</button></div>`;
  };
  modal('', ev=>{ const m = ev.target.closest('[data-m]'); if(!m) return; if(m.dataset.m==='flip'){ shown=!shown; } else { i=(i+1)%ws.length; shown=false; } draw(); });
  draw();
}

/* ================= Xử lý hành động ================= */
function act(a, el){
  AUDIO.resume();
  if(P.settings.music > 0 && !AUDIO.musicOn) AUDIO.startMusic();
  switch(a){
    case 'continue': act_continue(); break;
    case 'select': openSelect(); break;
    case 'options': openOptions(); break;
    case 'endless': {
      const sv = loadGame();
      S = sv || newState(); applySettings();
      startDay(Math.min(S.maxDay, 30), true);
      break; }
    case 'notebook': openNotebookPage(); break;
    case 'endings': openEndings(); break;
    case 'help': openHelp(false); break;
    case 'help-start': startCampaign(false); break;
    case 'home': goHome(); break;
    case 'back': { const to = screenStack.pop() || 'scr-title'; show(to); break; }
    case 'new-game': S = newState(); saveGame(); startCampaign(false); break;
    case 'pick-day': {
      const sv = loadGame() || Store.get(PROG_KEY, null); const day = +el.dataset.day;
      const cp = sv.checkpoints[day];
      S = Object.assign(JSON.parse(JSON.stringify(cp)), {checkpoints: sv.checkpoints, maxDay: sv.maxDay});
      startCampaign(false); break; }
    case 'reset-game': if(confirm('Xóa tiến trình chơi? (Sổ tay được giữ lại)')){ Store.del(SAVE_KEY); Store.del(PROG_KEY); S = null; toast('Đã xóa tiến trình.'); } break;
    case 'reset-all': if(confirm('Xóa TOÀN BỘ dữ liệu, kể cả sổ tay?')){ Store.del(SAVE_KEY); Store.del(PROG_KEY); Store.del('bdg_notebook_v1'); P = Notebook.load(); S = null; toast('Đã xóa toàn bộ.'); openOptions(); } break;
    case 'lesson-vocab': modal(`<h3>📚 Từ mới · ${esc(D.lesson.zh)}</h3>${vocabList(D.lesson.words)}<h3 style="margin-top:12px">🧩 Ngữ pháp</h3>${D.lesson.grammar.map(g=>gramCard(g,D.lesson)).join('')}<div class="acts"><button class="btn pri" data-m="c">Đóng</button></div>`, ev=>{ if(ev.target.closest('[data-m]')) closeModal(); }); break;
    case 'go-work': enterBooth(); break;
    case 'next': callNext(); break;
    case 'endless-over': endlessOver(); break;
    case 'give': if(E && E.st.stamp) finishEntrant(E.st.stamp); break;
    case 'inspect': setMode('insp'); break;
    case 'translate': setMode('tr'); break;
    case 'tr-go': runTranslator(); break;
    case 'interro': openInterro(); break;
    case 'special': if(E && E.problem==='WANTED') printFingerprint(); else openScanner(); break;
    case 'detain': if(E) { sfx('stamp'); finishEntrant('detain'); } break;
    case 'stamps': if($('#stampbar').classList.contains('open')) { $('#stampbar').classList.remove('open'); $('#t-stamp').classList.remove('on'); } else openStamps(); break;
    case 'stamp': doStamp(el.dataset.v); break;
    case 'reason': doReason(el); break;
    case 'side': if($('#side').classList.contains('open')) closeSide(); else openSide(); break;
    case 'save-word': saveWordBtn(el); break;
    case 'unsave-word': Notebook.remove(el.dataset.w); el.closest('.vrow').remove(); break;
    case 'conf': { const d = docEl(el.dataset.id); if(d) confiscate(d); break; }
    case 'dismiss': { const d = el.closest('.doc'); if(d) d.remove(); break; }
    case 'bribe-take': takeBribe(); break;
    case 'note-open': openNote(); break;
    case 'sum-ok': summaryOk(); break;
    case 'buy': buy(el.dataset.id); break;
    case 'shop-done': startDay(S.day); break;
    case 'flash': flashcards(); break;
    case 'pause': modal(`<h3>⏸ Tạm dừng</h3><p style="font-size:13px">Nếu về menu, tiến trình của ngày hôm nay sẽ bắt đầu lại từ đầu ngày.</p>
      <div class="acts" style="flex-direction:column"><button class="btn pri" data-m="r">▶ Tiếp tục</button><button class="btn" data-m="h">❓ Cách chơi</button><button class="btn" data-m="q">🏠 Về menu</button></div>`, ev=>{
        const m = ev.target.closest('[data-m]'); if(!m) return; closeModal();
        if(m.dataset.m==='q'){ E = null; goHome(); }
        if(m.dataset.m==='h'){ openHelp(false); screenStack[screenStack.length-1] = 'scr-booth'; }
      }); break;
  }
}
function saveWordBtn(el){
  const w = el.dataset.w;
  if(Notebook.has(w)){ Notebook.remove(w); } else { Notebook.add(w); sfx('click'); toast(`⭐ Đã lưu 「${esc(w)}」 vào sổ tay`, 'good', 1400); }
  const on = Notebook.has(w);
  $$(`[data-act="save-word"][data-w="${CSS.escape(w)}"]`).forEach(b=>{
    if(b.classList.contains('save')){ b.classList.toggle('on', on); b.textContent = on?'⭐':'☆'; }
    else b.innerHTML = b.innerHTML.replace(/^(⭐|☆)/, on?'⭐':'☆');
  });
}

/* ================= Gắn sự kiện ================= */
function bind(){
  document.addEventListener('click', ev=>{
    const t = ev.target;
    if(mode === 'tr'){
      const c = t.closest('.zh .c');
      if(c && !t.closest('#trp') && !t.closest('button.tile')){ selectWord(c); updateTrGo(); ev.preventDefault(); ev.stopPropagation(); return; }
    }
    if(mode === 'insp' && !t.closest('#modal')){
      const f = t.closest('[data-f]');
      if(f && !t.closest('[data-act]')){ pickField(f); ev.stopPropagation(); return; }
    }
    if(t.closest('[data-trclose]') || t.id === 'trp'){ $('#trp').classList.add('hidden'); return; }
    if(t.closest('#modal') && !t.closest('[data-act]')) return;
    const a = t.closest('[data-act]');
    if(a && !a.disabled){ act(a.dataset.act, a); }
    const tab = t.closest('#side-tabs [data-tab]');
    if(tab){ sideTab = tab.dataset.tab; renderSide(); }
  }, true);
  // hiện nghĩa tiếng Việt khi chạm vào dòng mờ
  document.addEventListener('click', ev=>{ const v = ev.target.closest('[data-reveal]'); if(v) v.classList.toggle('hide'); });
  const desk = $('#desk');
  desk.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  // chặn cuộn/zoom ngoài ý muốn trên iOS
  document.addEventListener('gesturestart', e=>e.preventDefault());
}

/* ================= Khởi động ================= */
function boot(){
  const trp = document.createElement('div'); trp.id = 'trp'; trp.className = 'hidden'; trp.innerHTML = '<div class="modal-card trpanel" id="trp-card"></div>'; $('#app').appendChild(trp);
  ZH.buildDict();
  titleArt();
  bind();
  applySettings();
  menuLabel();
  if('serviceWorker' in navigator && location.protocol === 'https:'){ navigator.serviceWorker.register('sw.js').catch(()=>{}); }
}
document.addEventListener('DOMContentLoaded', boot);
// móc gỡ lỗi (chỉ đọc)
window.__BDG = {get S(){return S;}, get D(){return D;}, get E(){return E;}, truth:e=>truth(e), finish:d=>finishEntrant(d), startDay:(d)=>{ S = S || newState(); startDay(d); }};
})();
