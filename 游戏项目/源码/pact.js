// 双星协战。独立角色只有经验、星数、已佩戴的信物序号。技能强度和羁绊都从阵容推导。
const Pact=(()=>{
'use strict';
const slots=[
 [['潮汐罗盘','雾笛冷却缩短','秒',.5,'horn','wave'],['远航哨','每波开始时额外减少雾笛冷却','秒',1.5,'wind','horn']],
 [['匠心扳手','双塔脉冲间隔缩短','%',5,'tempo','gear'],['熔炉之心','每波开始时修复防线','点',6,'weld','shield']],
 [['青藤药匣','每波额外获得护盾','点',9,'care','plus'],['复苏花','每局首次致命伤后恢复','点耐久',40,'life','sun']],
 [['红隼目镜','锁定目标时增伤','%',9,'lock','mark'],['追迹腕表','对首领伤害增加','%',5,'seek','skull']],
 [['群星棱镜','融合技伤害增加','%',12,'lens','rift'],['谐振环','融合技冷却缩短','%',6,'tune','link']],
 [['引航灯','队长技冷却缩短','秒',1.5,'flare','beacon'],['晨曦钟','全队主攻伤害增加','%',4,'bell','crown']]
].map(row=>row.map(([name,desc,unit,value,key,icon])=>({name,desc,unit,value,key,icon})));
const pairs=[
 ['01','潮汐船坞','冲退前排，修复 10 耐久','wave',108,130],
 ['02','绿洲回响','减速前排 2 秒，获得 16 护盾','bloom',92,144],
 ['03','破雾追踪','照亮潜行者 4 秒，击碎目标区晶甲','sight',137,138],
 ['04','离子潮','导电潮水定身范围内敌人 1 秒','spark',128,146],
 ['05','归航灯阵','照射最强目标，雾笛冷却缩短 2 秒','halo',198,96],
 ['12','不落方舟','修复 14 耐久并获得 12 护盾','bloom',84,111],
 ['13','赤焰封锁','前排燃烧 2 秒，每次灼烧造成 22 伤害','forge',95,126],
 ['14','熔核磁场','吸附目标区敌人 1.6 秒，双塔冷却缩短 1 秒','spark',117,151],
 ['15','日轮要塞','获得 12 护盾，最强目标额外受到 100 伤害','halo',141,118],
 ['23','生命标记','前排定身 0.8 秒，每命中一体修复 2 耐久，最多 14','sight',111,132],
 ['24','翠星复苏','减速 2.5 秒，每命中一体获得 3 护盾，最多 21','bloom',108,155],
 ['25','长明颂','修复 8 耐久，队长技冷却缩短 2 秒','halo',126,137],
 ['34','电磁猎场','击碎晶甲，对区域内变异体追加 80 伤害','spark',145,118],
 ['35','极昼追猎','追击最强目标，首领额外受到 190 伤害','sight',174,96],
 ['45','超新星','引力场聚拢 2 秒，留下 2 秒火海，每次灼烧造成 18 伤害','forge',128,132]
].map(([key,name,desc,shape,base,r])=>({key,name,desc,shape,base,r,icon:'link',color:'#ffde85'}));
const gates=[2,5,10,16,24],cap=30;
const threshold=lv=>(lv-1)*(85+5*(lv-1)),limit=threshold(cap);
const level=xp=>Math.min(cap,1+Math.floor((Math.sqrt(7225+20*xp)-85)/10));
const fresh=()=>({xp:Array(6).fill(0),stars:Array(6).fill(0),trinkets:Array(6).fill(0),books:0});
const int=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
function parse(obj,d){
  const a=fresh(),exists=id=>d.staff.includes(id);
  if(obj===undefined){
    a.books=d.stars.filter(Boolean).length;
    a.xp=d.watch.service.map(n=>Math.min(limit,n*100));return a
  }
  if(!obj||!int(obj.books,9999999))throw Error('训练日志无效');
  a.books=obj.books;
  for(const [k,bound] of [['xp',limit],['stars',5],['trinkets',2]]){
    const row=obj[k];
    if(!Array.isArray(row)||row.length!==6||row.some((v,i)=>!int(v,bound)||v&&!exists(i)))throw Error('英雄记录无效');
    a[k]=[...row]
  }
  for(const [i,s] of a.stars.entries())if(s&&level(a.xp[i])<gates[s-1]||a.trinkets[i]===2&&s<2)throw Error('英雄星数和等级不符');
  return a
}
function sheet(d,id){
  const a=d.pact,xp=a.xp[id],lv=level(xp),stars=a.stars[id],next=gates[stars];
  const wearing=a.trinkets[id],tier=stars>=5?3:stars>=3?2:1;
  const item=slots[id][wearing-1];
  return {xp,lv,stars,next,wearing,item,tier,ready:lv>=next,
    progress:lv===cap?1:(xp-threshold(lv))/(threshold(lv+1)-threshold(lv)),
    rest:lv===cap?0:threshold(lv+1)-xp,bonus:(lv-1)*.5+stars*2}
}
function train(d,id,action){
  if(!d.staff.includes(id))return false;
  const p=sheet(d,id),a=d.pact;
  if(action==='read'&&a.books>0&&p.lv<cap){
    const xp=Math.min(50,limit-p.xp);a.books--;a.xp[id]+=xp;return '经验 +'+xp+'　·　Lv.'+level(a.xp[id])
  }
  if(action==='star'&&p.ready){
    a.stars[id]++;return ['','一星 · 角色加成提高','二星 · 第二件专属已解锁','三星 · 专属升至Ⅱ阶','四星 · 角色加成提高','五星 · 专属升至Ⅲ阶'][p.stars+1]
  }
  if(action==='a'||action==='b'&&p.stars>=2){
    const slot=action==='a'?1:2;
    a.trinkets[id]=slot===p.wearing?0:slot;return (a.trinkets[id]?'已佩戴':'已卸下')+slots[id][slot-1].name
  }
  return false
}
function settle(d,g,pay){
  if(!pay)return null;
  const win=g.status==='won',endless=g.event==='depth';
  const amount=endless?Math.min(200,20*Math.floor(g.passed/5)):win?g.event==='king'?150:g.hunt?120:100:Math.floor(g.wonWaves/5)*15;
  const books=Number(win||endless&&g.passed>=15);
  d.pact.books=Math.min(9999999,d.pact.books+books);
  const raised=[];
  if(amount)for(const id of d.team){
    const a=d.pact,lv=level(a.xp[id]),gain=Math.min(amount,limit-a.xp[id]);a.xp[id]+=gain;
    if(gain)raised.push({id,gain,before:lv,after:level(a.xp[id])})
  }
  pay.training={raised,books};return pay
}
function join(first,second){
  const key=first<second?''+first+second:''+second+first;
  return pairs.find(p=>p.key===key)
}
const tiers=[3,6,10];
const rank=total=>tiers.filter(n=>total>=n).length;
function build(d){
  const [first,second]=d.team,seats=d.team.map(i=>sheet(d,i));
  const team=join(first,second),stats=Object.fromEntries(slots.flat().map(s=>[s.key,0]));
  for(const p of seats)if(p.item)stats[p.item.key]=p.item.value*p.tier;
  const total=seats.reduce((sum,p)=>sum+p.stars,0);
  const tier=rank(total);
  return {team,seats,tier,total,stats,cd:3,period:14,casts:0,actors:[first,second],
    main:seats[0]?.bonus||0,post:seats[1]?.bonus||0,hero:seats[0]?.bonus||0}
}
function wave(g){
  const a=g.pact.stats;
  if(a.wind)g.cd=Math.max(0,g.cd-a.wind);
  if(a.weld)g.healWall(a.weld,true);
  if(a.care)g.shield=Math.max(g.shield,Math.min(160,g.shield+a.care))
}
function scale(g,key,boss){
  const p=g.pact,s=p.stats;
  let plus=key==='main'||key==='splash'?p.main:key==='post'||key==='towerSun'?p.post:key==='hero'?p.hero:0;
  if(key==='bond')plus+=p.tier*15;
  if(['hail','orbit','abyss','thaw','net','solar','plasma','squall','rime','glaze','graviton'].includes(key))plus+=s.lens;
  // 专属增幅按当前伤害计算，和英雄基础成长分别相乘。
  const bell=key==='main'||key==='splash'?s.bell:0;
  let bondGrowth=1;
  if(key==='bond'){
    const lvSum=p.seats.reduce((sum,a)=>sum+(a?.lv||1),0);
    bondGrowth=(1+lvSum*.055)*(1+(g.level||0)*.11)
  }
  return (1+plus/100)*(1+bell/100)*(boss?1+s.seek/100:1)*bondGrowth
}
function step(g,dt){
  const state=g.pact,q=state.team;
  if(!q||(state.cd=Math.max(0,state.cd-dt))>0)return;
  const k=q.key,z=['05','15','35'].includes(k)?g.strongest():g.target(true);
  if(!z)return;
  state.cd=state.period;state.casts++;state.last=g.clock;
  const list=g.active().filter(t=>t.hp>0&&Math.hypot(t.x-z.x,t.y-z.y)<=q.r);
  const summary={
    '01':'击退＋维修','02':'减速＋护盾','03':'显形破甲','04':'导电定身','05':'追强敌 · 雾笛加速',
    '12':'维修＋护盾','13':'封路燃烧','14':'聚怪 · 双塔加速','15':'强袭＋护盾','23':'定身＋汲取',
    '24':'减速＋汲取护盾','25':'维修 · 队长技加速','34':'破甲＋变异增伤','35':'追击 · 首领增伤','45':'聚怪焚烧'
  }[k];
  state.targets=(state.targets||0)+list.length;
  state.summary=summary;
  const beforeHp=g.hp,beforeShield=g.shield;
  g.emit('duet',{q,z,summary,actors:state.actors,tier:state.tier});
  const mend=v=>g.healWall(v,true),guard=v=>g.shield=Math.max(g.shield,Math.min(160,g.shield+v));
  if(k==='01')mend(10);
  if(k==='02')guard(16);
  if(k==='03')for(const t of g.active())if(t.kind==='c'){t.reveal=Math.max(4,t.reveal);t.hidden=false}
  if(k==='05')g.cd=Math.max(0,g.cd-2);
  if(k==='12'){mend(14);guard(12)}
  if(k==='13'||k==='45')g.zone('fire',z,q.r,2,k==='13'?22:18,'bond');
  if(k==='14'||k==='45')g.zone('rift',z,q.r,k==='14'?1.6:2,0,'bond');
  if(k==='14')g.pulseCD=Math.max(0,g.pulseCD-1);
  if(k==='15')guard(12);
  if(k==='23')mend(Math.min(14,list.length*2));
  if(k==='24')guard(Math.min(21,list.length*3));
  if(k==='25'){mend(8);g.heroCD=Math.max(0,g.heroCD-2)}
  state.healed=(state.healed||0)+g.hp-beforeHp;
  state.shielded=(state.shielded||0)+g.shield-beforeShield;
  for(const t of list){
    if(k==='01')t.kick=Math.max(t.kick,t.kind==='b'?47:360);
    if(k==='02'||k==='24')g.control(t,'bond',0,k==='02'?2:2.5);
    if(k==='04'||k==='23')g.control(t,'bond',k==='04'?1:.8);
    if((k==='03'||k==='34')&&t.shell){t.shell=false;g.emit('crack',{z:t})}
    const extra=k==='15'&&t===z?100:k==='34'&&'vcsmuk'.includes(t.kind)?80:k==='35'&&t.kind==='b'?190:0;
    g.damage(t,q.base+extra,'bond')
  }
}
return {fresh,parse,level,threshold,cap,limit,slots,gates,tiers,rank,pairs,join,sheet,build,train,settle,wave,scale,step}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Pact;
