// 各站的敌情、实际开波和试战都读同一张编队表。局内变化不写进战役存档。
function createFronts(live,entry){
'use strict';
const types=[
 {name:'逐浪旗手',tag:'疾行',color:'#ff8760',weak:'frost',icon:'wave',unit:'相连者移速提高 65%',move:'怒潮奔袭',spell:'全队加速 85%，持续 4.5 秒',team:'江澜牵制前排，冰潮或霜环塔可切断加速。'},
 {name:'铆甲卫长',tag:'护盾',color:'#ffcf61',weak:'arc',icon:'shield',unit:'相连者受到的伤害降低 62%',move:'铁幕封港',spell:'全队减伤 62%，持续 4.5 秒',team:'雷电或电涌塔可切断护盾连线并触发破阵回报。'},
 {name:'白潮医师',tag:'治疗',color:'#7dffae',weak:'meteor',icon:'plus',unit:'每 1.6 秒为伤员恢复 33% 生命',move:'复苏潮汐',spell:'首领回复 14% 生命，随从回复 55%',team:'火雨灼烧可削减 85% 治疗并封锁连线。'},
 {name:'余烬祭司',tag:'燃袭',color:'#ff9854',weak:'frost',icon:'sun',unit:'借同伴的火种向防线抛出余烬',move:'焚港火雨',spell:'向防线连续投下三团火焰',team:'冰潮熄灭火种，沈青的护盾能抵挡余烬。'},
 {name:'寄巢母体',tag:'孵化',color:'#da9dff',weak:'arc',icon:'rift',unit:'相连者倒下时孵出幼体，最多 3 只',move:'深巢裂变',spell:'从路口召来分裂者和两只疾行者',team:'先用雷电破阵，再清理聚在一起的尸群。'}
];
const weak={frost:'冰',arc:'雷',meteor:'火'},weapons={frost:'冰潮',arc:'雷电',meteor:'火雨'};
const schools={arc:['arc','storm','net','hail','shock'],frost:['frost','shard','hail','thaw'],meteor:['meteor','fire','solar','thaw','orbit']};
const glyph=k=>weak[types[k].weak];
function plan(area,m,tier=0,trial=false){
 const c=m.chapter,slot=area%5;
 const a=c===0?[0,2,3,4,1][slot]:c===9?slot:[0,0,1,3,2,4,3,4,1][c];
 let b=[0,2,3,4,1][m.style];
 if(b===a)b=(a+1+(slot+c)%4)%5;
 const waves=trial||tier===2?[2,4,6,8,12,14]:tier?[4,6,8,12,14]:[4,8,12,14];
 const squads=Object.fromEntries(waves.map(w=>[w,w===8||w===14?b:a]));
 return {a,b,waves,squads}
}
function init(g){
 const route=plan(g.area,g.mission,g.tier,g.trial);
 g.front={...route,allowed:!g.event,leaders:0,silenced:0,stopped:0,casts:0,escaped:0,broken:0}
}
function wave(g){
 const f=g.front;
 f.head=f.core=null;f.mates=[];f.open=0;f.cycle=false;f.restore=undefined;f.stages=[];f.delay=0;f.left=0;f.charges=0;
 if(!f.allowed)return;
 const k=f.squads[g.wave];
 if(k!==undefined){
   let z=g.foes.find(a=>a.kind==='w'&&!a.elite&&a.hp>0);
   if(!z){g.spawnGroup('w');z=g.foes.at(-1);g.waveCount++}
   // 把先锋安放在中间两列之一，换位不改变同组的横向间隔。
   const center=g.foes.reduce((a,b)=>Math.abs(a.x-240)<Math.abs(b.x-240)?a:b);
   const x=z.x;z.x=z.base=center.x;center.x=center.base=x;
   z.y=entry-7;z.entrySpeed=107;z.banner=k;z.size=1.41;
   z.speed*=.85;g.setEnemyHealth(z,g.trial?5.4:g.tier===2?3.9:g.tier?3.45:2.95);
   f.head=z;f.leaders++;f.pulse=k===3?2.55:1.8;f.brood=0;f.embers=0;f.mute=0;f.shown=false;
   g.emit('squad',{z,k})
 }
 if(g.boss){
   const main=g.wave===15?f.b:f.a;
   f.stages.push(main);
   if(g.wave===15)f.stages.push(f.a)
 }
}
const matches=(g,k,source)=>element(g,types[k].weak,source);
function element(g,v,source){
 if(source==='post')return v===['arc','frost','meteor'][g.tower];
 if(source==='towerSun')return v==='meteor';
 if(source==='hero'&&g.leader===4)return v==='arc';
 return schools[v].includes(source)
}
function joined(g,z){
 const f=g.front,h=f.head;
 return h&&live(h)&&!f.mute&&live(z)&&h!==z&&f.mates.includes(z)&&Math.hypot(z.x-h.x,z.y-h.y)<=174
}
function ember(g,z,tx,life,damage){
 g.spit.push({x:z.x,y:z.y-32,tx,age:0,life,damage,ember:true})
}
function heal(g,z,p){
 if(z.hp>=z.max)return;
 const amount=Math.ceil(z.max*p*(z.scorch>0?.15:1));
 if(amount<=0)return;
 z.hp=Math.min(z.max,z.hp+amount);g.emit('heal',{z})
}
function band(g,f,dt){
 const z=f.head;
 if(!live(z)){f.mates=[];return}
 f.mute=Math.max(0,f.mute-dt);
 if(f.mute){f.mates=[];return}
 const k=z.banner;
 f.mates=g.active().filter(a=>a!==z&&a.kind!=='b'&&Math.hypot(a.x-z.x,a.y-z.y)<=174)
   .sort((a,b)=>b.y-a.y).slice(0,4);
 if(!f.mates.length||((f.pulse-=dt)>0))return;
 if(k===2){
   for(const a of f.mates)heal(g,a,.33);
   g.emit('aura',{z,r:174})
 }else if(k===3&&f.embers<2){
   const a=f.mates[0];f.embers++;ember(g,a,a.x,1.05,8+g.tier*3+Math.floor(g.chapter*1.2));g.emit('cinder',{z:a})
 }
 f.pulse=k===3?2.4:1.6
}
function effect(g,k){
 const b=g.boss;
 if(k===0||k===1)for(const z of g.active())z[k===0?'rushUntil':'armorUntil']=g.clock+4.5;
 if(k===2)for(const z of g.active())heal(g,z,z===b?.14:.55);
 if(k===3)for(let i=0;i<3;i++)ember(g,b,105+i*135,.86+i*.27,9+3*g.tier+Math.floor(g.chapter*1.5));
 if(k===4)g.spawnGroup('rsr');
 g.emit('edict',{z:b,k})
}
function point(b){return {x:b.x+97,y:Math.min(616,Math.max(268,b.y-44))}}
// 只有点潮核产生临时集火。玩家自己点首领或其他目标时，沿用手动锁定。
function release(g){
 const f=g.front;
 if(f.restore!==undefined&&g.locked===g.boss.id){
   g.locked=g.foes.some(z=>live(z)&&z.id===f.restore)?f.restore:0
 }
 f.restore=undefined
}
function step(g,dt){
 const f=g.front;if(!f.allowed)return;
 if(f.head)band(g,f,dt);
 f.open=Math.max(0,f.open-dt);f.delay=Math.max(0,f.delay-dt);
 if(!live(g.boss))return;
 const b=g.boss;
 if(f.core){
   f.left=Math.max(0,f.left-dt);
   if(!f.left){
     const k=f.core.k;release(g);f.core=null;f.charges=0;f.delay=2;f.escaped++;effect(g,k)
   }
 }else if(!f.delay&&f.stages.length&&(!f.cycle||b.angry)&&(!g.threat||g.bossCD>4)){
   const k=f.stages.shift();f.core={k};f.cycle=true;f.charges=5;f.left=3.5;f.nextWeak=f.nextMain=0;f.casts++;
   g.emit('edictStart',{z:b,k})
 }
}
function take(g,z,source,dmg){
 const f=g.front;
 if(!f.allowed||!live(z))return dmg;
 if(z===f.head&&matches(g,z.banner,source)){
   if(!f.shown){f.shown=true;f.silenced++;g.emit('disrupt',{z,k:z.banner});g.onBreak?.(z,'disrupt')}
   f.mute=3;f.mates=[]
 }
 if(z===g.boss){
   if(f.core){
     const k=f.core.k;
     const counter=matches(g,k,source)&&g.clock>=f.nextWeak;
     if(counter)f.nextWeak=g.clock+.42;
     const focused=source==='main'&&g.locked===z.id&&g.clock>=f.nextMain;
     if(focused)f.nextMain=g.clock+.55;
     const n=counter?2:focused?1:0;
     if(n){
       f.charges=Math.max(0,f.charges-n);
       if(!f.charges){
         f.broken++;release(g);f.core=null;f.open=4;f.delay=3;
         for(const a of g.active())g.control(a,'front',a===z?.7:1.2);
         g.emit('shatter',{z,k});
         g.onBreak?.(z,'shatter')
       }else g.emit('dent',{z,k})
     }
   }
   if(f.open)dmg*=1.55
 }
 if(z.armorUntil>g.clock||f.head?.banner===1&&joined(g,z))dmg*=(100-g.defense.formation)/100;
 return dmg
}
function speed(g,z){
 if(z.rushUntil>g.clock)return 1.85;
 return g.front.head?.banner===0&&joined(g,z)?1.65:1
}
function down(g,z){
 const f=g.front;
 if(z===f.head){f.mates=[];f.head=null}
 if(z===g.boss){
   if(f.core){f.stopped++;release(g)}
   f.core=null;f.open=0;f.stages=[]
 }
 if(f.head?.banner===4&&!f.mute&&live(f.head)&&f.mates.includes(z)&&Math.hypot(z.x-f.head.x,z.y-f.head.y)<=174&&z.kind!=='n'&&f.brood<3){
   f.brood++;g.spawnGroup('n');g.emit('call',{z:f.head})
 }
}
return {types,glyph,weak,weapons,element,plan,init,wave,step,speed,take,down,joined,point}
}
if(typeof module!=='undefined'&&module.exports)module.exports=createFronts;
