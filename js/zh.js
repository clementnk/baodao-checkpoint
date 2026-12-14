/* zh.js — từ điển, tách từ, hiển thị chữ Hán có thể chọn, phiên dịch viên, sổ tay */
(function(){
'use strict';

// ---------- Lưu trữ an toàn ----------
const Store = {
  get(k, d){ try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; }catch(e){ return d; } },
  set(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} },
  del(k){ try{ localStorage.removeItem(k); }catch(e){} }
};
window.Store = Store;

// ---------- Từ điển ----------
const DICT = {};      // word -> {py, vi, src, en}
const LESSON_OF = {}; // word -> lesson id (lần đầu xuất hiện)
let MAXLEN = 1;
function addEntry(w, py, vi, src, en){
  if(!w) return;
  if(!DICT[w]) DICT[w] = {py, vi, src, en};
  else if(!DICT[w].vi && vi){ DICT[w].vi = vi; DICT[w].py = py; DICT[w].src = src; }
  if(w.length > MAXLEN) MAXLEN = Math.min(w.length, 8);
}
function parseLines(txt){
  return txt.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>l.split('|'));
}
function buildDict(){
  (window.LESSONS||[]).forEach(L=>{
    L.words = [];
    parseLines(L.vocab).forEach(([w,py,vi])=>{
      // "一…就…" — bỏ qua cấu trúc rời khi tách từ, nhưng vẫn ghi vào bài
      L.words.push({w,py,vi});
      if(w.includes('…')) return;
      addEntry(w,py,vi,L.id);
      if(!LESSON_OF[w]) LESSON_OF[w] = L.id;
    });
  });
  parseLines(GAME.GLOSSARY).forEach(([w,py,vi])=>addEntry(w,py,vi,'game'));
  const FB = window.FALLBACK || {};
  for(const w in FB){ if(!DICT[w]) addEntry(w, FB[w][0], '', 'dict', FB[w][1]); else if(!DICT[w].en) DICT[w].en = FB[w][1]; }
}

const isHan = ch => /[㐀-鿿豈-﫿]/.test(ch);

// Tách từ tham lam (dài nhất trước)
function segment(text){
  const out = [];
  let i = 0;
  while(i < text.length){
    const ch = text[i];
    if(!isHan(ch)){
      let j = i; while(j < text.length && !isHan(text[j])) j++;
      out.push({w:text.slice(i,j), s:i, han:false}); i = j; continue;
    }
    let found = null;
    for(let L = Math.min(MAXLEN, text.length - i); L >= 2; L--){
      const sub = text.slice(i, i+L);
      if(DICT[sub]){ found = sub; break; }
    }
    if(!found) found = ch;
    out.push({w:found, s:i, han:true});
    i += found.length;
  }
  return out;
}

// ---------- Hiển thị ----------
const SENT = [];  // id -> {t, vi, kind}
let seenHook = null;
function setSeenHook(fn){ seenHook = fn; }
let pinyinOn = false;
function setPinyin(v){ pinyinOn = !!v; }

