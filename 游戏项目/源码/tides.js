// 元素流派、精英与旧关试炼。所有计时均使用战斗时钟，试演复用同一结算逻辑。
const Tides=(()=>{
'use strict';
const keys=['meteor','arc','frost'];
const branches={
 meteor:[['熔岩地带','陨石在落点留下熔岩，持续灼烧。','火海延长，熔岩向外扩张。'],['陨石风暴','陨石落地后，碎星接连追击存活目标。','碎星增至 4 颗，优先追击强敌。']],
 arc:[['持续雷域','电弧每两轮可布下雷域，反复放电。','雷域扩大并延长至 2.6 秒。'],['连锁天罚','电弧每两轮可引出追击雷，依次跳向附近目标。','连续落雷 6 次，可回击单个首领。']],
 frost:[['凛冬冰牢','冰潮额外冻结 0.45 秒，冰牢内持续减速。','冰牢扩大，额外冻结 0.9 秒。'],['碎晶弹幕','冰潮发射冰锥，追踪至多 3 名敌人。','冰锥增至 6 枚，命中后炸开。']]
};
const fresh=()=>[0,0,0];
function parse(a){
 if(a===undefined)return fresh();
 if(!Array.isArray(a)||a.length!==3||a.some(x=>x!==0&&x!==1))throw Error('流派记录无效');
 return a.slice()
}
const route=(g,k)=>g.paths[keys.indexOf(k)];
const name=(g,k)=>branches[k]?.[route(g,k)]?.[0]||'';
const color={meteor:'#ff9950',arc:'#65dbff',frost:'#84ffef',rift:'#df95ff',drone:'#ffd864',siren:'#aea7ff'};
const mutants=[
 {name:'铁脊',color:'#ffbb5b',desc:'重甲减伤 58%，第 5 次命中或鸣笛破甲，破甲后震慑并易伤 35%'},
 {name:'奔袭',color:'#ff7467',desc:'蓄势后高速冲刺，冰冻或感电可中断'},
 {name:'孢心',color:'#9cef84',desc:'高频大幅治疗周围同伴，灼烧可大幅削弱治疗'}
];
function firstScale(tier,hunt,night){
 return (night?[1,1.49,2.06]:hunt?[1,1.38,1.78]:[1,1.46,2.02])[tier]
}
const trialScale=night=>night?1.52:1.36;
// V20 软克制基线：保留属性策略区分，避免非克制流派被高额减伤彻底卡死；破甲后给予易伤与战术返还。
const protection=pct=>Math.min(75,pct);
const defense=Object.freeze({
 fire:58,ice:62,crystal:68,frozen:34,mainCrystal:50,
 salt:60,plating:58,formation:62,
 carapace:65,eclipse:72,escort:72
});
function eliteFor(wave,tier,trial,area){
 if(!trial&&(!tier||tier===1&&wave%2===0))return -1;
 return (wave-1+area)%3
}
function enhance(g,z){
 const i=eliteFor(g.wave,g.tier,g.trial,g.area);
 if(i<0)return;
 z.elite=i+1;z.plating=i===0?5:0;z.dash=0;z.cycle=i===2?1.4:1.05;z.size*=1.19;
 g.setEnemyHealth(z,g.trial?4.8:g.tier===2?3.1:2.55);
 z.speed*=i===1?.86:.78;g.emit('champion',{z,id:i});
}
function march(g,z,dt){
 if(!z.elite)return 1;
 z.cycle-=dt;
 if(z.elite===2){
   if(z.stun>0||z.charge>0||z.cold>0){z.dash=0;z.cycle=Math.max(z.cycle,.65)}
   else if(z.cycle<=0){z.cycle=2.0;z.dash=.68}
   z.dash=Math.max(0,z.dash-dt);return z.dash?2.8:1
 }
 if(z.elite===3&&z.cycle<=0&&!(z.scorch>0)&&!z.stun){
   z.cycle=1.9;
   for(const a of around(g,z,145))if(a!==z&&a.hp<a.max){
     a.hp=Math.min(a.max,a.hp+Math.ceil(a.max*.27*(a.scorch>0?.15:1)));g.emit('heal',{z:a})
   }
   g.emit('aura',{z,r:145})
 }
 return 1
}
function around(g,z,r){
 return g.active().filter(a=>a.hp>0&&Math.hypot(a.x-z.x,a.y-z.y)<=r)
}
function hit(g,z,source,dmg){
 if(z.plating&&source!=='fuse'){
   z.plating=source==='horn'?0:z.plating-1;
   if(z.plating)dmg*=(100-defense.plating)/100;
   else{
     z.sunder=Math.max(z.sunder||0,4.5);
     g.control(z,'horn',.6);
     g.emit('crack',{z,shatter:true});
     g.onBreak?.(z,'plating')
   }
 }
 if(z.sunder>0&&source!=='fuse')dmg*=1.35;
 if(source==='meteor'){
   z.ember=g.skills.meteor*2+3;z.pulses=2;z.burnNext=Math.min(z.burnNext>0?z.burnNext:.4,.4)
 }
 if(source==='meteor'||source==='fire'||source==='solar')z.scorch=1.1;
 if(['arc','storm','hail','net','shock'].includes(source))z.charge=.94;
 return dmg
}
function field(g,k,z,r,duration,power){
 g.mists.push({k,x:z.x,y:z.y,r,life:duration,total:duration,tick:.38,power,lv:g.skills[k]})
}
function cast(g,k,z,r,base,echo=false){
 if(!z)return;
 const n=g.skills[k],other=route(g,k),max=n===6,high=n>=5;
 if(k==='meteor'){
   const lava=n>=3&&!other,flame=g.evos.has('flame');
   // 进化和流派共用一片火海，学到进化后每跳伤害始终增加。
   if(lava||flame){
     const extent=lava?(max?1.06:high?.97:.85):.88;
     const life=lava?(max?3.35:high?2.7:2.15):2;
     const strength=((flame?19:0)+(lava?base*.12:0))*(g.evos.has('nova')?2:1);
     g.zone('fire',z,r*(extent+(flame&&lava?.05:0)),life,strength)
   }
   if(n<3||!other||echo)return;
   for(let j=0;j<(max?4:high?3:2);j++)g.delayed.push({k,due:.29+j*.22,origin:z,power:base*.31,r:high?60:52,step:j})
 }else if(n<3)return;
 else if(k==='arc'){
   if(g.arcs%2||g.clock<g.nextStatic)return;
   g.nextStatic=g.clock+(high?1.6:2.05);
   if(!other)field(g,k,z,max?94:high?86:76,max?2.6:high?2.1:1.7,base*.44);
   else g.delayed.push({k,due:.18,origin:z,step:0,hops:max?6:high?5:3,seen:[],power:base*1.26})
 }else if(k==='frost'){
   if(!other){
     for(const a of around(g,z,r))g.control(a,k,a.stun+(max?.9:high?.65:.45)*g.frostTime);
     field(g,k,z,r*(max?1:.78),high?2.3:1.8,0)
   }else{
     const targets=around(g,z,r*1.22).sort((a,b)=>b.y-a.y);
     const count=max?6:high?5:3;
     for(let j=0;j<count;j++)if(targets.length)g.delayed.push({k,due:.12+j*.095,origin:z,target:targets[j%targets.length],step:j,power:base*.57,r:max?48:0})
   }
 }
}
function step(g,dt){
 for(const z of g.active()){
   if(z.pulses&&z.hp>0&&(z.burnNext-=dt)<=0){
     z.burnNext+=.4;z.pulses--;g.damage(z,z.ember,'fire')
   }
   if(z.scorch>0)z.scorch=Math.max(0,z.scorch-dt);
   if(z.charge>0)z.charge=Math.max(0,z.charge-dt);
   if(z.sunder>0)z.sunder=Math.max(0,z.sunder-dt)
 }
 for(const f of g.mists){
   f.life-=dt;f.tick-=dt;if(f.tick>0)continue;
   f.tick+=.44;
   for(const z of around(g,f,f.r)){
     if(f.k==='frost')g.control(z,'frost',0,.56*g.frostTime);
     else{
       g.emit('surge',{k:f.k,from:f,z,lv:f.lv});g.damage(z,f.power,'arc')
     }
   }
 }
 if(g.mists.length)g.mists=g.mists.filter(f=>f.life>0);
 for(const a of g.delayed){
   a.due-=dt;if(a.due>0)continue;
   const {k,origin:o,step:i,power:p}=a,lv=g.skills[k];
   const live=g.active().filter(t=>t.hp>0&&!t.hidden);
   if(!live.length)continue;
   let z;
   if(k==='arc'){
     z=live.filter(t=>!a.seen.includes(t.id)).sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0]||g.strongest();
     a.seen.push(z.id);a.origin=z;
     if(++a.step<a.hops)a.due=.14;
   }else if(k==='meteor')z=lv===6&&i%2===0?g.strongest():live.sort((x,y)=>y.y-x.y)[i%live.length];
   else z=live.includes(a.target)?a.target:live[0];
   g.emit('surge',{k,from:o,z,lv,step:i,r:a.r});
   if(a.r){
     for(const t of around(g,z,a.r)){
       if(k==='frost')g.control(t,k,0,1.1*g.frostTime);
       g.damage(t,t===z?p:p*.65,k)
     }
   }else g.damage(z,p,k)
 }
 if(g.delayed.length)g.delayed=g.delayed.filter(a=>a.due>0);
 const set=g.chorus;
 if(set&&g.skills[set]>=3&&g.clock>=g.resound){
   const z=g.target(true);if(!z)return;
   g.resound=g.clock+8;g.chimes++;
   g.emit('resound',{z,k:set,color:color[set]});
   for(const a of around(g,z,88))g.damage(a,54+g.skills[set]*9,set==='siren'?'horn':set)
 }
}
return {keys,branches,parse,fresh,name,route,color,mutants,defense,firstScale,trialScale,eliteFor,enhance,march,hit,cast,step}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Tides;
