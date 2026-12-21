// 出战定向构筑（主系+辅系 / 自由模式）与局内战地抉择（第 5 / 10 / 11 波二选一规则改写）。
const Tactics=(()=>{
'use strict';
const schools=['meteor','arc','frost','drone','rift','siren'];
const general=['boost','rapid','splash','fix'];
const WAVES=[5,10,11];

const meta={
  meteor:{name:'火雨',skill:'星火陨落',icon:'sun',color:'#ff9962',role:'灼烧清域 / 禁疗压制'},
  arc:{name:'雷电',skill:'连锁电弧',icon:'bolt',color:'#6dc9ff',role:'高频跃迁 / 破盾清群'},
  frost:{name:'冰潮',skill:'极寒潮汐',icon:'snow',color:'#73f3e5',role:'冻结控场 / 易伤窗口'},
  drone:{name:'机群',skill:'巡航无人机',icon:'drone',color:'#ffe183',role:'高速截击 / 单体攻坚'},
  rift:{name:'漩涡',skill:'引力漩涡',icon:'rift',color:'#d6a1ff',role:'聚怪控线 / 坍缩重创'},
  siren:{name:'雾笛',skill:'深海共振',icon:'horn',color:'#b7a0ff',role:'击退破甲 / 护盾续航'}
};

// 静态配对联动速查（与 campaign.js 融合技、aurora.js 超级融合保持一致）。
const classicPairs={
  'arc+frost':'霜雷共鸣（2+2）',
  'drone+meteor':'日轮巡航（2+2）',
  'rift+siren':'深渊回响（2+2）',
  'frost+meteor':'冰火新星（2+2）',
  'arc+drone':'蜂巢电网（2+2）',
  'meteor+rift':'坠星黑洞（2+2）',
  'arc+meteor':'熔雷过载（2+2）',
  'arc+siren':'雷鸣怒涛（2+2）',
  'frost+rift':'寒渊冰井（2+2）',
  'frost+siren':'冰汐壁垒（2+2）',
  'drone+rift':'引力截击（2+2）'
};
const superPairs={
  'meteor+rift':'焚星坍缩（3+3）',
  'arc+frost':'霜棱导电（3+3）',
  'meteor+siren':'烈焰龙卷（3+3）',
  'arc+rift':'雷暴黑洞（3+3）',
  'drone+frost':'冰翼突袭（3+3）',
  'drone+siren':'回声矩阵（3+3）'
};
const pairKey=(a,b)=>[a,b].sort().join('+');
function synergy(a,b){
  const k=pairKey(a,b),tags=[];
  if(classicPairs[k])tags.push('✧ '+classicPairs[k]);
  if(superPairs[k])tags.push('✦ '+superPairs[k]);
  return tags.length?tags.join('　'):'双系互补 · 破阵与清线自由搭配'
}

const fresh=()=>({mode:'focused',primary:'arc',secondary:'frost'});
function parse(x){
  if(x===undefined||x===null)return fresh();
  if(typeof x!=='object'||Array.isArray(x))throw Error('战术定向配置无效');
  const mode=x.mode==='free'?'free':x.mode==='focused'?'focused':'';
  if(!mode||!schools.includes(x.primary)||!schools.includes(x.secondary)||x.primary===x.secondary){
    throw Error('战术定向配置无效')
  }
  return {mode,primary:x.primary,secondary:x.secondary}
}
const isDirected=cfg=>cfg?.mode==='focused';
function deck(cfg){
  const c=cfg&&schools.includes(cfg.primary)&&schools.includes(cfg.secondary)&&cfg.primary!==cfg.secondary?cfg:fresh();
  return c.mode==='focused'?[c.primary,c.secondary,...general]:[...schools,...general]
}

// 12 组带真实代价的战地抉择（每组均有清晰收益与约束，改写本局打法节奏）。
const DECISIONS=[
  {
    id:'overclock_rush',name:'超频警报',tag:'节奏',icon:'speed',color:'#ffae57',waves:[5,10,11],
    gain:'六系技能冷却缩短 20%，主炮攻速提高 15%',
    cost:'所有敌人移速提高 18%',
    short:'技能冷却−20% / 敌速+18%',
    mods:{cdRate:.80,fireRate:.87,enemySpeed:1.18}
  },
  {
    id:'shatter_pact',name:'破核狂热',tag:'破阵',icon:'burst',color:'#7ef7e4',waves:[5,10,11],
    gain:'破核与破阵易伤再 +30%（升至 +85%），破核冷却返还增至 3 秒',
    cost:'本局禁用波间自动修复与第 10 波夜战回血',
    short:'破阵+85% / 禁自动修复',
    mods:{breakAmp:.30,breakCd:1,noAutoHeal:true}
  },
  {
    id:'iron_aegis',name:'孤注潮盾',tag:'保命',icon:'shield',color:'#70dfff',waves:[5,10,11],
    gain:'立即获得 +1 次潮盾充能，潮盾免伤延长至 4.5 秒',
    cost:'本局后续强化补给由三选一变为二选一',
    short:'潮盾+1且4.5s / 二选一',
    mods:{instantWard:1,wardDur:1.0,cardSlots:-1}
  },
  {
    id:'glass_cannon',name:'决死炮火',tag:'爆发',icon:'sun',color:'#ff7a52',waves:[5,10,11],
    gain:'全队所有伤害提高 28%',
    cost:'防线承受伤害提高 35%（护盾仍正常抵挡）',
    short:'全伤+28% / 承伤+35%',
    mods:{allDmg:1.28,dmgTaken:1.35}
  },
  {
    id:'siren_surge',name:'高频雾笛',tag:'控场',icon:'horn',color:'#c7a4ff',waves:[5,10,11],
    gain:'自动雾笛冷却缩短 35%，击退力度提高 25%',
    cost:'本局潮盾免伤时间减半（降至 1.75 秒）',
    short:'雾笛−35%冷却 / 潮盾减半',
    mods:{hornCdRate:.65,hornPush:1.25,wardScale:.5}
  },
  {
    id:'focus_execution',name:'猎杀协议',tag:'手操',icon:'mark',color:'#ffd978',waves:[5,10,11],
    gain:'手动锁定目标额外增伤 38%，击杀锁定目标后主炮 2.5 秒攻速 +35%',
    cost:'未锁定目标承受的主炮与余震伤害降低 15%',
    short:'锁定+38%且连射 / 非锁定−15%',
    mods:{lockDmg:.38,lockFrenzy:2.5,unlockMainRate:.85}
  },
  {
    id:'heavy_bastion',name:'重闸铁壁',tag:'防线',icon:'plus',color:'#84f0b5',waves:[5,10,11],
    gain:'防线耐久上限立即 +45 并等量回复，每波开场额外 +22 护盾',
    cost:'主炮与脉冲塔伤害降低 14%',
    short:'耐久+45与波盾 / 主炮塔−14%',
    mods:{instantMaxHp:45,waveShield:22,mainPostRate:.86}
  },
  {
    id:'tactical_supply',name:'紧急空投',tag:'构筑',icon:'box',color:'#91dcff',waves:[5,10],
    gain:'立即获得 +2 次免费换牌，且主系与辅系技能伤害提高 18%',
    cost:'普通敌人生命提高 14%',
    short:'换牌+2与主辅+18% / 杂兵+14%血',
    mods:{instantRedeals:2,coreSchoolDmg:1.18,mobHp:1.14}
  },
  {
    id:'boss_hunter',name:'斩首密令',tag:'攻坚',icon:'crown',color:'#ffbd69',waves:[10,11],
    gain:'对首领与先锋造成的伤害提高 32%',
    cost:'普通小怪移速提高 12%，承受伤害降低 10%',
    short:'首领先锋+32% / 杂兵强化',
    mods:{bossVanguardDmg:1.32,mobDmgRate:.90,mobSpeed:1.12}
  },
  {
    id:'captain_vanguard',name:'前线统帅',tag:'手操',icon:'crown',color:'#ffe282',waves:[5,10,11],
    gain:'手动「时机技」额外增伤提至 +50%，冷却返还增至 6 秒',
    cost:'本局强制关闭自动队长技（仅可手动按 Q 或点头像释放）',
    short:'时机技+50%与−6s / 禁自动队长',
    needLeader:true,
    mods:{timingAmp:.25,timingCd:2,forceManualCaptain:true}
  },
  {
    id:'frost_burn_flux',name:'极温反应',tag:'异常',icon:'snow',color:'#85f6ff',waves:[5,10,11],
    gain:'对受冻、减速或灼烧中的敌人伤害提高 24%',
    cost:'对无异常状态的敌人伤害降低 15%',
    short:'异常增伤+24% / 常态−15%',
    mods:{statusDmg:1.24,cleanDmg:.85}
  },
  {
    id:'core_overdrive',name:'核心过载',tag:'破阵',icon:'bolt',color:'#98ffdc',waves:[5,10,11],
    gain:'主炮每次削核 2 格（自动命中也可速破），破核额外震伤周围 8% 生命（对首领 35%）',
    cost:'先锋战术核与首领潮核的蓄力时限缩至 2.8 秒',
    short:'主攻削2格与震爆 / 核心2.8s',
    mods:{mainCoreHit:2,breakShockPct:.08,coreTime:2.8}
  }
];
const byId=Object.fromEntries(DECISIONS.map(d=>[d.id,d]));

function baseMods(){
  return {
    cdRate:1,fireRate:1,enemySpeed:1,mobSpeed:1,mobHp:1,
    allDmg:1,dmgTaken:1,breakAmp:0,breakCd:0,noAutoHeal:false,
    wardDur:0,wardScale:1,cardSlots:3,hornCdRate:1,hornPush:1,
    lockDmg:0,lockFrenzy:0,unlockMainRate:1,waveShield:0,mainPostRate:1,
    coreSchoolDmg:1,bossVanguardDmg:1,mobDmgRate:1,
    timingAmp:0,timingCd:0,forceManualCaptain:false,
    statusDmg:1,cleanDmg:1,mainCoreHit:1,breakShockPct:0,coreTime:3.5
  }
}

function computeMods(picked){
  const m=baseMods();
  for(const id of picked){
    const item=byId[id];if(!item)continue;
    const x=item.mods;
    if(x.cdRate)m.cdRate*=x.cdRate;
    if(x.fireRate)m.fireRate*=x.fireRate;
    if(x.enemySpeed)m.enemySpeed*=x.enemySpeed;
    if(x.mobSpeed)m.mobSpeed*=x.mobSpeed;
    if(x.mobHp)m.mobHp*=x.mobHp;
    if(x.allDmg)m.allDmg*=x.allDmg;
    if(x.dmgTaken)m.dmgTaken*=x.dmgTaken;
    if(x.breakAmp)m.breakAmp+=x.breakAmp;
    if(x.breakCd)m.breakCd+=x.breakCd;
    if(x.noAutoHeal)m.noAutoHeal=true;
    if(x.wardDur)m.wardDur+=x.wardDur;
    if(x.wardScale)m.wardScale*=x.wardScale;
    if(x.cardSlots)m.cardSlots=Math.max(2,m.cardSlots+x.cardSlots);
    if(x.hornCdRate)m.hornCdRate*=x.hornCdRate;
    if(x.hornPush)m.hornPush*=x.hornPush;
    if(x.lockDmg)m.lockDmg+=x.lockDmg;
    if(x.lockFrenzy)m.lockFrenzy=Math.max(m.lockFrenzy,x.lockFrenzy);
    if(x.unlockMainRate)m.unlockMainRate*=x.unlockMainRate;
    if(x.waveShield)m.waveShield+=x.waveShield;
    if(x.mainPostRate)m.mainPostRate*=x.mainPostRate;
    if(x.coreSchoolDmg)m.coreSchoolDmg*=x.coreSchoolDmg;
    if(x.bossVanguardDmg)m.bossVanguardDmg*=x.bossVanguardDmg;
    if(x.mobDmgRate)m.mobDmgRate*=x.mobDmgRate;
    if(x.timingAmp)m.timingAmp+=x.timingAmp;
    if(x.timingCd)m.timingCd+=x.timingCd;
    if(x.forceManualCaptain)m.forceManualCaptain=true;
    if(x.statusDmg)m.statusDmg*=x.statusDmg;
    if(x.cleanDmg)m.cleanDmg*=x.cleanDmg;
    if(x.mainCoreHit)m.mainCoreHit=Math.max(m.mainCoreHit,x.mainCoreHit);
    if(x.breakShockPct)m.breakShockPct+=x.breakShockPct;
    if(x.coreTime)m.coreTime=Math.min(m.coreTime,x.coreTime);
  }
  return m
}

function create(profile,mode={}){
  const raw=mode.tactics||profile?.tactics;
  let cfg;
  try{cfg=parse(raw)}catch{cfg=fresh()}
  return {cfg,picked:[],doneWaves:[],offer:[],mods:baseMods(),frenzyUntil:0}
}

function shouldDecide(g){
  if(!g||g.isRehearsal||!g.tactics||g.lap>0)return false;
  return WAVES.includes(g.wave)&&!g.tactics.doneWaves.includes(g.wave)
}

function eligible(g,item){
  if(g.tactics.picked.includes(item.id))return false;
  if(item.waves&&!item.waves.includes(g.wave))return false;
  if(item.needLeader&&g.leader<0)return false;
  if(item.id==='siren_surge'&&g.tactics.picked.includes('iron_aegis'))return false;
  if(item.id==='iron_aegis'&&g.tactics.picked.includes('siren_surge'))return false;
  return true
}

function draw(g,rng=Math.random){
  const pool=DECISIONS.filter(d=>eligible(g,d));
  const list=pool.slice();
  for(let i=list.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1));
    [list[i],list[j]]=[list[j],list[i]]
  }
  const first=list[0];
  const second=list.find(d=>d!==first&&d.tag!==first?.tag)||list[1];
  const offer=[first,second].filter(Boolean);
  if(!g.tactics.doneWaves.includes(g.wave))g.tactics.doneWaves.push(g.wave);
  g.tactics.offer=offer;
  return offer
}

function apply(g,id){
  const t=g?.tactics;
  if(!t||!t.offer.some(o=>o.id===id))return null;
  const item=byId[id];
  if(!item)return null;
  t.picked.push(id);
  t.offer=[];
  t.mods=computeMods(t.picked);
  const x=item.mods;
  if(x.instantWard){g.wardCharges+=x.instantWard;g.wardUsed=false}
  if(x.instantMaxHp){g.max+=x.instantMaxHp;g.hp=Math.min(g.max,g.hp+x.instantMaxHp)}
  if(x.instantRedeals)g.redeals+=x.instantRedeals;
  if(x.forceManualCaptain)g.autoCaptain=false;
  return item
}

function wardDuration(g){
  const m=g?.tactics?.mods;
  if(!m)return 3.5;
  return +Math.max(1.2,(3.5+m.wardDur)*m.wardScale).toFixed(2)
}

return {schools,general,WAVES,meta,synergy,fresh,parse,isDirected,deck,DECISIONS,byId,baseMods,computeMods,create,shouldDecide,draw,apply,wardDuration}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Tactics;
