// 超级融合按战斗时钟推进。试演、战役和无画面模拟共用命中、控制和伤害记录。
const Aurora=(()=>{
'use strict';
const list=[
 ['焚星坍缩','rift','meteor','#ffae59','sun',94,8,'引力井吞入三颗陨星，中心内爆，对首领追加伤害。',[.32,.60,.88,1.22]],
 ['霜棱导电','frost','arc','#85faff','snow',90,7,'冰棱冻结敌人，再传导两轮闪电。受冻目标承受更高电伤。',[.15,.56,.98]],
 ['烈焰龙卷','meteor','siren','#ff815a','wave',92,7,'火旋风沿街逆行，持续灼烧并震退沿途敌人。',[.18,.43,.68,.93,1.18,1.43]],
 ['雷暴黑洞','arc','rift','#b393ff','rift',95,8,'雷暴卷向暗核，连续落下四道闪电，最后一击眩晕。',[.24,.54,.84,1.14]],
 ['冰翼突袭','drone','frost','#83caff','drone',96,7,'冰雾先减速敌人，两架冰翼战机从防线依次出击，交叉集火。',[.22,.64,1.06]],
 ['回声矩阵','siren','drone','#60ffca','horn',94,9,'三道声波击退前排。最后一道波命中后补充 10 点护盾。',[.17,.63,1.09]]
].map(([name,a,b,color,icon,r,cd,desc,beats],i)=>({i,key:'nova'+i,name,pair:[a,b],color,icon,r,cd,desc,beats}));
const forms=[
 ['恒星葬火','陨星内爆后留下持续燃烧的火海。'],
 ['极光雪崩','最后一次放电击碎冰层，再冻结敌人 1.2 秒。'],
 ['双生焰旋','两股火旋风分开推进，同时命中时叠加伤害。'],
 ['万钧坍缩','末段引爆两侧引力井，随后持续牵引。'],
 ['霜隼天幕','交叉扫射后，冰雾中的敌人再受一次追击。'],
 ['沧海回响','末段击退更强，护盾提升至 22 点。']
];
list.forEach((a,i)=>{[a.title,a.detail]=forms[i]});
const evolved=(g,a,k)=>a.pair.every(n=>g.skills[n]+Number(k===n)>=5);
const by=Object.fromEntries(list.map(x=>[x.key,x]));
const init=g=>{g.nova={open:[],running:[],gate:0,ready:{},counts:{},forms:new Set(),echoes:[],echoCD:{},echoCounts:{}}};
const next=(g,k)=>list.filter(a=>!g.nova.open.includes(a)&&a.pair.every(n=>g.skills[n]+(n===k?1:0)>=3));
function unlock(g){
 for(const a of next(g,null)){g.nova.open.push(a);g.emit('resonance',{a})}
 for(const a of g.nova.open)if(!g.nova.forms.has(a.key)&&evolved(g,a)){
  g.nova.forms.add(a.key);g.emit('ascension',{a})
 }
}
function aim(g,a){
 let best,count=-1;
 const active=g.active().filter(z=>!z.hidden);
 for(const z of active){
   const n=active.reduce((s,t)=>s+Number((t.x-z.x)**2+(t.y-z.y)**2<a.r*a.r),0)+Number(z.kind==='b')*5+z.y/1000;
   if(n>count){count=n;best=z}
 }
 return best
}
function center(f,t){
 const ratio=Math.min(1,t/1.45);
 return f.a.i===2?{x:f.x+30*Math.sin(ratio*6.283),y:f.y-112*ratio}:{x:f.x,y:f.y}
}
function centers(f,t){
 const p=center(f,t);
 if(!f.evolved||f.a.i!==2)return [p];
 const gap=34+49*Math.sin(Math.min(1,t/1.68)*Math.PI);
 return [-1,1].map(side=>({x:p.x+side*gap,y:p.y}))
}
function wells(g,p,r,source,power){
 // 双星优先覆盖主井以外的敌人，边角处改在纵向延伸，不在主井中心堆叠。
 const small=Math.min(52,Math.max(38,r*.44)),used=[p],live=g.active().filter(z=>!z.hidden);
 const line=g.morph.top||148,low=g.morph.bottom||665;
 for(const side of [-1,1]){
   let best=-Infinity,pos;
   for(let i=0;i<32;i++){
    const a=i*Math.PI/16;
    const q={x:p.x+r*1.09*Math.cos(a),y:p.y+r*1.09*Math.sin(a)};
    if(q.x<35||q.x>445||q.y<line||q.y>low-4)continue;
    if(used.some(t=>Math.hypot(q.x-t.x,q.y-t.y)<r*.92))continue;
    let score=side*Math.cos(a)-.1*Math.sin(a);
    for(const t of live){
      const d=Math.hypot(t.x-q.x,t.y-q.y);
      if(d<=small)score+=(Math.hypot(t.x-p.x,t.y-p.y)>r?3:.34)*(1-d/small*.28)
    }
    if(score>best){best=score;pos=q}
   }
   if(!pos)continue;used.push(pos);
   g.zone('rift',pos,small,1.56,power,source);
   Object.assign(g.fields.at(-1),{twin:true,umbra:true})
 }
}
function echo(g,k,z,base,r){
 const b=g.outfit,s=g.nova,dark=b.dark[k],full=b.ranks[k]>=6;
 if((!full&&!dark)||!g.skills[k]||g.clock<(s.echoCD[k]||0))return;
 s.echoCD[k]=g.clock+(dark&&full?5:8);s.echoCounts[k]=(s.echoCounts[k]||0)+1;
 const p={x:z.x,y:z.y};
 g.emit('umbra',{k,first:s.echoCounts[k]===1});
 if(k==='rift'){wells(g,p,r||95,'rift',base*.12);return}
 if(k==='meteor'){
  for(const side of [-1,1])g.zone('fire',{x:p.x+side*52,y:p.y},60,2,base*.115,'fire');
  return
 }
 if(k==='siren'){
   const old=g.shield;g.shield=Math.max(old,Math.min(160,old+16));
   g.contributions.siren??={hits:0,kills:0,boss:0,time:0,repair:0,shield:0};
   g.contributions.siren.shield+=g.shield-old;
   for(const t of g.active())if(g.covers(t))t.kick=Math.max(t.kick,t.kind==='b'?67:760);
   g.emit('darkHit',{k,z:p,r:150});return
 }
 if(k==='frost'){s.echoes.push({k,p,wait:.54,r:r||88,power:base*.59});return}
 const arc=k==='arc',targets=g.active().filter(t=>!t.hidden).sort((a,b)=>(arc?Number(b.kind==='b')-Number(a.kind==='b'):0)||b.hp-a.hp);
 targets.slice(0,arc?3:2).forEach((track,i)=>s.echoes.push({k,track,wait:.09+.16*i,power:base*(arc?1.16:1.68)}))
}
function echoes(g,dt){
 const q=g.nova.echoes;
 for(let i=q.length-1;i>=0;i--){
  const e=q[i];if((e.wait-=dt)>0)continue;
  q.splice(i,1);const {k,r,track,p,power}=e;
  if(track&&(!g.active().includes(track)||track.hidden))continue;
  g.emit('darkHit',{k,z:track||p,r});
  for(const t of track?[track]:g.active()){
   if(!track&&(t.x-p.x)**2+(t.y-p.y)**2>r*r)continue;
   if(k==='frost')g.control(t,k,.87,1.3);
   if(k==='arc')g.control(t,k,.54);
   g.damage(t,power,k)
  }
 }
}
function launch(g,a,z){
 const s=g.nova,n=s.counts[a.key]=(s.counts[a.key]||0)+1;
 const f={a,evolved:evolved(g,a),x:z.x,y:a.i===2?Math.min(640,z.y+58):z.y,age:0,life:a.beats.at(-1)+.49,beat:0};
 s.running.push(f);s.gate=g.clock+1.85;s.ready[a.key]=g.clock+a.cd;
 if(a.i===0||a.i===3){g.zone('rift',f,a.r,1.52,0,a.key);g.fields.at(-1).polar=a.i+1}
 g.emit('supercast',{a,z,first:n===1,evolved:f.evolved})
}
function pulse(g,f,j){
 const a=f.a,last=j===a.beats.length-1,p=center(f,a.beats[j]),id=a.i,points=centers(f,f.age);
 if(last&&f.evolved){
   if(id===0)g.zone('fire',p,a.r,2.35,22,'fire');
   if(id===3)wells(g,p,a.r,'arc',22)
 }
 const scale=1+.085*(g.skills[a.pair[0]]+g.skills[a.pair[1]]-6),added=1+(g.outfit.stats.link||0)/100;
 let hits=0;
 for(const z of g.active()){
   const x=z.x-p.x,y=z.y-p.y;
   let overlap=0;
   for(const q of points)if((z.x-q.x)**2+(z.y-q.y)**2<=a.r*a.r)overlap++;
   if(!overlap)continue;
   let power,src;
   if(id===0){src=last?'collapse':'meteor';power=last?(z.kind==='b'?140:96):38}
   if(id===1){src=j?'arc':'frost';power=j?(z.cold>0?76:52):45;if(!j)g.control(z,a.key,.66,1.48)}
   if(id===2){src='fire';power=34;z.scorch=.8;if(last)z.kick=Math.max(z.kick,z.kind==='b'?28:210)}
   if(id===3){src='arc';power=last?86:44;if(last)g.control(z,a.key,.66)}
   if(id===4){
     if(j&&Math.abs(y+(j===1?1:-1)*x*.55)>84)continue;
     src=j?'drone':'frost';power=j?108:39;if(!j)g.control(z,a.key,0,1.96)
   }
   if(id===5){src=j===1?'drone':'horn';power=56;z.kick=Math.max(z.kick,z.kind==='b'?23:f.evolved&&last?318:148)}
   if(f.evolved){
     if(id===1&&last)g.control(z,a.key,1.2,1.8);
     if(id===2)power*=overlap>1?1.55:1;
     if(id===3&&last)power+=48;
   }
    const air=(id===4&&j||id===5&&j===1)?g.wing.assist(f,j,a.beats[j]):null;
    hits++;g.damage(z,power*scale*added,src,a.key,air)
 }
 if(id===5&&hits&&last){let old=g.shield;g.shield=Math.max(old,Math.min(160,old+(f.evolved?22:10)));g.contributions[a.key]??={hits:0,kills:0,boss:0,time:0,repair:0,shield:0};g.contributions[a.key].shield+=g.shield-old}
 g.emit('superhit',{a,j,z:{...p,size:0},last,hits})
}
function step(g,dt){
 echoes(g,dt);const s=g.nova;if(!s.open.length)return;
 if(g.clock>=s.gate){
   // 已经等得最久的融合先释放，避免多组同时就绪时总是触发前两组。
   let a=null,earliest=g.clock;
   for(const option of s.open){
     const due=s.ready[option.key]??-1;
     if(due<=g.clock&&(!a||due<earliest)){a=option;earliest=due}
   }
   if(a){const z=aim(g,a);if(z)launch(g,a,z)}
 }
 for(let k=s.running.length-1;k>=0;k--){
   const f=s.running[k];f.age+=dt;
   while(f.beat<f.a.beats.length&&f.a.beats[f.beat]<=f.age)pulse(g,f,f.beat++);
   if(f.a.i===4&&f.evolved&&!f.follow&&f.age>=1.36){
     f.follow=true;let hits=0;
     for(const z of g.active())if(z.cold>0&&(z.x-f.x)**2+(z.y-f.y)**2<=f.a.r**2){
       g.damage(z,78,'drone',f.a.key,{...g.wing.assist(f,2,f.age),kind:'追击'});g.emit('darkHit',{k:'drone',z});hits++
     }
     g.emit('superhit',{a:f.a,j:3,z:{x:f.x,y:f.y,size:0},hits,last:true})
   }
   if(f.age>=f.life)s.running.splice(k,1)
 }
}
return {list,by,init,next,unlock,center,centers,step,evolved,echo}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Aurora;
