# Unit 3 – Used to / Be used to / Get used to: 9 chặng + Unit Test (bài tập nguyên văn sách trang 25–32).
import json
OUT="public/web/hsg6"
HEAD='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s</title><link rel="stylesheet" href="kids.css"></head><body><div id="app"></div><script src="bridge.js"></script><script src="kids.js"></script><script>KIDS(%s)</script></body></html>'
def sb(t): return f'<span class="sb" data-say="{t}">🔊</span>'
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

# ---------- dữ liệu bài tập ----------
# Ex1 (tr.27): khoanh dạng đúng -> chọn từ kéo thả
def S(pre,o,a,post): return [[pre,{"sel":o,"a":a},post]]
E1=[S("I used to ",["play","playing"],0," hide-and-seek in the park."),S("My dad is used to ",["drive","driving"],1," in heavy rain."),S("She didn't ",["use","used"],0," to have long hair."),
S("We are getting used to ",["wear","wearing"],1," our new uniforms."),S("Did you ",["use","used"],0," to believe in ghosts?"),S("They are used to ",["eat","eating"],1," with chopsticks now."),
S("My brother used to ",["be","being"],0," afraid of the dark."),S("I am slowly getting used to the ",["noise","noisy"],0," in the city."),S("My brother used to ",["watch","watching"],0," cartoons every morning."),S("My mom is used to ",["cook","cooking"],1," dinner for the whole family.")]
# Ex2 (tr.27-28): ghép nghĩa A/B/C
EX2=[("In ancient times, people used to think differently about the human body.",0),("When I was a child, I used to ride my bike to Grandma's house.",0),("My sister used to go to the swimming pool often as a child.",0),("Sandra used to go to the store every Sunday.",0),("My father used to play games with his friends many years ago.",0),
("Have you ever lived in a big city before? – No, but I'm sure I will get used to it.",1),("Do you know that girl? – Yes, we used to go to the same school.",0),("Mr. Miller looks different now, doesn't he? – Yes. He used to wear glasses and have a moustache.",0),("Do they find it difficult living in Switzerland? – Yes, they haven't got used to the cold yet.",1),("Why do you look so tired? – Well, I am not used to waking up so early.",1)]
E2=[[[t],[{"rad":["A","B","C"],"a":a}]] for t,a in EX2]
# Ex3 (tr.28): nhật ký của Toby – T/F
DIARY="<b>TOBY'S DIARY – DAY 365 ON MARS</b><br>Hello, Earth! My name is Toby. Can you believe I have lived on Mars for one year? Life here is very strange compared to Earth. Before we moved here, I used to play soccer on soft green grass every Sunday. But on Mars, there is no grass, only red dust. We didn't use to wear heavy suits to go outside on Earth, but here, we must wear spacesuits every time we leave the base. It takes 20 minutes just to put them on! At first, the gravity was the hardest part. I couldn't get used to floating in the air. I bumped my head on the ceiling many times. But now, I am slowly getting used to jumping like a kangaroo. It is actually fun to jump 3 meters high! My mom is a chef. In the beginning, she hated the food here. But now, she is used to cooking with dry “space packets” instead of fresh meat. However, my dad still struggles. He can't get used to sleeping in a pod. He misses his big bed on Earth. Do I miss Earth? A little. But I am used to the quiet life here now. Plus, the view of the stars is amazing!"
TF=[("On Earth, Toby used to play soccer on red dust.",1),("Toby didn't use to wear special clothes to go outside when he lived on Earth.",0),("Toby has finished learning how to move in gravity; he never bumps his head now.",1),("Toby's mom finds cooking with space packets normal and easy now.",0),("Toby's dad has got used to sleeping in the pod on Mars.",1),("Toby feels familiar and comfortable with the quiet environment on Mars.",0)]
E3=[[[t],[{"rad":["T","F"],"a":a}]] for t,a in TF]
# Ex4 (tr.29): chọn nghĩa tốt nhất
M4=[("She used to live alone.","A. She lives alone now.","B. She lived alone before.",1),("He is used to the noise.","A. The noise is new to him.","B. The noise is not a problem.",1),("They are getting used to online classes.","A. They are already comfortable.","B. They are becoming comfortable.",1),
("I didn't use to like coffee.","A. I like coffee now.","B. I never liked coffee.",0),("She isn't used to speaking English.","A. She is familiar with it.","B. She is not familiar with it.",1),("He is getting used to waking up early.","A. The process is happening.","B. The process is finished.",0),
("We used to drive to school.","A. We drive now.","B. We drove in the past.",1),("I am used to working under pressure.","A. It is difficult for me.","B. It is normal for me.",1)]
E4=[MENU(s,[a,b],k) for s,a,b,k in M4]
# Ex5 (tr.29-30): used to / be used to / get used to + động từ
E5=[
 [["My friends are good bikers. They ",B(["are used to riding","'re used to riding"],"ride")," long distances because they do it all the time."]],
 [["To get ready for the ride, I had to make lifestyle changes. I ",B("used to be","be")," a little overweight."]],
 [["First, I went on a diet. I ",B("used to eat","eat")," a lot of meat, but now I eat mostly vegetables and fish."]],
 [["I decided to get more exercise. I ",B("used to take","take")," the bus to work every day, but then I started riding my bike."]],
 [["Riding 50 miles was hard, but eventually, I ",B(["got used to riding","got used to ride"][:1],"ride")," such long distances."]],
 [["California is mountainous. I ",B(["am not used to riding","'m not used to riding","am not used to ride"][:2],"not / ride")," a bike in the mountains, so I think it's going to be hard for me."]],
 [["Bill Gates has been helping people for a long time. He ",B(["is used to giving","'s used to giving"],"give")," away a lot of money."]],
 [["Although Dawson had a lot of money, he ",B("was used to driving","drive")," his old car, so it wasn't a problem for him."]],
 [["I like my volunteer job, but I ",B(["am not used to working","'m not used to working","didn't use to work"],"not / work")," on the weekend. I prefer to relax."]],
 [["I am from Thailand, where we always ride on the left side. I ",B(["haven't got used to riding","have not got used to riding","haven't gotten used to riding","am not used to riding","'m not used to riding"],"not / ride")," on the right side yet."]],
 [["At first, I couldn't ",B("get used to living","live")," in Alaska. It was freezing!"]],
 [["I didn't ",B("use to think","think")," that one person could make a difference, but I was wrong."]]]
