import json,re,unicodedata,difflib,sys
sp=sys.argv[1]
def norm(s):
    s=unicodedata.normalize("NFD",s.lower()); s="".join(c for c in s if unicodedata.category(c)!="Mn")
    return re.sub(r"[^a-z0-9]","",s)
lines=[l.strip() for l in open(sp+"/script.txt",encoding="utf8") if l.strip()]
toks=[]; 
for si,l in enumerate(lines):
    for t in l.replace("\ufeff","").split():
        if re.search(r"[A-Za-zÀ-ÿ0-9]",t): toks.append((t,si+1))
wh=json.load(open(sp+"/words_full.json",encoding="utf8"))
# whisper tokens: split compound "sous titres" stays 2; "j'ai l'écrit" etc.
A=[norm(t[0]) for t in toks]; B=[norm(w["w"]) for w in wh]
sm=difflib.SequenceMatcher(None,A,B,autojunk=False)
res=[None]*len(toks)
for tag,i1,i2,j1,j2 in sm.get_opcodes():
    if tag=="equal":
        for k in range(i2-i1): res[i1+k]=(wh[j1+k]["s"],wh[j1+k]["e"])
    elif j2>j1 and i2>i1:
        s=wh[j1]["s"]; e=wh[j2-1]["e"]; L=[max(1,len(A[i])) for i in range(i1,i2)]; tot=sum(L); c=s
        for k,i in enumerate(range(i1,i2)):
            d=(e-s)*L[k]/tot; res[i]=(round(c,2),round(c+d,2)); c+=d
# fill gaps
for i in range(len(res)):
    if res[i] is None:
        prev=res[i-1][1] if i>0 and res[i-1] else 0
        nxt=next((res[k][0] for k in range(i+1,len(res)) if res[k]),prev+0.3)
        res[i]=(round(prev,2),round(min(nxt,prev+0.3),2))
out=[{"w":t[0],"sc":t[1],"s":r[0],"e":r[1]} for t,r in zip(toks,res)]
json.dump(out,open(sp+"/words.json","w",encoding="utf8"),ensure_ascii=False,indent=0)
print(len(toks),len(wh))
for sc in range(1,9):
    ws=[o for o in out if o["sc"]==sc]; print(sc, ws[0]["s"], ws[-1]["e"], ws[0]["w"], "...", ws[-1]["w"])
bad=[o for o in out if o["e"]<=o["s"]]; print("zero-length:",len(bad),[b["w"] for b in bad])


