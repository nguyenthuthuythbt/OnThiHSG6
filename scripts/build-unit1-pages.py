# Sinh các trang bài tập kiểu sách cho Unit 1 (nguyên văn bài tập của sách) vào public/web/hsg6/
import json,os
OUT="content/ex-src"
HEAD='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s</title><link rel="stylesheet" href="ex.css"></head><body><div id="app"></div><script src="bridge.js"></script><script src="ex.js"></script><script>EX(%s)</script></body></html>'
def page(fn,title,spec):
    open(f"{OUT}/{fn}","w").write(HEAD%(title,json.dumps(spec,ensure_ascii=False)))
pages=[]   # (file, title, lessonName, skill)

# ---- 2.1
C=[("Chloe","TV every evening after having dinner with her family.",["watches","watch"],0),
("Andrew","lots of books, especially specialized research textbooks.",["read","reads"],1),
("Dad","to work by bus every morning, so he always has to leave early.",["goes","go"],0),
("I","lots of water every day because it makes my skin stronger and lighter.",["drink","drinks"],0),
("Paul","his kite with his friends on windy days.",["flies","fly"],0),
("The children","at the shopping mall on Saturdays.",["play","plays"],0),
("My grandparents","in a small house with a garden and a yard in the countryside.",["live","lives"],0),
("I usually","in the river near my house, and I sell them at the market every afternoon.",["fishes","fish"],1),
("The shop","at 8 a.m and closes at 8 p.m, so you can return items during this time.",["opens","open"],0),
("The shop opens at 8 a.m and","at 8 p.m, so you can return items during this time.",["closes","close"],0),
("She","very patient with her students, so she is always beloved by her students.",["is","are"],0)]
items=[[[s+" ",{"sel":o,"a":a}," "+rest]] for s,rest,o,a in C]
page("u1-2-1.html","Exercise 2",{"label":"Exercise 2","instr":"Choose the correct form of the verb.","taskId":"U1E2","items":items})
pages.append(("u1-2-1.html","2.1 Choose the correct form of the verb","Present Simple – recognise","grammar"))

# ---- 2.2  (gạch chân đúng như sách)
S=[[("walks","s"),("prevents","s"),("laughs","s"),("sees","s")],[("stays","s"),("cancels","s"),("sleeps","s"),("learns","s")],[("matches","es"),("hopes","es"),("roses","es"),("churches","es")],
[("maps","s"),("proofs","s"),("picks","s"),("drowns","s")],[("pushes","es"),("dishes","es"),("buzzes","es"),("devotes","es")],[("withdraws","s"),("likes","es"),("televisions","s"),("loves","es")],
[("cookers","s"),("stops","s"),("works","s"),("paints","s")],[("watches","es"),("wishes","es"),("misses","es"),("declines","es")],[("products","s"),("procedures","s"),("types","s"),("kicks","s")],
[("sounds","s"),("switches","es"),("causes","es"),("dishes","es")],[("walks","s"),("fridges","es"),("matches","es"),("challenges","es")],[("words","s"),("coughs","s"),("laughs","s"),("stops","s")],
[("witches","es"),("breaks","s"),("washes","es"),("finishes","es")],[("glasses","es"),("desks","s"),("brushes","es"),("horses","es")],[("crashes","es"),("faces","es"),("books","s"),("lunches","es")],
[("touches","es"),("joins","s"),("classes","es"),("brushes","es")],[("belongs","s"),("calls","s"),("gives","es"),("keeps","s")],[("resources","es"),("does","es"),("finishes","es"),("pages","es")],
[("cuts","s"),("courses","es"),("experiences","es"),("finishes","es")],[("clubs","s"),("ranks","s"),("generates","s"),("creates","s")],[("calculates","s"),("cups","s"),("lights","s"),("tables","s")],
[("bikes","es"),("classes","es"),("washes","es"),("judges","es")],[("hugs","s"),("hunts","s"),("remembers","s"),("draws","s")],[("apartments","s"),("sticks","s"),("plants","s"),("flowers","s")],
[("beaches","es"),("vases","es"),("sandwiches","es"),("photos","s")]]
ANS=[3,2,1,3,3,1,0,3,1,0, 0,0,1,1,2,1,3,1,0,0, 3,0,1,3,3]
z=set("sees stays cancels learns drowns withdraws televisions loves cookers declines procedures sounds words belongs calls gives does clubs tables hugs remembers draws flowers photos".split())
iz=set("matches roses churches pushes dishes buzzes watches wishes misses switches causes fridges challenges witches washes finishes glasses brushes crashes faces lunches touches classes resources pages courses experiences beaches vases sandwiches horses judges".split())
snd=lambda w:"/z/" if w in z else "/ɪz/" if w in iz else "/s/"
items=[]
for i,row in enumerate(S):
    ws=[w for w,_ in row]; a=ANS[i]
    others={snd(w) for j,w in enumerate(ws) if j!=a}
    assert len(others)==1 and snd(ws[a]) not in others,(i+1,ws)
    why=f"{ws[a]} = {snd(ws[a])}; the others = {others.copy().pop()}"
    items.append([[{"pick":[{"w":w,"u":u} for w,u in row],"a":a,"why":why}]])
