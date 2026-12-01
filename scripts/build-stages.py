# Dựng 8 chặng + Unit Test cho Unit 1 (giao diện vui cho học sinh tiểu học).
# Bài tập: nguyên văn sách (content/ex-src, cắt nhỏ). Lý thuyết: theo sách, có tiếng Việt.
import json,re,os,copy
SRC="content/ex-src"; OUT="public/web/hsg6"
HEAD='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s</title><link rel="stylesheet" href="kids.css"></head><body><div id="app"></div><script src="bridge.js"></script><script src="kids.js"></script><script>KIDS(%s)</script></body></html>'
def spec_of(fn):
    t=open(f"{SRC}/{fn}").read(); return json.loads(re.search(r"EX\((.*)\)</script>",t,re.S).group(1))
def sb(t): return f'<span class="sb" data-say="{t}">🔊</span>'
def ex_items(sp,a,b,tid,vi=None,**kw):   # cắt danh sách câu
    d={"t":"ex","label":sp["label"],"instr":sp["instr"],"taskId":tid,"items":sp["items"][a:b],"start":a+1}
    if vi:d["vi"]=vi
    d.update(kw);return d
def ex_paras(sp,a,b,tid,vi=None,**kw):
    d={"t":"ex","label":sp["label"],"instr":sp["instr"],"taskId":tid,"paras":sp["paras"][a:b]}
    if sp.get("title") and a==0:d["title"]=sp["title"]
    if sp.get("img") and a==0:d["img"]=sp["img"]
    if vi:d["vi"]=vi
    d.update(kw);return d
E21=spec_of("u1-2-1.html");E22=spec_of("u1-2-2.html");E23=spec_of("u1-2-3.html");E31=spec_of("u1-3-1.html");E32=spec_of("u1-3-2.html");E33=spec_of("u1-3-3.html")
# 2.2: bỏ pickMode khỏi cắt; mỗi lượt có đáp án sau khi kiểm tra
stages=[]
def stage(no,file,name,hue,steps,**kw):
    stages.append(dict(no=no,file=file,title=name,hue=hue,steps=steps,**kw))

# ---------------- Stage 1 ----------------
stage(1,"s1.html","Present Simple: Uses",210,[
 {"t":"teach","title":"Present Simple · Hiện tại đơn","vi":"Dùng khi nào? Bấm từng thẻ để xem ví dụ và nghe đọc.","say":"Hello! Let's learn the Present Simple · Chào em! Cùng học Hiện tại đơn nhé!",
  "cards":[
   {"em":"🏠","t":"Permanent","vi":"việc lâu dài, bền vững","ex":"My father **works** as a doctor."},
   {"em":"🔁","t":"Habit","vi":"thói quen, việc lặp lại","ex":"My mother **prepares** breakfast **every day**."},
   {"em":"🌱","t":"Fact","vi":"sự thật, quy luật tự nhiên","ex":"Plants **need** sunlight to grow."},
   {"em":"🚆","t":"Timetable","vi":"lịch trình, thời gian biểu","ex":"The train **leaves** at 6:30 a.m."}],
  "tip":"💡 <b>Nhớ nhanh:</b> việc <b>lặp đi lặp lại</b>, <b>luôn đúng</b> hoặc <b>có lịch</b> → <span class='ps'>Present Simple</span>."},
 {"t":"quick","title":"Try it! · Thử nào!","say":"Quick check! · Kiểm tra nhanh nào!","qs":[
  {"q":"“Plants need sunlight to grow.” 🌱","o":["Fact (sự thật)","Habit (thói quen)","Timetable (lịch trình)"],"a":0,"why":"Cây cần ánh sáng — luôn đúng."},
  {"q":"“The train leaves at 6:30 a.m.” 🚆","o":["Habit (thói quen)","Timetable (lịch trình)","Permanent (lâu dài)"],"a":1,"why":"Tàu chạy theo lịch."},
  {"q":"“My father works as a doctor.” 🩺","o":["Permanent (việc lâu dài)","Timetable (lịch trình)","Fact (sự thật)"],"a":0,"why":"Nghề nghiệp lâu dài."}]},
 {"t":"sort","title":"🎮 Game: Which use?","hint":"Chạm vào câu, rồi chạm vào ô đúng · Tap a sentence, then its box","say":"Sort the sentences! · Phân loại các câu nhé!",
  "buckets":[{"k":"h","t":"🔁 Habit","s":"thói quen"},{"k":"f","t":"🌱 Fact","s":"sự thật"},{"k":"p","t":"🏠 Permanent","s":"lâu dài"},{"k":"t","t":"🚆 Timetable","s":"lịch trình"}],
  "items":[{"w":"My mother prepares breakfast every day.","k":"h","why":"every day → habit"},{"w":"Chloe watches TV every evening.","k":"h","why":"every evening → habit"},{"w":"Plants need sunlight to grow.","k":"f","why":"sự thật"},
   {"w":"My father works as a doctor.","k":"p","why":"nghề nghiệp lâu dài"},{"w":"My grandparents live in a small house in the countryside.","k":"p","why":"nơi ở lâu dài"},
   {"w":"The train leaves at 6:30 a.m.","k":"t","why":"lịch trình"},{"w":"The shop opens at 8 a.m and closes at 8 p.m.","k":"t","why":"giờ mở cửa cố định"}]}
],endNote="Chặng 1 xong! Em đã biết 4 cách dùng của Present Simple. Qua Chặng 2 nhé!")

