# Unit 5 – Future Form (sách trang 55–64)
import sys; sys.path.insert(0,"scripts")
from ulib import *
def W(pre,v,post,neg=False):
    a=[f"won't {v}",f"will not {v}"] if neg else [f"will {v}",f"'ll {v}"]
    return BL(pre,a,("not / " if neg else "")+v,post)
E1=[W("I'm so hungry, Mum. — I","make"," you some sandwiches."),W("I'm very thirsty! — I","bring"," you a glass of water."),W("I promise I","tell"," anyone your secret.",True),W("I","go"," out tonight. I don't feel well.",True),
W("I think it","rain"," all night."),W("It's very hot. I","open"," the window."),W("Get up or you","be"," late for school."),W("Oh no! That house is on fire! I","phone"," the fire brigade."),W("My tea is not sweet enough. — I","get"," you some sugar."),
W("This box is very heavy! — I","carry"," it for you."),W("I'm sure you","enjoy"," the documentary about space exploration."),W("Don't worry, I","explain"," everything again after class."),W("I think people","use"," robots in most homes in the future."),
W("The teacher believes the students","improve"," quickly this term."),W("Wait here. I","get"," the manager for you."),W("I promise I","call"," you as soon as I arrive."),W("I'm afraid he","forget"," about the meeting again."),
W("One day, scientists","find"," a solution to this problem."),W("Don't touch that wire! You","hurt"," yourself."),W("I think this movie","become"," very popular.")]
def G(pre,v,post,sub,neg=False):
    if neg: a=[f"{sub} not going to {v}",{"am":"'m not","is":"isn't","are":"aren't"}[sub]+f" going to {v}"]; a+= [f"'{ {'is':'s','are':'re','am':'m'}[sub]} not going to {v}"]
    else: a=[f"{sub} going to {v}",f"'{ {'is':'s','are':'re','am':'m'}[sub]} going to {v}"]
    return BL(pre,a,("not / " if neg else "")+v,post)
