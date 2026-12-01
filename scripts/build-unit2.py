# Unit 2 – Past Simple and Past Continuous: 8 chặng + Unit Test (bài tập nguyên văn sách trang 13–24).
import json
OUT="public/web/hsg6"
HEAD='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s</title><link rel="stylesheet" href="kids.css"></head><body><div id="app"></div><script src="bridge.js"></script><script src="kids.js"></script><script>KIDS(%s)</script></body></html>'
def sb(t): return f'<span class="sb" data-say="{t}">🔊</span>'
def I(n,ans,h): return {"n":n,"in":ans if isinstance(ans,list) else [ans],"hint":h}
def B(ans,h): return {"in":ans if isinstance(ans,list) else [ans],"hint":h}
def exl(label,instr,tid,items,a,b,vi=None,**kw):
    d={"t":"ex","label":label,"instr":instr,"taskId":tid,"items":items[a:b],"start":a+1}
    if vi:d["vi"]=vi
    d.update(kw);return d
def exp(label,instr,tid,paras,vi=None,**kw):
    d={"t":"ex","label":label,"instr":instr,"taskId":tid,"paras":paras}
    if vi:d["vi"]=vi
    d.update(kw);return d
stages=[]
def stage(no,file,name,steps,**kw): stages.append(dict(no=no,file=file,title=name,steps=steps,**kw))

# ===== dữ liệu bài tập (nguyên văn sách) =====
# Ex1 (trang 16): viết dạng gốc + R/I/B
W1=[("cheered","cheer","R"),("were","be","B"),("attempted","attempt","R"),("thought","think","I"),("died","die","R"),("waved","wave","R"),("froze","freeze","I"),("lifted","lift","R"),("heard","hear","I"),("learned","learn","R"),("took","take","I"),("left","leave","I"),("climbed","climb","R"),("brought","bring","I"),("played","play","R"),("went","go","I"),("did","do","I"),("watched","watch","R"),("had","have","I"),("made","make","I"),("helped","help","R"),("saw","see","I"),("studied","study","R"),("came","come","I"),("cleaned","clean","R"),("ate","eat","I"),("ran","run","I"),("slept","sleep","I")]
RIB={"R":0,"I":1,"B":2}
E1=[[[B([b],None)," "+w+"  ",{"rad":["R","I","B"],"a":RIB[t]}]] for w,b,t in W1]
# Ex2 (trang 16): âm -ed
G=[["played","watched","helped","pushed"],["wretched","divided","suggested","watched"],["finished","missed","lived","hoped"],["tried","opened","added","lived"],["produced","hatred","checked","fixed"],
["threatened","answered","promised","traveled"],["invented","completed","surrounded","risked"],["liked","involved","believed","happened"],["collected","moved","lasted","shouted"],["sacred","disappointed","looked","needed"],
["helped","wicked","passed","hoped"],["worked","stayed","installed","improved"],["intended","decided","dedicated","endangered"],["looked","laughed","solved","finished"],["delayed","enjoyed","finished","explored"]]
ANS=[0,3,2,2,1,2,3,0,1,2,1,0,3,2,2]
tset=set("watched helped pushed finished missed hoped produced checked fixed promised risked liked passed looked worked laughed".split())
idset=set("wretched divided suggested added hatred invented completed surrounded collected lasted shouted sacred disappointed needed wicked intended decided dedicated".split())
snd=lambda w:"/ɪd/" if w in idset else "/t/" if w in tset else "/d/"
E2=[]
for i,row in enumerate(G):
    a=ANS[i]; oth={snd(w) for j,w in enumerate(row) if j!=a}
    assert len(oth)==1 and snd(row[a]) not in oth,(i+1,row,[snd(w) for w in row])
    E2.append([[{"pick":[{"w":w,"u":"ed"} for w in row],"a":a,"why":f"{row[a]} = {snd(row[a])}; the others = {oth.copy().pop()}"}]])
# Ex4 (trang 17-18): chia động từ quá khứ đơn
E4=[
 [["In the past, when TV and smartphones ",B(["weren't","were not"],"not be")," as popular as they are now, people usually ",B("gathered","gather")," together, ",B("went","go")," for a walk, and ",B("chatted","chat")," with each other after dinner instead of using their phones."]],
 [["I remember that my mom ",B("taught","teach")," me how to solve math problems when I was in Grade 5."]],
 [["In the past, when people wanted to travel to a new city, they ",B("used","use")," paper maps because GPS did not exist."]],
 [["On August 5, 1914, people ",B("put","put")," the first traffic light on the street to help drivers in Cleveland, Ohio."]],
 [["Because Steve Jobs and Steve Wozniak ",B(["didn't have","did not have"],"not have")," enough money to start their company, they ",B("sold","sell")," some of their things to get money."]],
 [["While Al Capone ",B("was","be")," in prison in the 1930s, he ",B("started","start")," to become very ill. He ",B("died","die")," from a heart problem in Miami in 1947."]],
 [["When Neil Armstrong ",B("stepped","step")," on the Moon in 1969, people around the world ",B("watched","watch")," the event on TV."]],
 [["When COVID-19 ",B("spread","spread")," in 2020, many schools ",B("closed","close"),"."]],
 [["In 2012, the American men's soccer team ",B(["didn't play","did not play"],"not play")," in the Olympic Games."]],
 [["In 1928, Walt Disney ",B("created","create")," Mickey Mouse. The first cartoon with Mickey ",B("appeared","appear")," in the same year and ",B("became","become")," very popular. Many children and adults ",B("loved","love")," the new character."]]]
