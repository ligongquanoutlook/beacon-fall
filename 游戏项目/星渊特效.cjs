'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'验证'),url=require('node:url').pathToFileURL(path.join(__dirname,process.argv.includes('--preview')?'验证/战役候选.html':'雾港尸潮.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true}),errors=[];
 try{
  const p=await b.newPage({viewport:{width:1060,height:880},offline:true});p.on('pageerror',e=>errors.push(String(e)));await p.goto(url);
  const result=await p.evaluate(async()=>{
    const shots=[],bg=new Image();bg.src=getComputedStyle(document.getElementById('backdrop')).backgroundImage.split('url("').pop().split('")')[0];
    const canvas=document.createElement('canvas');canvas.width=1060;canvas.height=880;const ctx=canvas.getContext('2d');
    const w=document.createElement('canvas');w.width=720;w.height=1281;
    const street=document.createElement('div');street.className='mutScene';document.body.appendChild(street);
    const raw=getComputedStyle(street).backgroundImage.match(/url\("([^"]+)"\)/);
    if(raw){bg.src=raw[1];await bg.decode()}
    const perf=[];
    for(const [j,[i,rank,t]] of [[4,6,.85],[1,6,.67],[4,3,1.43],[4,6,1.64]].entries()){
     const s=tideScene(w,i,rank);const time=performance.now();const count=Math.round(t*60);
     for(let z=0;z<count;z++){s.step(1/60,()=>{});if(z%3===0)s.art.draw(s.g,3/60)}
     perf.push([i,rank,s.g.surge.casts,Math.round((performance.now()-time)/count*3)]);
     const x=j%2*530,y=(j>>1)*440;
     ctx.save();ctx.beginPath();ctx.rect(x,y,530,440);ctx.clip();ctx.fillStyle='#0c2029';ctx.fillRect(x,y,530,440);
     if(raw)ctx.drawImage(bg,x,y-124,530,942);ctx.drawImage(w,x,y-124,530,942);ctx.restore()
    }
    return {perf,pic:canvas.toDataURL('image/jpeg',.96).split(',')[1]}
  });
  console.log(result.perf);assert.deepEqual(errors,[]);fs.writeFileSync(path.join(root,'v160-particles.jpg'),Buffer.from(result.pic,'base64'))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