E2=[G("My phone battery is at 1%! It","die"," any second.","is"),G("I've decided. I","study"," harder this semester.","am"),G("She","visit"," her grandparents this weekend.","is"),G("They","buy"," a new house next year.","are"),
G("She","become"," an actress.","is",True),G("We","eat"," out tonight.","are"),G("I have got a toothache. I","see"," my dentist.","am"),G("I like aeroplanes. I","be"," a pilot.","am"),G("I can't go to the park. I","visit"," my grandparents.","am"),
G("No, I haven't finished my homework. I","stay"," up late and finish it.","am"),G("They are arguing again. They","fight"," again.","are"),G("She has bought all the ingredients because she","cook"," dinner tonight.","is"),
G("I've made a study plan, so I","revise"," every evening this week.","am"),G("They are wearing sports shoes because they","run"," in the park.","are"),G("He saved enough money and now he","buy"," a new laptop.","is"),
G("The kids are excited; they","visit"," the science museum tomorrow.","are"),G("My phone battery is almost dead. It","shut"," down any moment.","is"),G("We","paint"," the house next weekend – the tools are ready.","are"),
G("She looks very nervous. She","give"," a speech in a few minutes.","is"),G("I","learn"," how to drive during the summer holidays.","am")]
O3=["a. dự đoán (prediction)","b. lời hứa (promise)","c. quyết định ngay (on-the-spot)","d. đe dọa (threat)","e. sự thật tương lai (fact)"]
M3=[("The sun will rise at 6:15 a.m tomorrow morning.",4),("I believe that humans will live on Mars in the next 50 years.",0),("Stop shouting at me or I will leave this room immediately!",3),("Oh, I left my wallet at home. I will pay by phone instead.",2),
("Don't worry, I won't tell anyone your secret. It stays with me.",1),("My little sister will be six years old next Monday.",4),("I'm really tired of walking. I think I will take a taxi.",2),("If you don't finish your vegetables, you won't get any ice cream.",3),
("I'm sure you will become a great artist one day because you are so talented.",0),("I will help you fix your bike this weekend, I swear.",1)]
E3=[RAD(t,O3,a) for t,a in M3]
O4=["a. kế hoạch, dự định","b. dự đoán có dấu hiệu","c. chắc chắn / đã quyết định sắp tới"]
M4=[("Look at that driver speeding on the icy road! He is going to crash.",1),("I have already bought the bricks and wood. I am going to build a garage next to the house.",0),("The score is 4 – 0 and there is only one minute left. Our team is going to win.",1),
("I miss my family in Italy. I am going to visit them next year.",0),("We have booked the table and invited everyone. We are going to have dinner at the new restaurant tonight.",2),("He is standing on the edge of the cliff and looking down. He is going to jump!",1),
("I don't like this old phone. I am going to buy a new smartphone soon.",0),("My bags are packed and the taxi is here. I am going to leave for the airport now.",2),("She looks incredibly pale and she is shaking. She is going to faint.",1),("I have accepted the job offer. I am going to start working there next Monday.",2)]
E4=[RAD(t,O4,a) for t,a in M4]
AB=["A. dự đoán theo suy nghĩ","B. dự định / kế hoạch"]
E5=[[["1. I have already bought the paint. I ",B(["am going to paint","'m going to paint"],"paint")," my bedroom dark blue."],[{"rad":AB,"a":1}]],
[["2. I think people ",B(["will live","'ll live"],"live")," in underwater cities in the year 2090."],[{"rad":AB,"a":0}]],
[["3. My bags are fully packed because I ",B(["am going to move","'m going to move"],"move")," to New York tomorrow."],[{"rad":AB,"a":1}]],
[["4. I'm not sure, but I believe it ",B(["will snow","'ll snow"],"snow")," this Christmas."],[{"rad":AB,"a":0}]],
[["5. I'm tired of my long hair. I ",B(["am going to get","'m going to get"],"get")," a haircut this weekend."],[{"rad":AB,"a":1}]],
[["6. Don't lend him money. I'm afraid he ",B(["will lose","'ll lose"],"lose")," it."],[{"rad":AB,"a":0}]],
[["7. We bought a map and a flashlight. We ",B(["are going to explore","'re going to explore"],"explore")," the old cave on Saturday."],[{"rad":AB,"a":1}]],
[["8. I hope the weather ",B(["will be","'ll be"],"be")," sunny on our school trip tomorrow."],[{"rad":AB,"a":0}]]]
def A(*x): return list(x)
E6=[BL("The science fair","starts"[:0] or ["starts"],"start"," at 9 a.m tomorrow, so don't be late."),
BL("Look at the chef spinning that pizza dough so high! He",["is going to drop","'s going to drop"],"drop"," it!"),
BL("“Oh no, I forgot to lock the safe!” – “Stay here. I",["will run","'ll run"],"run"," back and check it.”"),
BL("I have my ticket ready. I",["am meeting","'m meeting","am going to meet","'m going to meet"],"meet"," the President of the Chess Club tomorrow morning."),
BL("I bought a telescope because I",["am going to study","'m going to study"],"study"," the stars this summer."),
BL("I think that in the future, cars",["will fly","'ll fly"],"fly"," above the cities to avoid traffic."),
BL("The spaceship to the Mars colony",["launches"],"launch"," tonight at midnight."),
BL("The bridge is shaking violently in the wind! It",["is going to collapse","'s going to collapse"],"collapse","."),
BL("“Please don't tell the magician I saw his secret trick.” – “Don't worry, I",["won't tell","will not tell"],"not / tell"," anyone.”"),
BL("We packed our hiking boots because we",["are going to climb","'re going to climb","are climbing","'re climbing"],"climb"," Mount Everest on Friday."),
BL("Stop playing with that laser pointer or you",["will damage","'ll damage","are going to damage"],"damage"," your eyes."),
BL("“Why do you have so much flour on your face?” – “I",["am going to bake","'m going to bake"],"bake"," a giant cake for the contest.”"),
BL("She can't come to the phone; she",["is interviewing","'s interviewing"],"interview"," the famous vampire actor at the studio right now."),
BL("“This box is too heavy for me.”– “Put it down. I",["will carry","'ll carry"],"carry"," it for you.”"),
BL("My brother has decided to get healthy. He",["is going to cycle","'s going to cycle","is cycling","'s cycling"],"cycle"," across the entire country next month."),
BL("Watch out! That ladder is broken and shaking; you",["will fall","are going to fall","'ll fall","'re going to fall"],"fall"," if you climb it!"),
BL("I have booked my flight to the Amazon rainforest. I",["am flying","'m flying","am going to fly","'m going to fly"],"fly"," there next Monday."),
BL("The final match of the intergalactic gaming tournament",["begins"],"begin"," at 20:00 tonight."),
BL("“I left my warm coat in the other room.” – “Wait here, I",["will get","'ll get"],"get"," it for you.”"),
BL("I bought a lot of red paint because I",["am going to paint","'m going to paint"],"paint"," my entire car by myself.")]
P7=[["THE ARCTIC ADVENTURE: “I am so excited! Next week, I ",I(1,["am travelling","am traveling","'m travelling","'m traveling","am going to travel","'m going to travel"],"travel")," to Greenland for a photography expedition. It is all booked. My flight ",I(2,["leaves"],"leave")," at 5:00 a.m on Monday, so I must not be late."],
["I have a very busy schedule. On Tuesday morning, I ",I(3,["am meeting","'m meeting","am going to meet","'m going to meet"],"meet")," a local Inuit guide named Aput. We have already arranged the time and place. He says the weather is dangerous right now. Look at those black clouds in the photo he sent me; it ",I(4,["is going to snow","'s going to snow"],"snow")," heavily tonight! I have made a special plan for Wednesday. I ",I(5,["am going to sleep","'m going to sleep","am sleeping","'m sleeping"],"sleep")," in an igloo because I want to experience the cold."],
["Wait, I just realized I didn't pack my extra battery! I ",I(6,["will buy","'ll buy"],"buy")," one at the airport shop right now. I promise I ",I(7,["will send","'ll send"],"send")," you a postcard when I arrive. I hope the polar bears ",I(8,["won't eat","will not eat"],"not / eat")," me!”"]]
def R(a,pre,ans,post=""): return [[a],["→ "+pre+" ",B(ans),post]]
E8=[R("I have arranged to play tennis with Mike on Sunday. (PLAYING)","I",["am playing","'m playing"],"tennis with Mike on Sunday."),
R("It is my intention to learn Japanese next year. (GOING)","I",["am going to learn","'m going to learn"],"Japanese next year."),
R("The train's departure time is scheduled for 8:00 p.m tonight. (LEAVES)","The train",["leaves"],"at 8:00 p.m tonight."),
R("I promise to return your book tomorrow. (WILL)","I",["will return","'ll return"],"your book tomorrow."),
R("I have no intention of inviting him to the party. (NOT)","I",["am not going to invite","'m not going to invite"],"him to the party."),
R("I just decided to have the chicken salad. (HAVE)","I",["will have","'ll have"],"the chicken salad."),
R("We have a reservation at the Italian restaurant for 7:00 p.m. (EATING)","We",["are eating","'re eating"],"at the Italian restaurant at 7:00 p.m."),
R("It is a fact that she turns 16 next month. (BE)","She",["will be","'ll be"],"16 next month."),
R("I expect the weather to be nice tomorrow. (THINK)","I",["think the weather will be","think the weather'll be"],"nice tomorrow."),
R("Do you want us to go to the cinema tonight? (SHALL)","",["Shall we go"],"to the cinema tonight?")]
def fx(t,*alts): return FX(t,list(alts))
def WILL(verb): return [(["am","going","to"],["will"]),(["am","going","to",verb],["will "+verb])]
E9=[fx("There's too much food on the table. We will have leftovers.",(["will"],["are going to"]),(["will","have"],["are going to have"])),
fx("“The doorbell is ringing.” – “Okay, I am going to go and open it.”",*WILL("go")),
fx("I promise I am going to help you with your homework later.",*WILL("help")),
fx("I can't meet you tonight. I will play football with the team.",(["will"],["am going to","am"]),(["will","play"],["am going to play","am playing"])),
fx("The plane will arrive in London at 10:15 p.m tonight.",(["will","arrive"],["arrives"])),
fx("Be careful with that knife! You cut yourself.",(["cut"],["will cut","are going to cut"])),
fx("I have saved enough money. I will buy a new laptop next week.",(["will"],["am going to"]),(["will","buy"],["am going to buy"])),
fx("My sister is being twelve years old next Friday.",(["is","being"],["will be"]),(["is"],["will"])),
fx("I think the Brazilian team is going to win the World Cup one day.",(["is","going","to"],["will"]),(["is","going","to","win"],["will win"])),
fx("“We ran out of milk.” – “Really? I am going to buy some.”",*[(["am","going","to"],["will"]),(["am","going","to","buy"],["will buy"])]),
fx("The museum is opening at 9:00 a.m every day.",(["is","opening"],["opens"])),
fx("“Those bags look very heavy.” – “Don't worry, I am going to carry them for you.”",(["am","going","to"],["will"]),(["am","going","to","carry"],["will carry"])),
fx("Look at the traffic! We will be late for work.",(["will"],["are going to"]),(["will","be"],["are going to be"])),
fx("I can't see you on Saturday. I will have lunch with my grandmother.",(["will"],["am going to","am"]),(["will","have"],["am having","am going to have"])),
fx("I hope she is going to pass her driving test tomorrow.",(["is","going","to"],["will"]),(["is","going","to","pass"],["will pass"]))]
M10=[("1. You see a man walking blindly toward a deep hole in the ground.","A. Watch out! You will fall into the hole!","B. Watch out! You are going to fall into the hole!",1),
("2. You are at a restaurant. The waiter asks for your order. You decide right now.","A. I am going to have the fish, please.","B. I will have the fish, please.",1),
("3. Your friend asks about your plans for Saturday night. You have tickets for a movie.","A. I am watching a movie at the cinema.","B. I watch a movie at the cinema.",0),
("4. You are looking at the official railway timetable.","A. The train to Berlin leaves at 10:00 a.m.","B. The train to Berlin is going to leave at 10:00 a.m.",0),
("5. You are predicting the distant future of technology (your personal opinion).","A. I think computers are going to become smarter than humans.","B. I think computers will become smarter than humans.",1),
("6. Your friend is worried about the exam. You want to make a promise to help them study.","A. Don't worry. I am helping you study tonight.","B. Don't worry. I will help you study tonight.",1),
("7. You see your friend packing a suitcase and holding a passport.","A. Where will you go?","B. Where are you going to go?",1),
("8. Someone knocks on the door. You are sitting on the sofa.","A. I am getting it.","B. I will get it.",1),
("9. You have a doctor's appointment at 4:00 p.m next Tuesday.","A. I see the doctor next Tuesday.","B. I am seeing the doctor next Tuesday.",1),
("10. You feel very sick and your face is turning green.","A. I think I am going to be sick.","B. I think I will be sick.",0),
("11. Your father warns you about touching a hot stove.","A. Don't touch that! You will burn yourself.","B. Don't touch that! You are burning yourself.",0),
("12. You bought a new video game yesterday and you plan to play it all weekend.","A. I will play video games this weekend.","B. I am going to play video games this weekend.",1),
("13. The school term dates are fixed by the government.","A. The summer term ends on July 15th.","B. The summer term is ending on July 15th.",0),
("14. You offer to carry your grandmother's heavy bags.","A. Shall I carry those bags for you?","B. Will I carry those bags for you?",0),
("15. You are completely sure about your age next year.","A. I am going to be 25 next year.","B. I will be 25 next year.",1)]
E10=[MENU(s,[a,b],k) for s,a,b,k in M10]