# Ex6 (tr.30): câu chuyện của Min
P6=[["“Hi, I'm Min. I just moved from the countryside to the big city, and everything is so different! In my old village, life was slow. I ",I(1,"used to ride","ride")," a buffalo to the field every afternoon. It was very quiet there; I ",I(2,["didn't use to hear","did not use to hear"],"not / hear")," car horns or sirens at night."],
["Now in the city, the traffic is crazy. I am slowly ",I(3,"getting used to crossing","cross")," the busy streets, but I still feel scared. School is difficult, too. My new classmates ",I(4,"are used to using","use")," tablets and laptops for studying, but I feel clumsy because I only used paper books before. I am trying to ",I(5,"get used to typing","type")," fast like them."],
["Luckily, my cousin lives here. He has been here for five years, so he ",I(6,["is used to taking","'s used to taking"],"take")," the noisy subway every day without any problem. At home, I miss my big garden because I ",I(7,"used to play","play")," outside freely. Now, I have to ",I(8,"get used to living","live")," in a small apartment on the 10th floor. To be honest, I can't ",I(9,"get used to sleeping","sleep")," with the city noise yet. Do you think I can ever ",I(10,"get used to speaking","speak")," with a cool city accent?”"]]
# Ex7 (tr.30-31): viết lại câu
def RW(a,pre,ans): return [[a],["→ "+pre+" ",B(ans)]]
E7=[RW("I was shy in the past.","I used",["to be shy","to be shy in the past"]),
RW("She feels comfortable with public speaking.","She is",["used to public speaking","used to speaking in public","used to speaking in front of people"]),
RW("He is becoming familiar with his new job.","He is getting",["used to his new job"]),
RW("We didn't like online classes before.","We didn't use",["to like online classes","to like online classes before"]),
RW("I feel comfortable waking up early.","I am",["used to waking up early","used to getting up early"]),
RW("She is slowly becoming familiar with city life.","She is",["slowly getting used to city life","getting used to city life","slowly getting used to living in the city"]),
RW("They played here when they were children.","They",["used to play here when they were children","used to play here"]),
RW("He isn't familiar with group work.","He isn't",["used to group work","used to working in a group","used to working in groups","used to working with a group"]),
RW("Wearing contact lenses is still strange for him, but he is trying.","He is getting",["used to wearing contact lenses","used to wearing contacts"])]
# Ex8 (tr.31): tìm lỗi
E8=[FX("I am used to wear glasses, but I had surgery last year.",[(["am","used"],["used"]),(["wear"],["wearing"]),(["am","used","to","wear"],["used to wear"])]),
FX("I used to play tennis every Sunday; we still enjoy our matches very much.",[(["used","to","play"],["play","am used to playing"]),(["used","to"],["am used to","used to"])]),
FX("My grandmother is finally used to answer video calls on her new iPad.",[(["is","used","to","answer"],["has got used to answering","has gotten used to answering","got used to answering","is used to answering"]),(["answer"],["answering"]),(["is","used"],["got used","has got used"])]),
FX("I am used to go to the beach every summer when I was a child.",[(["am","used","to","go"],["used to go"]),(["am","used"],["used"])]),
FX("It took me a long time to get used living in a noisy apartment.",[(["used"],["used to"]),(["used","living"],["used to living"])]),
FX("Did you used to have a collection of Pokémon cards?",[(["used"],["use"])]),
FX("The students are not used to be quiet in the library.",[(["be"],["being"]),(["be","quiet"],["being quiet"])])]
# Ex9 (tr.31-32): chọn câu cùng nghĩa
M9=[("A superhero is new to her powers and sometimes makes mistakes.","A. She is used to controlling her powers.","B. She is getting used to controlling her powers.",1),
("You moved to a new house yesterday. The bed feels strange.","A. I am getting used to the new bed.","B. I used to like the new bed.",0),
("A man works with dangerous animals every day and feels calm doing it.","A. He is used to working with dangerous animals.","B. He is getting used to working with dangerous animals.",0),
("Astronauts have just arrived in space and are learning how to sleep there.","A. They are used to sleeping in space.","B. They are getting used to sleeping in space.",1),
("The new shoes hurt my feet, but I'm trying to wear them.","A. I am getting used to my new shoes.","B. I used to wear my new shoes.",0),
("Grandma doesn't find using an iPad difficult anymore.","A. She used to use an iPad.","B. She is used to using an iPad.",1),
("You have lived near a train station for a long time, and the noise doesn't bother you now.","A. I am used to the noise from the trains.","B. I get used to the noise from the trains.",0),
("You believed something untrue when you were younger, but you don't believe it now.","A. I used to believe it.","B. I am used to believing it.",0)]
E9=[MENU(s,[a,b],k) for s,a,b,k in M9]
# Ex10 (tr.32): nối vấn đề – lời đáp
PR=[("“I just got braces on my teeth. It hurts so much!”","E. “You'll get used to them in a week.”"),("“Why doesn't Grandpa know how to use Netflix?”","D. “Because he isn't used to modern technology.”"),("“I feel sad because I don't see my old friends anymore.”","C. “You used to see them every day, but now things change.”"),("“Wow, you are so good at using chopsticks!”","G. “Thanks! I am used to eating Asian food.”"),("“I can't sleep because the neighbors are singing karaoke.”","A. “Maybe you should get used to wearing earplugs!”"),("“This new video game is too fast for me!”","H. “You'll get used to the speed after a few levels.”"),("“Why is the room so messy?”","F. “We didn't use to have so many toys on the floor!”"),("“Do you want to play with Legos?”","B. “No thanks, I used to play with them, but not anymore.”")]

