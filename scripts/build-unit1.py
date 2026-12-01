import json
U="Unit 1: Present Simple and Present Continuous"
B="Ôn thi HSG vào lớp 6"
def L(title,kind,lesson,content,skills,**kw):
    d={"title":title,"kind":kind,"grade":5,"book":B,"unit":U,"lessonName":lesson,"skills":skills,"level":"A2","content":content}
    d.update(kw);return d
def mcq(q,opts,a,ex=""):return {"type":"mcq","q":q,"options":opts,"answer":a,"explain":ex}
def gap(q,ans,ex=""):return {"type":"gap","q":q,"answer":ans if isinstance(ans,list) else [ans],"explain":ex}
lessons=[]

# 0 - teaching page is added separately (external link)

# 1 MATCH games (từ phần lý thuyết của sách) — nhãn song ngữ cho học sinh tiểu học
lessons.append(L("1.1 Match: Which use?","match","Match game",{"pairs":[
 {"a":"My father works as a doctor.","b":"Permanent (việc lâu dài)"},
 {"a":"My mother prepares breakfast every day.","b":"Habit (thói quen)"},
 {"a":"Plants need sunlight to grow.","b":"Fact (sự thật hiển nhiên)"},
 {"a":"The train leaves at 6:30 a.m.","b":"Timetable (lịch trình)"},
 {"a":"She is looking for a better job.","b":"Now (đang xảy ra)"},
 {"a":"We are staying in a tent at present.","b":"Temporary (tạm thời)"},
 {"a":"The Browns are visiting us tonight.","b":"Plan (kế hoạch đã sắp xếp)"},
 {"a":"His English is getting better.","b":"Changing (đang thay đổi dần)"},
 {"a":"She's always interrupting me!","b":"Annoying (hay làm phiền, khó chịu)"}]},["grammar"]))
lessons.append(L("1.2 Match: Sarah's week","match","Match game",{"pairs":[
 {"a":"go to school (Mon–Sat)","b":"usually"},
 {"a":"have breakfast (every day)","b":"always"},
 {"a":"help her mom with housework (Mon–Fri)","b":"often"},
 {"a":"play sports with her friends (Wed, Sat)","b":"sometimes"},
 {"a":"eat out with her parents (Sun only)","b":"rarely / seldom"},
 {"a":"play online games (no day)","b":"never"}]},["grammar","vocabulary"]))
lessons.append(L("1.3 Match: Same verb, two meanings","match","Match game",{"pairs":[
 {"a":"I **think** he's Italian.","b":"**think** = believe (tin rằng)"},
 {"a":"Tom is **thinking** of moving house.","b":"**thinking** = considering (đang cân nhắc)"},
 {"a":"Katie **looks** happy.","b":"**looks** = seems (trông có vẻ)"},
 {"a":"They are **looking** at the paintings.","b":"**looking** at = nhìn ngắm"},
 {"a":"Sam is **seeing** his friends tonight.","b":"**seeing** = meeting (gặp gỡ)"},
 {"a":"Derek **has** a new car.","b":"**has** = owns (có, sở hữu)"},
 {"a":"We are **having** dinner at 8.","b":"**having** dinner = eating (đang ăn)"},
 {"a":"Paul is **tasting** the soup.","b":"**tasting** = trying (nếm thử)"}]},["grammar","vocabulary"]))

# 2.1 Ex2 circle -> câu có chỗ trống ..., hai đáp án A/B (câu 9 có 2 chỗ trống nên tách đôi)
c=[("Chloe … TV every evening after having dinner with her family.","Chloe",["watches","watch"],0),
("Andrew … lots of books, especially specialized research textbooks.","Andrew",["read","reads"],1),
("Dad … to work by bus every morning, so he always has to leave early.","Dad",["goes","go"],0),
("I … lots of water every day because it makes my skin stronger and lighter.","I",["drink","drinks"],0),
("Paul … his kite with his friends on windy days.","Paul",["flies","fly"],0),
("The children … at the shopping mall on Saturdays.","The children",["play","plays"],0),
("My grandparents … in a small house with a garden and a yard in the countryside.","My grandparents",["live","lives"],0),
("I usually … in the river near my house, and I sell them at the market every afternoon.","I",["fishes","fish"],1),
("The shop … at 8 a.m and closes at 8 p.m, so you can return items during this time.","The shop",["opens","open"],0),
("The shop opens at 8 a.m and … at 8 p.m, so you can return items during this time.","The shop",["closes","close"],0),
("She … very patient with her students, so she is always beloved by her students.","She",["is","are"],0)]
it=[mcq(f"{i+1}. {q}",["A. "+o[0],"B. "+o[1]],a,f"Subject: {s_} → {o[a]}.") for i,(q,s_,o,a) in enumerate(c)]
lessons.append(L("2.1 Choose the correct form of the verb","quiz","Present Simple – recognise",{"items":it},["grammar"]))