page("u1-2-2.html","Exercise 1",{"label":"Exercise 1","instr":"Choose the word whose underlined ending “-s/ -es” is pronounced differently from the others.","taskId":"U1E1","items":items,"pickMode":True})
pages.append(("u1-2-2.html","2.2 Pronunciation: ending “-s/ -es”","Present Simple – sound","pronunciation"))

# ---- 2.3 passage
def I(n,ans,h): return {"n":n,"in":ans if isinstance(ans,list) else [ans],"hint":h}
P=[["John Fields ",I(1,"is","be")," a farmer. He ",I(2,["gets up"],"get up")," at 5 o'clock in the morning. He ",I(3,"washes","wash")," his face, ",I(4,"gets","get")," dressed and ",I(5,"has","have")," breakfast. He ",I(6,"puts on","put on")," his coat and ",I(7,"goes","go")," outside. He ",I(8,"milks","milk")," the cows early in the morning."],
["His wife and children ",I(9,["don't get up","do not get up"],"not/get up")," so early. They ",I(10,"get up","get up")," at 7 o'clock. His wife ",I(11,"feeds","feed")," the chickens and then she ",I(12,"makes","make")," some tea for herself. The children ",I(13,["don't like","do not like"],"not/like")," tea. They ",I(14,"drink","drink")," milk."],
["At 7:30 a.m, John ",I(15,"takes","take")," the children to school. His wife ",I(16,"helps","help")," John on the farm and then she ",I(17,"does","do")," the housework. At 4 o'clock in the afternoon, the children ",I(18,"come","come")," home from school."],
["Mrs Fields ",I(19,"cooks","cook")," dinner. John ",I(20,["doesn't help","does not help"],"not/help")," his wife with the cooking because he can't cook. In the evening, John and his wife ",I(21,"watch","watch")," TV or ",I(22,"listen","listen")," to the radio. The children ",I(23,["don't watch","do not watch"],"not/watch")," TV. They ",I(24,"do","do")," their homework."],
["They all ",I(25,"go","go")," to bed at 9:00 in the evening."]]
page("u1-2-3.html","Exercise 3",{"label":"Exercise 3","instr":"Complete the passage with the correct form of the verbs in brackets.","title":"A DAY IN THE LIFE OF A FARMER","taskId":"U1E3","img":"👨‍🌾🚜","paras":P})
pages.append(("u1-2-3.html","2.3 A day in the life of a farmer","Present Simple – produce","grammar"))

