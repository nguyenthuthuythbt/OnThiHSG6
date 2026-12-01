# Unit 4 – Present Perfect & Present Perfect Continuous: 8 chặng + Unit Test (sách trang 41–54).
import json
OUT="public/web/hsg6"
HEAD='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s</title><link rel="stylesheet" href="kids.css"></head><body><div id="app"></div><script src="bridge.js"></script><script src="kids.js"></script><script>KIDS(%s)</script></body></html>'
import re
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
stages=[]
def stage(no,file,name,steps,**kw): stages.append(dict(no=no,file=file,title=name,steps=steps,**kw))
def FX(text,alts): return [[{"fix":{"text":text,"alts":[{"w":w,"a":a} for w,a in alts]}}]]
def MENU(stem,opts,a): return [[stem],[{"menu":opts,"a":a}]]


def FX(text,alts): return [[{"fix":{"text":text,"alts":[{"w":w,"a":a} for w,a in alts]}}]]
def MENU(stem,opts,a): return [[stem],[{"menu":opts,"a":a}]]
stages=[]
def stage(no,file,name,steps,**kw): stages.append(dict(no=no,file=file,title=name,steps=steps,**kw))
def S(pre,o,a,post): return [[pre,{"sel":o,"a":a},post]]
def RAD(t,opts,a): return [[t],[{"rad":opts,"a":a}]]

