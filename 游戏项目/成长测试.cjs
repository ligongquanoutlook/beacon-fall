// 只花实际结算的物资。每站失败不领取奖励，改用同一存档、另一种子重试。
'use strict';
const V=require('./源码/campaign.js'),H=require('./源码/engine.js'),{X}=V;
const assert=require('node:assert/strict'),{plans,sim}=require('./模拟工具.cjs');
const fs=require('node:fs'),path=require('node:path');
function invest(d,style){
 const n=V.progress(d);
 if(n<=5)V.recruit(d,n);
 if(n===1&&style!==2)V.equip(d,1);
 if(n===4&&(style===0||style===3)){V.deploy(d,4,0);V.lead(d,4)}
 if(n>=5){if(style===0)V.equip(d,5);while(V.forge(d,d.mod)){}}
 const choices=['post','strip','wall','power','echo','focus'];
 for(let r=1;r<=6;r++)for(const k of choices)if(d.up[k]<r)V.improve(d,k);
 if(d.up.post>=5)V.setTower(d,2);
 while(X.strengthen(d)){}
 for(let r=7;r<=20;r++)for(const k of choices)if(d.up[k]<r)V.improve(d,k);
 X.recommend(d)
}
function run(seed,plan,rows,style){
 const d=V.fresh();let repeats=0;
 for(let i=0;i<50;i++){
   const stats=X.growth(d);assert.equal(stats.level,i+1);assert.equal(stats.total,i*2);assert.equal(stats.free,0);
   const mark=rows[i],start=seed+i*729;
   mark.atk=stats.attack;mark.drill=d.drill;mark.hp=H.health('w',1,i);mark.boss=H.health('b',15,i);
   mark.starts++;
   let g;
   for(let t=0;t<8;t++){
     g=sim(start+127*t,i,d,plan,false);
     assert.equal(g.orders,g.autoOrders);
     if(g.status==='won')break;
     if(!t)mark.failures++;
     repeats++
   }
   if(g.status!=='won')return {seed,plan,blocked:i+1,repeats};
   mark.wins++;mark.damage+=Math.round(100-100*g.hp/g.max);mark.seconds+=Math.round(g.clock);
   assert.equal(g.level,14);
   const r=V.settle(d,g);
   assert.ok(r.initial&&r.loot.length===2&&r.loot.every(a=>a.id>=0&&a.id<6)&&r.loot[1].q>=2);
   if(i>3)assert.ok(!V.recruit(d,6)&&!V.equip(d,6)&&!V.forge(d,6));
   assert.ok(!V.settle(d,g));assert.equal(X.growth(d).free,2);
   invest(d,style);
   assert.deepEqual(V.parse(JSON.stringify(d)),d);
   if(i===48&&style===0&&plan===plans[1])sample=structuredClone(d)
 }
 return {seed,plan,repeats,stars:d.stars.reduce((a,b)=>a+b,0),attack:X.growth(d).attack}
}
let sample;
module.exports={invest};
if(require.main===module){
const rows=V.route.map((r,i)=>({n:i+1,name:r.name,starts:0,wins:0,failures:0,damage:0,seconds:0}));
const journeys=[];
for(let j=0;j<(Number(process.argv[2])||1);j++)for(const plan of plans)journeys.push(run(875+181*j,plan,rows,j%4));
for(let c=0;c<10;c++){
 const levels=rows.slice(c*5,c*5+5);
 console.log('chapter',c+1,'first failures / hp lost %',levels.map(m=>m.failures+'/'+Math.round(m.damage/m.wins)).join('  '))
}
console.log('completed',journeys.filter(j=>!j.blocked).length,'/',journeys.length,'blocked',journeys.filter(j=>j.blocked).map(j=>j.blocked),'replays',journeys.reduce((a,b)=>a+b.repeats,0));
const comparison=[];
if(sample){
 const original=structuredClone(sample);
 const test=()=>plans.map((p,k)=>{const g=sim(875+49*729+33*k,49,sample,p,true,{allowTimeout:true});return g.status==='won'?'胜':g.status==='lost'?g.wave:'超时'});
 const full=test();
 sample.spec=X.empty();sample.drill=0;const bare=test();
 sample=original;
 // 反事实对照，关卡和已购装备相同，只冻结攻击与耐久成长。
 const scale=X.scaling,old=V.maxHp;
 X.scaling=()=>scale(V.fresh(),V.fusions);V.maxHp=d=>old(d)-V.progress(d)*3;
 const held=test();X.scaling=scale;V.maxHp=old;
 comparison.push({full,bare,held});console.log('wave at finish',JSON.stringify(comparison))
}
assert.equal(new Set(rows.map(r=>r.name)).size,50);assert.equal(V.hunts.length,50);
fs.writeFileSync(path.join(__dirname,'验证','五十关成长.json'),JSON.stringify({rows,journeys,comparison},null,2));
if(journeys.some(j=>j.blocked))process.exitCode=1;
}
