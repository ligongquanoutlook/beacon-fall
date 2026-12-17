// 使用存档副本、固定种子、选卡优先级及主动技策略对照三档难度。
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {save}=require('./守望校验.cjs');
const builds={V8:'./历史版本/08.0_双星协战/源码/',V9:'./源码/'};
function run(v,area,over,tier){
 const {Game}=require(builds[v]+'engine.js');
 const d=save(over?50:Math.max(area+1,5),over);
 d.ranks.fill(3,0,d.won);
 if(over){for(const i of d.team){d.pact.xp[i]=6670;d.pact.stars[i]=5;d.pact.trinkets[i]=1}}
 let runs=0,wins=0,health=0,clock=0,first=0,elites=0,eliteAge=0,links=0,dots=0;
 const metrics=()=>({n:0,age:0,one:0,hold:0});
 const bands=[metrics(),metrics()],els={fire:metrics(),cold:metrics(),bolt:metrics()};
 const paths=['meteor boost rapid splash','arc frost drone','frost meteor arc','arc rapid splash'];
 for(let i=0;i<paths.length*2;i++){
   const g=new Game(317+i*701,false,area,d,tier===3?{trial:true}:{tier});
   const damage=g.damage;
   g.damage=function(z,n,k){
     if(z.hp<=0)return;
     z.hits=(z.hits||0)+1;
     const element=['fire','meteor'].includes(k)?'fire':['frost','shard'].includes(k)?'cold':['arc','storm'].includes(k)?'bolt':'';
     if(element)z[element+'Time']??=g.clock;
     if(['fire','burn','shock'].includes(k))dots++;
     return damage.call(this,z,n,k)
   };
   function log(m,z,age){
     m.n++;m.age+=age;
     if(z.hits===1)m.one++;
     if(age>=.45)m.hold++
   }
   g.emit=function(type,data){
     if(type==='duet')links++;
     if(type!=='down'||data.z.kind==='b')return;
     const z=data.z;
     if(z.elite){elites++;eliteAge+=z.since}
     log(bands[+(g.wave>10)],z,z.since);
     for(const k of Object.keys(els))if(z[k+'Time']!==undefined)log(els[k],z,g.clock-z[k+'Time'])
   };
   runs++;const path=paths[i%paths.length].split(' ');
   first=g.foes.find(z=>z.kind==='w'&&!z.elite)?.max||first;
   for(let j=0;j<60*500;j++){
     if(g.status==='choosing')g.take(path.find(k=>g.choices.includes(k))||g.choices[0]);
     if(g.status!=='playing')break;
     if(!g.cd&&(g.foes.some(z=>z.y>=648)||g.foes.length>=14||g.boss?.hp&&g.bossCD<=4))g.horn();
     if(!g.heroCD&&(g.boss?.hp||g.foes.length>=8||g.hp<g.max*.65))g.command();
     g.update(1/60)
   }
   assert.ok(['won','lost'].includes(g.status));wins+=+(g.status==='won');health+=g.hp/g.max;clock+=g.clock
 }
 const report=m=>({n:m.n,seconds:+(m.age/(m.n||1)).toFixed(2),single:Math.round(100*m.one/(m.n||1)),lasting:Math.round(100*m.hold/(m.n||1))});
 return {v,stage:area+1,over,tier,first,runs,wins,hp:Math.round(100*health/runs),duration:Math.round(clock/runs),elites,eliteAge:+(eliteAge/(elites||1)).toFixed(2),day:report(bands[0]),night:report(bands[1]),elements:Object.fromEntries(Object.entries(els).map(([k,m])=>[k,report(m)])),dots,links}
}
const rows=[];
for(const v of process.argv.slice(2).length?process.argv.slice(2):['V8','V9']){
 for(const [area,over] of [[4,false],[24,false],[49,false],[4,true],[49,true]]){
  for(const tier of v==='V9'?[0,1,2,3]:[0,1,2]){
   const a=run(v,area,over,tier);rows.push(a);
   console.log(v,a.stage,over?'高':'常',tier,a.first,a.wins,a.hp,a.day.seconds,a.day.single,a.night.seconds,...Object.values(a.elements).map(k=>k.lasting),a.eliteAge)
  }
 }
 fs.writeFileSync('验证/三档节奏-'+v+'.json',JSON.stringify(rows.filter(a=>a.v===v),null,2))
}