# ---------- các chặng ----------
tbl=lambda rows:"<table><tr><th>Form<br><span class='vi'>công thức</span></th><th>Example<br><span class='vi'>ví dụ</span></th></tr>"+"".join(f"<tr><td><b>{a}</b> <span class='f'>{f}</span></td><td>{e} {sb(e.replace(chr(39),''))}</td></tr>" for a,f,e in rows)+"</table>"
stage(1,"u3s1.html","Used to (past habits)",[
 {"t":"teach","title":"Used to · Đã từng","vi":"Một thói quen hoặc trạng thái trong quá khứ, bây giờ KHÔNG còn nữa.","say":"Let's meet used to! · Làm quen với used to nào!",
  "html":f"<div class='tip'>🛏️ <i>I <b class='hl'>used to sleep</b> until 8 a.m. <b class='hl'>in the summer</b>.</i> {sb('I used to sleep until 8 a.m. in the summer.')}<br><span class='vi'>Mùa hè em từng ngủ đến 8 giờ (bây giờ thì không).</span></div>"+tbl([("＋","S + used to + V","He used to smoke a lot."),("－","S + didn't + use to + V","I didn't use to like vegetables."),("？","Did + S + use to + V?","Did you use to play soccer here?")]),
  "tip":"💡 <b>Nhớ nhanh:</b> used to + <b>động từ nguyên mẫu</b> (V). Sau <b>didn't / Did</b> thì dùng <b>use to</b> (không có d)."},
 {"t":"build","title":"🧩 Game: Build the sentence","say":"Put the words in order! · Xếp các từ cho đúng nhé!","sents":["He used to smoke a lot.","I didn't use to like vegetables.","Did you use to play soccer here?"]},
 {"t":"quick","title":"Try it! · Thử nào!","qs":[
  {"q":"He ___ smoke a lot. (bây giờ không còn nữa) 🚬","o":["used to","is used to"],"a":0,"why":"Thói quen quá khứ → used to + V."},
  {"q":"I didn't ___ like vegetables. 🥦","o":["use to","used to"],"a":0,"why":"Sau didn't → use to (không d)."},
  {"q":"Did you ___ play soccer here? ⚽","o":["use to","used to"],"a":0,"why":"Sau Did → use to."}]}
],endNote="Chặng 1 xong! Em biết used to nói về thói quen trong quá khứ.")

