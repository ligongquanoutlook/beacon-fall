// 新档只用主线实得的装备和养成。每到章末复制该进度挑战两档难度与暗流，结果不带回主线。
'use strict';
const V=require('./源码/campaign'),L=V.lootKit,assert=require('node:assert/strict');
const {sim,plans}=require('./模拟工具.cjs'),{invest}=require('./成长测试.cjs');
const rows=[];
function spend(d,style,k){
 invest(d,style);
 for(let slot=0;slot<3;slot++){
  const value=o=>o.q*10+Number(L.family[o.school]===k);
  const best=d.vault.bag.filter(o=>o.slot===slot).sort((a,b)=>value(b)-value(a)||a.id-b.id)[0];
  if(best&&best.id!==d.vault.worn[slot])assert.ok(L.wear(d.vault,best.id))
 }
}
for(let n=0;n<plans.length;n++){
 const plan=plans[n],style=n%4,k=plan.split(' ')[0],d=V.fresh();
 for(let i=0;i<50;i++){
  const seed=875+181*n+729*i;
  let g;
  for(let attempt=0;attempt<8;attempt++){
   g=sim(seed+127*attempt,i,d,plan,false);
   if(g.status==='won')break
  }
  assert.equal(g.status,'won');assert.ok(V.settle(d,g));spend(d,style,k);
  if(i%5!==4)continue;
  const x=V.parse(JSON.stringify(d));
  for(const [tier,floor] of [[1,0],[2,0],[2,1]]){
   assert.ok(V.allowed(x,i,false,tier));if(floor)assert.ok(V.B.allowed(x,i,floor));
   const b=sim(seed+37*tier+17*floor,i,x,plan,false,{tier,floor,allowTimeout:true});
   assert.equal(b.autoOrders,b.orders);assert.ok(!b.wardUsed);
   rows.push({area:i+1,n,plan,seed:seed+37*tier+17*floor,tier,floor,state:b.status,wave:b.wave,hp:Math.round(100*b.hp/b.max),seconds:Math.round(b.clock),orders:b.orders});
   if(b.status!=='won')break;
   assert.ok(V.settle(x,b));spend(x,style,k)
  }
 }
}
for(const [tier,floor] of [[1,0],[2,0],[2,1]]){
 const games=rows.filter(t=>t.tier===tier&&t.floor===floor),wins=games.filter(t=>t.state==='won');
 console.log('tier',tier,'floor',floor,wins.length,'of',games.length,'mean hp %',Math.round(wins.reduce((u,b)=>u+b.hp,0)/wins.length),'mean seconds',Math.round(wins.reduce((u,b)=>u+b.seconds,0)/wins.length));
 console.log('by chapter',V.route.filter((r,i)=>i%5===4).map((r,j)=>wins.filter(t=>t.area===5*(j+1)).length+'/'+games.filter(t=>t.area===5*(j+1)).length).join(' '));
 console.log('losses at wave',games.filter(t=>t.state!=='won').map(t=>t.state==='lost'?t.wave:'timeout').join(' '))
}
require('node:fs').writeFileSync(require('node:path').join(__dirname,'验证','暗流衔接.json'),JSON.stringify(rows,null,2));