# ---------------- Stage 2 ----------------
stage(2,"s2.html","Present Simple: Forms",260,[
 {"t":"teach","title":"Cách đặt câu · Forms","vi":"Hai loại động từ: động từ thường và to be.","say":"Let's build sentences! · Cùng xếp câu nào!",
  "html":"<table><tr><th></th><th>Động từ thường</th><th>To be (am/is/are)</th></tr>"
  f"<tr><td><b>＋</b></td><td><span class='f'>S + V(s/es)</span><br>She works in a hospital. {sb('She works in a hospital near her house.')}</td><td><span class='f'>S + am/is/are</span><br>He is at home now. {sb('He is at home now.')}</td></tr>"
  f"<tr><td><b>－</b></td><td><span class='f'>S + do/does <b>not</b> + V</span><br>I don't like coffee. {sb(chr(73)+' dont like coffee.')}</td><td><span class='f'>S + am/is/are <b>not</b></span><br>She isn't ready. {sb('She is not ready.')}</td></tr>"
  f"<tr><td><b>？</b></td><td><span class='f'>Do/Does + S + V?</span><br>Do you play football every day? {sb('Do you play football every day?')}</td><td><span class='f'>Am/Is/Are + S?</span><br>Are they students? {sb('Are they students?')}</td></tr></table>",
  "tip":"💡 <b>Nhớ nhanh:</b> sau <b>do / does</b>, động từ luôn <b>nguyên mẫu</b> (không thêm -s). <br>Does she <b>work</b>? ✔ &nbsp; Does she <s>works</s>? ✘"},
 {"t":"build","title":"🧩 Game: Build the sentence (động từ thường)","sents":["She works in a hospital near her house.","I don't like coffee.","Do you play football every day?","Where do you live?"],"say":"Put the words in order! · Xếp các từ cho đúng nhé!"},
 {"t":"build","title":"🧩 Game: Build the sentence (to be)","sents":["He is at home now.","She isn't ready.","Are they students?","How is the test today?"]},
 {"t":"quick","title":"Try it! · Thử nào!","qs":[
  {"q":"She ___ like coffee. ☕","o":["don't","doesn't"],"a":1,"why":"She → doesn't + động từ nguyên mẫu."},
  {"q":"___ your sister play football every day? ⚽","o":["Do","Does"],"a":1,"why":"your sister = she → Does."},
  {"q":"Where ___ you live? 🏠","o":["do","does"],"a":0,"why":"you → do."}]},
 ex_items(E21,0,6,"U1E2a",vi="Bấm vào ô ……, chọn từ đúng · Tap the box and choose"),
 ex_items(E21,6,11,"U1E2b")
],endNote="Chặng 2 xong! Em biết đặt câu với Present Simple rồi.")