# ---------- dữ liệu bài tập (sách tr.45–53) ----------
# PP Ex1 (tr.45): quá khứ phân từ
PPV=[("begin","begun"),("help","helped"),("break","broken"),("bring","brought"),("choose","chosen"),("do","done"),("eat","eaten"),("start","started"),("go","gone"),("see","seen"),("finish","finished"),("take","taken"),("answer","answered"),("write","written"),("watch","watched")]
E1=[[[f"{v}  →  ",B(p)]] for v,p in PPV]
# PP Ex2 (tr.45): câu nào ở Hiện tại hoàn thành
OPT=["Present Perfect","Not Present Perfect"]
SEN=[("After school, I usually spend some time talking with my friends.",1),("Today, I have finished my homework, so I feel free to watch TV.",0),("My sister is upset because she has lost her school bag, and she can't find it anywhere.",0),
("Last night, she looked for it everywhere but didn't succeed.",1),("My friends and I have seen this cartoon before, so we already know how it ends.",0),("Yesterday, we watched another cartoon together after dinner.",1),
("At home, my brother has eaten his lunch, so he isn't hungry now.",0),("Later, he went out to play football with his friends.",1),("At the end of the day, the students have cleaned the classroom and are ready to go home.",0)]
E2=[RAD(t,OPT,a) for t,a in SEN]
# PP Ex3 (tr.45–46)
E3=[[["I ",B("have lost","lose")," my English book."]],[["She ",B("has finished","finish")," her homework already."]],[["We ",B("have visited","visit")," the zoo before."]],
[["He ",B("has","have")," never ",B("eaten","eat")," pizza."]],[["They ",B("have cleaned","clean")," the classroom."]],[["My sister ",B("has broken","break")," her pencil."]],
[["I ",B("have","have")," just ",B("seen","see")," the teacher."]],[["We ",B("have lived","live")," here for five years."]],[["She ",B("has read","read")," this story many times."]],[["They ",B("have","have")," not ",B("done","do")," the exercise yet."]]]
# PP Ex4 (tr.46): từ chỉ thời gian
E4=[[["They got married ten years ",B("ago"),", when they were still living in the countryside."]],
[["He hasn't answered my message ",B("yet"),", so I'm starting to worry."]],
[["I've lived in this city ",B("for"),"  two years, but I still miss my hometown."]],
[["Tim isn't here at the moment. He has ",B(["just","already"]),"  gone out to buy some food."]],
[["She has written three emails ",B("so far"),", and she still needs to finish one more."]],
[["Have you ",B("ever"),"  told a lie to your parents when you were younger?"]],
[[B("how long")," have you known your best friend? You seem very close."]],
[["I've studied English ",B("since")," 2019, and I can understand movies better now."]],
[["I've ",B(["already","just"])," been to that new café near my house. It's really nice."]],
[[B("how long ago")," did you move to this neighbourhood? I don't remember seeing you before."]],
[["The teacher came into the classroom ",B("just now"),", so everyone stopped talking."]],
[["My dad has been at work ",B("since")," 6 a.m, so he must be very tired now."]]]
# PP Ex5 (tr.46–47): chọn thì đúng
PS2=["Present Perfect","Past Simple"]
E5=[RAD("Talking about life experiences",PS2,0),RAD("Emphasizing present results",PS2,0),RAD("Narrating past events",PS2,1),RAD("Describing a sequence of actions",PS2,1),RAD("Describing trends or developments",PS2,0),RAD("Referring to historical facts",PS2,1)]
# PP Ex7 (tr.48): câu nào đúng
E7=[MENU("3. Which sentence is correct?",["We have been to the zoo during our school trip last term.","We went to the zoo during our school trip last term."],1),
MENU("4. Which sentence is correct?",["He ate quickly, then went straight to the football field.","He ate quickly, then has gone straight to the football field."],0),
MENU("7. Which sentence is correct?",["She has broken her arm, but she fully recovered before starting university.","She broke her arm, but she fully recovered before starting university."],1),
MENU("10. Which sentence is correct?",["They cleaned the classroom, checked everything carefully, and went home.","They cleaned the classroom, checked everything carefully, and have gone home."],0)]
# PPC Ex1 (tr.50): khoanh
E8=[S("She ",["has","have"],0," been studying English for two hours."),S("We have been ",["wait","waiting","waited"],1," for the teacher since 8 a.m."),S("He ",["has","have"],0," been playing football all afternoon."),
S("I have been ",["do","doing","did"],1," my homework for 30 minutes."),S("They have been ",["clean","cleaning","cleaned"],1," the classroom."),S("My sister ",["has","have"],0," been using my laptop all evening."),
S("We have been ",["watch","watching","watched"],1," this movie for an hour."),S("Tom has been ",["run","running","ran"],1," around the park."),S("I ",["has","have"],1," been preparing for the test since Monday."),S("She has been ",["cook","cooking","cooked"],1," in the kitchen all morning.")]
# PP vs PPC Ex2 (tr.50–51): chọn câu hợp tình huống
M9=[("1. The kitchen is clean now, and dinner is ready.","A. She has been cooking dinner.","B. She has cooked dinner.",1),
("2. Tom looks exhausted. He started revising at 6 a.m, and it's now noon.","A. Tom has been revising since 6 a.m.","B. Tom has revised since 6 a.m.",0),
("3. I can't find my keys anywhere.","A. I have lost my keys.","B. I have been losing my keys.",0),
("4. Her hands are covered in paint, but the wall isn't finished yet.","A. She has painted the wall.","B. She has been painting the wall.",1),
("5. We can finally sit down and relax. Everything is done.","A. We have been cleaning the house.","B. We have cleaned the house.",1),
("6. His eyes are red because he's been in front of the screen all morning.","A. He has watched TV all morning.","B. He has been watching TV all morning.",1),
("7. The teacher is angry. The board is full of strange drawings.","A. Someone has drawn on the board.","B. Someone has been drawing on the board.",1),
("8. I know this city very well.","A. I have lived here for ten years.","B. I have been living here once.",0),
("9. She looks proud. The project is finished and submitted.","A. She has been completing the project.","B. She has completed the project.",1),
("10. Why are your clothes wet?","A. Have you been walking in the rain?","B. Have you walked in the rain?",0)]
E9=[MENU(s,[a,b],k) for s,a,b,k in M9]
# Ex3 PPC (tr.51–52)
E10=[[["The ground is wet. It ",B("has been raining","has been rain")," for hours."]],[["I ",B("have finished","finish")," three exercises so far, but I still have two left."]],
[["She looks tired because she ",B("has been studying","study")," all night."]],[["We ",B("have known","know")," each other since primary school."]],[["Someone ",B("has been using","use")," my laptop – it's still warm."]],
[["He ",B("has read","read")," five books this month."]],[["Why are you so angry? What ",B("have","have")," you ",B("been arguing","argue")," about?"]],
[["They ",B("have been painting","paint")," the house, but they haven't finished yet."]],[["I ",B("have been waiting","wait")," for the bus for nearly 40 minutes."]],[["My sister ",B("has just broken","just / break")," her phone screen."]]]
# Ex4 PPC: hội thoại (tr.52)
E11=[[["Dialogue 1 · B: Honestly, I ",B(["have been dealing","'ve been dealing"],"deal")," with exam stress for weeks."]],
[["Dialogue 1 · B: I was, but I ",B("made","make")," several silly mistakes in the last practice test."]],
[["Dialogue 2 · Daughter: Yes. I ",B(["have been rearranging","'ve been rearranging"],"rearrange")," the living room since this morning."]],
[["Dialogue 2 · Daughter: I ",B("asked","ask")," my brother for help earlier, but he was busy."]],
[["Dialogue 3 · B: I ",B(["have been searching","'ve been searching"],"search")," for my USB drive everywhere for the past hour."]],
[["Dialogue 3 · B: I ",B("left","leave")," it there by accident and only realized it now."]],
[["Dialogue 4 · B: Yes. We ",B(["have been arguing","'ve been arguing"],"argue")," about a misunderstanding all afternoon."]],
[["Dialogue 4 · B: I ",B("sent","send")," her a message an hour ago, but she hasn't replied."]],
[["Dialogue 5 · B: Yes, I ",B(["have been repairing","'ve been repairing"],"repair")," it carefully for days."]],
[["Dialogue 5 · B: It ",B("broke","break")," suddenly while I was riding home last weekend."]]]