# Ex5 (trang 18): đoạn văn nhà thám hiểm
P5=[["In the nineteenth century, many explorers ",I(1,"tried","try")," to reach the North Pole, but many of them ",I(2,"died","die"),". Salomon Andrée ",I(3,"was","be")," a Swedish engineer. He ",I(4,"wanted","want")," to be the first person to reach the North Pole. He ",I(5,"knew","know")," that traveling there was very dangerous. Then he ",I(6,"had","have")," an idea. He ",I(7,"thought","think")," he could travel by balloon."],
["On a windy day in July 1897, Andrée and two other men ",I(8,"climbed","climb")," into a hot-air balloon. They ",I(9,"took","take")," enough food for several months."],
["As soon as they ",I(10,"lifted","lift")," off, strong winds ",I(11,"hit","hit")," the balloon. Ice ",I(12,"covered","cover")," on it and made it too heavy. The men ",I(13,["traveled","travelled"],"travel")," by balloon for 65 hours. ",I(14,"Were","be")," they successful? ",B("Did",None)," they ",I(15,"arrive","arrive")," safely? Unfortunately, no. They ",I(16,"landed","land")," almost 300 miles away from the North Pole. After that, no one ",I(17,"heard","hear")," from them again."],
["Thirty-three years later, some hunters ",I(18,"found","find")," their frozen bodies, their cameras, and their diaries."],
["Failure is part of all exploration. Robert Ballard, a famous ocean explorer, says that success and failure go together. Failure helps us do things differently the next time. Mountain climber Peter Athans said, “I ",I(19,["learned","learnt"],"learn")," how not to climb the first four times I ",I(20,"tried","try")," to summit Everest.”"],
["In 1914, a famous explorer named Ernest Shackleton ",I(21,"led","lead")," a trip to Antarctica. His ship ",I(22,"became","become")," stuck in the ice. However, he ",I(23,"brought","bring")," all 27 men on his team home safely. The trip ",I(24,"was","be")," not successful, but saving his men ",I(25,"was","be")," a great success."],
["Making mistakes helps us do better next time. Mistakes can teach us important lessons. Without mistakes, we cannot truly understand success."]]
for pa in P5:
    for x in pa:
        if isinstance(x,dict) and x.get("hint") is None: x.pop("hint",None)
# Ex6 (trang 19): tìm lỗi, gạch chân và sửa
def FX(text,alts): return [[{"fix":{"text":text,"alts":[{"w":w,"a":a} for w,a in alts]}}]]
E6=[FX("Last year, my family go to Da Nang for our summer holiday and stayed there for five days.",[(["go"],["went"])]),
FX("Yesterday, the teacher gives us a short test at the end of the lesson.",[(["gives"],["gave"])]),
FX("In the past, people use letters to talk to friends who lived far away.",[(["use"],["used"])]),
FX("During the big storm last night, the strong wind destroy many trees in our town.",[(["destroy"],["destroyed"])]),
FX("My brother didn't forgot his homework at home this morning.",[(["forgot"],["forget"])]),
FX("The little girl looked outside and sees a beautiful rainbow in the sky.",[(["sees"],["saw"])]),
FX("Last weekend, we are visiting our grandparents in the countryside.",[(["are","visiting"],["visited"])]),
FX("One study in 2015 show that students felt happier after playing sports regularly for one month.",[(["show"],["showed"])])]
# Ex1 quá khứ tiếp diễn (trang 23-24)
U=['Two or more actions happening at the same time in the past (nhiều hành động xảy ra cùng lúc)', 'An action in progress interrupted by another (hành động đang diễn ra thì bị xen vào)', 'The scene or background information in a story (khung cảnh, hoàn cảnh trong truyện)', 'An action that was happening at a specific moment in the past (hành động đang diễn ra tại một thời điểm cụ thể)']
def use(k): return {"menu":U,"a":k,"lab":"Use (cách dùng):"}
C1=[
 [["Rosalie ",B("was cooking","cook")," dinner when she ",B("cut","cut")," her finger."],[use(1)]],
 [["I ",B("was watching","watch")," my favourite TV show in the living room when the power suddenly ",B("went out","go out"),"."],[use(1)]],
 [["I ",B("was cycling","cycle")," home yesterday when a man ",B("stepped","step")," out into the road in front of me. I ",B("was going","go")," quite fast, but luckily I ",B("managed","manage")," to stop in time and ",B(["didn't hit","did not hit"],"not / hit")," him."],[use(1)]],
 [["I ",B("was walking","walk")," along the street when suddenly I ",B("heard","hear")," footsteps behind me. Somebody ",B("was following","follow")," me. I was scared and I ",B("started","start")," to run."],[use(1)]],
 [["It was a chilly evening. A strong wind ",B("was blowing","blow"),", and dark clouds ",B("were covering","cover")," the sky when David suddenly asked Rosie to marry him."],[use(2)]],
 [["While my mum ",B("was cooking","cook")," dinner in the kitchen, my dad ",B("was fixing","fix")," the TV, and I ",B("was setting","set")," the table for the whole family."],[use(0)]],
 [["Tom: What ",B("were you doing","you / do")," at 9:00 nine o'clock yesterday?"],["Anna: I ",B("was helping","help")," my mom pack up her stall."],[use(3)]],
 [["A: What ",B("were the children doing","the children / do")," when you ",B("returned","return")," home last night?"],["B: Kate ",B("was playing","play")," the piano and Andrew ",B("was doing","do")," his homework."],[use(0)]],
 [["Ben ",B("was sleeping","sleep")," during the lesson this morning because his neighbor played loud music all night."],[use(3)]]]