# ---------------- Stage 3 ----------------
stage(3,"s3.html","Adding -s / -es",170,[
 {"t":"teach","title":"Thêm -s / -es · Adding the ending","vi":"Với he / she / it, động từ thêm đuôi. Có 5 cách:","say":"Look! He, she and it need a tail! · Nhìn nè! He, she, it cần thêm đuôi!",
  "html":"<table><tr><th>Cách thêm</th><th>Ví dụ</th></tr>"
  f"<tr><td>Hầu hết động từ → <b>+s</b></td><td>work → work<b>s</b> · read → read<b>s</b> {sb('works, reads')}</td></tr>"
  f"<tr><td>Tận cùng <b>-s, -ss, -sh, -ch, -x, -o</b> → <b>+es</b></td><td>pass → pass<b>es</b> · wash → wash<b>es</b><br>watch → watch<b>es</b> · fix → fix<b>es</b> · go → go<b>es</b></td></tr>"
  f"<tr><td>Phụ âm + <b>y</b> → bỏ y, thêm <b>-ies</b></td><td>study → stud<b>ies</b> · try → tr<b>ies</b></td></tr>"
  f"<tr><td>Nguyên âm + <b>y</b> → giữ y, <b>+s</b></td><td>play → play<b>s</b> · enjoy → enjoy<b>s</b></td></tr>"
  f"<tr><td>Bất quy tắc ⭐</td><td>have → <b>has</b> · do → <b>does</b></td></tr></table>"},
 {"t":"sort","title":"🎮 Game: Spelling sorter","hint":"Chạm vào động từ, rồi chạm vào cách thêm đúng","buckets":[{"k":"s","t":"+ s","s":"đa số"},{"k":"es","t":"+ es","s":"s ss sh ch x o"},{"k":"ies","t":"y → ies","s":"phụ âm + y"},{"k":"ys","t":"+ s (giữ y)","s":"nguyên âm + y"},{"k":"irr","t":"⭐ đặc biệt","s":"phải nhớ"}],
  "items":[{"w":w,"k":k,"show":sh,"why":f"{w} → {sh}"} for w,k,sh in [("work","s","works"),("read","s","reads"),("play","ys","plays"),("enjoy","ys","enjoys"),("pass","es","passes"),("wash","es","washes"),("watch","es","watches"),("fix","es","fixes"),("go","es","goes"),("study","ies","studies"),("try","ies","tries"),("have","irr","has"),("do","irr","does")]]},
 {"t":"quick","title":"Try it! · Thử nào!","qs":[
  {"q":"study → He ___ English. 📚","o":["studys","studies","studyes"],"a":1,"why":"Phụ âm + y → ies."},
  {"q":"watch → She ___ TV. 📺","o":["watchs","watches"],"a":1,"why":"Tận cùng -ch → +es."},
  {"q":"have → My brother ___ a new bike. 🚲","o":["haves","has"],"a":1,"why":"have → has (đặc biệt)."}]}
],endNote="Chặng 3 xong! Em đã nhớ quy tắc thêm -s/-es.")

