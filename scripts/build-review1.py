# Review Units 1, 2, 3 (sách trang 33–40)
import sys; sys.path.insert(0,"scripts")
from ulib import *
def sl(o,a): return {"sel":o,"a":a}
def C(*parts): return [list(parts)]
# Ex1 (tr.33–34)
E1=[C("1. I ",sl(["don't understand","am not understanding"],0)," why he is shouting."),C("2. This soup ",sl(["tastes","is tasting"],0)," delicious! Who made it?"),C("3. Look at the chef! He ",sl(["tastes","is tasting"],1)," the sauce to see if it needs salt."),
C("4. She ",sl(["thinks","is thinking"],1)," about moving to London next year."),C("5. I ",sl(["think","am thinking"],0)," that is a bad idea."),C("6. He ",sl(["has","is having"],0)," three cars in his garage."),
C("7. We can't talk right now; we ",sl(["have","are having"],1)," lunch."),C("8. In monopoly, you ",sl(["move","are moving"],0)," around the board, buying houses and hotels."),C("9. ",sl(["Do","Are"],1)," you ",sl(["watch","watching"],1)," this programme, or can I turn the TV off?"),
C("10. Regular exercise ",sl(["helps","is helping"],0)," you to stay healthy."),C("11. I ",sl(["use","am using"],1)," my brother's guitar until I get a new one."),C("12. ",sl(["Does","Is"],0)," Simon always ",sl(["do","doing"],0)," the washing-up after lunch?"),
C("13. ",sl(["Do","Are"],0)," you ",sl(["have","having"],0)," any sweaters in a larger size?"),C("14. You ",sl(["don't hold","aren't holding"],1)," the kite right. Let me show you."),C("15. Dad ",sl(["belongs","is belonging"],0)," to the local astronomy club."),
C("16. I ",sl(["feel","am feeling"],1)," much more confident about my English now."),C("17. She ",sl(["looks","is looking"],0)," exhausted after the night shift at the hospital."),C("18. This jacket ",sl(["fits","is fitting"],0)," you perfectly – no need to change it."),
C("19. Why ",sl(["do","are"],1)," you ",sl(["smell","smelling"],1)," the flowers? Are they artificial?"),C("20. He ",sl(["appears","is appearing"],0)," to know the answer, but he isn't saying anything.")]
def X(n,pre,o,a,post=""): return C(f"{n}. {pre} ",sl(o,a),post)
E5=[X(1,"I am used to",["wake","waking"],1," up early because of my job."),X(2,"He used to",["smoke","smoking"],0," a packet a day, but he stopped."),X(3,"I can't get used to",["drive","driving"],1," on the left side of the road!"),X(4,"My grandmother used to",["tell","telling"],0," us stories by the fire."),
X(5,"She is used to",["work","working"],1," late during the exam period."),X(6,"I used to",["live","living"],0," near the beach when I was a child."),X(7,"They can't get used to",["eat","eating"],1," such spicy food."),X(8,"He is used to",["speak","speaking"],1," in front of large audiences."),
X(9,"We used to",["play","playing"],0," hide-and-seek in the schoolyard after class."),X(10,"She is getting used to",["study","studying"],1," online instead of in a classroom."),X(11,"I didn't use to",["like","liking"],0," coffee, but now I drink it every morning."),X(12,"Are you used to",["wake","waking"],1," up before sunrise?"),
X(13,"He used to",["take","taking"],0," the bus to work, but now he drives."),X(14,"I'm not used to",["hear","hearing"],1," such loud music while studying."),X(15,"They are getting used to",["share","sharing"],1," a room at university."),X(16,"Did she use to",["wear","wearing"],0," glasses when she was younger?"),
X(17,"I'll never get used to",["lose","losing"],1," my phone every week."),X(18,"He isn't used to",["cook","cooking"],1," for himself yet."),X(19,"We used to",["spend","spending"],0," our summers in the countryside."),X(20,"She quickly got used to",["travel","traveling"],1," alone for work.")]
# Ex2 (tr.34)
def V(*a): return list(a)
P2=[["Hi Sarah, I (1) ",I(1,["am writing","'m writing"],"write")," to you from a lovely coffee shop in Rome. As you know, I usually (2) ",I(2,"live","live")," in rainy London, but at the moment I (3) ",I(3,["am staying","'m staying"],"stay")," here with my aunt. The sun (4) ",I(4,["is shining"],"shine")," and the streets (5) ",I(5,"look","look")," beautiful."],
["I (6) ",I(6,["am having","'m having"],"have")," a wonderful time here. Every morning, I (7) ",I(7,"drink","drink")," a cappuccino and (8) ",I(8,"watch","watch")," the people go by. Right now, a musician (9) ",I(9,["is playing"],"play")," the guitar near my table. He (10) ",I(10,"seems","seem")," very talented."],
["I (11) ",I(11,"think","think")," Italian food is the best in the world. I (12) ",I(12,["don't want","do not want"],"not / want")," to go home! My aunt (13) ",I(13,"owns","own")," a small bakery, and she (14) ",I(14,["is teaching"],"teach")," me how to make tiramisu this week. See you soon, Julia"]]
# Ex3 (tr.34–35)
def D(n,a,b,pre,mid,post="",ha="",hb=""): return C(f"{n}. {pre} ",B(a,ha),mid,B(b,hb),post)
E3=[D(1,["walked","was walking"],["saw"],"I"," down the street when I ","an old friend.","walk","see"),
D(2,["was cooking"],["arrived"],"While my mum"," dinner, my dad "," home.","cook","arrive"),
D(3,["weren't driving","were not driving"],["happened"],"They"," fast when the accident ".strip()+" ",".","not / drive","happen"),
C("4. What ",B("were you doing","you / do")," at 8:00 p.m last night?"),
D(5,["was reading"],["went"],"He"," a book when the electricity suddenly "," off.","read","go"),
D(6,["were swimming"],["started"],"While we"," in the pool, it "," to rain.","swim","start"),
D(7,["wasn't listening","was not listening"],["asked"],"She"," when the teacher "," her a question.","not / listen","ask"),
C("8. ",B("Were you watching","you / watch")," the football match when I ",B("called","call")," you?"),
D(9,["was playing"],["was doing"],"My brother"," video games while I "," my homework.","play","do"),
D(10,["were having"],["stole"],"We"," a picnic when a dog "," our sandwiches.","have","steal"),
D(11,["were writing"],["rang"],"The students"," an exam when the fire alarm ".strip()+" ",".","write","ring"),
D(12,["broke"],["was washing"],"I"," a glass while I "," the dishes.","break","wash"),
C("13. Who ",B("were you talking","you / talk")," to when I ",B("saw","see")," you in the cafeteria?"),
D(14,["was snowing"],["left"],"It"," heavily when we "," the house this morning.","snow","leave"),
D(15,["was driving"],["broke"],"My dad"," to work when his car "," down.","drive","break"),
D(16,["was playing"],["were singing"],"While the band"," , the fans ".replace(" ,",","),"along loudly.","play","sing"),
D(17,["wasn't sleeping","was not sleeping"],["was reading"],"I"," at 10:00 p.m last night; I "," a book.","not / sleep","read"),
D(18,["was getting"],["dropped"],"As she"," on the bus, she "," her ticket.","get","drop"),
D(19,["were walking"],["found"],"We"," through the forest when we "," an old coin.","walk","find"),
C("20. ",B("Was it raining","it / rain")," when you ",B("woke","wake")," up?")]
# Ex4 (tr.35–36)
E4=[C("Tom: That's okay. What (1) ",B("were you doing","you / do")," ?"),C("Anna: I (2) ",B("was studying","study")," for my history test when my phone suddenly (3) ",B("died","die"),"."),C("Tom: Oh no! What (4) ",B("happened","happen")," then?"),
C("Anna: While I (5) ",B("was looking","look")," for my charger, my little brother (6) ",B("came","come")," into my room and (7) ",B("started","start")," asking questions."),
C("Anna: It was! I (8) ",B("was trying","try")," to concentrate, but he (9) ",B(["was talking","talked"],"talk")," nonstop."),C("Tom: So how (10) ",B("did you finish","you / finish")," your studying?"),
C("Anna: Well, while he (11) ",B("was watching","watch")," TV in the living room, I finally (12) ",B("reviewed","review")," all my notes."),C("Tom: That's good. What time (13) ",B("did you go","you / go")," to bed?"),C("Anna: I (14) ",B("fell","fall")," asleep while I (15) ",B("was reading","read")," the last chapter.")]
# Ex6 (tr.36–37)
def R(n,t,pre,ans,post=""): return [[f"{n}. {t}"],["→ "+pre+" ",B(ans),post]]
E6=[R(1,"It was my habit to ride a bike to school, but now I don't.","I",["used to ride a bike to school"],"."),
R(2,"Living in the city is strange for me, but it is becoming normal.","I",["am getting used to living in the city","'m getting used to living in the city"],"."),
R(3,"It is normal for him to speak English every day.","He",["is used to speaking English every day","'s used to speaking English every day"],"."),
R(4,"In the past, she often stayed up late, but she doesn't anymore.","She",["used to stay up late"],"."),
R(5,"At first, waking up at 5 a.m was difficult for him, but now it feels normal.","He",["is used to waking up at 5 a.m","has got used to waking up at 5 a.m","has gotten used to waking up at 5 a.m","got used to waking up at 5 a.m"],"."),
R(6,"It is normal for them to work under pressure.","They",["are used to working under pressure","'re used to working under pressure"],"."),
R(7,"When I was younger, I walked to school every day, but now I don't.","I",["used to walk to school every day"],"."),
R(8,"Living alone was uncomfortable for her at first, but it's becoming easier.","She",["is getting used to living alone","'s getting used to living alone"],"."),
R(9,"Speaking in front of the class is normal for our teacher.","Our teacher",["is used to speaking in front of the class"],"."),
R(10,"He didn't have the habit of eating spicy food before.","He",["didn't use to eat spicy food","did not use to eat spicy food"],"."),
R(12,"It is normal for her to study late at night.","She",["is used to studying late at night","'s used to studying late at night"],"."),
R(13,"In the past, we often visited our grandparents on Sundays.","We",["used to visit our grandparents on Sundays"],"."),
R(15,"It is normal for him to wake up early because of his job.","He",["is used to waking up early","'s used to waking up early"]," because of his job."),
R(16,"When she was a child, she often played outside after school.","She",["used to play outside after school"],"."),
R(18,"It was his habit to drink coffee every morning, but he doesn't now.","He",["used to drink coffee every morning"],".")]
# Ex7 (tr.37–38)
E7=[C("1. My brother usually ",B(["lives"],"live")," in Manchester, but this month he ",B(["is staying","'s staying"],"stay")," with us."),C("2. ",B(["Do you recognize","Do you recognise"],"you / recognize")," that man over there?"),C("3. Be quiet! The baby ",B(["is sleeping","'s sleeping"],"sleep"),"."),
C("4. Water ",B("boils","boil")," at 100 degrees Celsius."),C("5. I'm sure you ",B(["will enjoy","'ll enjoy"],"enjoy")," the documentary about space exploration."),C("6. I've made a study plan, so I ",B(["am going to revise","'m going to revise"],"revise")," every evening this week."),
C("7. They are wearing sports shoes because they ",B(["are going to run","'re going to run"],"run")," in the park."),C("8. The teacher believes the students ",B(["will improve","'ll improve"],"improve")," quickly this term."),C("9. Every time the moon ",B("appears","appear"),", the tide ",B("changes","change"),"."),
C("10. Shh! The director ",B(["is recording","'s recording"],"record")," the final scene right now."),C("11. I've checked the schedule – the virtual reality workshop ",B("begins","begin")," at 2:30 p.m."),C("12. Look at the cracks in that wall! It ",B(["is going to collapse","'s going to collapse"],"collapse")," if we don't fix it soon."),
C("13. I can't answer the phone at the moment; I ",B(["am driving","'m driving"],"drive")," through a tunnel."),C("14. One day, scientists ",B(["will communicate","'ll communicate"],"communicate")," with dolphins using artificial intelligence."),C("15. We've booked the observatory tour, so we ",B(["are going to watch","'re going to watch","are watching","'re watching"],"watch")," the meteor shower tonight."),
C("16. Don't worry about the printer – I ",B(["will fix","'ll fix"],"fix")," it after lunch."),C("17. This app usually ",B("updates","update")," itself during the night."),C("18. She ",B(["doesn't eat","does not eat"],"not / eat")," meat because she follows a plant-based diet."),
C("19. Those suitcases are already at the door. We ",B(["are leaving","'re leaving","are going to leave","'re going to leave"],"leave")," for the airport in ten minutes."),C("20. If you press that button, the robot ",B(["will shut","'ll shut","shuts"],"shut")," down immediately.")]
# Ex8 (tr.38–39)
E8=[C("Alex: … What (1) ",B("were you doing","you / do")," at 4:00 p.m?"),C("Jamie: Oh, sorry! I (2) ",B("had","have")," a terrible afternoon. While I (3) ",B("was riding","ride")," my bike to the park, I suddenly (4) ",B("saw","see")," a huge dog running towards me."),
C("Jamie: Well, I (5) ",B("fell","fall")," off my bike while I (6) ",B("was trying","try")," to avoid it. I broke my phone screen!"),C("Jamie: Yes! I checked the itinerary. The bus (7) ",B("leaves","leave")," at exactly 7 a.m, so we can't be late."),
C("Alex: I know. My dad (8) ",B(["is taking","'s taking","is going to take","'s going to take"],"take")," me to the station. We have already arranged it."),C("Jamie: Good. I haven't packed yet, but I (9) ",B(["am going to pack","'m going to pack","am packing","'m packing"],"pack")," my bag tonight. That is my plan."),
C("Alex: Do you think it (10) ",B(["will be","'ll be"],"be")," cold in the mountains?"),C("Jamie: I looked at the forecast. It says it (11) ",B(["will snow","'ll snow","is going to snow","'s going to snow"],"snow"),"!"),
C("Alex: Wow. Okay, I (12) ",B(["will bring","'ll bring"],"bring")," my extra warm coat, then."),C("Jamie: Good idea. I promise I (13) ",B(["won't forget","will not forget"],"not / forget")," the snacks this time!")]
# Ex9 (tr.39–40)
def fx(t,*alts): return FX(t,list(alts))
E9=[fx("I was knowing the answer, but I didn't say anything.",(["was","knowing"],["knew"])),fx("She was leaving the house, got into her car, and drove away.",(["was","leaving"],["left"])),fx("While I studied, the lights went out.",(["studied"],["was studying"])),
fx("I am believing he will pass the exam easily.",(["am","believing"],["believe"])),fx("When the teacher came in, the students talked loudly.",(["talked"],["were talking"])),fx("She will start her new job after she will finish university.",(["will","finish"],["finishes"]),(["will"],["Ø"])),
fx("He didn't use to working late, but now he does.",(["working"],["work"])),fx("Do you smell smoke? I think the cake will burn!",(["will","burn"],["is going to burn"]),(["will"],["is going to"])),fx("I was thinking you know the answer already.",(["was","thinking"],["think"])),
fx("While my sister cleaned the room, I was listening to music.",(["cleaned"],["was cleaning"])),fx("They are having a car with four doors and a sunroof.",(["are","having"],["have"])),fx("He got used to wake up early after joining the army.",(["wake"],["waking"])),
fx("Look! The bus comes. Run!",(["comes"],["is coming"]),(["comes"],["is going to come"])),fx("She is used to work under a lot of pressure.",(["work"],["working"])),fx("I promise I am calling you as soon as I arrive.",(["am","calling"],["will call"])),
fx("He was feeling sick, so he doesn't go to school yesterday.",(["doesn't","go"],["didn't go"])),fx("When I lived in the countryside, I walk to school every day.",(["walk"],["walked","used to walk"])),fx("Don't worry, I help you with your homework later.",(["help"],["will help"]))]
P10=[["Elena (1) ",I(1,"loves","love")," cooking. She usually (2) ",I(2,"cooks","cook")," dinner for her family every evening, but this week she is too busy."],
["Her passion began five years ago. While she (3) ",I(3,"was studying","study")," mathematics at university, she (4) ",I(4,"realized","realize")," that she didn't want to be a mathematician. She (5) ",I(5,"quit","quit")," school the next day and found a job in a restaurant."],
["Right now, Elena (6) ",I(6,["is standing","'s standing"],"stand")," in a professional kitchen. She (7) ",I(7,["is preparing","'s preparing"],"prepare")," a very special dish for a cooking competition. She (8) ",I(8,"seems","seem")," nervous because the judges are watching her."],
["She has a clear plan for the future. Next year, she (9) ",I(9,["is going to open","'s going to open","is opening","'s opening"],"open")," her own restaurant in Paris. She has already saved the money. She believes that one day she (10) ",I(10,["will become","'ll become"],"become")," a world-famous chef."]]