# Ex3 (trang 25): Emily
E3=[FX("At 8:05 p.m, when Emily was looking in her wardrobe, she was realizing her sweater was missing.",[(["was","realizing"],["realized"])]),
FX("While Mom cooked dinner in the kitchen, she heard Emily shouting from her bedroom.",[(["cooked"],["was cooking"])]),
FX("At 8:10 p.m, Dad was watching TV in the living room when Emily was knocking on the door and asked about her sweater.",[(["was","knocking"],["knocked"])]),
FX("While Tom was playing video games at 8:15 p.m, Emily knocked on his door and was asking for help.",[(["was","asking"],["asked"])]),
FX("At 8:25 p.m, Emily was cry because she thought someone took her sweater.",[(["cry"],["crying"])]),
FX("Family members were deciding to help Emily find her sweater.",[(["were","deciding"],["decided"])]),
FX("While Emily and Mom were searching under the bed, Dad and Tom checked the sofa in the living room.",[(["checked"],["were checking"])]),
FX("While everyone was trying to help Emily, Dad suddenly was finding the sweater behind the curtain.",[(["was","finding"],["found"])]),
FX("Tom was laughing and said, “It was behind the curtain all the time!”",[(["was","laughing"],["laughed"]),(["said"],["was saying"])]),
FX("When Emily was finding her sweater, she felt very happy.",[(["was","finding"],["found"])])]
# Ex7 (trang 19): xếp cụm từ thành câu (chấp nhận vài cách đúng)
def PH(chips,oks): return {"chips":chips,"ok":oks}
S7=[PH(["vegetables","last spring","Green School","for an orphanage","grew"],["Green School grew vegetables for an orphanage last spring.","Last spring, Green School grew vegetables for an orphanage.","Green School grew vegetables last spring for an orphanage."]),
PH(["Children","plastic bottles","collected","a month ago","for recycling"],["Children collected plastic bottles for recycling a month ago.","A month ago, children collected plastic bottles for recycling.","Children collected plastic bottles a month ago for recycling."]),
PH(["We","English","taught","in a primary school","to children","last summer"],["We taught English to children in a primary school last summer.","Last summer, we taught English to children in a primary school.","We taught English in a primary school to children last summer.","We taught English to children last summer in a primary school."]),
PH(["Our school club","gloves","made","for old people","last winter","in nursing homes"],["Our school club made gloves for old people in nursing homes last winter.","Last winter, our school club made gloves for old people in nursing homes.","Our school club made gloves for old people last winter in nursing homes."]),
PH(["reused bottles","We","to help","last month","the environment"],["We reused bottles to help the environment last month.","Last month, we reused bottles to help the environment.","We reused bottles last month to help the environment."])]

# ================= CÁC CHẶNG =================
stage(1,"u2s1.html","Past Simple: Uses & Time",[
 {"t":"teach","title":"Past Simple · Quá khứ đơn","vi":"Dùng khi nào? Bấm từng thẻ để xem ví dụ và nghe đọc.","say":"Welcome to the Past Simple! · Chào mừng đến với Quá khứ đơn!",
  "cards":[
   {"em":"🕰️","t":"A stated time in the past","vi":"hành động xảy ra và kết thúc ở quá khứ","ex":"My grandmother **lived** in a high mountainous area **when she was a child**, and now she lives in Hanoi."},
   {"em":"🔁","t":"Past habits or states","vi":"thói quen / trạng thái trong quá khứ","ex":"My grandmother **went** to the market on foot to sell vegetables and fruit **every day** because she **didn't have** bike **at that time**."},
   {"em":"➡️","t":"Actions one after another","vi":"các hành động nối tiếp nhau","ex":"**After that**, my grandmother **came** home, **took** care of her garden, and **did** the housework."}],
  "tip":"💡 <b>Nhớ nhanh:</b> việc đã <b>xong</b> trong quá khứ → <span class='ps'>Past Simple</span>."},
 {"t":"teach","title":"Time words · Từ chỉ thời gian","vi":"Những từ này báo hiệu quá khứ đơn. Bấm 🔊 để nghe.","say":"Look at the time words! · Nhìn các từ chỉ thời gian nhé!",
  "html":f"<table><tr><th>Time words<br><span class='vi'>từ chỉ thời gian</span></th><th>Example<br><span class='vi'>ví dụ</span></th></tr><tr><td><b class='hl'>yesterday · last night · last week</b></td><td><b class='hl'>Yesterday</b>, my grandmother <b class='hl'>worked</b> in the fields until sunset. {sb('Yesterday, my grandmother worked in the fields until sunset.')}</td></tr><tr><td><b class='hl'>… ago</b></td><td>She <b class='hl'>started</b> selling vegetables at the market <b class='hl'>a long time ago</b>. {sb('She started selling vegetables at the market a long time ago.')}</td></tr><tr><td><b class='hl'>in + year / decade</b></td><td>My grandmother <b class='hl'>was</b> born <b class='hl'>in 1948</b>. {sb('My grandmother was born in 1948.')}</td></tr><tr><td><b class='hl'>When I was young…</b></td><td><b class='hl'>When she was young</b>, my grandmother <b class='hl'>walked</b> to the market every morning. {sb('When she was young, my grandmother walked to the market every morning.')}</td></tr></table>"},
 {"t":"quick","title":"Try it! · Thử nào!","qs":[
  {"q":"My grandmother ___ born in 1948. 👵","o":["is","was"],"a":1,"why":"in 1948 → quá khứ → was."},
  {"q":"She started selling vegetables a long time ___. 🥬","o":["ago","before"],"a":0,"why":"“… ago” = cách đây …"},
  {"q":"Which time word goes with the Past Simple?","o":["yesterday","right now","every day"],"a":0,"why":"yesterday = hôm qua."}]},
 {"t":"match","title":"🎮 Game: Which use?","hint":"Ghép câu với cách dùng (Exercise 3 trong sách) · Match the sentence with its usage","say":"Match the sentences! · Ghép các câu nhé!",
  "pairs":[["1. **In the past**, people **used** oil lamps to light their houses when electric light was a luxury and was not available in poor villages. 🪔","b. a past habit (thói quen trong quá khứ)"],["2. My parents **built** this house **in 2010** when they had nothing but courage. 🏠","a. a stated time in the past (thời điểm cụ thể trong quá khứ)"],["3. **In the past**, to make rice, people **harvested** rice in the fields, **dried** it in the sun, **milled** it by hand, and **cooked** it over a fire. 🌾","c. actions in sequence (các hành động nối tiếp nhau)"]]}
],endNote="Chặng 1 xong! Em biết 3 cách dùng và các từ chỉ thời gian của Past Simple.")