# ---- 3.1 dialogues
def D(a,h,*rest): return I(None,a,h)
def blank(ans,h): return {"in":ans if isinstance(ans,list) else [ans],"hint":h}
items=[
 [["A: ",blank(["do you want"],"you/want")," to come over tonight to play computer games?"],["B: Sorry, I can't. I ",blank(["am going","'m going","i'm going"],"go")," to the cinema with some friends from school."]],
 [["A: ",blank(["is ann talking"],"Ann/talk")," on the phone?"],["B: No, she ",blank(["is doing","'s doing","she's doing"],"do")," her homework right now."]],
 [["A: How often ",blank(["do you go"],"you/go")," swimming?"],["B: Three times a week."]],
 [["A: Bob and Sophie ",blank(["are studying"],"study")," hard these days."],["B: Yes, I know. They ",blank(["want"],"want")," to pass their exams."]],
 [["A: I'm so happy, Jim! My parents and I ",blank(["are going"],"go")," on holiday next week."],["B: That's great! Where ",blank(["are you going"],"you/go"),"?"]],
 [["A: How long ",blank(["does it take"],"it/take")," to travel to London by plane?"],["B: About three hours."]]]
page("u1-3-1.html","Exercise 1",{"label":"Exercise 1","instr":"Put the verbs in brackets into the present simple or the present continuous.","taskId":"U1P1","items":items})
pages.append(("u1-3-1.html","3.1 Present simple or present continuous? (dialogues)","Apply","grammar"))

# ---- 3.2 letter
P=[["Hi Marvin,"],
["I ",I(1,"am writing","write")," this letter from Portugal. I ",I(2,"am","be")," on holiday here with my family and we ",I(3,"are having","have")," a great time."],
["Right now, I ",I(4,"am lying","lie")," on the beach. My little brother ",I(5,"is playing","play")," on the sand with his toys and my mother ",I(6,"is watching","watch")," him. My dad ",I(7,"is swimming","swim")," in the sea."],
["I just love it here. We ",I(8,"get up","get up")," late every day and ",I(9,"spend","spend")," most of our time sunbathing."],
["This afternoon we ",I(10,"are going","go")," into town to do a little sightseeing. Then my parents ",I(11,"are taking","take")," us to a nice restaurant. They ",I(12,"want","want")," us to try the local cuisine. I hope it tastes good!"],
["Well, that's all for now. See you when I get back!"],["Take care,"],["Wendy"]]
page("u1-3-2.html","Exercise 2",{"label":"Exercise 2","instr":"Put the verbs in brackets into the correct form of the present continuous or the present simple.","taskId":"U1P2","img":"🏖️","paras":P})
pages.append(("u1-3-2.html","3.2 A letter from Portugal","Apply","grammar"))

# ---- 3.3
items=[
 [["My mother usually ",blank("wakes","wake")," up early, ",blank("prepares","prepare")," breakfast for the family, and ",blank("leaves","leave")," the house before 7 a.m for work."]],
 [["Let's go out quickly for some food. ",blank(["it isn't raining","it is not raining","it's not raining"],"it / not / rain")," now."]],
 [["Normally, my mom ",blank("cooks","cook")," dinner for us, but today we ",blank("are eating out","eat out")," because she's busy at the store."]],
 [["Sonia ",blank("is looking","look")," for a place to live. She ",blank("is staying","stay")," with her sister until she finds somewhere."]],
 [["This soup ",blank("tastes","taste")," too salty. ",blank("do you agree","you / agree"),"?"]],
 [["Mathematics ",blank("is","be")," my favorite subject, although my classmates ",blank("find","find")," it difficult."]],
 [["He usually ",blank("sleeps","sleep")," eight hours a night, but these days he ",blank("is staying","stay")," up late to cram for the final exam."]]]
page("u1-3-3.html","Exercise 3",{"label":"Exercise 3","instr":"Put the verbs in brackets into the correct form of the present continuous or the present simple.","taskId":"U1P3","items":items})
pages.append(("u1-3-3.html","3.3 Challenge: mixed sentences","Challenge","grammar"))
json.dump(pages,open("content/ex-src/pages.json","w"),ensure_ascii=False,indent=1)
print(len(pages),"pages")