s1=("Future Simple (will)",[
 teach("Welcome to the Future Simple! · Tương lai đơn","Dùng will để nói về việc sẽ xảy ra, quyết định ngay lúc nói, dự đoán, lời hứa…","Welcome to the Future Simple! · Chào mừng đến với thì Tương lai đơn!",
  use([("Việc sẽ xảy ra trong tương lai",f"The astronaut {H('will explore')} Mars {H('one day')}."),("Quyết định ngay lúc nói",f"It's late. I {H('will take')} a taxi."),("Dự đoán không có căn cứ",f"I think our team {H('will win')} the match {H('tomorrow')}."),("Cảnh báo, lời hứa, lời đề nghị, lời đe dọa…",f"Be careful! You {H('will fall')}.")])),
 teach("Form · Công thức","will + động từ nguyên mẫu. Lưu ý: shall chỉ dùng với I / we trong câu hỏi gợi ý, đề nghị.","Here is the form! · Đây là công thức nhé!",
  tbl([("＋","S + will + V-infinitive.",f"She {H('will call')} you {H('tonight')}."),("－","S + will not + V-infinitive.","We "+H("won't be")+" late."),("？","Will + S + V-infinitive?",f"{H('Will')} you join us?"),("？","Wh- + will + S + V-infinitive?",f"When {H('will')} they finish the work?")])+"<div class='tip'>⏱️ <b>Time words · Từ chỉ thời gian:</b> tomorrow · tonight · soon · next week / month / year · in a week · in 2050</div>"),
 build(["She will call you tonight.","We won't be late.","Will you join us?"]),
 quick([("She ___ call you tonight. 📞",["will","is will"],0,"will + V."),("We ___ be late. (phủ định)",["won't","don't"],0,"will not = won't."),("___ you join us? 🙋",["Will","Are"],0,"Will + S + V?")])
]+chunks("Exercise 1","Put the verbs in brackets in the future simple form.","U5E1",E1,7,"Điền will + động từ"),"Chặng 1 xong! Em biết dùng will.")
s2=("Be going to",[
 teach("Be going to · Tương lai gần","Dùng khi có kế hoạch, dự định, hoặc có dấu hiệu cho thấy việc sắp xảy ra.","Let's learn be going to! · Cùng học be going to!",
  use([("Kế hoạch, dự định",f"We {H('are going to paint')} the kitchen yellow {H('this weekend')}."),("Có dấu hiệu việc sắp xảy ra",f"Look at that stumbling runner; he {H('is going to fall')}.")])+
  tbl([("＋","S + am/is/are + going to + V",f"She {H('is going to visit')} her aunt {H('this weekend')}."),("－","S + am/is/are + not + going to + V","We "+H("aren't going to stay")+" at home "+H("tonight")+"."),("？","Am/Is/Are + S + going to + V?",f"{H('Are')} you {H('going to study')} abroad?"),("？","Wh- + am/is/are + S + going to + V?",f"What {H('are')} they {H('going to do')} after school?")])),
 build(["She is going to visit her aunt this weekend.","We aren't going to stay at home tonight.","Are you going to study abroad?"]),
 quick([("Look at that car! It ___ crash into the tree. 🚗",["is going to","will"],0,"Có dấu hiệu → be going to."),("I bought some flour because I ___ make a cake. 🍰",["am going to","will"],0,"Đã dự định trước."),("What ___ they going to do after school?",["are","will"],0,"Wh- + are + S + going to…")])
]+chunks("Exercise 2","Complete the sentences using be going to and the verbs in brackets.","U5E2",E2,7,"Điền be going to + động từ"),"Chặng 2 xong! Em biết dùng be going to.")
s3=("Will or be going to?",[
 teach("Will hay be going to?","Will: quyết định ngay, dự đoán theo suy nghĩ. Be going to: dự định có từ trước, dự đoán có bằng chứng.","Which one fits? · Câu nào hợp?",
  "<table><tr><th class='pc'>Future simple<br><span class='vi'>will</span></th><th class='ps'>Be going to</th></tr>"
  f"<tr><td>Quyết định ngay lúc nói<br><i>Wait, I forgot my wallet. I {H('will go')} back and get it.</i></td><td>Dự định có từ trước<br><i>I bought some flour because I {H('am going to make')} a cake.</i></td></tr>"
  f"<tr><td>Dự đoán theo suy nghĩ<br><i>In 2050, people {H('will probably live')} on the moon.</i></td><td>Dự đoán có bằng chứng<br><i>Look at that car! It {H('is going to crash')} into the tree.</i></td></tr>"
  f"<tr><td>Chưa chắc, chưa quyết định<br><i>Maybe I {H('will buy')} a new laptop next month.</i></td><td>Đã chắc, đã quyết định<br><i>My parents {H('are going to sell')} our old house soon.</i></td></tr>"
  f"<tr><td>Hy vọng, lời hứa, cảnh báo, sự thật tương lai<br><i>I promise I {H('will help')} you with your homework tonight.</i></td><td></td></tr></table>"),
 sort("Will or be going to?",[("w","will","quyết định ngay · dự đoán"),("g","be going to","kế hoạch · có bằng chứng")],
  [("I forgot my wallet. I **will** go back and get it.","w"),("In 2050, people **will** probably live on the moon.","w"),("I promise I **will** help you with your homework.","w"),("I **am going to** make a cake. I bought some flour.","g"),("Look at that car! It **is going to** crash.","g"),("My parents **are going to** sell our old house soon.","g")])
]+chunks("Exercise 3","Match each sentence (1 – 10) with its meaning (a – e).","U5E3",E3,5,"Chọn nghĩa đúng")+chunks("Exercise 4","Match each sentence (1 – 10) with its meaning (a – c).","U5E4",E4,5,"Chọn nghĩa đúng"),"Chặng 3 xong! Em phân biệt được will và be going to.")
s4=("Present tenses for the future",[
 teach("Hiện tại đơn và hiện tại tiếp diễn cũng nói về tương lai","Present simple: lịch trình, thời gian biểu. Present continuous: cuộc hẹn / kế hoạch đã sắp xếp, ở tương lai gần.","Two more ways! · Hai cách nữa!",
  "<table><tr><th class='ps'>Present simple<br><span class='vi'>lịch trình, chương trình</span></th><th class='pc'>Present continuous<br><span class='vi'>kế hoạch đã sắp xếp</span></th></tr>"
  f"<tr><td>The chemistry exam {H('starts')} at 9:00 a.m {H('next Monday')}. {sb('The chemistry exam starts at 9:00 a.m next Monday.')}</td><td>I {H('am meeting')} my doctor {H('tomorrow afternoon')}. {sb('I am meeting my doctor tomorrow afternoon.')}</td></tr></table>"),
 sort("Which future form?",[("p","present simple","lịch trình"),("c","present continuous","hẹn đã sắp xếp")],[("The train **leaves** at 10:00 a.m.","p"),("The museum **opens** at 9:00 a.m every day.","p"),("The film **starts** at 8 p.m.","p"),("I **am seeing** the doctor next Tuesday.","c"),("We **are meeting** our teacher tomorrow.","c"),("She **is flying** to Hanoi on Friday.","c")]),
 quick([("The bus ___ at 7:30 a.m. (lịch trình) 🚌",["leaves","is leaving"],0,"Lịch trình → present simple."),("I ___ my dentist tomorrow at 4. (đã hẹn) 🦷",["am seeing","see"],0,"Cuộc hẹn → present continuous.")])
]+[exl("Exercise 5","Complete the sentences using will or be going to. Then identify if the situation is a prediction based on what we think (A) or an intention (B).","U5E5",E5,0,8,vi="Điền will / be going to, rồi chọn A (dự đoán) hay B (dự định)")],"Chặng 4 xong! Em biết thêm hai cách nói về tương lai.")
s5=("Choose the right future form",[
 teach("Chọn đúng dạng tương lai","Hỏi: Có lịch trình? Có hẹn? Có dự định trước? Có dấu hiệu? Hay quyết định ngay?","Think, then choose! · Nghĩ rồi chọn nhé!","<div class='tip'>🧠 <b>Hỏi 4 câu:</b><br>① Lịch trình → <b>present simple</b><br>② Hẹn đã sắp xếp → <b>present continuous</b><br>③ Dự định trước / có dấu hiệu → <b>be going to</b><br>④ Quyết định ngay, hứa, dự đoán theo ý mình → <b>will</b></div>")
]+chunks("Exercise 6","Complete the sentences using the correct form of the verb in brackets.","U5E6",E6,5,"Chia động từ ở dạng đúng"),"Chặng 5 xong! Em chọn đúng dạng tương lai.")
s6=("The Arctic adventure & Rewrite",[
 teach("Câu chuyện: The Arctic Adventure","Đọc truyện, chia động từ; rồi viết lại câu với từ gợi ý.","Let's read the story! · Cùng đọc chuyện!","<p style='font-size:60px;text-align:center;margin:4px'>🧊🐻‍❄️✈️</p>"),
 exp("Exercise 7","Complete the story using the correct form of the verbs in brackets.","U5E7a",[P7[0]],vi="(1/3)"),exp("Exercise 7","Complete the story using the correct form of the verbs in brackets.","U5E7b",[P7[1]],vi="(2/3)"),exp("Exercise 7","Complete the story using the correct form of the verbs in brackets.","U5E7c",[P7[2]],vi="(3/3)")
]+chunks("Exercise 8","Rewrite the sentences using the given words.","U5E8",E8,5,"Điền phần còn thiếu"),"Chặng 6 xong! Em đã giúp phiêu lưu ở Bắc Cực ❄️")
s7=("Fix it & choose it",[
 teach("Tìm lỗi và chọn câu hợp","Chạm vào từ sai, gõ phần sửa. Rồi chọn câu hợp với tình huống.","Find the mistake! · Tìm lỗi sai nhé!","<div class='tip'>🔎 Ví dụ: “I will go to the cinema at 8 (kế hoạch đã chắc)” → <b>am going to go</b> / <b>am going</b></div>")
]+chunks("Exercise 9","Find ONE mistake in each sentence and correct it.","U5E9",E9,5,"Chạm từ sai, gõ phần đúng")+chunks("Exercise 10","Choose the best sentence for the situation.","U5E10",E10,7,"Chọn câu hợp tình huống"),"Chặng 7 xong! Em đã hoàn thành Unit 5 🎉")
T=[(1,"She ___ call you tonight.",["will","is will"],0,"will + V."),(1,"We ___ be late. (phủ định)",["won't","don't"],0,"will not = won't."),(1,"I'm so hungry. — I ___ you some sandwiches.",["will make","am going to make"],0,"Quyết định ngay → will."),
(2,"Look at that car! It ___ crash.",["is going to","will"],0,"Có dấu hiệu."),(2,"She ___ visit her grandparents this weekend. (đã dự định)",["is going to","will"],0,"Dự định trước."),(2,"They ___ buy a new house next year. (đã dự định)",["are going to","is going to"],0,"They → are."),
(3,"The sun ___ rise at 6:15 a.m tomorrow. (sự thật)",["will","is going to"],0,"Sự thật tương lai."),(3,"I promise I ___ tell anyone your secret.",["won't","am not going to"],0,"Lời hứa → will."),(3,"I have booked the table. We ___ have dinner there tonight.",["are going to","will"],0,"Đã chắc chắn."),
(3,"Stop or I ___ leave this room!",["will","am going to"],0,"Đe dọa → will."),(4,"The train ___ at 10:00 a.m. (lịch trình)",["leaves","is leaving"],0,"Lịch trình."),(4,"I ___ my doctor tomorrow afternoon. (đã hẹn)",["am meeting","meet"],0,"Hẹn đã sắp xếp."),
(5,"I think people ___ robots in most homes in the future.",["will use","are using"],0,"Dự đoán theo suy nghĩ."),(5,"The final match ___ at 20:00 tonight. (lịch trình)",["begins","will begin"],0,"Lịch trình → present simple."),
(6,"I ___ you a postcard when I arrive. (hứa)",["will send","send"],0,"Lời hứa."),(7,"There's a lot of food. Which sentence is correct?",["We are going to have leftovers.","We will have leftovers."],0,"Dựa trên bằng chứng."),
(7,"Someone knocks on the door. You say:",["I will get it.","I am getting it."],0,"Quyết định ngay."),(7,"You see a man walking toward a deep hole.",["You are going to fall into the hole!","You will fall into the hole!"],0,"Có bằng chứng."),
(7,"Which is correct?",["The museum opens at 9:00 a.m every day.","The museum is opening at 9:00 a.m every day."],0,"Lịch trình."),(7,"Which is correct?",["My sister will be twelve next Friday.","My sister is being twelve next Friday."],0,"will be.")]
finish(5,"Unit 5: Future Form",[s1,s2,s3,s4,s5,s6,s7],T)
