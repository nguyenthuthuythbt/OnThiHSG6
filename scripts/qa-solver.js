// Bộ giải tự động để kiểm tra mọi trang chặng chạy hết từ đầu đến cuối.
// Cách dùng: chép tạm vào public/web/hsg6/_solver.js, mở một trang chặng trong trình duyệt, nhúng bằng <script src="/web/hsg6/_solver.js">,
// đọc window.__log. XOÁ _solver.js sau khi kiểm tra.
(async()=>{
const spec=JSON.parse(document.documentElement.innerHTML.match(/KIDS\((.*)\)<\/script>/s)[1]);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const Q=(s,r)=>(r||document).querySelector(s), QA=(s,r)=>Array.from((r||document).querySelectorAll(s));
window.confirm=()=>true;const errs=[];window.addEventListener('error',e=>errs.push(String(e.message)));
const strip=t=>t.toLowerCase().replace(/[.,!?"“”]/g,'').replace(/\s+/g,' ').trim();
const log=[];
for(let i=0;i<spec.steps.length;i++){
 const s=spec.steps[i];
 try{
 if(s.t==='teach'){ QA('.flip').forEach(f=>f.click()); }
 else if(s.t==='quick'){ const cards=QA('#app .card').slice(1); s.qs.forEach((q,j)=>{ QA('.opt',cards[j])[q.a].click(); }); }
 else if(s.t==='sort'){ for(const it of s.items){ const chip=QA('.chip').find(c=>c.textContent===it.w.replace(/\*\*/g,'')&&c.style.display!=='none'); chip.click(); const bi=s.buckets.findIndex(b=>b.k===it.k); QA('.bk')[bi].click(); } }
 else if(s.t==='build'){ for(const it of s.sents){
     if(typeof it==='string'){ for(const w of it.split(' ')){ const ch=QA('.chip').find(c=>c.textContent===w&&c.style.display!=='none'); ch.click(); } }
     else { let rest=strip(it.ok[0]); for(let k=0;k<it.chips.length;k++){ const ch=QA('.chip').find(c=>c.style.display!=='none'&&rest.startsWith(strip(c.textContent))); rest=rest.slice(strip(ch.textContent).length).trim(); ch.click(); } }
     const nb=QA('.btn').find(b=>b.textContent.startsWith('Next sentence')); if(nb) nb.click(); } }
 else if(s.t==='match'){ for(const pr of s.pairs){ const a=pr[0].replace(/\*\*/g,''), b=pr[1].replace(/\*\*/g,''); const l=QA('.pb').find(x=>x.textContent===a); const r=QA('.pb').find(x=>x.textContent===b&&x!==l); l.click(); r.click(); } }
 else if(s.t==='write'){ QA('.btn').find(b=>b.textContent.includes('Done')).click(); }
 else if(s.t==='ex'){ const flat=[]; const segs=(arr)=>arr.forEach(x=>{ if(Array.isArray(x)) segs(x); else if(x&&typeof x==='object') flat.push(x); });
   (s.items?s.items:s.paras).forEach(it=>segs(it));
   const picks=QA('.pick'),rads=QA('.rad'),menus=QA('select.menu'),fixes=QA('.fixline');
   const plainIns=QA('input.blank').filter(x=>!x.parentNode.previousSibling||!(x.parentNode.previousSibling.classList&&x.parentNode.previousSibling.classList.contains('fixline')));
   let plainIdx=0,si=0,pi=0,ri=0,mi=0,fi=0;
   for(const p of flat){
     if(p.in){ plainIns[plainIdx].value=p.in[0]; plainIdx++; }
     else if(p.sel){ QA('.dbank')[si].children[p.a].click(); si++; }
     else if(p.pick){ QA('.pw',picks[pi])[p.a].click(); pi++; }
     else if(p.rad){ rads[ri].children[p.a].click(); ri++; }
     else if(p.menu){ menus[mi].value=String(p.a); mi++; }
     else if(p.fix){ const fl=fixes[fi]; const alt=p.fix.alts[0]; const tk=QA('.tk',fl).find(t=>t.textContent.replace(/[.,!?"“”;]/g,'').toLowerCase()===alt.w[0]); tk.click(); const inp=fl.nextSibling.querySelector('input'); inp.value=alt.a[0]; fi++; }
   }
   QA('.btn').find(b=>b.textContent.includes('Check')).click(); await sleep(50);
   log.push(s.taskId+': '+Q('.result').textContent); }
 else if(s.t==='test'){ QA('.opt')[s.q.a].click(); }
 }catch(e){ log.push('ERR step '+i+' '+s.t+': '+e.message); }
 await sleep(30);
 const nx=QA('.foot .btn').find(b=>b.textContent.startsWith('Next')||b.textContent.startsWith('Finish'));
 if(!nx||nx.disabled){ log.push('step '+i+' ('+s.t+') NEXT DISABLED'); break; }
 nx.click(); await sleep(30);
}
const en=Q('.end h2'), er=Q('.end .result');
log.push('END: '+(en?en.textContent:'no end')+' | '+(er?er.textContent:''));
window.__log=log.concat(errs);
})(); 'started'