# ---------- các chặng ----------
tbl=lambda rows:"<table><tr><th>Form<br><span class='vi'>công thức</span></th><th>Example<br><span class='vi'>ví dụ</span></th></tr>"+"".join(f"<tr><td><b>{a}</b> <span class='f'>{f}</span></td><td>{e} {sb(e)}</td></tr>" for a,f,e in rows)+"</table>"
H=lambda s:f"<b class='hl'>{s}</b>"

stage(1,"u4s1.html","Present Perfect: uses & form",[
 {"t":"teach","title":"Welcome to the Present Perfect! · Hiện tại hoàn thành","vi":"Dùng khi nói về một việc đã xảy ra nhưng còn liên quan đến BÂY GIỜ.","say":"Welcome to the Present Perfect! · Chào mừng đến với thì Hiện tại hoàn thành!",
  "html":"<table><tr><th>Usage<br><span class='vi'>cách dùng</span></th><th>Example<br><span class='vi'>ví dụ</span></th></tr>"
   f"<tr><td><b>Việc đã xảy ra, không nói rõ lúc nào</b></td><td>He {H('has lost')} his wallet. {sb('He has lost his wallet.')}</td></tr>"
   f"<tr><td><b>Vừa mới xong, còn liên quan đến bây giờ</b></td><td>She {H('has just baked')} a cake. {sb('She has just baked a cake.')}</td></tr>"
   f"<tr><td><b>Trải nghiệm</b></td><td>They {H('have been')} to Japan three times. {sb('They have been to Japan three times.')}</td></tr>"
   f"<tr><td><b>Bắt đầu trong quá khứ, còn kéo dài đến nay</b></td><td>We {H('have lived')} in this house {H('for five years')}. {sb('We have lived in this house for five years.')}</td></tr></table>"},
 {"t":"teach","title":"Form · Công thức","vi":"has dùng với He / She / It. have dùng với I / You / We / They.","say":"Here is the form! · Đây là công thức nhé!",
  "html":tbl([("＋","S + has/have + past participle + O.","I <b class='hl'>have been</b> in Budapest <b class='hl'>for a month</b>."),("－","S + has/have + not + past participle + O.","She <b class='hl'>hasn't finished</b> her homework."),("？","Have/Has + S + past participle + O?","<b class='hl'>Have</b> you <b class='hl'>tried</b> Mexican food?"),("？","Wh-/How + have/has + S + past participle + O?","Which books <b class='hl'>have</b> you <b class='hl'>read</b> this month?")])+"<div class='tip'>💡 <b>Nhớ nhanh:</b> has not = <b>hasn't</b>, have not = <b>haven't</b>. Sau has/have là <b>quá khứ phân từ</b> (V3).</div>"},
 {"t":"build","title":"🧩 Game: Build the sentence","say":"Put the words in order! · Xếp các từ cho đúng nhé!","sents":["I have been in Budapest for a month.","She hasn't finished her homework.","Have you tried Mexican food?"]},
 {"t":"quick","title":"Try it! · Thử nào!","qs":[
  {"q":"He ___ lost his wallet. 👛","o":["has","have"],"a":0,"why":"He → has."},
  {"q":"She ___ finished her homework. (phủ định) 📚","o":["hasn't","haven't"],"a":0,"why":"She → hasn't."},
  {"q":"___ you tried Mexican food? 🌮","o":["Have","Has"],"a":0,"why":"you → Have."}]}
],endNote="Chặng 1 xong! Em đã biết cách dùng và công thức Hiện tại hoàn thành.")