# ---------------- Stage 4 ----------------
r1=[0,8]; r2=[8,17]; r3=[17,25]
stage(4,"s4.html","Say it: /s/ /z/ /ɪz/",340,[
 {"t":"teach","title":"Đọc đuôi -s/-es · How to say it","vi":"Có 3 âm. Bấm 🔊 để nghe.","say":"Listen and repeat! · Nghe và đọc theo nhé!",
  "html":"<table><tr><th>Âm</th><th>Khi nào?</th><th>Ví dụ</th></tr>"
  f"<tr><td><b class='hl'>/s/</b></td><td>âm cuối là <b>p, t, k, f, θ</b> (âm vô thanh)</td><td>likes · stops · laughs {sb('likes, stops, laughs')}</td></tr>"
  f"<tr><td><b class='hl'>/z/</b></td><td>âm cuối là <b>nguyên âm</b> hoặc phụ âm hữu thanh</td><td>plays · reads · runs {sb('plays, reads, runs')}</td></tr>"
  f"<tr><td><b class='hl'>/ɪz/</b></td><td>âm cuối là <b>s, z, ʃ, ʒ, tʃ, dʒ</b></td><td>watches · washes · fixes {sb('watches, washes, fixes')}</td></tr></table>"},
 {"t":"sort","title":"🎮 Game: Sound sorter","hint":"Nghe từ, rồi chọn ô âm đúng","buckets":[{"k":"s","t":"/s/"},{"k":"z","t":"/z/"},{"k":"iz","t":"/ɪz/"}],
  "items":[{"w":(w[:-2]+"**es**" if w.endswith("es") and k=="iz" else w[:-1]+"**s**"),"k":k,"why":f"{w} → /{ {'s':'s','z':'z','iz':'ɪz'}[k] }/"} for w,k in [("likes","s"),("stops","s"),("laughs","s"),("plays","z"),("reads","z"),("runs","z"),("watches","iz"),("washes","iz"),("fixes","iz")]]},
 ex_items(E22,0,8,"U1E1a",vi="Chọn từ có đuôi gạch chân đọc KHÁC các từ còn lại · Pick the odd one out"),
 ex_items(E22,8,17,"U1E1b"),
 ex_items(E22,17,25,"U1E1c")
],endNote="Chặng 4 xong! Tai em đã phân biệt được /s/ /z/ /ɪz/.")
for st in stages[-1:]:
    for s in st["steps"]:
        if s.get("t")=="ex": s["pick"]=True

# ---------------- Stage 5 ----------------
sarah=[("go to school","🏫",[1,1,1,1,1,1,0],"usually"),("have breakfast","🍞",[1,1,1,1,1,1,1],"always"),("help her mom with housework","🧹",[1,1,1,1,1,0,0],"often"),("play sports with her friends","⚽",[0,0,1,0,0,1,0],"sometimes"),("eat out with her parents","🍽️",[0,0,0,0,0,0,1],"rarely / seldom"),("play online games","🎮",[0,0,0,0,0,0,0],"never")]
tbl="<table class='sarah'><tr><th>Sarah's week</th>"+"".join(f"<th class='c'>{d}</th>" for d in ["Mo","Tu","We","Th","Fr","Sa","Su"])+"<th>Adverb<br><span class='vi'>trạng từ</span></th></tr>"+"".join(f"<tr><td>{e} {a}</td>"+"".join(f"<td class='c'>{'✅' if x else '❌'}</td>" for x in d)+f"<td><b class='hl'>{adv}</b></td></tr>" for a,e,d,adv in sarah)+"</table>"
ladder="<div class='ladder'><div style='background:#22b35e'>always <span>7/7</span></div><div style='background:#5bb844'>usually <span>6/7</span></div><div style='background:#9bb52c'>often <span>5/7</span></div><div style='background:#e0a400'>sometimes <span>2/7</span></div><div style='background:#ef6a1a'>rarely / seldom <span>1/7</span></div><div style='background:#e0445e'>never <span>0/7</span></div></div>"
stage(5,"s5.html","How often? Story time",30,[
 {"t":"teach","title":"Trạng từ tần suất · Adverbs of frequency","vi":"Nói về mức độ thường xuyên. Nhìn tuần của Sarah:","say":"How often? · Bao lâu một lần?",
  "html":tbl+ladder+f"<p><b>Vị trí:</b></p><p>① Trước động từ thường: Sarah <b class='hl'>usually</b> goes to school by bus. {sb('Sarah usually goes to school by bus.')}</p><p>② Sau <b>to be</b>: She is <b class='hl'>always</b> late for school. {sb('She is always late for school.')}</p><p>③ Đầu câu hoặc cuối câu: <b class='hl'>Always</b>, my dad checks my homework. · They have English class <b class='hl'>on Mondays</b>.</p>",
  "tip":"💡 Cụm thời gian của Present Simple: <b>every day, every week, every morning, once / twice / three times a week, on weekends</b>."},
 {"t":"match","title":"🎮 Game: Sarah's week","hint":"Ghép hoạt động với trạng từ · Match the activity with the adverb","pairs":[["go to school (Mon–Sat)","usually"],["have breakfast (every day)","always"],["help her mom with housework (Mon–Fri)","often"],["play sports with her friends (Wed, Sat)","sometimes"],["eat out with her parents (Sun only)","rarely / seldom"],["play online games (no day)","never"]]},
 {"t":"quick","title":"Try it! · Thử nào!","qs":[
  {"q":"Where does <b>always</b> go?","o":["She always is late for school.","She is always late for school.","She is late always for school."],"a":1,"why":"Sau động từ to be."},
  {"q":"Where does <b>usually</b> go?","o":["Sarah usually goes to school by bus.","Sarah goes usually to school by bus."],"a":0,"why":"Trước động từ thường."}]},
 ex_paras(E23,0,1,"U1E3a",vi="Đọc truyện và điền động từ đúng dạng · Read and fill in (1/4)"),
 ex_paras(E23,1,2,"U1E3b",vi="(2/4)"),
 ex_paras(E23,2,3,"U1E3c",vi="(3/4)"),
 ex_paras(E23,3,5,"U1E3d",vi="(4/4)")
],endNote="Chặng 5 xong! Em đã đọc và viết được cả câu chuyện ngày của người nông dân 👨‍🌾")