sA=("Circle the correct form",[teach("Review: Present · Used to","Ôn lại Unit 1 và Unit 3: hiện tại đơn / tiếp diễn, động từ chỉ trạng thái, used to – be used to – get used to.","Review time! · Đến giờ ôn tập!","<div class='tip'>🧠 <b>Nhớ nhanh:</b> động từ chỉ trạng thái (know, like, have = sở hữu, think = nghĩ…) KHÔNG dùng tiếp diễn. Sau <b>be used to / get used to</b> là <b>V-ing</b>; sau <b>used to</b> là <b>V</b>.</div>")]+chunks("Exercise 1","Circle the correct form.","R1E1",E1,7,"Chọn dạng đúng")+chunks("Exercise 5","Circle the correct form.","R1E5",E5,7,"Chọn dạng đúng"),"Chặng ôn 1 xong!")
sB=("Fill the gaps: letter & past tenses",[teach("Hiện tại – Quá khứ","Điền đúng thì: hiện tại đơn / tiếp diễn, quá khứ đơn / tiếp diễn.","Choose the tense! · Chọn đúng thì!","<div class='tip'>🔎 <b>While</b> + quá khứ tiếp diễn (việc đang diễn ra). <b>When</b> + quá khứ đơn (việc xen vào).</div>"),
 exp("Exercise 2","Fill in the gaps with the correct tense of the verbs in brackets.","R1E2",P2,vi="Điền động từ ở dạng đúng")]+chunks("Exercise 3","Put the verbs in brackets into the past simple or past continuous form.","R1E3",E3,5,"Chia động từ"),"Chặng ôn 2 xong!")