stage(2,"u3s2.html","Be used to (familiar)",[
 {"t":"teach","title":"Be used to · Đã quen với","vi":"Ai đó đã quen / thấy thoải mái với điều gì (BÂY GIỜ).","say":"Now, be used to! · Bây giờ là be used to!",
  "html":f"<div class='tip'>⏰ <i><b class='hl'>Now</b>, I <b class='hl'>am used to</b> my new alarm clock.</i> {sb('Now, I am used to my new alarm clock.')}<br><span class='vi'>Bây giờ em đã quen với chiếc đồng hồ báo thức mới.</span></div>"+tbl([("＋","S + be + used to + V-ing / N","I am used to getting up early."),("－","S + be not + used to + V-ing / N","She isn't used to the cold weather."),("？","Be + S + used to + V-ing / N?","Are you used to online classes?")]),
  "tip":"💡 <b>Nhớ nhanh:</b> be used to + <b>V-ing</b> hoặc <b>danh từ</b>. Có <b>be</b> (am/is/are) và phải có <b>-ing</b>!"},
 {"t":"build","title":"🧩 Game: Build the sentence","sents":["I am used to getting up early.","She isn't used to the cold weather.","Are you used to online classes?"]},
 {"t":"quick","title":"Try it! · Thử nào!","qs":[
  {"q":"I am used to ___ up early. ⏰","o":["get","getting"],"a":1,"why":"be used to + V-ing."},
  {"q":"She isn't used to the cold ___. ❄️","o":["weather","weathering"],"a":0,"why":"be used to + danh từ (N)."},
  {"q":"___ you used to online classes? 💻","o":["Are","Do"],"a":0,"why":"Câu hỏi: Be + S + used to…"}]}
],endNote="Chặng 2 xong! Em biết be used to nghĩa là đã quen.")