stage(2,"u2s2.html","Past Simple: Forms",[
 {"t":"teach","title":"Cách đặt câu · Forms","vi":"Hai loại: động từ thường (V-ed) và to be (was / were).","say":"Let's make sentences! · Cùng đặt câu nào!",
  "html":f"<table><tr><th></th><th>Động từ thường</th><th>To be</th></tr><tr><td><b>＋</b></td><td><span class='f'>S + V-ed / V(past)</span><br>When Jonathan <b class='hl'>was</b> young, he <b class='hl'>lived</b> in a small flat. {sb('When Jonathan was young, he lived in a small flat.')}</td><td><span class='f'>S + was / were</span><br>When Jonathan <b class='hl'>was</b> young… {sb('When Jonathan was young, he lived in a small flat.')}</td></tr><tr><td><b>－</b></td><td><span class='f'>S + <b>didn't</b> + V</span><br>I <b class='hl'>didn't complete</b> my homework. {sb('I did not complete my homework.')}</td><td><span class='f'>S + wasn't / weren't</span><br>He <b class='hl'>wasn't</b> there. {sb('He was not there.')}</td></tr><tr><td><b>？</b></td><td><span class='f'>Did + S + V?</span><br><b class='hl'>Did</b> you do gardening <b class='hl'>yesterday afternoon</b>? {sb('Did you do gardening yesterday afternoon?')}</td><td><span class='f'>Was / Were + S?</span><br><b class='hl'>Were</b> your children at school <b class='hl'>yesterday</b>? {sb('Were your children at school yesterday?')}</td></tr><tr><td><b>Wh?</b></td><td><span class='f'>Wh + did + S + V?</span><br>How <b class='hl'>did</b> you study without electric light? {sb('How did you study without electric light?')}</td><td><span class='f'>Wh + was / were + S?</span><br>How <b class='hl'>was</b> the test <b class='hl'>yesterday</b>? {sb('How was the test yesterday?')}</td></tr></table>",
  "tip":"💡 <b>Nhớ nhanh:</b> sau <b>did / didn't</b>, động từ luôn <b>nguyên mẫu</b>: I didn't <b>complete</b> ✔ &nbsp; I didn't <s>completed</s> ✘"},
 {"t":"build","title":"🧩 Game: Build the sentence","say":"Put the words in order! · Xếp các từ cho đúng nhé!","sents":["Did you do gardening yesterday afternoon?","How did you study without electric light?","Were your children at school yesterday?","How was the test yesterday?"]},
 {"t":"quick","title":"Try it! · Thử nào!","qs":[
  {"q":"I ___ finish my homework last night. 📝","o":["didn't","don't","wasn't"],"a":0,"why":"didn't + động từ nguyên mẫu."},
  {"q":"___ your children at school yesterday? 🏫","o":["Was","Were","Did"],"a":1,"why":"your children = số nhiều → Were."},
  {"q":"How ___ you study without electric light? 💡","o":["did","were"],"a":0,"why":"Wh + did + S + V."}]},
 exl("Exercise 4","Put the verbs in brackets into the correct form of the past simple.","U2E4a",E4,0,4,vi="Điền dạng quá khứ đơn · Fill in the past simple (1/3)"),
 exl("Exercise 4","Put the verbs in brackets into the correct form of the past simple.","U2E4b",E4,4,8,vi="(2/3)"),
 exl("Exercise 4","Put the verbs in brackets into the correct form of the past simple.","U2E4c",E4,8,10,vi="(3/3)")
],endNote="Chặng 2 xong! Em đặt được câu Past Simple rồi.")

