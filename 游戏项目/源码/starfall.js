// 星渊裂变。分支、传奇、天气和首领共享元素归属，渲染不改变伤害和随机序列。
function createStarfall(V,D){
'use strict';
const keys=V.lootKit.family,short=['火雨','雷电','冰潮','机群','漩涡','雾笛'];
const branches={...V.T.branches,
 drone:[['掠海编队','每 2 秒派 3 机突击前排。','5 级打 5 个目标。满级编队接力。'],['鹰眼锁定','每隔 2 秒追击最强敌人，优先首领。','追加一道追击光束。']],
 rift:[['深空潮汐','引力场延长 0.4 秒，牵引增强。','额外延长至 0.6 秒，边缘减速。'],['坠星奇点','漩涡出现 1.2 秒后内爆，重创核心区。','内爆范围扩大，对首领额外增伤。']],
 siren:[['回港灯塔','鸣笛后补充 8 点护盾。','护盾增至 14 点。'],['碎浪回声','鸣笛后在最前方敌人处引发回声冲击。','追加第二次回声，短暂定身。']]
};
const legends=[
 ['烬星','火雨追击最强敌人，落下一颗焰星。'],
 ['引雷针','落雷命中最强敌人，向周围放电。'],
 ['霜花','冰潮在前排留下两轮冻结脉冲。'],
 ['星轨','僚机发出贯穿整列的光束。'],
 ['双生引力','漩涡分裂出第二个引力场。'],
 ['余音','鸣笛后再发一轮震退波。']
].map(([name,desc],i)=>({name,desc,k:keys[i],cd:[4,4,4,3,4,6][i]}));
const skies=[
 ['暴雨','bolt','#75ccff','雷电、雾笛',['arc','siren'],'火雨','meteor'],
 ['暴雪','snow','#a1fff3','冰潮、漩涡',['frost','rift'],'机群','drone'],
 ['沙尘','sun','#ffd385','机群、雾笛',['drone','siren'],'雷电','arc'],
 ['熔岩','sun','#ff9066','火雨、机群',['meteor','drone'],'冰潮','frost']
].map(([name,icon,color,label,up,weakLabel,down],i)=>({name,icon,color,label,up,weakLabel,down,i}));
const climate=c=>skies[[0,0,2,3,1,2,1,3,0,3][c]];
const armor=[
 ['赤晶甲','冰潮、雾笛','#76effe',['frost','siren']],
 ['导流甲','雷电、机群','#9eafff',['arc','drone']],
 ['孢壳','火雨、漩涡','#ffb15f',['meteor','rift']]
].map(([name,weak,color,keys])=>({name,weak,color,keys}));
const shell=i=>armor[(i+Math.floor(i/5))%3];
function kind(g,k){
 if(k==='post')return ['arc','frost','meteor'][g.tower];
 if(k==='hero'&&g.leader===4)return 'arc';
 return ({fire:'meteor',solar:'meteor',towerSun:'meteor',orbit:'meteor',plasma:'meteor',storm:'arc',net:'arc',shock:'arc',squall:'arc',shard:'frost',hail:'frost',thaw:'frost',rime:'frost',glaze:'frost',collapse:'rift',abyss:'rift',graviton:'rift',horn:'siren'})[k]||k
}
const paths=d=>[...d.paths,...(d.currents||[0,0,0])];
const name=(d,k)=>branches[k]?.[paths(d)[keys.indexOf(k)]]?.[0]||'';
const near=(a,z,r)=>Math.hypot(a.x-z.x,a.y-z.y)<=r;
const basic=k=>k==='siren'?'horn':k;
function init(g,d){
 g.currents=(d.currents||[0,0,0]).slice();
 const legendsOn=new Set();
 for(const id of d.vault.worn){
  const item=d.vault.bag.find(o=>o.id===id);
  if(item?.q===4)legendsOn.add(keys[item.school])
 }
 g.sky=g.weather||g.isRehearsal?null:climate(g.chapter);
 g.star={legendsOn,ready:{},counts:{},pulses:[],art:[],broke:0,summoned:0};
}
function shield(g,k,n){
 const hp=g.hp,old=g.shield;g.shield=Math.max(old,Math.min(160,old+n));D.support(g,k,hp,old)
}
function order(g){
 const lv=g.pact.seats[0]?.stars||0;
 if(lv<2)return;
 const id=g.leader,peak=lv>=5;
 g.star.art.push({style:'crest',x:240,y:650,k:keys[[5,3,2,0,1,4][id]],age:0,life:1,id,peak});
 if(!peak)return;
 if(id===1||id===2)shield(g,'hero',16);
 else if(id===0){for(const a of g.active())g.control(a,'hero',3.4)}
 else if(id===3)g.marked+=1;
 else{
  const targets=g.active().sort((a,b)=>b.hp-a.hp).slice(0,id===4?3:1);
  for(const z of targets)g.damage(z,id===4?35:96,'hero')
 }
}
const promotion=['震退后定身至少 3.4 秒','额外补充 16 点护盾','额外补充 16 点护盾','标记延长 1 秒','追加闪电，追击至多 3 名强敌','追击生命最高的敌人'];
function amend(g,z,n,source){
 const k=kind(g,source);
 if(g.sky&&g.wave>=3){
  if(g.sky.up.includes(k))n*=1.35;
  else if(g.sky.down===k)n*=.75
 }
 if(z.kind==='b'&&z.carapace>0){
  const a=shell(g.area);
  if(a.keys.includes(k)){
   z.carapace=0;z.exposed=4.5;g.star.broke++;g.emit('unseal',{z,weak:a.weak});
   g.onBreak?.(z,'carapace')
  }else n*=(100-g.defense.carapace)/100
 }
 if(z.exposed>0)n*=1.55;
 return n
}
function phase(g,z){
 if(z.kind!=='b'||z.hp<=0||g.wave!==15||g.isRehearsal)return;
 if(!z.turn&&z.hp<=z.max*.70){
  z.turn=2;z.carapace=7.5;z.carapaceTick=1.5;g.emit('carapace',{z,armor:shell(g.area)})
 }
 if(z.turn===2&&z.hp<=z.max*.30){
  z.turn=3;z.carapace=6;z.carapaceTick=1.5;g.emit('carapace',{z,armor:shell(g.area)})
 }
}
function cast(g,k,z,base){
 const s=g.star,n=g.skills[k],high=n>=5,other=g.currents[keys.indexOf(k)-3];
 function queue(style,point,delay,power,r,extra={}){
  s.pulses.push({k,style,x:point.x,y:point.y,due:delay,power,r,...extra})
 }
 if(n>=3&&k==='drone'&&!(s.nextPlane>g.clock)){
  s.nextPlane=g.clock+2;
  const aim=g.active().filter(a=>!a.hidden).sort((a,b)=>other?(Number(b.kind==='b')-Number(a.kind==='b')||b.hp-a.hp):b.y-a.y);
  if(other&&aim.length){
   for(let j=0;j<(high?3:2);j++)queue('lance',aim[0],.08+.16*j,base*1.3,0,{track:aim[0]})
   }else {
     const pack=aim.slice(0,high?5:3).sort((a,b)=>a.x-b.x);
     const used=new Set();
     for(const [j,a] of pack.entries()){
       if(n===6){
         const f=g.surge.fields.find(f=>f.k==='drone'&&!f.mix&&f.age<.15);
         const lane=f?.air.slice(0,4).sort((l,r)=>Math.abs(l.x-a.x)-Math.abs(r.x-a.x))[0];
         const delay=lane?Math.max(.098,(638-a.y)/500-.11):.08+.064*j;
         queue('lance',a,delay,base*.75,0,{track:a,cover:lane?{f,lane}:null});continue
       }
       const x=240+(j-(pack.length-1)/2)*(high?80:120),lag=.046*Math.abs(j-(pack.length-1)/2);
       const delay=lag+.16+(665-a.y)/560, flight={x,lag,delay,hue:high?'#ffa446':'#64e8ff'};
       queue('lance',a,delay,base*.75,0,{track:a,flight,used});
       if(g.effects)s.art.push({style:'flyby',flight,k,age:0,life:1.52})
     }
   }
 }
 if(n>=3&&k==='rift'){
  if(!other){
   const f=g.fields.findLast(t=>t.kind==='rift');
   if(f){f.life=f.total+=high?.6:.4;f.tidal=true;f.chill=high}
  }else queue('implosion',z,1.2,base*(high?.84:.7),high?78:64,{boss:high})
 }
 if(n>=3&&k==='siren'){
  if(!other)shield(g,k,high?14:8);
  else{
   const a=g.active().sort((a,b)=>b.y-a.y)[0];
   if(a){queue('echo',a,.13,base*.55,96);if(high)queue('echo',a,.54,base*.55,110,{stun:.65})}
  }
 }
 if(!s.legendsOn.has(k)||s.ready[k]>g.clock||!n)return;
 const a=g.active().filter(a=>!a.hidden).sort((a,b)=>b.hp-a.hp)[0]||z;
 const info=legends[keys.indexOf(k)];
 s.ready[k]=g.clock+info.cd;s.counts[k]=(s.counts[k]||0)+1;
 g.emit('legendary',{k,z:a,name:info.name,first:s.counts[k]===1});
 if(k==='meteor')queue('ember',a,.35,base*.76,68,{track:a});
 if(k==='arc')queue('sky',a,.18,base*1.7,76,{track:a,stun:.45});
 if(k==='frost')for(const due of [.32,1.13])queue('crystal',z,due,base*.58,82,{stun:.65});
 if(k==='drone')queue('column',a,.15,base*2.5,26);
 if(k==='rift'){
  const alt=g.active().sort((a,b)=>Math.hypot(b.x-z.x,b.y-z.y)-Math.hypot(a.x-z.x,a.y-z.y))[0];
  const p=alt&&Math.hypot(alt.x-z.x,alt.y-z.y)>70?alt:{x:z.x+(z.x>240?-92:92),y:z.y};
  g.zone('rift',p,68,1.62,base*.22);g.fields.at(-1).twin=true
 }
 if(k==='siren')queue('echo',z,.72,base*.44,650,{push:true,shape:g.lastWave})
}
function step(g,dt){
 const s=g.star,z=g.boss;
 if(z?.hp>0){
  if(z.carapace>0){
   z.carapaceTick=(z.carapaceTick||1.5)-dt;
   if(z.carapaceTick<=0){
    z.carapaceTick+=1.5;
    const rate=z.scorch>0?.0045:.03;
    z.hp=Math.min(z.max,z.hp+Math.ceil(z.max*rate));g.emit('heal',{z})
   }
   if((z.carapace-=dt)<=0){
    z.carapace=0;
    if(z.turn>=2){g.spawnGroup(g.tier>=1?'rkr':'rr');s.summoned+=g.tier>=1?3:2;g.emit('retinue',{z})}
   }
  }
  if(z.exposed>0)z.exposed=Math.max(0,z.exposed-dt)
 }
 if(s.art.length)s.art=s.art.filter(a=>(a.age+=dt)<a.life);
 if(!s.pulses.length)return;
 const due=s.pulses;s.pulses=[];
 for(const p of due){
  if((p.due-=dt)>0){s.pulses.push(p);continue}
   if(p.flight){
     if(p.used.has(p.track.id)||p.track.hp<=0||p.track.hidden||!g.active().includes(p.track)){
       p.track=g.active().filter(z=>!z.hidden&&!p.used.has(z.id)).sort((a,b)=>Math.abs(a.x-p.flight.x)-Math.abs(b.x-p.flight.x))[0];
       if(!p.track)continue
     }
     p.used.add(p.track.id)
   }
   if(p.track?.hp>0){p.x=p.track.x;p.y=p.track.y}
   if(p.style==='lance'&&p.track?.hp<=0)continue;
   if(g.effects&&!p.flight&&!p.cover)s.art.push({...p,age:0,life:p.style==='lance'?.24:.55});
  for(const a of g.active()){
   if(p.track&&p.style==='lance'?a!==p.track:p.style==='column'?Math.abs(a.x-p.x)>p.r:p.push?!g.covers(a,p.shape):!near(a,p,p.r))continue;
   if(p.stun)g.control(a,p.k,p.stun);
   if(p.push)a.kick=Math.max(a.kick,a.kind==='b'?26:225);
   const air=p.flight?g.wing.patrol(p.flight,p.flight.delay):p.cover?{...g.wing.pose(p.cover.lane,p.cover.f.age),kind:'掩护',row:1}:null;
   g.damage(a,p.power*(p.boss&&a.kind==='b'?1.5:1),basic(p.k),p.k,air)
  }
 }
}
return {init,paths,keys,short,name,branches,legends,skies,climate,shell,armor,amend,phase,cast,step,order,promotion};
}
if(typeof module!=='undefined'&&module.exports)module.exports=createStarfall;