stage(3,"u3s3.html","Get used to (becoming familiar)",[
 {"t":"teach","title":"Get used to · Dần quen với","vi":"QUÁ TRÌNH dần trở nên quen / thoải mái với điều gì.","say":"Getting used to something! · Đang dần quen với điều gì đó!",
  "html":f"<div class='tip'>🌅 <i>I <b class='hl'>am getting used to</b> waking up early for school.</i> {sb('I am getting used to waking up early for school.')}<br><span class='vi'>Em đang dần quen với việc dậy sớm đi học.</span></div>"+tbl([("＋","S + get + used to + V-ing / N","I am getting used to wearing braces on my teeth."),("－","S + auxiliary verb + not get used to + V-ing / N","The new student can't get used to the noisy class."),("？","Auxiliary verb + S + get used to + V-ing / N?","Have you got used to using an iphone yet?")]),
  "tip":"💡 <b>Nhớ nhanh:</b> get used to = <b>đang / sẽ dần quen</b>. Cũng theo sau là <b>V-ing</b> hoặc <b>danh từ</b>."},
 {"t":"build","title":"🧩 Game: Build the sentence","sents":["I am getting used to wearing braces on my teeth.","The new student can't get used to the noisy class.","Have you got used to using an iphone yet?"]},
 {"t":"quick","title":"Try it! · Thử nào!","qs":[
  {"q":"I am getting used to ___ braces on my teeth. 😁","o":["wear","wearing"],"a":1,"why":"get used to + V-ing."},
  {"q":"The new student can't get used to the noisy ___. 🏫","o":["class","classing"],"a":0,"why":"get used to + danh từ."},
  {"q":"Have you got used to ___ an iphone yet? 📱","o":["use","using"],"a":1,"why":"get used to + V-ing."}]}
],endNote="Chặng 3 xong! Em biết get used to nghĩa là dần quen.")

stage(4,"u3s4.html","Compare the three",[
 {"t":"teach","title":"3 cấu trúc · 3 structures","vi":"So sánh để không bị nhầm.","say":"Which one is it? · Đây là cấu trúc nào?",
  "html":"<table><tr><th>Usage<br><span class='vi'>cách dùng</span></th><th class='ps'>Used to + V</th><th class='pc'>Be used to + V-ing/N</th><th class='st2'>Get used to + V-ing/N</th></tr><tr><td><b>Nghĩa</b></td><td>Đã từng</td><td>Đã quen với</td><td>Dần quen với</td></tr><tr><td><b>Usage</b></td><td>Thói quen / trạng thái trong quá khứ</td><td>Sự quen thuộc</td><td>Quá trình thích nghi</td></tr><tr><td><b>Ví dụ</b></td><td>I used to sleep until 8 a.m. in the summer.</td><td>Now, I am used to my new alarm clock.</td><td>I am getting used to waking up early for school.</td></tr></table>"},
 {"t":"sort","title":"🎮 Game: Which structure?","hint":"Chạm vào câu, rồi chọn cấu trúc đúng","say":"Sort the sentences! · Phân loại các câu nhé!",
  "buckets":[{"k":"u","t":"used to + V","s":"đã từng"},{"k":"b","t":"be used to + V-ing","s":"đã quen"},{"k":"g","t":"get used to + V-ing","s":"dần quen"}],
  "items":[{"w":w,"k":k,"why":"→ "+{"u":"used to (đã từng)","b":"be used to (đã quen)","g":"get used to (dần quen)"}[k]} for w,k in [("He **used to** smoke a lot.","u"),("I didn't **use to** like vegetables.","u"),("Did you **use to** play soccer here?","u"),("I **am used to** getting up early.","b"),("She **isn't used to** the cold weather.","b"),("**Are** you **used to** online classes?","b"),("I **am getting used to** wearing braces on my teeth.","g"),("The new student **can't get used to** the noisy class.","g"),("Have you **got used to** using an iphone yet?","g")]]},
 exl("Exercise 1","Circle the correct verb form.","U3E1a",E1,0,5,vi="Kéo từ vào ô hoặc chạm vào từ · Drag a word into the box (1/2)"),
 exl("Exercise 1","Circle the correct verb form.","U3E1b",E1,5,10,vi="(2/2)"),
 exl("Exercise 2","Match each sentence (1 – 10) with its meaning (A – C).","U3E2a",E2,0,5,vi="A. Đúng trong quá khứ, bây giờ không còn · B. Bây giờ còn khó nhưng đang dễ dần · C. Bây giờ thấy bình thường. (1/2)"),
 exl("Exercise 2","Match each sentence (1 – 10) with its meaning (A – C).","U3E2b",E2,5,10,vi="A. Đúng trong quá khứ, bây giờ không còn · B. Bây giờ còn khó nhưng đang dễ dần · C. Bây giờ thấy bình thường. (2/2)")
],endNote="Chặng 4 xong! Em đã phân biệt được 3 cấu trúc.")