stage(3,"u2s3.html","Regular & irregular verbs",[
 {"t":"teach","title":"Động từ có quy tắc và bất quy tắc","vi":"Mỗi động từ quá khứ thuộc 1 trong 3 nhóm. Bấm 🔊 để nghe.","say":"Three kinds of verbs! · Có ba loại động từ!",
  "html":f"<table><tr><th>Loại</th><th>Cách nhận biết</th><th>Ví dụ</th></tr><tr><td><b class='hl'>R</b> Regular<br><span class='vi'>có quy tắc</span></td><td>thêm <b>-ed</b></td><td>play → <b class='hl'>played</b> · watch → <b class='hl'>watched</b> {sb('played, watched')}</td></tr><tr><td><b class='hl'>I</b> Irregular<br><span class='vi'>bất quy tắc</span></td><td>đổi dạng, phải nhớ</td><td>go → <b class='hl'>went</b> · see → <b class='hl'>saw</b> · eat → <b class='hl'>ate</b> {sb('went, saw, ate')}</td></tr><tr><td><b class='hl'>B</b> the verb <b>be</b></td><td>was / were</td><td>I <b class='hl'>was</b> · they <b class='hl'>were</b> {sb('I was, they were')}</td></tr></table>",
  "tip":"💡 Để viết <b>dạng gốc</b> từ dạng quá khứ: bỏ -ed (cheer<b>ed</b> → cheer), hoặc nhớ dạng bất quy tắc (took → take)."},
 {"t":"sort","title":"🎮 Game: R, I or B?","hint":"Chạm vào dạng quá khứ, rồi chọn nhóm của nó","buckets":[{"k":"R","t":"R · Regular","s":"có quy tắc (-ed)"},{"k":"I","t":"I · Irregular","s":"bất quy tắc"},{"k":"B","t":"B · be","s":"was / were"}],
  "items":[{"w":w,"k":t,"why":f"{w} → {b}"} for w,b,t in W1 if w in ("cheered","attempted","waved","lifted","climbed","played","thought","froze","heard","took","went","saw","were")]},
 exl("Exercise 1","Write the base form of the verbs. Write R for a regular verb. Write I for an irregular verb. Write B for the verb be.","U2E1a",E1,0,7,vi="Viết dạng gốc, rồi chọn R / I / B · Write the base form, then R / I / B (1/4)"),
 exl("Exercise 1","Write the base form of the verbs. Write R for a regular verb. Write I for an irregular verb. Write B for the verb be.","U2E1b",E1,7,14,vi="(2/4)"),
 exl("Exercise 1","Write the base form of the verbs. Write R for a regular verb. Write I for an irregular verb. Write B for the verb be.","U2E1c",E1,14,21,vi="(3/4)"),
 exl("Exercise 1","Write the base form of the verbs. Write R for a regular verb. Write I for an irregular verb. Write B for the verb be.","U2E1d",E1,21,28,vi="(4/4)")
],endNote="Chặng 3 xong! Em phân biệt được R, I, B.")

stage(4,"u2s4.html","Say it: -ed endings",[
 {"t":"teach","title":"Đọc đuôi -ed · Pronunciation of -ed","vi":"Có 3 âm. Bấm 🔊 để nghe.","say":"Listen and repeat! · Nghe và đọc theo nhé!",
  "html":f"<table><tr><th>Âm</th><th>Khi nào?</th><th>Ví dụ</th></tr><tr><td><b class='hl'>/t/</b></td><td>âm cuối là <b>p, k, f, s, ʃ, tʃ</b> (âm vô thanh)</td><td>help<b class='hl'>ed</b> · look<b class='hl'>ed</b> · push<b class='hl'>ed</b> {sb('helped, looked, pushed')}</td></tr><tr><td><b class='hl'>/d/</b></td><td>âm cuối là <b>nguyên âm</b> hoặc phụ âm hữu thanh (trừ /d/ và /t/)</td><td>play<b class='hl'>ed</b> · liv<b class='hl'>ed</b> · open<b class='hl'>ed</b> {sb('played, lived, opened')}</td></tr><tr><td><b class='hl'>/ɪd/</b></td><td>âm cuối là <b>/t/ hoặc /d/</b></td><td>want<b class='hl'>ed</b> · need<b class='hl'>ed</b> · decid<b class='hl'>ed</b> {sb('wanted, needed, decided')}</td></tr></table>"},
 {"t":"sort","title":"🎮 Game: Sound sorter","hint":"Nghe từ, rồi chọn ô âm đúng","buckets":[{"k":"t","t":"/t/"},{"k":"d","t":"/d/"},{"k":"id","t":"/ɪd/"}],
  "items":[{"w":w[:-2]+"**ed**","k":k,"why":f"{w} → {s}"} for w,k,s in [("helped","t","/t/"),("looked","t","/t/"),("pushed","t","/t/"),("played","d","/d/"),("lived","d","/d/"),("opened","d","/d/"),("needed","id","/ɪd/"),("decided","id","/ɪd/"),("added","id","/ɪd/")]]},
 exl("Exercise 2","Choose the word whose –ed ending is pronounced differently from the other three in each group.","U2E2a",E2,0,8,vi="Chọn từ có đuôi gạch chân đọc KHÁC · Pick the odd one out (1/2)"),
 exl("Exercise 2","Choose the word whose –ed ending is pronounced differently from the other three in each group.","U2E2b",E2,8,15,vi="(2/2)")
],endNote="Chặng 4 xong! Tai em phân biệt được /t/ /d/ /ɪd/.")

