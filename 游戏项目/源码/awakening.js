// 每次出战把专精、套装和已装备的符文冻结成一份配置。试演也从这里取值。
const Awakening=(()=>{
'use strict';
const keys=['meteor','arc','frost','drone','rift','siren','main','post'];
const families=keys.slice(0,6);
const data={
 meteor:{
  names:['流火','赤焰','苍焰','紫曜','日冕'],colors:['#ff8737','#ff4734','#45dfff','#be79ff','#ffcf43'],
  look:['橙红陨石','熔核变大，拖出赤红长尾','苍蓝焰心，流火飞散','紫焰翻卷，热浪升腾','金白日冕，火舌迸发'],
  perk:'陨石半径',values:['+6%','+12%'],set:['群星坠落','额外落下一颗小陨石，造成 55% 伤害。'],
  runes:[['焦土','在落点留下一片燃烧区，每 0.45 秒造成 12% 伤害，持续 1.5 秒。'],['裂星','向落点左右各迸出一颗火种，分别造成 42% 范围伤害。']],
  relic:['熔日之心','落点裂开金色熔隙，追加一次 115% 的大范围爆发。']},
 arc:{
  names:['蓝电','青霆','紫霆','绯电','天罚'],colors:['#31bdff','#25ffdb','#b27aff','#ff629c','#ffd04c'],
  look:['细蓝电链','青色粗电弧','紫电分叉，节点迸光','玫红电链，放电增亮','金色雷网，首击引下天雷'],
  perk:'连锁目标',values:['+1','+2'],set:['回路','末端向起点回跳，最多再电击 3 个已命中目标，各造成 55% 伤害。'],
  runes:[['麻痹','电链使命中的普通敌人停顿 0.32 秒。'],['岔雷','从起点向最多两名尚未命中的敌人分叉，各造成 70% 伤害。']],
  relic:['风暴王冠','向生命最高的三个目标各引下一束金雷，造成 160% 伤害。']},
 frost:{
  names:['初雪','霜锋','琉璃','极光','冰冠'],colors:['#a6f4ff','#47dcff','#8b9cff','#55ffcd','#ffd790'],
  look:['浅蓝冰雾','青色晶簇','靛蓝冰柱','紫晶冰瀑','薄荷白冰峰，碎晶飞散'],
  perk:'冰潮半径',values:['+6%','+12%'],set:['冰川环壁','冰潮外圈掀起冰墙，半径 65% 至 115% 内的敌人额外受到 55% 伤害。'],
  runes:[['霜锁','冰潮使命中的普通敌人额外冻结 0.5 秒。'],['冰锥','在冰潮中心刺出一簇冰锥，半径 64 内追加 85% 伤害。']],
  relic:['永冬之镜','在落点周围唤出冰晶，造成 90% 伤害，冻结普通敌人 1 秒。']},
 drone:{
  names:['蜂翼','朱羽','翠羽','幻翼','天翼'],colors:['#ffc050','#ff7837','#37ffd6','#cd91ff','#ffdc65'],
  look:['单束脉冲','橙红重束，翼灯点亮','青色火花，机翼伸展','紫色辉光，尾翼拖光','黄金翼阵，追击溅射火星'],
  perk:'攻击间隔',values:['−6%','−12%'],set:['僚机齐射','每 3 轮左翼攻击呼叫双翼支援，各追加 60% 伤害。'],
  runes:[['溅射','左翼命中点半径 56 内其他敌人受到 45% 伤害。'],['追猎','每 3 轮左翼攻击锁定生命最高的敌人，追加一次 115% 伤害。']],
  relic:['巡天之眼','启动轨道光束，锁定最强敌人，半径 86 内造成 220% 伤害。']},
 rift:{
  names:['涡流','星尘','深海','血月','日蚀'],colors:['#bd89ff','#fa69e2','#45cfff','#ff5879','#ffcf58'],
  look:['深蓝气旋','紫色星云','靛青吸积盘','赤红热流，星尘加速','金白日蚀，炽热的气体向中心汇集'],
  perk:'牵引时间',values:['+0.3 秒','+0.6 秒'],set:['双生星','另一处生成副漩涡，牵引 1.4 秒并造成 55% 伤害。'],
  runes:[['潮汐锁','牵引强度提升 55%，向心轨迹收紧。'],['碎星','漩涡边缘喷射星屑，半径 65% 至 118% 内追加 65% 伤害。']],
  relic:['夜幕星盘','最强敌人脚下出现星盘，半径 92 内造成 135% 伤害，牵引 2 秒。']},
 siren:{
  names:['涟漪','碧浪','鸣金','绯潮','天穹'],colors:['#b59aff','#49f0da','#fff086','#ff73bf','#ffcc55'],
  look:['蓝色波沫','碧绿浪花','金色潮头','绯红脉冲','金白海雾向前推进'],
  perk:'雾笛冷却',values:['−0.4 秒','−0.8 秒'],set:['余音','自动鸣笛 0.65 秒后追加一道声浪，造成 50% 伤害。'],
  runes:[['守望','自动鸣笛获得 14 点护盾，最多 160 点。'],['震荡','自动鸣笛对靠近防线的敌人追加 80% 伤害。']],
  relic:['归港圣钟','钟声响起，沿声浪追加 100% 伤害并修复 18 点防线耐久。']},
 main:{
  names:['脉冲','蓝芯','赤虹','紫棱','曜光'],colors:['#81f9ff','#36aaff','#ff7745','#c884ff','#ffdb63'],
  look:['标准光束','蓝色粗束','赤红曳光','紫色长尾','金白流光与命中焰'],
  perk:'每 6 击追加一次主攻伤害',values:['25%','50%']},
 post:{
  names:['感应','霓光','青岚','绛雷','极昼'],colors:['#96ffe5','#888aff','#38efcb','#ff7792','#ffd766'],
  look:['塔芯本色','宽幅靛电','青绿色分叉','玫红双轨','金色电塔与光环'],
  perk:'每轮目标',values:['+1','+2']}
};
const fresh=()=>({runes:families.map(()=>0),relic:-1});
function parse(a,n){
  if(a===undefined)return fresh();
  if(!a||!Array.isArray(a.runes)||a.runes.length!==6||a.runes.some(v=>![0,1,2].includes(v)||v*5>2*n)||
    !Number.isInteger(a.relic)||a.relic< -1||a.relic>5||a.relic>=0&&n<5)throw Error('符文或神器记录无效');
  return {runes:[...a.runes],relic:a.relic}
}
const stage=(d,k)=>Math.floor(d.spec[k]/5);
const power=(d,k)=>Math.floor(stage(d,k)/2);
const active=(d,k)=>{const id=d.attune.runes[families.indexOf(k)];return id&&stage(d,k)>=id?id:0};
function select(d,k,id){
  const i=families.indexOf(k);
  if(i<0||![0,1,2].includes(id)||id>stage(d,k))return false;
  d.attune.runes[i]=id;return true
}
function choose(d,k){
  if(!d.stars[4]||!families.includes(k))return false;
  const i=families.indexOf(k);d.attune.relic=i===d.attune.relic?-1:i;return true
}
function read(d,pieces){
  const info={relic:families[d.attune.relic]||'',ready:0,casts:0,echo:0,shots:0};
  for(const key of keys){
    const n=stage(d,key),count=pieces[key]||0,a=data[key];
    info[key]={n,color:a.colors[n],name:a.names[n],p:power(d,key),rune:active(d,key),count,set:count===3}
  }
  return info
}
function labels(g){
  return keys.flatMap(k=>{
    const a=g.awake[k],d=data[k],v=[];
    if(a.n)v.push(a.name);
    if(a.rune)v.push(d.runes[a.rune-1][0]);
    if(a.set)v.push(d.set[0]);else if(a.count===2)v.push('两件套');
    if(g.awake.relic===k)v.push(d.relic[0]+(g.awake.casts?' · 触发 '+g.awake.casts+' 次':' · 待触发'));
    return v.length?[[k,v.join(' · ')]]:[]
  })
}
// 每次主技能只触发一次分支。追加伤害继承本系词条与专精，不再触发符文、套装或神器。
function cast(g,k,z,base,r=0,chain=[]){
  const a=g.awake,b=a[k],rune=b.rune;
  const relic=a.relic===k&&g.clock>=a.ready;
  if(!rune&&!b.set&&!relic)return;
  const hit=(t,m)=>g.damage(t,base*m,k==='siren'?'horn':k);
  const area=(p,R,m,cond=()=>true)=>{for(const t of g.active())if(t.hp>0&&Math.hypot(t.x-p.x,t.y-p.y)<=R&&cond(t))hit(t,m)};
  const top=()=>g.strongest()||z;
  const effect=(mode,p=z,radius=r,kind='rune')=>g.emit('seal',{k,mode,x:p.x,y:p.y,r:radius,kind});
  const beam=(t,from,mode,m)=>{g.emit('trace',{k,mode,x:from.x,y:from.y,tx:t.x,ty:t.y-t.size*29});hit(t,m)};
  const freeze=(t,sec)=>{if(t.kind!=='b')g.control(t,k,sec)};
  const gate={x:240,y:664};
  if(k==='meteor'){
    if(rune===1){g.zone('fire',z,r*.73,1.5,base*.12,'fire');effect('burn',z,r*.73)}
    if(rune===2)for(const side of [-1,1]){
      const p={x:z.x+side*r*.88,y:z.y-12};effect('split',p,r*.62);area(p,r*.62,.42)
    }
  }else if(k==='arc'){
    if(rune===1)for(const t of chain){freeze(t,.32);effect('snare',t,29)}
    if(rune===2)for(const t of g.active().filter(t=>t.hp>0&&t!==z&&!chain.includes(t)&&!t.hidden).sort((a,b)=>b.y-a.y).slice(0,2)){
      g.emit('arc',{from:z,z:t,fork:true});hit(t,.7)
    }
    if(b.set){
      let prev=chain.at(-1)||z;
      for(const t of chain.slice().reverse().filter(t=>t.hp>0).slice(0,3)){
        g.emit('arc',{from:prev,z:t,back:true});hit(t,.55);prev=t
      }
    }
  }else if(k==='frost'){
    if(rune===1){
      for(const t of g.active())if(t.hp>0&&t.kind!=='b'&&Math.hypot(t.x-z.x,t.y-z.y)<r)g.control(t,k,t.stun+.5);
      effect('snare',z,r)
    }
    if(rune===2){effect('ice',z,64);area(z,64,.85)}
    if(b.set){effect('wall',z,1.15*r,'set');area(z,1.15*r,.55,t=>Math.hypot(t.x-z.x,t.y-z.y)>=r*.65)}
  }else if(k==='drone'){
    a.shots++;
    if(rune===1){effect('spark',z,56);area(z,56,.45,t=>t!==z)}
    if(a.shots%3===0){
      if(rune===2)beam(top(),{x:240,y:600},'hunt',1.15);
      if(b.set)for(const x of [64,416])beam(top(),{x,y:555},'wing',.6)
    }
  }else if(k==='rift'){
    if(rune===1)effect('pull',z,r);
    if(rune===2){effect('wall',z,1.18*r);area(z,1.18*r,.65,t=>Math.hypot(t.x-z.x,t.y-z.y)>=r*.65)}
    if(b.set){
      const alt=g.active().filter(t=>t.hp>0&&t!==z&&!t.hidden).sort((a,b)=>Math.abs(b.x-z.x)-Math.abs(a.x-z.x))[0];
      const p=alt||{x:z.x+(z.x<240?76:-76),y:z.y-40};
      g.zone('rift',p,r*.60,1.4,0,'satellite');area(p,r*.60,.55);effect('pull',p,r*.60,'set')
    }
  }else if(k==='siren'){
    if(rune===1){g.shield=Math.max(g.shield,Math.min(160,g.shield+14));effect('guard',gate,140)}
    if(rune===2){area(gate,195,.8);effect('shock',gate,195)}
    if(b.set)a.echo=.65
  }
  if(!relic)return;
  a.ready=g.clock+9;a.casts++;
  const p=top();
  if(k==='meteor'){effect('sun',z,96,'relic');area(z,96,1.15)}
  if(k==='arc'){
    for(const t of g.active().filter(t=>t.hp>0).sort((a,b)=>b.hp-a.hp).slice(0,3)){
      g.emit('storm',{z:t,r:46,royal:true});hit(t,1.6)
    }
    effect('crown',z,78,'relic')
  }
  if(k==='frost'){
    for(const t of g.active())if(t.hp>0&&Math.hypot(t.x-z.x,t.y-z.y)<=96){freeze(t,1);hit(t,.9)}
    effect('mirror',z,96,'relic')
  }
  if(k==='drone'){effect('orbit',p,86,'relic');area(p,86,2.2)}
  if(k==='rift'){g.zone('rift',p,92,2,0,'satellite');g.fields.at(-1).relic=true;effect('disc',p,92,'relic');area(p,92,1.35)}
  if(k==='siren'){
    g.healWall(18,true);effect('bell',gate,155,'relic');
    for(const t of g.active())if(t.hp>0&&g.covers(t))hit(t,1)
  }
  g.emit('relic',{k})
}
return {keys,families,data,stage,power,active,fresh,parse,read,select,choose,cast,labels}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Awakening;