# 2.2 Ex1 sounds  (answer index)
W=[("walks","prevents","laughs","sees",3),("stays","cancels","sleeps","learns",2),("matches","hopes","roses","churches",1),("maps","proofs","picks","drowns",3),("pushes","dishes","buzzes","devotes",3),
("withdraws","likes","televisions","loves",1),("cookers","stops","works","paints",0),("watches","wishes","misses","declines",3),("products","procedures","types","kicks",1),("sounds","switches","causes","dishes",0),
("walks","fridges","matches","challenges",0),("words","coughs","laughs","stops",0),("witches","breaks","washes","finishes",1),("glasses","desks","brushes","horses",1),("crashes","faces","books","lunches",2),
("touches","joins","classes","brushes",1),("belongs","calls","gives","keeps",3),("resources","does","finishes","pages",1),("cuts","courses","experiences","finishes",0),("clubs","ranks","generates","creates",0),
("calculates","cups","lights","tables",3),("bikes","classes","washes","judges",0),("hugs","hunts","remembers","draws",1),("apartments","sticks","plants","flowers",3),("beaches","vases","sandwiches","photos",3)]
S={"/s/":"s","/z/":"z"}
def snd(w):
    # sound of the ending (checked by hand against the book key above)
    z=set("sees stays cancels learns drowns withdraws televisions loves cookers declines procedures sounds words belongs calls gives does clubs tables hugs remembers draws flowers photos bags".split())
    iz=set("matches roses churches pushes dishes buzzes watches wishes misses switches causes fridges challenges witches washes finishes glasses brushes crashes faces lunches touches classes resources pages courses experiences beaches vases sandwiches horses judges".split())
    return "/z/" if w in z else "/ɪz/" if w in iz else "/s/"
it=[]
for i,(a,b,c_,d,ans) in enumerate(W):
    o=[a,b,c_,d]
    others=[snd(x) for j,x in enumerate(o) if j!=ans]
    it.append(mcq(f"{i+1}. Choose the word whose underlined ending “-s/ -es” is pronounced differently from the others.",["A. "+a,"B. "+b,"C. "+c_,"D. "+d],ans,f"{o[ans]} → {snd(o[ans])}; the others → {others[0]}."))
for i,(a,b,c_,d,ans) in enumerate(W):
    o=[a,b,c_,d]; others={snd(x) for j,x in enumerate(o) if j!=ans}
    if not(len(others)==1 and snd(o[ans]) not in others): print('CHECK',i+1,o,[snd(x) for x in o])
lessons.append(L("2.2 Pronunciation: ending “-s/ -es”","quiz","Present Simple – sound",{"items":it},["pronunciation"]))

# 2.3 passage
P=[("John Fields 1) ____ (be) a farmer.","is"),("He 2) ____ (get up) at 5 o'clock in the morning.","gets up"),("(He) 3) ____ (wash) his face,","washes"),("(He) 4) ____ (get) dressed and","gets"),("(He) 5) ____ (have) breakfast.","has"),
("He 6) ____ (put on) his coat and","puts on"),("(He) 7) ____ (go) outside.","goes"),("He 8) ____ (milk) the cows early in the morning.","milks"),("His wife and children 9) ____ (not/get up) so early.",["don't get up","do not get up"]),("They 10) ____ (get up) at 7 o'clock.","get up"),
("His wife 11) ____ (feed) the chickens and then she","feeds"),("(she) 12) ____ (make) some tea for herself.","makes"),("The children 13) ____ (not/like) tea.",["don't like","do not like"]),("They 14) ____ (drink) milk.","drink"),
("At 7:30 a.m, John 15) ____ (take) the children to school.","takes"),("His wife 16) ____ (help) John on the farm and then she","helps"),("(she) 17) ____ (do) the housework.","does"),("At 4 o'clock in the afternoon, the children 18) ____ (come) home from school.","come"),
("Mrs Fields 19) ____ (cook) dinner.","cooks"),("John 20) ____ (not/help) his wife with the cooking because he can't cook.",["doesn't help","does not help"]),("In the evening, John and his wife 21) ____ (watch) TV or","watch"),("(they) 22) ____ (listen) to the radio.","listen"),
("The children 23) ____ (not/watch) TV.",["don't watch","do not watch"]),("They 24) ____ (do) their homework.","do"),("They all 25) ____ (go) to bed at 9:00 in the evening.","go")]
it=[gap("A DAY IN THE LIFE OF A FARMER — "+q,a) for q,a in P]
lessons.append(L("2.3 A day in the life of a farmer","quiz","Present Simple – produce",{"items":it},["grammar","reading"]))

