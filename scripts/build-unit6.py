# Unit 6 – Articles (sách trang 65–77)
import sys; sys.path.insert(0,"scripts")
from ulib import *
ART=["a","an","the"]; ZA=["a","Ø","the"]; ZT=["Ø","the"]
def sl(o,a): return {"sel":o,"a":a}
E1=[[["1. ",sl(["A","An","The"],2)," moon looks very bright tonight. Can we take a picture of it?"]],
[["2. My brother wants to study at ",sl(ART,0)," university in the UK."]],
[["3. Would you like ",sl(ART,0)," cup of tea? – Yes, please."]],
[["4. She is ",sl(ART,1)," honest woman who always tells the truth."]],
[["5. I have ",sl(ZA,1)," breakfast at 7:30 every morning."]],
[["6. My father plays ",sl(ART,2)," guitar in a local band."]],
[["7. He is ",sl(ART,1)," experienced engineer at this factory."]],
[["8. ",sl(["A","An","The"],2)," Amazon is the longest river in the world."]],
[["9. There is ",sl(ART,0)," useful piece of information in this book."]],
[["10. I usually go to ",sl(ZT,0)," school by ",sl(ZT,0)," bus because my house is quite far from there."]],
[["11. We are looking for ",sl(ART,0)," hotel near ",sl(ZT,1)," Hoan Kiem Lake."]],
[["12. ",sl(["A","An","The"],2)," rich should help ",sl(ART,2)," poor in our society."]],
[["13. She has ",sl(ART,0)," unique collection of ancient coins so she always keeps it carefully."]],
[["14. We saw ",sl(ART,1)," amazing documentary about ",sl(ZT,1)," environment yesterday."]],
[["15. ",sl(["Ø","The"],0)," mathematics is my favorite subject at school."]]]
R2=["A. Frequency (tần suất)","B. General forms of transport (phương tiện nói chung)","C. Group of people / Nationalities","D. Musical instruments (nhạc cụ)","E. An unfamiliar person (người lạ)","F. Uncountable noun (danh từ không đếm được)","G. General noun (danh từ chung)","H. Mountain ranges (dãy núi)","I. Superlative (so sánh nhất)","J. Illness (bệnh)"]
M2=[("A Mr. Alexander came to see you at the office this morning.",4),("The Vietnamese work very hard.",2),("He is an architect who has many years of experience working at this company.",5),("My family visits our grandparents once a month.",0),("Mount Everest is in the Himalayas.",7),
("I have learned to play the trumpet since I was ten.",3),("He exercises regularly, so he is the strongest in my class.",8),("She speaks French fluently because she has studied in France for three years.",6),("We crossed the river by boat.",1),("I think I have an earache. I should see a doctor.",9)]
E2=[MENU(f"{i}. {t}",R2,a) for i,(t,a) in enumerate(M2,1)]
def g(n,a): return I(n,a,"a / an / the / Ø") if False else None
A4=["a","an","the","Ø"]
def q(n,i): return [f"({n}) ",sl(A4,i)," "]
P3=[["My family decided to take ",*q(1,0),"trip to ",*q(2,2),"Netherlands last spring. We stayed in ",*q(3,0),"small apartment in ",*q(4,3),"Amsterdam. On ",*q(5,2),"first day, we rented ",*q(6,3),"bicycles to explore ",*q(7,2),"city. It was ",*q(8,1),"unforgettable experience because ",*q(9,3),"Dutch people are very friendly."],
["We visited ",*q(10,2),"Rijksmuseum and saw many famous paintings. In ",*q(11,2),"evening, we had ",*q(12,3),"dinner at ",*q(13,0),"traditional restaurant. My father ordered ",*q(14,0),"seafood dish, while my mother preferred ",*q(15,3),"vegetarian pasta. ",*q(16,2),"food was delicious."],
["We also learned ",*q(17,3),"Dutch phrases like “Dank je” which means ",*q(18,3),"“Thank you”. ",*q(19,2),"weather was ",*q(20,0),"bit cold, but we had a great time."]]
def fx(t,*alts): return FX(t,list(alts))
E5=[fx("I need an advice about which laptop to buy for my studies.",(["an"],["some"]),(["an","advice"],["some advice"])),
fx("The former president Obama visited Vietnam a few years ago.",(["The","former"],["Former"]),(["The"],["Ø"])),
fx("We went to Philippines and stayed near the Pacific Ocean.",(["Philippines"],["the Philippines"]),(["to","Philippines"],["to the Philippines"])),
fx("It takes a hour to get to the city center by train.",(["a"],["an"]),(["a","hour"],["an hour"])),
fx("She is most intelligent student I have ever met.",(["most"],["the most"]),(["is","most"],["is the most"])),
fx("My sister is learning the Chinese because she wants to work in Beijing.",(["the","Chinese"],["Chinese"]),(["the"],["Ø"])),
fx("Could you please turn off a light before you leave the room?",(["a"],["the"]),(["a","light"],["the light"])),
fx("The happiness is more important than money.",(["The","happiness"],["Happiness"]),(["The"],["Ø"])),
fx("I saw UFO last night. The UFO was glowing in the dark.",(["UFO"],["a UFO"]),(["saw","UFO"],["saw a UFO"])),
fx("We are going to have the dinner at a very expensive restaurant.",(["the","dinner"],["dinner"]),(["the"],["Ø"])),
fx("He lives in the France, but he works in the United Kingdom.",(["the","France"],["France"]),(["the"],["Ø"])),
fx("The blue is my favorite color because it represents peacefulness.",(["The","blue"],["Blue"]),(["The"],["Ø"])),
fx("I usually play the football with my friends on Sundays.",(["the","football"],["football"]),(["the"],["Ø"])),
fx("Have you ever climbed the Mount Fuji in Japan?",(["the","Mount","Fuji"],["Mount Fuji"]),(["the"],["Ø"])),
fx("He is the university professor with ten years of experience.",(["the"],["a"]),(["the","university"],["a university"]))]
CT=["1. Bạn chỉ vào một vật cụ thể trên bàn ăn mà cả hai cùng nhìn thấy.","2. Nói về nghề của một người trong gia đình với người mới gặp.","3. Mô tả thói quen ăn bữa giữa ngày.","4. Bàn về một khái niệm / cảm xúc chung trong giờ triết học.","5. Chỉ ra vật duy nhất trong hệ mặt trời.","6. Kể về chuyến đi tới một nước có tên một từ.","7. So sánh chiều cao các bạn trong lớp.","8. Nhắc lại người đã thấy trước đó lần thứ hai.","9. Nói về cách bạn thường đến trường.","10. Tập một nhạc cụ trong phòng âm nhạc."]
SE=[("Give a fork, please.","Give the fork, please."),("My father is an engineer.","My father is the engineer."),("We have lunch at 12.","We have the lunch at 12."),("The love is all we need.","Love is all we need."),("Look at the Sun!","Look at a Sun!"),("She traveled to Germany.","She traveled to the Germany."),("He is tallest boy.","He is the tallest boy."),("I saw a boy. A boy was lost.","I saw a boy. The boy was lost."),("I go to school by bus.","I go to school by the bus."),("I play the violin.","I play violin.")]
SEA=[1,0,0,1,0,0,1,1,0,0]
RS=["i. danh từ trừu tượng / không đếm được, nói chung","ii. vật duy nhất, độc nhất","iii. nhắc lại người / vật đã nói trước đó","iv. tên bữa ăn nói chung","v. vật cụ thể, rõ ràng với cả hai người","vi. trước so sánh nhất","vii. tên nước, thành phố, châu lục","viii. trước tên nhạc cụ","ix. by + phương tiện chung","x. nghề sau động từ to be"]
RA=[4,9,3,0,1,6,5,2,8,7]
E6=[[[CT[i]],["Câu đúng: ",{"menu":[SE[i][0],SE[i][1]],"a":SEA[i]}],["Lý do: ",{"menu":RS,"a":RA[i]}]] for i in range(10)]
# Ex6: (đáp án theo cặp A–J trong sách; câu đúng & lý do do cô Thủy duyệt)
def Q7(stem,qq,opts,a): return [[stem+"  —  "+qq],[{"menu":opts,"a":a}]]
E7=[Q7("1. Jack goes to Ø bed at 11 p.m.","Why is the “Zero article” used here?",["A. “bed” is a singular countable noun.","B. Jack goes there for its main purpose (sleeping).","C. We never use “the” with places starting with “b”."],1),
Q7("2. The mother is at the hospital now to meet a doctor.","Why is “the” used?",["A. It's a specific building, not for a check-up.","B. To show the mother is also a doctor.","C. Because “mother” is a specific person."],0),
Q7("3. I really like the watch you gave me.","What makes “watch” specific?",["A. It is an expensive gift.","B. The speaker mentioned it many times.","C. “you gave me” tells exactly which watch."],2),
Q7("4. A lion is a dangerous animal.","What does “A lion” represent?",["A. One specific lion the speaker sees.","B. Any lion, the whole species.","C. A pet lion in a house."],1),
Q7("5. Would you like to have lunch with us?","Why no article before “lunch”?",["A. Names of meals are generally used without articles.","B. The invitation is friendly.","C. “lunch” can never have an article."],0),
Q7("6. The dinner we had last night was great.","Why is “The” required?",["A. “dinner” always needs “the”.","B. It is a specific, defined meal.","C. All meals in restaurants use “the”."],1),
Q7("7. He is the manager of this company.","What does “the” tell us?",["A. He is one of many managers.","B. He holds a unique and specific role.","C. He has worked there for a long time."],1),
Q7("8. I love listening to Ø music.","Why Zero article?",["A. The speaker doesn't know the song.","B. “listening to” rejects articles.","C. “music” is an abstract noun used in a general sense."],2),
Q7("9. I saw a man. The man was wearing a hat.","What is the function of “The” in the second sentence?",["A. It shows this is the same person mentioned before.","B. To introduce a second, different man.","C. To describe the man's appearance."],0),
Q7("10. She plays the piano and Ø tennis.","Analyze the difference:",["A. “The” is for indoor, Zero is for outdoor activities.","B. “Piano” is countable, “tennis” is uncountable.","C. “The” for musical instruments, no article for sports."],2)]

