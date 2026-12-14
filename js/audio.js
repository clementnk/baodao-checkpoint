/* audio.js — nhạc nền ngũ cung dịu nhẹ (tự tạo bằng WebAudio) và hiệu ứng âm thanh */
(function(){
'use strict';
let ctx = null, master = null, musicGain = null, sfxGain = null, delay = null;
let musicOn = false, timer = null, step = 0, seed = 1;
let musicVol = 0.5, sfxVol = 0.7;

function init(){
  if(ctx) return true;
  try{
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  }catch(e){ return false; }
  master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  musicGain = ctx.createGain(); musicGain.gain.value = musicVol * 0.35;
  sfxGain = ctx.createGain(); sfxGain.gain.value = sfxVol;
  // tiếng vang nhẹ
  delay = ctx.createDelay(1.0); delay.delayTime.value = 0.38;
  const fb = ctx.createGain(); fb.gain.value = 0.28;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
  delay.connect(lp); lp.connect(fb); fb.connect(delay);
  lp.connect(master);
  musicGain.connect(master); musicGain.connect(delay);
  sfxGain.connect(master);
  return true;
}
function resume(){ if(!init()) return; if(ctx.state === 'suspended') ctx.resume(); }

// thang ngũ cung (宮商角徵羽) trên nốt D
const BASE = 293.66;
const PENTA = [0,2,4,7,9];
function noteFreq(deg){ const oct = Math.floor(deg/5); const d = ((deg%5)+5)%5; return BASE * Math.pow(2, (PENTA[d] + 12*oct)/12); }
function rnd(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

function pluck(freq, t, dur, vol, type){
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type || 'triangle'; o.frequency.value = freq;
  const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = freq*2.01;
  const g2 = ctx.createGain(); g2.gain.value = 0.18;
  o2.connect(g2); g2.connect(g);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  o.connect(g); g.connect(musicGain);
  o.start(t); o2.start(t); o.stop(t+dur+0.05); o2.stop(t+dur+0.05);
}

// giai điệu: các motif lặp lại, đi bộ ngẫu nhiên trong thang ngũ cung
const MOTIFS = [[0,1,2,4,3,2,1,0],[2,4,5,4,2,1,2,-1],[4,3,2,1,2,0,1,2],[5,4,3,4,2,1,0,0]];
let melody = [], bass = [0,-3,-1,-2];
function compose(){
  melody = [];
  for(let p=0;p<4;p++){
    const m = MOTIFS[Math.floor(rnd()*MOTIFS.length)];
    for(let i=0;i<8;i++){
      let d = m[i] + (rnd()<0.2 ? (rnd()<0.5?1:-1) : 0);
      melody.push(rnd()<0.12 ? null : d);
    }
  }
}
const BEAT = 60/78/2; // nốt móc đơn ở 78 bpm
let nextTime = 0;
function schedule(){
  if(!musicOn) return;
  while(nextTime < ctx.currentTime + 0.25){
    const i = step % melody.length;
    if(i === 0 && step>0 && rnd()<0.5) compose();
    const d = melody[i];
    if(d !== null && d !== undefined) pluck(noteFreq(d+5), nextTime, 1.1, 0.16);
    if(i % 8 === 0) pluck(noteFreq(bass[(i/8)%4]), nextTime, 2.6, 0.12, 'sine');
    if(i % 8 === 4 && rnd()<0.6) pluck(noteFreq(bass[(Math.floor(i/8))%4]+2), nextTime, 1.8, 0.07, 'sine');
    nextTime += BEAT * (i%2===0 ? 1.08 : 0.92); // nhịp hơi "đong đưa"
    step++;
  }
}
function startMusic(){
  if(!init() || musicOn) return;
  resume();
  musicOn = true; seed = 7 + Math.floor(Math.random()*999); compose(); step = 0;
  nextTime = ctx.currentTime + 0.1;
  timer = setInterval(schedule, 80);
}
function stopMusic(){ musicOn = false; if(timer) clearInterval(timer); timer = null; }

// ---------- Hiệu ứng ----------
function tone(f, t, dur, vol, type, slide){
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type||'sine'; o.frequency.setValueAtTime(f, t);
  if(slide) o.frequency.exponentialRampToValueAtTime(slide, t+dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
  o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t+dur+0.02);
}
function noise(t, dur, vol, freq){
  const len = Math.floor(ctx.sampleRate*dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for(let i=0;i<len;i++) d[i] = (Math.random()*2-1) * (1 - i/len);
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq||1200;
  const g = ctx.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(sfxGain); s.start(t);
}
const SFX = {
  stamp(){ const t=ctx.currentTime; tone(140,t,0.18,0.9,'sine',50); noise(t,0.12,0.6,900); },
  paper(){ noise(ctx.currentTime,0.09,0.25,3000); },
  bell(){ const t=ctx.currentTime; tone(988,t,0.9,0.25); tone(1480,t+0.02,0.7,0.12); },
  print(){ const t=ctx.currentTime; for(let i=0;i<6;i++) tone(220,t+i*0.07,0.05,0.12,'square'); },
  error(){ const t=ctx.currentTime; tone(330,t,0.15,0.25,'square'); tone(247,t+0.15,0.25,0.25,'square'); },
  ok(){ const t=ctx.currentTime; [0,4,7,12].forEach((s,i)=>tone(523*Math.pow(2,s/12),t+i*0.07,0.25,0.18,'triangle')); },
  click(){ tone(660,ctx.currentTime,0.05,0.12,'triangle'); },
  blip(){ tone(1180+Math.random()*120,ctx.currentTime,0.025,0.05,'square'); },
  drawer(){ const t=ctx.currentTime; noise(t,0.18,0.35,500); tone(90,t,0.15,0.3); },
  shutter(){ const t=ctx.currentTime; for(let i=0;i<10;i++) noise(t+i*0.04,0.04,0.3,700); tone(80,t+0.4,0.3,0.5); },
  boing(){ tone(200,ctx.currentTime,0.35,0.4,'sine',600); },
  sticker(){ const t=ctx.currentTime; [0,7,12,16,19].forEach((s,i)=>tone(660*Math.pow(2,s/12),t+i*0.06,0.3,0.15,'triangle')); }
};
function play(name){ if(!init()) return; resume(); if(sfxVol<=0) return; try{ SFX[name] && SFX[name](); }catch(e){} }
function setVolumes(m, s){
  musicVol = m; sfxVol = s;
  if(!ctx) return;
  musicGain.gain.value = m*0.35; sfxGain.gain.value = s;
  if(m<=0) stopMusic();
}

window.AUDIO = {resume, startMusic, stopMusic, play, setVolumes, get musicOn(){ return musicOn; }};
})();