IRR=[("be","been"),("begin","begun"),("break","broken"),("bring","brought"),("buy","bought"),("build","built"),("choose","chosen"),("come","come"),("cost","cost"),("cut","cut"),("do","done"),("draw","drawn"),("drive","driven"),("eat","eaten"),("feel","felt"),("find","found"),("get","got"),("give","given"),("go","gone"),("have","had"),("hear","heard"),("hold","held"),("keep","kept"),("know","known"),("leave","left"),("lead","led"),("let","let"),("lie","lain"),("lose","lost"),("make","made"),("mean","meant"),("meet","met"),("pay","paid"),("put","put"),("run","run"),("say","said"),("see","seen"),("sell","sold"),("send","sent"),("set","set"),("sit","sat"),("speak","spoken"),("spend","spent"),("stand","stood"),("take","taken"),("teach","taught"),("tell","told"),("think","thought"),("understand","understood"),("wear","worn"),("win","won"),("write","written")]
irr="<table><tr><th>Infinitive</th><th>Past participle</th><th>Infinitive</th><th>Past participle</th></tr>"+"".join("<tr>"+"".join(f"<td>{a}</td><td><b class='hl'>{b}</b></td>" for a,b in IRR[i:i+2])+"</tr>" for i in range(0,len(IRR),2))+"</table>"
stage(2,"u4s2.html","Past participle (V3)",[
 {"t":"teach","title":"Regular verbs · Động từ có quy tắc","vi":"Thêm -ed vào cuối động từ. Có vài quy tắc nhỏ.","say":"Let's learn the past participle! · Cùng học quá khứ phân từ!",
  "html":"<table><tr><th>Quy tắc</th><th>Infinitive</th><th>Past participle</th></tr>"
   "<tr><td>Thông thường: thêm <b>-ed</b></td><td>work · watch</td><td>work<b class='hl'>ed</b> · watch<b class='hl'>ed</b></td></tr>"
   "<tr><td>Tận cùng là <b>-e</b>: chỉ thêm <b>-d</b></td><td>live · dance</td><td>live<b class='hl'>d</b> · dance<b class='hl'>d</b></td></tr>"
   "<tr><td>Phụ âm – nguyên âm – phụ âm, nhấn âm cuối: <b>gấp đôi</b> phụ âm cuối rồi thêm -ed</td><td>stop · prefer</td><td>sto<b class='hl'>pped</b> · prefe<b class='hl'>rred</b></td></tr>"
   "<tr><td>Tận cùng là <b>w, x, y</b>: không gấp đôi</td><td>play</td><td>play<b class='hl'>ed</b></td></tr>"
   "<tr><td>Từ 2 âm tiết, nhấn âm đầu: không gấp đôi</td><td>open · visit</td><td>open<b class='hl'>ed</b> · visit<b class='hl'>ed</b></td></tr></table>"},
 {"t":"teach","title":"Irregular verbs · Động từ bất quy tắc","vi":"Không thêm -ed. Phải học thuộc! Em xem bảng, rồi chơi game bên dưới.","say":"Irregular verbs! Let's remember them! · Động từ bất quy tắc, cùng nhớ nhé!","html":irr},
 {"t":"match","title":"🎮 Game: Match V1 with V3","hint":"Nối động từ nguyên mẫu với quá khứ phân từ · Match the infinitive with its past participle","say":"Match the verbs! · Nối các động từ nhé!","pairs":[["be","been"],["go","gone"],["see","seen"],["take","taken"],["write","written"],["eat","eaten"]]},
 exl("Exercise 1","Write the past participle of the following verbs.","U4E1a",E1,0,8,vi="Gõ quá khứ phân từ · Type the past participle (1/2)"),
 exl("Exercise 1","Write the past participle of the following verbs.","U4E1b",E1,8,15,vi="(2/2)")
],endNote="Chặng 2 xong! Em đã biết quá khứ phân từ (V3).")