# ---------------- Stage 6 ----------------
stage(6,"s6.html","Present Continuous",280,[
 {"t":"teach","title":"Present Continuous · Hiện tại tiếp diễn","vi":"5 cách dùng. Bấm từng thẻ.","say":"Now, a new tense! · Bây giờ học thì mới nhé!",
  "cards":[
   {"em":"⏱️","t":"Happening now","vi":"đang xảy ra lúc nói","ex":"She **is looking** for a better job."},
   {"em":"⛺","t":"Temporary","vi":"tạm thời","ex":"We **are staying** in a tent **at present**."},
   {"em":"📅","t":"Fixed plan","vi":"kế hoạch đã sắp xếp (tương lai gần)","ex":"The Browns **are visiting** us **tonight**."},
   {"em":"📈","t":"Changing","vi":"đang thay đổi dần","ex":"His English **is getting** better."},
   {"em":"😤","t":"Always… (annoying)","vi":"hay làm phiền, khó chịu","ex":"She **is always interrupting** me."}]},
 {"t":"teach","title":"Cách đặt câu · Forms","say":"Now, let's build sentences! · Bây giờ cùng đặt câu nhé!",
  "html":f"<table><tr><td><b>＋</b></td><td><span class='f'>S + am/is/are + V-ing</span></td><td>I am doing my homework now. {sb('I am doing my homework now.')}</td></tr><tr><td><b>－</b></td><td><span class='f'>S + am/is/are + not + V-ing</span></td><td>We aren't studying math today. {sb('We are not studying math today.')}</td></tr><tr><td><b>？</b></td><td><span class='f'>Am/Is/Are + S + V-ing?</span></td><td>Are you working now? {sb('Are you working now?')}</td></tr><tr><td><b>Wh?</b></td><td><span class='f'>Wh + am/is/are + S + V-ing?</span></td><td>Why are they talking so loudly? {sb('Why are they talking so loudly?')}</td></tr></table>",
  "tip":"💡 <b>Dấu hiệu:</b> <b>now, right now, at the moment, at present, these days, this week, today, tonight, Look! Listen!</b>"},
 {"t":"build","title":"🧩 Game: Build the sentence","sents":["I am doing my homework now.","We aren't studying math today.","Are you working now?","Why are they talking so loudly?"]},
 {"t":"sort","title":"🎮 Game: Signal sorter","hint":"Từ chỉ thời gian gọi thì nào?","buckets":[{"k":"ps","t":"Present Simple","s":"thói quen · sự thật"},{"k":"pc","t":"Present Continuous","s":"bây giờ · dạo này · kế hoạch"}],
  "items":[{"w":w,"k":k,"why":("→ Present Simple" if k=="ps" else "→ Present Continuous")} for w,k in [("every day","ps"),("every morning","ps"),("twice a week","ps"),("on weekends","ps"),("now","pc"),("right now","pc"),("at the moment","pc"),("these days","pc"),("this week","pc"),("Look!","pc"),("Listen!","pc"),("tonight","pc")]]},
 ex_items(E31,0,3,"U1P1a",vi="Chia động từ trong ngoặc (hiện tại đơn hoặc tiếp diễn) · Fill in the verb"),
 ex_items(E31,3,6,"U1P1b")
],endNote="Chặng 6 xong! Em phân biệt được 'thường xuyên' và 'đang xảy ra' rồi.")

