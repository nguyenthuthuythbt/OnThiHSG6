// Thêm trang dạy "Learn it" của Unit 1 vào Kho bài (link nội bộ). Dùng: BASE=... TEACHER_USER=... TEACHER_PASSWORD=... node scripts/add-learn-link.mjs
const BASE=process.env.BASE||"http://localhost:3000";let ck="";
const call=async(m,p,b)=>{const r=await fetch(BASE+p,{method:m,headers:{"Content-Type":"application/json","X-Requested-With":"fetch",...(ck?{cookie:ck}:{})},body:b?JSON.stringify(b):undefined});const sc=r.headers.getSetCookie?.()||[];if(sc.length)ck=sc.map(c=>c.split(";")[0]).join("; ");const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(p+" "+r.status+" "+(j.error||""));return j};
await call("POST","/api/login",{username:process.env.TEACHER_USER,password:process.env.TEACHER_PASSWORD});
const r=await call("POST","/api/t/lessons/link",{title:"0. LEARN IT – Unit 1 grammar lesson (with games)",url:BASE+"/web/hsg6/unit1.html",skill:"grammar",grade:5,book:"Ôn thi HSG vào lớp 6",unit:"Unit 1: Present Simple and Present Continuous",lessonName:"Learn it",level:"A2",bridge:false});
console.log("OK",r.lesson.id);