TW="<table><tr><th>Time words<br><span class='vi'>từ chỉ thời gian</span></th><th>Nghĩa & cách dùng</th><th>Example<br><span class='vi'>ví dụ</span></th></tr>"
for w,m,e in [("already","rồi · trước động từ chính","She has <b class='hl'>already</b> done her homework."),("yet","chưa · cuối câu hỏi / phủ định","Have you finished your homework <b class='hl'>yet</b>?"),("just","vừa mới · trước động từ chính","The bus has <b class='hl'>just</b> left."),
("for","trong vòng (khoảng thời gian)","I have learned Chinese <b class='hl'>for</b> 3 years."),("since","từ khi (mốc thời gian)","He has lived here <b class='hl'>since</b> 2020."),("how long","bao lâu (câu hỏi)","<b class='hl'>How long</b> have you known your best friend?"),
("ever","đã từng (câu hỏi)","Have you <b class='hl'>ever</b> ridden a horse?"),("never","chưa bao giờ","I have <b class='hl'>never</b> eaten sushi."),("so far","cho đến nay · cuối câu","I have finished three exercises <b class='hl'>so far</b>."),("recently","gần đây","My father has <b class='hl'>recently</b> bought a new phone.")]:
    TW+=f"<tr><td><b>{w}</b></td><td>{m}</td><td>{e} {sb(e)}</td></tr>"
TW+="</table>"
stage(3,"u4s3.html","Time expressions",[
 {"t":"teach","title":"Time expressions · Cụm từ chỉ thời gian","vi":"Những từ này giúp em nhận ra thì Hiện tại hoàn thành.","say":"Time words help us! · Từ chỉ thời gian giúp ta nhận ra thì!","html":TW},
 {"t":"quick","title":"Try it! · Thử nào!","qs":[
  {"q":"I've lived here ___ 2020. (mốc thời gian)","o":["since","for"],"a":0,"why":"since + mốc thời gian."},
  {"q":"I've lived here ___ five years. (khoảng thời gian)","o":["since","for"],"a":1,"why":"for + khoảng thời gian."},
  {"q":"Have you finished your homework ___ ?","o":["yet","already"],"a":0,"why":"yet đứng cuối câu hỏi."},
  {"q":"I have ___ eaten sushi. (chưa bao giờ)","o":["never","ever"],"a":0,"why":"never = chưa bao giờ."}]},
 exl("Exercise 4","Fill in the gaps with time expressions in the box.","U4E4a",E4,0,6,vi="Điền từ chỉ thời gian trong khung: ago · already · how long · for · how long ago · ever · yet · so far · just · since · just now (1/2)"),
 exl("Exercise 4","Fill in the gaps with time expressions in the box.","U4E4b",E4,6,12,vi="Điền từ chỉ thời gian trong khung (2/2)")
],endNote="Chặng 3 xong! Em nhớ được từ chỉ thời gian của thì Hiện tại hoàn thành.")

stage(4,"u4s4.html","Present Perfect vs Past Simple",[
 {"t":"teach","title":"Present Perfect vs Past Simple","vi":"Hiện tại hoàn thành: nhìn việc xảy ra từ BÂY GIỜ. Quá khứ đơn: việc đã XONG hẳn.","say":"Which tense is it? · Đây là thì nào?",
  "html":"<table><tr><th class='pc'>Present Perfect<br><span class='vi'>hiện tại hoàn thành</span></th><th class='ps'>Past Simple<br><span class='vi'>quá khứ đơn</span></th></tr>"
   f"<tr><td>Nhìn từ hiện tại<br><i>I {H('have lost')} my book.</i></td><td>Xảy ra và kết thúc trong quá khứ<br><i>I {H('lost')} my book {H('yesterday')}.</i></td></tr>"
   f"<tr><td>Vẫn còn liên quan đến bây giờ<br><i>She {H('has broken')} her leg.</i></td><td>Đã hoàn toàn kết thúc<br><i>She {H('broke')} her leg {H('last year')}.</i></td></tr>"
   f"<tr><td>Kết quả, trải nghiệm<br><i>We {H('have finished')} our homework.</i></td><td>Nói về lúc việc xảy ra<br><i>We {H('finished')} our homework {H('after dinner')}.</i></td></tr></table>"},
 {"t":"sort","title":"🎮 Game: Which tense?","hint":"Chạm vào câu, rồi chọn thì đúng","say":"Sort the sentences! · Phân loại các câu nhé!",
  "buckets":[{"k":"p","t":"Present Perfect","s":"hiện tại hoàn thành"},{"k":"s","t":"Past Simple","s":"quá khứ đơn"}],
  "items":[{"w":w,"k":k,"why":"→ "+{"p":"Present Perfect","s":"Past Simple"}[k]} for w,k in [("I **have lost** my book.","p"),("I **lost** my book **yesterday**.","s"),("She **has broken** her leg.","p"),("She **broke** her leg **last year**.","s"),("We **have finished** our homework.","p"),("We **finished** our homework **after dinner**.","s")]]},
 exl("Exercise 2","Underline the sentences in the Present Perfect tense.","U4E2",E2,0,9,vi="Câu nào dùng thì Hiện tại hoàn thành? · Is the sentence in the Present Perfect?"),
 exl("Exercise 5","Choosing the Correct Tense by using ✓ : Present Perfect or Past Simple","U4E5",E5,0,6,vi="Chọn thì phù hợp với mục đích · Choose the tense for each purpose")
],endNote="Chặng 4 xong! Em đã phân biệt Hiện tại hoàn thành và Quá khứ đơn.")

