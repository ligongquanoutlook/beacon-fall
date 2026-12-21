// 洗练、方案和战印只保留持有关系。装备、宝石和章节进度仍以原存档为准。
const Forge=(()=>{
'use strict';
const B=typeof module!=='undefined'&&module.exports?require('./abyss.js'):Abyss;
const options=['pyro','volt','chill','boss'];
const perks=[
 ['潮汐壁垒','shield','#6cf0e1',[12,18,24],'每波开场获得 # 点护盾，上限 160 点。'],
 ['逆流寒汐','wave','#85dffe',[1.5,2,2.5],'自动鸣笛给射程内的敌人附加 # 秒冰冻减速。'],
 ['铆甲粉碎','gear','#ffc872',[18,28,38],'对铁衣搬运工和晶甲卫增伤 #%。'],
 ['不灭余烬','sun','#ff8d58',[1,2,3],'火雨直接命中后额外灼烧 # 次。'],
 ['白潮回生','plus','#8de8a9',[5,8,12],'每击退 30 个敌人，修复 # 点耐久。'],
 ['夜行灯','mark','#beabff',[2,3,4],'潜行者进入射程后，前 # 秒无法隐身。'],
 ['极光冰晶','snow','#87ebff',[12,18,24],'对冰冻减速中的敌人增伤 #%。'],
 ['晶巢回响','rift','#ffb8e7',[1,1.5,2],'每击退 20 个敌人，队长技冷却缩短 # 秒。'],
 ['风暴天线','bolt','#e1b5ff',[1,2,3],'连锁电弧最多额外传导 # 个目标。'],
 ['黎明裁决','crown','#ffca65',[20,30,40],'首领生命不高于一半时，对其增伤 #%。']
].map(([name,icon,color,steps,desc],i)=>({name,icon,color,steps,desc:n=>desc.replace('#',steps[n-1]),area:i*5+4}));
const valid=(n,max,min=0)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const vector=(a,size,hi,lo=0)=>Array.isArray(a)&&a.length===size&&a.every(n=>valid(n,hi,lo));
const textOK=s=>typeof s==='string'&&/^[\p{L}\p{N} ·._-]{1,12}$/u.test(s)&&!!s.trim();
const effort=(d,i)=>d.vault.wins[perks[i].area]+2*d.watch.kings[i];
function seal(d,i=d.vault.seal??-1){
 if(!valid(i,9))return null;
 const n=effort(d,i),rank=+(n>=1||d.stars[perks[i].area]>0)+ +(n>=4)+ +(n>=10),s=perks[i];
 return {...s,id:i,n,rank,next:[1,4,10][rank],power:s.steps[rank-1]||0}
}
function wear(d,i){
 if(!seal(d,i)?.rank)return false;
 if(d.vault.seal===i)delete d.vault.seal;else d.vault.seal=i;
 return true
}
function stamp(g,z,action){
 if(!g.sigil)return;
 g.sigil.count++;if(g.clock<(g.sigil.nextFx||0))return;
 g.sigil.nextFx=g.clock+1.35;
 g.emit('inscribe',{z,k:g.sigil.id,rank:g.sigil.rank,action})
}
function trigger(g,event,z){
 const s=g.sigil;if(!s)return;
 const a=s.power;
 if(event==='wave'&&s.id===0){
   const old=g.shield;g.shield=Math.max(old,Math.min(160,old+a));
   if(g.shield>old)stamp(g,null,'护盾 +'+(g.shield-old))
 }else if(event==='horn'&&s.id===1){
   for(const u of g.active())g.control(u,'siren',0,a);
   stamp(g,null,'寒汐 '+a+' 秒')
 }else if(event==='entry'&&s.id===5&&z.kind==='c'&&!z.lamp){
   z.lamp=true;z.reveal=Math.max(z.reveal,a);stamp(g,z,'显形')
 }else if(event==='kill'&&s.id===4&&g.kills%30===0&&g.hp<g.max&&g.hp>0){
   const restored=g.healWall(a,true);if(restored>0)stamp(g,null,'修复 +'+restored)
 }else if(event==='kill'&&s.id===7&&g.kills%20===0&&g.heroCD>0){
   g.heroCD=Math.max(0,g.heroCD-a);stamp(g,null,'队长技 −'+a+' 秒')
 }else if(event==='arc'&&s.id===8)stamp(g,z,'额外传导')
}
function amp(g,z,source){
 const s=g.sigil;
 if(!s||source==='fuse')return 1;
 if(s.id===3&&source==='meteor'){z.pulses+=s.power;stamp(g,z,'余烬 +'+s.power)}
 if(s.id===2&&['t','k'].includes(z.kind)||s.id===6&&z.cold>0||s.id===9&&z.kind==='b'&&z.hp<=z.max*.5){
   stamp(g,z,'增伤 +'+s.power+'%');return 1+s.power/100
 }
 return 1
}
function mitigate(g,z,trait,armor){
 const amount=Math.min(armor,g.outfit.stats[trait]);
 if(amount>0){
   const stat=g.pierce[trait];stat.count++;
   if(g.clock>=stat.next){
     stat.next=g.clock+1.6;g.emit('penetrate',{z,trait,amount})
   }
 }
 return (100-armor+amount)/100
}
function resist(g,z,key,element){
 if((z.kind==='t'||z.banner===3||z.kind==='b'&&g.chapter===3)&&element(g,'meteor',key))return mitigate(g,z,'pyro',g.defense.fire);
 if(z.shell&&key==='main')return (100-g.defense.mainCrystal)/100;
 if(z.shell&&key==='splash')return (100-g.defense.crystal)/100;
 if(z.shell&&element(g,'arc',key))return mitigate(g,z,'volt',z.cold>0?g.defense.frozen:g.defense.crystal);
 return 1
}
const countPins=o=>o.lines.reduce((n,_,i)=>n+pin(o,i),0);
const pin=(o,i)=>!!((o.pins||0)&1<<i);
function toggle(v,o,i){
 if(!o||v.refit||!v.bag.includes(o)||!valid(i,o.lines.length-1)||!pin(o,i)&&countPins(o)>=o.lines.length-1)return false;
 const bits=(o.pins||0)^1<<i;if(bits)o.pins=bits;else delete o.pins;return true
}
const fee=(v,o,key='')=>v.tried?[2,3,4,6,8][o.q]+countPins(o)*2+(key?6:0):0;
const canAim=(o,key)=>options.includes(key)&&o.lines.some((_,i)=>i>0&&!pin(o,i))&&!o.lines.some(([k],i)=>pin(o,i)&&k===key);
function reroll(d,o,key,pool,rng){
 const v=d.vault;
 if(!o||v.refit||!v.bag.includes(o)||key!==''&&!canAim(o,key))return false;
 const cost=fee(v,o,key);if(d.dust<cost)return false;
 const fixed=[o.lines[0][0],...o.lines.filter((_,i)=>pin(o,i)).map(a=>a[0]),key];
 const available=pool.filter(k=>!fixed.includes(k));
 const at=key?o.lines.findIndex((_,i)=>i>0&&!pin(o,i)):-1;
 const lines=o.lines.map(([k,a],i)=>{
   if(pin(o,i))return [k,a];
   const next=i===0?k:i===at?key:available.splice(Math.floor(rng()*available.length),1)[0];
   const min=(i?1:4)+o.q*2;
   let value=min+Math.floor(rng()*4);
   if(k===next&&value===a)value=min+(value-min+1+Math.floor(rng()*3))%4;
   return [next,value]
 });
 d.dust-=cost;v.tried=true;v.refit={id:o.id,lines,cost};return true
}
function finish(v,id,accept){
 if(!v.refit||v.refit.id!==id||typeof accept!=='boolean')return false;
 const o=v.bag.find(a=>a.id===id);if(!o)return false;
 if(accept)o.lines=v.refit.lines;
 delete v.refit;return true
}
const plans=v=>v.plans||[null,null,null,null];
const used=(v,id)=>plans(v).some(p=>p?.worn.includes(id));
const protectedId=(v,id)=>used(v,id)||v.refit?.id===id;
const count=(arr,id)=>arr.filter(n=>n===id).length;
const reserved=(v,id)=>Math.max(...plans(v).map(p=>p?count(p.socket,id):0));
const canMerge=(v,id)=>valid(id,29)&&id%5<4&&v.gems[id]>=3&&v.gems[id]-3+count(v.socket,id)>=reserved(v,id);
const names=['火雨流','雷电流','冰控流','首领战'];
const tacSchools=['meteor','arc','frost','drone','rift','siren'];
const validTactics=t=>!!t&&typeof t==='object'&&!Array.isArray(t)&&['focused','free'].includes(t.mode)&&tacSchools.includes(t.primary)&&tacSchools.includes(t.secondary)&&t.primary!==t.secondary;
const copyTactics=t=>validTactics(t)?{mode:t.mode,primary:t.primary,secondary:t.secondary}:null;
function snapshot(d,name){
 const v=d.vault,tac=copyTactics(d.tactics);
 return {name,team:d.team.slice(),trinkets:d.team.map(i=>d.pact.trinkets[i]),worn:v.worn.slice(),socket:v.socket.slice(),
   mod:d.mod,tower:d.tower,paths:d.paths.slice(),...(d.currents?{currents:d.currents.slice()}:{}),...(tac?{tactics:tac}:{}),runes:d.attune.runes.slice(),relic:d.attune.relic,seal:v.seal??-1,...(v.keepsake===undefined?{}:{keepsake:v.keepsake})}
}
function stock(v,p){
 const gems=v.gems.slice();
 for(const id of v.socket)if(id>=0)gems[id]++;
 for(const id of p.socket)if(id>=0&&--gems[id]<0)return null;
 return gems.every(n=>valid(n,9999999))?gems:null
}
function usable(d,p){
 const v=d.vault,done=d.stars.filter(Boolean).length;
 return p&&textOK(p.name)&&Array.isArray(p.team)&&p.team.length<=2&&new Set(p.team).size===p.team.length&&p.team.every(id=>d.staff.includes(id))&&
   vector(p.trinkets,p.team.length,2)&&p.trinkets.every((a,i)=>a!==2||d.pact.stars[p.team[i]]>=2)&&
   valid(p.mod,Math.min(5,done))&&valid(p.tower,2)&&(!p.tower||d.up.post>=[1,3,5][p.tower])&&
   vector(p.paths,3,1)&&(p.currents===undefined||vector(p.currents,3,1))&&(p.tactics===undefined||validTactics(p.tactics))&&vector(p.runes,6,2)&&p.runes.every(n=>n*5<=2*done)&&valid(p.relic,5,-1)&&(p.relic<0||done>=5)&&
   (p.keepsake===undefined||B.rank(d,p.keepsake)>0)&&valid(p.seal,9,-1)&&(p.seal<0||seal(d,p.seal).rank>0)&&vector(p.worn,3,v.seq)&&vector(p.socket,3,29,-1)&&
   p.worn.every((id,i)=>id?v.bag.some(o=>o.id===id&&o.slot===i):p.socket[i]===-1)&&!!stock(v,p)
}
function record(d,i,name){
 if(!valid(i,3)||!textOK(name))return false;
 const p=snapshot(d,name.trim());if(!usable(d,p))return false;
 const list=plans(d.vault).slice();list[i]=p;d.vault.plans=list;return true
}
function erase(v,i){
 if(!valid(i,3)||!v.plans?.[i])return false;
 v.plans[i]=null;if(!v.plans.some(Boolean))delete v.plans;return true
}
function apply(d,i){
 const v=d.vault,p=valid(i,3)&&plans(v)[i];if(!usable(d,p))return false;
 const gems=stock(v,p);
 v.gems=gems;v.worn=p.worn.slice();v.socket=p.socket.slice();
 d.team=p.team.slice();p.team.forEach((id,j)=>d.pact.trinkets[id]=p.trinkets[j]);
 d.mod=p.mod;d.tower=p.tower;d.paths=p.paths.slice();
 if(p.currents)d.currents=p.currents.slice();else delete d.currents;
 if(p.tactics)d.tactics=copyTactics(p.tactics);
 d.attune={runes:p.runes.slice(),relic:p.relic};
 if(p.keepsake===undefined)delete v.keepsake;else v.keepsake=p.keepsake;
 if(p.seal<0)delete v.seal;else v.seal=p.seal;
 return true
}
const active=(d,p)=>{
 if(!p)return false;
 const s=snapshot(d,p.name);
 if(p.tactics===undefined)delete s.tactics;
 return JSON.stringify(s)===JSON.stringify(p)
};
function restore(d,x){
 const v=d.vault,bad=()=>{throw Error('战印或流派预设无效')};
 if(x.seal!==undefined){if(!seal(d,x.seal)?.rank)bad();v.seal=x.seal}
 if(x.plans===undefined)return;
 if(!Array.isArray(x.plans)||x.plans.length!==4)bad();
 v.plans=x.plans.map(p=>{
   if(p===null)return null;
   if(!usable(d,p))bad();
   const {name,team,trinkets,worn,socket,mod,tower,paths,runes,relic,seal}=p;
   return {name,team,trinkets,worn,socket,mod,tower,paths,...(p.currents?{currents:p.currents.slice()}:{}),...(p.tactics?{tactics:copyTactics(p.tactics)}:{}),runes,relic,seal,...(p.keepsake===undefined?{}:{keepsake:p.keepsake})}
 })
}
return {recordName:textOK,options,perks,seal,wear,resist,trigger,amp,pin,toggle,fee,canAim,reroll,finish,names,plans,used,protectedId,reserved,canMerge,snapshot,record,erase,apply,active,restore}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Forge;
