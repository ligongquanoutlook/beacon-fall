const {chromium,assert,V,errors,open}=require('./战役测试工具.cjs');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const results=[];
 for(const [w,h] of [[320,568],[375,667],[390,844],[412,915],[1440,900]]){
   const d=V.fresh();d.won=32;d.stars.fill(3,0,32);d.parts=13441;d.chips=777;d.ranks.fill(3,0,32);d.nights.fill(5,0,32);d.records.fill(543,0,32);d.audio=false;
   const {p,click,shot}=await open(b,w,h,875,d);await click('#start');
   const row=await p.evaluate(()=>{
     const q=s=>document.querySelector(s),rect=sel=>q(sel).getBoundingClientRect();
     const bottom=rect('#nav').top;
     let clips=[],over=[],errors=[],worst=-1000;
     const touches=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>3&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>3;
     q('#chooseChapter').click();q('[data-chapter="0"]').click();
     for(let i=0;i<50;i++){
       if(i&&i%5===0)q('#nextChapter').click();
       q('[data-zone="'+i+'"]').click();q('#page').scrollTop=0;
       const diff=Math.round(rect('#depart').bottom-bottom);
       if(diff>0)clips.push([i+1,diff]);worst=Math.max(diff,worst);
       if(q('#page').scrollWidth>q('#page').clientWidth)errors.push(i+1);
       const pins=[...document.querySelectorAll('.pin')];
       for(let q=0;q<5;q++)for(let n=0;n<q;n++)for(const a of pins[q].children)for(const b of pins[n].children)if(touches(a.getBoundingClientRect(),b.getBoundingClientRect()))over.push(i+1);
       for(const label of ['.pin b','.pin span'])for(const e of document.querySelectorAll(label)){
        const a=e.getBoundingClientRect(),p=rect('.chart');
        if(a.left<p.left-2||a.right>p.right+2||['.mobHP','.mapBadge','.mapStar'].some(k=>touches(a,rect(k))))over.push(i+1);
       }
     }
     return {clips,over:[...new Set(over)],errors,worst}
   });
   console.log(w,'clipped',row.clips.length,'worst',row.worst,'collision',row.over.join(','),'overflow',row.errors.join(','));
   results.push(row);
   if(w<=390){await click('#chooseChapter');await click('[data-chapter="0"]');await shot('v60-'+w+'-replay')}
   await p.close();
 }
 assert.deepEqual(errors,[]);assert.ok(results.every(r=>!r.clips.length&&!r.over.length&&!r.errors.length))
 }finally{await b.close()}
})()