stage(5,"u4s5.html","Practice: Present Perfect",[
 {"t":"teach","title":"Practice time! · Luyện tập","vi":"Chia động từ ở Hiện tại hoàn thành: has/have + V3. Nhớ nhìn từ chỉ thời gian!","say":"Practice time! · Đến giờ luyện tập!","html":"<div class='tip'>🧠 <b>Hỏi 2 câu:</b><br>① Chủ ngữ là He/She/It → <b>has</b>; còn lại → <b>have</b>.<br>② Động từ chính ở dạng <b>V3</b> (quá khứ phân từ).</div>"},
 exl("Exercise 3","Complete the sentences using the Present Perfect.","U4E3a",E3,0,5,vi="Điền Hiện tại hoàn thành · Use the Present Perfect (1/2)"),
 exl("Exercise 3","Complete the sentences using the Present Perfect.","U4E3b",E3,5,10,vi="(2/2)"),
 exl("Exercise 7","Read each sentence. If it is correct, write ✓. If it is wrong, underline the mistake and correct the sentence.","U4E7",E7,0,4,vi="Chọn câu đúng · Choose the correct sentence")
],endNote="Chặng 5 xong! Em đã luyện Hiện tại hoàn thành.")

stage(6,"u4s6.html","Present Perfect Continuous",[
 {"t":"teach","title":"Welcome to the Present Perfect Continuous! · Hiện tại hoàn thành tiếp diễn","vi":"Nhấn mạnh việc ĐÃ KÉO DÀI và có thể vẫn đang tiếp diễn.","say":"Welcome to the Present Perfect Continuous! · Chào mừng đến với thì Hiện tại hoàn thành tiếp diễn!",
  "html":"<table><tr><th>Usage<br><span class='vi'>cách dùng</span></th><th>Example<br><span class='vi'>ví dụ</span></th></tr>"
   f"<tr><td><b>Bắt đầu trong quá khứ, vẫn đang tiếp diễn</b></td><td>They {H('have been living')} in this area {H('for ten years')}. {sb('They have been living in this area for ten years.')}</td></tr>"
   f"<tr><td><b>Kéo dài một lúc, kết quả còn thấy</b></td><td>The floor is wet. She {H('has been cleaning')} the kitchen. {sb('The floor is wet. She has been cleaning the kitchen.')}</td></tr>"
   f"<tr><td><b>Nhấn mạnh thời gian kéo dài</b></td><td>She {H('has been studying')} English {H('since')} primary school. {sb('She has been studying English since primary school.')}</td></tr></table>"
   "<div class='tip'>🆚 <b>So với Hiện tại hoàn thành:</b> Tiếp diễn nhấn mạnh <b>quá trình, thời gian</b>. Hiện tại hoàn thành nhấn mạnh <b>kết quả, số lượng</b>.</div>"},
 {"t":"teach","title":"Form · Công thức","vi":"has/have + been + V-ing.","say":"Here is the form! · Đây là công thức nhé!",
  "html":tbl([("＋","S + has/have + been + V-ing + O.","I <b class='hl'>have been walking</b> in the rain <b class='hl'>for nearly one hour</b>."),("－","S + has/have + not + been + V-ing + O.","She <b class='hl'>hasn't been working</b> on the group project <b class='hl'>since Monday</b>."),("？","Have/Has + S + been + V-ing + O?","<b class='hl'>Have</b> you <b class='hl'>been studying</b> for the exam <b class='hl'>all night</b>?"),("？","Wh-/How + have/has + S + been + V-ing + O?","What <b class='hl'>have</b> you <b class='hl'>been printing</b> on this machine?")])+"<div class='tip'>⏱️ <b>Time words · Từ chỉ thời gian:</b> for · since · how long…? · all day · all night</div>"},
 {"t":"build","title":"🧩 Game: Build the sentence","say":"Put the words in order! · Xếp các từ cho đúng nhé!","sents":["I have been walking in the rain for nearly one hour.","She hasn't been working on the group project since Monday.","Have you been studying for the exam all night?"]},
 exl("Exercise 1","Circle the correct answer to complete the following sentences.","U4E8a",E8,0,5,vi="Chọn từ đúng · Choose the correct word (1/2)"),
 exl("Exercise 1","Circle the correct answer to complete the following sentences.","U4E8b",E8,5,10,vi="(2/2)")
],endNote="Chặng 6 xong! Em đã biết Hiện tại hoàn thành tiếp diễn.")