# ---------------- Stage 7 ----------------
stage(7,"s7.html","Stative verbs",120,[
 {"t":"teach","title":"Stative verbs · Động từ chỉ trạng thái","vi":"Động từ chỉ suy nghĩ, cảm xúc, giác quan, sở hữu — thường KHÔNG thêm -ing.","say":"Careful! Some verbs stay simple! · Cẩn thận! Có động từ không thêm -ing!",
  "html":"<div class='tip'>✔ I <b>know</b> the answer now. &nbsp; ✘ I <s>am knowing</s> the answer now.</div><table><tr><td>💭 <b>Thoughts</b></td><td>agree · believe · doubt · forget · remember · imagine · know · wish · understand</td></tr><tr><td>❤️ <b>Feelings</b></td><td>love · hate · like · dislike · prefer · want · care</td></tr><tr><td>👀 <b>Senses</b></td><td>be · seem · hear · see · taste · look · smell · feel</td></tr><tr><td>🎒 <b>Possession</b></td><td>have · belong · own · weigh · contain · include</td></tr></table>"},
 {"t":"sort","title":"🎮 Game: Which family?","hint":"Chọn nhóm cho mỗi động từ","buckets":[{"k":"th","t":"💭 Thoughts"},{"k":"fe","t":"❤️ Feelings"},{"k":"se","t":"👀 Senses"},{"k":"po","t":"🎒 Possession"}],
  "items":[{"w":w,"k":k,"why":"Stative — không thêm -ing!"} for w,k in [("believe","th"),("understand","th"),("remember","th"),("love","fe"),("prefer","fe"),("dislike","fe"),("hear","se"),("smell","se"),("seem","se"),("own","po"),("belong","po"),("contain","po")]]},
 {"t":"teach","title":"Một động từ, hai nghĩa · Same verb, two meanings","vi":"Một số động từ vừa là stative vừa là hành động.","say":"Look at the red words! · Nhìn các từ màu đỏ nhé!",
  "html":f"<table><tr><th>Verb</th><th>Present Simple (state)</th><th>Present Continuous (action)</th></tr><tr><td><b class='hl'>think</b></td><td>I <b class='hl'>think</b> he's Italian. (= believe)</td><td>Tom is <b class='hl'>thinking</b> of moving. (= considering)</td></tr><tr><td><b class='hl'>look</b></td><td>Katie <b class='hl'>looks</b> happy. (= seems)</td><td>They are <b class='hl'>looking</b> at paintings.</td></tr><tr><td><b class='hl'>see</b></td><td>You can <b class='hl'>see</b> the sea.</td><td>Sam is <b class='hl'>seeing</b> his friends. (= meeting)</td></tr><tr><td><b class='hl'>have</b></td><td>Derek <b class='hl'>has</b> a new car. (= owns)</td><td>We are <b class='hl'>having</b> dinner. (= eating)</td></tr><tr><td><b class='hl'>taste</b></td><td>This pie <b class='hl'>tastes</b> good.</td><td>Paul is <b class='hl'>tasting</b> the soup. (= trying)</td></tr></table>"},
 {"t":"match","title":"🎮 Game: Same verb, two meanings","hint":"Ghép câu với nghĩa của động từ đỏ","pairs":[["I **think** he's Italian.","**think** = believe (tin rằng)"],["Tom is **thinking** of moving house.","**thinking** = considering (đang cân nhắc)"],["Katie **looks** happy.","**looks** = seems (trông có vẻ)"],["They are **looking** at the paintings.","**looking** at = nhìn ngắm"],["Sam is **seeing** his friends tonight.","**seeing** = meeting (gặp gỡ)"],["Derek **has** a new car.","**has** = owns (có, sở hữu)"],["We are **having** dinner at 8.","**having** dinner = eating (đang ăn)"],["Paul is **tasting** the soup.","**tasting** = trying (nếm thử)"]]},
 {"t":"quick","title":"Try it! · Thử nào!","qs":[
  {"q":"I ___ he's Italian. (= tôi tin rằng)","o":["think","am thinking"],"a":0,"why":"Ý kiến → stative → không -ing."},
  {"q":"Tom ___ of moving house. (= đang cân nhắc)","o":["thinks","is thinking"],"a":1,"why":"Hành động → có thể -ing."},
  {"q":"We ___ dinner at 8 o'clock. (= đang ăn)","o":["have","are having"],"a":1,"why":"have dinner = ăn (hành động)."}]}
],endNote="Chặng 7 xong! Em biết động từ nào không thêm -ing rồi.")

