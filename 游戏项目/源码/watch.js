// 守望者。队伍共用装备，队长和副手分别为一座塔提供印记。特别战独立结算。
const Watch=(()=>{
'use strict';
const profiles=[
 ['潮蓝','潮刃','潮汐锚','命中最前方目标，减速 1.5 秒','全场眩晕延长至 3 秒','潮刃折返，追击至多 3 个目标，各 36%','wave'],
 ['炉心','熔钉','齿轮炉','修复 5 点防线耐久','壁垒修复和护盾分别提高至 55','熔钉爆开，周围造成 72% 伤害','gear'],
 ['森息','叶羽','生命树','获得 6 点护盾','生命方舟持续 9 秒','发射治疗脉冲，修复 4 点耐久','plus'],
 ['焰痕','红隼','追猎眼','照亮潜行者 3 秒并击碎前排晶甲','全队增伤持续 10 秒','红隼追猎最强敌人，造成 130% 伤害','mark'],
 ['星轨','双螺旋','相位环','电流追击 2 名敌人，各 60% 塔伤','风暴增至 5 轮闪电','星轨范围伤害 52%，定身 0.45 秒','rift'],
 ['晨曦','曙光','日轮灯','照射最强目标，追加 160% 塔伤','长明增至 9 次照射','曙光照射最强目标，75% 伤害，首领翻倍','beacon']
].map(([call,shot,tower,pulse,order,finisher,icon],id)=>({id,call,shot,tower,pulse,order,finisher,icon}));
const advanced=[
 '全场震退并眩晕 3 秒，重置雾笛。','修复 55 耐久，脉冲塔充满，获得 55 护盾。','9 秒内每秒修复 9 耐久，溢出转为护盾。','照亮全场，击碎晶甲。10 秒内全队伤害提高 32%。','对全场释放 5 轮闪电，伤害随局内等级提升。','照射最强敌人 9 次，对首领造成双倍伤害并打断蓄力。'
];
const stars=[0,5,15,30],wins=[0,3,9,18],names=['初始','共鸣','觉醒','超越'];
const realms=[
 ['港湾潮母','潮眼','rrr','beacon'],['逆流之牙','急涌','rrrrr','wave'],['熔铁裁决','铆阵','tkt','gear'],
 ['灼城龙骨','焚风','vvvr','sun'],['白礁圣徒','疗愈','mmt','plus'],['幽轨收割者','暗行','ccrc','mark'],
 ['极光巨像','冰封','kkt','snow'],['晶巢母皇','繁衍','sssu','rift'],['断讯之眼','电幕','kkrr','bolt'],['海渊君王','深渊','vkmsc','crown']
].map(([name,trait,adds,icon],i)=>({name,trait,adds,icon,school:i%6,area:i*5+4}));
const legends=[
 ['熔星','在落点引爆一枚熔星，范围伤害 85%'],
 ['天链','电流追击至多 4 个目标，各 55%'],
 ['冰棱','冰晶造成 45% 伤害，减速 2 秒'],
 ['蜂刺','双翼合击最强目标，各造成 90% 伤害'],
 ['星坠','牵引周围目标 1.2 秒，造成 60% 伤害'],
 ['余音','震退前排并缩短雾笛冷却 1 秒']
];
const fresh=()=>({service:Array(6).fill(0),kings:Array(10).fill(0),peak:0});
const cap=a=>Math.min(9999999,a);
function parse(w,n,staff){
  if(w===undefined)return fresh();
  const ok=a=>Number.isSafeInteger(a)&&a>=0&&a<=9999999;
  if(!w||!ok(w.peak)||w.peak>0&&n<5||!Array.isArray(w.service)||w.service.length!==6||
    w.service.some((x,i)=>!ok(x)||x&&!staff.includes(i))||!Array.isArray(w.kings)||w.kings.length!==10||
    w.kings.some((x,i)=>!ok(x)||x&&n<5*(i+1)))throw Error('英雄或远征记录无效');
  return {service:[...w.service],kings:[...w.kings],peak:w.peak}
}
function rank(d,i){
  if(!d.staff.includes(i))return 0;
  const n=d.stars.filter(Boolean).length;
  return stars.reduce((a,x,k)=>n>=x||d.watch.service[i]>=wins[k]?k:a,0)
}
function formation(d,L){
  const seats=[0,1].map(i=>{const id=d.team[i]??-1;return {id,rank:rank(d,id),side:i}});
  const legend=[...new Set(d.vault.worn.map(id=>L.locate(d.vault,id)).filter(o=>o?.q===4).map(o=>o.school))];
  return {seats,legend}
}
function credit(d){
  for(const i of d.team){d.watch.service[i]=cap(d.watch.service[i]+1)}
}
function permitted(d,area,event){
  return ['king','depth'].includes(event)&&Number.isInteger(area)&&area>=4&&area<50&&area%5===4&&!!d.stars[area]
}
const crown=(c,times)=>({slot:(c+times)%3,q:times===0||(times+1)%3===0?4:3,school:realms[c].school});
function settle(d,g,L){
  if(!permitted(d,g.area,g.event)||g.settled)return null;
  const king=g.event==='king',won=g.status==='won',w=d.watch,c=g.chapter;
  if(c!==Math.floor(g.area/5)||!(king?['won','lost']:['lost','retired']).includes(g.status))return null;
  if(won&&(g.wave!==15||g.wonWaves!==15||g.hp<=0||g.foes.length||g.kingPhase!==3))return null;
  if(!Number.isSafeInteger(g.passed)||g.passed<0||g.passed>g.turn||g.passed<g.turn-1)return null;
  g.settled=true;
  const n=Math.floor(g.passed/5),record=!king&&g.passed>w.peak;
  let prize=null;
  if(king&&won){
    const a=crown(c,w.kings[c]);w.kings[c]=cap(w.kings[c]+1);
    prize={...a,drop:L.gear(d.vault,a.q,a.school,g.gearRandom,a.slot)};
    credit(d)
  }else if(!king){
    w.peak=cap(Math.max(w.peak,g.passed));
    if(n>=3)credit(d)
  }
  const dust=king?(won?10+2*c:0):n*3;
  const gems=king?(won?3:0):n;
  const gem=realms[c].school*5+Number(king);
  d.dust=cap(d.dust+dust);d.vault.gems[gem]=cap(d.vault.gems[gem]+gems);
  return {prize,dust,gems,gem,record}
}
function hit(g,a,b,power,key,kind,id){
  if(!b||b.hp<=0)return;
  g.emit('emblem',{a,b,kind,id});
  g.damage(b,power,key)
}
function pulse(g,targets,power){
  const z=targets[0];
  for(const {id,rank,side} of g.watch.seats){
    if(rank<1)continue;
    const a={x:side?448:32,y:636-(Math.min(6,g.up.post)-1)*5,size:0};
    g.emit('resonate',{a,id});
    if(id===0){g.control(z,'post',0,1.5);g.emit('emblem',{a,b:z,id,kind:'crest'})}
    if(id===1)g.healWall(5,true);
    if(id===2)g.shield=Math.max(g.shield,Math.min(160,g.shield+6));
    if(id===3){
      for(const t of g.active())if(t.kind==='c'){t.hidden=false;t.reveal=Math.max(3,t.reveal)}
      const shell=targets.find(t=>t.shell);if(shell){shell.shell=false;g.emit('crack',{z:shell})}
    }
    if(id===4)for(const t of targets.slice(0,2))hit(g,a,t,.6*power,'post','crest',id);
    if(id===5)hit(g,a,g.strongest(),1.6*power,'post','crest',id)
  }
}
// 固定节拍触发，与技能独立，避免多段伤害重复触发额外攻击。
function echo(g,z,force,number=g.shots){
  const seat=g.watch.seats[0],id=seat.id;
  const awake=seat.rank>=3&&!(number%6);
  const gold=!(number%8)&&g.watch.legend.length;
  if(!awake&&!gold)return;
  const near=r=>g.active().filter(b=>b.hp>0&&!b.hidden&&Math.hypot(z.x-b.x,z.y-b.y)<=r);
  const arc=(n,p,k,f,i)=>{let a=z;for(const b of near(265).sort((a,b)=>b.y-a.y).slice(0,n)){hit(g,a,b,force*p,k,f,i);a=b}};
  const ring=(r,v,k,f,i,status='')=>{
    g.emit('crestRing',{z,r,kind:f,id:i});
    for(const a of near(r)){
      if(status)a[status]=Math.max(a[status],status==='cold'?2:.45);
      g.damage(a,force*v,k)
    }
  };
  if(awake){
    g.emit('signature',{id});
    if(id===0)arc(3,.36,'main','crest',id);
    if(id===1)ring(95,.72,'main','crest',id);
    if(id===2&&g.healWall(4,true)>0)g.emit('mend')
    if(id===3||id===5){
      const b=g.strongest();hit(g,{x:240,y:656,size:0},b,force*(id===3?1.3:b?.kind==='b'?1.5:.75),'main','crest',id)
    }
    if(id===4)ring(105,.52,'main','crest',id,'stun')
  }
  if(gold)for(const j of g.watch.legend){
    const k=['meteor','arc','frost','drone','rift','siren'][j];
    g.emit('legend',{id:j,z});
    if(j===0)ring(110,.85,k,'gold',j);
    if(j===1)arc(4,.55,k,'gold',j);
    if(j===2)ring(132,.45,k,'gold',j,'cold');
    if(j===3)for(const x of [105,375])hit(g,{x,y:600,size:0},g.strongest(),force*.9,k,'gold',j);
    if(j===4){g.zone('rift',z,142,1.2,0,'legend');ring(142,.6,k,'gold',j)}
    if(j===5){
      g.cd=Math.max(0,g.cd-1);g.emit('crestRing',{z,r:178,id:j,kind:'gold'});
      for(const b of near(178))b.kick=Math.max(b.kick,b.kind==='b'?25:200)
    }
  }
}
function stage(g,b){
  if((g.event!=='king'&&!g.floor)||g.wave!==15||b!==g.boss)return;
  // 同一击跨过两个阈值时也逐段生成援军。
  while(g.kingPhase<3&&b.hp<=b.max*(3-g.kingPhase)/3){
    g.kingPhase++;const hard=g.kingPhase===3;
    g.spawnGroup(hard?'kwr':realms[g.chapter].adds);
    g.bossCD=Math.min(g.bossCD,hard?4:6);
    if(!hard)b.speed*=1.18;
    g.emit('kingShift',{z:b,phase:g.kingPhase})
  }
}
return {fresh,parse,advanced,stars,wins,names,profiles,legends,realms,rank,formation,credit,permitted,crown,settle,pulse,echo,stage}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Watch;