stage(7,"u4s7.html","Perfect or Perfect Continuous?",[
 {"t":"teach","title":"Hiện tại hoàn thành hay tiếp diễn?","vi":"Chọn theo tình huống: nhấn mạnh KẾT QUẢ hay nhấn mạnh QUÁ TRÌNH.","say":"Which one fits? · Câu nào hợp tình huống?",
  "html":"<table><tr><th class='pc'>Present Perfect Continuous<br><span class='vi'>tiếp diễn · quá trình</span></th><th class='ps'>Present Perfect<br><span class='vi'>hoàn thành · kết quả</span></th></tr>"
   f"<tr><td>Kéo dài, kết quả còn thấy<br><i>She {H('has been cleaning')} the kitchen.</i></td><td>Vừa hoàn thành<br><i>She {H('has just cleaned')} the kitchen.</i></td></tr>"
   f"<tr><td>Nhấn mạnh thời gian kéo dài<br><i>She {H('has been studying')} English since primary school.</i></td><td>Nhấn mạnh số lượng<br><i>She {H('has studied')} three foreign languages so far.</i></td></tr>"
   f"<tr><td>Bực bội, phàn nàn<br><i>Who {H('has been using')} my phone without permission?</i></td><td>Trải nghiệm<br><i>{H('Have')} you {H('ever used')} this software before?</i></td></tr>"
   f"<tr><td>Thời gian + quá trình<br><i>He {H('has been working')} all morning.</i></td><td>Kết quả / đánh giá<br><i>He {H('has worked')} very hard today.</i></td></tr></table>"},
 exl("Exercise 2","Choose the sentence that best matches the situation and write the correct usage.","U4E9a",E9,0,5,vi="Chọn câu hợp với tình huống · Choose the best sentence (1/2)"),
 exl("Exercise 2","Choose the sentence that best matches the situation and write the correct usage.","U4E9b",E9,5,10,vi="(2/2)")
],endNote="Chặng 7 xong! Em chọn đúng hoàn thành hay tiếp diễn.")

stage(8,"u4s8.html","Practice: Perfect Continuous & dialogues",[
 {"t":"teach","title":"Practice time! · Luyện tập","vi":"Chọn Present Perfect hay Present Perfect Continuous, trong hội thoại còn có cả Past Simple.","say":"Practice time! · Đến giờ luyện tập!","html":"<div class='tip'>🧠 <b>Gợi ý:</b><br>• Việc <b>kéo dài, vẫn còn thấy kết quả</b> → <b>have/has been + V-ing</b><br>• Việc <b>xong rồi, đếm số lượng</b> → <b>have/has + V3</b><br>• Có <b>ago / earlier / yesterday</b> → <b>Past Simple</b></div>"},
 exl("Exercise 3","Complete the sentences with the correct form of the verb in brackets. (Use Present Perfect or Present Perfect Continuous)","U4E10a",E10,0,5,vi="Chia động từ (1/2)"),
 exl("Exercise 3","Complete the sentences with the correct form of the verb in brackets. (Use Present Perfect or Present Perfect Continuous)","U4E10b",E10,5,10,vi="(2/2)"),
 exl("Exercise 4","Complete the dialogues with the correct tense (Past Simple/ Present Perfect/ Present Perfect Continuous)","U4E11a",E11,0,5,vi="Điền thì đúng trong hội thoại (1/2)"),
 exl("Exercise 4","Complete the dialogues with the correct tense (Past Simple/ Present Perfect/ Present Perfect Continuous)","U4E11b",E11,5,10,vi="(2/2)")
],endNote="Chặng 8 xong! Em đã hoàn thành Unit 4 🎉")

