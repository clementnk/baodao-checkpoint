"""Tạo js/data/dict-fallback.js từ CC-CEDICT cho mọi từ/chữ Hán xuất hiện trong game.
Dùng: python tools/build_dict.py <đường_dẫn_cedict_ts.u8>"""
import re, sys, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ced = {}
TONES = {'a':'āáǎàa','e':'ēéěèe','i':'īíǐìi','o':'ōóǒòo','u':'ūúǔùu','ü':'ǖǘǚǜü'}
def mark(syl):
    m = re.match(r'([a-zü:]+)([1-5])$', syl, re.I)
    if not m: return syl
    s, t = m.group(1).replace('u:','ü').replace('v','ü'), int(m.group(2))
    low = s.lower()
    for v in ['a','e']:
        if v in low:
            i = low.index(v); return s[:i] + TONES[v][t-1] + s[i+1:]
    if 'ou' in low:
        i = low.index('o'); return s[:i] + TONES['o'][t-1] + s[i+1:]
    for i in range(len(low)-1, -1, -1):
        if low[i] in TONES:
            return s[:i] + TONES[low[i]][t-1] + s[i+1:]
    return s
def py(p):
    return ''.join(mark(x) if re.match(r'[A-Za-zü:]+[1-5]$', x) else x for x in p.split()).replace('·','')
for line in open(sys.argv[1], encoding='utf-8'):
    if line.startswith('#'): continue
    m = re.match(r'(\S+) (\S+) \[([^\]]+)\] /(.*)/', line)
    if not m: continue
    t, s, p, e = m.groups()
    glosses = [g for g in e.split('/') if not g.startswith(('variant of','old variant','CL:','surname ','see ')) ]
    tw = re.search(r'Taiwan pr\. \[([^\]]+)\]', e)
    if tw: p = tw.group(1)
    glosses = [re.sub(r'\s*\(Tw\)|Taiwan pr\. \[[^\]]+\]', '', g).strip() for g in glosses]
    glosses = [g for g in glosses if g]
    if not glosses: continue
    if t not in ced or (p[0].islower() and ced[t][0][0].isupper()):
        ced[t] = (py(p), '; '.join(glosses[:3])[:90])
# tập hợp từ trong dữ liệu
text = ''
for f in ['js/data/lessons-b1.js','js/data/lessons-b2.js','js/data/content.js','js/game.js']:
    text += open(os.path.join(ROOT,f), encoding='utf-8').read()
runs = re.findall(r'[㐀-鿿]+', text)
known = set(re.findall(r'^([^|\n]+)\|', text, re.M))
out = {}
MAXL = 6
for r in runs:
    i = 0
    while i < len(r):
        hit = None
        for L in range(min(MAXL, len(r)-i), 1, -1):
            w = r[i:i+L]
            if w in known or w in ced: hit = w; break
        if not hit: hit = r[i]
        if hit not in known and hit in ced: out[hit] = ced[hit]
        i += len(hit)
    for ch in r:
        if ch in ced and ch not in known: out[ch] = ced[ch]
js = 'window.FALLBACK=' + json.dumps({k:list(v) for k,v in sorted(out.items())}, ensure_ascii=False, separators=(',',':')) + ';\n'
open(os.path.join(ROOT,'js/data/dict-fallback.js'),'w',encoding='utf-8').write('/* Tự động tạo từ CC-CEDICT (CC BY-SA 4.0, mdbg.net) — nghĩa tiếng Anh dự phòng */\n' + js)
print(len(out), 'entries')