stage(5,"u3s5.html","Toby's diary on Mars",[
 {"t":"teach","title":"Toby's diary · Nhật ký của Toby trên sao Hỏa","vi":"Đọc nhật ký rồi làm bài Đúng/Sai và chọn nghĩa.","say":"Let's read Toby's diary! · Cùng đọc nhật ký của Toby!","html":"<p style='font-size:60px;text-align:center;margin:4px'>🚀🔴👦</p><div class='tip'>🔎 <b>Mẹo:</b> tìm <b>used to</b> (quá khứ), <b>is / am used to</b> (đã quen), <b>get used to</b> (dần quen) trong bài.</div>"},
 exl("Exercise 3","Read the diary entry of Toby, a boy living on Mars in the year 2050. Then, read the statements below and write T (True) or F (False).","U3E3",E3,0,6,vi="Đọc nhật ký, chọn T (đúng) hoặc F (sai) · Read, then choose T or F",intro=DIARY),
 exl("Exercise 4","Choose the best meaning.","U3E4a",E4,0,4,vi="Chọn nghĩa đúng nhất · Choose the best meaning (1/2)"),
 exl("Exercise 4","Choose the best meaning.","U3E4b",E4,4,8,vi="(2/2)")
],endNote="Chặng 5 xong! Em đã đọc nhật ký sao Hỏa 🚀")

stage(6,"u3s6.html","Fill it in: Bikers",[
 {"t":"teach","title":"Fill it in · Điền cấu trúc đúng","vi":"Chọn used to / be used to / get used to rồi chia với động từ trong ngoặc.","say":"Choose the right structure! · Chọn đúng cấu trúc nhé!","html":"<div class='tip'>🧠 <b>Hỏi 3 câu:</b><br>① Việc này là <b>quá khứ, bây giờ không còn</b>? → <b>used to + V</b><br>② Bây giờ em <b>đã quen</b>? → <b>be used to + V-ing</b><br>③ Em <b>đang / đã dần quen</b>? → <b>get used to + V-ing</b></div>"},
 exl("Exercise 5","Complete the sentences using the correct form of used to / be used to / get used to and the verbs in brackets.","U3E5a",E5,0,4,vi="(1/3)"),
 exl("Exercise 5","Complete the sentences using the correct form of used to / be used to / get used to and the verbs in brackets.","U3E5b",E5,4,8,vi="(2/3)"),
 exl("Exercise 5","Complete the sentences using the correct form of used to / be used to / get used to and the verbs in brackets.","U3E5c",E5,8,12,vi="(3/3)")
],endNote="Chặng 6 xong! Em đã chọn đúng cấu trúc cho từng câu.")

