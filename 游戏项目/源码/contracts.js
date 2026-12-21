// 潮汐契约（自选高难条款）、六系独立最高潮位纪录，以及与满血三星解耦的契约结算规则。
const Contracts=(()=>{
'use strict';
const schools=['meteor','arc','frost','drone','rift','siren'];
const schoolNames={meteor:'火雨',arc:'雷电',frost:'冰潮',drone:'机群',rift:'漩涡',siren:'雾笛'};

// 10 条重构筑策略、不逼迫手速点怪的潮汐契约条款，总计最高 20 潮位。
const CLAUSES=[
  {
    id:'tide_hull',name:'深海厚甲',group:'敌潮',level:1,icon:'shield',color:'#ff9c66',
    desc:'全体敌人生命提高 25%',
    short:'全敌血 +25%',
    mods:{enemyHp:1.25}
  },
  {
    id:'tide_surge',name:'狂潮涌动',group:'敌潮',level:2,icon:'wave',color:'#ff7b54',
    desc:'全体敌人生命再提高 35%，移速提高 14%',
    short:'全敌血 +35% · 速 +14%',
    mods:{enemyHp:1.35,enemySpeed:1.14}
  },
  {
    id:'boss_dominion',name:'霸主威压',group:'敌潮',level:3,icon:'crown',color:'#ff5f4d',
    desc:'首领与先锋生命提高 50%，首领冲击伤害提高 40%、蓄力间隔缩短 15%',
    short:'首领先锋血 +50% · 冲击强化',
    mods:{bossHp:1.50,bossHit:1.40,bossCdRate:.85}
  },
  {
    id:'fragile_wall',name:'风暴蚀墙',group:'防线',level:1,icon:'skull',color:'#f58c6c',
    desc:'防线承受伤害提高 30%，波间自动修复效果减半',
    short:'承伤 +30% · 波间修复减半',
    mods:{dmgTaken:1.30,healRate:.50}
  },
  {
    id:'no_shelter',name:'潮盾封印',group:'防线',level:2,icon:'lock',color:'#e685ff',
    desc:'本局潮盾初始次数归零（仍可通过破核 / 破甲满 3 次自动充能获取）',
    short:'初始潮盾归零',
    mods:{zeroInitWard:true}
  },
  {
    id:'bleak_night',name:'极夜寒蚀',group:'防线',level:2,icon:'moon',color:'#7cc4ff',
    desc:'防线耐久上限降低 25%，第 10 波夜战不再自动回复耐久',
    short:'耐久上限 −25% · 夜战不回血',
    mods:{maxHpRate:.75,noNightHeal:true}
  },
  {
    id:'scarce_supply',name:'补给紧缩',group:'构筑',level:2,icon:'box',color:'#ffd470',
    desc:'局内强化由三选一缩减为二选一，且开局换牌次数减少 1 次',
    short:'补给二选一 · 换牌 −1',
    mods:{cardSlots:-1,redealDelta:-1}
  },
  {
    id:'damped_cooldown',name:'潮汐滞流',group:'构筑',level:2,icon:'speed',color:'#a89cff',
    desc:'六系技能与自动雾笛冷却延长 18%（更考验流派控场与融合补位）',
    short:'技能与雾笛冷却 +18%',
    mods:{cdRate:1.18}
  },
  {
    id:'armored_vanguard',name:'铁壁编队',group:'构筑',level:3,icon:'burst',color:'#7af0d6',
    desc:'精英与先锋生命提高 35%，全体敌人额外减伤 10%，晶甲/盐甲抗性再 +12%',
    short:'精英厚血 · 全敌减伤 10%',
    mods:{eliteHp:1.35,globalDr:.10,armorExtra:12}
  },
  {
    id:'austere_command',name:'孤舰作战',group:'构筑',level:2,icon:'team',color:'#ffad7a',
    desc:'队长技冷却延长 35%，脉冲塔攻击间隔延长 20%（更依赖六系技能构筑）',
    short:'队长技冷却 +35% · 塔速 −20%',
    mods:{captainCdRate:1.35,towerCdRate:1.20}
  }
];

const byId=Object.fromEntries(CLAUSES.map(c=>[c.id,c]));
const MAX_LEVEL=CLAUSES.reduce((sum,c)=>sum+c.level,0);
const GROUPS=['敌潮','防线','构筑'];
const PRESETS=[
  {name:'轻度加压',level:4,ids:['tide_hull','fragile_wall','damped_cooldown']},
  {name:'策略进阶',level:8,ids:['tide_surge','fragile_wall','scarce_supply','damped_cooldown','tide_hull']},
  {name:'深海试炼',level:12,ids:['tide_surge','boss_dominion','no_shelter','scarce_supply','armored_vanguard']},
  {name:'满约绝境',level:MAX_LEVEL,ids:CLAUSES.map(c=>c.id)}
];

const freshSchools=()=>Object.fromEntries(schools.map(k=>[k,0]));
const fresh=()=>({active:[],best:0,clears:0,bySchool:freshSchools()});
function progressOf(d){
  if(!Array.isArray(d?.stars))return 0;
  const n=d.stars.findIndex(v=>!v);
  return n<0?d.stars.length:n
}
const unlocked=d=>progressOf(d)>=5;

// 潮汐契约进度与难度门槛认定（防止回到低级旧关白刷 20 潮位与首破星砂）：
// 1. 守住第 5 关「北岬灯塔」后解锁（避开前 5 关新手血量爬坡，与神器/世界首领同步开放）。
// 2. 回潮试炼（敌血自动对齐最高进度）始终达标；其余模式需在前线战区（不低于第 5 关且距当前最高进度不超过 5 关）。
// 3. 难度阶梯认定上限：主线红潮最高 8 潮位；怒涛 / 回潮试炼 / 首领红潮最高 14 潮位；极夜 / 首领怒涛及以上 / 世界首领 / 深渊开放满额 20 潮位。
function assess(d,ctx={}){
  if(ctx.preview)return {ok:false,cap:0,minArea:4,tierLabel:'',reason:'试演模式不启用契约'};
  if(ctx.event==='depth')return {ok:false,cap:0,minArea:4,tierLabel:'',reason:'无尽尸潮不启用契约'};
  const step=progressOf(d);
  if(step<5)return {ok:false,cap:0,minArea:4,locked:true,tierLabel:'',reason:'守住第 5 关「北岬灯塔」后解锁潮汐契约'};
  const frontier=Math.max(4,step-1);
  const minArea=Math.max(4,frontier-5);
  const trial=!!ctx.trial,floor=ctx.floor||0,hunt=!!ctx.hunt,tier=ctx.tier||0,event=ctx.event||'';
  if(ctx.area!==undefined&&!trial&&ctx.area<minArea){
    return {ok:false,cap:0,minArea,dormant:true,tierLabel:'',reason:'本关低于前线战区（需第 '+(minArea+1)+' 关起或切换「回潮试炼」）'}
  }
  if(floor>0||event==='king'||tier>=2||(hunt&&tier>=1)){
    return {ok:true,cap:MAX_LEVEL,minArea,tierLabel:'满额 20 潮位',reason:''}
  }
  if(trial||tier===1||hunt){
    return {ok:true,cap:14,minArea,tierLabel:'最高认定 14 潮位',reason:''}
  }
  return {ok:true,cap:8,minArea,tierLabel:'红潮最高认定 8 潮位',reason:''}
}

function levelOf(ids){
  if(!Array.isArray(ids))return 0;
  let total=0;
  const seen=new Set();
  for(const id of ids){
    if(seen.has(id)||!byId[id])continue;
    seen.add(id);total+=byId[id].level
  }
  return total
}

function parse(x){
  if(x===undefined||x===null)return fresh();
  if(typeof x!=='object'||Array.isArray(x))throw Error('潮汐契约记录无效');
  const active=[];
  if(x.active!==undefined){
    if(!Array.isArray(x.active))throw Error('潮汐契约记录无效');
    for(const id of x.active){
      if(typeof id!=='string'||!byId[id])throw Error('潮汐契约条款无效');
      if(!active.includes(id))active.push(id)
    }
  }
  const bySchool=freshSchools();
  let top=0;
  if(x.bySchool!==undefined){
    if(!x.bySchool||typeof x.bySchool!=='object'||Array.isArray(x.bySchool))throw Error('流派潮位记录无效');
    for(const k of schools){
      const v=x.bySchool[k]??0;
      if(!Number.isInteger(v)||v<0||v>MAX_LEVEL)throw Error('流派潮位数值无效');
      bySchool[k]=v;if(v>top)top=v
    }
  }
  const best=x.best??top;
  if(!Number.isInteger(best)||best<0||best>MAX_LEVEL)throw Error('最高潮位无效');
  const clears=x.clears??0;
  if(!Number.isInteger(clears)||clears<0||clears>9999999)throw Error('契约通关次数无效');
  return {active,best:Math.max(best,top),clears,bySchool}
}

function baseMods(){
  return {
    enemyHp:1,enemySpeed:1,bossHp:1,bossHit:1,bossCdRate:1,
    eliteHp:1,armorExtra:0,globalDr:0,
    dmgTaken:1,healRate:1,zeroInitWard:false,maxHpRate:1,noNightHeal:false,
    cardSlots:0,redealDelta:0,cdRate:1,captainCdRate:1,towerCdRate:1
  }
}

function computeMods(ids){
  const m=baseMods();
  if(!Array.isArray(ids))return m;
  for(const id of ids){
    const c=byId[id];if(!c)continue;
    const x=c.mods;
    if(x.enemyHp)m.enemyHp*=x.enemyHp;
    if(x.enemySpeed)m.enemySpeed*=x.enemySpeed;
    if(x.bossHp)m.bossHp*=x.bossHp;
    if(x.bossHit)m.bossHit*=x.bossHit;
    if(x.bossCdRate)m.bossCdRate*=x.bossCdRate;
    if(x.eliteHp)m.eliteHp*=x.eliteHp;
    if(x.armorExtra)m.armorExtra+=x.armorExtra;
    if(x.globalDr)m.globalDr=1-(1-m.globalDr)*(1-x.globalDr);
    if(x.dmgTaken)m.dmgTaken*=x.dmgTaken;
    if(x.healRate)m.healRate*=x.healRate;
    if(x.zeroInitWard)m.zeroInitWard=true;
    if(x.maxHpRate)m.maxHpRate*=x.maxHpRate;
    if(x.noNightHeal)m.noNightHeal=true;
    if(x.cardSlots)m.cardSlots+=x.cardSlots;
    if(x.redealDelta)m.redealDelta+=x.redealDelta;
    if(x.cdRate)m.cdRate*=x.cdRate;
    if(x.captainCdRate)m.captainCdRate*=x.captainCdRate;
    if(x.towerCdRate)m.towerCdRate*=x.towerCdRate;
  }
  return m
}

function create(profile,mode={}){
  const check=assess(profile,mode);
  if(!check.ok||!check.cap){
    return {active:[],level:0,effectiveLevel:0,cap:0,dormant:!!check.dormant,reason:check.reason||'',mods:baseMods()}
  }
  const raw=Array.isArray(mode.contracts)?mode.contracts:profile?.contracts?.active;
  const active=[];
  if(Array.isArray(raw))for(const id of raw)if(byId[id]&&!active.includes(id))active.push(id);
  const level=levelOf(active);
  return {
    active,level,effectiveLevel:Math.min(level,check.cap),
    cap:check.cap,tierLabel:check.tierLabel,dormant:false,reason:'',
    mods:computeMods(active)
  }
}

// 契约收益倍率与满血三星解耦：只要在达标战区带契约守住防线通关（不看剩余血量），直接按三星保底并按认定潮位递增。
function reward(level,won=true){
  if(!won||!level||level<=0){
    return {active:false,level:0,resourceRate:1,dustBonus:0,ticketBonus:0,qualityBoost:0,effectiveStar:0,decoupled:false}
  }
  const lv=Math.min(MAX_LEVEL,Math.max(0,Math.floor(level)));
  const resourceRate=+(1.30+lv*.06).toFixed(2);
  const dustBonus=lv;
  const ticketBonus=+Math.min(.28,lv*.014).toFixed(3);
  const qualityBoost=+Math.min(.30,lv*.015).toFixed(3);
  return {active:true,level:lv,resourceRate,dustBonus,ticketBonus,qualityBoost,effectiveStar:3,decoupled:true}
}

// 判定本局归属流派：定向模式计主系；自由模式按六系实战总伤（平局按最高技能等级）归属。
function resolveSchool(g){
  const cfg=g?.tactics?.cfg;
  if(cfg&&cfg.mode==='focused'&&schools.includes(cfg.primary))return cfg.primary;
  let pick=schools[0],best=-1,bestLv=-1;
  for(const k of schools){
    const dmg=g?.dealt?.[k]||0,lv=g?.skills?.[k]||0;
    if(dmg>best||(dmg===best&&lv>bestLv)){best=dmg;bestLv=lv;pick=k}
  }
  return pick
}

function totalScore(c){
  if(!c?.bySchool)return 0;
  return schools.reduce((sum,k)=>sum+(c.bySchool[k]||0),0)
}

function settle(d,g){
  const rawLv=g?.contract?.level||0;
  if(!rawLv||g?.status!=='won'||g?.sweep)return null;
  const check=assess(d,{
    area:g.area,tier:g.tier,hunt:g.hunt,trial:g.trial,floor:g.floor,event:g.event,preview:g.isRehearsal
  });
  if(!check.ok||!check.cap)return null;
  const lv=Math.min(rawLv,check.cap);
  if(!d.contracts)d.contracts=fresh();
  const c=d.contracts,school=resolveSchool(g);
  const prevSchool=c.bySchool[school]||0,prevBest=c.best||0;
  const gainLevels=Math.max(0,lv-prevSchool);
  const firstBreakDust=gainLevels*3;
  if(lv>prevSchool)c.bySchool[school]=lv;
  if(lv>prevBest)c.best=lv;
  c.clears=(c.clears||0)+1;
  const info=reward(lv,true);
  return {
    ...info,rawLevel:rawLv,cap:check.cap,capped:rawLv>check.cap,tierLabel:check.tierLabel,
    school,schoolName:schoolNames[school],
    prevSchool,newSchoolRecord:lv>prevSchool,newBest:lv>prevBest,
    firstBreakDust,totalDust:info.dustBonus+firstBreakDust,
    active:g.contract.active.slice()
  }
}

function toggle(d,id){
  if(!byId[id])return false;
  if(!d.contracts)d.contracts=fresh();
  const list=d.contracts.active,idx=list.indexOf(id);
  if(idx>=0)list.splice(idx,1);
  else list.push(id);
  return true
}

function applyPreset(d,ids){
  if(!Array.isArray(ids))return false;
  if(!d.contracts)d.contracts=fresh();
  const clean=[];
  for(const id of ids)if(byId[id]&&!clean.includes(id))clean.push(id);
  d.contracts.active=clean;
  return true
}

function clearActive(d){
  if(!d.contracts)d.contracts=fresh();
  d.contracts.active=[];
  return true
}

return {
  schools,schoolNames,CLAUSES,byId,MAX_LEVEL,GROUPS,PRESETS,
  fresh,unlocked,assess,levelOf,parse,baseMods,computeMods,create,
  reward,resolveSchool,totalScore,settle,toggle,applyPreset,clearActive
}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Contracts;