stage(5,"u2s5.html","Story time: The explorers",[
 {"t":"teach","title":"Story time · Đọc truyện và điền động từ","vi":"Các nhà thám hiểm Bắc Cực. Chia động từ ở quá khứ đơn.","say":"Let's read a story! · Cùng đọc truyện nào!",
  "html":"<p style='font-size:60px;text-align:center;margin:4px'>🎈🧊🧭</p><div class='tip'>💡 Gợi ý: truyện kể chuyện đã xảy ra → hầu hết động từ ở <b>quá khứ đơn</b>. Câu hỏi: <b>Were</b> they successful? <b>Did</b> they arrive safely?</div>"},
 exp("Exercise 5","Put the verbs in brackets into the correct form of the past simple.","U2E5a",[P5[0]],vi="(1/4)",img="🎈",title=None),
 exp("Exercise 5","Put the verbs in brackets into the correct form of the past simple.","U2E5b",[P5[1],P5[2]],vi="(2/4)"),
 exp("Exercise 5","Put the verbs in brackets into the correct form of the past simple.","U2E5c",[P5[3],P5[4]],vi="(3/4)"),
 exp("Exercise 5","Put the verbs in brackets into the correct form of the past simple.","U2E5d",[P5[5],P5[6]],vi="(4/4)")
],endNote="Chặng 5 xong! Em đã đọc và điền cả câu chuyện nhà thám hiểm 🧭")

stage(6,"u2s6.html","Fix it & Build it",[
 {"t":"teach","title":"Fix it! · Tìm lỗi và sửa","vi":"Mỗi câu có 1 lỗi động từ. Chạm vào từ sai (sẽ gạch chân đỏ), rồi gõ từ đúng.","say":"Find the mistake! · Tìm lỗi sai nhé!",
  "html":"<div class='tip'>🔎 <b>Mẹo:</b> tìm từ chỉ thời gian quá khứ (last year, yesterday, in the past…) → động từ phải ở quá khứ. Sau <b>didn't</b> → động từ nguyên mẫu.</div><p>Ví dụ: Yesterday, she <span class='hl'>go</span> to school. → <b>went</b></p>"},
 exl("Exercise 6","There is one incorrect simple past verb form in each sentence or pair of sentences. Underline and correct the incorrect verb form.","U2E6a",E6,0,4,vi="Chạm từ sai, gõ từ đúng · Tap the wrong word, type the right one (1/2)"),
 exl("Exercise 6","There is one incorrect simple past verb form in each sentence or pair of sentences. Underline and correct the incorrect verb form.","U2E6b",E6,4,8,vi="(2/2)"),
 {"t":"build","title":"🧩 Exercise 7 · Rearrange to make sentences","say":"Put the parts in order! · Xếp các cụm từ cho đúng!","sents":S7}
],endNote="Chặng 6 xong! Em đã biết tìm lỗi và xếp câu.")