s1=("A / An",[
 teach("Welcome to the Articles! · Mạo từ","Mạo từ (articles) đứng trước danh từ để cho biết danh từ đó xác định hay chưa xác định. Có 3 loại: a / an, the, và không có mạo từ (Ø).","Welcome to the Articles! · Chào mừng đến với Mạo từ!",
  use([("A / An: danh từ đếm được số ít, nói chung",f"{H('A')} dog is a loyal animal."),("Sau to be, have / have got",f"She is {H('a')} teacher. I have got {H('a')} new bicycle."),("Nghĩa “mỗi” (per)",f"The apples cost two dollars {H('a')} kilo."),("Trước người lạ (Mr / Mrs + họ)",f"{H('A')} Mrs. Johnson called you this morning."),("Tiền, tần suất, tốc độ, bệnh…",f"I go swimming twice {H('a')} week. She has {H('a')} cold.")])),
 teach("A hay An? · Nghe âm đầu!","A + âm phụ âm. An + âm nguyên âm. Chú ý: nghe âm, không nhìn chữ cái!","Listen to the sound! · Nghe âm đầu nhé!",
  "<table><tr><th>A + âm phụ âm</th><th>An + âm nguyên âm</th></tr><tr><td>a pen · a desk · a fish</td><td>an apple · an eraser</td></tr><tr><td><b>a</b> <b class='hl'>u</b>niversity (đọc /ju/)</td><td><b>an</b> <b class='hl'>u</b>ncle</td></tr><tr><td><b>a</b> <b class='hl'>h</b>ouse</td><td><b>an</b> <b class='hl'>h</b>our (h câm)</td></tr></table><div class='tip'>⚠️ <b>Không dùng a / an</b> trước danh từ không đếm được hay danh từ số nhiều: “I need <b class='hl'>some</b> water.” Trước tính từ: She is a beautiful girl (có danh từ theo sau).</div>"),
 sort("A or An?",[("a","a","âm phụ âm"),("n","an","âm nguyên âm")],[("a **pen**","a"),("an **apple**","n"),("a **university**","a"),("an **hour**","n"),("a **house**","a"),("an **umbrella**","n"),("a **unicorn**","a"),("an **egg**","n")]),
 quick([("She is ___ honest woman. 👩",["an","a"],0,"honest: h câm → an."),("I need ___ water. 💧",["some","a"],0,"Danh từ không đếm được dùng some."),("He studies at ___ university. 🎓",["a","an"],0,"university đọc /ju/ → a.")])
],"Chặng 1 xong! Em biết dùng a / an.")
s2=("THE",[
 teach("Khi nào dùng THE?","The dùng với danh từ đã xác định: nhắc lần hai, vật độc nhất, tên riêng đặc biệt.","When do we use the? · Khi nào dùng the?",
  use([("Vật cụ thể, hoặc nhắc lần thứ hai",f"I saw a cat in the park. {H('The')} cat was very friendly."),("Vật duy nhất, địa danh nổi tiếng",f"{H('The')} Sun, {H('the')} Eiffel Tower"),("Sông, biển, dãy núi, sa mạc, đại dương",f"{H('The')} Red River, {H('the')} Alps, {H('the')} USA"),("Nhạc cụ, điệu nhảy",f"{H('the')} piano, {H('the')} guitar, {H('the')} waltz"),("So sánh nhất; only, last, first",f"{H('the')} best, {H('the')} worst, you are {H('the')} only person…"),("Gia đình; the + tính từ (nhóm người)",f"{H('the')} Simpsons, {H('the')} rich, {H('the')} poor"),("Quốc tịch tận cùng -sh, -ch, -ese",f"{H('the')} Vietnamese, {H('the')} Dutch")])),
 teach("Lưu ý thêm về THE","","Little extra rules! · Vài lưu ý nhỏ!",
  "<div class='tip'>✅ <b>Có the:</b> the morning / afternoon / evening · the French Revolution (sự kiện lịch sử) · the King (chức danh)<br>❌ <b>Không the:</b> at night, at noon, by day · World War I · King Louis (chức danh + tên riêng) · Most students (most + danh từ)<br>🍂 Mùa: the spring / spring đều được.</div>"),
 sort("The or no article (Ø)?",[("t","the","có the"),("z","Ø","không mạo từ")],[("I play **the** guitar.","t"),("**The** Amazon is a long river.","t"),("Look at **the** Sun!","t"),("**Ø** Hanoi is a beautiful city.","z"),("I have **Ø** breakfast at 7.","z"),("She goes to **Ø** school by **Ø** bus.","z")]),
 quick([("___ Alps are in Europe. 🏔️",["The","Ø"],0,"Dãy núi → the."),("I go to ___ work at 8 a.m. 💼",["Ø","the"],0,"work (nơi làm việc) không có the."),("She has ___ breakfast at 7. 🍳",["Ø","the"],0,"Bữa ăn nói chung → Ø.")])
],"Chặng 2 xong! Em biết khi nào dùng the.")
s3=("Zero article (Ø) & practice",[
 teach("Zero article · Mạo từ không (Ø)","Có những danh từ không cần mạo từ nào.","No article needed! · Không cần mạo từ!",
  use([("Danh từ không đếm được, trừu tượng",f"{H('Ø')} Rice is the main food in Vietnam. {H('Ø')} Happiness is important."),("Nhận định chung",f"{H('Ø')} Children need love and care."),("Phương tiện nói chung: by + Ø",f"I'm interested in traveling by {H('Ø')} ship."),("Tên riêng, môn thể thao, bữa ăn, màu, ngôn ngữ, nước, thành phố, đường phố",f"{H('Ø')} Vietnam · {H('Ø')} soccer · {H('Ø')} English"),("Home, work; bed, school, church… dùng đúng mục đích",f"I go to {H('Ø')} school. Father is at {H('Ø')} home.")])+"<div class='tip'>⚠️ Không dùng the với tính từ sở hữu: <b>My</b> book (không phải “The my book”).</div>"),
]+chunks("Exercise 1","Circle the correct article to complete the sentences.","U6E1",E1,5,"Chọn mạo từ đúng"),"Chặng 3 xong! Em biết khi nào không cần mạo từ.")
s4=("Match the rules & Holiday in the Netherlands",[
 teach("Nối câu với quy tắc","Mỗi câu dùng một quy tắc mạo từ khác nhau. Em tìm đúng quy tắc nhé!","Which rule is it? · Đây là quy tắc nào?","<div class='tip'>🔎 Gợi ý: nhìn kỹ từ đứng trước danh từ (a, an, the, Ø) rồi tự hỏi: danh từ này là gì? (người lạ, nhạc cụ, so sánh nhất, bệnh…)</div>")
]+chunks("Exercise 2","Match the sentences (1 – 10) with the correct usage rules (A – J).","U6E2",E2,5,"Chọn quy tắc"),"Chặng 4 xong! Em nối đúng quy tắc.")
s5=("A trip to the Netherlands",[
 teach("Điền mạo từ vào bài đọc","A, AN, THE hay Ø (không có mạo từ).","Fill the gaps! · Điền vào chỗ trống!","<p style='font-size:60px;text-align:center;margin:4px'>🚲🌷🏛️</p>"),
 exp("Exercise 3","Read the text and fill in each gap with A, AN, THE, or Ø.","U6E3a",[P3[0]],vi="Kéo thả hoặc chạm để chọn (1/3)"),
 exp("Exercise 3","Read the text and fill in each gap with A, AN, THE, or Ø.","U6E3b",[P3[1]],vi="(2/3)"),
 exp("Exercise 3","Read the text and fill in each gap with A, AN, THE, or Ø.","U6E3c",[P3[2]],vi="(3/3)")
],"Chặng 5 xong! Em đã đi du lịch Hà Lan 🌷")
s6=("Find the mistake",[
 teach("Tìm lỗi về mạo từ","Mỗi câu có MỘT lỗi mạo từ. Chạm từ sai, rồi gõ lại phần đúng. Nếu là thừa mạo từ, em sửa bằng cách bỏ chữ the và gõ lại cụm đúng.","Find the mistake! · Tìm lỗi sai nhé!","<div class='tip'>🔎 Ví dụ: “She is <span class='hl'>most</span> intelligent student.” → <b>the most</b></div>")
]+chunks("Exercise 5","Find and correct ONE mistake regarding articles in each sentence.","U6E5",E5,5,"Chạm từ sai, gõ phần đúng"),"Chặng 6 xong! Em đã sửa lỗi mạo từ.")
s7=("Context, sentence, reason",[
 teach("Tình huống – câu – lý do","Đọc tình huống, chọn câu đúng, rồi chọn lý do.","Context matters! · Tình huống quyết định!","<div class='tip'>🧠 Mỗi tình huống có <b>một câu đúng</b> và <b>một lý do</b> (quy tắc). Đọc kỹ tình huống nhé!</div>")
]+chunks("Exercise 6","Match the Context (1 – 10) with the correct sentence and the correct Reason.","U6E6",E6,5,"Chọn câu đúng, rồi chọn lý do")+chunks("Exercise 7","Choose the best answer (A, B, or C) to each of the following questions.","U6E7",E7,5,"Chọn đáp án đúng nhất"),"Chặng 7 xong! Em đã hoàn thành Unit 6 🎉")
T=[(1,"She is ___ honest woman.",["an","a"],0,"honest: h câm."),(1,"He studies at ___ university.",["a","an"],0,"university: /ju/."),(1,"I need ___ water.",["some","a"],0,"Không đếm được → some."),(1,"The apples cost two dollars ___ kilo.",["a","an"],0,"a = mỗi."),
(2,"___ Alps are in Europe.",["The","Ø"],0,"Dãy núi."),(2,"I play ___ piano.",["the","Ø"],0,"Nhạc cụ."),(2,"He is ___ tallest boy in my class.",["the","Ø"],0,"So sánh nhất."),(2,"I saw a cat. ___ cat was friendly.",["The","A"],0,"Nhắc lại lần hai."),
(3,"I have ___ breakfast at 7.",["Ø","the"],0,"Bữa ăn."),(3,"She goes to school by ___ bus.",["Ø","the"],0,"by + phương tiện."),(3,"___ happiness is important.",["Ø","The"],0,"Danh từ trừu tượng."),(3,"I go to ___ work at 8 a.m.",["Ø","the"],0,"work."),
(4,"“Most students like English.” Which is right?",["Most students","The most students"],0,"most + N, không the."),(4,"“The Vietnamese work hard.” → rule:",["Nationality group","Uncountable"],0,"Nhóm người."),
(5,"My family stayed in ___ small apartment.",["a","an"],0,"small → a."),(5,"It was ___ unforgettable experience.",["an","a"],0,"u- đọc /ʌ/ → an."),
(6,"Which is correct?",["She is the only person who knows.","She is only person who knows."],0,"the only."),(6,"Which is correct?",["I need some advice.","I need an advice."],0,"advice không đếm được."),
(7,"Which is correct?",["He lives in France.","He lives in the France."],0,"Tên nước."),(7,"Which is correct?",["I play football on Sundays.","I play the football on Sundays."],0,"Thể thao: Ø.")]
finish(6,"Unit 6: Articles",[s1,s2,s3,s4,s5,s6,s7],T)