# ---------------- Stage 8 ----------------
stage(8,"s8.html","Mix it up!",45,[
 {"t":"teach","title":"So sánh hai thì · Which tense?","vi":"Nhìn dấu hiệu để chọn thì đúng.","say":"Be a signal detective! · Làm thám tử tìm dấu hiệu nào!",
  "html":"<table><tr><th></th><th class='ps'>Present Simple</th><th class='pc'>Present Continuous</th></tr><tr><td><b>Dùng</b></td><td>thói quen · sự thật · lịch trình · việc lâu dài</td><td>đang xảy ra · tạm thời · kế hoạch · đang thay đổi</td></tr><tr><td><b>Công thức</b></td><td>V(s/es) · do/does + V</td><td>am/is/are + V-ing</td></tr><tr><td><b>Dấu hiệu</b></td><td>every day · usually · twice a week · on weekends</td><td>now · at the moment · these days · Look! · tonight</td></tr><tr><td><b>Lưu ý</b></td><td colspan='2' class='st2'>Stative verbs (know, like, want, have…) → dùng Present Simple, không thêm -ing.</td></tr></table>"},
 {"t":"quick","title":"🔍 Signal detective","qs":[
  {"q":"My mom usually ___ dinner for us. 🍲","o":["cooks","is cooking"],"a":0,"why":"usually → thói quen."},
  {"q":"Look! The children ___ in the garden. 🌳","o":["play","are playing"],"a":1,"why":"Look! → đang xảy ra."},
  {"q":"I ___ you are right. (stative)","o":["believe","am believing"],"a":0,"why":"believe là stative."}]},
 ex_paras(E32,0,3,"U1P2a",vi="Thư của Wendy (1/2) · Chia động từ trong ngoặc"),
 ex_paras(E32,3,8,"U1P2b",vi="(2/2)"),
 ex_items(E33,0,4,"U1P3a",vi="Chia động từ: hiện tại đơn hay tiếp diễn? (1/2)"),
 ex_items(E33,4,7,"U1P3b",vi="(2/2)")
],endNote="Chặng 8 xong! Sẵn sàng cho Unit Test rồi 🎓")