stage(7,"u2s7.html","Past Continuous",[
 {"t":"teach","title":"Past Continuous · Quá khứ tiếp diễn","vi":"Diễn tả hành động ĐANG diễn ra trong quá khứ.","say":"Now, a new tense! · Bây giờ học thì mới nhé!",
  "html":"<div style='display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center;font-size:18px;margin:6px 0'><span class='chip' style='margin:2px'>I started doing</span><span>➡️</span><span class='chip' style='margin:2px'><b>I was doing</b></span><span>➡️</span><span class='chip' style='margin:2px'>I finished doing</span></div><p class='vi' style='text-align:center'>PAST ⟶ … ⟶ PAST ⟶ NOW</p>"},
 {"t":"teach","title":"4 cách dùng · 4 uses","vi":"Bấm từng thẻ.","say":"Tap the cards! · Bấm vào các thẻ nhé!",
  "cards":[
   {"em":"⏰","t":"At a specific moment","vi":"đang xảy ra lúc cụ thể trong quá khứ","ex":"A: What **were** you **doing** **at nine o'clock this morning**? I phoned you but you didn't answer. B: I **was sleeping** in."},
   {"em":"👨‍👦","t":"At the same time","vi":"hai hành động xảy ra cùng lúc","ex":"**At 5 o'clock yesterday afternoon**, Ben **was doing** his homework **while** his dad **was cooking** dinner."},
   {"em":"⚡","t":"Interrupted","vi":"đang diễn ra thì bị làm gián đoạn","ex":"**At this time yesterday**, I **was watching** TV **when** my mother **came** and told me off."},
   {"em":"🌲","t":"Scene / background","vi":"khung cảnh trong câu chuyện","ex":"We **were walking** through the woods. It **was raining** heavily."}],
  "tip":"💡 Hành động <b>dài hơn</b> (đang diễn ra) → <span class='pc'>Past Continuous</span>. Hành động <b>ngắn hơn</b>, xen vào → <span class='ps'>Past Simple</span>."},
 {"t":"teach","title":"Cách đặt câu · Forms","say":"was or were + V-ing",
  "html":f"<table><tr><td><b>＋</b></td><td><span class='f'>S + was/were + V-ing</span></td><td>I <b class='hl'>was doing</b> my homework <b class='hl'>at 8 p.m. yesterday</b>. {sb('I was doing my homework at 8 p.m. yesterday.')}</td></tr><tr><td><b>－</b></td><td><span class='f'>S + was/were + not + V-ing</span></td><td>We <b class='hl'>weren't sleeping</b> <b class='hl'>at that time last night</b>. {sb('We were not sleeping at that time last night.')}</td></tr><tr><td><b>？</b></td><td><span class='f'>Was/Were + S + V-ing?</span></td><td><b class='hl'>Was</b> he <b class='hl'>using</b> his phone <b class='hl'>during the lesson</b>? {sb('Was he using his phone during the lesson?')}</td></tr><tr><td><b>Wh?</b></td><td><span class='f'>Wh + was/were + S + V-ing?</span></td><td>What <b class='hl'>were</b> you <b class='hl'>doing</b> <b class='hl'>at this time yesterday</b>? {sb('What were you doing at this time yesterday?')}</td></tr></table><div class='tip'>📌 <b>I / He / She / It / số ít</b> + <b>was</b> + V-ing &nbsp;·&nbsp; <b>You / We / They / số nhiều</b> + <b>were</b> + V-ing</div>"},
 {"t":"teach","title":"Time expressions · Từ chỉ thời gian","say":"Look at the time words! · Nhìn các từ chỉ thời gian nhé!",
  "html":"<table><tr><td><b class='hl'>at this time yesterday · at the moment</b></td><td>at + giờ cụ thể (at 7 p.m last night)</td></tr><tr><td><b class='hl'>while / when</b></td><td>While Mom was cooking… · …when the phone rang</td></tr><tr><td><b class='hl'>all day · all night · the whole morning</b></td><td>during the lesson · during the meeting</td></tr></table>"},
 {"t":"build","title":"🧩 Game: Build the sentence","sents":["I was doing my homework at 8 p.m. yesterday.","We weren't sleeping at that time last night.","Was he using his phone during the lesson?","What were you doing at this time yesterday?"]},
 {"t":"match","title":"🎮 Game: Which use?","hint":"Ghép câu với cách dùng · Match the sentence with its use","pairs":[["What were you doing at nine o'clock this morning? — I **was sleeping** in.","⏰ a specific moment (lúc cụ thể)"],["Ben **was doing** his homework while his dad **was cooking** dinner.","👨‍👦 at the same time (cùng lúc)"],["I **was watching** TV when my mother **came**.","⚡ interrupted (bị xen vào)"],["We **were walking** through the woods. It **was raining** heavily.","🌲 scene / background (khung cảnh)"]]},
 exl("Exercise 1","Give the correct form of the verbs in brackets using the past continuous or the past simple. Then identify the use of the past continuous.","U2P1a",C1,0,3,vi="Chia động từ, rồi chọn cách dùng · Fill in, then choose the use (1/3)"),
 exl("Exercise 1","Give the correct form of the verbs in brackets using the past continuous or the past simple. Then identify the use of the past continuous.","U2P1b",C1,3,6,vi="(2/3)"),
 exl("Exercise 1","Give the correct form of the verbs in brackets using the past continuous or the past simple. Then identify the use of the past continuous.","U2P1c",C1,6,9,vi="(3/3)")
],endNote="Chặng 7 xong! Em hiểu Past Continuous rồi.")

stage(8,"u2s8.html","Mix it up!",[
 {"t":"teach","title":"Past Simple + Past Continuous","vi":"Chọn thì đúng bằng cách nhìn xem hành động ĐANG diễn ra hay đã XONG / xen vào.","say":"Be a detective! · Làm thám tử nào!",
  "html":"<table><tr><th></th><th class='ps'>Past Simple<br><span class='vi'>quá khứ đơn</span></th><th class='pc'>Past Continuous<br><span class='vi'>quá khứ tiếp diễn</span></th></tr><tr><td><b>Dùng</b></td><td>việc đã xong · thói quen quá khứ · việc nối tiếp · việc <b>xen vào</b></td><td>việc đang diễn ra · khung cảnh · hai việc cùng lúc</td></tr><tr><td><b>Công thức</b></td><td>V-ed / V(past) · didn't + V</td><td>was / were + V-ing</td></tr><tr><td><b>Mẹo</b></td><td colspan='2'>Emily <b class='pc'>was looking</b> in her wardrobe when she <b class='ps'>realized</b> her sweater was missing.</td></tr></table>"},
 {"t":"quick","title":"🔍 Signal detective","qs":[
  {"q":"I ___ TV when my mother came. 📺","o":["watched","was watching"],"a":1,"why":"Việc đang diễn ra bị xen vào."},
  {"q":"While Mom was cooking, she ___ Emily shouting. 🍳","o":["heard","was hearing"],"a":0,"why":"Việc ngắn xen vào → Past Simple."},
  {"q":"Last year, my family ___ to Da Nang. ✈️","o":["went","was going"],"a":0,"why":"Việc đã xong → Past Simple."}]},
 exl("Exercise 3","Each sentence below has ONE mistake. Underline and correct it.","U2M3a",E3,0,5,vi="Last night, between 8:00 and 8:30 p.m, Emily couldn't find her favorite blue sweater. · Chạm từ sai, gõ từ đúng (1/2)"),
 exl("Exercise 3","Each sentence below has ONE mistake. Underline and correct it.","U2M3b",E3,5,10,vi="(2/2)"),
 {"t":"write","label":"Exercise 2","instr":"Write sentences about what each person was doing between 8:00 and 8:30 p.m. Use the Past Continuous (was/were + V-ing).","html":"<p>Mina lost her jacket in the dormitory between 8:00 and 8:30 p.m. She asked her roommates what they were doing. Each sentence must include: <b>who</b> · <b>where</b> · <b>what they were doing</b> · <b>the time</b>.</p><p class='vi'>Ví dụ: <i>At 8:15 last night, Helen was studying at her desk in the dormitory.</i> <span class='sb' data-say='At 8:15 last night, Helen was studying at her desk in the dormitory.'>🔊</span></p>","items":[{"name":"Anna","img":"img/anna.jpg"},{"name":"Alex","img":"img/alex.jpg"},{"name":"Sammy","img":"img/sammy.jpg"}]}
],endNote="Chặng 8 xong! Sẵn sàng cho Unit Test rồi 🎓")

