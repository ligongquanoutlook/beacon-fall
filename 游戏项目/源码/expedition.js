/* 长夜航线。地点、守关首领、首领行为、重点敌人、任务和守住后的剧情。 */
const Expedition=(()=>{
'use strict';
const charts=[
 ['雾港撤离','灯塔航道','#73ece1','守住五处据点，重启北岬灯塔。','rt',[
 ]],
 ['逆流河湾','急流','#54d7ee','疾行者速度提高 18%，留意落单的红衣。','rrt',[
 ['引航浮桥','逐浪者',0,'rr','接住被洪水冲散的第一批船员。','浮桥上的引航灯亮了，拖船从河湾驶来。'],
 ['缆车渡口','断索巨人',2,'vs','守住机房，让最后一节车厢过河。','车厢落地，工人送来了上游水位记录。'],
 ['河床营地','潜滩行者',3,'cr','守住帐篷外的浅滩，给伤员争取转运时间。','营地已经撤空。上游泵站传来三声短笛。'],
 ['排涝泵站','溺水医师',1,'mt','保住电泵，把闸前的水位降下来。','泵轮重新转动，闸门下方露出检修口。'],
 ['双拱船闸','闸底之王',4,'ru','掩护工程队手摇开闸，放整支船队进内港。','水闸开启。远处的起重机上有人挥动红旗。']]],
 ['铁锈船坞','铆甲','#ffa761','搬运工和晶甲卫的生命提高 32%。鸣笛能破晶甲。','ttk',[
 ['旧货栈','铁钩',2,'tr','把仓库里的干粮送上拖车。','罐头箱下压着一张手绘的厂区路线图。'],
 ['起重机阵','悬吊者',3,'cs','守住控制台，接应困在吊臂上的工人。','吊臂摆向海面，工人们顺着钢索滑了下来。'],
 ['干船池','铆钉背兽',0,'tk','守住坞底，让焊工补完渡轮裂口。','渡轮终于能浮起来了，汽笛惊醒了熔炉旁的尸群。'],
 ['铸铁车间','熔炉医官',1,'mv','保护浇注区，等新船轴冷却。','船轴出炉。龙骨台上还缺最后一道支架。'],
 ['龙骨船台','千吨重锤',4,'kt','掩护新船下水，把修船队带离船坞。','新船驶向南岸，天边升起一道黑烟。']]],
 ['余烬城区','沸血','#ff8168','胀爆者移动加速 16%，贴近防线会造成额外 8 点伤害。','vvs',[
 ['灰塔街口','焦壳',0,'vr','护住街口的疏散车队。','车队驶离，车尾留下通向消防站的水带。'],
 ['消防总署','喷焰者',2,'vv','护送消防员取回高压水泵。','水泵接上主管道。居民从剧院二楼伸出白布。'],
 ['露天剧院','灰幕伶人',3,'cv','守住剧场侧门，让观众从后台撤出。','后台密道通向地下油库，地面仍在升温。'],
 ['地下油库','燃油蛭',1,'vm','守到最后一只储罐关闭。','油压降了下来。头顶响起了消防车的警笛。'],
 ['高架环岛','烬风暴君',4,'vs','打通环岛，把救援车引到南岸。','车队驶过高架。车载电台截到一组求援呼号。']]],
 ['白潮群岛','复生','#83edab','愈合者施救间隔缩至 1.8 秒，绿色目标优先。','mmr',[
 ['隔离栈桥','白衣巡者',1,'mr','守住消毒棚，接应轮渡上的病人。','白色帐篷里只剩一台还在工作的电台。'],
 ['疗养庭院','园丁',0,'ms','守住中庭的转运车。','轮椅顺着坡道送走，护士交来冷库钥匙。'],
 ['冷藏库房','冰封护工',2,'mt','撑到疫苗箱全部装车。','疫苗已转入冷藏车，检验科却突然断电。'],
 ['血样中心','空壳医生',3,'mc','守住备用电源，完成最后一轮检验。','培养皿里出现了新的菌落，源头指向白礁岛。'],
 ['白礁方舟','苍白主教',4,'mu','解开锚链，把整座浮动医院拖出雾区。','雾中亮起列车的前灯。山口的铁路还能通行。']]],
 ['无人铁道','匿踪','#b4abff','潜行者更早隐身。阿烁、雾笛或手动锁定可破隐。','ccr',[
 ['列车南站','失踪站长',3,'cr','清出站台，接走候车厅里的居民。','广播又响了起来。下一站临时改为货运场。'],
 ['货运编组场','驼背装卸工',0,'ct','护住调度工，给救援车厢重新编组。','车厢挂好，前方的信号仍停在红灯。'],
 ['山腰信号楼','夜班巡视员',1,'cm','守住楼梯，等值班员切换信号。','信号转绿，隧道里传来急促的敲击。'],
 ['回声隧道','伏轨者',2,'cv','挡住两侧维修道涌出的尸群。','隧道出口重见天光，远处的桥梁还在晃动。'],
 ['跨海铁路桥','暗轨之主',4,'cu','等载满幸存者的列车安全过桥。','列车越过最后一节桥面。雪原上的风机停了。']]],
 ['极地电站','寒壳','#a5deff','铁衣和晶甲敌人受冰潮时仍保留七成移速。','ktr',[
 ['冻土前哨','裂冰兽',0,'tr','守住加热炉，让冻僵的巡逻队回暖。','巡逻员在雪地图上圈出三处故障点。'],
 ['风机走廊','断翼',3,'ck','护送检修员穿过风机阵。','一排风叶迎风转动，山坡下却仍然漆黑。'],
 ['雪线变电所','触电工头',2,'kv','挡住冰雪中的袭击，接通第一条母线。','电流穿过山坡。冷却池传来水管破裂的警报。'],
 ['冷却池','寒泉祭司',1,'mk','保护闸阀，排空结冰的冷却水。','池面碎冰退去，通向主机房的栈道重新露出。'],
 ['极光机房','霜冠巨像',4,'kt','守住发电机，等指示灯全部转绿。','电网复苏，矿区升降机的求援灯闪了起来。']]],
 ['深层矿脉','孵化','#e8b675','分裂者与唤群者带来的幼体生命提高 55%。','ssu',[
 ['矿坑升降台','下行者',2,'sr','守到最后一笼被困矿工升上地面。','矿工带回井下的录音，深处还有生还者。'],
 ['废石传送带','碎矿工',0,'st','抵挡传送带方向的尸潮，送出伤员。','传送带上最后一盏矿灯熄灭了。'],
 ['矿井盲巷','叩壁者',3,'cu','靠敲击声定位幸存者，守到钻孔贯通。','岩壁后面露出一辆满载工人的矿车。'],
 ['地下蓄水层','地底母体',1,'ms','守住水闸，等矿车驶过低洼路段。','矿车冲出水雾，前方隧道长满红色晶体。'],
 ['赤晶矿心','万巢之母',4,'us','保护封堵队把孵化巢封进岩层。','巢穴沉寂了。矿车上的晶体却跟着无线电一起闪烁。']]],
 ['失联天线','护甲潮','#d097ff','晶甲卫从首波就会出现。先鸣笛破甲，再接连锁电弧。','kkc',[
 ['海事电台','杂音',3,'kc','守住发报机，发出全城疏散信号。','信号被一串重复的噪声盖住，来自东山方向。'],
 ['东山雷达站','盲眼哨兵',1,'km','守住旋转天线，找出干扰波源头。','雷达锁定了山底一处废弃的中继站。'],
 ['零号中继站','噬线者',0,'kr','护住光缆接头，送出第二次广播。','远岸传来第一声应答，接着是数百个呼号。'],
 ['山巅天线阵','落雷兽',2,'kv','挡住铁塔之间的尸群，完成校频。','杂音变成了密集的脉冲，指向海上一个坐标。'],
 ['天幕观测台','静默之眼',4,'ku','守到最后一段坐标传回指挥船。','迷雾向两边散开。海平面下浮起一座孤岛。']]],
 ['风暴核心','狂潮','#ff6663','每三波换一支先锋，依次为疾行、胀爆、隐身、分裂和晶甲。','rvcsk',[
 ['黑潮外港','引潮人',0,'rr','守住登陆艇，建立第一道岸上防线。','船队站稳了脚跟。堤坝后传来心跳般的震动。'],
 ['折断海堤','断潮巨兽',2,'vv','掩护队员把缆绳架过堤坝裂口。','缆绳绷紧，远处的雾墙突然向海面倒下。'],
 ['永夜广场','无面领唱',3,'cu','守住广场的信号柱，引导失联小队归队。','六组信号终于重合。封锁门在广场尽头开启。'],
 ['风眼内环','深海先知',1,'ms','守住内环，等干扰源停止搏动。','轰鸣声戛然而止。最后一道红光仍在海底闪动。'],
 ['黎明之门','守门巨像',4,'ku','守住主灯阵列，迎战潮汐之心。','所有灯塔同时亮起。雾港收到来自十片海域的平安回电。']]]
].map(([name,trait,color,tip,pool,sites])=>({name,trait,color,tip,pool,sites}));

const styles=[
 ['猎潮','奇袭','半血时有疾行者绕过前排。'],
 ['复生','回春','为身边的感染者恢复生命。'],
 ['爆裂','引燃','不断召来胀爆者。'],
 ['迷雾','匿影','不断召来潜行者。'],
 ['风暴','聚群','交替召来唤群者和分裂者。']
];
// 每一关使用固定阵型。替换和插入只影响指定小队，首领始终位于开场第二列。
function extend(route,hunts){
  route.forEach((m,i)=>Object.assign(m,{chapter:0,style:i,final:'红潮之王',scene:i,power:m.power*(1+.105*i)}));
  const originals=route.slice();
  for(let c=1;c<charts.length;c++)charts[c].sites.forEach(([name,boss,style,focus,order,ending],j)=>{
    const i=route.length,book=charts[c],model=originals[style],theme=styles[style];
    const pool=book.pool;
    const final=i===49?'潮汐之心':j===4?['','破闸巨兽','钢铁船长','焚城者','白礁疫王','永夜列车长','极地巨灵','赤晶女王','山海之眼'][c]:'赤潮·'+boss;
    const waves=Array.from({length:15},(_,k)=>{
      const src=originals[k===9||k===14?style:(i+k*3+Math.floor(k/3))%5].waves[k];
      const groups=src.groups.slice(),lead=c===9?pool[Math.floor(k/3)]:pool[(j+k)%pool.length];
      const cnt=1+Number(k>=3)+Number(k>=7)+Number(j===4)+Number(c>=6&&k>=10);
      for(let l=0;l<cnt;l++){
        const idx=(j+k+i+l*2)%groups.length;
        const type=l===0?lead:focus[(i+l+k)%focus.length];
        if(groups[idx].includes('w'))groups[idx]=groups[idx].replace('w',type);
        else if(groups[idx].length<8)groups[idx]+=type
      }
      if(c===8&&k===0&&!groups.join('').includes('k'))groups[0]='k'+groups[0].slice(1);
      const title=k===9?boss:k===14?final:[book.trait+'来袭','两翼突破','屏障松动','紧急集结','首轮强袭','暗处异动','潮水倒灌','据点告急','孤城待援','', '长夜降临','第二梯队','孤注一掷','最后集结'][k];
      return {title,groups,gap:Math.max(1.5,src.gap*(1-.009*c-.008*j))}
    });
    const threat=(1.83+3.65*((i-4)/45)**.82+1.18*(1-Math.exp(-(i-4)/5)))*(j===4?1.07:1);
    // 第 6~10 关平滑衔接第 1 章红潮爬坡与第 2 章章末基线，消除断崖并顺滑第 10 关。
    const bridge=i<10?.80+(i-5)*.04:1;
    const power=+(threat*(1+i/8.4)*bridge).toFixed(4);
    const adds=(style===0?'rrr':model.adds.slice(0,4))+focus+pool[0];
    route.push({name,boss,style,chapter:c,order,ending,final,waves,power,adds,scene:(c+j*3)%5,
      speed:1.095+c*.009+j*.006,code:'S'+(i+1),place:book.name,tint:book.color,
      tactic:theme[2]+' '+book.tip,specials:focus});
    hunts.push({name:theme[0]+'·'+boss,echo:boss+'的分身',trait:hunts[style].trait,tip:hunts[style].tip+' '+book.tip});
  });
}
const schools={
 main:['主攻','mark','#ffac74','主攻击与余震'],post:['塔防','beacon','#61ebc9','脉冲塔与三种塔芯'],
 arc:['雷电','bolt','#78c9ff','电弧与落雷'],meteor:['火雨','sun','#ff8a52','陨石与灼烧'],
 frost:['冰潮','snow','#87f7f1','冰潮与碎冰'],drone:['机群','drone','#ffd475','无人机与冲击'],
 rift:['漩涡','rift','#c5a3ff','漩涡与坍缩'],siren:['雾笛','horn','#efabff','鸣笛与共振']
};
const cap=20;
const empty=()=>Object.fromEntries(Object.keys(schools).map(k=>[k,0]));
const points=n=>2*n;
const bonus=(rank,boss=false)=>3*rank+(boss?5*Math.floor(rank/5):0);
function growth(d){
  const next=d.stars.indexOf(0),n=next<0?d.stars.length:next;
  const level=1+n,attack=14+2*n+d.drill;
  const used=Object.values(d.spec).reduce((a,b)=>a+b,0),max=Math.floor(n/2);
  const cost={parts:120+40*d.drill,chips:4+d.drill};
  return {level,attack,total:points(n),free:points(n)-used,max,cost,can:d.drill<max&&d.parts>=cost.parts&&d.chips>=cost.chips}
}
function strengthen(d){
  const {can,cost}=growth(d);
  if(!can)return false;
  d.parts-=cost.parts;d.chips-=cost.chips;d.drill++;return true
}
function allocate(d,k,delta){
  if(!Object.hasOwn(schools,k)||![1,-1].includes(delta))return false;
  if(delta===1&&(growth(d).free<1||d.spec[k]===cap)||delta===-1&&!d.spec[k])return false;
  d.spec[k]+=delta;return true
}
function recommend(d){
  const order=['main','arc','post','meteor','main','drone','frost','rift','siren','main','post','arc'];
  let left=growth(d).free,n=growth(d).total-left;
  while(left>0&&n<cap*order.length+100)if(allocate(d,order[n++%order.length],1))left--;
}
const aliases={splash:'main',towerSun:'post',storm:'arc',fire:'meteor',shard:'frost',collapse:'rift',horn:'siren'};
// 战斗和营地均读取同一份倍率快照。融合取两种专精的平均，队长技能只继承基础攻击。
function scaling(d,fusions){
  const rate=growth(d).attack/14;
  const regular={},boss={};
  for(const group of [regular,boss]){
    const b=group===boss;
    for(const [k,r] of Object.entries(d.spec))group[k]=rate*(1+bonus(r,b)/100);
    for(const [k,v] of Object.entries(aliases))group[k]=group[v];
    for(const [k,{pair:[a,z]}] of Object.entries(fusions))group[k]=(group[a]+group[z])/2;
  }
  return {rate,regular,boss}
}
return {charts,extend,schools,cap,empty,points,bonus,growth,strengthen,allocate,recommend,scaling}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Expedition;
