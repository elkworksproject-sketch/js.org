import json, re, difflib, unicodedata, sys
text = open('script/ep2.txt').read().strip()
ww = json.load(open('script/whisper_words.json'))
def norm(w):
    w = unicodedata.normalize('NFD', w.lower())
    return re.sub(r'[^a-z0-9ñ]', '', ''.join(c for c in w if unicodedata.category(c) != 'Mn'))
# sentences -> lines
sents = re.findall(r'[^.?!:»]+(?:[.?!:]+»?|»)?', text)
sents = [s.strip() for s in sents if s.strip() and norm(s)]
lines = []
for s in sents:
    toks = s.split()
    lines.append(toks)
flat = [(li, t) for li, toks in enumerate(lines) for t in toks]
a = [norm(t) for _, t in flat]; b = [norm(w['w']) for w in ww]
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
times = [None]*len(a)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal' or (tag == 'replace' and i2-i1 == j2-j1):
        for k in range(i2-i1): times[i1+k] = (ww[j1+k]['s'], ww[j1+k]['e'])
    elif tag == 'replace':
        s0, e0 = ww[j1]['s'], ww[j2-1]['e']; n = i2-i1
        for k in range(n): times[i1+k] = (s0+(e0-s0)*k/n, s0+(e0-s0)*(k+1)/n)
# fill gaps
for i in range(len(times)):
    if times[i] is None:
        p = times[i-1][1] if i else 0
        nx = next((t[0] for t in times[i+1:] if t), p+0.3)
        times[i] = (p, max(p+0.05, nx))
out = []
for li, toks in enumerate(lines):
    idx = [i for i, (l, _) in enumerate(flat) if l == li]
    out.append({"text": ' '.join(toks), "start": round(times[idx[0]][0], 3), "end": round(times[idx[-1]][1], 3),
                "words": [{"w": flat[i][1], "s": round(times[i][0], 3), "e": round(times[i][1], 3)} for i in idx]})
json.dump(out, open('src/bro2_lines.json', 'w'), ensure_ascii=False, indent=1)
missing = sum(1 for tag,i1,i2,j1,j2 in sm.get_opcodes() if tag!='equal')
for i, l in enumerate(out): print(i, l['start'], l['end'], l['text'])
