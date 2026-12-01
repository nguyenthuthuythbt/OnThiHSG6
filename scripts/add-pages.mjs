// Thêm các trang bài tập kiểu sách (có cầu nối điểm) vào Kho bài. BASE phải là địa chỉ web thật của app.
import fs from "node:fs";
const BASE=process.env.BASE||"http://localhost:3000";let ck="";
const call=async(m,p,b)=>{const r=await fetch(BASE+p,{method:m,headers:{"Content-Type":"application/json","X-Requested-With":"fetch",...(ck?{cookie:ck}:{})},body:b?JSON.stringify(b):undefined});const sc=r.headers.getSetCookie?.()||[];if(sc.length)ck=sc.map(c=>c.split(";")[0]).join("; ");const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(p+" "+r.status+" "+(j.error||""));return j};
await call("POST","/api/login",{username:process.env.TEACHER_USER,password:process.env.TEACHER_PASSWORD});
const have=new Set((await call("GET","/api/t/lessons")).lessons.map(l=>l.title));
const FILE=process.argv[2]||"content/stages.json";const DATA=JSON.parse(fs.readFileSync(FILE,"utf8"));
for(const [file,title,lessonName,skill] of DATA.lessons){
  if(have.has(title)){console.log("đã có:",title);continue}
  const r=await call("POST","/api/t/lessons/link",{title,url:BASE+"/web/hsg6/"+file,skill,grade:5,book:"Ôn thi HSG vào lớp 6",unit:DATA.unit,lessonName,level:"A2",bridge:true});
  console.log("✔",title,r.lesson.id);
}