# 3.1 dialogue
D=[("A: ____ (you/want) to come over tonight to play computer games?",["Do you want"]),("B: Sorry, I can't. I ____ (go) to the cinema with some friends from school.",["am going","'m going","I'm going"]),
("A: ____ (Ann/talk) on the phone?",["Is Ann talking"]),("B: No, she ____ (do) her homework right now.",["is doing","'s doing"]),
("A: How often ____ (you/go) swimming?",["do you go"]),
("A: Bob and Sophie ____ (study) hard these days.",["are studying"]),("B: Yes, I know. They ____ (want) to pass their exams.",["want"]),
("A: I'm so happy, Jim! My parents and I ____ (go) on holiday next week.",["are going"]),("B: That's great! Where ____ (you/go)?",["are you going"]),
("A: How long ____ (it/take) to travel to London by plane?",["does it take"])]
fix=lambda l:[x.replace("I'm going","am going") for x in l]
it=[gap("Put the verbs in brackets into the present simple or the present continuous. "+q,fix(a)) for q,a in D]
lessons.append(L("3.1 Present simple or present continuous? (dialogues)","quiz","Apply",{"items":it},["grammar"]))

# 3.2 letter
Lt=[("Hi Marvin, I 1) ____ (write) this letter from Portugal.","am writing"),("I 2) ____ (be) on holiday here with my family","am"),("and we 3) ____ (have) a great time.","are having"),
("Right now, I 4) ____ (lie) on the beach.","am lying"),("My little brother 5) ____ (play) on the sand with his toys","is playing"),("and my mother 6) ____ (watch) him.","is watching"),("My dad 7) ____ (swim) in the sea.","is swimming"),
("We 8) ____ (get up) late every day","get up"),("and 9) ____ (spend) most of our time sunbathing.","spend"),("This afternoon we 10) ____ (go) into town to do a little sightseeing.","are going"),
("Then my parents 11) ____ (take) us to a nice restaurant.","are taking"),("They 12) ____ (want) us to try the local cuisine.","want")]
it=[gap("Put the verbs in brackets into the correct form of the present continuous or the present simple. (Letter from Wendy) — "+q,a) for q,a in Lt]
lessons.append(L("3.2 A letter from Portugal","quiz","Apply",{"items":it},["grammar","reading"]))

# 3.3 mixed
M=[("1. My mother usually ____ (wake) up early,","wakes"),("____ (prepare) breakfast for the family, and","prepares"),("____ (leave) the house before 7 a.m for work.","leaves"),
("2. Let's go out quickly for some food. ____ (it / not / rain) now.",["It isn't raining","It is not raining","It's not raining"]),
("3. Normally, my mom ____ (cook) dinner for us,","cooks"),("but today we ____ (eat out) because she's busy at the store.","are eating out"),
("4. Sonia ____ (look) for a place to live.","is looking"),("She ____ (stay) with her sister until she finds somewhere.","is staying"),
("5. This soup ____ (taste) too salty.","tastes"),("____ (you / agree)?","Do you agree"),
("6. Mathematics ____ (be) my favorite subject,","is"),("although my classmates ____ (find) it difficult.","find"),
("7. He usually ____ (sleep) eight hours a night,","sleeps"),("but these days he ____ (stay) up late to cram for the final exam.","is staying")]
it=[gap("Put the verbs in brackets into the correct form of the present continuous or the present simple. "+q,a) for q,a in M]
lessons.append(L("3.3 Challenge: mixed sentences","quiz","Challenge",{"items":it},["grammar"]))

lessons=[l for l in lessons if l["kind"]=="match"]   # bài quiz đã chuyển sang trang kiểu sách (build-unit1-pages.py)
json.dump({"lessons":lessons},open("content/lessons.json","w"),ensure_ascii=False,indent=1)
print(len(lessons),[len(l["content"].get("items",l["content"].get("pairs",[]))) for l in lessons])