# ================= UNIT TEST =================
T=[("1","My grandmother ___ born in 1948.",["is","was"],1,"in 1948 → quá khứ → was."),
("1","Which time word goes with the Past Simple?",["yesterday","right now","every day"],0,"yesterday = hôm qua."),
("2","I ___ finish my homework last night.",["didn't","don't","wasn't"],0,"didn't + động từ nguyên mẫu."),
("2","___ your children at school yesterday?",["Was","Were"],1,"your children = số nhiều → Were."),
("2","How ___ you study without electric light?",["did","were"],0,"Wh + did + S + V."),
("2","When I got to John's house, he ___ there.",["didn't","wasn't"],1,"be → wasn't."),
("3","What is the past form of “make”?",["maked","made","makes"],1,"make → made (bất quy tắc)."),
("3","Which verb is irregular?",["watched","went","helped"],1,"go → went."),
("3","“Were” is the past form of which verb?",["have","be","go"],1,"be → was / were."),
("4","Which word's -ed sounds like /t/?",["looked","lived","needed"],0,"looked → /t/."),
("4","Which word's -ed sounds like /ɪd/?",["played","needed","helped"],1,"needed → /ɪd/."),
("5","In the past, people ___ oil lamps to light their houses.",["use","used"],1,"In the past → quá khứ."),
("5","Salomon Andrée ___ a Swedish engineer.",["was","were"],0,"Andrée = số ít → was."),
("6","Last year, my family ___ to Da Nang.",["go","went"],1,"Last year → quá khứ → went."),
("6","Yesterday, the teacher ___ us a short test.",["gave","gives"],0,"give → gave."),
("7","At 5 o'clock yesterday, Ben ___ his homework.",["did","was doing"],1,"đang làm lúc cụ thể → was doing."),
("7","I ___ TV when my mother came.",["watched","was watching"],1,"việc đang diễn ra bị xen vào."),
("7","___ he using his phone during the lesson?",["Was","Were"],0,"he → Was."),
("8","While everyone was trying to help Emily, Dad suddenly ___ the sweater.",["found","was finding"],0,"việc xen vào, ngắn → Past Simple."),
("8","Emily was looking in her wardrobe when she ___ her sweater was missing.",["realized","was realizing"],0,"việc xảy ra tức thì → realized.")]
steps=[{"t":"test","no":i+1,"of":len(T),"taskId":"U2TEST","pass":16,"say":"Unit Test! Take a deep breath · Bài kiểm tra! Hít thở sâu nào!" if i==0 else "You can do it! · Em làm được!","q":{"cat":"Stage "+c,"q":q,"o":o,"a":a,"why":w}} for i,(c,q,o,a,w) in enumerate(T)]
stage(9,"u2test.html","Unit 2 Test",steps,**{"pass":16},endTitle="Unit 2 Test complete!",endNote="Đạt từ 16/20 trở lên là đạt. Chặng nào sai nhiều thì quay lại ôn nhé!")

meta=[]
for st in stages:
    spec={"accent":st["no"]-1,"badge":("Test" if st["no"]==9 else f"Stage {st['no']}"),"title":st["title"],"steps":st["steps"],"endNote":st.get("endNote"),"endTitle":st.get("endTitle")}
    if "pass" in st: spec["pass"]=st["pass"]
    # bỏ khoá None (title/img None)
    def clean(o):
        if isinstance(o,dict): return {k:clean(v) for k,v in o.items() if v is not None}
        if isinstance(o,list): return [clean(x) for x in o]
        return o
    open(f"{OUT}/{st['file']}","w").write(HEAD%(st["title"],json.dumps(clean(spec),ensure_ascii=False)))
    nm=("Unit Test" if st["no"]==9 else f"Stage {st['no']}")
    meta.append([st["file"],f"Unit 2 – {nm} · {st['title']}",nm,"grammar"])
json.dump({"unit":"Unit 2: Past Simple and Past Continuous","lessons":meta},open("content/stages-u2.json","w"),ensure_ascii=False,indent=1)
print(len(stages),"stages;",sum(len(s["steps"]) for s in stages),"steps")