sC=("Dialogues & Elena's story",[teach("Hội thoại và câu chuyện","Điền đúng thì: quá khứ, hiện tại, tương lai.","Choose the tense! · Chọn đúng thì!","<div class='tip'>📌 <b>Tương lai:</b> will (quyết định ngay, hứa) · be going to (dự định, có dấu hiệu) · present continuous (hẹn) · present simple (lịch trình).</div>")]+chunks("Exercise 4","Complete the dialogue using the correct verb form.","R1E4",E4,5,"Chia động từ")+chunks("Exercise 8","Complete the dialogue using the correct verb form.","R1E8",E8,5,"Chia động từ")+[exp("Exercise 10","Fill in the gaps with the correct tense of the verbs in brackets.","R1E10",P10,vi="Điền động từ ở dạng đúng")],"Chặng ôn 3 xong!")
sD=("Mixed tenses & find the mistake",[teach("Hỗn hợp các thì","Hiện tại đơn, hiện tại tiếp diễn, tương lai đơn, be going to. Rồi tìm lỗi sai.","Think and choose! · Nghĩ rồi chọn nhé!","<div class='tip'>🔎 Chạm vào từ sai, rồi gõ lại phần đúng.</div>")]+chunks("Exercise 7","Put the verbs in brackets into the present simple / present continuous / future simple / be going to form.","R1E7",E7,7,"Chia động từ")+chunks("Exercise 9","Find the mistake and correct it.","R1E9",E9,6,"Chạm từ sai, gõ phần đúng"),"Chặng ôn 4 xong!")
sE=("Rewrite with used to",[teach("Viết lại với used to / be used to / get used to","Viết lại câu mà nghĩa không đổi.","Rewrite it! · Viết lại nào!","<table><tr><td>It was my habit to…</td><td>→ I <b class='hl'>used to</b> …</td></tr><tr><td>It is normal for me to…</td><td>→ I <b class='hl'>am used to</b> …-ing</td></tr><tr><td>…is becoming normal.</td><td>→ I <b class='hl'>am getting used to</b> …-ing</td></tr></table>")]+chunks("Exercise 6","Rewrite the sentence using used to / be used to / get used to.","R1E6",E6,5,"Gõ phần còn thiếu"),"Chặng ôn 5 xong! Em đã hoàn thành phần Ôn tập Units 1, 2, 3 🎉")
T=[]
def add(st,q,o,a,w): T.append((st,q,o,a,w))
add(1,"I ___ why he is shouting.",["don't understand","am not understanding"],0,"understand là động từ trạng thái.")
add(1,"Look at the chef! He ___ the sauce.",["is tasting","tastes"],0,"Hành động đang diễn ra.")
add(1,"This soup ___ delicious.",["tastes","is tasting"],0,"Trạng thái.")
add(1,"He ___ three cars in his garage.",["has","is having"],0,"have = sở hữu.")
add(1,"We can't talk now; we ___ lunch.",["are having","have"],0,"have lunch = hành động.")
add(1,"Dad ___ to the local astronomy club.",["belongs","is belonging"],0,"belong: trạng thái.")
add(1,"Regular exercise ___ you to stay healthy.",["helps","is helping"],0,"Sự thật chung.")
add(1,"___ Simon always do the washing-up?",["Does","Is"],0,"Thói quen → Does.")
add(2,"While my mum ___ dinner, my dad arrived home.",["was cooking","cooked"],0,"Việc đang diễn ra.")
add(2,"I ___ a glass while I was washing the dishes.",["broke","was breaking"],0,"Việc xen vào.")
add(2,"What ___ you doing at 8:00 p.m last night?",["were","did"],0,"Quá khứ tiếp diễn.")
add(2,"It was snowing heavily when we ___ the house.",["left","were leaving"],0,"Việc xen vào.")
add(2,"They ___ fast when the accident happened.",["weren't driving","didn't drive"],0,"Đang diễn ra lúc đó.")
add(2,"He ___ a book when the lights went off.",["was reading","read"],0,"Đang diễn ra.")
add(2,"Anna: I was studying when my phone suddenly ___.",["died","was dying"],0,"Việc xen vào.")
add(3,"He ___ smoke a packet a day, but he stopped.",["used to","is used to"],0,"Thói quen quá khứ.")
add(3,"I am used to ___ up early.",["waking","wake"],0,"be used to + V-ing.")
add(3,"I didn't ___ to like coffee.",["use","used"],0,"didn't + use to.")
add(3,"She is getting used to ___ online.",["studying","study"],0,"get used to + V-ing.")
add(3,"I can't get used to ___ on the left side.",["driving","drive"],0,"get used to + V-ing.")
add(4,"I ___ my study plan every evening this week. (đã lên kế hoạch)",["am going to revise","revise"],0,"Dự định.")
add(4,"The workshop ___ at 2:30 p.m. (lịch trình)",["begins","will begin"],0,"Lịch trình.")
add(4,"Look at those cracks! The wall ___ collapse.",["is going to","will"],0,"Có dấu hiệu.")
add(4,"I promise I ___ you with your homework later.",["will help","am helping"],0,"Lời hứa.")
add(4,"Water ___ at 100 degrees Celsius.",["boils","is boiling"],0,"Sự thật.")
add(4,"Shh! The director ___ the final scene right now.",["is recording","records"],0,"Đang diễn ra.")
add(4,"One day, scientists ___ with dolphins.",["will communicate","communicates"],0,"Dự đoán.")
add(5,"Which is correct?",["I used to ride a bike to school.","I am used to ride a bike to school."],0,"used to + V.")
add(5,"Living in the city is strange for me, but it is becoming normal.",["I am getting used to living in the city.","I used to living in the city."],0,"get used to + V-ing.")
add(5,"It is normal for him to speak English every day.",["He is used to speaking English every day.","He used to speaking English every day."],0,"be used to + V-ing.")
add(5,"In the past, she often stayed up late, but she doesn't anymore.",["She used to stay up late.","She is used to stay up late."],0,"used to + V.")
add(5,"He didn't have the habit of eating spicy food before.",["He didn't use to eat spicy food.","He didn't used to eat spicy food."],0,"didn't use to.")
add(6,"Which sentence is correct?",["I knew the answer.","I was knowing the answer."],0,"know: trạng thái.")
add(6,"Which sentence is correct?",["She left the house, got into her car and drove away.","She was leaving the house, got into her car and drove away."],0,"Chuỗi hành động nối tiếp.")
add(6,"Which sentence is correct?",["While I was studying, the lights went out.","While I studied, the lights went out."],0,"Việc đang diễn ra.")
add(6,"Which sentence is correct?",["I believe he will pass the exam.","I am believing he will pass the exam."],0,"believe: trạng thái.")
add(6,"Which sentence is correct?",["I will call you as soon as I arrive.","I am calling you as soon as I arrive."],0,"Lời hứa → will.")
add(6,"Which sentence is correct?",["He got used to waking up early.","He got used to wake up early."],0,"get used to + V-ing.")
add(6,"Which sentence is correct?",["She will start her job after she finishes university.","She will start her job after she will finish university."],0,"Mệnh đề thời gian dùng hiện tại.")
add(6,"Which sentence is correct?",["They have a car with four doors.","They are having a car with four doors."],0,"have = sở hữu.")
finish("R1","Review Units 1, 2, 3",[sA,sB,sC,sD,sE],T,pass_=32,prefix="r1",label="Review 1–3")