function esc(s){ return String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

/** Z(text, {vi, kind, f, cls, hl:Set, py}) -> HTML */
function Z(text, o){
  o = o || {};
  text = String(text);
  const id = SENT.length;
  SENT.push({t:text, vi:o.vi||'', kind:o.kind||''});
  const segs = segment(text);
  if(seenHook && o.track) seenHook(segs.filter(s=>s.han).map(s=>s.w));
  let html = '';
  const showPy = o.py === undefined ? pinyinOn && o.pyable : o.py;
  for(const sg of segs){
    let inner = '';
    for(let k=0;k<sg.w.length;k++){
      inner += `<span class="c" data-i="${sg.s+k}">${esc(sg.w[k])}</span>`;
    }
    const hl = o.hl && sg.han && o.hl.has(sg.w);
    if(hl) inner = `<mark class="nw">${inner}</mark>`;
    if(showPy && sg.han && DICT[sg.w]) inner = `<ruby>${inner}<rt>${esc(DICT[sg.w].py)}</rt></ruby>`;
    html += inner;
  }
  const f = o.f ? ` data-f="${esc(o.f)}"` : '';
  return `<span class="zh ${o.cls||''}" data-s="${id}"${f}>${html}</span>`;
}

// ---------- Phiên dịch viên ----------
function grammarRegex(p){
  if(p === 'A不A') return /([一-鿿]{1,2})不\1/;
  const alts = p.split('/').map(a=>a.replace(/[A-Za-z0-9+()（）\s]/g,'')).filter(a=>/[一-鿿]/.test(a));
  if(!alts.length) return null;
  try{
    return new RegExp(alts.map(a=>a.split('…').filter(Boolean).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('.*')).join('|'));
  }catch(e){ return null; }
}
function grammarFor(text, upto){
  const hits = [];
  (window.LESSONS||[]).forEach((L,idx)=>{
    if(upto !== undefined && idx > upto) return;
    (L.grammar||[]).forEach(g=>{
      if(!g._re) g._re = grammarRegex(g.p) || /$^/;
      if(g._re.test(text)) hits.push({g, L});
    });
  });
  // ưu tiên mẫu dài, bỏ trùng lặp
  const seen = new Set();
  return hits.filter(h=>{ const k=h.g.p; if(seen.has(k)) return false; seen.add(k); return true; })
             .sort((a,b)=>b.g.p.length-a.g.p.length).slice(0,4);
}

function lookup(w){
  const e = DICT[w];
  if(e) return {w, py:e.py, vi:e.vi, en:e.en, src:e.src};
  if(w.length === 1 && isHan(w)) return {w, py:'', vi:'', en:'', src:''};
  return null;
}

/** Phân tích các ký tự đã chọn -> [{sentence, words, grammar}] */
function analyzeSelection(selEls, upto){
  const groups = new Map();
  selEls.forEach(el=>{
    const zh = el.closest('.zh'); if(!zh) return;
    const sid = +zh.dataset.s;
    if(!groups.has(sid)) groups.set(sid, new Set());
    groups.get(sid).add(+el.dataset.i);
  });
  const res = [];
  groups.forEach((idxs, sid)=>{
    const S = SENT[sid]; if(!S) return;
    const segs = segment(S.t);
    const words = [];
    segs.forEach(sg=>{
      if(!sg.han) return;
      for(let k=0;k<sg.w.length;k++){ if(idxs.has(sg.s+k)){ words.push(sg.w); break; } }
    });
    const selText = [...idxs].sort((a,b)=>a-b).map(i=>S.t[i]).join('');
    const whole = idxs.size >= S.t.replace(/[\s，。！？、：；「」…,.!?]/g,'').length * 0.6;
    res.push({sentence:S.t, vi:S.vi, kind:S.kind, selText, words:[...new Set(words)], grammar: grammarFor(whole ? S.t : selText.length>1 ? S.t : '', upto), whole});
  });
  return res;
}

// ---------- Sổ tay ----------
const NB_KEY = 'bdg_notebook_v1';
const Notebook = {
  data: null,
  load(){ this.data = Store.get(NB_KEY, null) || {words:{}, stickers:[], endings:[], mistakes:{}, wordErr:{}, settings:{music:0.5, sfx:0.7, viRules:true, pixelText:false}}; return this.data; },
  save(){ Store.set(NB_KEY, this.data); },
  has(w){ return !!this.data.words[w]; },
  add(w, extra){
    const e = lookup(w) || {};
    if(this.data.words[w]) return false;
    this.data.words[w] = {py:e.py||'', vi:e.vi||'', en:e.en||'', src:e.src||'', t:Date.now(), note:(extra&&extra.note)||''};
    this.save(); return true;
  },
  remove(w){ delete this.data.words[w]; this.save(); },
  count(){ return Object.keys(this.data.words).length; },
  mistake(cat, n){ this.data.mistakes[cat] = (this.data.mistakes[cat]||0) + (n||1); this.save(); },
  wordErr(w){ if(!w) return; this.data.wordErr[w] = (this.data.wordErr[w]||0)+1; this.save(); }
};

window.ZH = {DICT, LESSON_OF, buildDict, segment, Z, SENT, lookup, analyzeSelection, grammarFor, setSeenHook, setPinyin, isHan, esc, Notebook, parseLines};
})();
