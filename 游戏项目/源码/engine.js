/* 雾港尸潮 — 固定步长战斗模拟。关卡配置、伤害和效果与显示分离。 */
const Harbor = (() => {
  'use strict';
  const V=typeof module!=='undefined'&&module.exports?require('./campaign.js'):Voyage;
  const Wing=typeof module!=='undefined'&&module.exports?require('./airWing.js'):AirWing;
  const W = 480, H = 854, GATE = 665, HORN = 18;
  // 以脚底为判定点。HUD 下沿到防线为整条道路，开头一成只进场，绘制与判伤分离。
  const ENTRY=90, LINE=ENTRY+(GATE-ENTRY)*.1;
  const inRange=z=>!!z&&z.hp>0&&z.y>=LINE&&z.y<=GATE;
  const F=(typeof module!=='undefined'&&module.exports?require('./fronts.js'):createFronts)(inRange,ENTRY);
  const ENEMY = {
    w: {name:'潮行者', hp:27, speed:46, hit:4, interval:1.15, size:1, tip:'成群结队涌上岸。连锁电弧和范围攻击能迅速清理密集尸群。'},
    r: {name:'疾行者', hp:22, speed:89, hit:5, interval:.95, size:.89, tip:'红衣，速度极快。点选它优先拦截，或用雾笛把它推开。'},
    t: {name:'铁衣搬运工', hp:122, speed:34, hit:12, interval:1.35, size:1.35, tip:'重甲减免 58% 火伤，眩晕和冻结时间减半。火焰穿透或雷/冰/漩涡可破局。'},
    v:{name:'胀爆者',hp:48,speed:54,hit:26,interval:.98,size:1.07,tip:'耐寒外皮减免 62% 冰伤，灼烧时失去耐寒。贴墙后引爆，必须提前清理或用火雨破冰抗。'},
    s:{name:'分裂者',hp:48,speed:47,hit:6,interval:1.1,size:1.09,tip:'倒下时分裂出两只幼体。在远处击退，给自己留出反应时间。'},
    c:{name:'潜行者',hp:39,speed:66,hit:8,interval:.92,size:.96,tip:'隐身时无法被自动锁定。点击轮廓集火，或等雾笛自动使其显形。'},
    m:{name:'愈合者',hp:62,speed:39,hit:6,interval:1.15,size:1.06,tip:'每隔 2.3 秒高额恢复周围同类生命，灼烧可使其治疗降低 85%。'},
    u:{name:'唤群者',hp:68,speed:36,hit:9,interval:1.22,size:1.13,tip:'呼唤幼体从路口增援，接近防线会抛出酸液。机群或集火可优先点杀。'},
    k:{name:'晶甲卫',hp:195,speed:44,hit:22,interval:1.22,size:1.56,tip:'晶甲吸收 68% 雷伤与余震、50% 主攻伤害（受冻时雷抗减半）。冰潮冻结、2 级以上雾笛、阿烁或蜂巢电网可破甲。'},
    n:{name:'幼体',hp:13,speed:67,hit:3,interval:.92,size:.68,tip:'由分裂或呼唤产生。个头小、移动快，容易被大体型感染者遮住。'},
    b: {name:'沉船长', hp:1160, speed:22, hit:18, interval:1.75, size:2.25, tip:'最后一波现身，抗击退。生命降到一半时会加速，召来最后一批疾行者。'}
  };
  const WAVES=V.route[0].waves;
  const SKILLS = {
    arc:{name:'连锁电弧',icon:'bolt',color:'#6dc9ff',desc:[
      '每 3 次主攻击放电，追击 3 个目标，各造成 16 伤害。','电弧追击 5 个目标，伤害 16 → 22。','每 2 次主攻击放电，追击 6 个目标，伤害 26。','紫电追击 7 个目标，伤害 26 → 37。']},
    frost:{name:'极寒潮汐',icon:'snow',color:'#73f3e5',desc:[
      '每 3.5 秒掀起冰潮，造成 24 伤害并减速 2.3 秒。','每 3.3 秒掀起冰潮，伤害 24 → 34，受冻敌人受到 1.32 倍后续打击。','每 2.9 秒掀起冰潮，造成 46 伤害，冻结 0.65 秒。','每 2.5 秒释放冰晶，造成 60 伤害，冻结 0.85 秒。']},
    drone:{name:'巡航无人机',icon:'drone',color:'#ffe183',desc:[
      '无人机每 0.52 秒射出一道光束，造成 20 伤害。','第二架无人机加入，间隔降至 0.48 秒，单次伤害 20 → 27。','两翼攻击间隔降至 0.36 秒，伤害 35，优先拦截疾行者。','两翼发射金色光束，伤害 35 → 45，间隔降至 0.31 秒。']},
    meteor:{name:'星火陨落',icon:'sun',color:'#ff9962',desc:[
      '每 3.2 秒召唤陨石，落点周围受到 96 伤害并灼烧禁疗。','伤害 96 → 136，冲击半径扩大至 79。','每 2.7 秒落下一颗陨石，造成 172 伤害。','陨石伤害 172 → 216，冲击半径扩大至 85。']},
    rift:{name:'引力漩涡',icon:'rift',color:'#d6a1ff',desc:[
      '每 3.5 秒聚拢前排尸群，造成 62 伤害并减速。','伤害 62 → 88，吸引半径扩大至 85。','每 2.9 秒召唤漩涡，造成 120 伤害并牵引 2 秒。','群星漩涡造成 168 伤害，吸引半径扩大至 91。']},
    boost:{name:'能量增幅',icon:'up',color:'#ff9361',desc:['基础伤害 16','基础伤害 21','基础伤害 27','基础伤害 34']},
    rapid:{name:'超频',icon:'speed',color:'#ffb05b',desc:[
      '主攻击间隔缩短至 0.29 秒。','主攻击间隔 0.29 → 0.25 秒。','主攻击间隔 0.25 → 0.21 秒。','主攻击间隔 0.21 → 0.18 秒。']},
    splash:{name:'余震',icon:'burst',color:'#ff856b',desc:[
      '主攻击在命中点扩散，附近僵尸受到 30% 伤害。','扩散半径增加，伤害提高至 42%。','扩散范围再次增大，伤害提高至 54%。','掀起熔金冲击，周围僵尸受到 66% 伤害。']},
    siren:{name:'深海共振',icon:'horn',color:'#b7a0ff',desc:['冷却 13.5 秒','冷却 11 秒','冷却 9.5 秒','冷却 8.5 秒']},
    fix:{name:'应急加固',icon:'plus',color:'#8dedaa',desc:[
      '耐久上限增加 20，立即恢复 45 点。','耐久上限再增加 20，立即恢复 60 点。','耐久上限再增加 25，立即恢复 75 点。','耐久上限再增加 35，立即恢复 90 点。']}
  };
  const T=V.T,K=V.K,C=V.C,J=V.lootKit.J,M=V.lootKit.M;
  const D=typeof module!=='undefined'&&module.exports?require('./surge.js'):FinalTide;
  const N=typeof module!=='undefined'&&module.exports?require('./aurora.js'):Aurora;
  const advanced={
    arc:['电弧跃迁 8 次，每次造成 44 伤害，增强流派。','电弧跃迁 9 次，每次造成 54 伤害，流派达到顶阶。'],
    frost:['每 2.3 秒掀起冰潮，造成 72 伤害，冻结 0.95 秒。','每 2.1 秒掀起冰潮，造成 84 伤害，冻结 1.05 秒。'],
    meteor:['陨石造成 252 伤害，冲击半径扩大至 88。','陨石造成 294 伤害，每 2.3 秒一次，流派达到顶阶。'],
    rift:['漩涡造成 198 伤害，半径扩大至 94。','漩涡造成 232 伤害，每 2.5 秒一次。'],
    drone:['两翼每 0.28 秒发射光束，造成 56 伤害。','光束造成 68 伤害，攻击间隔 0.26 秒。'],
    boost:['基础伤害 41','基础伤害 48'],rapid:['主攻击间隔缩短至 0.16 秒。','主攻击间隔缩短至 0.145 秒。'],
    splash:['扩散半径扩大至 85，周围受到 76% 伤害。','扩散半径扩大至 90，周围受到 85% 伤害。'],
    siren:['冷却 7.5 秒','冷却 6.5 秒'],
    fix:['耐久上限增加 40，立即恢复 105 点。','耐久上限增加 50，立即恢复 130 点。']
  };
  for(const [k,s] of Object.entries(SKILLS))s.desc.push(...advanced[k]);
  const R=(typeof module!=='undefined'&&module.exports?require('./starfall.js'):createStarfall)(V,D);
  const FORCE=[12,16,21,27,34,41,48], RELOAD=[HORN,13.5,11,9.5,8.5,7.5,6.5],SONIC=[14,24,36,52,70,86,100];
  const POWER={arc:[0,16,22,26,37,44,54],meteor:[0,96,136,172,216,252,294],rift:[0,62,88,120,168,198,232],frost:[0,24,34,46,60,72,84],drone:[0,20,27,35,45,56,68],siren:SONIC};
  const LIFE=[0,1.22,1.35,1.62,1.80,2.02,2.28,2.60,2.95,3.30,3.75,4.35,5.20,6.25,7.50,8.95];
  function baseHealth(kind,wave,area){
    const scale=kind==='b'?(wave===V.LAST?5.85:2.55):kind==='w'?LIFE[wave]:.40+.75*LIFE[wave];
    const m=V.route[area],bonus=m.chapter===2&&'tk'.includes(kind)?1.32:m.chapter===7&&kind==='n'?1.55:1;
    return Math.round(ENEMY[kind].hp*m.power*scale*bonus)
  }
  // 第 1 章红潮按 1~5 关平滑爬坡，保证零装备新档可正常通关前几关；第 6 关起及全部怒涛/极夜/高难模式维持满额基线。
  const HP_RAMP=[1.45,1.70,1.98,2.28,2.60],SPD_RAMP=[1.18,1.30,1.42,1.54,1.66],BOSS_SPD_RAMP=[1.12,1.24,1.36,1.48,1.58];
  const hpFactor=(area=5,tier=0,hard=false)=>!hard&&tier===0&&area>=0&&area<HP_RAMP.length?HP_RAMP[area]:2.93;
  const speedFactor=(area=5,tier=0,hard=false,boss=false)=>!hard&&tier===0&&area>=0&&area<SPD_RAMP.length?(boss?BOSS_SPD_RAMP[area]:SPD_RAMP[area]):(boss?1.68:1.80);
  // 先还原该关、该难度、该角色上一版的整数生命，再统一加成一次，避免精英、护卫重复计算。
  const vitality=(base,multiplier=1,factor=2.93)=>Math.round(Math.round(base*multiplier)*factor);
  function waveHealth(kind,wave,area,reference,scale,factor=1,hunt=1){
    const base=baseHealth(kind,wave,area);
    return Math.round((area===reference?base:Math.max(base,baseHealth(kind,wave,reference)))*scale*factor*hunt)
  }
  function health(kind,wave,area,reference=area,scale=1,tier=0,hard=false){
    return vitality(waveHealth(kind,wave,area,reference,scale),1,hpFactor(area,tier,hard))
  }
  const SUPPLY = [5,14,25,39,56,76,99,124,150];
  const initials = ['arc','frost','drone'];
  function makeRandom(seed) {
    let x = seed >>> 0 || 1;
    return () => {x ^= x<<13; x ^= x>>>17; x ^= x<<5; return (x>>>0)/4294967296};
  }
  function shuffle(array,rand) {
    const a=array.slice();
    for(let n=a.length-1; n>0; n--){const j=Math.floor(rand()*(n+1)); [a[n],a[j]]=[a[j],a[n]]}
    return a;
  }
  const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  // 同一时间窗内补充普通潮行者。满编队列保留八条通道，首领与变异者不参与扩编。
  function thicken(groups,gap){
    const count=groups.join('').replaceAll('b','').length;
    const extra=Math.max(2,Math.round(count*.25));
    const tight=gap*.85;
    if(groups.length*8-groups.join('').length<extra){
      const slots=groups.length-1;
      groups.splice(Math.floor(groups.length/2),0,'w'.repeat(Math.min(8,extra)));
      return tight*slots/(slots+1)
    }
    for(let n=0;n<extra;n++){
      let j=0;
      for(let i=1;i<groups.length;i++)if(groups[i].length<groups[j].length)j=i;
      if(groups[j].length<8)groups[j]+='w'
    }
    return tight
  }
  function lootRolls(seed){
    return {gearRandom:makeRandom(seed^0xc7d8313b),dropRandom:makeRandom(seed^0xe9f3bc31)}
  }
  class Game {
    constructor(seed=Date.now(),effects=true,area=0,profile=V.fresh(),mode={}){
      this.area=area;this.mission=V.route[area];this.chapter=this.mission.chapter;
      this.scales=V.X.scaling(profile,V.fusions);
      this.tier=mode.tier??0;this.hunt=!!mode.hunt;
      if(!V.allowed(profile,area,this.hunt,this.tier))throw Error('尚未开放此战役');
      this.floor=mode.floor??0;
      if(this.floor!==0&&(!V.B.allowed(profile,area,this.floor)||this.tier!==2||this.hunt||mode.event||mode.trial))throw Error('深渊尚未开放');
      this.weather=this.floor?V.B.skies(this.chapter,this.floor):null;
      this.keepsake=V.B.item(profile);
      this.event=mode.event||'';
      this.trial=!!mode.trial;
      if(this.trial&&(this.event||this.hunt||this.tier||!profile.stars[area]))throw Error('回潮试炼需先守住该关');
      this.trialArea=this.trial?Math.max(area,V.progress(profile)-1):area;
      this.hardMode=!!(this.hunt||this.trial||this.floor||this.event);
      this.hpMult=hpFactor(this.area,this.tier,this.hardMode);
      this.spdMult=speedFactor(this.area,this.tier,this.hardMode,false);
      this.bossSpdMult=speedFactor(this.area,this.tier,this.hardMode,true);
      this.paths=T.parse(profile.paths);this.resound=0;this.chimes=0;this.nextStatic=0;
      if(this.event&&(!V.W.permitted(profile,area,this.event)||this.hunt||this.tier))throw Error('战区未开放');
      this.watch=V.W.formation(profile,V.lootKit);
      this.pact=V.P.build(profile);
      this.enhanced=this.watch.seats[0].rank>=2;
      this.lap=0;this.kingPhase=1;
      const hunt=V.hunts[area];
      this.waves=this.mission.waves.map((wave,i)=>{
        const groups=wave.groups.slice(),n=i+1;
        let title=wave.title;
        if(this.event&&n===5){groups[0]=groups[0][0]+'b'+groups[0].slice(2);title=hunt.echo}
        if((this.floor||this.event==='king')&&n===15)title=V.W.realms[this.chapter].name;
        if((this.hunt||this.floor)&&n===5){groups[0]=groups[0][0]+'b'+groups[0].slice(2);title=hunt.echo}
        if(this.hunt&&n===15)title=hunt.name;
        if(n>V.DAY&&this.tier>=1&&n%2)groups[1]='k'+groups[1].slice(1);
        if(n>V.DAY&&this.tier===2)groups.splice(2,0,'wkrwrw');
        return {title,groups,gap:thicken(groups,wave.gap)}
      });
      this.quality=profile.quality[profile.mod];
      this.outfit=V.lootKit.buffs(profile.vault,V.fusions);
      this.morph=M.create(profile.vault,LINE,GATE);
      this.sigil=J.seal(profile);if(this.sigil)this.sigil.count=0;
      this.pierce={pyro:{count:0,next:0},volt:{count:0,next:0}};
      this.frostTime=1+this.outfit.stats.chill/100;
      this.awake=V.A.read(profile,this.outfit.counts);
      this.chorus=V.A.families.find(k=>this.awake[k].set);
      Object.assign(this,lootRolls(seed));this.boxes=[];
      this.leader=profile.team[0]??-1;
      this.heroCD=0;this.orders=0;this.timingCasts=0;this.orderAmp=1;this._autoCast=false;this.marked=0;this.markBonus=0;this.orderTicks=0;this.orderLeft=0;
      this.links=new Set();this.linkCD={};
      this.dealt={};this.night=false;this.tower=profile.tower;this.fields=[];this.timers={rift:.1,meteor:.1};this.afterHorn=0;
      this.team=new Set(profile.team);this.up={...profile.up};this.perks=V.tuning.bonuses(profile);this.mod=profile.mod;
      this.evos=new Set();this.shield=this.perks.shield;this.failsafe=this.mod===4;
      this.pulseCD=2.5;this.echo=0;this.arcs=0;this.bossCD=8;this.settled=false;
      this.rand=makeRandom(seed);
      this.drawCards=makeRandom(seed^0xb5297a4d);
      this.drawDecide=makeRandom(seed^0x6f2d8b41);
      this.tactics=K.create(profile,mode);this.pendingSupply=false;
      this.contract=C.create(profile,{...mode,area:this.area,tier:this.tier,hunt:this.hunt,trial:this.trial,floor:this.floor,event:this.event});
      const armorExtra=this.contract.mods.armorExtra||0;
      this._defense=armorExtra?Object.freeze({...T.defense,
        crystal:Math.min(82,T.defense.crystal+armorExtra),
        frozen:Math.min(60,T.defense.frozen+Math.round(armorExtra*.5)),
        mainCrystal:Math.min(72,T.defense.mainCrystal+armorExtra),
        salt:Math.min(78,T.defense.salt+armorExtra)
      }):T.defense;
      this.status='playing'; this.effects=effects; this.wing=Wing; this.clock=0; this.startTime=0;
      this.events=[]; this.foes=[]; this.locked=0; this.uid=0; this.wave=0;
      this.hp=this.max=Math.max(40,Math.round(V.maxHp(profile)*this.contract.mods.maxHpRate)); this.kills=0; this.combo=0; this.bestCombo=0;
      this.lastKill=-10; this.shots=0; this.horns=0; this.cd=0;this.autoHorn=!mode.preview;this.hornWait=0;this.ward=0;this.wardCharges=this.contract.mods.zeroInitWard?0:1;this.wardRefills=0;this.wardUsed=this.wardCharges<=0;this.breakProgress=0;this.breakTotal=0; this.left=0;
      this.level=0; this.redeals=Math.max(0,(this.team.has(0)?2:1)+this.contract.mods.redealDelta); this.choices=[]; this.boss=null;
      this.wonWaves=0; this.between=0; this.frostCD=.4; this.droneCD=[.16,.38,.56,.18];
      this.skills=Object.fromEntries(Object.keys(SKILLS).map(k=>[k,0]));
      if(this.mod===5)this.skills.arc=this.quality>=3?2:1;
      if(this.outfit.open)this.skills[this.outfit.open]=Math.max(1,this.skills[this.outfit.open]);
      this.isRehearsal=!!mode.preview;this.autoCaptain=!this.isRehearsal&&profile.autoCaptain!==false;
      this.lockedPaths=!this.isRehearsal;
      D.create(this);R.init(this,profile);N.init(this);F.init(this);this.startWave();
    }
    get skillCdRate(){return (this.tactics?.mods?.cdRate||1)*(this.contract?.mods?.cdRate||1)}
    cooldown(n){
      const tm=this.tactics?.mods,base=RELOAD[n]-V.B.power(this,1)-this.pact.stats.horn-V.echoCut(this.up.echo)-(this.outfit.special==='siren'?1:0)-.4*this.awake.siren.p;
      const raw=Math.max(3.6,base);
      return +Math.max(2.6,raw*this.skillCdRate*(tm?tm.hornCdRate:1)).toFixed(1)
    }
    healWall(amount,auto=true){
      if(!(amount>0)||this.hp<=0||this.hp>=this.max)return 0;
      if(auto&&this.tactics?.mods?.noAutoHeal)return 0;
      const rate=auto?(this.contract?.mods?.healRate??1):1;
      const gain=Math.floor(amount*rate);
      if(gain<=0)return 0;
      const before=this.hp;
      this.hp=Math.min(this.max,this.hp+gain);
      return this.hp-before
    }
    get wardTotal(){return K.wardDuration(this)}
    get captainPeriod(){return this.leader<0?0:+((V.commands[this.leader].cd-this.pact.stats.flare)*(this.contract?.mods?.captainCdRate||1)).toFixed(1)}
    get reload(){return this.cooldown(this.skills.siren)}
    radius(k,r){return r*(1+.06*this.awake[k].p+(this.outfit.special===k?.08:0))}
    get arcExtra(){return V.B.power(this,8)+(this.sigil?.id===8?this.sigil.power:0)+this.awake.arc.p+Number(this.outfit.special==='arc')}
    get droneRate(){return (this.outfit.special==='drone'?.90:1)*(1-.06*this.awake.drone.p)}
    get turn(){return this.lap*V.LAST+this.wave}
    get passed(){return this.lap*V.LAST+this.wonWaves}
    get style(){return V.route[this.area].style}
    get threat(){return !!(this.area||this.night||this.hunt)}
    cap(k){return this.night?SKILLS[k].desc.length:3}
    get bossName(){
      if((this.floor||this.event==='king')&&this.wave===15)return V.W.realms[this.chapter].name;
      if((this.event||this.hunt||this.floor)&&this.wave===5)return V.hunts[this.area].echo;
      return this.night?(this.hunt?V.hunts[this.area].name:this.mission.final):this.mission.boss
    }
    get scale(){
      if(this.event==='depth')return Math.pow(1.8,this.lap);
      if(this.event==='king')return this.night?1.15:1;
      if(this.floor)return T.firstScale(2,false,this.night)*V.B.scale[this.floor];
      return this.trial?T.trialScale(this.night):T.firstScale(this.tier,this.hunt,this.night)
    }
    command(manual=!this._autoCast){
      const id=this.leader;
      if(this.status!=='playing'||id<0||this.heroCD>0||!this.engaged)return false;
      const tm=this.tactics.mods,timed=!!manual&&F.inWindow(this);
      const cdRefund=4+(tm.timingCd||0);
      this.heroCD=timed?Math.max(4,this.captainPeriod-cdRefund):this.captainPeriod;
      this.orderAmp=timed?1.25+(tm.timingAmp||0):1;
      if(timed)this.timingCasts++;
      this.orders++;this.lastCallTime=this.clock;this.emit('command',{id,timed,manual:!!manual,ampPct:Math.round((this.orderAmp-1)*100),cdRefund});
      if(id===0){
        this.cd=0;
        for(const z of this.active()){
          z.kick=(z.kind==='b'?66:610)*(timed?1.2:1);this.control(z,'hero',(this.enhanced?3:2)+(timed?.8:0))
        }
      }else if(id===1){
        const hp=this.hp,shield=this.shield,strength=Math.round((this.enhanced?55:36)*this.orderAmp);this.hp=Math.min(this.max,this.hp+strength);this.pulseCD=0;
        this.shield=Math.max(this.shield,Math.min(160,this.shield+strength));D.support(this,'hero',hp,shield)
      }else if(id===3){
        this.marked=(this.enhanced?10:7)+(timed?2.5:0);
        for(const z of this.active()){
          if(z.shell)this.emit('crack',{z});
          z.hidden=false;z.reveal=this.marked;z.shell=false
        }
      }else{
        this.orderTicks=id===4?(this.enhanced?5:3):(this.enhanced?9:6);this.orderLeft=0;this.orderStep(0)
      }
      R.order(this);this.check();return true
    }
    orderStep(dt){
      this.heroCD=Math.max(0,this.heroCD-dt);
      this.marked=Math.max(0,this.marked-dt);
      if(!this.orderTicks||(this.orderLeft-=dt)>0)return;
      const id=this.leader,amp=this.orderAmp||1;
      if(id===2){
        const hp=this.hp,shield=this.shield,amt=Math.round(9*amp),heal=Math.min(amt,this.max-this.hp);
        this.hp+=heal;this.shield=Math.max(this.shield,Math.min(160,this.shield+amt-heal));
        D.support(this,'hero',hp,shield);this.emit('mend')
      }else{
        const best=this.strongest();
        if(!best)return;
        if(id===4){
          this.emit('storm',{z:best,r:105,hero:true});
          for(const z of this.active())if(dist(z,best)<=118)this.damage(z,(32+this.level*3.5)*amp,'hero')
        }else{
          if(best.kind==='b'&&this.bossCD<=4){this.bossCD=+(9*this.contract.mods.bossCdRate).toFixed(2);this.emit('interrupt')}
          this.emit('flare',{z:best});this.damage(best,(56+5*this.level)*(best.kind==='b'?2:1)*amp,'hero')
        }
      }
      this.orderTicks--;this.orderLeft=id===2?1:id===4?.68:.44
    }
    connects(key){
      return Object.keys(V.fusions).filter(id=>!this.links.has(id)&&
        V.fusions[id].pair.every(k=>this.skills[k]+Number(k===key)>=2))
    }
    linkStep(dt){
      for(const id of this.links){
        if((this.linkCD[id]-=dt)>0)continue;
        const z=id==='orbit'?this.strongest():this.target(true);
        if(!z)continue;
        const cfg=V.fusions[id];this.linkCD[id]=cfg.cd*(1-this.pact.stats.tune/100);
        this.emit('link',{id,z});
        const nearby=this.foes.filter(a=>inRange(a)&&dist(a,z)<=108);
        if(id==='hail'){
          for(const a of nearby){
            this.control(a,id,1.2,2.1);this.damage(a,96,id)
          }
        }else if(id==='orbit'){
          for(const a of this.foes)if(inRange(a)&&dist(a,z)<=104)a.scorch=Math.max(a.scorch||0,2.0);
          this.blast(z,104,165,id);if(z.kind==='b')this.damage(z,280,id)
        }else if(id==='abyss'){
          this.cd=Math.max(0,this.cd-2.5);this.zone('rift',z,105,1.8,24,id);this.blast(z,105,112,id)
        }else if(id==='thaw'){
          for(const a of this.foes)if(inRange(a)&&dist(a,z)<=124)this.damage(a,a.cold>0?148:74,id)
        }else if(id==='net'){
          const targets=this.foes.filter(a=>inRange(a)&&dist(a,z)<=210).sort((a,b)=>b.y-a.y).slice(0,9);
          for(const [i,a] of targets.entries()){
            const hadShell=!!a.shell;
            this.control(a,id,.65);
            if(hadShell){a.shell=false;this.emit('crack',{z:a});this.onBreak(a,'crystal')}
            this.emit('arc',{from:i>1?targets[i-2]:{x:i?370:110,y:623,size:0},z:a,hop:i>>1,net:true});this.damage(a,118+(hadShell||a.kind==='b'?65:0),id)
          }
        }else if(id==='solar'){
          this.zone('rift',z,108,1.9,14,id);this.zone('fire',z,102,2.8,38,id);this.blast(z,108,80,id)
        }else if(id==='plasma'){
          this.zone('fire',z,96,2.0,28,id);
          for(const a of this.foes)if(inRange(a)&&dist(a,z)<=128){
            const hitDmg=a.scorch>0?205:140;
            a.scorch=Math.max(a.scorch||0,2.4);this.control(a,id,.7);this.damage(a,hitDmg,id)
          }
        }else if(id==='squall'){
          this.cd=Math.max(0,this.cd-1.2);
          for(const a of this.foes)if(inRange(a)&&dist(a,z)<=126){
            if(a.shell){a.shell=false;this.emit('crack',{z:a});this.onBreak(a,'crystal')}
            a.kick=Math.max(a.kick,a.kind==='b'?30:255);this.control(a,id,.55);this.damage(a,118,id)
          }
        }else if(id==='rime'){
          this.zone('rift',z,112,1.8,18,id);
          for(const a of this.foes)if(inRange(a)&&dist(a,z)<=112){
            const hitDmg=a.cold>0?136:92;
            this.control(a,id,.9,2.1);this.damage(a,hitDmg,id)
          }
        }else if(id==='glaze'){
          const hp=this.hp,shield=this.shield;
          this.shield=Math.max(this.shield,Math.min(160,this.shield+16));
          D.support(this,id,hp,shield);
          for(const a of this.foes)if(inRange(a)&&dist(a,z)<=122){
            a.kick=Math.max(a.kick,a.kind==='b'?26:230);this.control(a,id,0,2.4);this.damage(a,86,id)
          }
        }else if(id==='graviton'){
          this.zone('rift',z,102,1.5,16,id);
          let top=null;
          for(const a of this.foes)if(inRange(a)&&dist(a,z)<=102){
            if(!top||a.hp>top.hp)top=a;
            this.damage(a,92,id)
          }
          if(top&&top.hp>0){
            this.emit('flare',{z:top});
            this.damage(top,top.kind==='b'?220:150,id)
          }
        }
      }
    }
    emit(type,data={}){if(this.effects)this.events.push({type,...data})}
    startWave(){
      M.clear(this);this.surge.fields.length=0;this.nova.running.length=0;this.nova.echoes.length=0;
      this.rain=null;this.delayed=[];this.mists=[];this.flights=[];this.spit=[];
      this.star.pulses.length=0;this.star.art.length=0;this.wave++;this.hornWait=0;this.boss=null;this.bossCD=+(8*this.contract.mods.bossCdRate).toFixed(2);this.fields=[];this.awake.echo=0;this.echo=0;this.afterHorn=0;
      this.night=this.lap>0||this.wave>V.DAY;
      const tm=this.tactics.mods,cm=this.contract.mods;
      if(this.lap&&this.wave===1){
        if(!cm.noNightHeal)this.healWall(Math.ceil(this.max*.2),true);
        this.heroCD=0;this.cd=0;this.redeals=Math.max(0,1+cm.redealDelta);
      }
      if(!this.lap&&this.wave===V.DAY+1){
        this.cd=0;this.redeals++;this.heroCD=0;
        if(!cm.noNightHeal)this.healWall(Math.ceil(this.max*.2),true)
      }
      if(this.team.has(2))this.shield=Math.max(this.shield,14);
      V.B.wave(this);V.P.wave(this);J.trigger(this,'wave');
      if(tm.waveShield>0)this.shield=Math.max(this.shield,Math.min(160,this.shield+tm.waveShield));
      this.elapsed=0; this.index=0; this.nextGroup=0; this.waveKills=0;
      const wave=this.waves[this.wave-1]; this.waveCount=wave.groups.join('').length+(wave.groups[0].includes('b')?this.mission.adds.length:0);
      this.emit('wave',{wave:this.wave,title:wave.title});
      this.spawnGroup(wave.groups[0],true);
      if(this.hunt&&this.tier&&this.boss)this.escort();
      F.wave(this);D.change(this);
      this.index=1; this.nextGroup=wave.gap;
      const needSupply=this.night&&(!this.lap||this.wave%5===0)&&Object.keys(this.skills).some(k=>this.skills[k]<this.cap(k));
      if(K.shouldDecide(this)){
        const offer=K.draw(this,this.drawDecide);
        if(offer.length){
          this.pendingSupply=needSupply;this.status='deciding';this.emit('decision',{wave:this.wave,offer});return
        }
      }
      if(needSupply){this.deal(); this.status='choosing';this.emit('supply')}
    }
    decide(id){
      if(this.status!=='deciding')return false;
      const item=K.apply(this,id);
      if(!item)return false;
      if(item.mods.waveShield)this.shield=Math.max(this.shield,Math.min(160,this.shield+item.mods.waveShield));
      this.emit('decided',{item,wave:this.wave});
      if(this.pendingSupply){
        this.pendingSupply=false;
        if(Object.keys(this.skills).some(k=>this.skills[k]<this.cap(k))){
          this.deal();this.status='choosing';this.emit('supply');return true
        }
      }
      this.status='playing';return true
    }
    get engaged(){return this.foes.some(inRange)}
    get defense(){return this._defense||T.defense}
    contractHpMult(z){
      const cm=this.contract?.mods;if(!cm)return 1;
      let m=cm.enemyHp;
      if(z.kind==='b')m*=cm.bossHp;
      else if(z.banner!==undefined)m*=cm.bossHp*cm.eliteHp;
      else if(z.elite)m*=cm.eliteHp;
      return m
    }
    setEnemyHealth(z,multiplier=1){
      z.hp=z.max=vitality(z.baseHp,multiplier*this.contractHpMult(z),this.hpMult)
    }
    active(){return this.foes.filter(inRange)}
    get guarded(){return inRange(this.boss)&&this.foes.some(a=>a.guard&&inRange(a))}
    escort(){
      const count=this.tier===2?2:1;
      this.spawnGroup(count===1?'t':'tt');
      this.foes.slice(-count).forEach((a,i)=>{
        a.guard=true;a.base=a.x=i?356:124;a.y=Math.min(ENTRY-3,a.y+15);
        this.setEnemyHealth(a,this.tier===2?2.4:1.6)
      });
      this.emit('guard')
    }
    spawnGroup(types,first=false) {
      const elite=first&&!this.event?types.search(/[wr]/)>=0?types.search(/[wr]/):types.indexOf('t'):-1;
      const lanes=shuffle([78,124,170,216,264,310,356,402],this.rand);
      if(types.includes('b')) {let i=lanes.indexOf(216);[lanes[1],lanes[i]]=[lanes[i],lanes[1]]}
      for(let i=0;i<types.length;i++){
        const kind=types[i], a=ENEMY[kind], boss=kind==='b';
        let x=boss?240:lanes[i]+this.rand()*14-7;
        if(!boss && types.includes('b') && Math.abs(x-240)<52)x+=x>240? 28:-28;
        const y=ENTRY-4-(boss?0:(i%3)*26+this.rand()*28);
        const king=boss&&(this.floor||this.event==='king')&&this.wave===15;
        const factor=king?this.floor?1.12:1.75:boss&&(this.event||this.floor)&&this.wave===5?.28:1;
        const baseHp=waveHealth(kind,this.wave,this.area,this.trialArea,this.scale,factor,boss&&this.hunt?(this.wave===5?.27:this.wave===10?1.12:1.34):1);
        const mobHpMult=!boss&&i!==elite?this.tactics.mods.mobHp:1;
        const cHp=this.contract.mods.enemyHp*(boss?this.contract.mods.bossHp:1);
        const max=vitality(baseHp,mobHpMult*cHp,this.hpMult);
        const unit={id:++this.uid,kind,x,y,entrySpeed:boss?98:kind==='r'?164:kind==='t'?102:126+(i%4)*4,area:this.area,reveal:0,calls:0,cast:2.0,hidden:false,base:x,max,hp:max,speed:a.speed*this.mission.speed*(this.chapter===1&&kind==='r'?1.18:this.chapter===3&&kind==='v'?1.16:1)*(this.tier===2&&this.night?1.20:1)*(.9+this.rand()*.2)*(boss?this.bossSpdMult:this.spdMult),
          phase:this.rand()*6.28, shell:kind==='k',night:this.night,variant:Math.floor(this.rand()*3),size:a.size*(boss&&this.night?1.09:1),
          since:0,walking:0,flash:0,cold:0,stun:0,kick:0,attack:kind==='v'?1.15:.45,angry:false};
        unit.baseHp=baseHp;
        if(this.lap)unit.speed*=1+.12*this.lap;
        if(king){unit.size=2.97;unit.speed*=.77;unit.monarch=true}
        if(i===elite)T.enhance(this,unit);
        this.foes.push(unit); if(boss)this.boss=unit;
      }
    }
    options(key){
      const matched=Object.entries(V.evolutions).filter(([id,item])=>!this.evos.has(id)&&
        Object.entries(item.needs).every(([k,v])=>this.skills[k]+Number(k===key)>=v));
      return matched.sort((a,b)=>Number(!!b[1].base)-Number(!!a[1].base))
    }
    evolution(key){return this.options(key)[0]}
    get nextSupply(){return this.night?null:SUPPLY[this.level] ?? null}
    deal(reroll=false){
      const rand=this.drawCards,s=this.skills,prev=this.choices;
      const cfg=this.tactics.cfg,slots=Math.max(2,(this.tactics.mods.cardSlots||3)+(this.contract.mods.cardSlots||0)),directed=K.isDirected(cfg);
      const allowed=K.deck(cfg);
      const primaryPool=Object.keys(SKILLS).filter(k=>allowed.includes(k)&&s[k]<this.cap(k));
      const allOpen=Object.keys(SKILLS).filter(k=>s[k]<this.cap(k));
      const keys=shuffle(primaryPool.length>=slots?primaryPool:[...primaryPool,...allOpen.filter(k=>!primaryPool.includes(k))],rand);
      if(!this.level){
        if(directed){
          const core=[cfg.primary,cfg.secondary].filter(k=>keys.includes(k));
          const gens=shuffle(K.general.filter(k=>keys.includes(k)&&(!reroll||!prev.includes(k))),rand);
          const pick=[...core,gens[0]??keys.find(k=>!core.includes(k))].filter(Boolean);
          this.choices=shuffle(pick,rand).slice(0,slots);
          return
        }
        if(!reroll){this.choices=shuffle(initials,rand).slice(0,slots);return}
        const actives=shuffle(['meteor','rift','siren'],rand);
        const extras=shuffle(['boost','rapid','splash','fix'],rand);
        this.choices=shuffle([actives[0],actives[1],prev.includes(actives[2])?extras[0]:actives[2]],rand).slice(0,slots);
        return
      }
      if(reroll){
        keys.sort((a,b)=>Number(prev.includes(a))-Number(prev.includes(b)));
        this.choices=shuffle(keys.slice(0,slots),rand);
        return
      }
      if(this.area<2){
        // 第 1~2 关保留新手发牌引导，帮助新玩家体验首次进化与融合。
        const chosen=[];
        const offer=k=>{if(keys.includes(k)&&!chosen.includes(k))chosen.push(k)};
        const ready=keys.filter(k=>this.evolution(k));
        offer(ready.find(k=>this.evolution(k)[1].base)||ready[0]);
        const recipes=Object.values(V.evolutions).filter(e=>e.base&&this.evos.has(e.base));
        if(this.night&&recipes.length){
          recipes.sort((a,b)=>score(b)-score(a));
          const steps=Object.entries(recipes.find(e=>Object.entries(e.needs).some(([k,v])=>s[k]<v))?.needs||{});
          offer(steps.find(([k,v])=>s[k]<v)?.[0])
        }
        function score(e){return Object.entries(e.needs).reduce((acc,[k,v])=>acc+Math.min(s[k],v),0)}
        if(this.night){
          const pinned=keys.filter(k=>s[k]>=3&&k!=='fix').sort((a,b)=>s[b]-s[a])[0];
          if(pinned&&!chosen.includes(pinned))chosen.splice(1,0,pinned)
        }
        offer(keys.find(k=>this.connects(k).length));
        offer(keys.find(k=>s[k]&&k!=='fix'&&!chosen.includes(k)));
        if(this.hp<this.max*.4)offer('fix');
        if(this.level===1)offer(keys.find(k=>k==='meteor'||k==='rift'));
        offer(keys.find(k=>['rapid','boost','splash'].includes(k)));
        for(const k of keys)offer(k);
        this.choices=shuffle(chosen.slice(0,slots),rand);
        return
      }
      // 第 3 关起关闭保姆硬推：1 张已学延续 + 1 张流派拓展 + 1 张通用/功能强化，构成真实取舍。
      const chosen=[];
      const offer=k=>{if(k&&keys.includes(k)&&!chosen.includes(k))chosen.push(k)};
      const learned=keys.filter(k=>s[k]>0&&k!=='fix');
      offer(learned[0]);
      const schools=keys.filter(k=>K.schools.includes(k)&&!chosen.includes(k));
      offer(schools.find(k=>!s[k])||schools[0]);
      const gens=keys.filter(k=>K.general.includes(k)&&!chosen.includes(k));
      offer(this.hp<this.max*.45&&gens.includes('fix')?'fix':gens[0]);
      for(const k of keys)offer(k);
      this.choices=shuffle(chosen.slice(0,3),rand).slice(0,slots)
    }
    reroll(){
      if(this.status!=='choosing'||!this.redeals)return false;
      this.redeals--;this.deal(true);return true;
    }
    take(key){
      if(this.status!=='choosing'||!this.choices.includes(key)||this.skills[key]>=this.cap(key))return false;
      this.skills[key]++; this.level++; this.choices=[];
      if(key==='fix'){this.max+=[0,20,20,25,35,40,50][this.skills.fix];this.hp=Math.min(this.max,this.hp+[0,45,60,75,90,105,130][this.skills.fix])}
      if(key==='siren')this.cd=0;
      if(key==='frost')this.frostCD=.12;
      for(const [id] of this.options(null)){
        this.evos.add(id);this.emit('evolve',{id});
        if(id==='tide'||id==='aurora')this.cd=0
      }
      for(const id of this.connects(null)){
        this.links.add(id);this.linkCD[id]=.22;this.emit('fusion',{id})
      }
      N.unlock(this);
      if(key==='rift'||key==='meteor'&&!this.rain)this.timers[key]=.18;
      this.status='playing';this.emit('upgrade',{key});return true;
    }
    select(x,y){
      if(this.status!=='playing')return;
      const core=F.activeCore(this);
      if(core&&dist(core.point,{x,y})<=(core.kind==='boss'?42:34)){
        if(this.front.restore===undefined)this.front.restore=this.locked;
        this.front.restoreTarget=core.unit.id;
        this.locked=core.unit.id;
        this.emit('lock',{x:core.unit.x,y:core.unit.y,core:core.kind});return
      }
      this.front.restore=undefined;this.front.restoreTarget=0;
      let pick=null,best=Infinity;
      for(const z of this.foes){
        const d=Math.hypot(z.x-x,(z.y-z.size*26-y)*.82);
        if(d<Math.max(34,z.size*26)&&d<best&&inRange(z)){pick=z;best=d}
      }
      this.locked=pick&&this.locked!==pick.id?pick.id:0;
      if(this.locked){pick.hidden=false;pick.reveal=2}
      if(this.locked)this.emit('lock',{x:pick.x,y:pick.y});
    }
    onBreak(z,kind,meta={}){
      const tm=this.tactics.mods,refund=2+(tm.breakCd||0);
      this.breakTotal++;
      this.cd=Math.max(0,this.cd-refund);
      this.heroCD=Math.max(0,this.heroCD-refund);
      if(tm.breakShockPct>0&&z){
        for(const a of this.active()){
          if(a.hp>0&&dist(a,z)<=185){
            const shock=Math.max(12,Math.round(a.max*tm.breakShockPct*(a.kind==='b'?.35:1)));
            this.damage(a,shock,'fuse')
          }
        }
        this.emit('halo',{z,r:185,color:'#98ffdc'})
      }
      let refilled=false;
      if(this.wardRefills<2){
        this.breakProgress++;
        if(this.breakProgress>=3){
          this.breakProgress=0;this.wardRefills++;this.wardCharges++;this.wardUsed=false;refilled=true;
          this.emit('wardRefill',{z,kind,charges:this.wardCharges,refills:this.wardRefills,...meta})
        }
      }
      this.emit('tacticalBreak',{z,kind,refilled,refund,progress:this.breakProgress,charges:this.wardCharges,refills:this.wardRefills,...meta})
    }
    target(drone=false){
      let best=null, risk=-Infinity;
      const coreUnit=!drone?F.activeCore(this)?.unit:null;
      for(const z of this.foes){
        if(!inRange(z))continue;
        if(z.id===this.locked&&!drone)return z;
        if(z.hidden)continue;
        let urgency=z.y+(drone&&this.skills.drone>=3&&z.kind==='r'?145:0);
        if(!drone){
          // 智能自动火控：未手点锁定时，贴墙急救 > 金盾护卫 > 蓄力核心 > 愈合/唤群 > 最前排。
          if((z.y>=585&&!(z.kind==='b'&&this.guarded))||(z.kind==='v'&&z.y>=545)||(z.kind==='r'&&z.y>=555)){
            urgency=4000+z.y+(z.kind==='v'?60:z.kind==='r'?35:0)
          }else if(z.guard){
            urgency=3000+z.y
          }else if(coreUnit&&z===coreUnit){
            urgency=2000+z.y
          }else if(z.kind==='m'||z.kind==='u'){
            urgency=1000+z.y+(z.kind==='m'?40:20)
          }
        }
        if(urgency>risk){risk=urgency;best=z}
      }
      return best;
    }
    rated(dmg,source,boss=false){
      const scale=(boss?this.scales.boss:this.scales.regular)[source]??this.scales.rate;
      dmg*=(boss?this.outfit.boss:this.outfit.hit)[source]??1;
      const b=this.perks,tm=this.tactics?.mods;
      const bonus=source==='towerSun'?b.post:source==='fire'?b.meteor:source==='collapse'?b.rift:source==='storm'?b.arc:source==='shard'?b.frost:b[source]||0;
      dmg*=1+(bonus+(boss?b.boss:0))/100;
      dmg*=V.B.rate(this,source,boss)*V.P.scale(this,source,boss)*scale*(1+V.grades[this.quality].bonus/100);
      if(this.mod===5&&['arc','storm'].includes(source))dmg*=1+this.quality*.1;
      if(this.team.has(4)&&['drone','arc','frost','shard','storm','meteor','fire','rift','collapse'].includes(source))dmg*=1.3;
      if(tm){
        dmg*=tm.allDmg;
        if(['main','splash','post','towerSun'].includes(source))dmg*=tm.mainPostRate;
        if(tm.coreSchoolDmg!==1){
          const fam=D.owner(source);
          if(fam===this.tactics.cfg.primary||fam===this.tactics.cfg.secondary)dmg*=tm.coreSchoolDmg
        }
      }
      return dmg
    }
    preview(key){
      const value=key==='main'?FORCE[0]*(1+V.powerAmp(this.up.power)/100):
        key==='post'?V.towerStats(this.up.post||1).damage*(this.tower===0?1.2:1):POWER[key][1];
      return this.rated(value,key)
    }
    control(z,k,hard=0,slow=0){D.control(z,k,hard,slow)}
    damage(z,dmg,source,credit=D.owner(source),air=null){
      if(!inRange(z))return;
      if(source!=='fuse'){
        dmg=this.rated(dmg,source,z.kind==='b');
        if(z.scorch>0)dmg*=1+V.B.power(this,3)/100;
        if(z.cold>0)dmg*=1+V.B.power(this,6)/100;
        if(this.marked>0)dmg*=1.32;
        if(z.kind==='b'&&this.hunt&&this.guarded)dmg*=(100-this.defense.escort)/100;
        if(z.kind==='b'&&this.hunt&&this.style===4&&this.bossCD<=4)dmg*=(100-this.defense.eclipse)/100
      }
      if(z.shell&&((source==='horn'&&this.skills.siren>=2)||(['frost','shard','hail'].includes(source)&&z.stun>0))){z.shell=false;this.emit('crack',{z});this.onBreak(z,'crystal')}
      dmg*=J.resist(this,z,source,F.element);
      if(z.kind==='v'&&!z.scorch&&['frost','shard','hail'].includes(source))dmg*=(100-this.defense.ice)/100;
      if(z.kind==='b'&&['rift','collapse'].includes(source))dmg*=1.45;
      if(this.team.has(3)&&'vcsmuk'.includes(z.kind))dmg*=1.25;
      if(this.perks.trap&&z.y>=525-this.perks.length&&source!=='fuse')dmg*=1+this.perks.trap/100;
      const tm=this.tactics.mods;
      if(z.id===this.locked)dmg*=(1+V.aimAmp(this.up.focus)/100)*(1+this.pact.stats.lock/100)*(1+tm.lockDmg);
      else if(source==='main'||source==='splash')dmg*=tm.unlockMainRate;
      if(source!=='fuse'){
        if(this.contract.mods.globalDr>0)dmg*=1-this.contract.mods.globalDr;
        if(z.kind==='b'||z.banner!==undefined)dmg*=tm.bossVanguardDmg;
        else dmg*=tm.mobDmgRate;
        if(tm.statusDmg!==1||tm.cleanDmg!==1){
          const afflicted=z.cold>0||z.scorch>0||z.stun>0||(this.up.strip&&z.y>=525-this.perks.length);
          dmg*=afflicted?tm.statusDmg:tm.cleanDmg
        }
      }
      if(z.kind==='b'&&this.mod===3)dmg*=1.25+this.quality*.08;
      if(z.cold>0 && this.skills.frost>=2 && source!=='frost')dmg*=1.32;
      if(z.breed!==undefined)dmg=D.shell(this,z,source,dmg,F.element);
      if(source!=='fuse')dmg=F.take(this,z,source,R.amend(this,z,dmg,source));
      const raw=T.hit(this,z,source,dmg)*J.amp(this,z,source);
      dmg=Math.round(raw);
      if(source!=='fuse'&&this.marked>0)this.markBonus+=Math.min(z.hp,dmg)-Math.min(z.hp,Math.round(raw/1.32));
      if(source!=='fuse')D.record(this,z,credit,dmg);
      if(air)Wing.record(this,z,Math.min(z.hp,dmg),air);
      z.hp-=dmg;z.flash=.1;
      this.emit('hit',{z,dmg,source,air});
      if(z.monarch)V.W.stage(this,z);
      if(z.kind==='b')R.phase(this,z);
      if(z.hp<=0){
        z.hp=0;this.kills++;this.waveKills++;F.down(this,z);J.trigger(this,'kill');
        if(this.locked===z.id){
          if(this.tactics.mods.lockFrenzy>0)this.tactics.frenzyUntil=Math.max(this.tactics.frenzyUntil,this.clock+this.tactics.mods.lockFrenzy);
          this.locked=0
        }
        this.combo=(this.clock-this.lastKill<2.15?this.combo:0)+1;
        this.bestCombo=Math.max(this.bestCombo,this.combo); this.lastKill=this.clock;
        this.emit('down',{z,source,finish:D.finish(this,z,source)});M.fallen(this,z,source,POWER.frost);
        if(!this.event&&z.kind==='b'&&!this.boxes.includes(this.wave)){
          this.boxes.push(this.wave);this.emit('cache',{z})
        }
        if(z.kind==='s')this.spawnNear(z);
        if(z.kind==='v'&&source!=='fuse')this.blast(z,86,48,'pop');
        if(z.cold>0&&this.evos.has('shard')&&source!=='shard'&&source!=='fuse')this.blast(z,this.evos.has('glacier')?88:68,this.evos.has('glacier')?54:24,'shard');
      }
      if(z.kind==='b'&&!z.angry&&z.hp>0&&z.hp<=z.max*.5){
        z.angry=true; z.speed*=z.monarch?1.25:1.72;
        if(!z.monarch)this.spawnGroup(this.mission.adds);
        if(this.hunt&&this.style===0)this.spawnGroup('k');
        if(this.hunt&&this.tier===2&&z.hp>0)this.escort();
        this.emit('anger');
      }
    }
    spawnNear(z){
      this.spawnGroup('nn');
      for(const [index,n] of this.foes.slice(-2).entries()){
        n.x=n.base=Math.max(65,Math.min(415,z.x+(index?24:-24)));n.y=ENTRY-12-index*29
      }
      this.emit('call',{z})
    }
    blast(z,r,dmg,source){
      this.emit(source,{z,r});
      for(const a of this.active()){
        if(a.hp<=0||dist(a,z)>r)continue;
        if(source==='shard')this.control(a,'frost',0,1.6);
        this.damage(a,dmg,source)
      }
    }
    impact(x,dmg){
      if(this.ward>0)return;
      if(this.lap)dmg=Math.round(dmg*(1+.2*this.lap));
      const dmgMult=this.tactics.mods.dmgTaken*this.contract.mods.dmgTaken;
      if(dmgMult!==1)dmg=Math.round(dmg*dmgMult);
      const absorbed=Math.min(dmg,this.shield);
      this.shield-=absorbed;this.hp-=dmg-absorbed;
      if(this.hp<=0&&this.failsafe){this.hp=Math.min(this.max,70+this.quality*30);this.failsafe=false;this.emit('rescue')}
      if(this.hp<=0&&this.pact.stats.life){
        this.hp=Math.min(this.max,this.pact.stats.life);this.pact.stats.life=0;
        this.emit('blossom')
      }
      this.emit('breach',{x,dmg:dmg-absorbed,absorbed})
    }
    augment(key,z,base,r,chain){
      D.trigger(this,key,z);M.cast(this,key,z,base);
      V.A.cast(this,key,z,base,r,chain);R.cast(this,key,z,base);N.echo(this,key,z,base,r)
    }
    autoSignal(dt){
      if(!this.autoHorn||this.cd>0||this.between||!this.engaged){this.hornWait=0;return}
      const boss=this.threat&&inRange(this.boss),live=this.active();
      this.hornWait+=dt;
      const danger=live.some(z=>z.y>=580),armor=this.skills.siren>=2&&live.some(z=>z.shell||z.plating);
      // 先等尸群逼近防线。首领临近蓄力时留好这次打断，0 级白板雾笛不再自动替雷电破甲。
      if(!danger&&boss&&this.bossCD>4&&this.bossCD<=this.reload+4)return;
      if(!danger&&!(boss&&this.bossCD<=4)&&!armor&&live.length<6&&this.hornWait<(this.skills.siren?1.45:2.6))return;
      const shape=this.waveShape();
      if(!live.some(z=>this.covers(z,shape)))return;
      this.hornWait=0;this.horn()
    }
    shelter(){
      if(this.status!=='playing'||this.wardCharges<=0||this.ward>0||!this.engaged||this.hp<=0)return false;
      this.wardCharges--;this.wardUsed=this.wardCharges<=0;this.ward=K.wardDuration(this);this.emit('shelter',{charges:this.wardCharges,dur:this.ward});return true
    }
    horn(){
      if(this.status!=='playing'||this.cd>0||!this.engaged)return false;
      const hp=this.hp,shield=this.shield;
      this.cd=this.reload;this.horns++;J.trigger(this,'horn');
      if(this.evos.has('aurora')){
        this.shield=Math.max(this.shield,Math.min(160,this.shield+45));this.afterHorn=.78
      }else if(this.evos.has('tide'))this.shield=Math.max(this.shield,Math.min(160,this.shield+24));
      D.support(this,'siren',hp,shield);
      if(this.team.has(5))this.echo=2;
      this.soundWave();
      if(this.skills.siren)this.augment('siren',{x:240,y:664},SONIC[this.skills.siren]);
      this.check();return true;
    }
    // 声浪以防线发出的位置为窄端，阶梯收紧高阶覆盖宽幅，避免全屏覆盖。
    waveShape(){
      const lv=this.skills.siren,live=this.active(),danger=this.threat&&this.bossCD<=4&&live.includes(this.boss);
      const aim=danger?this.boss:live.reduce((a,b)=>a&&a.y>=b.y?a:b,null);
      const x=aim?.x??240,origin=Math.min(392,Math.max(88,x));
      return {lv,origin,dx:(x-origin)*.8,reach:GATE-LINE,base:46+lv*2,width:[78,84,90,96,102,108,114][lv]}
    }
    covers(z,w=this.lastWave||this.waveShape(),margin=0){
      const u=(GATE-z.y)/w.reach;
      return u>=0&&u<=1&&Math.abs(z.x-w.origin-u*w.dx)<=w.base+(w.width-w.base)*u+margin
    }
    soundWave(){
      const w=this.lastWave=this.waveShape();
      this.emit('horn',{shape:w});
      const power=w.lv;
      for(const z of this.active()){
        if(z.hp<=0||!this.covers(z,w))continue;
        if(z.kind==='b'&&this.threat&&this.bossCD<=4){this.bossCD=+(9*this.contract.mods.bossCdRate).toFixed(2);this.emit('interrupt')}
        z.reveal=4;z.hidden=false;z.kick=Math.max(z.kick,(z.kind==='b'?28+power*6:[255,310,370,430,490,550,620][power])*(1+this.perks.push/100)*this.tactics.mods.hornPush);this.control(z,'siren',z.kind==='b'?.48:1.1);
        this.damage(z,SONIC[power]+(this.evos.has('tide')?45:0),'horn');
      }
    }
    flightStep(dt){
      if(!this.flights.length)return;
      const live=[];
      for(const f of this.flights){
        if(!inRange(f.z))continue;
        f.age+=dt;
        if(f.age>=f.life)this.land(f.z,f.number);
        else live.push(f)
      }
      this.flights=live
    }
    mainShot(z){
      if(!inRange(z))return;
      const s=this.skills,frenzy=this.clock<(this.tactics.frenzyUntil||0)?.74:1;
      this.shots++;this.lastShotTime=this.clock; this.left=[.34,.29,.25,.21,.18,.16,.145][s.rapid]*(1-V.B.power(this,5)/100)*this.tactics.mods.fireRate*frenzy;
      const life=Math.min(.195,Math.max(.055,Math.hypot(240-z.x,658-z.y+z.size*31)/2680));
      this.flights.push({z,life,age:0,number:this.shots,rank:s.boost});
      this.emit('beam',{z,side:0})
    }
    land(z,number){
      const s=this.skills,force=FORCE[s.boost]*(1+V.powerAmp(this.up.power)/100);
      this.emit('arrival',{z});this.damage(z,force,'main');
      if(this.awake.main.p&&number%6===0){
        this.emit('trace',{k:'main',mode:'hunt',x:240,y:658,tx:z.x,ty:z.y-z.size*29});
        this.damage(z,force*.25*this.awake.main.p,'main')
      }
      if(this.mod===1&&number%5===0)this.damage(z,force*(1+this.quality*.30),'main');
      V.W.echo(this,z,force,number);M.strike(this,z,POWER);D.strike(this,z);
      if(s.splash){
        const r=[0,62,68,74,80,85,90][s.splash];
        this.emit('burst',{z,r});
        for(const a of this.foes)if(a!==z&&inRange(a)&&dist(a,z)<=r)this.damage(a,force*[0,.30,.42,.54,.66,.76,.85][s.splash],'splash');
      }
      if(s.arc && number%(s.arc>=3?2:3)===0){
        const apex=this.evos.has('tempest');
        if(++this.arcs%(apex?2:3)===0&&this.evos.has('storm')){
          this.blast(z,apex?96:82,apex?82:40,'storm');
          if(apex){const enemy=this.strongest();if(enemy)this.blast(enemy,84,92,'storm')}
        }
        let prev=z; const seen=new Set();
        const hops=[0,3,5,6,7,8,9][s.arc]+this.arcExtra;
        const baseHops=hops-(this.sigil?.id===8?this.sigil.power:0);
        for(let i=0;i<hops;i++){
          let next=null, best=165;
          for(const a of this.foes){
            if(!inRange(a)||seen.has(a)||a===prev)continue;
            const d=dist(prev,a); if(d<best){best=d;next=a}
          }
          if(!next&&i===0&&z.hp>0)next=z;
          if(!next)break;
          this.emit('arc',{from:prev,z:next,hop:i});
          this.damage(next,POWER.arc[s.arc],'arc');seen.add(next);prev=next;
        }
        if(this.sigil?.id===8&&seen.size>baseHops)J.trigger(this,'arc',z);
        if(seen.size){
          this.augment('arc',z,POWER.arc[s.arc],0,[...seen]);
          T.cast(this,'arc',seen.values().next().value,0,POWER.arc[s.arc])
        }
      }
    }
    strongest(){
      let best=null;
      for(const z of this.foes)if(inRange(z)&&!z.hidden&&(!best||z.hp>best.hp))best=z;
      return best
    }
    towerPulse(dt){
      if(!this.up.post||(this.pulseCD-=dt)>0)return;
      const type=this.tower,t=V.towerStats(this.up.post);
      const targets=this.foes.filter(z=>inRange(z)&&!z.hidden).sort((a,b)=>b.y-a.y).slice(0,t.targets+this.perks.extra+this.awake.post.p+(type===0?2:0));
      if(!targets.length)return;
      this.pulseCD=t.cd*(1-this.pact.stats.tempo/100)*(1-this.perks.tempo/100)*this.contract.mods.towerCdRate;
      V.W.pulse(this,targets,t.damage);
      const focus=type===2&&this.strongest();
      if(focus){
        this.emit('flare',{z:focus});
        this.damage(focus,3.2*t.damage,'towerSun')
      }
      for(const z of targets){
        if(z.hp<=0)continue;
        this.emit('arc',{from:{x:z.x<240?32:448,y:636-(Math.min(6,this.up.post)-1)*5,size:0},z,post:true});
        if(type===1)this.control(z,'post',0,2);
        this.damage(z,type===0?1.2*t.damage:t.damage,'post')
      }
    }
    zone(kind,z,r,life,damage,source=kind){
      this.fields.push({kind,x:z.x,y:z.y,r,life,total:life,damage,source,tick:.45})
    }
    cluster(radius){
      const first=this.target(true);
      if(!first||first.y>620||this.foes.length<3)return first;
      const list=this.active().filter(z=>!z.hidden);
      let top=first,best=-Infinity;
      for(const z of list){
        if(z.y<first.y-radius)continue;
        let score=z.y/radius*1.9;
        for(const q of list){
          const d=dist(z,q);
          if(d<=radius)score+=(q.kind==='b'?2.4:1)*(1-.23*d/radius)
        }
        if(score>best){top=z;best=score}
      }
      return top
    }
    meteorStep(dt){
      if(!this.skills.meteor)return;
      const fall=.48;
      this.timers.meteor-=dt;
      if(!this.rain&&this.timers.meteor<=fall){
        const rank=this.skills.meteor,r=this.radius('meteor',[0,76,79,82,85,88,90][rank]);
        const first=this.cluster(r);
        if(!first)return;
        const second=this.evos.has('nova')?this.strongest():null;
        const targets=second?[first,second]:[first],cores=targets.length;
        if(this.awake.meteor.set){
          const extra=this.foes.filter(t=>inRange(t)&&!t.hidden&&!targets.includes(t)).sort((a,b)=>b.y-a.y)[0];
          targets.push(extra||{x:first.x+(first.x>240?-40:40),y:first.y-14})
        }
        this.rain={targets,cores,rank,r,fall};
        this.timers.meteor=fall;
        this.emit('incoming')
      }
      if(!this.rain||this.timers.meteor>1e-6)return;
      const {targets,cores,rank,r}=this.rain;
      this.rain=null;
      this.timers.meteor=(rank>=6?2.3:rank>=3?2.7:3.2)*this.skillCdRate;
      // 目标提前倒下时保留其最后的落点。冲击和灼烧从同一帧开始。
      for(const [i,z] of targets.entries()){
        const point={x:z.x,y:z.y,size:0};
        const minor=i>=cores;
        this.blast(point,minor?r*.65:r,POWER.meteor[rank]*(minor?.55:1),'meteor');
        if(!minor)T.cast(this,'meteor',point,r,POWER.meteor[rank],i>0)
      }
      this.augment('meteor',targets[0],POWER.meteor[rank],r);
    }
    fieldsStep(dt){
      const rank=this.skills.rift,ev=this.evos;
      this.meteorStep(dt);
      if(rank&&(this.timers.rift-=dt)<=0){
        const r=[0,82,85,88,91,94,97][rank]*(this.outfit.special==='rift'?1.08:1),target=this.cluster(r);
        if(target){
          this.timers.rift=(rank>=6?2.5:rank>=3?2.9:3.5)*this.skillCdRate;
          this.blast(target,r,POWER.rift[rank],'rift');
          this.zone('rift',target,r,(rank>=3?2:1.6)+.3*this.awake.rift.p,ev.has('singularity')?48:0);
          this.augment('rift',target,POWER.rift[rank],r)
        }
      }
      for(const f of this.fields){
        f.life-=dt; f.tick-=dt;
        const hit=f.tick<=0;
        if(hit)f.tick+=.45;
        for(const z of this.foes){
          if(!inRange(z)||dist(f,z)>f.r)continue;
          if(f.kind==='rift'&&z.kind!=='b'){
            const pull=(this.awake.rift.rune===1?3.1:2)*(f.tidal?1.35:1);
            if(f.chill&&dist(f,z)>f.r*.54)this.control(z,'rift',0,.38);
            // 沿漩涡切向卷入，越靠近中心切向速度越小。保留原本的纵向推进界限。
            const side=(z.id%2?1:-1),spin=Math.min(68,dist(f,z)*.68);
            const drift=side*spin*Math.sin((f.total-f.life)*4.4+z.id*1.63);
            z.base=Math.min(435,Math.max(45,z.base+(f.x+drift-z.base)*dt*pull));
            z.x=z.base;
            z.y+=Math.min(0,f.y-z.y)*dt*pull;
            if(z.y<GATE)z.y-=Math.min(z.y-LINE,z.speed*dt*.65)
          }
          if(f.kind==='fire')z.scorch=.68;
          if(hit&&f.damage)this.damage(z,f.damage,f.source)
        }
        if(f.life<=0&&f.source==='rift'&&ev.has('void'))this.blast({...f,size:1},f.r,ev.has('singularity')?236:100,'collapse')
      }
      if(this.fields.length)this.fields=this.fields.filter(f=>f.life>0)
    }
    check(){
      this.foes=this.foes.filter(z=>z.hp>0);
      if(this.hp<=0){this.hp=0;this.status='lost';this.emit('end');return}
      const done=!this.foes.length&&!this.spit.length&&this.index===this.waves[this.wave-1].groups.length;
      if(done && this.wave===this.waves.length&&this.event!=='depth'){this.wonWaves=this.wave;this.status='won';this.emit('end');return}
      if(this.nextSupply && this.kills>=this.nextSupply){this.deal();this.status='choosing';this.emit('supply');return}
      if(done&&!this.between){this.wonWaves=this.wave;this.between=.85;this.healWall(this.perks.repair+(this.team.has(1)?8:0),true);this.emit('clear')}
    }
    update(dt){
      if(this.status!=='playing')return;
      this.ward=Math.max(0,this.ward-dt);
      this.clock+=dt;this.elapsed+=dt;this.cd=Math.max(this.cd-dt,0);
      this.orderStep(dt);
      if(this.awake.echo>0&&(this.awake.echo=Math.max(0,this.awake.echo-dt))===0){
        this.emit('seal',{mode:'echo',k:'siren',kind:'set',x:240,y:664,r:690});
        for(const t of this.active())if(t.hp>0&&this.covers(t))this.damage(t,SONIC[this.skills.siren]*.5,'horn')
      }
      if(this.afterHorn>0&&(this.afterHorn=Math.max(0,this.afterHorn-dt))===0&&this.foes.length)this.soundWave();
      if(this.echo>0){
        this.echo=Math.max(0,this.echo-dt);
        if(!this.echo&&this.foes.length)this.soundWave()
      }
      if(this.between){
        this.between=Math.max(0,this.between-dt);
        if(this.between===0){
          if(this.event==='depth'&&this.wave===V.LAST){
            this.lap++;this.wave=this.wonWaves=0;
          }
          this.startWave()
        }
        return;
      }
      const wave=this.waves[this.wave-1],s=this.skills;
      if(this.index<wave.groups.length&&this.elapsed>=this.nextGroup){
        this.spawnGroup(wave.groups[this.index++]);this.nextGroup+=wave.gap;
      }
      for(const z of this.foes){
        if(inRange(z)&&(z.stun>0||z.cold>0))D.duration(this,z,dt);
        z.since+=dt;z.flash=Math.max(0,z.flash-dt);z.stun=Math.max(0,z.stun-dt*(z.kind==='t'?2:z.kind==='k'&&z.shell?1.5:1));z.cold=Math.max(0,z.cold-dt);
        if(z.hp<=0)continue;
        if(z.y<LINE){
          const mix=Math.min(1,(LINE-z.y)/35);
          const step=dt*(Math.max(20,z.speed)*(1-mix)+z.entrySpeed*mix);
          z.walking+=step*.088;z.y=Math.min(LINE,z.y+step);
          z.x=z.base+Math.sin(z.phase+z.walking*.14)*(z.kind==='r'?17:8);
          continue
        }
        if(z.kind==='c'){
          J.trigger(this,'entry',z);
          z.reveal=Math.max(0,z.reveal-dt);
          z.hidden=!this.marked&&!this.team.has(3)&&!z.reveal&&z.id!==this.locked&&z.y<505&&z.since>(this.chapter===5?.03:.35)&&z.cold<=0;
        }
        if(z.kick>1){z.y=Math.max(z.kind==='b'?Math.min(245,z.y):LINE,z.y-z.kick*dt);z.kick*=Math.exp(-4.8*dt)}
        const stride=T.march(this,z,dt)*(D.running(z)?1.65:1);
        if(z.stun>0)continue;
        const slow=this.up.strip&&z.y>=525-this.perks.length?Math.min(.62,V.slowRate[this.up.strip]+this.perks.slow/100+(this.mod===2?.08+this.quality*.02:0)):0;
        const rate=(z.cold>0?(this.chapter===6&&'tk'.includes(z.kind)?.7:this.mod===2?.40-this.quality*.03:.52):1)*(1-slow);
        if('mu'.includes(z.kind)||z.kind==='b'&&this.style>0){
          z.cast-=dt*rate;
          if(z.cast<=0){
            z.cast=z.kind==='m'?(this.chapter===4?1.8:2.3):3.4;
            if(z.kind==='m'||z.kind==='b'&&this.style===1){
              for(const a of this.foes)if(a!==z&&inRange(a)&&a.hp<a.max&&dist(a,z)<175){
                const heal=Math.min(this.chapter?Math.round(98*(1+this.area/4)):98,Math.ceil(a.max*.38));
                const actual=Math.round(heal*(a.scorch>0?.15:1));
                if(actual>0){a.hp=Math.min(a.max,a.hp+actual);this.emit('heal',{z:a})}
              }
              this.emit('aura',{z,r:175});
            }else if(z.calls<2){
              if(z.kind==='u')this.spawnNear(z);
              else if(this.style===2)this.spawnGroup('vv');
              else if(this.style===3)this.spawnGroup('cc');
              else this.spawnGroup(z.calls?'sv':'um');
              z.calls++;this.emit('summon',{z})
            }
          }
        }
        if(z.kind==='u'&&z.y>=552&&z.y<GATE&&!z.lobbed){
          z.lobbed=true;
          this.spit.push({x:z.x,y:z.y-36,tx:Math.max(55,Math.min(425,z.x+Math.sin(z.phase)*70)),age:0,life:.84});
          this.emit('lob',{z})
        }
        if(z.y<GATE){
          const tSpd=this.tactics.mods.enemySpeed*this.contract.mods.enemySpeed*(z.kind!=='b'&&z.banner===undefined?this.tactics.mods.mobSpeed:1);
          const step=z.speed*dt*rate*stride*F.speed(this,z)*tSpd;z.walking+=step*.12;
          z.y=Math.min(GATE,z.y+step);
          z.x=z.base+Math.sin(z.phase+z.walking*.14)*(z.kind==='r'?17:8);
        }else{
          z.attack-=dt*rate;
          if(z.attack<=0){
            z.attack=ENEMY[z.kind].interval;
            const rawHit=ENEMY[z.kind].hit+(z.kind==='v'&&this.chapter===3?8:0);
            this.impact(z.x,Math.round(rawHit*(1+this.chapter*.18+this.tier*.22)));
            if(z.kind==='v'){this.emit('pop',{z,r:86});this.damage(z,z.hp,'fuse')}
            if(this.hp<=0)break
          }
        }
      }
      if(this.hp<=0){this.check();return}
      this.autoSignal(dt);
      if(this.status==='playing'&&!this.tactics.mods.forceManualCaptain){this._autoCast=true;D.captain(this);this._autoCast=false}
      if(this.status!=='playing'||this.between)return;
      F.step(this,dt);
      if(this.threat&&inRange(this.boss)&&this.front.core)this.bossCD=Math.max(4.8,this.bossCD-dt);
      if(this.threat&&inRange(this.boss)&&!this.front.core){
        const prev=this.bossCD;this.bossCD-=dt;
        if(prev>4&&this.bossCD<=4)this.emit('windup');
        if(this.bossCD<=0){
          if(this.hunt&&this.style===1)this.boss.hp=Math.min(this.boss.max,this.boss.hp+Math.ceil(this.boss.max*.12));
          if(this.hunt&&this.style===3)this.spawnGroup('cu');
          const quakeDmg=Math.round((24+this.style*9+this.chapter*2+(this.night?22:0)+(this.hunt?this.tier*10:0)+(this.hunt&&this.style===2?35:0))*this.contract.mods.bossHit);
          this.impact(240,quakeDmg);this.bossCD=+((this.boss.monarch&&this.kingPhase===3?5:7.5)*this.contract.mods.bossCdRate).toFixed(2);this.emit('quake');
          if(this.hp<=0){this.check();return}
        }
      }
      for(const a of this.spit){
        if((a.age+=dt)>=a.life)this.impact(a.tx,a.damage??(4+Math.floor(this.chapter/2)))
      }
      if(this.spit.length)this.spit=this.spit.filter(a=>a.age<a.life);
      if(this.hp<=0){this.check();return}
      this.flightStep(dt);
      T.step(this,dt);M.step(this,dt);D.step(this,dt);R.step(this,dt);V.P.step(this,dt);this.towerPulse(dt);N.step(this,dt);this.linkStep(dt);this.fieldsStep(dt);
      this.left-=dt;
      let z=this.target(); if(z&&this.left<=0)this.mainShot(z);
      if(s.frost){
        this.frostCD-=dt;
        if(this.frostCD<=0 && (z=this.cluster(74+3*s.frost))){
          const r=[0,76,80,83,86,89,92][s.frost]*(1+.06*this.awake.frost.p);this.frostCD=[0,3.5,3.3,2.9,2.5,2.3,2.1][s.frost]*this.skillCdRate;
          this.emit('ice',{z,r,branch:s.frost<3?-1:this.paths[2]});
          for(const a of this.foes)if(inRange(a)&&dist(a,z)<=r){
            this.control(a,'frost',[0,0,0,.65,.85,.95,1.05][s.frost]*this.frostTime,(this.outfit.special==='frost'?2.7:2.3)*this.frostTime);
            this.damage(a,POWER.frost[s.frost],'frost');
          }
          T.cast(this,'frost',z,r,POWER.frost[s.frost]);
          this.augment('frost',z,POWER.frost[s.frost],r);
          if(this.evos.has('glacier'))this.blast(z,r,72,'shard');
        }
      }
      for(let i=0;i<(this.evos.has('fleet')?4:this.evos.has('wing')?3:Math.min(2,s.drone));i++){
        this.droneCD[i]-=dt;
        if(this.droneCD[i]<=0&&(z=this.target(true))){
          this.emit('beam',{z,side:[-1,1,2,3][i]});
          if(i>=2)this.blast(z,82,s.drone>=4?76:46,'drone');
          else this.damage(z,POWER.drone[s.drone],'drone');
          if(i===0)this.augment('drone',z,POWER.drone[s.drone]);
          this.droneCD[i]=(i>=2?.86:[0,.52,.48,.36,.31,.28,.26][s.drone])*this.droneRate*this.skillCdRate;
        }
      }
      this.check();
    }
  }
  return {Game,F,D,R,N,lootRolls,POWER,W,H,GATE,ENTRY,LINE,inRange,WAVES,ENEMY,SKILLS,SUPPLY,makeRandom,FORCE,RELOAD,SONIC,health};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Harbor;
