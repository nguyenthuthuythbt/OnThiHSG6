# Thư viện chung dựng Unit cho app (dùng từ Unit 5 trở đi).
import json,re
OUT="public/web/hsg6"
HEAD='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s</title><link rel="stylesheet" href="kids.css"></head><body><div id="app"></div><script src="bridge.js"></script><script src="kids.js"></script><script>KIDS(%s)</script></body></html>'
def sb(t):
    t=re.sub(r'<[^>]+>','',t).replace("'",''); return f'<span class="sb" data-say="{t}">🔊</span>'
def I(n,ans,h): return {"n":n,"in":ans if isinstance(ans,list) else [ans],"hint":h}
def B(ans,h=None): return {"in":ans if isinstance(ans,list) else [ans],"hint":h}
def exl(label,instr,tid,items,a,b,vi=None,**kw):
    d={"t":"ex","label":label,"instr":instr,"taskId":tid,"items":items[a:b],"start":a+1}
    if vi:d["vi"]=vi
    d.update(kw);return d
def exp(label,instr,tid,paras,vi=None,**kw):
    d={"t":"ex","label":label,"instr":instr,"taskId":tid,"paras":paras}
    if vi:d["vi"]=vi
    d.update(kw);return d
def chunks(label,instr,tid,items,size,vi=""):
    n=(len(items)+size-1)//size; out=[]
    k=(len(items)+n-1)//n
    for i in range(n):
        out.append(exl(label,instr,f"{tid}{chr(97+i)}",items,i*k,min(len(items),(i+1)*k),vi=(vi+" " if vi else "")+f"({i+1}/{n})"))
    return out
def FX(text,alts): return [[{"fix":{"text":text,"alts":[{"w":[x.lower() for x in w],"a":a} for w,a in alts]}}]]
def MENU(stem,opts,a): return [[stem],[{"menu":opts,"a":a}]]
def S(pre,o,a,post=""): return [[pre,{"sel":o,"a":a},post]]
def RAD(t,opts,a): return [[t],[{"rad":opts,"a":a}]]
def BL(pre,ans,hint=None,post=""): return [[pre,B(ans,hint),post]]
H=lambda s:f"<b class='hl'>{s}</b>"
def tbl(rows,h1="Form",h2="Example"):
    return f"<table><tr><th>{h1}<br><span class='vi'>công thức</span></th><th>{h2}<br><span class='vi'>ví dụ</span></th></tr>"+"".join(f"<tr><td><b>{a}</b> <span class='f'>{f}</span></td><td>{e} {sb(e)}</td></tr>" for a,f,e in rows)+"</table>"
def use(rows):  # (cách dùng VI, ví dụ EN)
    return "<table><tr><th>Usage<br><span class='vi'>cách dùng</span></th><th>Example<br><span class='vi'>ví dụ</span></th></tr>"+"".join(f"<tr><td><b>{a}</b></td><td>{e} {sb(e)}</td></tr>" for a,e in rows)+"</table>"
def teach(title,vi,say,html,tip=None):
    d={"t":"teach","title":title,"vi":vi,"say":say,"html":html}
    if tip:d["tip"]=tip
    return d
def build(sents): return {"t":"build","title":"🧩 Game: Build the sentence","say":"Put the words in order! · Xếp các từ cho đúng nhé!","sents":sents}
def quick(qs): return {"t":"quick","title":"Try it! · Thử nào!","qs":[{"q":q,"o":o,"a":a,"why":w} for q,o,a,w in qs]}
def sort(title,buckets,items,hint="Chạm vào câu, rồi chọn đúng nhóm"):
    return {"t":"sort","title":"🎮 Game: "+title,"hint":hint,"say":"Sort the sentences! · Phân loại các câu nhé!","buckets":[{"k":k,"t":t,"s":s} for k,t,s in buckets],
      "items":[{"w":w,"k":k,"why":"→ "+dict((b[0],b[1]) for b in buckets)[k]} for w,k in items]}
def match(title,pairs,hint="Nối hai cột · Match the pairs"): return {"t":"match","title":"🎮 "+title,"hint":hint,"say":"Let's match! · Cùng nối nhé!","pairs":[list(p) for p in pairs]}
def clean(o):
    if isinstance(o,dict): return {k:clean(v) for k,v in o.items() if v is not None}
    if isinstance(o,list): return [clean(x) for x in o]
    return o