stage(7,"u3s7.html","Min moves to the city",[
 {"t":"teach","title":"Min's story · Câu chuyện của Min","vi":"Một bạn nhỏ chuyển từ làng lên thành phố.","say":"Let's read Min's story! · Cùng đọc chuyện của Min!","html":"<p style='font-size:60px;text-align:center;margin:4px'>🐃🏙️🚇</p><div class='tip'>💡 Min kể về làng cũ (đã từng) và thành phố mới (đang dần quen).</div>"},
 exp("Exercise 6","Complete the story using the correct form of used to / be used to / get used to and the verbs in brackets.","U3E6a",[P6[0]],vi="(1/3)"),
 exp("Exercise 6","Complete the story using the correct form of used to / be used to / get used to and the verbs in brackets.","U3E6b",[P6[1]],vi="(2/3)"),
 exp("Exercise 6","Complete the story using the correct form of used to / be used to / get used to and the verbs in brackets.","U3E6c",[P6[2]],vi="(3/3)")
],endNote="Chặng 7 xong! Em đã giúp Min kể chuyện 🏙️")

stage(8,"u3s8.html","Rewrite it!",[
 {"t":"teach","title":"Rewrite it · Viết lại câu","vi":"Viết lại câu bằng used to / be used to / get used to — giữ nguyên nghĩa.","say":"Say it another way! · Nói theo cách khác nhé!","html":"<table><tr><td>I was shy <b>in the past</b>.</td><td>→ I <b class='hl'>used to be</b> shy.</td></tr><tr><td>He is <b>becoming</b> familiar…</td><td>→ He is <b class='hl'>getting used to</b>…</td></tr><tr><td>I feel <b>comfortable</b>…</td><td>→ I am <b class='hl'>used to</b>…</td></tr></table>"},
 exl("Exercise 7","Rewrite the sentences using used to / be used to / get used to.","U3E7a",E7,0,3,vi="Gõ phần còn thiếu · Type the missing part (1/3)"),
 exl("Exercise 7","Rewrite the sentences using used to / be used to / get used to.","U3E7b",E7,3,6,vi="(2/3)"),
 exl("Exercise 7","Rewrite the sentences using used to / be used to / get used to.","U3E7c",E7,6,9,vi="(3/3)")
],endNote="Chặng 8 xong! Em đã viết lại câu thành công ✍️")

stage(9,"u3s9.html","Fix it & Match it",[
 {"t":"teach","title":"Fix it, choose it, match it","vi":"Tìm lỗi, chọn câu cùng nghĩa, rồi nối vấn đề với lời đáp.","say":"Find the mistake! · Tìm lỗi sai nhé!","html":"<div class='tip'>🔎 Chạm vào (các) từ sai (gạch chân đỏ), rồi gõ phần sửa. Ví dụ: I am used to <span class='hl'>go</span> to school. → <b>going</b></div>"},
 exl("Exercise 8","Find the mistake and correct it.","U3E8a",E8,0,4,vi="Chạm từ sai, gõ phần đúng · Tap the wrong word(s), type the right form (1/2)"),
 exl("Exercise 8","Find the mistake and correct it.","U3E8b",E8,4,7,vi="(2/2)"),
 exl("Exercise 9","Choose the sentence with the same meaning.","U3E9a",E9,0,4,vi="(1/2)"),
 exl("Exercise 9","Choose the sentence with the same meaning.","U3E9b",E9,4,8,vi="(2/2)"),
 {"t":"match","title":"🎮 Exercise 10 · Match the Problem with the Response","hint":"Nối vấn đề (trái) với lời đáp phù hợp (phải) · Match the problem with the response","say":"Match problems with responses! · Nối vấn đề với lời đáp nhé!","pairs":[[a,b] for a,b in PR]}
],endNote="Chặng 9 xong! Em đã hoàn thành Unit 3 🎉")