# ---------- Unit Test ----------
T=[("1","He ___ lost his wallet.",["has","have"],0,"He → has."),
("1","She ___ finished her homework. (phủ định)",["hasn't","haven't"],0,"She → hasn't."),
("1","___ you tried Mexican food?",["Have","Has"],0,"you → Have."),
("2","The past participle of “break” is ___.",["broken","breaked","broke"],0,"break → broken."),
("2","The past participle of “study” is ___.",["studied","studyed","studing"],0,"y → ied."),
("2","The past participle of “stop” is ___.",["stopped","stoped","stoping"],0,"Gấp đôi p."),
("3","I've lived here ___ 2020.",["since","for"],0,"since + mốc thời gian."),
("3","I've lived here ___ five years.",["for","since"],0,"for + khoảng thời gian."),
("3","Have you finished your homework ___ ?",["yet","already"],0,"yet cuối câu hỏi."),
("3","I have ___ eaten sushi. (chưa bao giờ)",["never","ever"],0,"never = chưa bao giờ."),
("4","I ___ my book yesterday.",["lost","have lost"],0,"yesterday → Past Simple."),
("4","She ___ her leg. It still hurts now.",["has broken","broke"],0,"Còn liên quan bây giờ → Present Perfect."),
("4","We ___ our homework after dinner.",["finished","have finished"],0,"after dinner → Past Simple."),
("5","They ___ the classroom. (clean)",["have cleaned","have clean"],0,"have + V3."),
("5","He has ___ pizza. (never / eat)",["never eaten","never ate"],0,"has + never + V3."),
("6","She has been ___ English for two hours.",["studying","studied"],0,"has been + V-ing."),
("6","We have been ___ for the teacher since 8 a.m.",["waiting","waited"],0,"have been + V-ing."),
("7","Her hands are covered in paint, but the wall isn't finished.",["She has been painting the wall.","She has painted the wall."],0,"Quá trình, chưa xong."),
("7","The kitchen is clean now, and dinner is ready.",["She has cooked dinner.","She has been cooking dinner."],0,"Nhấn mạnh kết quả."),
("8","Why are your clothes wet?",["Have you been walking in the rain?","Did you walked in the rain?"],0,"Quá trình, kết quả còn thấy.")]
steps=[{"t":"test","no":i+1,"of":len(T),"taskId":"U4TEST","pass":16,"say":"Unit Test! Take a deep breath · Bài kiểm tra! Hít thở sâu nào!" if i==0 else "You can do it! · Em làm được!","q":{"cat":"Stage "+c,"q":q,"o":o,"a":a,"why":w}} for i,(c,q,o,a,w) in enumerate(T)]
stage(9,"u4test.html","Unit 4 Test",steps,**{"pass":16},endTitle="Unit 4 Test complete!",endNote="Đạt từ 16/20 trở lên là đạt. Chặng nào sai nhiều thì quay lại ôn nhé!")

def clean(o):
    if isinstance(o,dict): return {k:clean(v) for k,v in o.items() if v is not None}
    if isinstance(o,list): return [clean(x) for x in o]
    return o
meta=[]
for st in stages:
    last=st["no"]==9
    spec={"accent":st["no"]-1,"badge":("Test" if last else f"Stage {st['no']}"),"title":st["title"],"steps":st["steps"],"endNote":st.get("endNote"),"endTitle":st.get("endTitle")}
    if "pass" in st: spec["pass"]=st["pass"]
    open(f"{OUT}/{st['file']}","w").write(HEAD%(st["title"],json.dumps(clean(spec),ensure_ascii=False)))
    nm=("Unit Test" if last else f"Stage {st['no']}")
    meta.append([st["file"],f"Unit 4 – {nm} · {st['title']}",nm,"grammar"])
json.dump({"unit":"Unit 4: Present Perfect – Present Perfect Continuous","lessons":meta},open("content/stages-u4.json","w"),ensure_ascii=False,indent=1)
print(len(stages),"stages;",sum(len(s["steps"]) for s in stages),"steps")
