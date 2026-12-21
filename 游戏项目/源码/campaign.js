/* 战役表、营地与档案。所有可持久化的内容都从这里进出。 */
const Voyage=(()=>{
  'use strict';
  const X=typeof module!=='undefined'&&module.exports?require('./expedition.js'):Expedition;
  const B=typeof module!=='undefined'&&module.exports?require('./abyss.js'):Abyss;
  const lootKit=typeof module!=='undefined'&&module.exports?require('./vault.js'):Vault;
  const A=typeof module!=='undefined'&&module.exports?require('./awakening.js'):Awakening;
  const W=typeof module!=='undefined'&&module.exports?require('./watch.js'):Watch;
  const T=typeof module!=='undefined'&&module.exports?require('./tides.js'):Tides;
  const K=typeof module!=='undefined'&&module.exports?require('./tactics.js'):Tactics;
  const C=typeof module!=='undefined'&&module.exports?require('./contracts.js'):Contracts;
  const P=typeof module!=='undefined'&&module.exports?require('./pact.js'):Pact;
  const route=[
    {name:'西堤码头',code:'PIER',boss:'沉船长',place:'第七港区',tint:'#72dfdb',
      order:'守住登船口，掩护最后一班渡轮离港。',ending:'渡轮驶出雾港。船上的工程师接到了白塔医院的求救信号。',
      tactic:'沉船长半血时会呼来疾行者，留一次雾笛。',specials:'rt', adds:'rrrrr',power:1,speed:1,
      waves:[
        ['潮水退去',2.25,'wwwwwww ww www ww www ww'],
        ['疾行者出没',2.1,'wwwrww rww wwwr wrw wrrw www rwrw'],
        ['重压来袭',2.2,'twwwwtw wwwr rwtw wwrww wtww wwrr wtww rwrw'],
        ['尸潮涌入',1.98,'wwrwtwww wwwwr wrwrt wwwwrwrw trwwt wwrww wrrww twrwwwwr rrwwr'],
        ['沉船长登岸',2.1,'wbwwtw wwrw twwrwrww wwrw rwrw wtwwrwtw wrrw wwtww rwrwwwr']
      ]},
    {name:'白塔医院',code:'WARD',boss:'缝合院长',place:'急诊通道',tint:'#96f5ba',
      order:'守住急诊通道，让被困的医护带着血清撤出。',ending:'血清装上了车。旧城里，一列满载幸存者的大巴正在等你。',
      tactic:'先点绿色的愈合者。橙色胀爆者倒下时能炸伤身边的尸群。',specials:'mv', adds:'mrrwm',power:1.2,speed:1.05,
      waves:[
        ['急诊铃声',2.2,'wwwwwww wwv wrw www www wvw'],
        ['愈合者现身',2.1,'wwmwww wwr wwwv rww wwvm wwrw wvrw'],
        ['隔离区破口',2.13,'twwvwwm wrww twmw wvrww wtww wvwr vtmw rwrw'],
        ['人满为患',2,'wwvmtwww wwwwv wrwrt mwvwwrw trwvt wwrmw vrrww twmvwwwr rrwvr'],
        ['缝合院长',2,'wbwwtm wwvw twwmwrww wwrw rwvw mtwwrwtw wvrw wmtww rwrvwwr']
      ]},
    {name:'灰烬街区',code:'ASH',boss:'焦土巨像',place:'环城高架',tint:'#ffab65',
      order:'清出一条上桥的路，护送幸存者车队穿过火场。',ending:'车队平安过桥。最后一辆车带回了地下实验室的门禁卡。',
      tactic:'紫色分裂者倒下后会分成两只幼体。尽量让它们在远处散开。',specials:'sv',adds:'svrvs',power:1.5,speed:1.09,
      waves:[
        ['余烬未熄',2.15,'wwwwwww wws www rww wwv wwr'],
        ['一分为二',2.05,'wwwrsw rww wvwr wsw wvrw wws rwvw'],
        ['车队受困',2.04,'twswwvw wwwr rwts wwrww wtmw wsrr wtvw rwrw'],
        ['灰烬风暴',1.96,'wwrwswww wsvwr wrwrt wvwwrwsw trwwv wwrww wrrsw twswwvwr rrwws'],
        ['焦土巨像',2.03,'wbwwts wsrv twwrvrww wmrr rwsv wtwwrwvw wrrw wtsww rwrwvsr']
      ]},
    {name:'地下实验室',code:'LAB',boss:'零号样本',place:'封存大厅',tint:'#bca8ff',
      order:'守住十五波尸潮，等研究员取回灯塔的应急电芯。',ending:'电芯已经接通。海面传来三短三长的求救声，北岬灯塔仍在黑暗中。',
      tactic:'点击半透明的潜行者可锁定它。雾笛能让全场潜行者暂时显形。',specials:'cu',adds:'ccucc',power:1.65,speed:1.1,
      waves:[
        ['暗影掠过',2.2,'wwwwcww www wrw cww wwv wwc'],
        ['呼唤同类',2.14,'wwwuww wwc wwcr wwv urww wws rwcw'],
        ['电力中断',2.08,'twwucww wcwr rwtw wwcmw wtww wurr wtsw rcwv'],
        ['培养舱泄漏',2,'wwcwtwsw wwwur wrwrt wwuwrwrw tcwwm wwrsw wccww twrwwwvr rrwwu'],
        ['零号样本',2.05,'wbuwtw wwrc twwrwrvw wwrw rcru wtwwrwtw wcrw wmtww rcrwwsr']
      ]},
    {name:'北岬灯塔',code:'LIGHT',boss:'噬光者',place:'北岬主灯室',tint:'#ffe584',
      order:'守住灯塔的主电缆，给海上失联的船只指明归航方向。',ending:'灯光刺破了海雾。一艘、两艘、三艘……无线电里终于传来回声。雾港全线恢复通航。',
      tactic:'噬光者半血会召来变异群。先清愈合者，注意两侧潜行者。',specials:'vmcsu',adds:'cumsrvc',power:1.84,speed:1.12,
      waves:[
        ['暗礁来客',2.2,'wwwvwww wws wwr wwc wvw wrsw'],
        ['守灯人求救',2.1,'wsmrww rww wucv wrw wrrw wwc rvrw'],
        ['围塔',2.1,'twswwtw wvcr rmtw uwrcw wtsw wvrr wtuw rwrm'],
        ['风暴中心',1.96,'wsrwtwmw wwucr wrcrt wwswrvrw trwum wvrww vrrcw twrwswvr rrwmr'],
        ['最后的长夜',2.04,'wbuwtm wwrc twwrvrws uwcw rvrw wtwwrwtm swrw wmtwc rwrwwur']
      ]}
  ];
  const DAY=10, LAST=15;
  // 每站前五组按出场顺序分为两波，主线首领分别在第十波和第十五波登场。
  const subtitles=['暗流','紧急封锁','两面夹击','浓雾压境','决战前夜'];
  const nightTitles=['红月升起','潮汐逆转','破阵先锋','深渊回声','潮王降临'];
  for(const a of route){
    a.waves=a.waves.flatMap(([title,gap,raw],i)=>{
      const list=raw.split(' '),half=Math.ceil(list.length/2);
      if(i===4)[list[0],list[half]]=[list[half],list[0]];
      return [{title:i===4?subtitles[i]:title,gap,groups:list.slice(0,half)},
              {title:i===4?title:subtitles[i],gap,groups:list.slice(half)}]
    });
    const [x,y]=a.specials.length>2?'cu':a.specials;
    const formations=[
      'rwrwwrww wxwry rrwty twrwxy rwrrwwr',
      'kwwwwxrw yrxwwt rwyywwy txwrwr wrwtxwwr',
      'xkwtxtwy twrytw ryrwrrwx ktwwry wrxwtwyr',
      'kyrwxwty rrxwwrrx rwtxrwk xyywrwwt trrwxtwr ywwrwrr' ,
      'wbwxkwy rrrwyww xytwwwrr kwrywwxt wxrrtyw rwtyrrw'
    ];
    a.waves.push(...formations.map((raw,i)=>({title:nightTitles[i],gap:1.95-i*.075,
      groups:raw.replaceAll('x',x).replaceAll('y',y).split(' ')})));
  }
  const tiers=[
    {name:'红潮',scale:1,tip:'标准强度 · 第 11 波开放终极进化'},
    {name:'怒涛',scale:T.firstScale(1,false,true),tip:'白天生命 +46% · 奇数波精英 · 夜战零件 +50%' },
    {name:'极夜',scale:T.firstScale(2,false,true),tip:'白天生命 +102% · 每波精英 · 夜战零件翻倍'}
  ];
  function nightReward(i,cleared,tier,initial){
    const won=cleared===5;
    const parts=Math.floor((cleared*(10+2*i)+(won?30:0))*(1+tier*.5))+(initial?60:0);
    const chips=Math.floor(cleared/2)+(won?1+tier*2:0)+(initial?3:0);
    return {parts,chips}
  }
  const towers=[
    {name:'电涌',icon:'bolt',color:'#69eefe',at:1,desc:'多连 2 个目标，电流伤害提高 20%。'},
    {name:'霜环',icon:'snow',color:'#9affcf',at:3,desc:'命中附带 2 秒冰冻减速，可触发碎冰连爆。'},
    {name:'日蚀',icon:'sun',color:'#ff9861',at:5,desc:'集中照射最强的敌人，额外造成 3.2 倍塔伤。'}
  ];
  const beyond=n=>Math.max(0,n-6),classic=n=>Math.min(n,6);
  const wallHP=n=>24*classic(n)+8*beyond(n),powerAmp=n=>7*classic(n)+1.5*beyond(n),aimAmp=n=>10*classic(n)+2*beyond(n);
  const extraCosts={parts:[280,360,450,550,670,800,940,1090,1250,1420,1600,1800,2020,2260],chips:[14,17,21,25,30,36,43,51,60,70,81,93,106,120]};
  const towerStats=n=>({targets:1+Math.ceil(classic(n)*1.3)+Math.floor(beyond(n)/5),damage:[0,24,30,36,46,58,72][classic(n)]+beyond(n)*4,cd:+([0,5.2,5.2,5.0,4.6,4.2,3.8][classic(n)]-.04*beyond(n)).toFixed(2)});
  const slowRate=[0,.12,.18,.24,.29,.34,.38,...Array.from({length:14},(_,i)=>.38+(i+1)*.005)];
  function setTower(d,i){
    if(!Number.isInteger(i)||!towers[i]||d.up.post<towers[i].at)return false;
    d.tower=i;return true
  }
  const crew=[
    ['江澜','领航员','补给调度','每局多一次更换补给的机会。','#69dfea'],
    ['秦叔','工程师','现场检修','防线耐久上限增加 20。每波结束后修复 8 点。','#ffb156'],
    ['沈青','急救员','紧急庇护','每波开场获得 14 点护盾，挡住最先受到的伤害。','#70e6aa'],
    ['阿烁','搜救员','热成像','潜行者无法隐身，对特殊变异体的伤害提高 25%。','#ff866c'],
    ['顾星','研究员','超导核心','电弧、冰潮、无人机、陨石、漩涡及其进化伤害提高 30%。','#c6a2ff'],
    ['唐梨','守灯人','回声定位','每次拉响雾笛，2 秒后自动追加一道扇形冲击。','#ffdf8c']
  ].map(([name,job,title,desc,color],i)=>({name,job,title,desc,color,i}));
  const mods=[
    ['标准电芯','每次出发，防线耐久上限增加 10。','shield'],
    ['蓄能线圈','主攻击每 5 次会追加一次等量伤害。','bolt'],
    ['冷凝器','冰潮和减速带的减速效果更强。','snow'],
    ['日冕晶体','对首领造成的伤害提高 25% 起（随品质提升）。','burst'],
    ['应急电源','防线濒临失守时恢复 70 耐久，每局一次。','plus'],
    ['北岬信标','开局拥有一级连锁电弧，仍可正常领取补给。','beacon']
  ].map(([name,desc,icon],i)=>({name,desc,icon,i}));
  const echoCut=v=>+([0,.8,1.5,2.1,2.6,3,3.4][classic(v)]+.05*beyond(v)).toFixed(1);
  const lab={
    wall:{name:'防波闸门',desc:'耐久上限',icon:'shield',cost:[42,70,110,126,155,185],stat:v=>'+'+wallHP(v)+' 点'},
    strip:{name:'减速带',desc:'区域减速',icon:'wave',cost:[48,78,115,135,165,195],stat:v=>+(100*slowRate[v]).toFixed(1)+'%'},
    post:{name:'脉冲塔',desc:'辅助脉冲 · 控场破阵',icon:'beacon',cost:[30,48,65,78,92,112],stat:v=>{
      const t=towerStats(v);return v?t.damage+' 伤害 × '+t.targets+' 体 / '+t.cd+' 秒':'未建造'
    }},
    power:{name:'光能增幅',desc:'主攻击和余震伤害',icon:'up',cost:[2,4,6,8,10,12],stat:v=>'+'+powerAmp(v)+'%'},
    echo:{name:'声波调校',desc:'雾笛冷却',icon:'horn',cost:[2,3,5,6,8,10],stat:v=>'−'+echoCut(v)+' 秒'},
    focus:{name:'追踪算法',desc:'手动锁定增伤',icon:'mark',cost:[1,3,4,5,7,9],stat:v=>'+'+aimAmp(v)+'%'}
  };
  for(const [i,[k,a]] of Object.entries(lab).entries()){
    a.currency=i<3?'parts':'chips';
    a.cost.push(...(k==='post'?extraCosts.parts.map(v=>Math.round(v*.5)):extraCosts[a.currency]))
  }
  // 只在营地重调时取随机数，候选和消耗一起写档，读档不重新抽取。
  const perks={
    post:[['post','脉冲伤害','%',3],['tempo','脉冲冷却缩短','%',2],['extra','脉冲目标',' 个',1]],
    wall:[['hp','防线耐久',' 点',10],['shield','出战护盾',' 点',6],['repair','每波结束修复',' 点',2]],
    strip:[['length','减速带延长','',10],['slow','区域减速','%',1],['trap','区域内增伤','%',3]],
    power:[['main','主攻伤害','%',3],['meteor','火雨伤害','%',4],['boss','首领伤害','%',2]],
    echo:[['horn','雾笛伤害','%',5],['push','雾笛击退','%',4],['frost','冰潮伤害','%',4]],
    focus:[['drone','机群伤害','%',4],['arc','雷电伤害','%',4],['rift','漩涡伤害','%',4]]
  };
  const grade=n=>Number(n>=6)+Number(n>=12)+Number(n>=18)+Number(n>=20);
  function perk(d,k,idx=d.tuning?.[k]?.now){
    if(idx==null||!grade(d.up[k]))return null;
    const [id,label,unit,amount]=perks[k][idx],v=amount*grade(d.up[k]);
    return {id,v,name:label+' +'+v+unit}
  }
  function bonuses(d){
    const b=Object.fromEntries(Object.values(perks).flat().map(([k])=>[k,0]));
    for(const k in perks){const a=perk(d,k);if(a)b[a.id]=a.v}
    return b
  }
  function fee(d,k){return d.tuning?.[k]?.now==null?0:(lab[k].currency==='parts'?95:4)*grade(d.up[k])}
  function tune(d,k,rng=Math.random){
    if(!Object.hasOwn(perks,k)||!grade(d.up[k])||d.tuning?.[k]?.next!=null)return false;
    const item=lab[k],cost=fee(d,k),now=d.tuning?.[k]?.now;
    if(d[item.currency]<cost)return false;
    const pool=[0,1,2].filter(i=>i!==now),next=pool[Math.floor(rng()*pool.length)];
    if(next==null)return false;
    d[item.currency]-=cost;d.tuning??={};d.tuning[k]=now==null?{now:next}:{now,next};return true
  }
  function decide(d,k,accept){
    const a=d.tuning?.[k];if(!Object.hasOwn(perks,k)||a?.next==null||typeof accept!=='boolean')return false;
    if(accept)a.now=a.next;delete a.next;return true
  }
  const tuning={perk,bonuses,grade,fee,tune,decide};
  const evolutions={
    storm:{name:'风暴之眼',needs:{arc:2,rapid:1},desc:'每 3 次电弧引来落雷，劈中目标和周围尸群。',icon:'bolt',color:'#79ceff'},
    shard:{name:'碎冰连爆',needs:{frost:2,splash:1},desc:'击退受冻敌人时冰晶炸裂，伤害并减速周围目标。',icon:'snow',color:'#86ffe5'},
    wing:{name:'蜂群矩阵',needs:{drone:2,boost:1},desc:'第三架无人机加入，定期向前排释放范围冲击。',icon:'drone',color:'#ffdf83'},
    tide:{name:'回音壁',needs:{siren:2,fix:1},desc:'鸣笛额外造成 45 点伤害并获得 24 护盾，上限 160 点。',icon:'horn',color:'#e5acff'},
    flame:{name:'熔岩余烬',needs:{meteor:2,boost:1},desc:'陨石留下火海，持续灼烧途经的尸群。',icon:'sun',color:'#ff9452'},
    void:{name:'坍缩核心',needs:{rift:2,splash:1},desc:'漩涡消失时坍缩，造成 100 点范围伤害，对首领额外增伤 45%。',icon:'rift',color:'#cc9bff'}
  };
  for(const [id,base,name,desc] of [
    ['tempest','storm','九霄雷暴','每 2 次电弧发动双重落雷，第二道追击血量最高的敌人。'],
    ['glacier','shard','极昼冰川','冰潮掀起第二轮冰爆，连爆半径和伤害提高。'],
    ['fleet','wing','金翼舰队','第四架无人机加入，两架重型机轮流释放范围冲击。'],
    ['aurora','tide','极光穹顶','每次鸣笛获得 45 护盾并追加一次极光冲击，护盾上限 160。'],
    ['nova','flame','双日焚海','每轮落下两颗陨石，火海伤害翻倍。'],
    ['singularity','void','深空奇点','坍缩伤害增至 236，拉扯期间持续吞噬敌人的生命。']
  ]){
    const parent=evolutions[base],[a,b]=Object.keys(parent.needs);
    evolutions[id]={name,base,desc,needs:{[a]:4,[b]:2},icon:parent.icon,color:parent.color}
  }
  const grades=[
    {name:'普通',color:'#b9cbd3',bonus:0,cost:4,dust:1},
    {name:'精良',color:'#6beeb0',bonus:4,cost:9,dust:2},
    {name:'稀有',color:'#74cfff',bonus:9,cost:18,dust:5},
    {name:'史诗',color:'#cf9bff',bonus:16,cost:35,dust:10},
    {name:'传说',color:'#ffca69',bonus:25,cost:0,dust:20}
  ];
  const commands=[
    {name:'潮汐号令',icon:'wave',cd:24,desc:'全场震退并眩晕 2 秒，重置雾笛。'},
    {name:'钢铁壁垒',icon:'shield',cd:28,desc:'修复 36 耐久，脉冲塔立刻充满，获得 36 护盾。'},
    {name:'生命方舟',icon:'plus',cd:30,desc:'6 秒内每秒修复 9 耐久，溢出的修复转为护盾。'},
    {name:'曙光标记',icon:'mark',cd:23,desc:'照亮全场，击碎晶甲。7 秒内全队伤害提高 32%。'},
    {name:'超导风暴',icon:'bolt',cd:25,desc:'对全场释放 3 轮闪电，每轮伤害随局内等级提升。'},
    {name:'灯塔长明',icon:'beacon',cd:27,desc:'照射最强敌人 6 次，对首领造成双倍伤害并打断蓄力。'}
  ];
  const fusions={
    hail:{name:'霜雷共鸣',pair:['arc','frost'],cd:4.8,color:'#77f9ff',icon:'snow',desc:'雷环冻结前排 1.2 秒，造成 96 点范围伤害。'},
    orbit:{name:'日轮巡航',pair:['drone','meteor'],cd:3.8,color:'#ffb255',icon:'sun',desc:'轨道光柱轰击最强目标并灼烧 2 秒，对首领额外造成 280 点伤害。'},
    abyss:{name:'深渊回响',pair:['rift','siren'],cd:5.6,color:'#d7a3ff',icon:'rift',desc:'漩涡吞噬前排，雾笛冷却缩短 2.5 秒。'},
    thaw:{name:'冰火新星',pair:['frost','meteor'],cd:5.2,color:'#ff8c86',icon:'burst',desc:'冰火双环扫过目标区，对受冻敌人造成双倍伤害。'},
    net:{name:'蜂巢电网',pair:['drone','arc'],cd:3.9,color:'#9de5ff',icon:'drone',desc:'电网连击最多 9 个目标，短暂定身并破除晶甲，对首领与破甲目标追加伤害。'},
    solar:{name:'坠星黑洞',pair:['rift','meteor'],cd:5,color:'#fc89c5',icon:'sun',desc:'牵引尸群并留下灼热区域，持续 2.8 秒。'},
    plasma:{name:'熔雷过载',pair:['arc','meteor'],cd:4.2,color:'#ff9d78',icon:'bolt',desc:'引爆雷火环造成 140 范围伤害（灼烧目标 205）、眩晕并留下 2 秒火海。'},
    squall:{name:'雷鸣怒涛',pair:['arc','siren'],cd:5,color:'#82dfff',icon:'wave',desc:'导电声浪击退前排并击碎晶甲，造成 118 伤害并缩短雾笛冷却 1.2 秒。'},
    rime:{name:'寒渊冰井',pair:['frost','rift'],cd:5.2,color:'#8bf5ff',icon:'snow',desc:'寒冰引力场牵引 1.8 秒并冻结 0.9 秒，对受冻目标追加伤害。'},
    glaze:{name:'冰汐壁垒',pair:['frost','siren'],cd:5.4,color:'#80ffea',icon:'shield',desc:'霜潮震退并减速前排 2.4 秒，造成 86 伤害并补充 16 点护盾。'},
    graviton:{name:'引力截击',pair:['drone','rift'],cd:4.6,color:'#e5beff',icon:'drone',desc:'漩涡聚拢前排 1.5 秒，僚机齐射重创区域内最强目标。'}
  };
  function gearInfo(id,q){
    return [
      '耐久上限 +'+(10+q*12)+' 点。',
      '主攻击每 5 次追加 '+(100+q*30)+'% 伤害。',
      '冰潮减速 '+(60+q*3)+'%，减速带额外减速 '+(8+q*2)+'%。',
      '对首领造成的伤害提高 '+(25+q*8)+'%。',
      '濒临失守时恢复 '+(70+q*30)+' 点耐久，每局一次。',
      '开局连锁电弧 '+(q>=3?2:1)+' 级，电弧伤害额外 +'+(q*10)+'%。'
    ][id]
  }
  function forge(d,id){
    if(!Number.isInteger(id)||id<0||id>=mods.length||id>progress(d))return false;
    const cost=grades[d.quality[id]].cost;
    if(!cost||d.dust<cost)return false;
    d.dust-=cost;d.quality[id]++;return true
  }
  function lead(d,id){
    if(!d.team.includes(id))return false;
    d.team=[id,...d.team.filter(i=>i!==id)];return true
  }
  const hunts=[
    ['破浪者','沉船长的分身', '狂潮', '半血后额外召来晶甲卫。'],
    ['白塔疫医','缝合院长的分身','再生','每次冲击恢复首领 12% 生命。'],
    ['熔心巨兽','焦土巨像的分身','焦灼','冲击额外扣除 35 耐久。'],
    ['深潜猎手','零号样本的分身','裂隙','冲击召来潜行者和唤群者。'],
    ['长夜之主','噬光者的分身','日蚀','蓄力期间吸收 72% 伤害，鸣笛可打断。']
  ].map(([name,echo,trait,tip])=>({name,echo,trait,tip}));
  X.extend(route,hunts);
  function allowed(d,i,hunt,tier){
    if(!validId(i,route.length-1)||i>progress(d)||!validId(tier,tiers.length-1))return false;
    return hunt?!!d.stars[i]&&tier<=d.hunts[i]:tier<=d.ranks[i]
  }
  function maxHp(d){return 120+progress(d)*3+wallHP(d.up.wall)+(perk(d,'wall')?.id==='hp'?perk(d,'wall').v:0)+(d.team.includes(1)?20:0)+(d.mod===0?10+12*d.quality[0]:0)}
  // 宝箱跟随首领掉落，独立随机流，战斗结束时一次性入库。
  function receive(d,g,box,firstClear,star=2,boost=0){
    const cap=Math.min(mods.length-1,progress(d)-Number(firstClear)),last=box===LAST;
    const id=last&&firstClear&&g.area+1<mods.length?g.area+1:Math.floor(g.dropRandom()*(cap+1));
    const starMult=star===1?.7:star===3?1.35:1;
    const roll=g.dropRandom(),rarity=Math.min(.78,(g.hunt ? .18+.05*g.tier : .06+.03*g.tier)*starMult+boost);
    let q=roll<rarity*.18?4:roll<rarity?3:roll<rarity+.27?2:roll<.84?1:0;
    if(last)q=Math.max(q,g.hunt?2:1);
    if(last&&firstClear)q=Math.max(q,2);
    if(d.pity>=5)q=Math.max(q,3);
    d.pity=q>=3?0:d.pity+1;
    const raised=q>d.quality[id],dust=raised?1:grades[q].dust;
    if(raised)d.quality[id]=q;
    d.dust=count(d.dust+dust);return {id,q,box,dust,raised}
  }
  const SWEEP_FREE=3;
  const KEY='fogport.ferry.5', V4='fogport.ferry.4', PREVIOUS='fogport.ferry.3', EARLY='fogport.ferry.2', OLD='fogport.ferry.1';
  const count=(v,n=9999999)=>Number.isInteger(v)?Math.max(0,Math.min(v,n)):0;
  const first=i=>({parts:70+i*20,chips:3+i});
  function fresh(){
    return {version:5,paths:T.fresh(),tactics:K.fresh(),contracts:C.fresh(),pact:P.fresh(),watch:W.fresh(),attune:A.fresh(),vault:lootKit.fresh(route.length),drill:0,spec:X.empty(),dust:0,pity:0,quality:mods.map(()=>0),hunts:route.map(()=>0),fused:[],recent:[],nights:route.map(()=>0),ranks:route.map(()=>0),tower:0,best:0,won:0,audio:true,parts:0,chips:0,tickets:0,sweeps:route.map(()=>0),abyssSweeps:Array(30).fill(0),team:[0],mod:0,staff:[0],found:[],
      stars:route.map(()=>0),records:route.map(()=>0),up:Object.fromEntries(Object.keys(lab).map(k=>[k,0]))}
  }
  function progress(d){let n=d.stars.findIndex(x=>!x);return n<0?route.length:n}
  function migrate(old={}){
    const d=fresh();d.best=count(old.best);d.records[0]=d.best;d.won=count(old.won);d.audio=old.audio!==false;
    if(d.won){d.stars[0]=1;Object.assign(d,first(0))}
    return d
  }
  const validId=(i,last)=>Number.isInteger(i)&&i>=0&&i<=last;
  function parse(raw){
    const x=JSON.parse(raw),d=fresh();
    const size=x?.version===5?route.length:5;
    if(![2,3,4,5].includes(x?.version)||!Array.isArray(x.stars)||x.stars.length!==size||
       !Array.isArray(x.records)||x.records.length!==size||!Array.isArray(x.staff)||!Array.isArray(x.team)||!Array.isArray(x.found)||
       !x.up||typeof x.audio!=='boolean')throw Error('存档格式不符');
    let locked=false;
    for(let i=0;i<size;i++){
      if(!validId(x.stars[i],3)||(locked&&x.stars[i]))throw Error('关卡记录不完整');
      d.stars[i]=x.stars[i];d.records[i]=count(x.records[i]);if(!x.stars[i])locked=true;
    }
    const n=progress(d);
    if(x.version>=3){
      if(!Array.isArray(x.nights)||x.nights.length!==size||x.nights.some((v,i)=>!validId(v,5)||v>0&&!d.stars[i]&&!(x.version>=4&&i===n&&v<5)))throw Error('红潮记录无效');
      d.nights=x.nights.concat(Array(route.length-size).fill(0));
      if(!Array.isArray(x.ranks)||x.ranks.length!==size||x.ranks.some((v,i)=>!validId(v,tiers.length)||!!v!==(d.nights[i]===5)))throw Error('夜战难度记录无效');
      d.ranks=x.ranks.concat(Array(route.length-size).fill(0));
      if(x.tower!==0&&!setTower({up:x.up},x.tower))throw Error('塔芯无效');
      d.tower=x.tower;
    }
    if(x.version>=4){
      if(!validId(x.dust,9999999)||!validId(x.pity,5)||
        !Array.isArray(x.quality)||x.quality.length!==mods.length||x.quality.some((v,i)=>!validId(v,4)||i>n&&v>0)||
        !Array.isArray(x.hunts)||x.hunts.length!==size||x.hunts.some((v,i)=>!validId(v,3)||v>0&&!d.stars[i])||
        !Array.isArray(x.fused)||!Array.isArray(x.recent)||x.recent.length>6)throw Error('战利品记录无效');
      d.dust=x.dust;d.pity=x.pity;d.quality=x.quality.slice();d.hunts=x.hunts.concat(Array(route.length-size).fill(0));
      d.fused=[...new Set(x.fused.filter(k=>typeof k==='string'&&Object.hasOwn(fusions,k)))];
      d.recent=x.recent.map(({id,q,box,dust,raised})=>{
        if(!validId(id,Math.min(n,mods.length-1))||!validId(q,4)||![5,10,15].includes(box)||!validId(dust,20)||typeof raised!=='boolean')throw Error('掉落记录无效');
        return {id,q,box,dust,raised}
      })
    }
    for(const k of ['parts','chips','won','best']){if(count(x[k])!==x[k])throw Error('记录数值无效');d[k]=x[k]}
    if(d.won<n||!x.staff.includes(0)||!x.staff.every(id=>validId(id,Math.min(n,crew.length-1)))||x.team.length>2||
      !x.team.every(id=>x.staff.includes(id))||!validId(x.mod,Math.min(n,mods.length-1)))throw Error('小队记录无效');
    for(const k of Object.keys(lab)){
      if(!validId(x.up[k],x.version===2?3:lab[k].cost.length))throw Error('设施等级无效');d.up[k]=x.up[k]
    }
    if(x.version===5){
      d.attune=A.parse(x.attune,n);
      if(x.vault!==undefined)d.vault=lootKit.parse(x.vault,route.length,n);
      if(!validId(x.drill,Math.floor(n/2))||!x.spec||Object.keys(x.spec).length!==Object.keys(X.schools).length)throw Error('训练记录无效');
      d.drill=x.drill;
      for(const k of Object.keys(X.schools)){
        if(!validId(x.spec[k],X.cap))throw Error('专精等级无效');
        d.spec[k]=x.spec[k]
      }
      if(X.growth(d).free<0)throw Error('专精点超出上限')
    }
    d.mod=x.mod;d.team=[...new Set(x.team)];d.staff=[...new Set(x.staff)];d.audio=x.audio;
    if(x.autoCaptain!==undefined&&typeof x.autoCaptain!=='boolean')throw Error('队长设置无效');
    if(x.autoCaptain!==undefined)d.autoCaptain=x.autoCaptain;
    if(x.version===5&&x.tuning!==undefined){
      if(!x.tuning||typeof x.tuning!=='object'||Array.isArray(x.tuning))throw Error('设施词条无效');
      d.tuning={};
      for(const [k,t] of Object.entries(x.tuning)){
        if(!Object.hasOwn(perks,k)||!grade(d.up[k])||!validId(t?.now,2)||Object.keys(t).some(n=>!['now','next'].includes(n))||
           (t.next!==undefined&&(!validId(t.next,2)||t.next===t.now)))throw Error('设施词条无效');
        d.tuning[k]={...t}
      }
    }
    if(x.version===5)d.watch=W.parse(x.watch,n,d.staff);
    d.paths=T.parse(x.version===5?x.paths:undefined);
    d.tactics=K.parse(x.version===5?x.tactics:undefined);
    d.contracts=C.parse(x.version===5?x.contracts:undefined);
    if(x.version===5&&x.currents!==undefined)d.currents=T.parse(x.currents);
    d.pact=P.parse(x.version===5?x.pact:undefined,d);
    if(x.version===5)B.restore(d,x);
    if(x.version===5&&x.vault!==undefined)lootKit.J.restore(d,x.vault);
    if(x.tickets!==undefined){
      if(count(x.tickets)!==x.tickets)throw Error('扫荡券记录无效');
      d.tickets=x.tickets
    }
    if(x.sweeps!==undefined){
      if(!Array.isArray(x.sweeps)||x.sweeps.length!==route.length||x.sweeps.some((v,i)=>!validId(v,SWEEP_FREE)||v>0&&d.stars[i]<3))throw Error('扫荡记录无效');
      d.sweeps=x.sweeps.slice()
    }
    if(x.abyssSweeps!==undefined){
      if(!Array.isArray(x.abyssSweeps)||x.abyssSweeps.length!==30||x.abyssSweeps.some((v,j)=>!validId(v,SWEEP_FREE)||v>0&&B.stars(d,Math.floor(j/3),j%3+1)<3))throw Error('深渊扫荡记录无效');
      d.abyssSweeps=x.abyssSweeps.slice()
    }
    d.found=[...new Set(x.found.filter(k=>typeof k==='string'&&Object.hasOwn(evolutions,k)))];return d
  }
  function postUnlocked(d){return !!(d&&(d.up?.post>0||progress(d)>=10||d.vault?.bag?.some(o=>o.q>=3)))}
  function improve(d,key){
    if(key==='post'&&!postUnlocked(d))return false;
    const item=Object.hasOwn(lab,key)&&lab[key];
    if(!item)return false;
    const cost=item.cost[d.up[key]];
    if(!cost||d[item.currency]<cost)return false;
    d[item.currency]-=cost;d.up[key]++;return true
  }
  function recruit(d,i){
    if(!validId(i,Math.min(crew.length-1,progress(d)))||d.staff.includes(i))return false;
    d.staff.push(i);if(d.team.length<2)d.team.push(i);return true
  }
  function deploy(d,i,swap){
    if(!d.staff.includes(i))return false;
    const at=d.team.indexOf(i);
    if(at!==-1)d.team.splice(at,1);
    else if(d.team.length<2)d.team.push(i);
    else if(d.team.includes(swap))d.team[d.team.indexOf(swap)]=i;
    else return false;
    return true
  }
  function equip(d,i){
    if(!validId(i,Math.min(mods.length-1,progress(d))))return false;
    d.mod=i;return true
  }
  function setTactics(d,patch){
    if(!patch||typeof patch!=='object')return false;
    const cur=d.tactics?{...d.tactics}:K.fresh();
    const next={...cur};
    if(patch.mode!==undefined){
      if(!['focused','free'].includes(patch.mode))return false;
      next.mode=patch.mode
    }
    if(patch.primary!==undefined){
      if(!K.schools.includes(patch.primary))return false;
      if(patch.primary===next.secondary&&patch.secondary===undefined)next.secondary=cur.primary;
      next.primary=patch.primary
    }
    if(patch.secondary!==undefined){
      if(!K.schools.includes(patch.secondary))return false;
      if(patch.secondary===next.primary&&patch.primary===undefined)next.primary=cur.secondary;
      next.secondary=patch.secondary
    }
    if(next.primary===next.secondary)return false;
    d.tactics=K.parse(next);
    return true
  }
  function toggleContract(d,id){return C.unlocked(d)&&C.toggle(d,id)}
  function presetContract(d,ids){return C.unlocked(d)&&C.applyPreset(d,ids)}
  function clearContract(d){return C.clearActive(d)}
  function contractPlan(d,ctx={}){
    const check=C.assess(d,ctx),active=d?.contracts?.active||[],rawLevel=C.levelOf(active);
    const effectiveLevel=check.ok?Math.min(rawLevel,check.cap):0;
    return {...check,active,rawLevel,effectiveLevel,capped:check.ok&&rawLevel>check.cap,reward:C.reward(effectiveLevel,true)}
  }
  // 设施全满 20 级后解锁军需熔炼，将溢出零件/芯片定向转化为星砂。
  const smeltRecipes={
    parts:{name:'防线军需熔炼',currency:'parts',keys:['wall','strip','post'],cost:300,dust:5},
    chips:{name:'科研军需熔炼',currency:'chips',keys:['power','echo','focus'],cost:8,dust:5}
  };
  function smeltInfo(d,kind){
    const r=smeltRecipes[kind];
    if(!r)return null;
    const done=r.keys.filter(k=>(d.up?.[k]||0)>=lab[k].cost.length).length;
    const total=r.keys.length,unlocked=done===total;
    const have=d[r.currency]||0,maxTimes=unlocked?Math.floor(have/r.cost):0;
    return {...r,kind,done,total,unlocked,have,maxTimes,can:maxTimes>0}
  }
  function smelt(d,kind,times=1){
    const info=smeltInfo(d,kind);
    if(!info||!info.unlocked||!Number.isInteger(times)||times<1)return null;
    const runs=Math.min(times,info.maxTimes);
    if(runs<=0)return null;
    const spent=runs*info.cost,dust=runs*info.dust;
    if((d.dust||0)+dust>9999999)return null;
    d[info.currency]=count(d[info.currency]-spent);
    d.dust=count(d.dust+dust);
    return {kind,runs,spent,dust}
  }
  // 全部 6 名英雄均招募且满 30 级后，开放溢出训练日志熔炼星砂（1 日志 → 2 星砂）。
  function bookSmeltInfo(d){
    const maxed=crew.filter(h=>d.staff?.includes(h.i)&&P.sheet(d,h.i).lv>=P.cap).length;
    const total=crew.length,unlocked=maxed===total,have=d.pact?.books||0;
    return {unlocked,maxed,total,have,dustPerBook:2,can:unlocked&&have>0}
  }
  function smeltBooks(d,times=1){
    const info=bookSmeltInfo(d);
    if(!info.unlocked||!Number.isInteger(times)||times<1)return null;
    const runs=Math.min(times,info.have);
    if(runs<=0)return null;
    const dust=runs*info.dustPerBook;
    if((d.dust||0)+dust>9999999)return null;
    d.pact.books=count(d.pact.books-runs);
    d.dust=count(d.dust+dust);
    return {runs,spent:runs,dust}
  }
  function settle(d,g){
    if(g.floor&&(!B.allowed(d,g.area,g.floor)||g.tier!==2||g.hunt||g.event||g.trial||g.chapter!==Math.floor(g.area/5)))return null;
    if(g.event){
      const res=P.settle(d,g,W.settle(d,g,lootKit));
      if(res&&g.event==='king'&&g.status==='won'){
        const star=1+Number(g.hp>=g.max*.5)+Number(g.hp>=g.max);
        const cRes=C.settle(d,g);
        const effStar=cRes?cRes.effectiveStar:star;
        res.stars=star;
        res.ticketDrop=g.dropRandom()<Math.min(.75,([.10,.20,.32][effStar-1]||.20)+(cRes?cRes.ticketBonus:0))?1:0;
        if(res.ticketDrop)d.tickets=count((d.tickets||0)+1);
        if(cRes){
          if(cRes.totalDust)d.dust=count(d.dust+cRes.totalDust);
          res.contract=cRes
        }
      }
      return res
    }
    const i=g.area,won=g.status==='won',hunt=g.hunt;
    if(g.settled||(!won&&g.status!=='lost')||!allowed(d,i,hunt,g.tier))return null;
    if(won&&g.floor&&(g.kingPhase!==3||!g.boxes||g.boxes.join()!=='5,10,15'))return null;
    if(won&&(g.wonWaves!==LAST||g.wave!==LAST||g.hp<=0||g.foes.length))return null;
    g.settled=true;
    return award(d,g)
  }
  // 扫荡和手动重守共用一个掉落入口，每关与深渊每层限 3 次免费扫荡，用完后消耗扫荡券。
  const sweepLeft=(d,i)=>Math.max(0,SWEEP_FREE-(d.sweeps?.[i]||0));
  const deepSweepLeft=(d,c,f)=>Math.max(0,SWEEP_FREE-(d.abyssSweeps?.[3*c+f-1]||0));
  function sweepUnlocked(d,i,tier){
    return allowed(d,i,false,tier)&&d.stars[i]===3&&d.ranks[i]>tier
  }
  function canSweep(d,i,tier){
    return sweepUnlocked(d,i,tier)&&(sweepLeft(d,i)>0||(d.tickets||0)>0)
  }
  function deepSweepUnlocked(d,i,f){
    return B.allowed(d,i,f)&&B.stars(d,Math.floor(i/5),f)===3
  }
  function canDeepSweep(d,i,f){
    return deepSweepUnlocked(d,i,f)&&(deepSweepLeft(d,Math.floor(i/5),f)>0||(d.tickets||0)>0)
  }
  function sweep(d,i,tier,draws){
    if(!canSweep(d,i,tier))return null;
    if(!d.sweeps)d.sweeps=route.map(()=>0);
    let usedTicket=false;
    if(sweepLeft(d,i)>0)d.sweeps[i]++;
    else{d.tickets--;usedTicket=true}
    const res=award(d,{...draws,status:'won',area:i,tier,hunt:false,boxes:[DAY,LAST],wonWaves:LAST,
      evos:new Set(),links:new Set(),kills:0,sweep:true});
    if(res){res.usedTicket=usedTicket;res.sweepLeft=sweepLeft(d,i)}
    return res
  }
  function deepSweep(d,i,f,draws){
    const chapter=Math.floor(i/5);
    if(!canDeepSweep(d,i,f))return null;
    if(!d.abyssSweeps)d.abyssSweeps=Array(30).fill(0);
    let usedTicket=false;
    if(deepSweepLeft(d,chapter,f)>0)d.abyssSweeps[3*chapter+f-1]++;
    else{d.tickets--;usedTicket=true}
    const res=award(d,{...draws,status:'won',area:i,tier:2,hunt:false,boxes:[5,DAY,LAST],wonWaves:LAST,
      evos:new Set(),links:new Set(),kills:0,sweep:true,floor:f,chapter});
    if(res){res.usedTicket=usedTicket;res.sweepLeft=deepSweepLeft(d,chapter,f)}
    return res
  }
  function award(d,g){
    const i=g.area,won=g.status==='won',hunt=g.hunt;
    const gradeStar=g.sweep?3:won?1+Number(g.hp>=g.max*.5)+Number(g.hp>=g.max):0;
    const stars=hunt?0:gradeStar;
    const cRes=won&&!g.sweep?C.settle(d,g):null;
    const rewardStar=cRes?cRes.effectiveStar:gradeStar;
    const initial=won&&!hunt&&!d.stars[i],gain=g.floor?0:Math.max(0,stars-d.stars[i]);
    const ranks=hunt?d.hunts:d.ranks,firstTier=won&&ranks[i]<=g.tier;
    const base=initial?first(i).parts:30+8*i;
    const reward=nightReward(i,5,g.tier,firstTier);
    const rate=cRes?cRes.resourceRate:gradeStar===1?.7:gradeStar===3?1.3:1;
    const effRate=cRes?rate:initial&&gradeStar===1?1:rate;
    const rawParts=won?base+reward.parts+(hunt?50:0):Math.min(65,Math.floor(g.kills/5));
    const rawChips=won?(initial?first(i).chips:1)+gain+reward.chips+(hunt?2:0):Number(g.wonWaves>=DAY);
    const parts=won?Math.round(rawParts*effRate):rawParts;
    const chips=won?Math.max(1,Math.round(rawChips*effRate))+(rewardStar===3?1:0):rawChips;
    if(won)ranks[i]=Math.max(ranks[i],g.tier+1);
    if(!hunt){
      if(!g.floor)d.stars[i]=Math.max(d.stars[i],stars);
      d.nights[i]=Math.max(d.nights[i],g.wonWaves-DAY);
      d.won=count(d.won+Number(won));
    }
    d.best=Math.max(d.best,g.kills);d.records[i]=Math.max(d.records[i],g.kills);
    d.parts=count(d.parts+parts);d.chips=count(d.chips+chips);
    for(const id of g.evos)if(!d.found.includes(id))d.found.push(id);
    for(const id of g.links)if(!d.fused.includes(id))d.fused.push(id);
    const loot=g.boxes.map(box=>receive(d,g,box,initial,rewardStar||2,cRes?.qualityBoost||0));
    d.recent=loot.concat(d.recent).slice(0,6);
    if(won)W.credit(d);
    const chest=won?lootKit.award(d,g,rewardStar):null;
    const trialDust=g.trial&&won?6:0;
    if(trialDust)d.dust=count(d.dust+trialDust);
    if(cRes?.totalDust)d.dust=count(d.dust+cRes.totalDust);
    let bonusDust=0;
    if(won){
      const dr=g.dropRandom();
      if(rewardStar===2&&dr<.2)bonusDust=1+Math.floor(g.dropRandom()*2);
      else if(rewardStar===3&&dr<.45)bonusDust=2+Math.floor(g.dropRandom()*3);
      if(bonusDust)d.dust=count(d.dust+bonusDust);
    }
    let ticketDrop=0;
    if(won&&!g.sweep){
      const hard=g.tier>0||g.hunt||g.trial||!!g.floor;
      const baseChance=(hard?[.10,.20,.32]:[.05,.12,.22])[rewardStar-1]||0;
      const chance=Math.min(.75,baseChance+(cRes?cRes.ticketBonus:0));
      if(g.dropRandom()<chance){ticketDrop=1;d.tickets=count((d.tickets||0)+1)}
    }
    const deep=won&&g.floor?B.reward(d,g,stars):null;
    return P.settle(d,g,{parts,chips,stars,gradeStar,rewardStar,rate:effRate,initial,gain,firstTier,loot,chest,trialDust,bonusDust,ticketDrop,...(cRes?{contract:cRes}:{}),...(deep?{deep}:{})})
  }
  return {X,A,W,P,T,K,C,B,SWEEP_FREE,sweepLeft,deepSweepLeft,sweepUnlocked,deepSweepUnlocked,canDeepSweep,deepSweep,canSweep,sweep,lootKit,V4,EARLY,grades,commands,fusions,gearInfo,forge,lead,hunts,allowed,maxHp,tiers,nightReward,DAY,LAST,PREVIOUS,towers,setTower,towerStats,slowRate,echoCut,powerAmp,aimAmp,tuning,route,crew,mods,lab,postUnlocked,evolutions,KEY,OLD,progress,first,fresh,migrate,parse,settle,improve,recruit,deploy,equip,setTactics,toggleContract,presetContract,clearContract,contractPlan,smeltRecipes,smeltInfo,smelt,bookSmeltInfo,smeltBooks};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Voyage;