# ---------------- Unit Test ----------------
T=[("S2","My father ___ as a doctor.",["work","works"],1,"he/she/it + V-s."),
("S2","I ___ like coffee.",["don't","doesn't"],0,"I → don't."),
("S2","___ you play football every day?",["Do","Does"],0,"you → Do."),
("S2","Where ___ you live?",["do","does"],0,"you → do."),
("S3","study → She ___ hard.",["studys","studies"],1,"Phụ âm + y → ies."),
("S4","Which word ends with the sound /ɪz/?",["likes","plays","watches"],2,"watches → /ɪz/."),
("S5","She ___ late for school.",["always is","is always","is late always"],1,"Trạng từ đứng sau to be."),
("S1","“The train leaves at 6:30 a.m.” is a ...",["timetable (lịch trình)","happening now (đang xảy ra)"],0,"Lịch trình dùng Present Simple."),
("S6","I am ___ my homework now.",["do","doing"],1,"am + V-ing."),
("S6","We ___ studying math today.",["aren't","don't"],0,"are not + V-ing."),
("S6","___ you working now?",["Do","Are"],1,"Are you + V-ing?"),
("S6","Why ___ they talking so loudly?",["are","do"],0,"Why are they + V-ing?"),
("S6","The Browns ___ us tonight. (kế hoạch đã sắp xếp)",["visit","are visiting"],1,"Kế hoạch tương lai gần → Present Continuous."),
("S6","Which words tell us Present Continuous?",["every day","at the moment","on weekends"],1,"at the moment = bây giờ."),
("S7","I ___ he's Italian.",["think","am thinking"],0,"think = believe (stative)."),
("S7","Tom ___ of moving house. (= đang cân nhắc)",["thinks","is thinking"],1,"Hành động → -ing."),
("S7","Which verb is NOT usually used with -ing?",["play","know","eat"],1,"know là stative."),
("S8","Mathematics ___ my favorite subject.",["is","are"],0,"Mathematics = số ít → is."),
("S8","Normally, my mom cooks dinner, but today we ___ because she's busy.",["eat out","are eating out"],1,"today → đang/tạm thời → -ing."),
("S8","He usually sleeps eight hours, but these days he ___ up late.",["stays","is staying"],1,"these days → Present Continuous.")]
steps=[{"t":"test","no":i+1,"of":len(T),"taskId":"U1TEST","pass":16,"say":"Unit Test! Take a deep breath · Bài kiểm tra! Hít thở sâu nào!" if i==0 else "You can do it! · Em làm được!","q":{"cat":"Stage "+c[1:],"q":q,"o":o,"a":a,"why":w}} for i,(c,q,o,a,w) in enumerate(T)]
stage(9,"test.html","Unit 1 Test",0,steps,**{"pass":16},endTitle="Unit 1 Test complete!",endNote="Đạt từ 16/20 trở lên là đạt. Chặng nào sai nhiều thì quay lại ôn nhé!")

meta=[]
for st in stages:
    spec={"accent":st["no"]-1,"badge":("Test" if st["no"]==9 else f"Stage {st['no']}"),"title":st["title"],"hue":st["hue"],"steps":st["steps"],"endNote":st.get("endNote"),"endTitle":st.get("endTitle")}
    if "pass" in st: spec["pass"]=st["pass"]
    # bài ex cắt nhỏ: truyền cờ pickMode không cần thiết
    open(f"{OUT}/{st['file']}","w").write(HEAD%(st["title"],json.dumps(spec,ensure_ascii=False)))
    nm=("Unit Test" if st["no"]==9 else f"Stage {st['no']}")
    meta.append([st["file"],f"Unit 1 – {nm} · {st['title']}",nm,"grammar"])
json.dump({"unit":"Unit 1: Present Simple and Present Continuous","lessons":meta},open("content/stages.json","w"),ensure_ascii=False,indent=1)
print(len(stages),"stages;",sum(len(s["steps"]) for s in stages),"steps")