# ---------- Unit Test ----------
T=[("1","He ___ smoke a lot. (bây giờ không còn nữa)",["used to","is used to"],0,"Thói quen quá khứ → used to + V."),
("1","I didn't ___ like vegetables.",["use to","used to"],0,"Sau didn't → use to."),
("1","Did you ___ play soccer here?",["use to","used to"],0,"Sau Did → use to."),
("2","I am used to ___ up early.",["get","getting"],1,"be used to + V-ing."),
("2","She isn't used to the cold ___.",["weather","weathering"],0,"be used to + danh từ."),
("2","___ you used to online classes?",["Are","Do"],0,"Be + S + used to…"),
("3","I am getting used to ___ braces on my teeth.",["wear","wearing"],1,"get used to + V-ing."),
("3","The new student can't get used to the noisy ___.",["class","classing"],0,"get used to + danh từ."),
("3","Have you got used to ___ an iphone yet?",["use","using"],1,"get used to + V-ing."),
("4","Which means “a past habit”?",["used to + V","be used to + V-ing","get used to + V-ing"],0,"used to = đã từng."),
("4","Which means “becoming familiar” (a process)?",["used to + V","be used to + V-ing","get used to + V-ing"],2,"get used to = dần quen."),
("4","Which means “already familiar / comfortable”?",["used to + V","be used to + V-ing","get used to + V-ing"],1,"be used to = đã quen."),
("5","On Earth, Toby used to play soccer on ___.",["red dust","soft green grass"],1,"Before we moved here… soft green grass."),
("5","Toby's dad can't get used to ___ in a pod.",["sleep","sleeping"],1,"get used to + V-ing."),
("6","My friends are good bikers. They ___ long distances.",["are used to riding","used to ride"],0,"Họ đã quen vì làm thường xuyên."),
("6","Riding 50 miles was hard, but eventually, I ___ such long distances.",["got used to riding","used to ride"],0,"Quá trình dần quen."),
("7","In my old village, I ___ a buffalo to the field every afternoon.",["used to ride","am used to riding"],0,"Thói quen quá khứ."),
("8","I was shy in the past. → I used ___",["to be shy","to being shy"],0,"used to + V."),
("9","Which sentence is correct?",["Did you used to have a collection?","Did you use to have a collection?"],1,"Sau Did → use to."),
("9","Which sentence is correct?",["The students are not used to be quiet.","The students are not used to being quiet."],1,"be used to + V-ing.")]
steps=[{"t":"test","no":i+1,"of":len(T),"taskId":"U3TEST","pass":16,"say":"Unit Test! Take a deep breath · Bài kiểm tra! Hít thở sâu nào!" if i==0 else "You can do it! · Em làm được!","q":{"cat":"Stage "+c,"q":q,"o":o,"a":a,"why":w}} for i,(c,q,o,a,w) in enumerate(T)]
stage(10,"u3test.html","Unit 3 Test",steps,**{"pass":16},endTitle="Unit 3 Test complete!",endNote="Đạt từ 16/20 trở lên là đạt. Chặng nào sai nhiều thì quay lại ôn nhé!")

def clean(o):
    if isinstance(o,dict): return {k:clean(v) for k,v in o.items() if v is not None}
    if isinstance(o,list): return [clean(x) for x in o]
    return o
meta=[]
for st in stages:
    last=st["no"]==10
    spec={"accent":st["no"]-1,"badge":("Test" if last else f"Stage {st['no']}"),"title":st["title"],"steps":st["steps"],"endNote":st.get("endNote"),"endTitle":st.get("endTitle")}
    if "pass" in st: spec["pass"]=st["pass"]
    open(f"{OUT}/{st['file']}","w").write(HEAD%(st["title"],json.dumps(clean(spec),ensure_ascii=False)))
    nm=("Unit Test" if last else f"Stage {st['no']}")
    meta.append([st["file"],f"Unit 3 – {nm} · {st['title']}",nm,"grammar"])
json.dump({"unit":"Unit 3: Used to / Be used to / Get used to","lessons":meta},open("content/stages-u3.json","w"),ensure_ascii=False,indent=1)
print(len(stages),"stages;",sum(len(s["steps"]) for s in stages),"steps")
