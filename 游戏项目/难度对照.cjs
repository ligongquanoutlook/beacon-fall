// 按实际首通结果升级。主线失守时不取失守奖励。手动能力、挑战资格和替换方案的独立样本。
const fs=require('node:fs'),V=require('./源码/campaign.js'),H=require('./源码/engine.js'),assert=require('node:assert/strict');
const {sim,plans}=require('./模拟工具.cjs'),X=V.X;
const rows=[];
for(let active of [false,true]){
 const d=V.fresh();
 for(let i=0;i<50;i++){
  const r={i:i+1,active,wins:0,waves:[],duration:0,attack:X.growth(d).attack};
  let win;
  for(const [j,plan] of plans.entries()){
    const g=sim(510+j*475+i,i,d,plan,active,{allowTimeout:true});
    r.waves.push(g.status==='won'?'W':g.status==='lost'?g.wave:'T');
    if(g.status==='won'){win??=g;r.wins++;r.duration+=Math.round(g.clock)}
  }
  rows.push(r);
  if(!win){console.log('blocked',i+1,active);break}
  const reward=V.settle(d,win);assert.ok(reward.initial);
  if(i<5)V.recruit(d,i+1);
  if(i===0)V.equip(d,1);
  if(i>=4)while(V.forge(d,1)){}
  for(const k of ['post','wall','strip','power','echo','focus'])V.improve(d,k);
  if(d.up.post>=5)V.setTower(d,2);
  while(X.strengthen(d)){}
  X.recommend(d);
  if(active&&([4,9,14,19,24,29,34,39,44,49].includes(i))){
   const temp=structuredClone(d);temp.hunts[i]=3;
   if(i>=4){temp.team=[4,1];temp.mod=5;while(V.forge(temp,5)){} }
   r.hunt=[0,1,2].map(tier=>plans.map((plan,j)=>{const trial=sim(3021+417*j,i,temp,plan,true,{hunt:true,tier,aim:true,allowTimeout:true});return trial.status==='won'?'W':trial.status==='lost'?trial.wave:'T'}));
  }
 }
 const group=rows.filter(r=>r.active===active),sum=f=>group.reduce((a,b)=>a+f(b),0);
 console.log(active,'levels/wins',group.length,sum(r=>r.wins),'timeouts',sum(r=>r.waves.filter(x=>x==='T').length),'lowest',group.filter(r=>r.wins<=4).map(r=>[r.i,r.wins]),'final',group.at(-1).waves);
 if(active)console.log('hunt W/8',group.filter(r=>r.hunt).map(r=>[r.i,...r.hunt.map(a=>a.filter(v=>v==='W').length)].join('/')).join('   '));
}
fs.writeFileSync('./验证/主动技与挑战.json',JSON.stringify(rows,null,2));