def finish(n,unit_title,stages,T,pass_=16,prefix=None,label=None,word="Stage"):
    prefix=prefix or f"u{n}"; label=label or f"Unit {n}"; nq=len(T or [])
    """stages: list of (name, steps, endNote). T: list of (stageNo, question, options, answerIdx, why)"""
    st=[]
    for i,(name,steps,note) in enumerate(stages,1): st.append(dict(no=i,file=f"{prefix}s{i}.html",title=name,steps=steps,endNote=note))
    if T is None:
        T=[]
    steps=[{"t":"test","no":i+1,"of":len(T),"taskId":f"{prefix.upper()}TEST","pass":pass_,"say":"Unit Test! Take a deep breath · Bài kiểm tra! Hít thở sâu nào!" if i==0 else "You can do it! · Em làm được!","q":{"cat":"Stage "+str(c),"q":q,"o":o,"a":a,"why":w}} for i,(c,q,o,a,w) in enumerate(T)]
    if T: st.append(dict(no=len(st)+1,file=f"{prefix}test.html",title=f"{label} Test",steps=steps,**{"pass":pass_},endTitle=f"{label} Test complete!",endNote=f"Đạt từ {pass_}/{nq} câu trở lên là đạt. Chặng nào sai nhiều thì quay lại ôn nhé!"))
    meta=[];last=len(st)
    for s in st:
        isT=bool(T) and s["no"]==last
        spec={"accent":s["no"]-1,"badge":("Test" if isT else f"{word} {s['no']}"),"title":s["title"],"steps":s["steps"],"endNote":s.get("endNote"),"endTitle":s.get("endTitle")}
        if "pass" in s: spec["pass"]=s["pass"]
        open(f"{OUT}/{s['file']}","w").write(HEAD%(s["title"],json.dumps(clean(spec),ensure_ascii=False)))
        nm="Unit Test" if isT else f"{word} {s['no']}"
        meta.append([s["file"],f"{label} – {nm} · {s['title']}",nm,"grammar"])
    json.dump({"unit":unit_title,"lessons":meta},open(f"content/stages-u{n}.json","w"),ensure_ascii=False,indent=1)
    print(f"{label}:",len(st),"pages;",sum(len(s['steps']) for s in st),"steps")

# ---- Câu phát âm / trọng âm (Đề thi): phần GẠCH CHÂN hiện đỏ đậm gạch chân, mỗi lựa chọn một nút A B C D ----
PH_MARK={
 ("fetches","reduces","goes","loses"):["fetch**es**","reduc**es**","go**es**","los**es**"],
 ("chaos","toothache","watch","archaeology"):["**ch**aos","tooth**ach**e","wat**ch**","ar**ch**aeology"],
 ("station","intersection","suggestion","invitation"):["sta**ti**on","interse**cti**on","sugges**ti**on","invita**ti**on"],
 ("aged","sacred","laughed","dogged"):["ag**ed**","sacr**ed**","laugh**ed**","dogg**ed**"],
 ("tips","lifts","speaks","trains"):["tip**s**","lift**s**","speak**s**","train**s**"],
 ("basketball","blonde","climb","behind"):["**b**asketball","**b**londe","clim**b**","**b**ehind"],
 ("study","lunch","subject","push"):["st**u**dy","l**u**nch","s**u**bject","p**u**sh"],
 ("bought","sought","drought","fought"):["b**ough**t","s**ough**t","dr**ough**t","f**ough**t"],
}
def phq(n,stem,opts,a):
    """Trả về bố cục 3 dòng cho câu phát âm/trọng âm, hoặc None nếu không phải loại này."""
    if "main stress" in stem:
        q="Which word has a different stress? · Từ nào có trọng âm khác?"; words=list(opts)
    elif "pronounced differently" in stem and tuple(opts) in PH_MARK:
        q="Which underlined part is said differently? · Phần gạch chân nào đọc khác?"; words=PH_MARK[tuple(opts)]
    else: return None
    return [[f"Question {n}. {q}"],[{"rad":[f"{'ABCD'[i]}. {w}" for i,w in enumerate(words)],"a":a,"big":True}]]
